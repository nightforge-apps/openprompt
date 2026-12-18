// Saved state (settings and Recents): one plain file in the user's home folder, ~/.openprompt/state.json.
// Browser storage alone was not reliable: a launch from another program can get a different copy of it.
// Test runs (--test) keep nothing unless given --state=<file>.
use serde::Serialize;
use serde_json::Value;
use std::{fs, io::Write, path::PathBuf};

pub struct Store {
    file: PathBuf,
    pub persist: bool,
}

pub fn home() -> PathBuf {
    std::env::var_os("USERPROFILE")
        .or_else(|| std::env::var_os("HOME"))
        .map(PathBuf::from)
        .unwrap_or_else(|| PathBuf::from("."))
}

impl Store {
    pub fn new(state_arg: Option<String>, test: bool) -> Self {
        let persist = !test || state_arg.is_some();
        let file = state_arg
            .map(PathBuf::from)
            .unwrap_or_else(|| home().join(".openprompt").join("state.json"));
        Store { file, persist }
    }

    pub fn read(&self) -> Option<Value> {
        if !self.persist {
            return None;
        }
        let text = fs::read_to_string(&self.file).ok()?;
        serde_json::from_str(&text).ok()
    }

    pub fn write(&self, data: &Value) -> bool {
        if !self.persist || !data.is_object() {
            return false;
        }
        let mut json = Vec::new();
        let mut ser = serde_json::Serializer::with_formatter(&mut json, serde_json::ser::PrettyFormatter::with_indent(b" "));
        if data.serialize(&mut ser).is_err() || json.len() > 8_000_000 {
            return false;
        }
        if let Some(dir) = self.file.parent() {
            let _ = fs::create_dir_all(dir);
        }
        // Write a whole new copy, then swap it in, so a crash never leaves half a file.
        let tmp = self.file.with_extension("json.tmp");
        let ok = fs::File::create(&tmp)
            .and_then(|mut f| f.write_all(&json).and_then(|_| f.sync_all()))
            .and_then(|_| fs::rename(&tmp, &self.file));
        if let Err(err) = ok {
            eprintln!("save failed: {err}");
            let _ = fs::remove_file(&tmp);
            return false;
        }
        true
    }
}
