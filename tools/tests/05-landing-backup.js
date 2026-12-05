// Playwright E2E: landing page, legal pages, links into the app, demo link, backup reminder rules, offline landing.
async (page) => {
  const log = [];
  const ok = (c, m) => (globalThis.__last = m, log.push((c ? 'PASS ' : 'FAIL ') + m));
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/jt-probe/.test(m.text()) && errs.push(m.text()));
  const DAY = 86400000;
  const reset = () => page.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); localStorage.clear(); await new Promise((r) => { const q = indexedDB.deleteDatabase('jobtrack-pro'); q.onsuccess = q.onerror = q.onblocked = r; }); });
  const bar = async () => (await page.isVisible('#backupBar')) ? (await page.textContent('#backupBar')).trim() : '';
  try {
    // ---------- Landing ----------
    await page.goto('http://localhost:8123/');
    await reset();
    const pc = await page.context().newPage(); // fresh tab: no injected scripts
    await pc.goto('http://localhost:8123/');
    await pc.waitForLoadState('networkidle');
    const L = pc;
    ok((await L.textContent('h1')).includes('Take control of your'), 'landing: hero headline');
    ok((await L.textContent('.lead')).includes('Every application. Every interview. Every opportunity. One place.'), 'landing: tagline');
    for (const id of ['features', 'privacy', 'pricing', 'faq']) ok(await L.locator('#' + id).count() === 1, 'landing: section #' + id);
    ok((await L.getAttribute('.nav [data-open-app]', 'href')) === 'app.html', 'landing: nav links to the app');
    ok(await L.isHidden('[data-cfg=price]') && (await L.textContent('#pricing [data-buy]')) === 'Open JobTrack Pro', 'landing: no store configured -> free wording, no dead link');
    ok(await L.isHidden('[data-sell-only]'), 'landing: "pay once" badge hidden when not selling');
    await pc.close();
    // simulate a configured store (init script only on this tab)
    await page.addInitScript(() => { Object.defineProperty(window, 'JOBTRACK_SITE', { configurable: true, set(v) { this.__c = Object.assign(v, { buyUrl: 'https://store.example/buy', supportEmail: 'help@seller.example', sellerName: 'Seller Ltd' }); }, get() { return this.__c; } }); });
    await page.reload();
    ok((await page.getAttribute('#pricing [data-buy]', 'href')) === 'https://store.example/buy', 'landing: buy button uses configured store link');
    ok((await page.textContent('[data-cfg=price]')) === '$29' && await page.isVisible('[data-refund]'), 'landing: price + refund shown when selling');
    ok((await page.getAttribute('.foot [data-cfg-mail]', 'href')) === 'mailto:help@seller.example', 'landing: support email in footer');
    await page.goto('http://localhost:8123/terms.html');
    const terms = await page.textContent('.legal');
    ok(terms.includes('Seller Ltd') && terms.includes('14 days') && terms.includes('help@seller.example'), 'terms: seller, refund, contact filled in');
    await page.goto('http://localhost:8123/privacy.html');
    ok((await page.textContent('.legal')).includes('does not collect, transmit, sell or share'), 'privacy page renders');
    // Unconfigured again for the rest
    await page.context().clearCookies();
    await page.goto('about:blank');
    // new tab to drop the init script
    const p2 = await page.context().newPage();
    await p2.bringToFront();
    p2.on('pageerror', (e) => errs.push(e.message));
    await p2.goto('http://localhost:8123/');
    await p2.click('.hero a[href="app.html?demo=1"]');
    await p2.waitForSelector('.stat-grid');
    ok((await p2.textContent('.stat-card .stat-n')) === '14' && !p2.url().includes('demo=1'), 'landing "Try with sample data" opens app with demo data');
    ok(!(await p2.evaluate(() => document.querySelector('#modal').open)), 'demo link skips the welcome dialog');
    await p2.goto('http://localhost:8123/');
    ok((await p2.textContent('.nav [data-open-app]')) === 'Open my dashboard', 'landing: returning user sees "Open my dashboard"');
    ok(await p2.locator('.nav [data-app-link]').count() >= 2, 'landing: explicit Dashboard navigation is available');
    ok(await p2.locator('.side-foot a[href="./"]').count() === 0, '(sanity) landing has no app sidebar');
    await p2.goto('http://localhost:8123/app.html#/dashboard');
    await p2.waitForSelector('body[data-ready]');
    ok(await p2.locator('.side-foot a[href="./"]').count() === 1, 'app sidebar links back to the landing page');
    ok(await p2.locator('#homeLink[href="./"]').isVisible(), 'app top bar has a visible Home link');
    ok(await p2.locator('[data-home-link]').getAttribute('href') === './', 'app menu has a Back to home link');
    await p2.click('#homeLink');
    ok((await p2.textContent('h1')).includes('Take control of your'), 'home link returns to landing page');
    await p2.goBack();
    await p2.waitForSelector('body[data-ready]');
    ok(p2.url().includes('/app.html#/dashboard'), 'browser Back returns to the dashboard');

    // ---------- Backup reminder ----------
    ok((await (async () => (await p2.isVisible('#backupBar')))()) === false, 'backup reminder: hidden with sample data only');
    // The app's CSP forbids eval, so each state change is a real function.
    const setState = (fn) => p2.evaluate(async (step) => {
      const s = await import('/js/store.js');
      const own = () => s.state.applications.find((x) => x.title === 'Own job');
      if (step === 'add') await s.save('applications', { title: 'Own job', company: 'Mine', status: 'applied', archived: false });
      if (step === 'age') await s.save('applications', { ...own(), createdAt: Date.now() - 2 * 86400000 });
      if (step === 'unsnooze') await s.saveSettings({ backupSnoozeUntil: Date.now() - 1000 });
      if (step === 'old-backup') {
        await s.saveSettings({ lastBackupAt: Date.now() - 8 * 86400000 });
        for (const st of ['applications', 'interviews', 'followups', 'documents', 'notes', 'companies', 'events']) for (const r of s.state[st]) r.updatedAt = Date.now() - 9 * 86400000;
      }
      if (step === 'change') await s.save('applications', { ...own(), notes: 'changed' });
      s.emit();
    }, fn);
    // one fresh own application: not yet (less than a day old)
    await setState('add');
    await p2.waitForTimeout(300);
    ok(!(await p2.isVisible('#backupBar')), 'backup reminder: not shown for a brand-new first application');
    // make it 2 days old
    await setState('age');
    await p2.reload(); await p2.waitForSelector('body[data-ready]');
    const b1 = await (async () => (await p2.isVisible('#backupBar')) ? await p2.textContent('#backupBar') : '')();
    ok(b1.includes('Protect your job search'), 'backup reminder: shown when never backed up');
    // snooze
    await p2.click('[data-action=backupLater]');
    await p2.waitForTimeout(300);
    ok(!(await p2.isVisible('#backupBar')), 'backup reminder: "Remind me tomorrow" hides it');
    await p2.reload(); await p2.waitForSelector('body[data-ready]');
    ok(!(await p2.isVisible('#backupBar')), 'backup reminder: snooze survives reload');
    // un-snooze, back up now
    await setState('unsnooze');
    await p2.waitForTimeout(300);
    const [dl] = await Promise.all([p2.waitForEvent('download'), p2.click('[data-action=backupNow]')]);
    await p2.waitForFunction(async () => { const s = await import('/js/store.js'); return Date.now() - (s.state.settings.lastBackupAt || 0) < 60000; });
    await p2.waitForTimeout(300);
    ok(dl.suggestedFilename().startsWith('jobtrack-pro-backup-') && !(await p2.isVisible('#backupBar')), 'backup reminder: "Back up now" downloads and clears it');
    // 8 days later with no changes -> nothing to remind
    await setState('old-backup');
    await p2.waitForTimeout(300);
    ok(!(await p2.isVisible('#backupBar')), 'backup reminder: not shown when nothing changed since last backup');
    // a change after the backup -> stale reminder
    await setState('change');
    await p2.waitForTimeout(300);
    const b2 = await p2.textContent('#backupBar');
    if (!b2.trim()) log.push('DEBUG ' + JSON.stringify(await p2.evaluate(async () => { const s = await import('/js/store.js'); const b = await import('/js/backup.js'); const x = s.state.settings; return { every: x.backupReminderDays, snooze: x.backupSnoozeUntil, ageDays: (Date.now() - x.lastBackupAt) / 864e5, r: b.backupReminder() }; })));
    ok(b2.includes('8 days ago') && b2.includes('1 record has changed'), 'backup reminder: stale backup with changes -> "' + b2.trim().slice(0, 70) + '…"');
    // setting: off
    await p2.goto('http://localhost:8123/app.html#/settings');
    await p2.waitForSelector('#s_backupEvery');
    await p2.selectOption('#s_backupEvery', '0');
    await p2.waitForTimeout(400);
    ok(!(await p2.isVisible('#backupBar')), 'backup reminder: can be turned off in Settings');
    await p2.selectOption('#s_backupEvery', '14');
    await p2.waitForTimeout(300);
    ok(!(await p2.isVisible('#backupBar')), 'backup reminder: 14-day interval respected (8 days old)');
    await p2.selectOption('#s_backupEvery', '7');

    // ---------- Offline landing + legal pages ----------
    await p2.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });
    const keys = await p2.evaluate(async () => { const out = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) out.push(new URL(r.url).pathname); return out; });
    const pre = await p2.evaluate(async () => (await (await fetch('/sw-manifest.js')).text()));
    ok(['./index.html', './app.html', './privacy.html', './terms.html', './js/site-config.js', './css/landing.css'].every((k) => pre.includes('"' + k + '"')), 'precache list includes landing, app and legal pages');
    ok(['./assets/screens/dashboard-light.jpg', './assets/screens/dashboard-dark.jpg', './assets/screens/pipeline.jpg', './assets/screens/mobile.jpg'].every((k) => pre.includes('"' + k + '"')), 'precache list includes landing screenshots for a complete offline landing page');
    await p2.context().setOffline(true);
    await p2.goto('http://localhost:8123/privacy.html');
    ok((await p2.textContent('h1')) === 'Privacy Policy', 'offline: privacy page opens');
    await p2.goto('http://localhost:8123/app.html#/applications');
    await p2.waitForSelector('body[data-ready]');
    ok((await p2.textContent('h1')) === 'Applications', 'offline: app opens');
    await p2.context().setOffline(false);
    await p2.close();
    ok(errs.length === 0, 'no page errors: ' + errs.join(' / '));
  } catch (e) {
    log.push('ERROR after "' + globalThis.__last + '": ' + e.message.split('\n')[0]);
  }
  return log.join('\n');
}
