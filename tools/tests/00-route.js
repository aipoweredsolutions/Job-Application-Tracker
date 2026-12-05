// Test harness: serves the app at http://localhost:8123 from disk via Playwright routing
// (a secure context, so service workers work). Run this first in each session.
async (page) => {
  const ctx = page.context();
  const ROOT = globalThis.__JOBTRACK_ROOT__ || '/projects/sandbox/Job-Application-Tracker';
  const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', json: 'application/json' };
  await ctx.setOffline(false);
  await ctx.unrouteAll();
  await ctx.route('http://localhost:8123/**', async (route) => {
    let p = route.request().url().replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0];
    if (p.endsWith('/')) p += 'index.html';
    try {
      await route.fulfill({ path: ROOT + decodeURIComponent(p), headers: { 'content-type': types[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-cache' } });
    } catch {
      await route.fulfill({ status: 404, body: 'not found' });
    }
  });
  return 'routing ready';
}
