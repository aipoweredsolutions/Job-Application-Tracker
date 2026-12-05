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
  remove(k) {
    try {
      localStorage.removeItem('jt_' + k);
    } catch {
      /* storage may be unavailable; nothing to remove */
    }
  },
};

const HEX = /^#[0-9a-f]{6}$/i;
export const DEFAULT_PALETTE = Object.freeze({ version: 1, light: '#8b7cf6', dark: '#9d8fff' });
export const PALETTE_PRESETS = Object.freeze({
  indigo: { label: 'Indigo', light: '#8b7cf6', dark: '#9d8fff' },
  ocean: { label: 'Ocean', light: '#0ea5e9', dark: '#38bdf8' },
  emerald: { label: 'Emerald', light: '#10b981', dark: '#34d399' },
  rose: { label: 'Rose', light: '#e11d48', dark: '#fb7185' },
  amber: { label: 'Amber', light: '#d97706', dark: '#fbbf24' },
});

/** Return only safe six-digit colour values; malformed saved preferences never affect the UI. */
export function getPalette() {
  const stored = prefs.get('palette', {});
  return {
    version: 1,
    light: HEX.test(stored?.light || '') ? stored.light.toLowerCase() : DEFAULT_PALETTE.light,
    dark: HEX.test(stored?.dark || '') ? stored.dark.toLowerCase() : DEFAULT_PALETTE.dark,
    custom: HEX.test(stored?.light || '') || HEX.test(stored?.dark || ''),
  };
}

export function applyPalette(resolvedTheme) {
  const stored = prefs.get('palette', {});
  const accent = stored && HEX.test(stored[resolvedTheme] || '') ? stored[resolvedTheme].toLowerCase() : '';
  if (accent) document.documentElement.style.setProperty('--user-accent', accent);
  else document.documentElement.style.removeProperty('--user-accent');
}

export function setPalette(palette) {
  const next = {
    version: 1,
    light: HEX.test(palette?.light || '') ? palette.light.toLowerCase() : DEFAULT_PALETTE.light,
    dark: HEX.test(palette?.dark || '') ? palette.dark.toLowerCase() : DEFAULT_PALETTE.dark,
  };
  prefs.set('palette', next);
  applyTheme();
}

export function resetPalette() {
  prefs.remove('palette');
  applyTheme();
}
export const go = (hash) => {
  if (location.hash === hash) window.dispatchEvent(new Event('jt:rerender'));
  else location.hash = hash;
};
export const rerender = () => window.dispatchEvent(new Event('jt:rerender'));

/** PWA install state shared between the shell and the settings page. */
export const pwa = { deferred: null, installed: false, updateReady: null };

export function applyTheme(mode = prefs.get('theme', 'system')) {
  const dark = mode === 'dark' || (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const resolvedTheme = dark ? 'dark' : 'light';
  document.documentElement.dataset.theme = resolvedTheme;
  document.documentElement.dataset.themeMode = mode;
  applyPalette(resolvedTheme);
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = dark ? '#0f1226' : '#2a3170';
}
export function setTheme(mode) {
  prefs.set('theme', mode);
  applyTheme(mode);
}
