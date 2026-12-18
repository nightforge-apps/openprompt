// OpenPrompt: the window and the few things the page can't do itself (saving, the clipboard, the helper AI, the
// SSH tunnel, updates). The prompt engine itself runs in the page, fully offline.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod ai;
mod store;
mod tunnel;
mod update;

use serde_json::{json, Value};
use std::{
    sync::atomic::{AtomicBool, Ordering},
    thread,
    time::Duration,
};
use tauri::{
    webview::PageLoadEvent, window::Color, Emitter, Manager, RunEvent, Theme, WebviewUrl, WebviewWindow,
    WebviewWindowBuilder, WindowEvent,
};

use store::Store;
use tunnel::Tunnel;

struct Args(Vec<String>);
impl Args {
    fn value(&self, name: &str) -> Option<String> {
        let prefix = format!("--{name}=");
        self.0.iter().find_map(|a| a.strip_prefix(&prefix).map(String::from))
    }
    fn flag(&self, name: &str) -> bool {
        let f = format!("--{name}");
        self.0.iter().any(|a| *a == f)
    }
}

/// Set once the page has been asked to save before the window closes.
struct Closing(AtomicBool);

#[tauri::command]
fn store_save(store: tauri::State<'_, Store>, data: Value) -> bool {
    store.write(&data)
}

#[tauri::command]
fn copy_text(text: String) -> bool {
    clipboard_win::set_clipboard_string(&text).is_ok()
}

#[tauri::command]
fn win_minimize(window: WebviewWindow) {
    let _ = window.minimize();
}

#[tauri::command]
fn win_toggle_maximize(window: WebviewWindow) {
    let _ = if window.is_maximized().unwrap_or(false) { window.unmaximize() } else { window.maximize() };
}

#[tauri::command]
fn win_is_maximized(window: WebviewWindow) -> bool {
    window.is_maximized().unwrap_or(false)
}

#[tauri::command]
fn win_close(window: WebviewWindow) {
    let _ = window.close(); // asks the page to save first (see CloseRequested below)
}

#[tauri::command]
fn win_destroy(window: WebviewWindow) {
    let _ = window.destroy();
}

/// Links the page may open in the browser, by name. Nothing else can be opened.
const LINKS: [(&str, &str); 2] = [
    ("donate", "https://www.kisa.ge/donate/zhg15pbjbz"),
    ("github", "https://github.com/nightforge-apps/openprompt"),
];

#[tauri::command]
fn open_link(which: String) -> Result<(), String> {
    let url = LINKS.iter().find(|(k, _)| *k == which).map(|(_, u)| *u).ok_or("Unknown link.")?;
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        std::process::Command::new("rundll32")
            .args(["url.dll,FileProtocolHandler", url])
            .creation_flags(0x0800_0000) // CREATE_NO_WINDOW
            .spawn()
            .map_err(|e| format!("Couldn't open {url}: {e}"))?;
    }
    Ok(())
}

/// "light", "dark" or anything else for the Windows setting.
fn theme_from(name: &str) -> Option<Theme> {
    match name {
        "light" => Some(Theme::Light),
        "dark" => Some(Theme::Dark),
        _ => None,
    }
}

#[tauri::command]
fn win_set_theme(window: WebviewWindow, theme: String) {
    let _ = window.set_theme(theme_from(&theme));
    let dark = window.theme().map(|t| t == Theme::Dark).unwrap_or(false);
    let _ = window.set_background_color(Some(background(dark)));
}

/// Text size: the whole page is zoomed, like Ctrl+plus in a browser.
fn clamp_zoom(scale: f64) -> f64 {
    if scale.is_finite() { scale.clamp(0.8, 1.5) } else { 1.0 }
}

#[tauri::command]
fn win_set_zoom(window: WebviewWindow, scale: f64) {
    let _ = window.set_zoom(clamp_zoom(scale));
}

fn background(dark: bool) -> Color {
    if dark { Color(0x1F, 0x1E, 0x1C, 255) } else { Color(0xF8, 0xF7, 0xF4, 255) }
}

