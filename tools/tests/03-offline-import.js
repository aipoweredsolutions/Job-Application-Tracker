// Playwright E2E: import merge never overwrites, duplicate detection, documents in IndexedDB, offline shell + CRUD, update flow.
async (page) => {
  // __WRAPPED__
  const __log = [];
  try {
  const log = [];
  const ok = (c, m) => (globalThis.__last = m, log.push((c ? 'PASS ' : 'FAIL ') + m));
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const closed = () => page.waitForFunction(() => !document.querySelector('#modal').open);
  const ctx = page.context();
  await ctx.setOffline(false);
  const NET = { online: true };
  const ROOT = globalThis.__JOBTRACK_ROOT__ || '/projects/sandbox/Job-Application-Tracker';
  const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png' };
  await ctx.unrouteAll();
  await ctx.route('http://localhost:8123/**', async (route) => {
    if (!NET.online) return route.abort('internetdisconnected');
    let p = route.request().url().replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0];
    if (p.endsWith('/')) p += 'index.html';
    try { await route.fulfill({ path: ROOT + decodeURIComponent(p), headers: { 'content-type': types[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-cache' } }); }
    catch { await route.fulfill({ status: 404, body: 'not found' }); }
  });
  await page.goto('http://localhost:8123/app.html');
  await page.evaluate(async () => { localStorage.clear(); await new Promise((r) => { const q = indexedDB.deleteDatabase('jobtrack-pro'); q.onsuccess = q.onerror = q.onblocked = r; }); });
  await page.reload();
  await page.waitForSelector('body[data-ready]');
  await page.click('#wDemo');
  await page.waitForSelector('.stat-grid');
  // ---------- Import merge safety ----------
  const prep = await page.evaluate(async () => {
    const db = await new Promise((r) => { const q = indexedDB.open('jobtrack-pro'); q.onsuccess = () => r(q.result); });
    const all = (s) => new Promise((r) => { const t = db.transaction(s).objectStore(s).getAll(); t.onsuccess = () => r(t.result); });
    const apps = await all('applications');
    const victim = apps[0];
    const changed = { ...victim, title: 'OVERWRITTEN TITLE' }; // same id, different content
    const sameContentNewId = { ...apps[1], id: 'dup-different-id' }; // duplicate by content
    const brandNew = { id: 'new-app-1', title: 'Imported Role', company: 'Import Co', status: 'applied', appliedDate: '2026-11-01', createdAt: Date.now() };
    const child = { id: 'new-fu-1', appId: 'new-app-1', date: '2026-12-20', status: 'pending', subject: 'x', message: '' };
    const orphan = { id: 'orphan-fu', appId: 'does-not-exist', date: '2026-12-20', status: 'pending' };
    const bad = { id: 'bad', title: 42 };
    const backup = { format: 'jobtrack-pro-backup', version: 1, data: { applications: [changed, sameContentNewId, brandNew, bad], followups: [child, orphan] }, settings: { statuses: [] } };
    const f = new File([JSON.stringify(backup)], 'merge.json', { type: 'application/json' });
    return { victimId: victim.id, victimTitle: victim.title, count: apps.length, json: JSON.stringify(backup) };
  });
  await page.goto('http://localhost:8123/app.html#/settings');
  await page.evaluate((json) => {
    const input = document.querySelector('#importFile');
    const dt = new DataTransfer();
    dt.items.add(new File([json], 'merge.json', { type: 'application/json' }));
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, prep.json);
  await page.waitForSelector('#importReport');
  const rep = await page.$$eval('#importReport tbody tr', (rows) => rows.map((r) => [...r.cells].map((c) => c.textContent.trim()).join(' ')).join(' | '));
  log.push('INFO merge report: ' + rep);
  ok(/Applications 4 1 2 1/.test(rep), 'report: 1 new, 2 duplicates, 1 invalid');
  ok(/Follow-ups 2 1 0 1/.test(rep), 'report: orphan follow-up rejected');
  await page.click('#modal [type=submit]');
  await closed();
  const res = await page.evaluate(async (vid) => {
    const db = await new Promise((r) => { const q = indexedDB.open('jobtrack-pro'); q.onsuccess = () => r(q.result); });
    const all = (s) => new Promise((r) => { const t = db.transaction(s).objectStore(s).getAll(); t.onsuccess = () => r(t.result); });
    const apps = await all('applications');
    return { count: apps.length, victim: apps.find((a) => a.id === vid).title, hasNew: apps.some((a) => a.id === 'new-app-1'), fu: (await all('followups')).some((f) => f.id === 'new-fu-1') };
  }, prep.victimId);
  ok(res.victim === prep.victimTitle, 'existing record NOT overwritten by merge');
  ok(res.count === prep.count + 1 && res.hasNew && res.fu, 'new app + its follow-up imported');
  // invalid file
  await page.evaluate(() => {
    const input = document.querySelector('#importFile');
    const dt = new DataTransfer();
    dt.items.add(new File(['{"hello":1}'], 'x.json'));
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForTimeout(300);
  ok((await page.textContent('#toasts')).includes('not a JobTrack Pro backup'), 'invalid backup rejected with message');

  // ---------- Documents with stored file ----------
  await page.goto('http://localhost:8123/app.html#/documents');
  await page.click('.page-actions [data-action=addDocument]');
  await page.evaluate(() => {
    const dt = new DataTransfer();
    dt.items.add(new File(['%PDF-1.4 test resume'], 'My Resume.pdf', { type: 'application/pdf' }));
    document.querySelector('#f_file').files = dt.files;
  });
  await page.locator('#modal .check-list input').first().check();
  await page.click('#modal [type=submit]');
  await closed();
  ok(await page.locator('tr:has-text("My Resume") >> text=Stored on this device').count() === 1, 'file stored in IndexedDB');
  await page.reload(); await page.waitForSelector('body[data-ready]');
  const blobOk = await page.evaluate(async () => {
    const db = await new Promise((r) => { const q = indexedDB.open('jobtrack-pro'); q.onsuccess = () => r(q.result); });
    const docs = await new Promise((r) => { const t = db.transaction('documents').objectStore('documents').getAll(); t.onsuccess = () => r(t.result); });
    const d = docs.find((x) => x.name === 'My Resume');
    return d && d.blob instanceof Blob && (await d.blob.text()).startsWith('%PDF');
  });
  ok(blobOk, 'stored file survives reload intact');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('tr:has-text("My Resume") [data-action=downloadDocument]')]);
  ok(dl.suggestedFilename() === 'My Resume.pdf', 'stored file downloadable');

  // ---------- Offline ----------
  await page.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); });
  await page.reload(); await page.waitForSelector('body[data-ready]');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });
  await page.waitForFunction(async () => { const k = await caches.keys(); return k.length === 1; });
  const cached = await page.evaluate(async () => { const k = await caches.keys(); const c = await caches.open(k[0]); return { keys: k, n: (await c.keys()).length }; });
  log.push('INFO caches ' + JSON.stringify(cached));
  ok(cached.n >= 30, 'all assets precached');
  // go offline: both browser offline and our fake server down
  NET.online = false;
  await ctx.setOffline(true);
  await page.reload(); await page.waitForSelector('body[data-ready]', { timeout: 10000 });
  await page.waitForTimeout(300);
  ok((await page.textContent('#conn')).includes('Offline'), 'offline indicator shown');
  for (const r of ['applications', 'calendar', 'reports', 'pipeline', 'settings']) {
    await page.goto('http://localhost:8123/app.html#/' + r);
    await page.waitForTimeout(150);
    ok(!(await page.textContent('#view')).includes('went wrong'), 'offline navigation: ' + r);
  }
  // Offline deep link (fresh navigation to a hash route)
  await page.goto('http://localhost:8123/app.html?source=pwa#/followups');
  await page.waitForSelector('body[data-ready]');
  ok((await page.textContent('h1')) === 'Follow-ups', 'offline cold start via start_url');
  // Offline CRUD
  await page.click('#addBtn');
  await page.fill('#f_title', 'Offline Created Role');
  await page.fill('#f_company', 'Airplane Mode Ltd');
  await page.click('#modal [type=submit]');
  await closed();
  await page.reload(); await page.waitForSelector('body[data-ready]');
  await page.goto('http://localhost:8123/app.html#/applications?q=Airplane');
  await page.waitForTimeout(200);
  ok((await page.textContent('#appResults')).includes('Offline Created Role'), 'offline create persisted across reload');
  // Back online
  await ctx.setOffline(false);
  NET.online = true;
  await page.waitForTimeout(11000);
  ok((await page.textContent('#conn')).includes('Online'), 'online indicator restored');
  const sw = await page.evaluate(() => !!navigator.serviceWorker.controller);
  ok(sw, 'page controlled by service worker');
  ok(errs.length === 0, 'no page errors: ' + errs.join(' / '));
  return log.join('\n');
  } catch (e) { return (typeof log !== 'undefined' ? '' : '') + 'ERROR: ' + e.message.split('\n')[0] + '\nAT STEP AFTER: ' + (globalThis.__last || '?'); }
}