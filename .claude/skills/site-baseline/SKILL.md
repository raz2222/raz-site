---
name: site-baseline
description: The baseline every site Raz builds starts from and is checked against before it goes public · header and navigation, footer, the four legal pages (privacy, terms, cookies, accessibility), cookie consent with Google Consent Mode v2, accessibility, security headers, forms and the thank-you page, inner page structure with breadcrumbs, blog structure, SEO plumbing and the standing content rules. Extracted from madebyraz.co.il so client sites, demo sites, static HTML and React builds all come out with the same structure. Use when starting any new site, when adding a page type to an existing one, and before any site goes public. Hebrew triggers · "אתר חדש", "בסיס לאתר", "עמודים משפטיים", "מדיניות פרטיות", "תנאי שימוש", "עוגיות", "פוטר", "הדר", "נגישות", "פירורי לחם", "טופס יצירת קשר", "מבנה בלוג", "לפני שעולים לאוויר".
---

# Site baseline

Everything "basic" that madebyraz.co.il already does right, written down once so
that the next site is born with it instead of being retrofitted. Raz asked for
this on 2026-12-23: the same footer, the same header, the same legal pages, the
same form behaviour and the same inner page skeleton on every site he ships.

It is a description of what the main site's code does today, with the file
paths as evidence, plus a stack-neutral rule and a static HTML snippet (Hebrew,
RTL) for each area. Where the main site does not have something, the reference
file says "not present on the main site" rather than inventing a practice.
Those gaps are collected at the bottom of this file.

The look is not part of the baseline. Colours, type and motion belong to each
site. What carries over is the structure, the order, the wording of the
obligations and the plumbing.

## How to use it

1. Starting a site: read this file, then the reference file for each area you
   are about to build. Fill the per-site values below before writing any page.
2. Before a site goes public: walk the checklist top to bottom. Every line is
   either done, or written down in that project's `CLAUDE.md` as deliberately
   not done, with the reason.
3. Then run `.claude/skills/ship-safe/SKILL.md`. This skill covers the headers
   and the form's own defences; ship-safe is the full abuse and cost audit and
   is not repeated here.

## A working static implementation

`demo-sites/_base/` in the raz-site repository is this baseline built for static
HTML: `base.css`, `base.js` and a `build.py` that generates the legal pages, the
thank-you page, the 404, the footer and `vercel.json` per site. Start a new
static site from it rather than from the snippets. Its legal text is written for
fictional demo businesses and must be rewritten for a real one.

## Per-site values to fill first

Never copy these from the main site. They are different on every project and
none of them belongs in a skill.

| Placeholder | What it is |
|---|---|
| `{{BUSINESS_NAME}}` | The trading name shown in the header, footer and titles |
| `{{LEGAL_NAME}}` | The person or company that controls the data (privacy page, section 1) |
| `{{SITE_URL}}` | Canonical origin, no trailing slash, one host only (www redirects to it) |
| `{{CONTACT_EMAIL}}` | The address in the footer and on every legal page |
| `{{WHATSAPP_NUMBER}}` | International format for `wa.me` links |
| `{{ACCESSIBILITY_COORDINATOR}}` | The named person on the accessibility statement |
| `{{UPDATED_DATE}}` | "Last updated" on each legal page, in Hebrew words (`20 בדצמבר 2026`) |
| `{{GA_ID}}` | The GA4 measurement id, if the site measures at all |
| `{{CREDIT}}` | The copyright line at the very bottom of the footer |

## The checklist

**Shell**
- [ ] `<html lang="he" dir="rtl">`, with `/en` pages switching to `lang="en" dir="ltr"` · [10-seo.md](reference/10-seo.md)
- [ ] Skip link as the first focusable element, pointing at `<main id="main">` · [05-accessibility.md](reference/05-accessibility.md)
- [ ] Header: logo to home, primary links, language switch, one contact button, a mobile menu that traps focus and closes on Escape · [01-header-nav.md](reference/01-header-nav.md)
- [ ] Footer in the fixed order: tagline, sitemap columns and form, contact and legal row, wordmark, credit · [02-footer.md](reference/02-footer.md)

**Legal**
- [ ] `/privacy`, `/terms`, `/cookies`, `/accessibility` exist, share one shell, and are linked from the footer of every page · [03-legal-pages.md](reference/03-legal-pages.md)
- [ ] Every claim on them is true of this site. The cookies page lists exactly what the code writes; the accessibility page lists only what was checked
- [ ] The owner knows the text is a template that no lawyer has reviewed

