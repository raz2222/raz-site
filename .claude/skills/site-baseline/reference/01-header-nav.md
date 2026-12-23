# Header and navigation

## What the main site does

Evidence: `src/components/Nav.tsx`, `src/components/AnnouncementBar.tsx`,
`src/components/MobileStickyBar.tsx`, `src/components/WhatsAppButton.tsx`,
`src/hooks/useFocusTrap.ts`, and `PublicLayout` in `src/App.tsx`.

**Order of the page shell** (`PublicLayout`): skip link, header, `<main id="main">`,
footer, a 64px spacer on phones (so the fixed bottom bar never covers the
footer's last line), floating WhatsApp button (desktop), bottom bar (phones),
cookie banner.

**The header is one fixed block** at the top with two rows:

1. Announcement bar, 36px, black: a small pill label, one short line, a longer
   line that is hidden under 640px, and one button that opens the contact
   modal. It is hardcoded in the component. It cannot be dismissed.
2. The nav row, translucent with a blur and a hairline bottom border.

**Desktop nav row**, in reading order for Hebrew (right to left): logo linking
home, then the primary links, then on the far side the language switch and one
filled contact button.

- Three service groups are dropdowns, then two plain links (work, about).
- A dropdown opens on hover, on focus and on click. It closes on Escape, on a
  click outside, and 140ms after the pointer leaves (so a diagonal move toward
  the panel does not close it). The trigger carries `aria-expanded` and
  `aria-haspopup="menu"`; the panel is `role="menu"` with `role="menuitem"` links.
- Every dropdown ends with a divider and a "view all" link to the hub page.
- The contact button opens the contact modal in Hebrew and links to
  `/en/contact` in English.

**Mobile** (under 768px):

- The bar shows the logo and a 36px hamburger button with `aria-label`
  (פתח תפריט / סגור תפריט), `aria-expanded` and `aria-controls="mobile-menu"`.
- The menu is a full-screen black panel that slides down. While open: body
  scroll is locked, focus is trapped inside it, `<main>` is marked `inert`,
  Escape closes it, and focus returns to the button on close.
- Inside: the same groups as accordions (grid-rows transition, `aria-expanded`
  on each), the plain links, contact, and the language switch last.
- Links inside the closed panel get `tabIndex={-1}` so they are not reachable.
- Focus moves into the panel inside the click handler, not in an effect, so a
  tap does not draw a focus ring and a keyboard activation does.

**Language switch**: a plain link. `EN` on Hebrew pages goes to `/en`; `עברית`
on English pages goes to `/`. It goes to the other language's home page, not to
the mirror of the current page.

**Phone bottom bar** (`MobileStickyBar`): fixed, two equal halves, contact
(filled) and WhatsApp, padded by `env(safe-area-inset-bottom)`. Both fire an
analytics event with a `location`. A floating version with four items was tried
on 2026-12-23 and reverted the same day.

**Desktop WhatsApp button**: fixed bottom-left, 56px circle, `aria-label`,
hidden on phones (the bar replaces it). The WhatsApp message can be set per
page (`useWhatsAppMessage`), so a guide or a service page pre-fills a relevant
first line.

**Skip link**: first element in the layout. See [05-accessibility.md](05-accessibility.md).

Not present on the main site: search, a mega menu, a sticky-on-scroll-up
behaviour (the header is simply always fixed), a dismiss control or an admin
field for the announcement bar, a language switch that keeps you on the same page.

## The rule for another site

1. One fixed header. Logo goes home. At most five or six primary items.
2. A group with children is a button, never a link that also opens a menu. Its
   last child is "view all", pointing at the parent page.
3. Exactly one filled button in the header, and it is the contact action.
4. The language switch is visible in the bar on desktop and is the last item in
   the mobile menu. Only show it if the other language exists.
5. The mobile menu is a dialog in behaviour: scroll lock, focus trap, Escape,
   focus restored, background inert.
6. On phones, a fixed bottom bar with the two ways to reach the business
   (form and WhatsApp). Leave room for it under the footer.
7. An announcement bar is optional. If used: one line, one action, and keep its
   height constant so the header does not jump. Page tops must clear the header
   (the main site uses `pt-32` on phones and `pt-40` from 768px).

## Static HTML snippet

```html
<a class="skip-link" href="#main">דלג לתוכן</a>

<header class="site-header">
  <div class="announce" role="region" aria-label="הודעה">
    <span class="announce__label">{{ANNOUNCE_LABEL}}</span>
    <span class="announce__text">{{ANNOUNCE_TEXT}}</span>
    <a class="announce__cta" href="/contact">{{ANNOUNCE_CTA}}</a>
  </div>

  <nav class="nav" aria-label="ניווט ראשי">
    <a class="nav__logo" href="/" aria-label="{{BUSINESS_NAME}}">
      <img src="/logo.svg" alt="" width="120" height="24">
    </a>

    <ul class="nav__links">
      <li class="nav__group">
        <button type="button" aria-expanded="false" aria-controls="menu-services">שירותים</button>
        <ul id="menu-services" hidden>
          <li><a href="/services/{{SLUG_1}}">{{SERVICE_1}}</a></li>
          <li><a href="/services/{{SLUG_2}}">{{SERVICE_2}}</a></li>
          <li><a href="/services">כל השירותים ←</a></li>
        </ul>
      </li>
      <li><a href="/work">עבודות</a></li>
      <li><a href="/about">אודות</a></li>
    </ul>

    <div class="nav__actions">
      <a href="/en" lang="en" hreflang="en">EN</a>
      <a class="btn btn--primary" href="/contact">צור קשר ←</a>
    </div>

    <button class="nav__toggle" type="button"
            aria-label="פתח תפריט" aria-expanded="false" aria-controls="mobile-menu">
      <span></span><span></span><span></span>
    </button>
  </nav>
</header>

<div id="mobile-menu" class="mobile-menu" tabindex="-1" hidden>
  <!-- the same links, groups as <button aria-expanded> accordions,
       contact, then the language link last -->
</div>

<div class="bottom-bar">
  <a href="/contact" data-event="contact_click" data-location="mobile_sticky_bar">יצירת קשר</a>
  <a href="https://wa.me/{{WHATSAPP_NUMBER}}" target="_blank" rel="noreferrer"
     data-event="whatsapp_click" data-location="mobile_sticky_bar">WhatsApp</a>
</div>
```

```js
// Mobile menu: scroll lock, focus trap, Escape, inert main, focus restored.
const toggle = document.querySelector(".nav__toggle")
const menu = document.getElementById("mobile-menu")
const main = document.getElementById("main")
const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

function setMenu(open) {
  menu.hidden = !open
  toggle.setAttribute("aria-expanded", String(open))
  toggle.setAttribute("aria-label", open ? "סגור תפריט" : "פתח תפריט")
  document.body.style.overflow = open ? "hidden" : ""
  open ? main.setAttribute("inert", "") : main.removeAttribute("inert")
  open ? menu.focus() : toggle.focus()
}
toggle.addEventListener("click", () => setMenu(menu.hidden))
document.addEventListener("keydown", (e) => {
  if (menu.hidden) return
  if (e.key === "Escape") return setMenu(false)
  if (e.key !== "Tab") return
  const items = [...menu.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null)
  if (!items.length) return
  const first = items[0], last = items[items.length - 1]
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
})

// Desktop dropdowns: click and Escape. Add hover with a short close delay if wanted.
document.querySelectorAll(".nav__group > button").forEach((btn) => {
  const panel = document.getElementById(btn.getAttribute("aria-controls"))
  const set = (open) => { panel.hidden = !open; btn.setAttribute("aria-expanded", String(open)) }
  btn.addEventListener("click", () => set(panel.hidden))
  btn.parentElement.addEventListener("keydown", (e) => { if (e.key === "Escape") { set(false); btn.focus() } })
  document.addEventListener("mousedown", (e) => { if (!btn.parentElement.contains(e.target)) set(false) })
})
```

```css
.site-header { position: fixed; inset: 0 0 auto 0; z-index: 50; }
.announce { height: 36px; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-inline: 16px; overflow: hidden; }
@media (max-width: 639px) { .announce__text { display: none; } }
.nav__links, .nav__actions { display: none; }
@media (min-width: 768px) {
  .nav__links, .nav__actions { display: flex; }
  .nav__toggle, .bottom-bar { display: none; }
}
.bottom-bar { position: fixed; inset: auto 0 0 0; z-index: 40; display: grid; grid-template-columns: 1fr 1fr; padding-bottom: env(safe-area-inset-bottom); }
main { padding-top: 8rem; }
@media (min-width: 768px) { main { padding-top: 10rem; } }
```

The snippet uses a plain disclosure (button plus list) for the dropdown rather
than the main site's `role="menu"`. A menu role promises arrow-key navigation,
which the main site does not implement; the disclosure pattern makes no such
promise and is the safer default for a new build.
