// SSH tunnel to a helper AI on another computer. Some servers (like LM Studio Bionic) only accept connections from
// their own computer, so OpenPrompt opens an SSH tunnel to it and keeps it open while the app runs:
// localhost:<port> here reaches localhost:<port> there.
use serde::Serialize;
use serde_json::{json, Value};
use std::{
    fs,
    io::Read,
    net::{SocketAddr, TcpStream},
    path::PathBuf,
    process::{Child, Command, Stdio},
    sync::{mpsc, Arc, Mutex},
    thread,
    time::Duration,
};
use tauri::{AppHandle, Emitter, State};

use crate::store::home;

#[derive(Clone, Serialize, PartialEq)]
pub struct Config {
    login: String,
    port: u16,
}

struct Inner {
    config: Option<Config>,
    child: Option<Child>,
    run: u64, // bumped whenever the tunnel is stopped, so an old watcher knows to give up
    status: &'static str,
    detail: String,
}

#[derive(Clone)]
pub struct Tunnel {
    inner: Arc<Mutex<Inner>>,
    wake: mpsc::Sender<()>,
    app: AppHandle,
}

fn config_file() -> PathBuf {
    home().join(".openprompt").join("tunnel.json")
}

fn valid_login(login: &str) -> bool {
    let Some((name, host)) = login.split_once('@') else { return false };
    let ok = |s: &str, extra: &[char]| {
        !s.is_empty() && s.chars().all(|c| c.is_ascii_alphanumeric() || "._-".contains(c) || extra.contains(&c))
    };
    !login.starts_with('-') && ok(name, &[]) && ok(host, &[':', '_'])
}

pub fn clean_config(c: &Value) -> Option<Config> {
    let login = c.get("login")?.as_str()?.trim().to_string();
    if !valid_login(&login) {
        return None;
    }
    let port = match c.get("port") {
        Some(Value::Number(n)) => n.as_f64().unwrap_or(0.0),
        Some(Value::String(s)) if !s.trim().is_empty() => s.trim().parse::<f64>().unwrap_or(0.0),
        _ => 0.0,
    };
    let port = if port == 0.0 { 1235.0 } else { port };
    if port.fract() != 0.0 || !(1.0..=65535.0).contains(&port) {
        return None;
    }
    Some(Config { login, port: port as u16 })
}

pub fn load_config() -> Option<Config> {
    let text = fs::read_to_string(config_file()).ok()?;
    clean_config(&serde_json::from_str(&text).ok()?)
}

pub fn save_config(c: Option<&Config>) {
    let file = config_file();
    if let Some(dir) = file.parent() {
        let _ = fs::create_dir_all(dir);
    }
    match c {
        Some(c) => {
            let _ = fs::write(&file, serde_json::to_string_pretty(c).unwrap_or_default());
        }
        None => {
            let _ = fs::remove_file(&file);
        }
    }
}

fn port_open(port: u16) -> bool {
    let addr = SocketAddr::from(([127, 0, 0, 1], port));
    TcpStream::connect_timeout(&addr, Duration::from_secs(1)).is_ok()
}

fn ssh_path() -> PathBuf {
    let root = std::env::var_os("SystemRoot").map(PathBuf::from).unwrap_or_else(|| PathBuf::from("C:\\Windows"));
    let built_in = root.join("System32").join("OpenSSH").join("ssh.exe");
    if built_in.exists() { built_in } else { PathBuf::from("ssh") }
}

fn why_closed(err: &str, c: &Config) -> String {
    let e = err.trim();
    let lower = e.to_lowercase();
    let host = c.login.split('@').nth(1).unwrap_or(&c.login);
    if lower.contains("permission denied") {
        format!("{} refused the login key.", c.login)
    } else if lower.contains("refused") {
        format!("Remote Login (SSH) is off on {host}.")
    } else if ["timed out", "no route", "unreachable", "could not resolve"].iter().any(|s| lower.contains(s)) {
        format!("{host} is not reachable on the network.")
    } else if lower.contains("address already in use") || lower.contains("cannot listen") {
        format!("Port {} on this computer is busy.", c.port)
    } else {
        e.lines().last().filter(|l| !l.trim().is_empty()).unwrap_or("The tunnel closed.").to_string()
    }
}

impl Tunnel {
    pub fn new(app: AppHandle, config: Option<Config>) -> Self {
        let (wake, rx) = mpsc::channel::<()>();
        let tunnel = Tunnel {
            inner: Arc::new(Mutex::new(Inner { config, child: None, run: 0, status: "off", detail: String::new() })),
            wake,
            app,
        };
        // Checked at start and every 15 s: open the tunnel if it isn't, or notice that something else already
        // serves the port. A change of settings checks at once.
        let ticker = tunnel.clone();
        thread::spawn(move || loop {
            match rx.recv_timeout(Duration::from_secs(15)) {
                Ok(()) | Err(mpsc::RecvTimeoutError::Timeout) => ticker.tick(),
                Err(mpsc::RecvTimeoutError::Disconnected) => return,
            }
        });
        tunnel
    }

