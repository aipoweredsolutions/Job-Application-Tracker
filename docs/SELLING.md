# Selling JobTrack Pro – Launch Guide

This guide takes you from this repository to a live product page that takes payments. Allow about an hour.

---

## 1. Fill in your details (5 minutes)

Edit **one file**: `js/site-config.js`.

| Setting | What to enter | Where it appears |
|---|---|---|
| `sellerName` | Your business or trading name | Footer, Privacy Policy, Terms |
| `sellerCountry` | The law that governs your Terms, e.g. `England and Wales`, `the State of California` | Terms §9 |
| `supportEmail` | A mailbox you check | Footer, Privacy, Terms, FAQ, the app's Settings page |
| `buyUrl` | Your checkout link (must start with `https://`) | Every "Get JobTrack Pro" button |
| `price` | Shown exactly as written, e.g. `$29`, `£24`, `€27` | Pricing card |
| `priceNote` | e.g. `One-time payment. No subscription.` | Under the price |
| `refundDays` | e.g. `14`, or `0` if you offer no refunds | Pricing card, FAQ, Terms §5 |
| `appUrl` | `app.html`, or `''` (see section 2) | "Open app" and "Try with sample data" buttons |
| `legalUpdated` | Today's date, `YYYY-MM-DD` | Privacy and Terms |

Empty fields are hidden or replaced with neutral wording, so the site never shows a broken link or a placeholder. Until you set `buyUrl`, the landing page presents the app as free.

Then build the right artifact:

```bash
# Development / review builds: warnings are shown but do not block output
node tools/package.js --mode full
node tools/package.js --mode landing

# Paid-production builds: refuse to build until required seller details are present
node tools/package.js --mode full --release
node tools/package.js --mode landing --release
```

`full` creates `dist/jobtrack-pro-full/` (landing, app, PWA and legal pages).
`landing` creates `dist/jobtrack-pro-landing/` (public marketing and legal pages only; it physically excludes `app.html`, the PWA and all app code). Each folder also has a same-named zip in `dist/`.

---

## 2. Choose how buyers get the app

JobTrack Pro has no server, so it **cannot verify licences**. Anyone who knows the app's address can use it. Client-side licence keys would be trivial to bypass, so the product doesn't pretend to have them. Choose the model that suits you:

### Model A – Public landing page, separate buyer app (recommended)
Best for non-technical buyers. It works on every device and installs as an app.

1. Set a real `buyUrl`, then set `appUrl: ''` in `js/site-config.js`.
2. Run `node tools/package.js --mode landing --release` and deploy **only** `dist/jobtrack-pro-landing/` to the public site, for example `jobtrackpro.com`. This artifact contains no app code or PWA files, so visitors cannot navigate to `app.html` there.
3. For the buyer app URL, set `appUrl: 'app.html'` in `js/site-config.js`, run `node tools/package.js --mode full --release`, and deploy `dist/jobtrack-pro-full/` to an unguessable HTTPS address, for example `app-7f3k9q.netlify.app`.
4. In your store, set the product delivery or redirect link to `https://<buyer-app-host>/app.html`.

Risk: a buyer could share the buyer URL. A static offline app cannot verify licences without a backend. This is the honest trade-off for a privacy-first, serverless product. You can use a new URL for future buyers, while existing installed copies keep working offline.

### Model B – Open app, paid support or "pay what you want"
Set `appUrl: 'app.html'`, then run `node tools/package.js --mode full --release` and deploy `dist/jobtrack-pro-full/` to one public site. The landing page's **Try with sample data** button doubles as a free trial. This is simplest and best for building an audience, but anyone can use the app without paying.

### Model C – Sell the files on Etsy (for technical buyers or resellers)

Use the Etsy-specific buyer delivery pack:

