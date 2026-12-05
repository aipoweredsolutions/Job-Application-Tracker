#!/usr/bin/env node
/*
 * Builds the files you upload to your web host, plus a .zip of them.
 *
 *   node tools/package.js
 *
 * Output:
 *   dist/jobtrack-pro-site/            the website (landing page, app, legal pages)
 *   dist/jobtrack-pro-site-v<ver>.zip  the same folder, zipped (drag onto Netlify Drop, etc.)
 *
 * The script refreshes the offline cache version first, and warns about any
 * seller settings in js/site-config.js that are still empty.
 * No dependencies: the ZIP writer below uses Node's built-in zlib.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const vm = require('vm');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const SITE = ['index.html', 'app.html', 'privacy.html', 'terms.html', 'manifest.webmanifest', 'sw.js', 'sw-manifest.js', 'css', 'js', 'icons', 'assets'];

// 1. Refresh the service worker version so installed copies pick up this release.
execFileSync(process.execPath, [path.join(__dirname, 'stamp.js')], { stdio: 'inherit' });

// 2. Check the seller settings.
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'js/site-config.js'), 'utf8'), sandbox);
const cfg = sandbox.window.JOBTRACK_SITE || {};
const warnings = [];
if (!/^https:\/\//.test(cfg.buyUrl || '')) warnings.push('buyUrl is empty: the landing page will present the app as free.');
if (!cfg.sellerName) warnings.push('sellerName is empty: Privacy and Terms will use neutral wording ("the seller").');
if (!cfg.supportEmail) warnings.push('supportEmail is empty: no support contact will be shown.');
if (!cfg.sellerCountry) warnings.push('sellerCountry is empty: the Terms will not name a governing law.');
const version = (fs.readFileSync(path.join(root, 'js/constants.js'), 'utf8').match(/APP_VERSION = '([^']+)'/) || [])[1] || '0.0.0';

// 3. Copy the site into dist/.
const dist = path.join(root, 'dist');
const out = path.join(dist, 'jobtrack-pro-site');
fs.rmSync(out, { recursive: true, force: true });
const files = [];
const copy = (rel) => {
  const src = path.join(root, rel);
  if (!fs.existsSync(src)) return;
  if (fs.statSync(src).isDirectory()) return fs.readdirSync(src).forEach((f) => copy(path.join(rel, f)));
  const dst = path.join(out, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  files.push(rel.split(path.sep).join('/'));
};
SITE.forEach(copy);

// 4. Write the zip (store-compatible, deflate).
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
  const name = Buffer.from('jobtrack-pro-site/' + rel, 'utf8');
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
const zipPath = path.join(dist, `jobtrack-pro-site-v${version}.zip`);
fs.writeFileSync(zipPath, Buffer.concat([...locals, ...centrals, end]));

const kb = (n) => (n / 1024).toFixed(0) + ' KB';
console.log(`\nPackaged ${files.length} files -> ${path.relative(root, zipPath)} (${kb(fs.statSync(zipPath).size)})`);
console.log(`Folder: ${path.relative(root, out)}/`);
if (warnings.length) {
  console.log('\nBefore you sell, edit js/site-config.js:');
  warnings.forEach((w) => console.log('  - ' + w));
} else console.log('\nSeller settings look complete.');
