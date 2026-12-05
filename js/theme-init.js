// Runs before first paint to avoid a light/dark flash.
(function () {
  try {
    var m = JSON.parse(localStorage.getItem('jt_theme') || '"system"');
    var dark = m === 'dark' || (m === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  } catch (e) {}
})();
