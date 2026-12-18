// Updates from GitHub Releases. The page asks for a check and shows "Update available"; installing downloads the
// new installer, checks its signature against the public key in tauri.conf.json, runs it and closes OpenPrompt.
// The installer reopens OpenPrompt on the new version.
use serde_json::{json, Value};
use std::sync::Mutex;
use tauri::{AppHandle, Emitter, Manager, State};
use tauri_plugin_updater::{Update, UpdaterExt};

use crate::tunnel::Tunnel;

/// The update found by the last check, kept until it is installed.
#[derive(Default)]
pub struct Pending(Mutex<Option<Update>>);

/// Test copies (--test) download and verify an update but never install it.
pub struct DryRun(pub bool);

fn friendly(e: impl ToString) -> String {
    let e = e.to_string();
    let low = e.to_lowercase();
    if low.contains("sending request") || low.contains("dns") || low.contains("connect") || low.contains("timed out") {
        "Couldn't reach GitHub. Check the internet connection and try again.".into()
    } else if low.contains("signature") {
        "The download didn't pass the safety check, so it wasn't installed.".into()
    } else {
        e
    }
}

#[tauri::command]
pub async fn update_check(app: AppHandle, pending: State<'_, Pending>) -> Result<Value, String> {
    let found = app.updater().map_err(friendly)?.check().await.map_err(friendly)?;
    let info = match &found {
        Some(u) => json!({ "available": true, "version": u.version, "current": u.current_version, "notes": u.body }),
        None => json!({ "available": false }),
    };
    *pending.0.lock().unwrap() = found;
    Ok(info)
}

#[tauri::command]
pub async fn update_install(app: AppHandle, pending: State<'_, Pending>, dry: State<'_, DryRun>) -> Result<(), String> {
    let update = pending.0.lock().unwrap().clone().ok_or("Check for updates first.")?;
    let (mut done, mut last) = (0u64, -2i64);
    let progress = app.clone();
    let bytes = update
        .download(
            move |chunk, total| {
                done += chunk as u64;
                let percent = total.map(|t| (done * 100 / t.max(1)) as i64).unwrap_or(-1);
                if percent != last {
                    last = percent;
                    let _ = progress.emit("update-progress", json!({ "percent": percent }));
                }
            },
            || {},
        )
        .await
        .map_err(friendly)?;
    if dry.0 {
        let _ = app.emit("update-progress", json!({ "percent": 100, "dryRun": true }));
        return Ok(());
    }
    // The page has saved already. Close the tunnel so the new version can open its own.
    let tunnel = app.try_state::<Tunnel>();
    if let Some(t) = &tunnel {
        t.stop();
    }
    // On Windows this starts the installer and exits; it only returns on failure.
    let result = update.install(bytes).map_err(friendly);
    if let Some(t) = &tunnel {
        t.start();
    }
    result
}
