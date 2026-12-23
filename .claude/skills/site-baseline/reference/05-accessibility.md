# Accessibility

The standard the main site names is **WCAG 2.1 level AA, on which Israeli
Standard 5568 is based** (`src/pages/Accessibility.tsx`). The site has built-in
support, a statement page and, since 2026-12-23, its own floating accessibility
menu (`src/components/AccessibilityWidget.tsx`). It is written in the site's own
code, not a third-party overlay script, and it has not been reviewed by a licensed accessibility auditor
(מורשה נגישות); the statement says so itself.

## What the main site does

**Language and direction**
- `index.html` ships `<html lang="he" dir="rtl">`.
- English pages set `lang="en"` and `dir="ltr"` on the document while mounted,
  and the prerender writes the right pair into each static file
  (`scripts/lib/render-utils.mjs`). Header, footer, modal and banner each carry
  their own `dir`.
- Left-to-right fragments inside Hebrew (key names, URLs) get `dir="ltr"`.

**Skip link** (`PublicLayout` in `src/App.tsx`)
- First element in the page: `דלג לתוכן`, targeting `<main id="main">`.
- Visually hidden until focused, then fixed at the top corner above everything.
- The text is Hebrew on English pages too. That is a gap.

**Focus**
- One global rule in `src/index.css`: `:focus-visible` gets a 2px accent
  outline with a 3px offset. Nothing removes it without replacing it; inputs
  that set `outline: none` restore a `focus-visible` outline in the same class.
- The custom checkbox keeps a real `<input type="checkbox">` on top of the
  drawn box (opacity 0, full size) so it is focusable and clickable, and draws
  the ring on the visual box with `peer-focus-visible` (`ConsentCheckbox.tsx`).

**Overlays** (`src/hooks/useFocusTrap.ts`, used by the mobile menu and the contact modal)
- Tab and Shift+Tab cycle inside the overlay.
- `<main>` is marked `inert` while it is open.
- Focus returns to the element that opened it.
- Escape closes. Body scroll is locked.
- The modal is `role="dialog" aria-modal="true"` with `aria-labelledby`, and
  its close button has an `aria-label`.

**Disclosure patterns**
- Menu button: `aria-expanded`, `aria-controls`, a label that changes with state.
- Accordions (FAQ, mobile menu groups): a `<button aria-expanded aria-controls>`
  and a panel with `role="region"`. The panel collapses with a grid-rows
  transition, so the answer stays in the HTML when closed.
- Filter chips on the blog index use `aria-pressed`.

**Forms** (see [07-forms.md](07-forms.md))
- Every input has a `<label for>`.
- Errors: `aria-invalid` on the field, the message has an id referenced by
  `aria-describedby` and `role="alert"`.
- Inputs are forced to 16px on phones so iOS does not zoom on focus.

**Motion** (`src/hooks/useReducedMotion.ts`, `Reveal.tsx`, `AutoVideo.tsx`, `index.css`)
- Scroll reveals render in their final state when `prefers-reduced-motion: reduce`.
- Background videos are replaced by their still poster frame.
- CSS loops (shimmer, static, echo) are switched off in a media query.
- Heading wipe animations are skipped.

**Media**
- Background videos sit in an `aria-hidden` wrapper, are muted, `playsInline`,
  `preload="none"`, and carry no information the text does not.
- Decorative images use `alt=""`; content images use a real description.
- Decorative lines and the honeypot wrapper are `aria-hidden`.

**Structure**
- One `h1` per page. Section titles are `h2`.
- The article table of contents is a `<nav aria-label>` with an ordered list.
- A no-JavaScript visitor still gets the prerendered text.

**What was tested** (from the statement, dated 2026-12-20): home, work index, a
project page, the guides, contact and the privacy policy, with axe against
WCAG 2 A and AA, no violations found. The client area and the admin were not
included. Showcase videos have no captions.

## Not present on the main site

- **A third-party overlay.** None, on purpose. The menu is the site's own code.
- **A 44px minimum target rule on the public site.** `min-h-[44px]` and `h-11`
  appear in the admin, the lightbox and the boot-failure fallback. The public
  hamburger and modal close buttons are 36px, and many pill buttons are shorter
  than 44px. New sites should do better than the main site here.