**Consent and measurement**
- [ ] Consent Mode v2 defaults to denied in static HTML before the Google tag loads · [04-cookie-consent.md](reference/04-cookie-consent.md)
- [ ] Banner with accept and decline of equal weight; nothing non-essential loads before accept
- [ ] "הגדרות עוגיות" in the footer reopens the banner

**Accessibility**
- [ ] Visible focus ring, labels on every field, errors tied to their field, reduced motion honoured, decorative video hidden from assistive tech · [05-accessibility.md](reference/05-accessibility.md)
- [ ] The floating accessibility menu, bottom-left, above any bar pinned to the bottom of a phone screen
- [ ] An automated axe pass on the main page types, with the date written into the statement

**Security**
- [ ] Security headers and a CSP with no `unsafe-inline` in `script-src` · [06-security.md](reference/06-security.md)
- [ ] No secret, phone list, paid material or private sales copy in a public repository
- [ ] ship-safe run and recorded

**Forms**
- [ ] Name, contact, consent checkbox linking the privacy policy, honeypot, server-side throttle · [07-forms.md](reference/07-forms.md)
- [ ] Success goes to `/thank-you`, which says what happens next and when, and hides the footer form
- [ ] `lead_submit`, `contact_click`, `whatsapp_click` events fire

**Pages**
- [ ] Every inner page opens with breadcrumbs (visible and `BreadcrumbList` JSON-LD), eyebrow, one `h1` · [08-inner-pages.md](reference/08-inner-pages.md)
- [ ] Service pages follow the section order and end on a CTA, then FAQ, then related links
- [ ] Blog index and article template, if the site has a blog · [09-blog.md](reference/09-blog.md)

**SEO**
- [ ] Unique title and description per page, canonical, `og:image`, hreflang pairs only where both pages exist · [10-seo.md](reference/10-seo.md)
- [ ] `robots.txt`, generated `sitemap.xml`, a real 404 status for unknown paths
- [ ] Crawlers get real HTML (static site, or prerender for a SPA)

**Content**
- [ ] No em dashes anywhere; the middle dot `·` instead · [11-content-rules.md](reference/11-content-rules.md)
- [ ] No invented testimonials, client stories, prices or images
- [ ] No live URL renamed

## Reference files

| File | Area |
|---|---|
| [01-header-nav.md](reference/01-header-nav.md) | Header, desktop dropdowns, mobile menu, language switch, announcement bar |
| [02-footer.md](reference/02-footer.md) | Footer order, columns, legal row, credit |
| [03-legal-pages.md](reference/03-legal-pages.md) | Privacy, terms, cookies, accessibility: shell and section structure |
| [04-cookie-consent.md](reference/04-cookie-consent.md) | Banner, Consent Mode v2, how the tags are gated, the reopen link |
| [05-accessibility.md](reference/05-accessibility.md) | What is implemented, what was tested, what is not there |
| [06-security.md](reference/06-security.md) | Headers, CSP, middleware, throttles, RLS habits, the public repo |
| [07-forms.md](reference/07-forms.md) | Lead forms end to end, thank-you page, analytics events |
| [08-inner-pages.md](reference/08-inner-pages.md) | Breadcrumbs, page hero, section rhythm, closing CTA, service template |
| [09-blog.md](reference/09-blog.md) | Index, article template, fields, FAQ, publishing by date |
| [10-seo.md](reference/10-seo.md) | Meta, canonical, hreflang, sitemap, robots, structured data, 404, prerender |
| [11-content-rules.md](reference/11-content-rules.md) | Rules that apply to the copy of every site |

## Known gaps on the main site

Things Raz listed, or that a builder would expect, that the code does not have.
Do not present any of these as an existing practice.

- **No English legal pages.** The four legal pages are Hebrew only; `/en` links to the Hebrew ones.
- **No per-category cookie toggles.** The banner is accept or decline for everything non-essential.
- **No 44px rule on the public site.** It appears in the admin and the boot fallback only; the public menu button is 36px.
- **No lawyer and no licensed accessibility auditor** has reviewed any of the text.
- **The skip link is Hebrew on `/en` too.**
- **Breadcrumbs are plain spans**, not a `nav` with a list.
- **"Related articles" is the next three in order**, not a topical match.
- **The announcement bar is hardcoded** and cannot be dismissed or edited without a deploy.
