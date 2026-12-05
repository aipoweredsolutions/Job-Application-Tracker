/*
 * JobTrack Pro – seller settings.
 * ------------------------------------------------------------------
 * This is the ONLY file you need to edit before selling.
 * After editing, run:  node tools/stamp.js   (so installed copies update)
 *
 * Every field is optional. Empty fields are hidden gracefully:
 *  - no buyUrl  -> the pricing button opens the app instead of a store page
 *  - no price   -> the price line is hidden
 *  - no supportEmail -> contact lines are hidden
 */
window.JOBTRACK_SITE = {
  productName: 'JobTrack Pro',

  // Your business details, shown on the Privacy and Terms pages and in the footer.
  sellerName: '',            // e.g. 'Acme Digital Ltd'
  sellerCountry: '',         // governing law for the Terms, e.g. 'England and Wales'
  supportEmail: '',          // e.g. 'support@acme.example'

  // Where the app lives, relative to this page or a full https:// URL.
  //  'app.html' -> landing page links straight into the app (open deployment or Etsy buyer package)
  //  ''         -> landing page is marketing only; required for a public --mode landing artifact.
  //               Use this with a separate private buyer full-app URL.
  appUrl: 'app.html',

  // Keep true for a full site/app deployment. tools/package.js forces this to false
  // in a --mode landing public marketing-only artifact, which has no service worker.
  enableOfflineLanding: true,

  // Store checkout link (Gumroad, Lemon Squeezy, Paddle, Stripe Payment Link, Etsy, ...).
  buyUrl: '',                // e.g. 'https://acme.gumroad.com/l/jobtrack-pro'
  price: '$29',              // shown as-is; set to '' to hide
  priceNote: 'One-time payment. No subscription.',
  refundDays: 14,            // used in the Terms and FAQ; set to 0 if you do not offer refunds

  // Date the Privacy and Terms pages were last updated.
  legalUpdated: '2026-12-05',
};
