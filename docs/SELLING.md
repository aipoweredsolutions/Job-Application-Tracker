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

Then run:

```bash
node tools/package.js
```

This updates the offline cache version, checks your settings (it lists anything still empty), and creates:

- `dist/jobtrack-pro-site/`: the folder to upload
- `dist/jobtrack-pro-site-v1.0.0.zip`: the same folder, zipped

---

## 2. Choose how buyers get the app

JobTrack Pro has no server, so it **cannot verify licences**. Anyone who knows the app's address can use it. Client-side licence keys would be trivial to bypass, so the product doesn't pretend to have them. Choose the model that suits you:

### Model A – Private link after purchase (recommended)
Best for non-technical buyers. It works on every device and installs as an app.

1. Deploy the site twice:
   - **Public site** (e.g. `jobtrackpro.com`) with `appUrl: ''`. Visitors see only the landing, privacy and terms pages and the buy button.
   - **App site** at a hard-to-guess address (e.g. `app-7f3k9q.netlify.app`) with `appUrl: 'app.html'`.
2. In your store, set the product's delivery or redirect link to `https://<app site>/app.html`.
3. Buyers open the link, click **Install**, and they're done.

Risk: a buyer could share the link. That's acceptable for most low-priced digital products. You can move the app to a new address for future buyers at any time, and existing installs keep working offline.

### Model B – Open app, paid support or "pay what you want"
Keep `appUrl: 'app.html'` on a single public site. The landing page's **Try with sample data** button doubles as a free trial. This is simplest and best for building an audience, but anyone can use the app without paying.

### Model C – Sell the files (for technical buyers or resellers)
Sell `dist/jobtrack-pro-site-v1.0.0.zip` as a download. Buyers must host it on HTTPS themselves. Opening `index.html` from a folder **does not work**, because browsers block the app's scripts and offline mode on `file://`. Say this clearly in the listing. This isn't suitable for typical job seekers.

---

## 3. Host it (free options)

Any static host with HTTPS works. The site uses relative paths, so subfolders are fine.

| Host | How |
|---|---|
| **Netlify Drop** | Drag `dist/jobtrack-pro-site/` onto https://app.netlify.com/drop |
| **Cloudflare Pages** | Create a project and upload the folder |
| **GitHub Pages** | Repository Settings > Pages > choose the branch and `/ (root)` |
| **Vercel** | `vercel deploy dist/jobtrack-pro-site` |

After deploying, open the site once, wait a few seconds, then switch off Wi-Fi and reload. Everything should still work.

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

1. Make your changes.
2. Run `node tools/package.js`.
3. Upload the new `dist/jobtrack-pro-site/` to the same address(es).

Installed copies show **"A new version of JobTrack Pro is ready – Update now"** the next time they open online. User data is never touched by updates. Record changes in `CHANGELOG.md` and bump `APP_VERSION` in `js/constants.js` for releases.
