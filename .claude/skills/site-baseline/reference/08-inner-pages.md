# Inner page structure

## What the main site does

Evidence: `src/components/Breadcrumbs.tsx`, `src/components/PageHeader.tsx`,
`src/components/Reveal.tsx`, `src/components/SectionHeading.tsx`,
`src/components/FinalCTA.tsx`, `src/pages/SubServicePage.tsx`,
`src/pages/hubs/WebDesignHub.tsx`, `src/pages/Contact.tsx`,
`src/pages/LegalPage.tsx`, `tailwind.config.js` (container),
`src/index.css`.

### Breadcrumbs

One component renders both halves from the same array, so they cannot disagree:

- **Visible trail**: small, uppercase, quiet. Items separated by ` / `. Every
  item except the last is an underlined accent link; the last is plain text
  (the current page).
- **`BreadcrumbList` JSON-LD**: one `ListItem` per crumb with `position` and
  `name`; `item` (an absolute URL) on every crumb that has a link, omitted on the last.

It always starts at בית. It appears on every inner page, above the eyebrow and
the `h1`: legal pages, contact, guide and tutorial pages, service hubs,
sub-service pages. Depth follows the URL: `בית / שירותים / <hub> / <service>`.

On the main site the trail is a run of spans, with no `nav`, list or
`aria-current`. The snippet below adds them.

### Page hero (`PageHeader`)

Top to bottom, inside one section that clears the fixed header:

1. Optional background: a muted looping video or a still image, darkened, under
   a gradient that fades into the page background. Wrapped in `aria-hidden`.
2. Breadcrumbs.
3. Eyebrow: one small uppercase line. On listing pages it is the section name
   in parentheses, `( בלוג )`. On an article it is `category · read time · date`.
4. `h1`. One per page, fluid size (`clamp(32px, 5.2vw, 62px)`), tight leading.
5. Optional subtitle: one paragraph, capped at about 42rem.
6. Optional CTA: the page's primary button.

Simple pages (contact, legal, thank-you) skip the background and use the same
order in a narrower container: breadcrumbs, eyebrow, `h1`, content.

### Section rhythm

- Every section after the hero is `padding-block: 4rem` with a hairline top
  border. The closing CTA band is 5rem.
- One centred container with 1.5rem side padding. Reading pages narrow it to
  about 48rem (`max-w-3xl`); form and legal pages to 42 to 64rem.
- A section opens with either a small uppercase label (for lists and grids) or
  a large `h2` (for the two-column explanatory blocks). Not both.
- Content fades up as it enters the viewport, staggered by 30 to 90ms per item,
  and is static under reduced motion.
- Lists are short lines with a small dot marker. Cards are bordered, lightly
  rounded, with a hover border in the accent colour.

### Sub-service page template

`/services/<hub>/<service>`. Every service page has the same sections in the
same order, all driven by one data row:

| # | Section | Content |
|---|---|---|
| 1 | Hero | Breadcrumbs (4 levels), `h1` (a dedicated SEO heading, falling back to the service title), tagline, primary CTA, optional video |
| 2 | Explanation | One or two plain paragraphs: what this is |
| 3 | למי זה מתאים / איזו בעיה זה פותר | Two columns: a bullet list and a paragraph |
| 4 | יתרונות | Three-column grid of short benefit cards |
| 5 | תהליך העבודה | Four numbered steps on a line |
| 6 | מה מקבלים / מתי משתמשים בזה | Two columns of bullet lists: deliverables and use cases |
| 7 | CTA band | One line "יש לכם פרויקט ב<service>?" and the same primary button |
| 8 | שאלות ותשובות | Accordion |
| 9 | "מדריך מורחב בנושא" | One button to the service's matching article, when it has one |
| 10 | שירותים קשורים | Cards linking to sibling services |
| 11 | עבודות רלוונטיות | Project cards |

Structured data on it: `Service` (name, description, provider, `areaServed`),
`FAQPage`, and the `BreadcrumbList`. It also sets a per-page WhatsApp opening
line ("היי, אני מתעניין בשירות …") and its own title, description and hreflang pair.

### Service hub page

`/services/<hub>`: hero with breadcrumbs, a grid of the hub's sub-services, the
hub's projects, and a centred CTA section. Structured data: `Service` with an
`OfferCatalog` of its sub-services, plus an `ItemList`.

### The closing CTA

Two forms of it:

- **On the home page** (`FinalCTA`): a near full-height section over a darkened
  video. A two-line `h2`, one sentence, one large button that opens the contact
  form, then two quiet links (email and WhatsApp only, because those keep the
  conversation going; social links live in the footer), then a small tagline.
- **On inner pages**: a shorter band or a bordered card with one sentence and
  the primary button, sometimes with a secondary outline button to the work.

Either way it comes before the FAQ and related links, and the footer (with its
own short form) follows. The primary button on a page always has the same
label and the same action everywhere it appears on that page.

Not present on the main site: a sidebar on content pages (only legal pages
have a side card), a sticky in-page section nav, "last updated" on service
pages, author boxes, pricing tables on service pages.

## The rule for another site

1. Every inner page opens the same way: breadcrumbs, eyebrow, one `h1`,
   optional subtitle, optional primary button.
2. Breadcrumbs are generated once and emitted twice, as visible links and as
   `BreadcrumbList`. They start at the home page and mirror the URL depth.
3. A service page is a template filled from data, not a hand-built page. Same
   sections, same order, every time: what it is, who it is for and what it
   solves, benefits, process, deliverables, CTA, FAQ, related.
