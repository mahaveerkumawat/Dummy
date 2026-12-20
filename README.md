# 365 Days to ₹1 Crore — The 2027 Blueprint (Landing Page)

A complete, responsive, high-converting digital eBook landing page built with pure **HTML5, CSS3, and JavaScript** for easy deployment on **Hostinger** (or any static/PHP hosting).

## Files Included

- `index.html` — Full landing page (Hero + 3D eBook mockup, Problem Awareness, Product Intro, 10 Chapters, 365-Day Roadmap, Before vs. After, Why Buy Today, Hindi Testimonials Carousel, Interactive Free eBook Preview, Bonus Resources, Author Section, Pricing, FAQ Accordion, Legal Modals, Checkout Modal, Automatic 30s Buy Now Popup, Floating Quote Notifications, Sticky Mobile Bar).
- `style.css` — Design system (`#0B1F3A`, `#059669`, `#D4AF37`, `#FFFFFF`, `#F1F5F9`, `#111827`), animations, 3D book CSS, responsive breakpoints, and `prefers-reduced-motion` support.
- `script.js` — Config hydration, scroll progress, timeline progress, carousel, preview reader, FAQ accordion, 30s smart activity & popup scheduler, analytics/UTM tracking, checkout & Razorpay integration scaffold, and policy modals.
- `config.js` — **Single source of truth** for price, author info, support email, payment keys/endpoints, eBook download URL, analytics IDs, popup copy, notification messages, and animation timings.
- `thank-you.html` — Post-purchase confirmation page handling `verified`, `preview`, `failed`, and `unverified` states (fires the `Purchase` analytics event **only** when `status=verified` with a server token).
- `assets/ebook-cover-bg.jpg` — Custom luxury navy/gold/emerald cover artwork.
- `assets/author-placeholder.svg` — Clean author portrait placeholder (replace with Mahaveer Kumawat's real photo via `config.js`).
- `assets/favicon.svg` — Brand favicon.

## Quick Customization (`config.js`)

Open `config.js` to configure everything without editing HTML:

1. **Price & Product:** Change `product.price` (`99`), `product.originalPrice` (leave `null` unless running a genuine discount), `product.supportEmail`, and `product.downloadUrl`.
2. **Author Photo:** Upload your real photo to `assets/mahaveer-kumawat.jpg`, update `author.photoUrl` and set `author.isPlaceholderPhoto: false`.
3. **Analytics:** Add your live IDs under `analytics.metaPixelId`, `analytics.ga4MeasurementId`, and `analytics.gtmContainerId`. Add the Search Console meta tag in `index.html`.
4. **30s Activity & Popup:** Adjust `timings.buyNowPopupDelayMs`, `timings.popupAutoCloseSeconds`, `timings.activityIntervalMs`, and edit the English/Hindi `notifications` array.

## Pre-Launch Checklist

- [ ] Replace `PREVIEW_PAGES` in `script.js` with actual excerpts/pages from your finished eBook.
- [ ] Verify the final 10-chapter titles and bundled bonus resources match the delivered PDF package.
- [ ] Replace the **illustrative sample cards** in the Hindi Testimonials section with genuine customer reviews (with permission) once collected.
- [ ] Upload Mahaveer Kumawat's real portrait photo.
- [ ] Configure Razorpay live keys and deploy server-side order creation & HMAC signature verification (`/api/create-order.php` and `/api/verify-payment.php` or Node equivalents).
- [ ] Set `payment.previewMode: false` in `config.js` **only after** server-side verification and protected PDF delivery are tested end-to-end.
- [ ] Update Privacy Policy, Terms, Refund Policy, Delivery Policy contact email and legal entity details if needed.

## Deploying on Hostinger

1. Zip all files inside this folder (`index.html`, `style.css`, `script.js`, `config.js`, `thank-you.html`, and `assets/`).
2. Open **Hostinger hPanel → File Manager → `public_html`**.
3. Upload and extract the zip directly into `public_html`.
4. Enable SSL (HTTPS) in Hostinger before connecting Razorpay live keys.
