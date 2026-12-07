# JobTrack Pro – Testing Checklist

## Reproducible browser test command

The fixtures run in headless Chromium through Playwright. From the repository root, install the pinned development dependency and browser once, then run every suite:

```bash
npm install
npx playwright install chromium
npm run test:e2e
```

Run a single suite with `npm run test:e2e -- 05-landing-backup`. The runner serves the repository from an in-memory same-origin route at `http://localhost:8123`, so service workers can be exercised without a separately running server. The test files are still usable in Kiro's browser harness too.

## Automated end-to-end tests

| Suite | Checks | Result (Chromium, Dec 2026) |
|---|---|---|
| `01-workflow.js` | First-launch welcome, guided wizard with validation, detail page, edit with validation, status change with note, activity log, interview prefill and auto-advance, follow-up template fill, dashboard counts, duplicate, archive, delete, search, IndexedDB persistence, no console errors | 28 / 28 pass |
| `02-features.js` | Sample data, dashboard figures cross-checked against raw IndexedDB, every route renders, filters, sort, card view, drill-down links, pipeline drag-and-drop and "Move to" menu, calendar month navigation and opening events, career events, overdue follow-ups, reports, CSV export, JSON backup, duplicate-only import, clear-all, full restore | 41 / 41 pass |
| `03-offline-import.js` | Merge never overwrites, content-based duplicate detection, invalid and orphan records skipped, rejection of non-backup files, document file storage, reload and download, full precache (47 local files including landing screenshots and Resume Builder), offline reload, offline indicator, offline navigation, offline cold start, offline create persisting across reload, recovery when back online | 20 / 20 pass |
| `04-modules.js` | Notes (STAR template, pin, search, category, edit, delete), companies (auto-list, research, validation), templates (fill incl. user name, bracket reminder, edit, create, delete, restore defaults), goals, status workflow editor (rename, add, reorder, delete blocked when in use), salary per currency, theme persistence, dark-mode backgrounds (page, resume thumbnails and preview), theme sync across open windows, accent-tinted dark-mode cards and highlights, light/dark colour accent presets and custom colours, visible primary-button, page-background and sidebar palette application, status-colour isolation, reset and reload persistence, `.ics` export, document references and type filter, keyboard shortcuts, removing sample data while keeping user data | 47 / 47 pass |
| `05-landing-backup.js` | Landing page sections and tagline, removal of pricing links and copy, app links, explicit dashboard navigation and top-bar-only Back to home navigation, support email from `site-config.js`, Terms and Privacy filled in, "Try with sample data" opens the app with demo data, "Open my dashboard" for returning users, backup reminder rules (sample data only, brand-new data, never backed up, snooze survives reload, Back up now, no changes since backup, stale with changes, off and 14-day settings), precache list, landing and legal pages offline | 38 / 38 pass |
| `06-resume.js` | Empty state, template gallery with twenty templates, ATS layout checks for the nineteen one-column templates (single column, no tables/images/flex/grid/floats, standard headings, one h1, real bullets), "Use template" preselection, create resume with repeatable experience and education, validation, all resume fields, Classic template selection, bullet rendering, template switch from preview saves, plain-text and HTML export, print and print-media output, cleanup, duplicate, delete, reload persistence, JSON backup inclusion, reordering entries with move up/down (order saved and used in every output, focus kept, no-op at the ends), optional Projects / Volunteer Experience / Awards / References sections in standard order, Word (.docx) export (valid package, Title and Heading 1 styles matching the on-screen headings, saved entry order, real bulleted lists, no tables/images/text boxes/headers/footers, template font), print tips about Save as PDF and headers and footers with "Don't show this again", Two Column layout (sidebar on the left, main content first in the page, reading order summary > experience > education > skills), full-size template preview from the thumbnail and Preview button with Previous/Next wrap-around and "Use template", stronger template styling, Download PDF and Download Word actions, upload of a text resume into the editor, reading a downloaded Word resume back, and refusing a PDF upload, live preview while editing, page-length estimate, extra section, and job-description word match, Scholar's education-first order and Timeline's dates above titles, A4 pages in the preview, editor and print (no page taller than A4, a split role continues as "(continued)" without repeating its title or section heading, text in reading order, long names fit one line, print breaks after each page, Two Column not paginated), editor help (each entry shows its page, a split entry is explained, the live preview scrolls to and outlines the entry or section being edited, template notes for Plain, Scholar and Two Column, none for standard templates) , section order for Collegiate and Engineer (Education first), Hybrid (Skills after the summary) and Credentials (Licenses & Certifications after the summary), Collegiate's employer-first entries, the same order in the Word and plain-text downloads, editor notes for Credentials and Collegiate | 87 / 87 pass |
| `07-migration.js` | Existing v1 IndexedDB upgrades additively to v2, resumes store created, existing application preserved and visible | 4 / 4 pass |
| Service worker update (manual script) | New version installs and waits, the "Update now" prompt appears, the update applies and reloads, the old cache is deleted, and data is unchanged (16 applications before and after) | Pass |
| Responsive check | 390 px and 1280–1440 px: no page-level horizontal scrolling on any route, mobile nav opens and closes, menu button hidden on desktop | Pass |

