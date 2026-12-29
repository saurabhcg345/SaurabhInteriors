# Saurabh Interiors V1.0 QA audit

Local Windows review on 29 December 2026. The command was `python tests/test_website.py` using a loopback server at a temporary port with the /SaurabhInteriors/ prefix. No public deployment was performed.

## Method

One result represents a named check in the Python runner. Dataset assertions cover groups of records. Each detail URL is checked individually in each available browser. Each layout result groups seven widths for one page. An axe result covers one scan with the WCAG 2.0 and 2.1 A and AA tags in axe-core 4.14.1. Internal axe rules and individual DOM elements are not counted as separate tests.

The browser matrix covers 320, 375, 425, 768, 1024, 1440 and 1920 CSS pixels at 900 px height for all twelve documents. Checks measure document overflow and right boundaries of controls and images. Automated scans run at 1920 px. Additional checks exercise the mobile menu at 320 px and touch input at 375 px. Desktop and mobile homepage captures were visually reviewed. Every configuration still merits human review, particularly with zoom, longer translations, real touch hardware and screen readers.

## Findings and fixes

- The first run had 298 passes, two failures and three skips. Both failures came from the same incorrect expected total in the Premium test. Base and rooms of ₹6,00,000 multiplied by 1.4 give ₹8,40,000. Furniture and customization add ₹2,60,000. With ₹1,10,000 contingency the result is ₹12,10,000. The test previously expected ₹11,00,000 including contingency. Corrected the assertion and added a separate Luxury calculation.
- Inspection found the skip link hidden from keyboard focus. It now remains focusable while visually clipped and is checked with Tab.
- A mobile touch capture showed the divider crossing the Before label. Raised the labels above the divider, constrained the handle at both edges and rechecked the office comparison at 375 px.
- Strengthened hero text shading, added a visible demo label to the hero and closed the mobile menu when focus leaves the header. The draft test intercepts a temporary anchor to inspect the encoded URI without launching mail.
- An intermediate rerun recorded 330 passes and three skips. The final suite also tests touch movement, the Luxury package and excessive room counts.

## Performance and security review

The local runtime image directory totals 1,359,491 bytes across 19 files. The largest is the 449,182-byte hero. The other WebPs are below 100 KB each. Images use local paths, responsive CSS sizing and lazy loading outside the hero where appropriate. The portfolio limits its main grid to nine items. All pages currently fetch the 56 KB project dataset. No throttled performance measurements or Core Web Vitals claims are included.

Reviewed input boundaries, storage recovery, generated links and runtime network dependencies. URL options are restricted through controlled select values, numeric checks and known records. User text enters form controls or encoded mail content. Only project IDs persist in LocalStorage. The bundled project JSON and configuration are trusted content used in markup templates. Sanitize any future third-party feed before rendering. The demo has no login, secrets, payment flow, tracking or submission endpoint. Email handling is delegated to the visitor’s configured application. No personal data is needed to evaluate the demo.

## Scope limits

Screenshots, browser checks and axe scans do not certify WCAG compliance. Chrome and Edge share Chromium. No physical device lab, live email delivery, external deployment, actual printer or PDF fidelity test was performed. Generated imagery is reused and is not a record of construction. The static demonstration is intended for visual approval. A live business launch would require verified contacts, rates, content rights and a review of enquiry handling.

## Final production-readiness review

The previous baseline of 336 passes was superseded by the expanded run below. No CSS or runtime images changed during this review.

- Restricted the test server to exact case-sensitive paths under /SaurabhInteriors/. The old prefix handling could also resolve root-level requests. Added runtime inventory, local request, literal search and privacy regression checks.
- Corrected office enquiry defaults for service links and estimates. Whitespace-only names and locations are rejected. The live validation message follows the first invalid field and clears on edits.
- Restored favourite state when a browser returns a cached page. Unrelated storage changes no longer rebuild the collection or disturb focus.
- Added no-referrer and content security policies to all documents. Scripts and data loads are same-origin and native form submission is blocked. Inline styling remains enabled for generated swatches and interactive controls. Contact autocomplete is discouraged. During the intercepted draft flow the test recorded no network requests and found no sample contact values in the URL, script-visible cookies or web storage.
- A separate review of 23 text files outside local QA dependencies found no matching credential signatures, personal account paths or unexpected external URLs. Email and phone matches were demonstration addresses and synthetic test values. Metadata checks of 18 WebPs and two PNGs found no author or location data. These manual and supplemental reviews are excluded from the automated totals. Signature scanning cannot rule out every secret. No Git history was available in this workspace.
- The static demonstration is ready for approved publication. Live hosting behaviour, mail handlers, commercial content clearance and physical devices remain outside this local audit.

## Final results

352 reported checks · 349 passed · 0 failed · 3 skipped. Process exit code 0.

|Environment|Outcome|
|---|---|
|Static files, data, policy, documentation and Node syntax|11 passed|
|Google Chrome 159.0.8154.113|169 passed|
|Microsoft Edge 159.0.4402.78|169 passed|
|Standalone Playwright Chromium, Firefox and WebKit|3 skipped because managed binaries were unavailable|

All 24 grouped responsive checks passed across 168 page/width combinations. All 24 tagged axe scans returned no violations. All 120 detail URL checks passed. Internal link targets, image decoding, HTTP errors, browser console errors, filter and pagination behaviour, favourite recovery and synchronization, keyboard and pointer controls, touch, estimate calculations, date validation and draft encoding passed within the tested scenarios. Relative links worked under the simulated GitHub Pages prefix. Ready for local demonstration review and subsequent static publication after approval.
