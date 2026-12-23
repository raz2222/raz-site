# Standing content rules

Rules about the words and assets on a site, as opposed to its structure. Each
one is stated in the main repository's `CLAUDE.md` or enforced in its code.
They apply to every site Raz ships unless a client says otherwise in writing.

## The rules

### 1. No em dashes. The middle dot instead

No em dash and no en dash anywhere in site copy, Hebrew or English: titles,
body text, meta descriptions, FAQ answers, button labels, alt text, legal
pages. The replacement is the middle dot `·`. Where a dot does not read
naturally, rewrite the sentence with a comma, a colon or a full stop.

Source: "Standing content rules" in `CLAUDE.md`; enforced for articles by
`src/lib/contentGuides.test.ts`.

Known exception on the main site, which is a defect and not a precedent: the
static 404 page (`public/404.html`, `middleware.ts`) uses an em dash in its
title and heading.

Check before shipping:

```sh
# U+2014 is the em dash, U+2013 the en dash. Written as escapes so this file
# itself stays clean under the same check.
grep -rnE $'\u2014|\u2013' --include="*.html" --include="*.md" --include="*.json" --include="*.ts" --include="*.tsx" . \
  | grep -v node_modules
```

Number ranges in the main site's form options (budget brackets) are written
with an en dash. On a new site write ranges as `5,000 עד 15,000` or with a
hyphen, so the check above stays clean.

### 2. Never rename a live URL

Never rename or re-slug a page that exists. Page names are the real names of
the services, and published URLs are indexed and linked. A visible label can
change while its path stays: the main site's blog is labelled "בלוג" and still
lives at `/guides`, because thirty indexed articles and dozens of internal
links pointed there.

If a rename truly cannot be avoided, a permanent redirect for every old path
ships in the same change, in every language.

Sources: "Standing content rules" in `CLAUDE.md`; `src/lib/guideSections.ts`;
the redirects in `vercel.json`.

Consequence for a new site: choose slugs carefully before launch, because that
is the last time they are free to change. Readable English words, hyphenated,
lowercase. Never transliterated Hebrew.

### 3. Hebrew first, `/en` as a mirror

Hebrew is the product. English, where it exists, is a mirror under `/en` with
the same slugs.

- The root is Hebrew, `lang="he" dir="rtl"`. English pages are `lang="en" dir="ltr"`.
- An English page shares the exact slug of its Hebrew page.
- A section with no English version simply has none: no placeholder page, no
  hreflang pointing at it, no link to it in the English footer.
- English copy is a natural equivalent in the same register, not a literal translation.
- Hebrew copy addresses the reader in the plural (אתם, שלכם) and uses
  inclusive forms on form controls (מאשר/ת, מסכים/ה, יודע/ת).
- Dates are written in Hebrew words (`20 בדצמבר 2026`), prices with `₪` or `ש"ח`.
- Arrows on buttons point the way the language reads: `←` in Hebrew for
  "forward", `→` in English.
- A client site that is Hebrew only skips `/en` entirely, including the
  language switch and the hreflang tags.

Sources: the project description at the top of `CLAUDE.md`; `src/hooks/useHreflang.ts`;
the form and banner copy in `src/components/`.

### 4. Ask before generating any paid image

Ask Raz before generating any image or video with Higgsfield or any other paid
tool. Until approved, use a neutral stand-in (the demo clinic site uses
gradients where photographs belong) and say so.

Related rules from the same file:

- Never invent an image path. A wrong path does not fall back, it ships a
  broken image and a 404 share preview.
- Paid third-party material (course templates, licensed assets) never goes
  into a public repository.

Sources: "Standing content rules" and "Demo sites for the portfolio" in
`CLAUDE.md`; `.claude/skills/raz-guide-writer/SKILL.md`.

### 5. Never write copy or facts that were not asked for

- No invented testimonials. The testimonials block is empty by default on
  purpose, and the thank-you page leaves out a customer story because there is
  none yet.
- No made-up client stories, numbers, prices or response times.
- A default value in code must be the real text of the real page. A made-up
  fallback shows in an editor as if it were the current value, and one save
  publishes it.
- Do not replace existing images or content on a site without being asked.

Sources: "Editing the site's own content" in `CLAUDE.md`;
`src/lib/siteContentDefaults.ts`; `src/pages/ThankYou.tsx`.

### 6. Titles say what the page is, keyword first

For any page meant to be found in search, the title is the phrase a customer
types, at the front, before any colon or qualifier. A clever headline that
buries the keyword ranks for nothing. This is the rule Raz cares most about on
the blog; the full version is in `.claude/skills/raz-guide-writer/SKILL.md`.

Pages reached by a link rather than by search (a tutorial, a thank-you page)
are titled for clarity instead.

### 7. A demo site says it is a demo

A site built to show a niche rather than for a real business says it is
fictional in its footer, carries `noindex`, and its forms send nothing.

Source: "Demo sites for the portfolio" in `CLAUDE.md`.

## How Raz wants the work delivered

From "How Raz wants to work" in `CLAUDE.md`. Not copy rules, but they shape
every site handover:

- He does not want to operate the machinery. A manual step is a defect in the
  design. If one cannot be removed because it needs an account only he
  controls, say so in one line and keep it to a single action.
- No long checklists handed to him. Batch the work, do it, report once.
- Nothing that notifies his phone between roughly 22:00 and 08:00 Israel time.

A client site inherits the first two: the owner should be able to change
contact details, legal text and SEO fields without a deploy and without
calling anyone.
