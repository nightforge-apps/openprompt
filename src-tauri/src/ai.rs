// The optional helper AI: any OpenAI-compatible server the user runs (Ollama, LM Studio, LM Studio Bionic...).
// OpenPrompt talks only to the address the user chose, or to the usual local addresses when it looks for one.
use futures_util::{
    future::{abortable, AbortHandle},
    StreamExt,
};
use serde::Deserialize;
use serde_json::{json, Value};
use std::{collections::HashMap, sync::Mutex, time::Duration};
use tauri::{AppHandle, Emitter, Manager, State};

#[derive(Default)]
pub struct Runs(Mutex<HashMap<String, (Value, AbortHandle)>>);

fn client() -> reqwest::Client {
    reqwest::Client::builder()
        .no_proxy() // local servers: never send these through a system proxy
        .connect_timeout(Duration::from_secs(10))
        .build()
        .expect("http client")
}

pub fn normalize_url(raw: &str) -> String {
    let mut u = raw.trim().to_string();
    if u.is_empty() {
        return u;
    }
    let lower = u.to_ascii_lowercase();
    if !lower.starts_with("http://") && !lower.starts_with("https://") {
        u = format!("http://{u}");
    }
    u.trim_end_matches('/').to_string()
}

fn is_version(seg: &str) -> bool {
    seg.len() > 1 && seg.starts_with('v') && seg[1..].bytes().all(|b| b.is_ascii_digit())
}

// "http://host:11434" -> ".../v1". An address that already ends in an API path (/v1, /api, /api/v1, /openai/v1)
// is used as is, so gateways such as Open WebUI work too.
fn api_base(url: &str) -> String {
    let lower = url.to_ascii_lowercase();
    let segs: Vec<&str> = lower.rsplit('/').take(2).collect();
    let last = segs.first().copied().unwrap_or("");
    let prev = segs.get(1).copied().unwrap_or("");
    let has_api = is_version(last) || last == "api";
    if has_api || ((prev == "api" || prev == "openai") && is_version(last)) {
        url.to_string()
    } else {
        format!("{url}/v1")
    }
}

fn with_key(req: reqwest::RequestBuilder, key: &str) -> reqwest::RequestBuilder {
    if key.is_empty() { req } else { req.bearer_auth(key) }
}

fn friendly(err: &reqwest::Error, url: &str) -> String {
    if err.is_timeout() {
        format!("No answer from {url}. Check the address, and that the server accepts connections from other devices.")
    } else if err.is_connect() {
        format!("Couldn't reach {url}. Is Ollama or LM Studio running there?")
    } else {
        err.to_string()
    }
}

async fn list_models(url: &str, key: &str, timeout_ms: u64) -> Result<Vec<String>, String> {
    if url.is_empty() {
        return Err("No server address.".into());
    }
    let res = with_key(client().get(format!("{}/models", api_base(url))), key)
        .timeout(Duration::from_millis(timeout_ms))
        .send()
        .await
        .map_err(|e| friendly(&e, url))?;
    let status = res.status().as_u16();
    if status == 401 || status == 403 {
        return Err("The server needs an API key (or the key is wrong).".into());
    }
    if !res.status().is_success() {
        return Err(format!("The server answered with HTTP {status}."));
    }
    let body: Value = res.json().await.map_err(|e| friendly(&e, url))?;
    let list = body.get("data").or_else(|| body.get("models")).and_then(Value::as_array);
    Ok(list
        .map(|items| {
            items
                .iter()
                .filter_map(|m| m.get("id").or_else(|| m.get("name")).and_then(Value::as_str))
                .filter(|s| !s.is_empty())
                .map(String::from)
                .collect()
        })
        .unwrap_or_default())
}

#[tauri::command]
pub async fn ai_models(url: String, key: Option<String>) -> Value {
    let url = normalize_url(&url);
    match list_models(&url, key.as_deref().unwrap_or(""), 2500).await {
        Ok(models) => json!({ "ok": true, "url": url, "models": models }),
        Err(error) => json!({ "ok": false, "url": url, "error": error }),
    }
}

#[tauri::command]
pub async fn ai_detect(candidates: Vec<String>) -> Value {
    let mut list: Vec<String> = Vec::new();
    for c in candidates.iter().map(|c| normalize_url(c)).filter(|c| !c.is_empty()) {
        if !list.contains(&c) {
            list.push(c);
        }
    }
    let found = futures_util::future::join_all(list.iter().map(|u| list_models(u, "", 1500))).await;
    for (url, models) in list.iter().zip(found) {
        if let Ok(models) = models {
            if !models.is_empty() {
                return json!({ "ok": true, "url": url, "models": models });
            }
        }
    }
    json!({ "ok": false })
}

