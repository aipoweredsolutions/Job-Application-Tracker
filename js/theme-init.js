// Runs before first paint to avoid a light/dark or accent-colour flash.
(function () {
  try {
    var mode = JSON.parse(localStorage.getItem('jt_theme') || '"system"');
    var resolved = mode === 'dark' || (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    document.documentElement.dataset.theme = resolved;
    var palette = JSON.parse(localStorage.getItem('jt_palette') || '{}');
    var accent = palette && palette[resolved];
    if (typeof accent === 'string' && /^#[0-9a-f]{6}$/i.test(accent)) {
      document.documentElement.style.setProperty('--user-accent', accent.toLowerCase());
    }
  } catch (e) {
    // Preferences are optional. CSS defaults apply if storage is unavailable or malformed.
  }
})();
