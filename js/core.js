// Tiny shared registry so views can declare behaviour without importing each other.
export const actions = {}; // click handlers, referenced by data-action="name"
export const changes = {}; // change handlers, referenced by data-change="name"
export const inputs = {}; // input handlers, referenced by data-input="name"

export const prefs = {
  get(k, d) {
    try {
      const v = localStorage.getItem('jt_' + k);
      return v === null ? d : JSON.parse(v);
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('jt_' + k, JSON.stringify(v));
    } catch {
      /* storage may be unavailable; preferences simply won't persist */
    }
  },
};
export const go = (hash) => {
  if (location.hash === hash) window.dispatchEvent(new Event('jt:rerender'));
  else location.hash = hash;
};
export const rerender = () => window.dispatchEvent(new Event('jt:rerender'));

/** PWA install state shared between the shell and the settings page. */
export const pwa = { deferred: null, installed: false, updateReady: null };

export function applyTheme(mode = prefs.get('theme', 'system')) {
  const dark = mode === 'dark' || (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.themeMode = mode;
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = dark ? '#0f1226' : '#2a3170';
}
export function setTheme(mode) {
  prefs.set('theme', mode);
  applyTheme(mode);
}