## Manual QA checklist

Tick each item on every release, in Chrome and Edge at minimum, plus Safari and Firefox if available.

### Applications
- [ ] Add an application via **Add application** and via **Guided add**
- [ ] Required fields and invalid email, URL or salary range show inline errors
- [ ] Edit an application. The change appears in the Activity timeline.
- [ ] Duplicate. The copy is titled "(copy)" and has no applied date.
- [ ] Archive. The application leaves the active list and appears under **Show > Archived**. Restore works.
- [ ] Delete. The confirmation mentions linked interviews and follow-ups, and all of them are removed.
- [ ] Change status from the table dropdown, the **Change status** dialog, and the pipeline. Each change is logged with a timestamp.
- [ ] Search (multiple words), each filter, Clear filters, sorting, table and card views
- [ ] CSV export opens correctly in Excel or Google Sheets (UTF-8, accents preserved)

### Interviews, follow-ups and calendar
- [ ] Add an interview from an application. The fields prefill, and the status can move to Interview.
- [ ] The upcoming list is in chronological order. Past interviews are listed separately.
- [ ] Changing an outcome is logged on the application.
- [ ] Schedule a follow-up and fill it from a template. Copy works.
- [ ] Overdue follow-ups show the red banner and badges.
- [ ] Mark a follow-up done and then pending again.
- [ ] Calendar: previous, next and today. Toggling event types works. Clicking each event type opens the right record. Clicking a day lists its events.
- [ ] Export `.ics` and import it into a calendar app.

### Other modules
- [ ] Documents: add a reference only, add a stored file, open and download it, link it to applications, detach, delete
- [ ] Notes: create in each category (STAR template), search, pin, edit, delete
- [ ] Companies: auto-listed from applications, add research, recruiter contacts
- [ ] Templates: Use (fills placeholders), Copy, Edit, Reset to default, New, Delete, Restore defaults
- [ ] Salary tracker: multiple currencies stay separate. Offer compared with expectation.
- [ ] Reports: check the figures by hand against a small data set. Print > Save as PDF looks clean.
- [ ] Goals: edit them, and the progress bars update.
- [ ] Settings: rename, recolour and reorder statuses; add a status; block deletion of a status in use; switch themes; choose every colour preset; set independent light and dark custom accents; reload to confirm persistence; reset to defaults; confirm a status colour did not change.

