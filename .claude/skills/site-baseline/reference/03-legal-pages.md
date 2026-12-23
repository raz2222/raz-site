# Legal pages

Four pages, always the same four, always at the same paths:
`/privacy`, `/terms`, `/cookies`, `/accessibility`.

**Status of the text.** None of it has been reviewed by a lawyer, and the
accessibility statement says in its own words that the site was not checked by
a licensed accessibility auditor. The cookies page states "לא נבדק על ידי עורך
דין" in its intro. Treat everything here as a structured starting draft written
to Israeli practice. On a client site, say so to the client in one line and let
them decide whether to have it reviewed. This file gives the structure and what
must be filled in, not the wording.

## What the main site does

Evidence: `src/pages/LegalPage.tsx` (the shared shell), `src/pages/Privacy.tsx`,
`src/pages/Terms.tsx`, `src/pages/Cookies.tsx`, `src/pages/Accessibility.tsx`,
`src/components/LegalContactCard.tsx`, `src/lib/siteContentDefaults.ts`
(`PRIVACY_DEFAULT`, `TERMS_DEFAULT`).

**One shell for all four**:

- Breadcrumbs: בית / page title.
- Eyebrow: the title in parentheses, small and uppercase.
- `h1`: the title.
- Two columns from 1024px: the text (max about 42rem) and a sticky side card
  "יש לכם שאלה?" with one button that opens the contact form. One column below that.
- First paragraph: `עדכון אחרון: {{UPDATED_DATE}}.` followed by a one or two
  sentence intro saying what the document is.
- Then sections, each an `h2` and a body. No numbering, no nested clauses.
- Title tag: `<page title> · <brand>`. Each page has its own meta description.

**Where the text lives.** Privacy and terms are content rows the owner can edit
without a deploy (the code holds the defaults). Cookies and accessibility are
in code on purpose: their claims have to change in the same commit as the code
they describe.

All four are in the sitemap at low priority, prerendered, and linked from the
footer of every page. They exist in Hebrew only; English pages link to the
Hebrew ones.

### Privacy · `/privacy`

Intro names the law it is written under: the Privacy Protection Law, 5741-1981,
and Amendment 13 (in force August 2025).

| # | Section heading | What it must say for this site |
|---|---|---|
| 1 | מי אחראי על המידע | `{{LEGAL_NAME}}` as controller, how they operate, how to reach them |
| 2 | מה נאסף ולמה | Every field the forms actually collect, by name, and the single purpose |
| 3 | איפה המידע נשמר ולמי הוא מועבר | Each processor by name (database, host, mail), that data is not sold, who has access |
| 4 | עוגיות ואנליטיקס | Each tool, that it loads only after consent, pointer to `/cookies` and to "הגדרות עוגיות" |
| 5 | הזכויות שלכם | Access, correction, deletion, how to ask, expected response time, the Privacy Protection Authority |
| 6 | יצירת קשר בנושא פרטיות | `{{CONTACT_EMAIL}}` |

### Terms · `/terms`

Intro says the document covers both use of the site and the general terms of
engaging the business, and links to the privacy policy.

| # | Section heading | Per-site content |
|---|---|---|
| 1 | השימוש באתר | Copyright in content, design and code; what visitors may do |
| 2 | הצעת מחיר והתקשרות בפרויקט | How work starts; scope changes |
| 3 | תשלום | Where payment terms are set; whether the site takes payment online |
| 4 | קניין רוחני ומסירת עבודה | When rights pass; portfolio use |
| 5 | ביטול ושינויים | Cancellation and what is refundable |
| 6 | הגבלת אחריות | No guarantee of business results; liability cap |
| 7 | דין וסמכות שיפוט | Israeli law and courts |
| 8 | יצירת קשר | `{{CONTACT_EMAIL}}` |

Sections 2 to 5 describe a service business that works by quote. A shop, a
clinic or a SaaS needs different middle sections (orders and delivery, booking
and cancellation, subscription and renewal). Keep 1, 6, 7 and 8; rewrite the
middle from how that business really works. A site that sells online to
consumers has obligations under Israeli consumer law that the main site's text
does not cover at all: that is a case for a lawyer, not for this template.

### Cookies · `/cookies`

The rule written at the top of the file: every entry is something the code
actually writes, and a new cookie, storage key or tracker changes this page in
the same commit.

