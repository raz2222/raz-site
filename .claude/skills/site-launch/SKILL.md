---
name: site-launch
description: Takes a finished demo or client site from a hidden preview link to a live address and into Raz's portfolio · choosing a cheap domain, the pre-launch audit (security, accessibility, privacy and legal text, SEO and GEO, links, images), buying and connecting the domain on Vercel, opening indexing, and adding the project card to madebyraz.co.il. Use whenever a site is about to go public. Hebrew triggers · "תעלה לאוויר", "הכנה לעלייה לאוויר", "תמצא דומיין", "דומיין זול", "תחבר דומיין", "תעלה לתיק עבודות".
---

# Site launch

Written 2026-12-24, after Lohet, Liv, Mitve, the tower and Kaara all went through
the same steps. `site-baseline` says what a site must contain and `ship-safe` how
its endpoints are attacked. This is the order of work on the day it goes public.

Do everything up to the purchase without asking. Raz should get one question:
the domain, its price now, its price on renewal, and what happens after yes.

## 1. Domain

1. Spell the brand the way a Hebrew speaker would type it, and check about 25 names
   in one `get_bulk_availability` call and their prices in one `get_bulk_price`.
2. Compare **both** numbers. `.site`, `.online`, `.store` and `.fun` cost $1.49 to
   $1.99 for the first year and $27 to $44 after; `.com` is $11.90 every year.
   A demo site gets the cheap one with **auto-renew off**, and the expiry date is
   written in `CLAUDE.md`. A real business gets `.com` or `.co.il`, renewing.
3. Buying always waits for his yes to the exact name and price, even when he has
   already said "buy something cheap". The registrant details are in the memory
   note `domain-registrant-details`, never in this public repository.
4. A real brand that did not order the site gets no domain that looks like its own.

## 2. Audit

Build with the trial domain first (`DRY_DOMAIN=name.site python3 demo-sites/_base/build.py`),
because half the faults exist only in the live build. Run the build again without it.

- **Pages:** `python3 -I -B .claude/skills/site-launch/scripts/audit.py <site folder>`
  reports titles, descriptions, `h1`, doubled share tags, canonicals, inline scripts,
  missing files, dead anchors, em dashes and images without `alt`.
  Several `h1` on a page are fine only if one is visible at a time (checkout steps).
- **Accessibility:** axe on every page at 1440 and 390 wide, each page in an iframe, plus
  horizontal overflow. Checkout steps are run open. The date and result go into
  `axe-results.json`; never write a result that was not run.
- **Every press shows its answer:** on a phone, center each control, press it, and check
  that what changed is on the screen. Raz scrolled past answers on Kaara. The fixes are a
  sticky result strip, putting the answer above its buttons, and a label on a picture that
  can be pressed.
- **Security:** headers on the hosted address with `curl -I`, no `unsafe-inline` in
  `script-src`, a grep for provider keys, emails and phone numbers, user text escaped
  before `innerHTML`. Any form that sends something goes through `ship-safe`.
- **Privacy and legal:** read the four pages against the code. Every storage key is listed,
  every third party is named, the motion described is the motion that exists. A shop also
  has cancellations and returns. No lawyer has read them, and the page says so.
- **Demo checkouts** accept no real card and send nothing, and say so.
- **SEO and GEO:** one set of share tags with a full image address, canonical, sitemap with
  true dates, robots, `llms.txt`, breadcrumbs. A fictional business gets `CreativeWork`
  markup only, never `LocalBusiness`, `Review` or `FAQPage`.
- **A wrong address two levels deep** (`/a/b`) must still show a styled 404.
- **Images:** no location metadata, nothing over about 300 KB.
- **Cut-outs are whole:** no picture with a transparent background may have solid pixels on its
  edge, unless it is meant to be cropped. A cut-out trimmed tight to a rough mask slices the
  subject flat, and it only shows on a coloured background. The same goes for frames taken from
  a film: check every frame's edges, and leave out the ones where the subject left the picture.

## 3. Going live, after his yes

1. Quote, then buy: `get_purchase_quote`, check the price is the one he approved, `buy_domain`.
   A different price goes back to him.
2. Set `domain` and `live=True`, build, copy out with `_base/share.py`, push the site's own
   repository. One push there does not spend the main site's deployments.
3. `add_project_domain` for the apex and for `www` with a 308 redirect to it.
4. Check on the real address: home 200, `www` 308, `/a/b` 404 with style, robots, sitemap, no
   `X-Robots-Tag`, headers, a full press-through on a phone. The old `vercel.app` address should
   redirect or point its canonical at the domain.
5. **The redirect from the old `vercel.app` address goes in last**, only once the domain answers
   on `1.1.1.1` and returns 200. On Kaara it went in with the purchase, the registry had not
   published the name yet, and the pictures of anyone with the old link open stopped loading.
6. IndexNow for Bing. Search Console needs his Google account: one action, handed over once.

## 4. Portfolio

1. Eight pictures: `cover.webp` 1920x1080 and `s01` to `s07` 1600x1200, headless Chrome with
   `--force-prefers-reduced-motion`. Shoot the tops of pages: an address with a `#` comes
   out blank. Look at a contact sheet before using them.
2. **Push the pictures and see them live first, then insert the row.** The other order left
   broken pictures in his phone's cache.
3. The row in `projects`: `concept = true` for an invented brand, category `אתרים` and never
   `אתרי AI`, no invented results, counts taken from the site. Newest first in `sort_order`.
4. He has to have asked for the portfolio. A question about it is not a yes.

## 5. Write it down

`CLAUDE.md` gets the domain, expiry, repository and project names. No hidden preview address
of a site that is not public goes into this repository.
