# Footer

## What the main site does

Evidence: `src/components/Footer.tsx`, `src/components/FooterContactForm.tsx`,
`src/components/LegalLink.tsx`, `src/lib/consent.ts`,
`src/lib/siteContentDefaults.ts` (`FOOTER_DEFAULT`, `CONTACT_INFO_DEFAULT`).

One footer on every public page, on a solid accent background with dark text.
Top to bottom, always in this order:

1. **Tagline.** One large line: what the business does, separated by middle
   dots. Editable content, with a Hebrew and an English value.
2. **Sitemap columns and the short contact form, side by side.** On desktop the
   columns take the flexible width and the form sits in a fixed 300px column.
   The columns are a grid: two across on phones, three from 1024px, six from 1280px.
   - Column 1, "מפת אתר": the top-level pages in a fixed order (work, services,
     about, blog, tutorials, FAQ, tools, contact), then the social profiles
     (Instagram, LinkedIn) as external links with `target="_blank" rel="noreferrer"`.
   - Columns 2 to 4: one column per service group, listing every sub-service
     page. Generated from data, so a new service appears without touching the footer.
     A group with no services renders no column.
   - Columns 5 and 6: recent projects by type, capped at six each.
   - Each column has a bold heading and a vertical list.
3. **Contact and legal row.** A small, quieter vertical list:
   email (`mailto:`), privacy policy, terms of use, cookie policy,
   accessibility statement, and last a **button** "הגדרות עוגיות" that clears
   the stored choice and reopens the cookie banner.
4. **Wordmark.** The logo, very large, decorative (`select-none`).
5. **Credit line.** A hairline rule, then the copyright line.

Behaviours worth keeping:

- **The form is hidden on `/thank-you`.** A second form under the one just sent
  reads as "it did not go through".
- **Two form variants.** `full` is the three-step form; `simple` is name, phone
  and consent, used on landing pages, optionally with service chips. See
  [07-forms.md](07-forms.md).
- **`hideSitemap`** drops the columns for landing pages that should not leak
  visitors into the rest of the site.
- **The English footer mirrors the Hebrew one** with `dir="ltr"` and the form
  on the opposite side. It has no tutorials or tools link because those pages
  have no English version.
- **Legal links from a subdomain** point at the main domain (`LegalLink`),
  because landing subdomains do not render those routes.
- A comment in the component records why services are split by group: a single
  "first six services" column had silently hidden half the business from every
  page of the site.

Not present on the main site: a phone number or street address in the footer,
opening hours, a newsletter signup, a business registration number, a "built
by" credit separate from the copyright line, payment or security badges.
If a client site needs any of these (a clinic needs address and hours), they
go in the contact and legal row, above the legal links.

## The rule for another site

1. Same footer on every page, same order: tagline, columns plus form, contact
   and legal row, wordmark, credit.
2. Every indexable page type is reachable from the footer: top-level pages in
   column one, and one column per content group listing its children. Generate
   the columns from the same data that builds the pages.
3. The legal row always carries the same five items in the same order: privacy,
   terms, cookies, accessibility, cookie settings. The last is a button, not a link.
4. Contact details shown in the footer come from one place that the contact
   page and the legal pages also read. Never type an email address twice.
5. External links open in a new tab with `rel="noreferrer"`.
6. No form in the footer of the thank-you page.

## Static HTML snippet

```html
<footer class="site-footer">
  <div class="container">
    <p class="footer__tagline">{{SERVICE_A}} · {{SERVICE_B}} · {{SERVICE_C}}</p>

    <div class="footer__body">
      <div class="footer__columns">
        <nav aria-label="מפת אתר">
          <h2 class="footer__heading">מפת אתר</h2>
          <ul>
            <li><a href="/work">עבודות</a></li>
            <li><a href="/services">שירותים</a></li>
            <li><a href="/about">אודות</a></li>
            <li><a href="/blog">בלוג</a></li>
            <li><a href="/faq">שאלות ותשובות</a></li>
            <li><a href="/contact">צור קשר</a></li>
            <li><a href="{{INSTAGRAM_URL}}" target="_blank" rel="noreferrer">אינסטגרם</a></li>
          </ul>
        </nav>

        <nav aria-label="{{SERVICE_GROUP_1}}">
          <h2 class="footer__heading">{{SERVICE_GROUP_1}}</h2>
          <ul>
            <li><a href="/services/{{GROUP_SLUG}}/{{SLUG}}">{{SUB_SERVICE}}</a></li>
          </ul>
        </nav>
        <!-- one <nav> per service group, then recent projects if the site has a portfolio -->
      </div>

      <div class="footer__form">
        <!-- the short lead form from 07-forms.md; omit on /thank-you -->
      </div>
    </div>

    <ul class="footer__legal">
      <li><a href="mailto:{{CONTACT_EMAIL}}">{{CONTACT_EMAIL}}</a></li>
      <li><a href="/privacy">מדיניות פרטיות</a></li>
      <li><a href="/terms">תנאי שימוש</a></li>
      <li><a href="/cookies">מדיניות עוגיות</a></li>
      <li><a href="/accessibility">הצהרת נגישות</a></li>
      <li><button type="button" data-cookie-settings>הגדרות עוגיות</button></li>
    </ul>

    <img class="footer__wordmark" src="/logo.svg" alt="" aria-hidden="true">

    <p class="footer__credit">© {{CREDIT}}</p>
  </div>
</footer>
```

```css
.footer__body { display: flex; flex-direction: column; gap: 3rem; }
.footer__columns { display: grid; grid-template-columns: repeat(2, 1fr); gap: 2.5rem 2rem; }
@media (min-width: 768px) {
  .footer__body { flex-direction: row; gap: 4rem; }
  .footer__columns { flex: 1; }
  .footer__form { flex: none; width: 300px; }
}
@media (min-width: 1024px) { .footer__columns { grid-template-columns: repeat(3, 1fr); } }
@media (min-width: 1280px) { .footer__columns { grid-template-columns: repeat(6, 1fr); } }
.footer__legal { display: flex; flex-direction: column; gap: .5rem; font-size: 11px; opacity: .7; }
.footer__credit { border-top: 1px solid rgb(0 0 0 / .15); padding-top: 1.5rem; margin-top: 1.5rem; font-size: 11px; opacity: .7; }
```

Two small upgrades over the main site in this snippet: each column is a
labelled `nav`, and the column headings are real headings. On the main site
they are plain `div`s.

A demo site adds one line above the credit saying the business is fictional,
and carries `noindex` (see the "Demo sites for the portfolio" section of the
repository's `CLAUDE.md`).