- **Documented contrast values.** Colours are CSS variables with no recorded
  ratios. The only evidence of contrast is the axe pass above.
- **Semantic breadcrumbs.** They are spans, not `nav > ol`, with no `aria-current`.
- **Arrow-key navigation in the desktop dropdowns**, despite `role="menu"`.
- **`aria-pressed` on the form's option buttons.** Selection is shown by colour only.
- **Captions on videos, a manual screen reader test, an audit by a licensed auditor.**

## The rule for another site

1. `lang` and `dir` on `<html>`, correct on every page including `/en`.
2. Skip link first, in the page's own language, to `<main id="main">`.
3. A visible `:focus-visible` ring, global, never removed without a replacement.
4. Every overlay: focus in, focus trapped, Escape, background inert, focus back.
5. Every control is a real `<button>` or `<a>`. Every state it has is in an
   ARIA attribute as well as in colour.
6. Every field has a label. Every error is tied to its field and announced.
7. `prefers-reduced-motion` switches off every animation and autoplay video.
8. Decorative media is hidden from assistive tech and carries no information.
9. Interactive targets are at least 44 by 44 CSS pixels.
10. Body text and controls meet AA contrast (4.5:1 text, 3:1 large text and UI).
    Measure the palette once and write the ratios in the project's `CLAUDE.md`.
11. Run axe on one page of each type before launch, write the date and the
    pages into the statement, and list what is not perfect.
12. A floating accessibility menu sits bottom-left on every public page, above
    anything else pinned to the bottom of a phone screen. It offers larger
    text, high contrast, link highlighting, stopping motion, a readable font,
    reset and a link to the statement, sets classes on `<html>` and remembers
    the choice in `localStorage`. Copy the main site's component.
13. Do not install an overlay script in place of doing the above. If a client
    insists on one, it is an addition, and the statement still describes the
    real state of the site.

## Static HTML snippet

```html
<!doctype html>
<html lang="he" dir="rtl">
<body>
  <a class="skip-link" href="#main">דלג לתוכן</a>
  <!-- header -->
  <main id="main"> … </main>
  <!-- footer -->
</body>
</html>
```

```css
.skip-link {
  position: absolute; width: 1px; height: 1px; overflow: hidden;
  clip-path: inset(50%); white-space: nowrap;
}
.skip-link:focus {
  position: fixed; inset-block-start: .5rem; inset-inline-start: .5rem; z-index: 100;
  width: auto; height: auto; clip-path: none;
  padding: .5rem 1rem; border-radius: .25rem;
  background: var(--fg); color: var(--bg);
}

:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }

/* Visually hidden, still read. Use clip, not a negative offset: in RTL a far
   negative offset is on the side the page can scroll to. */
.sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0;
}

/* iOS zooms into any field under 16px. */
@media (max-width: 767px) { input, textarea, select { font-size: 16px; } }

button, .btn, .nav__toggle { min-height: 44px; min-width: 44px; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
```

```html
<!-- Accordion row: the answer stays in the DOM when closed -->
<div class="faq__row">
  <h3>
    <button type="button" aria-expanded="false" aria-controls="faq-1">
      <span>{{QUESTION}}</span><span aria-hidden="true">+</span>
    </button>
  </h3>
  <div id="faq-1" role="region" class="faq__panel"><p>{{ANSWER}}</p></div>
</div>

<!-- Decorative background video -->
<div aria-hidden="true">
  <video muted playsinline loop preload="none" poster="/img/hero-poster.webp" data-autoplay>
    <source src="/video/hero.mp4" type="video/mp4">
  </video>
</div>
```

```js
// Autoplay only when motion is allowed and the video is on screen.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const io = new IntersectionObserver((entries) =>
    entries.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()))
  )
  document.querySelectorAll("video[data-autoplay]").forEach((v) => io.observe(v))
}
```

The blanket reduced-motion rule in the CSS is broader than what the main site
does (it switches off named animations one by one). For a new static site the
blanket rule is the safer default.
