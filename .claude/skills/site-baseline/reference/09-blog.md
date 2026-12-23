# Blog and guides structure

How to write an article for the main site is a different skill:
`.claude/skills/raz-guide-writer/SKILL.md` (voice, topic choice, the daily
pipeline). This file is only the structure a blog needs on any site.

## What the main site does

Evidence: `src/pages/GuidesIndex.tsx`, `src/pages/GuideArticle.tsx`,
`src/lib/guideSections.ts`, `src/components/GuideFaq.tsx`,
`src/lib/faqSchema.ts`, `src/components/RichParagraph.tsx`,
`src/lib/contentGuides.ts`, `scripts/sync-guides.mjs`,
`scripts/generate-sitemap.mjs`, and "How publishing actually works" in `CLAUDE.md`.

### Two sections, one renderer

| | Blog | Tutorials |
|---|---|---|
| Path | `/guides` | `/tutorials` |
| Label | בלוג | מדריכים |
| Written for | Search: someone pricing a purchase | A link sent to followers |
| English mirror | `/en/guides` | none |

Same index component and same article component, told apart by a `kind`
column. A slug resolves only under its own section, so nothing is served at two
URLs. The blog's path is `/guides` although its label is "בלוג": the path was
already indexed when the label changed, and the path was left alone.

### The index page

- Page hero: breadcrumbs (בית / section), eyebrow `( בלוג )`, a two-line `h1`.
- **Topic filter chips**, generated from the categories actually published,
  ordered by count, each showing its count, with "הכל" first. `aria-pressed`
  on each. No hardcoded list, so a chip can never point at an empty shelf.
- The filter is client-side and defaults to everything, so the HTML a crawler
  reads links to every article.
- **One card per article**, a single column capped at about 48rem: a small
  16:9 thumbnail, a meta line `category · read time · date`, the title as an
  `h2`, and the excerpt. The whole card is one link.
- Dates are formatted for Hebrew: `20 בדצמבר 2026`.
- An empty section says so in one line.

There is no pagination, search or tag page on the main site.

### The article page

In order:

1. **Hero**: breadcrumbs (בית / בלוג / article title), eyebrow
   `category · read time · date`, the title as `h1`, the excerpt as subtitle,
   the cover image behind it.
2. **Table of contents**: a `<nav aria-label="תוכן העניינים">` with a numbered
   list of in-page links, shown when the article has more than one section.
3. **Sections**: each has an `h2` with a stable id and a scroll margin so the
   fixed header does not cover it, then its paragraphs, then an optional image
   with the heading as its alt text. Paragraphs may contain inline links
   written as `[text](/path)`.
4. **Related service card**: one bordered link to the service the article
   belongs to, when it has one.
5. **CTA card**: one sentence, a primary button that opens the contact form and
   an outline button to the work. The article body itself contains no sales pitch.
6. **"עוד מאמרים שאולי יעניינו אותך"**: three cards. They are the next three
   articles in list order, wrapping around; there is no topical matching.
7. **FAQ accordion**: 4 to 6 questions for a blog article.
8. **"המדריך הבא"**: one full-width link to the next article.

It also sets a WhatsApp opening line that names the article.

### Fields of an article

| Field | Notes |
|---|---|
| `slug` | Readable English words, hyphenated. Never transliterated Hebrew. Never changed after publishing |
| `kind` | `article` or `tutorial` |
| `title` | For the blog: the search query itself, keyword first |
| `excerpt` | One sentence. Used as the subtitle and as the fallback description |
| `meta_title`, `meta_description` | Optional. Empty falls back to the title and the excerpt |
| `category` | One of a small fixed set for the blog; drives the filter chips and the cover |
| `read_time` | Measured: words divided by 190, rounded |
| `date_published` | Controls visibility and order |
| `image`, `hero_image`, `hero_video` | Cover. A category cover is reused; never an invented path |
| `sections` | Ordered list of `{ heading, paragraphs[], image? }` |
| `faq` | List of `{ q, a }` |
| `related_service_slug` | The service group it belongs to, or empty |
| `sort_order` | Position in lists |

Blog articles run 760 to 1,140 Hebrew words, 7 to 9 sections, with 3 to 5
inline internal links.

### Structured data

- `Article`: headline, description, absolute image URL, `datePublished`,
  `dateModified`, author, publisher, `mainEntityOfPage`, `inLanguage`.
- `FAQPage`, built from the same list the accordion renders. The answers stay
  in the HTML when collapsed, which keeps the markup honest.
- `BreadcrumbList`, from the breadcrumbs.
- `og:type` is `article`, with `article:published_time`.

### Publishing by date

An article dated in the future is invisible: the database's read policy only
returns rows dated today or earlier, and the app filters the same way. So a
batch queued with consecutive future dates releases one a day with no
scheduler, nothing to authenticate, and time for the owner to review each
before it appears.

The one catch: prerendered HTML and the sitemap are produced at build time. An
article whose date arrives between deploys is live for visitors and missing
from the sitemap until the next build.

Links inside an article may only point at pages that are already live on the
day the article appears.

## The rule for another site

1. Decide at the start whether the site has a blog. If not, build none of
   this, and do not leave an empty "בלוג" link in the footer.
