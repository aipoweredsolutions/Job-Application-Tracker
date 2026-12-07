# JobTrack Pro

**Take Control of Your Job Search.**
*Every Application. Every Interview. Every Opportunity. One Place.*

JobTrack Pro is an offline-first job application tracker built as an installable Progressive Web App (PWA). It needs no account, no server, no subscription and no internet connection after the first visit. All data stays in the user's browser on their own device.

The repository is a complete, ready-to-deploy product website:

| Page | Purpose |
|---|---|
| `index.html` | Landing page (features, privacy and FAQ) linking into the app, without pricing |
| `app.html` | The JobTrack Pro app |
| `privacy.html`, `terms.html` | Privacy Policy and Terms of Use / Licence |

> **Selling it?** Read [`docs/SELLING.md`](docs/SELLING.md). You edit one file (`js/site-config.js`), run `node tools/package.js`, and upload the folder it produces.

---

## Features

| Area | What it does |
|---|---|
| **Dashboard** | Summary cards (total, in progress, interviews scheduled, offers, rejected, follow-ups due), applications over time, status distribution, interview and offer rates, monthly activity, sources, recent items, upcoming interviews, follow-ups needing attention, deadlines, activity feed and insights. |
| **Applications** | Add, edit, duplicate, archive, restore and delete. Includes job, salary, application and contact fields. Search covers every text field. Filters: status, date applied, company, job type, workplace, priority, location and archived. Sortable columns. Table and card views. CSV export of the current view. |
| **Guided first application** | A three-step wizard (job, application, reminders) that can schedule a follow-up automatically. |
| **Application details** | Company info, description, auto-saving notes, important dates, status history, interviews, follow-ups, attached documents, contact info and a timestamped activity timeline. |
| **Custom status workflow** | Rename, recolour, reorder, add or remove statuses. Each status has a *meaning* (wishlist, applied, interview, offer, and so on) so analytics stay correct after renaming. |
| **Pipeline (Kanban)** | Drag cards between status columns. Every card also has a "Move to" menu for keyboard and touch users. |
| **Interviews** | Company, title, date, time, time zone, format, location or link, interviewer, stage, preparation notes, questions to ask, questions asked, feedback and outcome. Has list and calendar views. Adding an interview can move the application to the Interview status. |
| **Follow-ups** | Schedule follow-ups, write messages, start from a template, copy to clipboard, and mark done or pending. Overdue items are highlighted. |
| **Calendar** | Month view of deadlines, assessments, interviews, follow-ups and career events. Each type can be toggled. Clicking an item opens its record. Exports to `.ics` for Google, Apple or Outlook calendars. |
| **Documents** | Resumes, cover letters, portfolios, certificates and other files. Stores either a local file reference or the file itself in IndexedDB. Documents link to applications. Nothing is uploaded. |
| **Resume builder** | Create multiple resume versions with contact details, summary, repeatable work experience and education, optional projects, volunteer experience, awards and references, skills, certifications and languages. Move entries up or down to set their order. Choose from twenty templates. Nineteen one-column templates (Modern, Classic, Professional, Executive, Minimal, Compact, Heritage, Boardroom, Timeline, Technical, Clean, Plain, Scholar, Formal, Refined, Collegiate, Engineer, Hybrid and Credentials) follow common ATS guidelines: standard section headings, real text, simple bullets and web-safe fonts, with no tables, images or icons. **Two Column** adds a shaded sidebar for education and skills; it is meant for resumes sent to people directly, keeps the main content first in the page so text is still read in order, and exports to Word as one column. A gallery on the Resume builder page shows each template; click one for a full-size preview with Previous and Next to compare them, and you can switch template from the preview without retyping. Previews show the resume as separate A4 pages, exactly as it prints: a section heading always stays with its first entry, and a role that does not fit carries on at the top of the next page as "Job title (continued)". Long names shrink to fit on one line. Four templates change the section order for a kind of job seeker, and the Word and plain-text downloads follow the same order: Collegiate and Engineer put Education first, Hybrid puts Skills after the summary for career changers, and Credentials puts Licenses & Certifications after the summary for licensed work. Four templates change the section order for a kind of job seeker, and the Word and plain-text downloads follow the same order: Collegiate and Engineer put Education first, Hybrid puts Skills after the summary for career changers, and Credentials puts Licenses & Certifications after the summary for licensed work. In the editor, the live preview scrolls to the part you are editing, each entry shows the page it is on, an entry split across two pages is explained, and the editor notes what the chosen template does with your content (for example, which sections Two Column puts in its sidebar, or that Plain ignores the accent colour). Add an accent, link resumes to applications, preview, duplicate, print or save as PDF, download Word (.docx) or PDF (the PDF keeps the template design through the browser’s Save as PDF step), download HTML, or download plain text. You can also upload a Word or text resume and edit it. Before printing, a short guide explains how to save as PDF without the browser's date and page-address headers and footers. Resumes are included in backups and work offline. |
| **Career notes** | Categories for general notes, company research, interview prep, common questions, STAR examples (with a template), goals, skills and strategy. Notes can be searched and pinned. |
| **Company research** | Profiles with website, industry, size, research notes and recruiter contacts. Companies from your applications appear automatically. |
| **Email templates** | Eight editable templates: follow-up, status check, interview confirmation, thank-you, rescheduling, offer acceptance, negotiation and withdrawal. Placeholders fill in automatically. You can copy the text or open it in your email app. |
| **Salary tracker** | Compares advertised ranges, your expectations and offers, grouped by currency. Amounts are never converted between currencies. |
| **Reports** | Total applications, average per week, interview, offer and rejection rates, average time from application to interview, and breakdowns by source, industry and location. Shows monthly trends and source performance. Exports CSV files and a printable PDF. |
| **Goals** | Weekly and monthly application goals with progress bars. |
| **Backup** | JSON export (optionally with files), JSON import with a preview and duplicate detection, merge or replace modes, CSV export, and delete-all behind a typed confirmation. |
| **Backup reminder** | A banner with **Back up now** and **Remind me tomorrow**. It appears only when the user has their own data that isn't in a backup yet: never backed up, or the chosen interval (3, 7, 14 or 30 days, or off) has passed with changes since. Sample data never triggers it. |
| **Landing page** | Minimal, responsive, light and dark landing page with a "Try with sample data" link and FAQ. No pricing is displayed. Persistent Dashboard links lead into the app, and the app's top bar has a Back to home link. |
| **PWA** | Installable, works offline, shows an online/offline indicator, and offers a safe in-app update prompt. |
| **UX** | Welcome screen, quick-start checklist, removable sample data, empty states, toasts, confirmation dialogs, light, dark and system themes, custom light/dark accent colours and presets, independently editable status colours, keyboard shortcuts, responsive layout, accessible forms. |