#[derive(Deserialize)]
pub struct Rewrite {
    id: Value,
    url: String,
    key: Option<String>,
    model: String,
    system: String,
    user: String,
    temperature: Option<f64>,
}

fn send(app: &AppHandle, id: &Value, mut msg: Value) {
    msg["id"] = id.clone();
    let _ = app.emit("ai-event", msg);
}

async fn stream(app: &AppHandle, r: &Rewrite) -> Result<(), String> {
    let url = normalize_url(&r.url);
    let key = r.key.clone().unwrap_or_default();
    let http = client();
    let request = |extra: Value| {
        let mut body = json!({
            "model": r.model,
            "stream": true,
            "temperature": r.temperature.unwrap_or(0.4),
            "messages": [{ "role": "system", "content": r.system }, { "role": "user", "content": r.user }],
        });
        if let (Some(b), Some(e)) = (body.as_object_mut(), extra.as_object()) {
            b.extend(e.clone());
        }
        with_key(http.post(format!("{}/chat/completions", api_base(&url))), &key).json(&body).send()
    };
    // Ask reasoning models (like Gemma 4) to answer right away instead of thinking first: 0.4 s instead of ~45 s.
    // A server that doesn't understand the setting gets the plain request instead.
    let mut res = request(json!({ "reasoning_effort": "none" })).await.map_err(|e| friendly(&e, &url))?;
    if matches!(res.status().as_u16(), 400 | 422) {
        res = request(json!({})).await.map_err(|e| friendly(&e, &url))?;
    }
    if !res.status().is_success() {
        let status = res.status().as_u16();
        let body = res.text().await.unwrap_or_default();
        let body: String = body.chars().take(200).collect();
        return Err(format!("The server answered with HTTP {status}. {body}"));
    }
    let mut bytes = res.bytes_stream();
    let mut buf: Vec<u8> = Vec::new();
    let mut thinking = false;
    while let Some(part) = bytes.next().await {
        buf.extend_from_slice(&part.map_err(|e| friendly(&e, &url))?);
        while let Some(pos) = buf.iter().position(|&b| b == b'\n') {
            let line: Vec<u8> = buf.drain(..=pos).collect();
            let line = String::from_utf8_lossy(&line);
            let Some(data) = line.trim().strip_prefix("data:") else { continue };
            let data = data.trim();
            if data == "[DONE]" {
                continue;
            }
            let Ok(event) = serde_json::from_str::<Value>(data) else { continue }; // partial or keep-alive lines
            let delta = &event["choices"][0]["delta"];
            let text = |k: &str| delta.get(k).and_then(Value::as_str).filter(|s| !s.is_empty());
            if let Some(chunk) = text("content") {
                send(app, &r.id, json!({ "type": "chunk", "text": chunk }));
            } else if !thinking && (text("reasoning_content").is_some() || text("reasoning").is_some()) {
                thinking = true;
                send(app, &r.id, json!({ "type": "thinking" }));
            }
        }
    }
    Ok(())
}

#[tauri::command]
pub fn ai_rewrite(app: AppHandle, runs: State<'_, Runs>, payload: Rewrite) -> bool {
    let key = payload.id.to_string();
    let task_key = key.clone();
    let task_app = app.clone();
    let id = payload.id.clone();
    let (task, handle) = abortable(async move {
        let result = stream(&task_app, &payload).await;
        // A cancelled run is removed (and reported) by ai_cancel; only a run still listed reports its end.
        let listed = task_app.state::<Runs>().0.lock().unwrap().remove(&task_key).is_some();
        if listed {
            match result {
                Ok(()) => send(&task_app, &payload.id, json!({ "type": "done" })),
                Err(error) => send(&task_app, &payload.id, json!({ "type": "error", "error": error })),
            }
        }
    });
    runs.0.lock().unwrap().insert(key, (id, handle));
    tauri::async_runtime::spawn(task);
    true
}

#[tauri::command]
pub fn ai_cancel(app: AppHandle, runs: State<'_, Runs>, id: Value) -> bool {
    let run = runs.0.lock().unwrap().remove(&id.to_string());
    if let Some((id, handle)) = run {
        handle.abort();
        send(&app, &id, json!({ "type": "cancelled" }));
    }
    true
}