2. One index, one article template. An article is data filled into the
   template, never a hand-built page.
3. The index links to every article in plain HTML. Filters are client-side and
   built from what exists.
4. Every article has: breadcrumbs, a meta line with category, read time and
   date, one `h1`, a table of contents, `h2` sections with ids, a CTA, related
   articles, and an FAQ when there are real questions.
5. The sales pitch lives in the template's CTA, never in the body.
6. `Article` and `BreadcrumbList` on every article; `FAQPage` only for
   questions visible on the page.
7. Slugs are readable, in English, and permanent.
8. Publish by date. For a static site that means a daily rebuild, or publishing
   only what is dated today or earlier at build time and rebuilding when the
   next one is due. Decide which before promising a schedule.
9. Read time is computed, not guessed.

## Static HTML snippet

Index card:

```html
<ul class="post-list">
  <li>
    <a class="post-card" href="/blog/{{SLUG}}">
      <img src="/img/blog/{{COVER}}.webp" alt="{{TITLE}}" loading="lazy" width="320" height="180">
      <div>
        <p class="post-card__meta">{{CATEGORY}} · {{READ_TIME}} דקות קריאה · <time datetime="{{ISO_DATE}}">{{HEBREW_DATE}}</time></p>
        <h2>{{TITLE}}</h2>
        <p>{{EXCERPT}}</p>
      </div>
    </a>
  </li>
</ul>
```

Article:

```html
<main id="main">
  <header class="page-hero">
    <div class="container">
      <nav class="breadcrumbs" aria-label="פירורי לחם">
        <ol>
          <li><a href="/">בית</a></li>
          <li><a href="/blog">בלוג</a></li>
          <li aria-current="page">{{TITLE}}</li>
        </ol>
      </nav>
      <p class="eyebrow">{{CATEGORY}} · {{READ_TIME}} דקות קריאה · <time datetime="{{ISO_DATE}}">{{HEBREW_DATE}}</time></p>
      <h1>{{TITLE}}</h1>
      <p class="page-hero__subtitle">{{EXCERPT}}</p>
    </div>
  </header>

  <div class="container container--narrow">
    <nav class="toc" aria-label="תוכן העניינים">
      <p class="eyebrow">תוכן העניינים</p>
      <ol>
        <li><a href="#section-0">{{HEADING_1}}</a></li>
        <li><a href="#section-1">{{HEADING_2}}</a></li>
      </ol>
    </nav>

    <article>
      <section>
        <h2 id="section-0">{{HEADING_1}}</h2>
        <p>{{PARAGRAPH}} <a href="/services/{{SLUG}}">{{LINK_TEXT}}</a> {{PARAGRAPH_CONTINUES}}</p>
      </section>
      <!-- more sections -->
    </article>

    <aside class="post-cta">
      <p>מוכנים לקחת את זה לשלב הבא? בואו נדבר.</p>
      <a class="btn btn--primary" href="/contact" data-event="contact_click" data-location="article_cta">קבלו הצעת מחיר ←</a>
    </aside>

    <section aria-labelledby="more-posts">
      <h2 id="more-posts" class="eyebrow">עוד מאמרים שאולי יעניינו אותך</h2>
      <ul class="cards cards--3">
        <li><a href="/blog/{{SLUG}}"><p class="post-card__meta">{{CATEGORY}}</p><h3>{{TITLE}}</h3><p>{{EXCERPT}}</p></a></li>
      </ul>
    </section>

    <section aria-labelledby="post-faq">
      <h2 id="post-faq" class="eyebrow">שאלות ותשובות</h2>
      <!-- accordion rows, see 05-accessibility.md -->
    </section>
  </div>

  <a class="next-post" href="/blog/{{NEXT_SLUG}}">
    <span class="eyebrow">המאמר הבא</span>
    <span>← {{NEXT_TITLE}}</span>
  </a>
</main>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "{{TITLE}}",
  "description": "{{EXCERPT}}",
  "image": "{{SITE_URL}}/img/blog/{{COVER}}.webp",
  "datePublished": "{{ISO_DATE}}",
  "dateModified": "{{ISO_DATE}}",
  "author": { "@type": "Person", "name": "{{AUTHOR}}" },
  "publisher": { "@type": "Organization", "name": "{{BUSINESS_NAME}}" },
  "mainEntityOfPage": "{{SITE_URL}}/blog/{{SLUG}}",
  "inLanguage": "he"
}
</script>
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    { "@type": "Question", "name": "{{QUESTION}}", "acceptedAnswer": { "@type": "Answer", "text": "{{ANSWER}}" } }
  ]
}
</script>
```

```css
article h2 { scroll-margin-top: 7rem; }
.post-list { display: grid; gap: 1rem; max-width: 48rem; list-style: none; padding: 0; }
.post-card { display: flex; flex-direction: column; gap: 1rem; border: 1px solid var(--line); border-radius: .5rem; padding: 1.5rem; }
@media (min-width: 640px) { .post-card { flex-direction: row; } .post-card img { width: 8rem; flex: none; } }
.post-card img { aspect-ratio: 16 / 9; object-fit: cover; }
```

A new site uses `/blog` as the path. The main site's `/guides` is a historical
path that was kept because it was indexed, not a convention to copy.
