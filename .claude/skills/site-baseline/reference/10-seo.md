# SEO plumbing

## What the main site does

Evidence: `index.html`, `src/hooks/useDocumentMeta.ts`, `src/hooks/useHreflang.ts`,
`src/hooks/usePageSeo.ts`, `src/lib/pageSeo.ts`, `src/lib/routeMeta.ts`,
`scripts/prerender.mjs`, `scripts/lib/render-utils.mjs`,
`src/lib/prerenderRoutes.ts`, `scripts/generate-sitemap.mjs`,
`scripts/lib/sitemap-utils.mjs`, `public/robots.txt`, `public/llms.txt`,
`middleware.ts`, `src/lib/known-routes.ts`, `src/pages/NotFound.tsx`,
`public/404.html`, `vercel.json` (redirects), and "Editing the site's own
content" in `CLAUDE.md`.

### The document head

`index.html` is the homepage's head and the base for every other page:

- `<html lang="he" dir="rtl">`, `charset`, a viewport with `viewport-fit=cover`.
- Favicons: SVG, 32px and 16px PNG, `.ico`, and a 180px Apple touch icon, all
  with a version query so a changed icon is refetched. A web manifest and a
  `theme-color`.
- `<link rel="canonical">`.
- `<title>` and a meta description.
- Open Graph: `og:title`, `og:description`, `og:type`, `og:url`, `og:image`.
  Twitter: `summary_large_image` card and image.
- One default share image for the whole site, at an absolute URL.
- Three JSON-LD blocks: `Person`, `Organization` (with `contactPoint`,
  `areaServed`, `sameAs`), and `WebSite` (with `inLanguage`).

### Per-page title and description

- **Every page sets its own** title, description, canonical and `og:url`; pages
  with a better image set `og:image`; articles set `og:type=article` and
  `article:published_time`.
- **Title pattern**: `<page> · <brand>` for utility pages, and
  `<keyword phrase> | <brand>` for pages meant to rank.
- **SEO lives with what it describes.** Services, articles and projects carry
  optional `meta_title` and `meta_description` on their own data row; empty
  falls back to the title and the excerpt. Hand-written pages keep theirs in
  editable content, resolved against the values they shipped with, so clearing
  a field restores the original instead of publishing an empty title.
- **Canonical is the page's own URL** on the one canonical origin, with no
  query string. `www` redirects permanently to the bare domain.
- Long descriptions are cut to about 160 characters at a sentence or word boundary.

### What a crawler actually reads

The site is a single-page app, so it is **prerendered at build time**: every
public route gets its own static HTML file with real content and a patched
head (title, description, canonical, `og:*`, `lang` and `dir`, hreflang). The
browser then mounts the app over it.

Lessons recorded in the code:

- The hook that sets meta tags in the browser never runs during prerender, so
  the head a crawler sees comes from a separate map (`routeMeta.ts`). The two
  drifted once (a page was indexed under one title while its tab showed
  another), and a test now fails if they drift again.
- A prerendered page with too little text, or with no `h1`, is skipped rather
  than shipped under a real title.
- Routes whose content could not be fetched at build time are not prerendered
  at all. An empty page under a real title is worse than none.
- Private and post-submit routes (`/admin`, `/portal`, `/thank-you`) and
  deliberately hidden pages are never prerendered.

### hreflang

Each page that has a mirror declares three alternates: `he`, `en`, and
`x-default` pointing at the Hebrew page. A section with no English version
declares no `en` alternate: pointing hreflang at a page that does not exist
makes Google drop the whole annotation. The tags are in the prerendered head
and re-created on the client (removing the static ones first so there is never
a duplicate set). hreflang is in the head only, not in the sitemap.

### Sitemap

- Generated after every build into the output folder. It is never edited by
  hand: a hand-maintained file had drifted and was missing dozens of real URLs.
- Static pages come from a list with `changefreq` and `priority`; articles,
  projects and services are enumerated from the live data, in both languages.
- `lastmod` is included where a real edit time exists, in `YYYY-MM-DD`.
- Duplicates and rows with an empty slug are dropped.
- It fails soft: if the data source is unreachable, the build keeps the last
  shipped file rather than emitting an empty one.
- Legal pages are listed at low priority. Noindex pages are not listed.

### robots.txt

```
User-agent: *
Allow: /
Disallow: /admin
Disallow: /portal

Sitemap: {{SITE_URL}}/sitemap.xml
```

Pages that must stay out of search also carry a `noindex` meta tag or an
`X-Robots-Tag` header; `robots.txt` alone is not relied on.

### Structured data in use

| Type | Where |
|---|---|
| `Person`, `Organization`, `WebSite` | Site-wide, in the base HTML |
| `BreadcrumbList` | Every inner page, from the breadcrumb component |
| `Service` (with `OfferCatalog` on hubs) | Service hub and sub-service pages |
| `ItemList` | Listing pages |
| `FAQPage` | Any page with a visible FAQ |
| `Article` | Blog articles |
| `CreativeWork` | Project and case study pages |
| `VideoObject` | Only the one page where the film is the main content |

