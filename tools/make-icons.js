#!/usr/bin/env node
// Generates all PNG icons from vector shapes (no dependencies). Run: node tools/make-icons.js
const fs = require('fs');
const zlib = require('zlib');
const path = require('path');
const out = path.join(__dirname, '..', 'icons');

const crcTable = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
function png(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// ---- signed distance helpers (100x100 design space) ----
const rrect = (px, py, x0, y0, x1, y1, r) => { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2 - r, hy = (y1 - y0) / 2 - r; const dx = Math.abs(px - cx) - hx, dy = Math.abs(py - cy) - hy; return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r; };
const seg = (px, py, ax, ay, bx, by) => { const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay; const h = Math.max(0, Math.min(1, (pax * bax + pay * bay) / (bax * bax + bay * bay))); return Math.hypot(pax - bax * h, pay - bay * h); };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));

function shade(x, y, { maskable }) {
  // returns [r,g,b,a] 0..255, x/y in 0..100
  let col = [0, 0, 0, 0];
  const inBg = maskable ? 1 : rrect(x, y, 0, 0, 100, 100, 22) < 0 ? 1 : 0;
  if (!inBg) return col;
  col = [...mix(hex('#232a6b'), hex('#6a5ae0'), Math.min(1, Math.max(0, (x + y) / 200))), 255];
  // content scale about the centre (smaller for maskable safe zone)
  const s = maskable ? 0.78 : 1;
  const u = 50 + (x - 50) / s, v = 50 + (y - 50) / s;
  const aa = 0.5 / s;
  const cov = (d) => Math.max(0, Math.min(1, 0.5 - d / (2 * aa) * 1.0));
  const over = (c, rgb, a) => [c[0] + (rgb[0] - c[0]) * a, c[1] + (rgb[1] - c[1]) * a, c[2] + (rgb[2] - c[2]) * a, 255];
  // handle (ring part above body)
  const handle = Math.max(rrect(u, v, 38, 27, 62, 48, 6), -rrect(u, v, 43, 32, 57, 50, 2.5));
  if (v < 44) col = over(col, [255, 255, 255], cov(handle));
  // body
  col = over(col, [255, 255, 255], cov(rrect(u, v, 22, 38, 78, 76, 7)));
  // lavender band
  col = over(col, hex('#d9d4ff'), cov(Math.max(rrect(u, v, 22, 38, 78, 76, 7), -(v - 52)) ) * 0.0);
  // check mark
  const dchk = Math.min(seg(u, v, 36, 57, 46, 67, 6), seg(u, v, 46, 67, 65, 47)) - 3.6;
  col = over(col, hex('#2a3170'), cov(dchk));
  return col;
}
function render(size, opt) {
  const buf = Buffer.alloc(size * size * 4);
  const SS = 3;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const c = shade(((x + (sx + 0.5) / SS) / size) * 100, ((y + (sy + 0.5) / SS) / size) * 100, opt);
      r += c[0] * c[3]; g += c[1] * c[3]; b += c[2] * c[3]; a += c[3];
    }
    const o = (y * size + x) * 4;
    if (a > 0) { buf[o] = r / a; buf[o + 1] = g / a; buf[o + 2] = b / a; buf[o + 3] = a / (SS * SS); }
  }
  return png(size, size, buf);
}
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'icon-192.png'), render(192, {}));
fs.writeFileSync(path.join(out, 'icon-512.png'), render(512, {}));
fs.writeFileSync(path.join(out, 'icon-maskable-512.png'), render(512, { maskable: true }));
fs.writeFileSync(path.join(out, 'apple-touch-icon.png'), render(180, { maskable: true }));
fs.writeFileSync(path.join(out, 'favicon-32.png'), render(32, {}));
fs.writeFileSync(path.join(out, 'icon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#232a6b"/><stop offset="1" stop-color="#6a5ae0"/></linearGradient></defs>
  <rect width="100" height="100" rx="22" fill="url(#g)"/>
  <path d="M43 44V35a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 57 35v9" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  <rect x="22" y="38" width="56" height="38" rx="7" fill="#fff"/>
  <path d="M36 57l10 10 19-20" fill="none" stroke="#2a3170" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`);
console.log('icons written to', out);