| # | Section heading | Content |
|---|---|---|
| 1 | לפני שבחרתם: בלי עוגיות מדידה | What happens before a choice, and after a decline |
| 2 | אחרי שאישרתם: עוגיות מדידה ופרסום | One row per cookie: name, tool, purpose, lifetime |
| 3 | נתונים שהאתר עצמו שומר בדפדפן | One row per `localStorage` and `sessionStorage` key: name, purpose, when it is cleared |
| 4 | צדדים שלישיים | Embeds and infrastructure that may set their own (video player, CDN), and what the site does not use |
| 5 | איך משנים את הבחירה | An inline "הגדרות עוגיות" button, browser settings, contact |

Each row shows the key name in a monospace, left-to-right block with a Hebrew
sentence under it. To fill it for a new site, grep the code for `localStorage`,
`sessionStorage`, `document.cookie` and every third-party script, and list what
you find. Nothing else.

### Accessibility statement · `/accessibility`

The rule written at the top of the file: claims here are only what was checked;
re-run the check before changing a date.

| # | Section heading | Content |
|---|---|---|
| 1 | מה נעשה | The standard aimed at (WCAG 2.1 AA, on which Israeli Standard 5568 is based) and the concrete measures taken |
| 2 | איך זה נבדק | The date, the tool (axe), the levels (A and AA), the exact pages tested, the result, and what an automated check does not cover |
| 3 | מה עדיין לא מושלם | Honest list of known shortfalls and third-party components |
| 4 | נתקלתם בבעיה? | `{{ACCESSIBILITY_COORDINATOR}}` by name, `{{CONTACT_EMAIL}}`, what to include, response time |

## The rule for another site

1. All four pages exist before launch, at these exact paths, on one shared shell.
2. Fill every placeholder from the real project. Read the forms to write
   privacy section 2, read the code to write the cookies page, run axe to write
   the accessibility page. A legal page that describes a different site is
   worse than none.
3. Each page shows its own last-updated date. Change it when the text changes,
   not when the site deploys.
4. The cookies and accessibility pages live next to the code so they change with it.
5. Every form's consent line links to `/privacy`. The cookie banner links to `/privacy`.
6. Tell the owner, once and plainly, that the text is an unreviewed template.

## Static HTML snippet

The shell. One file per page, with the sections from the tables above.

```html
<main id="main" class="legal">
  <div class="container">
    <nav class="breadcrumbs" aria-label="פירורי לחם">
      <ol>
        <li><a href="/">בית</a></li>
        <li aria-current="page">מדיניות פרטיות</li>
      </ol>
    </nav>

    <p class="eyebrow">( מדיניות פרטיות )</p>
    <h1>מדיניות פרטיות</h1>

    <div class="legal__grid">
      <div class="legal__text">
        <p>עדכון אחרון: {{UPDATED_DATE}}. {{INTRO}}</p>

        <section>
          <h2>מי אחראי על המידע</h2>
          <p>{{CONTROLLER_PARAGRAPH}}</p>
        </section>

        <section>
          <h2>מה נאסף ולמה</h2>
          <p>{{COLLECTED_FIELDS_AND_PURPOSE}}</p>
        </section>

        <!-- remaining sections in the order of the table -->

        <section>
          <h2>יצירת קשר בנושא פרטיות</h2>
          <p>שאלות לגבי המסמך הזה או הפרטים שלכם? כתבו ל־<a href="mailto:{{CONTACT_EMAIL}}">{{CONTACT_EMAIL}}</a>.</p>
        </section>
      </div>

      <aside class="legal__card">
        <h2>יש לכם שאלה?</h2>
        <p>מוזמנים לכתוב לנו, נחזור אליכם בהקדם.</p>
        <a class="btn btn--primary" href="/contact">בואו נדבר ←</a>
      </aside>
    </div>
  </div>
</main>
```

A cookies-page row:

```html
<ul class="cookie-list">
  <li>
    <code dir="ltr">{{STORAGE_KEY}}</code>
    <p>{{WHAT_IT_IS_FOR}}. {{WHEN_IT_IS_CLEARED}}.</p>
  </li>
</ul>
```

```css
.legal__grid { display: grid; gap: 2.5rem; align-items: start; }
@media (min-width: 1024px) {
  .legal__grid { grid-template-columns: 1fr 280px; gap: 3.5rem; }
  .legal__card { position: sticky; top: 8rem; }
}
.legal__text { display: flex; flex-direction: column; gap: 2rem; max-width: 42rem; line-height: 1.7; }
.cookie-list li { border-top: 1px solid var(--line); padding-block: .75rem; }
.cookie-list li:first-child { border-top: 0; }
```