Keyboard shortcuts: `/` focuses search, `n` adds an application, and `Esc` closes dialogs and the mobile menu.

---

## Installation (for the seller / host)

JobTrack Pro is a folder of static files. It has no build step and no dependencies.

1. Fill in `js/site-config.js` (business name, support email, app location, refund period and legal date). See [`docs/SELLING.md`](docs/SELLING.md).
2. Install the release-test dependency with `npm install`, then run `npm run test:e2e`.
3. Run `node tools/package.js --mode full` for a review build, `--mode full --release` for a hosted paid release, `--mode landing --release` for a public marketing-only site, or `--mode etsy --release` for an Etsy buyer-download ZIP. See [`docs/SELLING.md`](docs/SELLING.md).
4. Upload that folder to any static web host that serves **HTTPS**, for example Netlify, Cloudflare Pages, GitHub Pages or Vercel. Service workers, and therefore offline mode and installation, require HTTPS. The only exception is `http://localhost`.

For separate public landing and buyer-app deployments, follow the exact `--mode landing` / `--mode full` workflow in [`docs/SELLING.md`](docs/SELLING.md).

### Run locally

```bash
node tools/serve.js 8080
# landing page: http://localhost:8080   app: http://localhost:8080/app.html
```

Opening the HTML files directly from disk (`file://`) does **not** work. Browsers block ES modules and service workers on `file://`.

### After changing any file

```bash
node tools/package.js --mode full       # hosted PWA artifact
node tools/package.js --mode landing    # public marketing-only artifact, no app files
node tools/package.js --mode etsy       # Etsy buyer-download full PWA package
node tools/package.js --mode full --release # strict paid-release gate; fails if seller fields are incomplete
node tools/make-icons.js                # only if you change the icon design
```

`tools/stamp.js`, which `package.js` runs, hashes every site file. When any file changes, the hash changes, so installed copies detect the update and show **"A new version is ready – Update now"**. Updates never touch user data.

---

## Usage (for end users)

### Install the app
- **Chrome / Edge on desktop:** click the install icon in the address bar, or use **Install app** in the top bar or **Settings > Install & offline**.
- **Android (Chrome):** menu > **Install app** / **Add to Home screen**.
- **iPhone / iPad (Safari):** Share > **Add to Home Screen**.
- **Firefox desktop:** web apps can't be installed, but JobTrack Pro still works offline in a tab.

Once installed, JobTrack Pro opens in its own window and works without internet, including after a device restart.

### Get started
1. On first launch, choose **Add my first application** for the guided wizard, or **Explore sample data**.
2. Remove the sample data at any time in **Settings > Sample data**. Only records flagged as samples are deleted.
3. Add your name in **Settings** so email templates are signed correctly.

