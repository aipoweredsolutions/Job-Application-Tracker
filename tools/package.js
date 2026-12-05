#!/usr/bin/env node
/*
 * Build a deployable JobTrack Pro release.
 *
 *   node tools/package.js                         # full site, warnings only (development)
 *   node tools/package.js --mode full --release    # paid full-site release: validates seller settings
 *   node tools/package.js --mode landing --release # public marketing-only release: no app files
 *   node tools/package.js --mode etsy --release    # Etsy buyer-download ZIP with START_HERE guide
 *
 * Modes:
 *   full    Landing, app, legal pages and PWA. Use for an open app or a private buyer app URL.
 *   landing Marketing and legal pages only. The app code, manifest and service worker are omitted.
 *   etsy    A full buyer-download package with START_HERE.md and no seller-only development guides.
 *
 * Output is dist/jobtrack-pro-{full|landing|etsy}/ and a same-named ZIP.
 * No dependencies: this uses Node's standard library only.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const vm = require('vm');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const args = new Set(process.argv.slice(2));
const modeAt = process.argv.indexOf('--mode');
const mode = modeAt >= 0 ? process.argv[modeAt + 1] : 'full';
const release = args.has('--release');
const help = args.has('--help') || args.has('-h');

if (help || !['full', 'landing', 'etsy'].includes(mode)) {
  console.log(`Usage:
  node tools/package.js [--mode full|landing|etsy] [--release]

  full     = landing, app, legal pages and PWA
  landing  = public marketing/legal site only; app files are excluded
  etsy     = buyer-download full PWA with START_HERE.md
  --release = fail when required seller settings are incomplete`);
  process.exit(help ? 0 : 1);
}

const readConfig = () => {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/site-config.js'), 'utf8'), sandbox, { filename: 'js/site-config.js' });
  return sandbox.window.JOBTRACK_SITE || {};
};
const cfg = readConfig();
const isHttps = (v) => /^https:\/\/.+/i.test(String(v || '').trim());
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());
const isISODate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));
const appUrl = String(cfg.appUrl ?? 'app.html').trim();
const appUrlValid = !appUrl || isHttps(appUrl) || /^[\w./-]+$/.test(appUrl);
const releaseErrors = [];
const warnings = [];

if (mode !== 'etsy' && !isHttps(cfg.buyUrl)) warnings.push('buyUrl is empty or invalid: the landing page will present the app as free.');
if (!String(cfg.sellerName || '').trim()) warnings.push('sellerName is empty: Privacy and Terms use neutral wording ("the seller").');
if (!isEmail(cfg.supportEmail)) warnings.push('supportEmail is missing or invalid: no reliable support contact is shown.');
if (!String(cfg.sellerCountry || '').trim()) warnings.push('sellerCountry is empty: Terms do not name a governing law.');
if (!String(cfg.price || '').trim()) warnings.push('price is empty: no purchase price is shown.');
if (!isISODate(cfg.legalUpdated)) warnings.push('legalUpdated must be an ISO date such as 2026-12-05.');
if (!appUrlValid) warnings.push('appUrl must be empty, a relative path, or an HTTPS URL.');

if (release) {
  const needsCheckout = mode !== 'etsy';
  if (needsCheckout && !isHttps(cfg.buyUrl)) releaseErrors.push('buyUrl must be a real HTTPS checkout URL.');
  if (!String(cfg.sellerName || '').trim()) releaseErrors.push('sellerName is required.');
  if (!isEmail(cfg.supportEmail)) releaseErrors.push('supportEmail must be a valid monitored email address.');
  if (!String(cfg.sellerCountry || '').trim()) releaseErrors.push('sellerCountry is required.');
  if (!String(cfg.price || '').trim()) releaseErrors.push('price is required.');
  if (!Number.isInteger(Number(cfg.refundDays)) || Number(cfg.refundDays) < 0) releaseErrors.push('refundDays must be a whole number of 0 or more.');
  if (!isISODate(cfg.legalUpdated)) releaseErrors.push('legalUpdated must be a valid YYYY-MM-DD date.');
  if (!appUrlValid) releaseErrors.push('appUrl is invalid.');
  if (mode === 'landing' && appUrl) releaseErrors.push('landing releases require appUrl: \'\' so the public package has no buyer-app link.');
  if ((mode === 'full' || mode === 'etsy') && !appUrl) releaseErrors.push(`${mode} releases require a non-empty appUrl. Use --mode landing for a public marketing-only site.`);
}
if (releaseErrors.length) {
  console.error('\nRelease package not created. Fix js/site-config.js:');
  releaseErrors.forEach((e) => console.error('  - ' + e));
  process.exit(1);
}

// Refresh the cache manifest before copying a full PWA build.
if (mode !== 'landing') execFileSync(process.execPath, [path.join(__dirname, 'stamp.js')], { stdio: 'inherit' });

const FULL = [
  'index.html', 'app.html', 'privacy.html', 'terms.html', 'manifest.webmanifest', 'sw.js', 'sw-manifest.js',
  'css', 'js', 'icons', 'assets', 'README.md', 'LICENSE.md', 'CHANGELOG.md', 'docs', 'START_HERE.md',
];
const ETSY = [
  'index.html', 'app.html', 'privacy.html', 'terms.html', 'manifest.webmanifest', 'sw.js', 'sw-manifest.js',
  'css', 'js', 'icons', 'assets', 'README.md', 'LICENSE.md', 'CHANGELOG.md', 'START_HERE.md',
];
const LANDING = ['index.html', 'privacy.html', 'terms.html', 'css/landing.css', 'js/site-config.js', 'js/landing.js', 'icons', 'assets', 'README.md', 'LICENSE.md', 'CHANGELOG.md'];
const artifact = `jobtrack-pro-${mode}`;
const dist = path.join(root, 'dist');
const out = path.join(dist, artifact);
fs.rmSync(out, { recursive: true, force: true });
const files = [];
const copy = (rel) => {
  const src = path.join(root, rel);
  if (!fs.existsSync(src)) throw new Error(`Required release file is missing: ${rel}`);
  if (fs.statSync(src).isDirectory()) {
    for (const name of fs.readdirSync(src)) {
      if (rel === 'docs' && name === 'TESTING.md') continue; // buyer-facing release does not need development test detail
      copy(path.join(rel, name));
    }
    return;
  }
  const dst = path.join(out, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  files.push(rel.split(path.sep).join('/'));
};
(mode === 'landing' ? LANDING : mode === 'etsy' ? ETSY : FULL).forEach(copy);

// The public landing artifact deliberately has no service worker or app assets.
// Disable the registration attempt in its copied config, without altering the source configuration.
if (mode === 'landing') {
  fs.appendFileSync(
    path.join(out, 'js/site-config.js'),
    '\n// Added by tools/package.js for the public landing-only artifact.\nwindow.JOBTRACK_SITE.appUrl = \"\";\nwindow.JOBTRACK_SITE.enableOfflineLanding = false;\n'
  );
}

// Validate the actual artifact, not merely source files.
const required = mode === 'landing'
  ? ['index.html', 'privacy.html', 'terms.html', 'css/landing.css', 'js/site-config.js', 'js/landing.js']
  : ['index.html', 'app.html', 'privacy.html', 'terms.html', 'manifest.webmanifest', 'sw.js', 'sw-manifest.js', 'js/app.js', 'css/styles.css', 'js/site-config.js', 'START_HERE.md'];
const missing = required.filter((rel) => !fs.existsSync(path.join(out, rel)));
if (mode === 'landing') {
  for (const forbidden of ['app.html', 'manifest.webmanifest', 'sw.js', 'sw-manifest.js', 'js/app.js', 'css/styles.css']) {
    if (fs.existsSync(path.join(out, forbidden))) missing.push(`forbidden file present: ${forbidden}`);
  }
}
if (missing.length) throw new Error(`Artifact validation failed:\n${missing.map((x) => `  - ${x}`).join('\n')}`);

// ZIP writer (standard deflate ZIP; works with Windows Explorer, macOS Archive Utility and store uploads).
const crcTable = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const now = new Date();
const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
const locals = [], centrals = [];
let offset = 0;
for (const rel of files) {
  const data = fs.readFileSync(path.join(out, rel));
  const comp = zlib.deflateRawSync(data, { level: 9 });
  const name = Buffer.from(`${artifact}/${rel}`, 'utf8');
  const crc = crc32(data);
  const head = Buffer.alloc(30);
  head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(0x0800, 6); head.writeUInt16LE(8, 8);
  head.writeUInt16LE(dosTime, 10); head.writeUInt16LE(dosDate, 12); head.writeUInt32LE(crc, 14);
  head.writeUInt32LE(comp.length, 18); head.writeUInt32LE(data.length, 22); head.writeUInt16LE(name.length, 26);
  locals.push(head, name, comp);
  const cen = Buffer.alloc(46);
  cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8); cen.writeUInt16LE(8, 10);
  cen.writeUInt16LE(dosTime, 12); cen.writeUInt16LE(dosDate, 14); cen.writeUInt32LE(crc, 16);
  cen.writeUInt32LE(comp.length, 20); cen.writeUInt32LE(data.length, 24); cen.writeUInt16LE(name.length, 28); cen.writeUInt32LE(offset, 42);
  centrals.push(cen, name);
  offset += head.length + name.length + comp.length;
}
const cdSize = centrals.reduce((n, b) => n + b.length, 0);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(cdSize, 12); end.writeUInt32LE(offset, 16);
const version = (fs.readFileSync(path.join(root, 'js/constants.js'), 'utf8').match(/APP_VERSION = '([^']+)'/) || [])[1] || '0.0.0';
const zipPath = path.join(dist, `${artifact}-v${version}.zip`);
fs.writeFileSync(zipPath, Buffer.concat([...locals, ...centrals, end]));

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
console.log(`\nBuilt ${mode} artifact: ${files.length} files`);
console.log(`Folder: ${path.relative(root, out)}/`);
console.log(`ZIP:    ${path.relative(root, zipPath)} (${kb(fs.statSync(zipPath).size)})`);
if (warnings.length) {
  console.log('\nLaunch warnings from js/site-config.js:');
  warnings.forEach((w) => console.log('  - ' + w));
  console.log(mode === 'etsy'
    ? 'Use --release once your seller and legal details are complete.'
    : 'Use --release once you have final seller and checkout details; it will fail until they are complete.');
} else {
  if (mode === 'full' && appUrl === 'app.html') {
    console.log('\nNote: this full artifact exposes app.html publicly. That is suitable for an intentionally open app, not private buyer delivery.');
  }
  if (mode === 'etsy') {
    console.log('\nEtsy buyer package created. Upload the ZIP to Etsy as a digital download and make the hosting requirement clear in your listing.');
  }
  console.log('\nRelease configuration passed.');
}