4. One primary action per page, repeated at the top and near the bottom with
   the same label.
5. Even vertical rhythm: one section padding value, one separator style.
6. A page that answers questions marks them up as `FAQPage`, and only
   questions that are visible on the page.
7. Every page ends by linking somewhere relevant: related services, related
   work, the next article. No dead ends.

## Static HTML snippet

```html
<main id="main">
  <section class="page-hero">
    <div class="page-hero__bg" aria-hidden="true">
      <img src="/img/{{HERO}}.webp" alt="">
    </div>

    <div class="container">
      <nav class="breadcrumbs" aria-label="פירורי לחם">
        <ol>
          <li><a href="/">בית</a></li>
          <li><a href="/services">שירותים</a></li>
          <li aria-current="page">{{SERVICE_NAME}}</li>
        </ol>
      </nav>

      <p class="eyebrow">( שירותים )</p>
      <h1>{{SERVICE_H1}}</h1>
      <p class="page-hero__subtitle">{{TAGLINE}}</p>
      <a class="btn btn--primary" href="/contact" data-event="contact_click" data-location="service_hero">{{CTA_LABEL}} ←</a>
    </div>
  </section>

  <section class="section">
    <div class="container container--narrow"><p class="lead">{{EXPLANATION}}</p></div>
  </section>

  <section class="section">
    <div class="container two-col">
      <div><h2>למי זה מתאים</h2><ul class="dots"><li>{{WHO_1}}</li><li>{{WHO_2}}</li></ul></div>
      <div><h2>איזו בעיה זה פותר</h2><p>{{PROBLEM}}</p></div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <p class="eyebrow">יתרונות</p>
      <ul class="cards cards--3"><li>{{BENEFIT_1}}</li><li>{{BENEFIT_2}}</li><li>{{BENEFIT_3}}</li></ul>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <p class="eyebrow">תהליך העבודה</p>
      <ol class="steps">
        <li><span class="steps__n">01</span><h3>{{STEP_TITLE}}</h3><p>{{STEP_TEXT}}</p></li>
      </ol>
    </div>
  </section>

  <section class="section">
    <div class="container two-col">
      <div><h2>מה מקבלים</h2><ul class="dots"><li>{{DELIVERABLE}}</li></ul></div>
      <div><h2>מתי משתמשים בזה</h2><ul class="dots"><li>{{USE_CASE}}</li></ul></div>
    </div>
  </section>

  <section class="section section--cta">
    <div class="container">
      <p class="cta__line">יש לכם פרויקט ב{{SERVICE_NAME}}?</p>
      <a class="btn btn--primary" href="/contact" data-event="contact_click" data-location="service_cta">{{CTA_LABEL}} ←</a>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <p class="eyebrow">שאלות ותשובות</p>
      <!-- accordion rows, see 05-accessibility.md -->
    </div>
  </section>

  <section class="section">
    <div class="container">
      <p class="eyebrow">שירותים קשורים</p>
      <ul class="cards cards--3"><li><a href="/services/{{SLUG}}">{{RELATED}} ←</a></li></ul>
    </div>
  </section>
</main>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "בית", "item": "{{SITE_URL}}/" },
    { "@type": "ListItem", "position": 2, "name": "שירותים", "item": "{{SITE_URL}}/services" },
    { "@type": "ListItem", "position": 3, "name": "{{SERVICE_NAME}}" }
  ]
}
</script>
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "{{SERVICE_NAME}}",
  "description": "{{TAGLINE}}",
  "provider": { "@type": "Organization", "name": "{{BUSINESS_NAME}}" },
  "areaServed": "IL"
}
</script>
```

```css
.container { width: 100%; max-width: 80rem; margin-inline: auto; padding-inline: 1.5rem; }
.container--narrow { max-width: 48rem; }
.page-hero { position: relative; overflow: hidden; padding-block: 8rem 4rem; }
@media (min-width: 768px) { .page-hero { padding-block: 10rem 5rem; } }
.page-hero__bg { position: absolute; inset: 0; }
.page-hero__bg img { width: 100%; height: 100%; object-fit: cover; filter: brightness(.45); }
.page-hero .container { position: relative; }
.page-hero h1 { font-size: clamp(32px, 5.2vw, 62px); line-height: 1.1; }
.page-hero__subtitle { max-width: 42rem; margin-top: 1.25rem; }

.breadcrumbs ol { display: flex; flex-wrap: wrap; gap: .5ch; list-style: none; padding: 0; font-size: .75rem; }
.breadcrumbs li + li::before { content: "/"; margin-inline-end: .5ch; }
.breadcrumbs a { text-decoration: underline; text-underline-offset: 4px; }

.eyebrow { font-size: .75rem; letter-spacing: .04em; text-transform: uppercase; opacity: .8; }
.section { padding-block: 4rem; border-top: 1px solid var(--line); }
.section--cta { padding-block: 5rem; text-align: center; }
.two-col { display: grid; gap: 3.5rem; }
@media (min-width: 768px) { .two-col { grid-template-columns: 1fr 1fr; } .cards--3 { grid-template-columns: repeat(3, 1fr); } }
.cards { display: grid; gap: 1rem; list-style: none; padding: 0; }
.cards > li { border: 1px solid var(--line); border-radius: .5rem; padding: 1.25rem; }
```

For a static site with more than a handful of service pages, generate them from
one data file with a small build script rather than copying this by hand. The
whole point of the template is that the pages cannot drift apart.
