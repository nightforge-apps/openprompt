// Connects the page to the Tauri (Rust) side of OpenPrompt: saving, the clipboard, the helper AI, the SSH tunnel,
// and the window's own top bar (this window has no Windows title bar; the page draws the buttons).
(() => {
  'use strict';
  const tauri = window.__TAURI__;
  const invoke = tauri.core.invoke;
  const listen = tauri.event.listen;
  // Saved state is handed over before the page starts, so the page can read it right away.
  const boot = window.__OPENPROMPT_BOOT__ || { data: null, persist: false, query: '' };

  const closeHandlers = [];
  listen('app-close', async () => {
    try { await Promise.all(closeHandlers.map((h) => h())); } catch { /* close anyway */ }
    invoke('win_destroy');
  });

  window.openprompt = {
    query: boot.query,
    version: boot.version || '',
    openLink: (which) => invoke('open_link', { which }), // 'donate' or 'github'
    win: {
      setTheme: (theme) => invoke('win_set_theme', { theme }), // 'system', 'light' or 'dark'
      setZoom: (scale) => invoke('win_set_zoom', { scale }),
    },
    onClose: (fn) => closeHandlers.push(fn),
    copy: (text) => invoke('copy_text', { text: String(text ?? '') }),
    store: {
      load: () => ({ data: boot.data, persist: boot.persist }),
      save: (data) => { invoke('store_save', { data }); },
      saveNow: (data) => invoke('store_save', { data }),
    },
    ai: {
      models: (url, key) => invoke('ai_models', { url: url || '', key: key || '' }),
      detect: (candidates) => invoke('ai_detect', { candidates: candidates || [] }),
      rewrite: (payload) => invoke('ai_rewrite', { payload }),
      cancel: (id) => invoke('ai_cancel', { id }),
      onEvent: (cb) => listen('ai-event', (e) => cb(e.payload)),
    },
    tunnel: {
      get: () => invoke('tunnel_get'),
      set: (config) => invoke('tunnel_set', { config: config || null }),
      onStatus: (cb) => listen('tunnel-status', (e) => cb(e.payload)),
    },
    updates: {
      autoCheck: !boot.test, // test copies check only when asked (--action=update or update-now)
      check: () => invoke('update_check'),
      install: () => invoke('update_install'),
      onProgress: (cb) => listen('update-progress', (e) => cb(e.payload)),
    },
  };

  // ---------------------------------------------------------------- window top bar
  // Drag the window by the empty top areas (double-click maximizes), like a normal title bar.
  for (const sel of ['.topbar', '.side-top']) {
    const area = document.querySelector(sel);
    if (area) area.setAttribute('data-tauri-drag-region', 'deep');
  }
  // Minimize, maximize and close, drawn like Windows 11's own buttons.
  const topbar = document.querySelector('.topbar');
  if (topbar) {
    const ctrls = document.createElement('div');
    ctrls.className = 'win-ctrls';
    ctrls.innerHTML =
      '<button type="button" class="win-btn" data-act="min" tabindex="-1" aria-label="Minimize">\uE921</button>' +
      '<button type="button" class="win-btn" data-act="max" tabindex="-1" aria-label="Maximize">\uE922</button>' +
      '<button type="button" class="win-btn win-close" data-act="close" tabindex="-1" aria-label="Close">\uE8BB</button>';
    topbar.appendChild(ctrls);
    const maxBtn = ctrls.querySelector('[data-act="max"]');
    const showMax = (maximized) => {
      maxBtn.textContent = maximized ? '\uE923' : '\uE922';
      const tx = window.OpenPromptI18n ? window.OpenPromptI18n.t : (x) => x; // i18n.js loads first
      maxBtn.setAttribute('aria-label', tx(maximized ? 'Restore' : 'Maximize'));
    };
    ctrls.addEventListener('click', (e) => {
      const act = e.target.closest('.win-btn')?.dataset.act;
      if (act === 'min') invoke('win_minimize');
      else if (act === 'max') invoke('win_toggle_maximize');
      else if (act === 'close') invoke('win_close');
    });
    listen('window-maximized', (e) => showMax(!!e.payload));
    invoke('win_is_maximized').then(showMax);
  }

  // ---------------------------------------------------------------- browser behavior this app doesn't want
  // No reloading (it would start over from stale saved state), printing or browser menus outside text.
  document.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && (k === 'r' || k === 'p'))) e.preventDefault();
  }, true);
  document.addEventListener('contextmenu', (e) => {
    const editable = e.target.closest('textarea, input, [contenteditable="true"]');
    if (!editable && !String(window.getSelection())) e.preventDefault();
  });
})();
