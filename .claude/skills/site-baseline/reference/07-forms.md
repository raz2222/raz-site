# Forms

## What the main site does

Evidence: `src/hooks/useContactForm.ts` (all the logic),
`src/components/ContactFormFields.tsx` (the `/contact` page form),
`src/components/ContactModal.tsx` (the popup),
`src/components/FooterContactForm.tsx` (the footer form),
`src/components/ConsentCheckbox.tsx`, `src/components/HoneypotField.tsx`,
`src/lib/contactFormData.ts`, `api/notify-lead.ts`, `api/_lib/rate-limit.ts`,
`src/pages/ThankYou.tsx`, `src/hooks/useSubmittedLead.ts`, `src/lib/utm.ts`,
`src/lib/analytics.ts`.

**Three surfaces, one hook.** The contact page, the modal that every "צור קשר"
button opens, and the footer form all use the same `useContactForm`. The
validation, the write, the notification, the event and the redirect exist once.

### Fields

| Field | Required | Notes |
|---|---|---|
| What are we building | yes, at least one | Multi-select option buttons from a fixed list |
| Estimated budget | no on `/contact`, gates "continue" in the stepped forms | Options depend on the project types chosen; each list ends with "עדיין לא יודע/ת" |
| One qualifying question per project type | no | Shown beside the budget, not as an extra step |
| Full name | yes | |
| Email | yes (full form) | `type="email"`, checked with a simple pattern |
| Phone | optional (full form), required instead of email in the `simple` variant | `type="tel"` |
| Company or business | no | |
| Free message | no | Qualifying answers are prepended to it |
| Consent checkbox | yes | Links to the privacy policy |
| `website` | must stay empty | The honeypot |

**The stepped layout** (modal and footer): three steps with a three-segment
progress bar. Step 1 what, step 2 budget and qualifying question, step 3
contact details and consent. "Continue" is disabled until the step has an
answer; there is a "back" link on steps 2 and 3. The `/contact` page shows the
same fields on one page.

**The `simple` variant** (landing pages): name, phone, consent, optionally a
row of service chips or a fixed service label.

### Validation

- Runs on submit, client-side, all fields at once.
- Messages are short and in the page language: "שדה חובה", "כתובת אימייל לא
  תקינה", "בחרו לפחות אפשרות אחת", and for consent "צריך לאשר את מדיניות
  הפרטיות כדי לשלוח את הטופס".
- Each error sits under its field in red, with `role="alert"`, an id, and
  `aria-describedby` plus `aria-invalid` on the input. The input border turns red.
- A database failure shows one general line: "משהו השתבש, נסו שוב או שלחו מייל ישירות."
- The submit button is disabled while sending and reads "שולח…".
- A required-in-the-database field is validated in the form. A missing project
  type once failed at the database and showed the visitor a generic error: a
  lead lost to a field nobody had said was required.

### Consent text

Full form, exactly:

> קראתי ואני מסכים/ה ל[מדיניות הפרטיות], ומאשר/ת שהפרטים שמסרתי ישמשו ליצירת קשר בנוגע לפרויקט ולא יועברו לצד שלישי. *

Simple form:

> קראתי ואני מסכים/ה ל[מדיניות הפרטיות], ומאשר/ת שהפרטים שמסרתי ישמשו ליצירת קשר בלבד. *

The checkbox is unticked by default, required, and the form does not send
without it. It is a real `<input type="checkbox">` laid invisibly over a drawn
box, so it keeps keyboard and screen reader behaviour.

### Spam protection

1. **Honeypot.** A text input named `website`, labelled "Website", inside an
   `aria-hidden` wrapper, visually clipped (not `display:none`, not a negative
   offset), `tabindex="-1"`, `autocomplete="off"`. A filled value is treated as
   a success: the visitor is sent to the thank-you page, nothing is written,
   nothing is mailed. The server endpoint checks the same field and answers
   200. A bot that is told it failed tries again differently.
2. **A per-address limit in the database** on the insert itself.
3. **A per-address limit on the notification endpoint.**
4. No CAPTCHA.

Details and numbers are in [06-security.md](06-security.md).

### Where the data goes

1. The browser generates the row id itself, then inserts the lead into the
   database with the publishable key. The anonymous role may insert and never
   read, which is why the id is made client-side.
2. Then, without waiting for it, a POST to the notification endpoint, which
   emails the owner. `reply_to` is the visitor's address, every value is
   HTML-escaped, and the subject carries the visitor's name. A failure here
   never blocks the visitor: the lead is already saved.