    /// Run the first check (once the page is listening for status changes).
    pub fn start(&self) {
        let _ = self.wake.send(());
    }

    fn set_status(&self, status: &'static str, detail: String) {
        let config = {
            let mut i = self.inner.lock().unwrap();
            i.status = status;
            i.detail = detail.clone();
            i.config.clone()
        };
        let _ = self.app.emit("tunnel-status", json!({ "status": status, "detail": detail, "config": config }));
    }

    fn tick(&self) {
        let (config, running, status) = {
            let i = self.inner.lock().unwrap();
            (i.config.clone(), i.child.is_some(), i.status)
        };
        let Some(c) = config else {
            if status != "off" {
                self.set_status("off", String::new());
            }
            return;
        };
        if running {
            return;
        }
        if port_open(c.port) {
            if status != "up" {
                self.set_status("up", String::new());
            }
        } else {
            self.open(c);
        }
    }

    fn open(&self, c: Config) {
        let mut cmd = Command::new(ssh_path());
        cmd.args(["-N", "-L", &format!("{0}:localhost:{0}", c.port)])
            .args(["-o", "BatchMode=yes"]) // never ask for a password; fail instead
            .args(["-o", "ExitOnForwardFailure=yes"])
            .args(["-o", "ServerAliveInterval=20", "-o", "ServerAliveCountMax=3"])
            .args(["-o", "ConnectTimeout=6"])
            .args(["-o", "StrictHostKeyChecking=accept-new"]);
        let key = home().join(".ssh").join("openprompt_ed25519");
        if key.exists() {
            cmd.arg("-i").arg(&key).args(["-o", "IdentitiesOnly=yes"]);
        }
        cmd.arg(&c.login).stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::piped());
        #[cfg(windows)]
        {
            use std::os::windows::process::CommandExt;
            cmd.creation_flags(0x0800_0000); // CREATE_NO_WINDOW: no console window flashes up
        }
        self.set_status("connecting", String::new());
        let mut child = match cmd.spawn() {
            Ok(child) => child,
            Err(err) => {
                let why = if err.kind() == std::io::ErrorKind::NotFound {
                    "SSH is not installed on this computer.".to_string()
                } else {
                    err.to_string()
                };
                self.set_status("down", why);
                return;
            }
        };
        let errors = Arc::new(Mutex::new(String::new()));
        if let Some(mut stderr) = child.stderr.take() {
            let errors = errors.clone();
            thread::spawn(move || {
                let mut buf = [0u8; 1024];
                while let Ok(n) = stderr.read(&mut buf) {
                    if n == 0 {
                        break;
                    }
                    errors.lock().unwrap().push_str(&String::from_utf8_lossy(&buf[..n]));
                }
            });
        }
        let run = {
            let mut i = self.inner.lock().unwrap();
            i.child = Some(child);
            i.run
        };
        // ssh prints nothing when it works: the tunnel is up once the local port answers.
        let watcher = self.clone();
        thread::spawn(move || {
            let mut up = false;
            loop {
                thread::sleep(Duration::from_millis(500));
                let exited = {
                    let mut i = watcher.inner.lock().unwrap();
                    if i.run != run {
                        return; // stopped or replaced
                    }
                    let gone = match i.child.as_mut() {
                        Some(ch) => !matches!(ch.try_wait(), Ok(None)),
                        None => true,
                    };
                    if gone {
                        i.child = None;
                    }
                    gone
                };
                if exited {
                    thread::sleep(Duration::from_millis(100)); // let the last error lines arrive
                    let err = errors.lock().unwrap().clone();
                    watcher.set_status("down", why_closed(&err, &c));
                    return;
                }
                if !up && port_open(c.port) {
                    up = true;
                    watcher.set_status("up", String::new());
                }
            }
        });
    }

    pub fn stop(&self) {
        let mut i = self.inner.lock().unwrap();
        i.run += 1;
        if let Some(mut child) = i.child.take() {
            let _ = child.kill();
            let _ = child.wait();
        }
    }

    pub fn snapshot(&self) -> Value {
        let i = self.inner.lock().unwrap();
        let status = if i.status == "new" { "off" } else { i.status };
        json!({ "config": i.config, "status": status, "detail": i.detail })
    }
}

#[tauri::command]
pub fn tunnel_get(tunnel: State<'_, Tunnel>) -> Value {
    tunnel.snapshot()
}

#[tauri::command]
pub fn tunnel_set(tunnel: State<'_, Tunnel>, config: Option<Value>) -> bool {
    tunnel.stop();
    let given = config.as_ref().is_some_and(|c| !c.is_null());
    let clean = config.as_ref().and_then(clean_config);
    tunnel.inner.lock().unwrap().config = clean.clone();
    if given && clean.is_none() {
        tunnel.set_status("down", "Write the login as name@address, for example me@192.168.0.20.".into());
        return false;
    }
    save_config(clean.as_ref());
    tunnel.inner.lock().unwrap().status = "new"; // so the next check always reports the new state
    let _ = tunnel.wake.send(());
    true
}
