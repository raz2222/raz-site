# Cookie consent

## What the main site does

Evidence: `index.html` (the Google tag and the consent default),
`src/lib/consent.ts`, `src/lib/analytics.ts`, `src/components/CookieConsent.tsx`,
`src/main.tsx`, `src/hooks/usePageViewTracking.ts`, `src/lib/cspHashes.test.ts`,
`src/lib/analytics.test.ts`, the footer button in `src/components/Footer.tsx`,
and commit `ce3d6c5` for the reasoning.

**The legal premise, as the code comments state it.** Amendment 13 to Israel's
Privacy Protection Law (in force 14 August 2025) removed silent consent:
non-essential tracking may only store identifiers after an explicit opt-in.

**Google Analytics: always loaded, storage denied by default.**

- The Google tag is static HTML in `<head>`, not injected at runtime. Google's
  tag checker reads only the HTML the server returns, and a runtime tag also
  misses everything before the app boots.
- Immediately before it, an inline script sets Consent Mode v2 defaults with
  all four signals `denied` and `wait_for_update: 500`:
  `ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage`.
- In that state the tag sends cookieless pings: a visit is counted, nothing is
  written to the device, no identifier is stored.
- `config` is called once, in the HTML, with `anonymize_ip: true`.
- The earlier approach set `ga-disable-*` until consent, which silenced
  measurement entirely for everyone who never answered the banner. Denied is
  the correct primitive; disabling is not.

**Meta Pixel: not loaded at all until consent.** It has no Consent Mode
equivalent, so its script is injected only after "accept", and only if a pixel
id is configured.

**The stored choice.** One `localStorage` key holding `granted` or `denied`.
Missing means "not asked yet". On every page load, a stored choice is
re-applied before the app renders (`gtag('consent','update', …)` with all four
signals set to the stored value).

**The banner** (`CookieConsent`):

- Appears only when there is no stored choice.
- Not a blocking modal. A card fixed bottom-right on desktop, and on phones
  full width above the bottom bar. The page stays usable behind it.
- One sentence saying what the cookies are for and that they run only after a
  yes, with a link to the privacy policy.
- Two buttons side by side: "מאשר/ת" (filled) and "דוחה" (outline). Same size.
- `role="dialog"`, an `aria-label`, `aria-live="polite"`, and `dir` matching
  the page language. English pages get English copy.
- Either button stores the choice, applies it, and closes the banner.

**The categories.** Two in practice, with no per-category toggle:

1. Essential, never asked about: the consent choice itself, the session keys
   the site needs to work, the sign-in token for signed-in users.
2. Measurement and advertising, one switch for both: GA4 cookies and the Meta Pixel.

**Reopening.** "הגדרות עוגיות" in the footer, and again inline on the cookies
page, removes the stored choice and fires an event the banner listens for, so
it opens again. Clearing the stored value does not by itself revoke storage
already granted in the current page view; the next choice applies the update.

**Single-page navigation.** `config` sends exactly one `page_view`, at load.
Route changes send their own `page_view` 120ms later (so the new page's title
is set), skipping the first location to avoid a double count.

**CSP.** `script-src` has no `unsafe-inline`. The two inline scripts in
`index.html` are allowed by SHA-256 hash, and a test recomputes the hashes from
the file and fails if `vercel.json` does not carry them. Editing the snippet
without updating the hash breaks analytics in production only, silently.

Verified at the time of that commit, against a local server applying the
production CSP: `gcs=G100` and no `_ga` cookie before consent, `gcs=G111` and
`_ga` set after accepting, one `page_view` per load.

Not present on the main site: per-category toggles, a "necessary only" third
button, a consent log on the server, Google Tag Manager, a consent management
platform, geo-targeting of the banner, an expiry on the stored choice.

## The rule for another site

1. Decide first whether the site measures anything. A site with no analytics
   and no third-party embeds needs no banner; it still needs the cookies page
   to say so.
2. Google tag in static HTML, preceded by a Consent Mode v2 default of denied
   on all four signals. Never gate measurement by not loading or by disabling.
3. Anything without a consent mode (Meta Pixel, chat widgets, heatmaps, ad
   tags) is not loaded until accept.
4. Accept and decline are equally easy: same size, same row, one click each.
   No pre-ticked boxes, no "by continuing you agree".
5. The choice is stored once and re-applied on every load before anything else runs.
6. A "הגדרות עוגיות" control in the footer of every page reopens the choice.
7. The banner must not cover the bottom navigation bar on phones.
8. The cookies page lists exactly the keys the code writes, the consent key included.
9. If the CSP uses hashes for the inline snippet, a test must tie the two together.

## Static HTML snippet

In `<head>`, before any other script that measures. Keep it byte-stable if the
CSP allows it by hash.

```html
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    wait_for_update: 500
  });
  gtag('js', new Date());
  gtag('config', '{{GA_ID}}', { anonymize_ip: true });
</script>
<script async src="https://www.googletagmanager.com/gtag/js?id={{GA_ID}}"></script>
```

Before `</body>`:

```html
<div id="cookie-banner" class="cookie-banner" role="dialog" aria-live="polite"
     aria-label="הסכמה לעוגיות" hidden>
  <p>
    האתר משתמש בעוגיות לצורך אנליטיקס בסיסי. הן יופעלו רק אם תאשרו זאת.
    פרטים נוספים ב<a href="/privacy">מדיניות הפרטיות</a>.
  </p>
  <div class="cookie-banner__actions">
    <button type="button" data-consent="granted" class="btn btn--primary">מאשר/ת</button>
    <button type="button" data-consent="denied" class="btn btn--outline">דוחה</button>
  </div>
</div>
```

```js
// consent.js · external file, so it needs no CSP hash
const KEY = "{{SITE_PREFIX}}_cookie_consent"
const SIGNALS = ["ad_storage", "ad_user_data", "ad_personalization", "analytics_storage"]
const banner = document.getElementById("cookie-banner")

function stored() {
  try {
    const v = localStorage.getItem(KEY)
    return v === "granted" || v === "denied" ? v : null
  } catch { return null }
}

function apply(value) {
  if (window.gtag) gtag("consent", "update", Object.fromEntries(SIGNALS.map((s) => [s, value])))
  if (value === "granted") loadAfterConsent()
}

function loadAfterConsent() {
  // Inject here anything with no consent mode of its own (Meta Pixel, etc.).
  // Guard it so it runs once.
}

const choice = stored()
if (choice) apply(choice)
else banner.hidden = false

banner.querySelectorAll("[data-consent]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const value = btn.dataset.consent
    try { localStorage.setItem(KEY, value) } catch {}
    apply(value)
    banner.hidden = true
  })
)

// "הגדרות עוגיות" in the footer and on /cookies
document.querySelectorAll("[data-cookie-settings]").forEach((btn) =>
  btn.addEventListener("click", () => {
    try { localStorage.removeItem(KEY) } catch {}
    banner.hidden = false
    banner.querySelector("button").focus()
  })
)
```

```css
.cookie-banner { position: fixed; z-index: 60; inset: auto 1rem 4.5rem 1rem; max-width: 28rem; padding: 1.25rem; border-radius: 1rem; }
@media (min-width: 768px) { .cookie-banner { inset: auto 1.5rem 1.5rem auto; } }
.cookie-banner__actions { display: flex; gap: .75rem; margin-top: 1rem; }
```

The `4.5rem` bottom offset on phones is the height of the fixed bottom bar.
The snippet moves focus to the banner when it is reopened from the footer; the
main site does not, and a keyboard user there has to find it.