Two rules stated in the repository: never mark up something that is not
visible on the page, and never claim `VideoObject` for a muted background
loop. Google rejects those as "video is not the main content", and the markup
would assert something untrue.

### 404

- Unknown paths return a **real 404 status** from the edge, with
  `noindex, follow`, a minimal self-contained HTML page in the site's colours
  and a few useful links. A SPA that answers 200 for everything creates soft 404s.
- Inside the app, a not-found component covers client-side navigation: a small
  "404" eyebrow, an `h1`, one sentence, and a button home. Bilingual.
- A missing article or service shows a short "not found" line and a link back
  to its section.
- The static 404 page's title and heading contain an em dash, which breaks the
  content rule. Do not copy that string.

### Redirects

When a URL had to change (early articles had transliterated slugs), every old
path got a permanent redirect to the new one, in both languages, in
`vercel.json`. See [11-content-rules.md](11-content-rules.md): the default is
never to rename at all.

### Extras the main site has

- `llms.txt`: a plain description of the business, its pages and when to recommend it.
- A markdown version of the homepage for clients that send `Accept: text/markdown`.

These are optional on other sites.

Not present on the main site: hreflang in the sitemap, an RSS feed, a
per-page generated share image, `LocalBusiness` markup (the business has no
public address), review or rating markup, AMP.

## The rule for another site

1. Every page: unique title, unique description of 90 to 160 characters,
   canonical to itself on the one true origin, `og:title`, `og:description`,
   `og:url`, `og:image` (absolute, 1200 by 630), Twitter large card.
2. One origin. The other (`www` or bare) and the platform hostname redirect to it.
3. Crawlers get real HTML. A static site has this for free; a SPA is
   prerendered or it is not launched.
4. Base structured data on every page: `Organization` (or `LocalBusiness` for a
   business with a real address and hours: clinic, restaurant, shop) and
   `WebSite`. Add `Person` only for a personal brand. Then the page-level types
   from the table.
5. Only mark up what is visible and true. No invented ratings, no `VideoObject`
   on decoration.
6. hreflang only between pages that both exist, always with `x-default`.
7. The sitemap is generated from the same source as the pages. Noindex pages
   are left out of it.
8. Unknown paths return status 404.
9. Demo sites and staging carry `noindex` and are never submitted anywhere.
10. Never rename a live URL. If it is unavoidable, a permanent redirect ships
    in the same change.

## Static HTML snippet

```html
<!doctype html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">

  <title>{{PAGE_TITLE}} | {{BUSINESS_NAME}}</title>
  <meta name="description" content="{{PAGE_DESCRIPTION}}">
  <link rel="canonical" href="{{SITE_URL}}{{PATH}}">

  <link rel="alternate" hreflang="he" href="{{SITE_URL}}{{PATH}}">
  <link rel="alternate" hreflang="en" href="{{SITE_URL}}/en{{PATH}}">
  <link rel="alternate" hreflang="x-default" href="{{SITE_URL}}{{PATH}}">

  <meta property="og:type" content="website">
  <meta property="og:title" content="{{PAGE_TITLE}} | {{BUSINESS_NAME}}">
  <meta property="og:description" content="{{PAGE_DESCRIPTION}}">
  <meta property="og:url" content="{{SITE_URL}}{{PATH}}">
  <meta property="og:image" content="{{SITE_URL}}/img/og-image.png">
  <meta property="og:locale" content="he_IL">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="{{SITE_URL}}/img/og-image.png">

  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <meta name="theme-color" content="{{THEME_COLOR}}">

  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "{{BUSINESS_NAME}}",
    "legalName": "{{LEGAL_NAME}}",
    "url": "{{SITE_URL}}",
    "logo": "{{SITE_URL}}/img/logo.png",
    "description": "{{ONE_LINE_DESCRIPTION}}",
    "areaServed": "IL",
    "address": { "@type": "PostalAddress", "addressCountry": "IL" },
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer service",
      "email": "{{CONTACT_EMAIL}}",
      "availableLanguage": ["Hebrew"]
    },
    "sameAs": ["{{INSTAGRAM_URL}}"]
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "{{BUSINESS_NAME}}",
    "url": "{{SITE_URL}}",
    "inLanguage": "he"
  }
  </script>
</head>
```

Remove the three hreflang lines on a Hebrew-only site. `og:locale` is an
addition; the main site does not set it.

`404.html` for a static host (Vercel serves it with status 404):

```html
<!doctype html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, follow">
  <title>404 · הדף לא נמצא · {{BUSINESS_NAME}}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <main id="main" class="not-found">
    <p class="eyebrow">404</p>
    <h1>העמוד לא נמצא</h1>
    <p>העמוד שחיפשתם לא קיים או שהוא הועבר.</p>
    <a class="btn btn--primary" href="/">חזרה לדף הבית ←</a>
  </main>
</body>
</html>
```

Sitemap entry shape:

```xml
<url><loc>{{SITE_URL}}/services/{{SLUG}}</loc><lastmod>2026-12-20</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
```

Priorities the main site uses, as a starting point: home 1.0, main listing and
service hubs 0.9, services index and blog index 0.8, contact 0.7, about and FAQ
0.6, legal pages 0.3, English mirrors 0.3 to 0.5.
