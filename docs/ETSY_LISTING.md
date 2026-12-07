# Etsy Listing Kit – JobTrack Pro

This file is for the seller. Adapt it to your shop voice and your actual refund and support policy.

## Product type and delivery

Sell this as an **instant digital download of a browser-based job application tracker project**.

The Etsy delivery file is built with:

```bash
node tools/package.js --mode etsy --release
```

Upload `dist/jobtrack-pro-etsy-v1.0.0.zip` to the listing. The current package is under 1 MB. Etsy currently permits up to five digital files of up to 20 MB each per listing. See [Etsy's digital-listing help](https://help.etsy.com/hc/en-us/articles/115015628347-How-to-Manage-Your-Digital-Listings).

> **Important buyer expectation:** This is not an App Store app or a one-click desktop download. The buyer receives the project files and must publish them to a static HTTPS host before using the PWA. The included `START_HERE.md` gives a no-code Netlify Drop path.

Etsy buyers cannot download digital purchases in the Etsy mobile app; they need Etsy in a mobile browser or on a computer. Put that reminder in your listing description and buyer note. Source: [Etsy digital-download help](https://help.etsy.com/hc/en-us/articles/115013328108-How-to-Download-a-Digital-Item).

Etsy requires the item to be made, designed, handpicked or sourced by the seller. Confirm your listing complies with the current [Etsy Seller Policy](https://www.etsy.com/legal/sellers) before publishing.

## Suggested title

**Job Application Tracker PWA | Offline Job Search Dashboard | Interview & Follow-Up Planner | Digital Download**

Confirm Etsy's current title and tag limits in Seller Help before publishing.

## Suggested description

### Take control of your job search

**JobTrack Pro** is a private, offline-first job application tracker you can install like an app on desktop or mobile.

Track every application, interview, deadline, follow-up, document and salary expectation in one organised dashboard. No account. No subscription. No cloud database. Your data stays in your browser on your own device.

### What you get

- Full JobTrack Pro website and PWA project files
- Modern dashboard with application, interview, offer and follow-up analytics
- Drag-and-drop job pipeline, calendar, interview workspace and follow-up reminders
- Resume builder with twenty print-ready templates (nineteen ATS-friendly one-column designs plus a two-column design) and page-by-page previews that match the printed PDF, plus Word (.docx), PDF and plain-text export
- 8 editable professional email templates
- Salary tracker, company research, career notes, goals and reports
- Local JSON backup and restore, CSV exports and printable reports
- Light and dark mode, mobile layout and offline use
- A `START_HERE.md` guide with no-code deployment instructions

### Please read before buying

This is a **digital download of a web project**. It is not a native iPhone, Android, Windows or Mac app download.

To use the PWA, you will upload the included folder to a static HTTPS host. The included guide explains the fastest free option, Netlify Drop. You do not need to maintain a server or database.

- Works in current Chrome, Edge, Safari and Firefox
- Installable on compatible browsers after hosting
- Requires an initial internet connection and an HTTPS website
- The app works offline after its first successful load
- Your data is saved locally in your browser and is not synchronised across devices

### Digital delivery

Etsy delivers the ZIP file after payment. Digital downloads are not available from the Etsy mobile app; please download through Etsy in a mobile browser or on a computer.

### Licence

One personal-use licence per purchase. You may use the project for your own job search. You may not resell, redistribute, sublicense, share, or host it for others. See `LICENSE.md` and `terms.html` in the download.

### Support

For installation help, contact: **[YOUR SUPPORT EMAIL]**

### Refunds

**[STATE YOUR REFUND POLICY HERE. Ensure it matches your Etsy policy and local consumer-law obligations.]**

## Suggested buyer note

> Thank you for purchasing JobTrack Pro. Download the ZIP from Etsy in a web browser (downloads are not available in the Etsy app), unzip it, and open `START_HERE.md`. It explains the fastest free way to publish and install the app. For support, contact [YOUR SUPPORT EMAIL].

## Screenshot order

Etsy lets sellers add multiple listing photos. Use the product screenshots in `assets/screens/` in this order:

1. `dashboard-light.jpg` – main dashboard
2. `pipeline.jpg` – visual pipeline
3. `mobile.jpg` – mobile layout
4. `dashboard-dark.jpg` – dark mode

Add a first image in your preferred design tool that clearly says: **"DIGITAL DOWNLOAD · REQUIRES WEB HOSTING · NOT A NATIVE APP"**. This reduces avoidable refund requests.

## Pre-publish Etsy checklist

- [ ] Confirm the current Etsy digital-item rules and file limits.
- [ ] Confirm this is your original design and that you have rights to every asset.
- [ ] Edit `js/site-config.js` with your legal seller details.
- [ ] Replace the placeholders in this file's listing description, buyer note and refund section.
- [ ] Run `npm run test:e2e`.
- [ ] Run `node tools/package.js --mode etsy --release`.
- [ ] Upload the generated ZIP; confirm Etsy accepts it.
- [ ] Download your own listing from Etsy on a computer and follow `START_HERE.md` exactly.
- [ ] Verify a live HTTPS deployment, offline refresh and install on at least one phone and one desktop browser.