1. Fill in your legal seller name, country, support email, price, refund period and legal date in `js/site-config.js`. A checkout URL is optional for this ZIP-only delivery model.
2. Run `node tools/package.js --mode etsy --release`.
3. Upload `dist/jobtrack-pro-etsy-v1.0.0.zip` to Etsy as the digital download. It contains `START_HERE.md`, which tells buyers how to host and install the PWA.
4. Copy the title, description, buyer note and screenshot guidance from `docs/ETSY_LISTING.md` into the listing.

Buyers must host the package on HTTPS. Opening `index.html` from a folder **does not work**, because browsers block the app's scripts and offline mode on `file://`. Make this requirement prominent in the Etsy listing. This delivery model is suited to technical buyers, not typical job seekers.

---

## 3. Host it (free options)

Any static host with HTTPS works. The site uses relative paths, so subfolders are fine.

| Host | How |
|---|---|
| **Netlify Drop** | Drag the relevant generated folder (`dist/jobtrack-pro-full/` or `dist/jobtrack-pro-landing/`) onto https://app.netlify.com/drop |
| **Cloudflare Pages** | Create a project and upload the folder |
| **GitHub Pages** | Repository Settings > Pages > choose the branch and `/ (root)` |
| **Vercel** | `vercel deploy dist/jobtrack-pro-full` (or `dist/jobtrack-pro-landing`) |

After deploying the **full** artifact, open the app once, wait a few seconds, then switch off Wi-Fi and reload. Everything should still work. The smaller public landing-only artifact intentionally does not install a service worker.

---

## 4. Set up the store

Any of these handle payment, tax and delivery for digital products: Gumroad, Lemon Squeezy, Paddle, Payhip, Stripe Payment Links, Etsy (digital).

Suggested listing:

> **JobTrack Pro – Take Control of Your Job Search**
> Every application. Every interview. Every opportunity. One place.
> A private job application tracker that works offline. No account, no subscription, no cloud. Your data never leaves your device.
> - Dashboard, pipeline board, interview and follow-up tracking, calendar
> - 8 professional email templates, salary comparison, reports and CSV export
> - Installs on Windows, Mac, Android and iPhone; works without internet
> - Built-in backup and restore

Screenshots for the listing are in `assets/screens/`. `dashboard-light.jpg` also serves as the social-media preview image.

Ready-made answers to common customer questions are in the landing page FAQ (`index.html`, `#faq`).

---

## 5. Legal checklist

The Privacy Policy and Terms (`privacy.html`, `terms.html`) accurately describe how the app works: no data collection, local storage only, no notifications while closed. They're **templates, not legal advice**.

- [ ] Have them reviewed for your country, especially consumer refund rights (for example, the EU and UK 14-day withdrawal rules for digital content) and the liability wording.
- [ ] If your web host keeps visitor logs, check that the "Web hosting" paragraph in the privacy policy matches what they do.
- [ ] Make sure your store's refund policy matches `refundDays`.
- [ ] Update `legalUpdated` whenever you change either page.

---

## 6. Before launch: test on real devices

The automated tests (`docs/TESTING.md`) run in headless Chromium. Before taking money, spend 20 minutes on real hardware:

- [ ] Windows or Mac in Chrome or Edge: install, close, reopen offline
- [ ] Android in Chrome: Install app, use it in airplane mode
- [ ] iPhone in Safari: Add to Home Screen, use it offline, back up and restore
- [ ] Buy your own product through the store and confirm the delivery link works

---

## 7. Releasing updates

1. Make your changes and update `CHANGELOG.md` plus `APP_VERSION` in `js/constants.js` when appropriate.
2. Run the reproducible browser checks:
   ```bash
   npm install
   npx playwright install chromium
   npm run test:e2e
   ```
3. Run the appropriate strict release build (`node tools/package.js --mode full --release` or `--mode landing --release`).
4. Upload the generated folder to the same address.

Installed copies show **"A new version of JobTrack Pro is ready – Update now"** the next time they open online. User data is never touched by updates.