### Resume builder
- [ ] Create a resume with name, target role, contact details, summary, skills, certifications and languages
- [ ] Add, edit and remove multiple experience and education entries
- [ ] Click each of the twenty templates in the gallery to open its full-size preview; use Previous and Next; switch templates from a resume's preview, and change the accent
- [ ] Two Column: print to PDF, then copy all the text from the PDF and check it pastes as summary, experience, then education and skills
- [ ] Download plain text and paste it into a text editor; check headings and bullets read in order
- [ ] Print each template to PDF, then copy all text from the PDF and confirm it pastes in reading order
- [ ] Link a resume to applications and confirm it appears on the resume card
- [ ] Preview, duplicate, delete and reload to confirm persistence
- [ ] Print / Save PDF includes all sections; check A4 page breaks and colours
- [ ] Download HTML and open it in a browser
- [ ] Download Word (.docx) and open it in Microsoft Word, Google Docs and LibreOffice; check headings, bullets and fonts
- [ ] Move entries up and down, save, and confirm the order in the preview, PDF and Word file
- [ ] Add a project, a volunteer role, an award and references; confirm each appears in every output
- [ ] Print once and read the tips; tick "Don't show this again" and confirm the next print opens straight away
- [ ] Export a backup and confirm the resume is included
- [ ] Confirm an existing v1 database upgrades without losing applications

### Landing page and selling
- [ ] With your real `js/site-config.js`: the landing page shows no Pricing link or pricing text, the hero links to Dashboard, support and legal details are correct, and the footer shows your support email.
- [ ] Privacy and Terms show your business name, country and contact.
- [ ] "Try with sample data" opens the app filled with sample data. The app has a single Back to home control in the top bar; no lower Home/Back to home links remain.
- [ ] If you use `appUrl: ''`, build the actual public artifact with `node tools/package.js --mode landing --release`. Confirm `dist/jobtrack-pro-landing/` has no `app.html`, `sw.js`, manifest or application JavaScript.
- [ ] Build the buyer deployment separately with `node tools/package.js --mode full --release`; upload `dist/jobtrack-pro-full/` only to the buyer app URL.
- [ ] Share the URL in a messaging app and check the preview image and text.
- [ ] Run `npm run test:e2e`, then build the appropriate release artifact with `node tools/package.js --mode <full|landing> --release`, upload it, and repeat the offline checks on the live URL.

### Data and backup
- [ ] Backup reminder: after a day with your own data, the banner appears. **Remind me tomorrow** hides it until the next day. **Back up now** downloads a file and hides it. Settings > Backup reminder can change the interval or turn it off.
- [ ] Export a backup with files. Import the same file in Merge mode: "Nothing new to import"
- [ ] Edit a record, then import the old backup in Merge mode. The edit is **kept**.
- [ ] Import in Replace mode. You get a double confirmation and the option to back up first.
- [ ] Import an invalid or foreign JSON file. You get a clear error and nothing changes.
- [ ] Delete all data. Typing DELETE is required, and the app returns to its first-run state.
- [ ] Remove sample data. Only sample records are deleted.

### PWA and offline
- [ ] First online visit: **Settings > Install & offline** shows "Ready. Works without internet"
- [ ] Install on desktop Chrome or Edge. The app opens in its own window.
- [ ] Install on Android (Chrome) and iOS (Safari, Add to Home Screen)
- [ ] Turn on airplane mode. The app opens, every page works, add, edit and delete work, and the indicator shows **Offline**.
- [ ] Close and reopen the browser, then restart the device. The data is still there.
- [ ] Deploy a change (run `node tools/stamp.js`) and reopen. The update prompt appears, "Update now" reloads, and the data is unchanged.
- [ ] DevTools > Network: no requests to other origins

### Accessibility
- [ ] Every action works with the keyboard alone (Tab, Enter, Space, Esc). Focus is visible.
- [ ] Screen reader announces page titles, dialog titles, form errors and toasts.
- [ ] Respects `prefers-reduced-motion` and `prefers-color-scheme`.

## Browser-specific notes
- **Chromium:** fully supported. Notes on testing: `navigator.onLine` can stay `true` when the network is emulated as offline, so the app also checks connectivity with a request. Synthetic drag tests should dispatch drag events on the exact card element.
- **Safari:** storage may be cleared after several weeks of non-use unless the app is installed to the Home Screen. `beforeinstallprompt` is not supported, so the in-app Install button is hidden. Users install via Share.
- **Firefox desktop:** no PWA install. Everything else works.