3. A database trigger also writes an in-app notification for the owner.
4. An analytics event fires.
5. The lead's id and name are put in `sessionStorage` and passed in navigation
   state, and the visitor is sent to `/thank-you` (or `/en/thank-you`).

UTM parameters are captured into `sessionStorage` by `src/lib/utm.ts`, but in
the code as read they are attached to a lead only on the gift landing page.
The three main forms pass `metadata` only when the opener supplies it. Treat
"campaign on every lead" as not present on the main site.

### The thank-you page

Built as the second conversion, not a dead end. In order:

1. A small confirmation chip "הפרטים התקבלו" and an `h1` that uses the
   visitor's first name.
2. **"הצעדים הבאים"**, three numbered steps: who gets back to you and how;
   **"עד סוף יום העסקים הבא"** (Raz chose that wording, and it is also the
   page's meta description); then a short call followed by a written quote.
3. A time picker to book the call directly, shown only when the page knows
   which lead it is.
4. "מה שואלים אותי לפני השיחה": three short questions and answers, editable
   content, with links to the pricing guides and the full FAQ.
5. One primary button (pick a time, or WhatsApp), then quiet links to the work
   and the home page.

The footer's contact form is hidden on this page. A customer story was left
out on Raz's instruction because there is none yet; do not invent one. The page
is not in the sitemap and is not prerendered. It carries no `noindex` tag in
the component, which is a small gap.

### Analytics events

| Event | When | Parameters |
|---|---|---|
| `lead_submit` | After the lead is saved | `project_type`, `budget` |
| `contact_click` | Any button that opens the form or goes to contact | `location` |
| `whatsapp_click` | Any WhatsApp link | `location` |

`location` names the place on the page (`final_cta`, `mobile_sticky_bar`,
`floating_button`, `contact_page`, `thank_you_cta`). Each event goes to GA4
and, when the pixel is loaded, to Meta as a custom event; `lead_submit` also
fires Meta's standard `Lead`.

Not present on the main site: file upload, a newsletter form, CAPTCHA,
server-side validation of field formats beyond name and email being present,
an auto-reply email to the visitor, `aria-pressed` on the option buttons, a
`<form>` element (the forms are a `div` with a click handler, so Enter does
not submit).

## The rule for another site

1. One implementation of submit, however many places the form appears.
2. Ask for the minimum: name, one way to reach the person, and at most two
   qualifying choices. Offer choices as buttons, not free text.
3. Consent is an unticked, required checkbox whose text names the purpose and
   links to the privacy policy. The privacy policy lists the same fields the form has.
4. Honeypot in every form, answered with a success. A limit on the server.
5. Save first, notify second. A failed notification never loses a lead or
   shows the visitor an error.
6. Success is a page, `/thank-you`, not a message in place: it says who will
   answer, how, and by when, then offers one next step. Only promise a response
   time the owner has agreed to. No footer form on it, and add `noindex`.
7. Fire `lead_submit` on success and a `location`-tagged click event on every
   contact and WhatsApp control.
8. Use a real `<form>` with a submit button so Enter works. This is an
   improvement on the main site.
9. A demo site's form sends nothing, and says so.

## Static HTML snippet

```html
<form id="lead-form" class="lead-form" novalidate>
  <fieldset>
    <legend>מה אתם צריכים? (אפשר לבחור כמה)</legend>
    <div class="options">
      <button type="button" class="option" aria-pressed="false" data-value="{{OPTION_1}}">{{OPTION_1}}</button>
      <button type="button" class="option" aria-pressed="false" data-value="{{OPTION_2}}">{{OPTION_2}}</button>
    </div>
    <p class="error" id="lead-type-error" role="alert" hidden>בחרו לפחות אפשרות אחת</p>
  </fieldset>

  <div class="field">
    <label for="lead-name">שם מלא *</label>
    <input id="lead-name" name="name" autocomplete="name" required>
    <p class="error" id="lead-name-error" role="alert" hidden>שדה חובה</p>
  </div>

  <div class="field">
    <label for="lead-phone">טלפון *</label>
    <input id="lead-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" required>
    <p class="error" id="lead-phone-error" role="alert" hidden>שדה חובה</p>
  </div>

  <div class="field">
    <label for="lead-message">ספרו בכמה מילים</label>
    <textarea id="lead-message" name="message" rows="4"></textarea>
  </div>

  <div class="field field--consent">
    <input id="lead-consent" name="consent" type="checkbox" required>
    <label for="lead-consent">
      קראתי ואני מסכים/ה ל<a href="/privacy">מדיניות הפרטיות</a>,
      ומאשר/ת שהפרטים שמסרתי ישמשו ליצירת קשר בלבד. *
    </label>
    <p class="error" id="lead-consent-error" role="alert" hidden>צריך לאשר את מדיניות הפרטיות כדי לשלוח את הטופס</p>
  </div>

  <!-- Honeypot: clipped, not display:none; out of the tab order and the a11y tree -->
  <div class="sr-only" aria-hidden="true">
    <label for="lead-website">Website</label>
    <input id="lead-website" name="website" type="text" tabindex="-1" autocomplete="off">
  </div>

  <p class="error" id="lead-form-error" role="alert" hidden>משהו השתבש, נסו שוב או כתבו לנו ישירות.</p>
  <button type="submit" class="btn btn--primary">שליחה ←</button>
</form>
```

```js
const form = document.getElementById("lead-form")
const options = [...form.querySelectorAll(".option")]
options.forEach((b) =>
  b.addEventListener("click", () => b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")))
)

function setError(input, errorId, show) {
  const el = document.getElementById(errorId)
  el.hidden = !show
  if (!input) return
  input.setAttribute("aria-invalid", String(show))
  show ? input.setAttribute("aria-describedby", errorId) : input.removeAttribute("aria-describedby")
}

form.addEventListener("submit", async (e) => {
  e.preventDefault()
  const data = Object.fromEntries(new FormData(form))
  const types = options.filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.dataset.value)

  const bad = {
    type: types.length === 0,
    name: !data.name.trim(),
    phone: !data.phone.trim(),
    consent: !form.consent.checked,
  }
  setError(null, "lead-type-error", bad.type)
  setError(form.name, "lead-name-error", bad.name)
  setError(form.phone, "lead-phone-error", bad.phone)
  setError(form.consent, "lead-consent-error", bad.consent)
  if (Object.values(bad).some(Boolean)) return

  // A filled honeypot is answered as a success. Nothing is sent.
  if (data.website.trim() !== "") return (location.href = "/thank-you")

  const button = form.querySelector('[type="submit"]')
  button.disabled = true
  button.textContent = "שולח…"
  try {
    const res = await fetch("{{LEAD_ENDPOINT}}", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: data.name, phone: data.phone, message: data.message, projectType: types.join(", ") }),
    })
    if (!res.ok) throw new Error(String(res.status))
    if (window.gtag) gtag("event", "lead_submit", { project_type: types.join(", ") })
    try { sessionStorage.setItem("{{SITE_PREFIX}}_submitted_lead", JSON.stringify({ name: data.name.trim() })) } catch {}
    location.href = "/thank-you"
  } catch {
    document.getElementById("lead-form-error").hidden = false
    button.disabled = false
    button.textContent = "שליחה ←"
  }
})

// Click events with a location, for every contact and WhatsApp control
document.querySelectorAll("[data-event]").forEach((el) =>
  el.addEventListener("click", () => window.gtag && gtag("event", el.dataset.event, { location: el.dataset.location }))
)
```

`{{LEAD_ENDPOINT}}` is a server function that checks the honeypot again,
applies a per-address limit, escapes every value, saves the lead and notifies
the owner. Do not post to a third-party form service from a client site
without listing that service in the privacy policy.

Thank-you page skeleton:

```html
<head>
  <meta name="robots" content="noindex, follow">
  <title>תודה · {{BUSINESS_NAME}}</title>
</head>
<main id="main">
  <p class="chip"><span aria-hidden="true">✓</span> הפרטים התקבלו</p>
  <h1>תודה. הנה מה שקורה עכשיו.</h1>

  <section>
    <h2 class="eyebrow">הצעדים הבאים</h2>
    <ol>
      <li><strong>{{WHO_ANSWERS}}</strong><p>{{HOW}}</p></li>
      <li><strong>{{RESPONSE_PROMISE}}</strong><p>{{DETAIL}}</p></li>
      <li><strong>{{WHAT_COMES_AFTER}}</strong><p>{{DETAIL}}</p></li>
    </ol>
  </section>

  <section>
    <h2 class="eyebrow">מה שואלים לפני השיחה</h2>
    <!-- three accordion rows from 05-accessibility.md -->
  </section>

  <a class="btn btn--primary" href="https://wa.me/{{WHATSAPP_NUMBER}}" target="_blank" rel="noreferrer"
     data-event="whatsapp_click" data-location="thank_you_cta">לא רוצים לחכות? וואטסאפ ←</a>
  <a href="/">חזרה לדף הבית</a>
</main>
```