fn main() {
    let args = Args(std::env::args().skip(1).collect());
    // Dev: --test runs a separate copy that keeps nothing (unless --state=<file>), off screen unless --show.
    let test = args.flag("test");

    // Setup: --tunnel=user@host:port saves the SSH tunnel settings.
    if let Some(t) = args.value("tunnel") {
        let (login, port) = match t.rsplit_once(':') {
            Some((l, p)) if p.chars().all(|c| c.is_ascii_digit()) => (l.to_string(), p.to_string()),
            _ => (t.clone(), String::new()),
        };
        if let Some(c) = tunnel::clean_config(&json!({ "login": login, "port": port })) {
            tunnel::save_config(Some(&c));
        }
    }

    let store = Store::new(args.value("state"), test);
    // dev: --demo=1, --model=claude, --version=..., --menu=model, --action=ai|reply|update|update-now set up the page for testing
    let query = ["demo", "model", "version", "menu", "action"]
        .iter()
        .filter_map(|k| args.value(k).map(|v| format!("{k}={}", encode(&v))))
        .collect::<Vec<_>>()
        .join("&");
    let boot = json!({ "data": store.read(), "persist": store.persist, "query": query, "test": test });
    // The saved theme and text size are applied before the window shows, so it doesn't flash.
    let saved = boot["data"]["settings"].clone();
    let theme = args_theme().or_else(|| theme_from(saved["theme"].as_str().unwrap_or("")));
    let zoom = clamp_zoom(saved["scale"].as_f64().unwrap_or(1.0));

    let mut builder = tauri::Builder::default();
    if !test {
        // One window only: opening OpenPrompt again brings the open window to the front.
        builder = builder.plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.unminimize();
                let _ = w.show();
                let _ = w.set_focus();
            }
        }));
    }

    let app = builder
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(store)
        .manage(ai::Runs::default())
        .manage(Closing(AtomicBool::new(false)))
        .manage(update::Pending::default())
        .manage(update::DryRun(test))
        .invoke_handler(tauri::generate_handler![
            store_save,
            copy_text,
            win_minimize,
            win_toggle_maximize,
            win_is_maximized,
            win_close,
            win_destroy,
            ai::ai_models,
            ai::ai_detect,
            ai::ai_rewrite,
            ai::ai_cancel,
            tunnel::tunnel_get,
            tunnel::tunnel_set,
            open_link,
            win_set_theme,
            win_set_zoom,
            update::update_check,
            update::update_install,
        ])
        .setup(move |app| {
            app.manage(Tunnel::new(app.handle().clone(), tunnel::load_config()));

            let mut boot = boot;
            boot["version"] = json!(app.package_info().version.to_string());
            let script = format!("window.__OPENPROMPT_BOOT__ = {boot};");
            let mut win = WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()))
                .title("OpenPrompt")
                .inner_size(1280.0, 860.0)
                .min_inner_size(900.0, 620.0)
                .decorations(false) // the page draws its own top bar, like the Claude app
                .visible(false)
                .initialization_script(&script)
                .on_navigation(|url| url.host_str() == Some("tauri.localhost") || url.scheme() == "tauri")
                .on_page_load(move |w, p| {
                    if p.event() != PageLoadEvent::Finished {
                        return;
                    }
                    if !test || args_show() {
                        let _ = w.show();
                        let _ = w.set_focus();
                    }
                    w.state::<Tunnel>().start();
                });
            if theme.is_some() {
                win = win.theme(theme);
            }
            if test {
                let port = args_value("debug-port").unwrap_or_else(|| "9333".into());
                win = win
                    .data_directory(std::env::temp_dir().join("openprompt-test-webview"))
                    .additional_browser_args(&format!(
                        "--remote-debugging-port={port} --disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection,CalculateNativeWinOcclusion --disable-backgrounding-occluded-windows --disable-renderer-backgrounding"
                    ));
                if !args_show() {
                    // rendered off screen, without a taskbar button and without taking focus
                    win = win.position(-6000.0, 80.0).skip_taskbar(true).focused(false).visible(true);
                }
            } else {
                win = win.center();
            }
            let window = win.build()?;
            if zoom != 1.0 {
                let _ = window.set_zoom(zoom);
            }
            let dark = window.theme().map(|t| t == Theme::Dark).unwrap_or(false);
            let _ = window.set_background_color(Some(background(dark)));
            Ok(())
        })
        .on_window_event(|window, event| match event {
            WindowEvent::CloseRequested { api, .. } => {
                // Let the page save the open prompt first; it closes the window when done (or after 2 s anyway).
                if !window.state::<Closing>().0.swap(true, Ordering::SeqCst) {
                    api.prevent_close();
                    let _ = window.emit("app-close", ());
                    let w = window.clone();
                    thread::spawn(move || {
                        thread::sleep(Duration::from_secs(2));
                        let _ = w.destroy();
                    });
                }
            }
            WindowEvent::Resized(_) => {
                let _ = window.emit("window-maximized", window.is_maximized().unwrap_or(false));
            }
            WindowEvent::ThemeChanged(theme) => {
                if let Some(w) = window.app_handle().get_webview_window(window.label()) {
                    let _ = w.set_background_color(Some(background(*theme == Theme::Dark)));
                }
            }
            _ => {}
        })
        .build(tauri::generate_context!())
        .expect("error while starting OpenPrompt");

    app.run(|app, event| {
        if let RunEvent::Exit = event {
            if let Some(t) = app.try_state::<Tunnel>() {
                t.stop();
            }
        }
    });
}

fn args_value(name: &str) -> Option<String> {
    Args(std::env::args().skip(1).collect()).value(name)
}
fn args_show() -> bool {
    Args(std::env::args().skip(1).collect()).flag("show")
}
fn args_theme() -> Option<Theme> {
    match args_value("theme").as_deref() {
        Some("light") => Some(Theme::Light),
        Some("dark") => Some(Theme::Dark),
        _ => None,
    }
}

/// Percent-encode a value for the page's query string.
fn encode(v: &str) -> String {
    v.bytes()
        .map(|b| match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => (b as char).to_string(),
            _ => format!("%{b:02X}"),
        })
        .collect()
}