### Protect your data
Your data lives **only in this browser on this device**. It is **not** synced to other devices or browsers.
- Export a backup regularly in **Settings > Data & backup > Download backup**, or click **Back up now** when the reminder appears. Choose how often you're reminded in **Settings > Data & backup > Backup reminder** (weekly by default).
- To move to a new device, export on the old one and use **Restore from backup** on the new one.
- In **Merge** mode, only records you don't already have are added. Existing records are never overwritten.
- In **Replace** mode, everything is replaced. You are asked twice, and the app offers to download a backup of your current data first.
- Clearing browser data or site data for this website deletes your JobTrack Pro data. The app asks the browser for *persistent storage* to prevent automatic cleanup.

### About reminders and notifications
JobTrack Pro has no server, so it **cannot** send notifications while it is closed. Reminders appear **inside the app**: on the dashboard, as the red badge on the bell and the Follow-ups menu item, and on the Follow-ups page. If you enable notifications in Follow-ups or Settings, the browser shows one notification per day **only while the app is open**. To get phone alerts, export your calendar (`.ics`) and import it into your calendar app.

---

## Technical overview

```
index.html              Landing page (marketing; links into the app)
app.html                App shell (strict Content-Security-Policy, no inline scripts)
privacy.html terms.html Legal pages, filled in from js/site-config.js
manifest.webmanifest    PWA manifest (icons, maskable icon, shortcuts; starts at app.html)
sw.js                   Service worker: precache, cache-first shell, offline navigation, safe updates
sw-manifest.js          Generated full-PWA precache list + version (tools/stamp.js; includes screenshots)
css/styles.css          App design system, light/dark themes, responsive + print styles
css/landing.css         Landing and legal page styles
js/site-config.js       Seller settings (name, support email, app location, refund period)
js/landing.js           Fills the landing/legal pages from site-config.js
assets/screens/         Screenshots used on the landing page and for store listings
icons/                  PNG (192, 512, maskable 512, apple-touch, favicon) + SVG
js/app.js               Router, shell, global events, PWA install/update, connectivity probe
js/db.js                IndexedDB wrapper: versioned schema, ordered migrations, atomic multi-store writes
js/store.js             In-memory state mirrored to IndexedDB, validation, status helpers
js/stats.js             All analytics, derived from real records
js/backup.js            JSON backup/restore (analyse > preview > atomic apply), CSV exports
js/charts.js            Dependency-free SVG charts (area, bar, donut, ring, bars)
js/views/*.js           One module per page, including the Resume Builder
js/db.js                IndexedDB wrapper with additive v1-to-v2 migration for resumes
tools/                  Dev/release scripts: package.js (full or landing-only artifact), run-e2e.mjs, stamp.js, serve.js, make-icons.js, tests/
docs/                   SELLING.md (launch guide), ETSY_LISTING.md (Etsy copy), TESTING.md (QA checklist and results)
START_HERE.md           Buyer-friendly deployment guide included in full and Etsy packages
```

- **No external requests.** All fonts (system UI stack), icons (inline SVG) and charts are local. The CSP has `connect-src 'self'`. The full PWA precaches the app, legal pages, landing page and local screenshots. The landing-only artifact deliberately has no service worker and is intended for a public marketing site. The service worker ignores any cross-origin request.
- **Data safety.** Each change is written to IndexedDB before the UI updates. Deleting an application removes its interviews, follow-ups and activity in one transaction. Imports are validated record by record. Orphaned and malformed records are skipped and reported. The whole import is applied in a single transaction, so it either fully succeeds or changes nothing.
- **Migrations.** `js/db.js` holds a `MIGRATIONS` map keyed by schema version. To change the schema, bump `DB_VERSION` and add a migration that only adds stores, indexes or transforms. Never delete data in a migration.
- **Security.** All user content is HTML-escaped. Only `http(s)` links can be rendered as links. CSV cells that start with `= + - @` are neutralised to prevent formula injection.
- **Connectivity indicator.** It uses `navigator.onLine` plus a small same-origin request that bypasses the cache, because browsers sometimes report "online" with no real connection.

## Browser support and known limitations

| Browser | Status |
|---|---|
| Chrome, Edge, Brave, Opera (desktop and Android) | Fully supported, including install. Tested in Chromium. |
| Safari (macOS / iOS 16.4+) | Works offline. Install via **Add to Home Screen**. Safari can clear storage for sites not used for several weeks unless the app is added to the Home Screen, so back up regularly. |
| Firefox | Works fully in a tab, offline included. Firefox desktop doesn't support installing PWAs. |

- Private / incognito windows may block or wipe IndexedDB when closed. The app shows a clear message if storage is unavailable.
- Native drag-and-drop doesn't exist on touch screens. Use each card's **Move to** menu.
- Browsers cannot open local file paths, so local file references are saved as text you can copy. Store the file itself to open it from the app.
- Notifications only work while the app is open (see above).
- PDF export uses the browser's **Print > Save as PDF**.

See [`docs/TESTING.md`](docs/TESTING.md) for the QA checklist and automated test results.

## Licence

Proprietary. See [`LICENSE.md`](LICENSE.md) and `terms.html`. Changes are listed in [`CHANGELOG.md`](CHANGELOG.md).
