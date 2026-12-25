# madebyraz.co.il

Personal studio site for Raz Avramov. Two lines of business: building websites,
and AI creative (video, product photography, campaign visuals). Primary market
is Israel, so Hebrew is the product and `/en` is a mirror.

Vite + React SPA, Supabase as the CMS, deployed on Vercel behind Cloudflare.
The site is prerendered to static HTML at build time, which is what crawlers
read; the browser then hydrates and fetches live rows from Supabase.

## What this repository already knows how to do

Two of the skills under `.claude/skills` were written here, for this business,
and they are the part of this project that would be hardest to rebuild. They are
named here, at the top, because a session that does not list them still reads
this file · finding them should never depend on the client behaving a certain
way.

- **`.claude/skills/raz-guide-writer/SKILL.md`** · writes and publishes a guide
  end to end, in Raz's voice, with the SEO and publishing conventions the
  existing articles follow. Its `reference/` holds the voice rulebook, the topic
  backlog and the SERP research behind the backlog's order.
- **`.claude/skills/ship-safe/SKILL.md`** · the abuse and cost audit that runs
  before anything of Raz's is reachable from the internet, and again whenever a
  public endpoint or form is added. Three passes: what the public can call, what
  the public can already read, and what a legitimate account can do that it
  should not.

Everything else in that directory is a general design skill installed from
somewhere else. These two are ours.

**A session clones this repository when it starts and never updates itself.** A
session opened before a change does not have that change and cannot be talked
into having it; it needs `git pull`, or a fresh session, which clones `main` as
it stands. Two things follow, and both are rules rather than observations:
anything worth keeping is pushed to `main` in the same sitting rather than left
on a branch, and anything learned is written into this file or into a skill
rather than left in the conversation that produced it. A chat is not a place
work is stored.

## How Raz wants to work

**He does not want to operate this.** Stated plainly on 2026-09-03: he does not
want to touch the machinery at all. Treat every manual step as a defect in the
design, not as a task to hand him. Before writing "here is what you need to do",
spend the effort finding a way it needs nobody. If a step genuinely cannot be
removed — because it needs a credential or an account only he controls — say so
in one line, explain why it is irreducible, and keep it to a single action.

**No notifications that wake him.** Nothing scheduled between roughly 22:00 and
08:00 Israel time should push to his phone. A routine that fires at 04:00 is
fine; a routine that *notifies* at 04:00 is not.

**Do not hand him long checklists.** He has asked more than once, in frustration,
why every step needs his approval. Batch the work, do it, and report once.

## Standing content rules

- **No em dashes anywhere in site copy**, Hebrew or English. The replacement is
  the middle dot `·`. This applies to titles, body text, meta descriptions and
  FAQ answers alike.
- **Never rename or re-slug an existing page.** The service page names are the
  real names of the services, and the guide URLs are indexed.
- **Ask before generating any image** with Higgsfield or any paid tool.
- **Guide titles are search queries**, keyword first: `כמה עולה אתר שבנוי ב-AI`,
  not a clever headline that buries it. This is the single rule he cares most
  about; it is why the site publishes guides at all.
- **Guides run 760 to 1,140 Hebrew words** — a genuine 4 to 6 minute read.
  Measure, do not estimate.

## How publishing actually works

Guides live in the `guides` table with a `date_published`. A row dated in the
future is invisible: the `public_read_guides` RLS policy gates on
`date_published <= CURRENT_DATE`, and the app filters on it as well, so it stays
hidden even for Raz's own signed-in account.

**This is the publishing schedule, and it needs no robot.** Queue a batch of
articles with consecutive future dates and the site releases one a day by itself.
Raz asked for exactly this over a scheduled agent, and he was right: it has no
moving parts, nothing to authenticate, and he gets to review a piece before it
goes live.

**And since 2026-10-14 the queue fills itself.** Raz asked for an article ready
every day without him renewing anything, so a daily routine (one permanent session, see below;
no notifications) follows "The daily run" in
`.claude/skills/raz-guide-writer/SKILL.md`: it keeps the queue 14 days ahead,
writing one guide a day, alternating a guide that answers a search question with
an informative one (his rule, same day: "one day like this, one day like that"),
to exactly the length, structure and voice of the articles already live.

Scheduled sessions still cannot attach the Supabase connector (rejected at the
API level), so the routine never touches the database. It commits
`content/guides/<slug>.json`, Hebrew and English in one file, and pushes to
`main`. The production build runs `scripts/sync-guides.mjs` first, which inserts
the Hebrew half with the service key: insert only, never overwriting a row, so an
edit made in the admin wins; and only for guides still in the future, so a live
guide deleted in the admin stays deleted. The English half is read from the same
file into `guidesEn` by `src/lib/contentGuides.ts`. `src/lib/contentGuides.test.ts`
is the reviewer: word count, section and FAQ counts, no dashes, links only to
pages live by that date, the alternation · a guide that fails it fails `npm test`,
and the routine does not push on red. The 14-day buffer is also Raz's review
window: anything in it can be edited in the admin before its day.

**The routine wakes one permanent session; it does not start a fresh one.** A
routine created with `create_new_session_on_fire` starts a session with no
repository attached, and the git proxy refuses its push with a 403 ("not in this
session's authorized repository set"). `add_repo` is not available inside such a
session either, so it cannot fix itself. That cost the first real run, on
2026-10-16: a finished, green guide that never left the container. So the routine
fires into "Daily guide writer · madebyraz.co.il", a session created with
raz2222/raz-site as its source, and its prompt starts every day by resetting to
`origin/main`. If that session is ever archived, create a new one with the
repository as its source and point the routine at it; do not go back to a
fresh-session routine.

`kind` separates the two sections: `article` is the commercial blog at `/guides`,
`tutorial` is how-to content at `/tutorials` that Raz sends Instagram followers.
Tutorials are not SEO pages; see the table in `.claude/skills/raz-guide-writer/SKILL.md`
for which rules stop applying to them.

## Quotes and contracts

`/admin/quotes` builds a quote; the "שליחה" step has a button that turns it into a
contract at `/admin/contracts`, carrying the client, the line items, the total and
the payment terms across. The client reads and signs it at `/portal/contract/:id`,
logging in with the same magic link as the portal.

Three things about this are load-bearing:

- **A contract snapshots itself.** `contract_templates` holds the reusable clause
  text with `{{variables}}`; `contracts.sections` holds the rendered result, and
  `contracts.provider` the business details. Editing a template later never
  rewrites an agreement someone already signed.
- **Signing is a row, not a status change.** Inserting into `contract_signatures`
  fires a trigger that flips the contract to `signed`, and the client has no
  update rights on `contracts` at all. A signed contract is locked in the admin.
- **A draft is invisible.** RLS gates the client's read on
  `status in ('sent','viewed','signed')`, so copying the link before sending
  shows the client nothing. Sending, or "סימון כנשלח", is what opens it.

**The clause text is Raz's own contracts, not a draft written here.** It lives
only in the database · there is no copy in this repository · and it is edited in
the admin, under חוזים · תבניות, with no deploy.

It did start as a draft invented in this project, and on 2026-09-07 Raz sent the
two Word files he actually uses and said what was missing. Everything material
was: force majeure (reserve duty, war, an AI provider pulling a model),
abandonment after thirty days of silence, bounced cheques, chargeback after
delivery as fundamental breach, shoot days, the client's indemnity, mediation
before court, 2% monthly late interest, the advance being non-refundable because
AI credits are spent the moment work starts, and the defined term **מאפייני AI**
· that reasonable generative artefacts are not a defect and not grounds to
withhold payment. `ai_creative` and `website` are now his files clause for
clause; `retainer` had no sample, so it inherits the AI one and differs only
where a monthly cycle genuinely differs.

**Usage rights: the client gets everything, decided 2026-10-10.** Clause 7 of
`ai_creative` and `retainer` grants full use, paid media included, worldwide and
with no extra fee. This file once said his contract sells organic use only and
prices paid media separately; the database never said that, and asked directly,
Raz chose the open licence: once paid, the client does what they like with the
video. Do not reintroduce a rights package or an organic-only clause.

On 2026-10-10 the `website` template gained clauses 5 and 6, from an Instagram
contract Raz sent: responsible AI use, and feedback that must be the client's own
judgement rather than a pasted AI critique. The source said final deliverables are
never AI-generated; that is false for this studio, so clause 5 promises review and
responsibility instead. Everything after them moved two numbers on, so a later
"see clause N" in that template must count from the new numbering.

The same day the feedback clause went into `ai_creative` and `retainer` too, as
clause 4 right after the revision rounds it prices against. The responsible-AI
clause did not: clause 2 there already says the work is made with AI. Everything
from 4 on moved one number, and the retainer's notice reference now reads
clause 10.

The clauses were adapted in one respect only: a Word file points at a
נספח א' holding the scope and the price, and these documents render both
themselves, so the clauses point at "מסמך זה" instead. Still not vetted by a
lawyer · but these are the words Raz chose, not words invented for him.

Signing immediately shows the client what to pay and where: the first instalment
from the contract's own payment schedule, then the bank details, the Bit number
and link, and PayBox. Those live in `payment_details`, edited at
**`/admin/business`**, and are the one thing here that is deliberately **not**
snapshotted onto the contract.

That screen exists because the fields used to sit at the bottom of the price
book's settings tab, and on 2026-09-07 Raz said there was no way in the admin to
enter his bank account or his Bit link. There was; nothing about a screen called
מחירון says so. It now owns his business identity and his payment details
together · the two answers a signed contract needs · and the price book keeps
prices. The dashboard leads with an amber card whenever no payment method is
filled in, because the failure is invisible from the admin: it only shows on the
client's screen, at the moment they are most willing to pay.
`hasAnyPaymentMethod` in `src/lib/contracts.ts` is the single decision behind
both that card and the client's panel, so they cannot disagree. If the bank account changes, a client opening a year-old
contract has to see the new one, not wire money to a closed account. Its RLS
gates the read on the reader holding a document of their own, because portal
signup is open to any email.

**A document, not a contract** · and that word was the bug. The policy asked for
a contract, and the flow stopped making contracts when the quote took over the
whole agreement, so every client who signed a quote reached the end and was
shown no bank account, no Bit and no PayBox. The screen was missing too:
`QuoteView` never fetched the row. Both are fixed, and a quote in `sent`,
`viewed` or `signed` now counts the same as a contract.

### Closing on the call

An ending that closed on a package offers **שליחת חוזה לחתימה**, which builds the
agreement, numbers it, renders its clauses and emails it, without leaving the
call screen. Raz asked for this after counting the screens between a lead saying
yes and a contract reaching them: builder, retype, save, find the send tab, send.
There is a quote equivalent next to it, and an "open for editing" route for the
deal that needs a change first.

**A quote carries its agreement.** Raz signed himself up to a test quote and
asked where the contract was: the page was the price, and under it a checkbox
agreeing to the site's `/terms`, which are not an agreement about this job. So
`quotes` now has `template_id`, `sections` and `provider`, mirroring `contracts`
column for column, and the client reads the whole thing on the page they sign.

The clause text is not a second copy · it renders from the same
`contract_templates` rows, so wording is edited once, under חוזים · תבניות.
Which template is chosen comes from `templateSlugForItems`, the same inference
the contract editor uses, so an AI video quote cannot go out on the website
agreement.

`src/lib/quoteAgreement.ts` holds the one rule that differs from a contract's.
A contract renders its clauses from a button; a quote is written and sent on one
screen, so it re-renders on every change **while the status is `draft` or
`ready`**, and freezes the moment it is `sent` · which is also the moment RLS
lets the client read it. Same snapshot guarantee, no button. It is tested.

That second half was a claim, not a fact, until the audit of 2026-09-08.
`client_read_own_quote` matched on the email and nothing else, so a client could
read their own draft · an unfinished price and a half rendered agreement, from a
link copied before sending. It gates on `sent`, `viewed`, `signed` now, the way
the contract policy always did. Proved by reading as the client: a draft returns
nothing, a sent one returns the row.

**One document, not two.** Asked directly on 2026-09-07, Raz chose it: the quote
carries the whole agreement, the client signs that, and there is no second
contract saying the same thing. So the signed-quote trigger no longer creates
one, the quote builder's send step no longer offers one, the call closes on the
quote alone, and the quotes list and the notifications point at the quote.

`/admin/contracts` stays for the agreements that already exist · some are signed,
and the client portal links to them · but nothing in the flow makes a new one.
Anything that reintroduces a second document for the same deal is the split he
rejected twice.

`src/lib/packageContract.ts` is the one definition of what a package becomes ·
the contract, the quote, and the clause rendering · so the editor and the call
cannot drift. `src/lib/sendDocument.ts` is the one definition of sending one,
which matters because marking a document `sent` is not cosmetic: RLS gates the
client's read on it, so a document left as a draft is invisible to the person who
just got the link.

The quote builder leads with the three offers under `short_ads_2026` and folds
the other 131 price-book items behind one disclosure. Typing in the search opens
it, because searching and opening the drawer are the same intent.

A signed quote works the way a signed contract does: inserting into
`quote_signatures` fires a trigger that flips the status and writes the
`admin_notifications` row Raz reads. The client used to run that UPDATE itself
and it silently did nothing · there is no client UPDATE policy on `quotes`, only
SELECT · so quotes never actually reached `signed`. The signature is drawn now,
with the same pad the contract uses.

**A document link opens only for the address it was sent to, and the page now
says so.** On 2026-11-08 a lead (aviran.navaro@) signed in from his quote link
with his other Gmail (aviran94@), RLS correctly returned nothing, and the page
said "ההצעה לא נמצאה" with no reason. He told Raz the page was blank after
login, after Raz had already written him off over price. `login_code_requests`
and `auth.users` are where to look first when a client says they cannot see a
document. The login form on `/portal/quote/:id` and `/portal/contract/:id` now
asks for the address the document was sent to, and a signed-in miss shows
`DocumentNotFound`: the address they are signed in as and a one-tap switch,
never the address it was sent to, since anyone holding the link would learn it.

### The pilot's seven days

The pilot is sold on an offset: 1,800 for one video, and converting to the
monthly package within seven days takes the whole amount off the price. That
promise used to live only in the spoken script and the contract's scope text,
with nothing counting the days.

Two columns carry it now. `contracts.package_key` records which package built a
contract, so a pilot is identifiable without sniffing its title or its total,
both of which are editable free text. `contracts.pilot_delivered_at` starts the
clock, and it starts at **delivery, not at signing**: the client signs before the
video exists, so a window measured from the signature could run out before they
had anything to judge. Stamping that date is one tap in the contract, and it is
the only write a signed contract still accepts.

`src/lib/pilotWindow.ts` holds the arithmetic, in whole calendar days rather than
timestamp subtraction, because two local midnights are not always 24 hours apart
and a DST boundary would otherwise eat a day. The window shows on the dashboard
sorted by what runs out first, and on the client's own signed contract while it
is open. An expired one disappears from both: there is nothing left to do about
it, and a client returning to an old contract should not be told what they
missed.

`PILOT_TOPUP` is `monthly.price - pilot.price`, not a third number written down.
The 4,200 Raz says on the phone, the one on the offer card and the one the
follow-up contract charges are that subtraction.

### A lead from the site

A contact form sent an email and left nothing in the admin: `admin_notifications`
fired for signatures only, so the thing at the very top of the funnel was the one
thing with no trace. Every row in `leads` still reads `status = 'new'`, which is
what a list nobody is pointed at looks like. `notify_new_lead` writes the
notification now, and `admin_notifications.lead_id` lets it open the person.

The badge is the quiet counterpart to the confetti. It sits on לוח בקרה in the
nav · desktop and phone · so a lead landing while Raz is on another screen is
visible from wherever he is, and it breathes rather than bounces
(`.admin-badge-ring`, off under `prefers-reduced-motion`). `useUnreadNotifications`
subscribes to the table rather than polling, so it lights up without a refresh.

### The thank-you page is the second conversion

Built 2026-10-10 from a reel Raz sent (Chris Murphy, "the most wasted page in a
funnel"): ad, form, and then a page that says "thanks" and nothing else, at the
moment the lead's attention is highest. `/thank-you` now runs three of the reel's four
parts in order · next steps with the promise **"עד סוף יום העסקים הבא"** (Raz
chose that wording), a time picker, the questions people ask before a call · and ends on one
button. The reel's fourth part, a customer story, is skipped for now.
`/en/thank-you` mirrors all of it except the FAQ.

**Booking reads Raz's real calendar.** Asked for on 2026-10-10. The slots are a
fixed grid in `api/_lib/booking-slots.ts` (Sunday to Thursday, 10/12/14/16
Israel time, five working days ahead, twelve hours' notice), minus every
meeting already on a lead or a sales call, minus every busy stretch in his
Google Calendar, with fifteen minutes either side. The calendar is read through
its **secret iCal address**, not OAuth: one string he pastes once in
`/admin/business` under יומן, which never expires and needs no Google Cloud
project. It is checked by reading it before it is stored, kept in `app_secrets`
as `calendar_ics_url`, and parsed by `api/_lib/calendar-busy.ts` with ical.js ·
recurring events expanded with their moved and cancelled occurrences, events
marked "free" ignored (which is Google's default for all-day ones). A calendar
that cannot be read is skipped rather than taking the picker down.

A booked call goes the other way too: the server emails a `METHOD:REQUEST`
invitation to the calendar's own address (read out of the secret URL), sent
from and organized by `bookings@madebyraz.co.il`. Never from hello@: the first
live test went hello@ to hello@, Gmail filed it under Sent, and the calendar
never saw it.
bookings@ is a sending address only, with no mailbox in Workspace, so the
invitation goes out already accepted (`PARTSTAT=ACCEPTED;RSVP=FALSE`,
`preAccepted`): every "Yes" Raz tapped used to go to bookings@ and come back as
"Address not found" (2026-11-02 and 11-03). The client invitation from
`MeetingBooking` still asks for an answer. The
`.ics` builder that does it is the same one the admin uses: `calendarEvent.ts`
moved to `api/_lib/calendar-event.ts` so a function can import it, and the old
path re-exports it. Booking also writes `meeting_at` onto the lead and an
`admin_notifications` row of kind `meeting_booked`, which the existing trigger
pushes to his phone, quiet hours included.

How the page knows which lead it is: `useContactForm` generates the row's id in
the browser and inserts with it, because the anon role may insert into `leads`
but never read one back. That id goes to the page in router state and
`sessionStorage`, and is the only key `?action=book` accepts. The endpoint
books once per lead (the PATCH filters on `meeting_at=is.null`), only within
48 hours of the lead, only a slot it would itself offer, and is rate limited
per IP. The only mail it sends goes to Raz's own calendar, so it is not a relay. The
logic is `api/_lib/booking.ts`, reached through `api/notify-lead.ts?action=`
(`slots`, `book`, and the owner-only `calendar`), so the function count is
still eleven.

The questions are the `thank_you_page` block in `/admin/pages`. The reel's
fourth part, a short customer story, is **left out on Raz's instruction
(2026-10-10): there is no client story yet.** Do not fill it with a made-up one;
when a real one exists, it goes between the questions and the final button.
The footer's contact form is hidden on the thank-you page,
because a second form under the first reads as "it did not go through".

### The answer said back, behind the form

Asked for on 2026-10-21 from income-calculator.consulting.com: every pick in
the popup (`ContactModal`) and the footer form (`FooterContactForm`, on trial ·
Raz said it may come off there) shows the chosen option huge behind the form,
outlined, growing as it fades, while the form dims for a moment.
`src/components/ChoiceEcho.tsx` is the whole of it. Three decisions in it:
it is centred on the tapped option, not the form, because the popup's later
steps are taller than a phone and a centred word played off-screen; its size
is in `cqi` of the form's own box, because the footer's form is a narrow
column; and it never clamps with an ellipsis, because the display font has no
"…" and drew empty boxes. Nothing advances on its own, unlike the reference:
these forms take several picks and a Continue. Off under reduced motion. To
take it off the footer: drop the three `echo(...)` calls and the `layer`
wrapper there.

### A meeting, and a lead from outside the site

A meeting agreed with someone lives on the lead (`meeting_at`, `meeting_minutes`,
`meeting_note`, `meeting_invited_at`) rather than on a call session, because a
meeting agreed in an email thread has no call to hang on. `MeetingBooking` sends
the client a real invitation · a `text/calendar` part with `METHOD:REQUEST`, an
organizer and an attendee, which is what makes a mail client show accept and
decline · and hands Raz a Google Calendar link for his own copy. Still no OAuth,
for the reason `calendarEvent.ts` already gives.

`meeting_invited_at` is separate from `meeting_at` on purpose: pencilling a
meeting in and telling the client are different moments, and the screen says
which has happened.

Writing that invitation found a bug in `fold`, which had been counting
**characters** where RFC 5545 counts **octets**. Every Hebrew line in every
`.ics` this project ever produced was about twice the allowed length, because a
Hebrew letter is two bytes in UTF-8. It folds on bytes now, without splitting a
code point, and a test asserts the octet length of every line.

**`/api/inbound-lead` is how the cold-lead work reaches the admin.** Raz built
that system inside ChatGPT, and a conversation has no API · but a custom GPT has
Actions, so it can call this. It matches on email and updates rather than
duplicates, drops keys it was not given so a meeting report cannot blank a phone
number, and stamps `source = 'gpt'`. Its key lives in `app_secrets` like the
push keys, so setting it up needed nothing from him.

`notify_new_lead` reads that `source`, because the notification is the whole of
what Raz sees before he opens anything and it was calling a cold lead a פנייה
מהאתר. It says **ליד קר חדש** for a `gpt` lead and **פנייה חדשה מהאתר** for the
contact form; the push title is just **ליד חדש**, so the title cannot contradict
the line under it.

### Reaching a lead from the list

Every row in `/admin/clients` with a phone number has a dial button (`tel:`)
and a WhatsApp button (`wa.me`, through `internationalPhone`). Both open
Raz's own phone and his own WhatsApp; nothing is sent from the server and
there is no WhatsApp API in this. He asked on 2026-10-10 to call and message
leads without opening each one first. The teleprompter is the third button,
a headset, because the phone icon used to open it and a phone icon that
does not dial is a lie. On a phone the archive and bin buttons hide, since
the swipe does the same and the row needs the width.

**Reading and sending WhatsApp is not built here, and what it waits on.**
What Raz actually wants (2026-10-10) is to ask Claude in a conversation to
read his WhatsApp or send a message, not a screen in the admin. His number is
on the WhatsApp Business app, so the legitimate path exists: Meta's Cloud API
in coexistence mode, which keeps the app working on his phone. It reaches
Claude through a connector (Bird and LetsBot are in the directory) rather
than through this site, and it needs his own Meta login. Never a script
driving WhatsApp Web: that is what gets a number banned. A first message to
someone who has not written in the last 24 hours must be a Meta-approved
template, which is paid per message.

He chose to start free: Claude driving WhatsApp Desktop on his own computer
through computer use in the Claude desktop app. It works only while that
computer is on, and a cloud session reaches it only once the computer is
linked. The paid connector (Bird, pay per message) is the step up if this
becomes daily work.

**"Roni" is Raz's assistant in the tabby app on his Mac** (there is also an
ElevenLabs voice agent called `Roni - sales call test`, a different thing).
Roni reads WhatsApp by looking at WhatsApp Desktop on the Mac, so it needs
macOS Screen Recording and Accessibility permissions for "Tabby Start";
without them it answers that it cannot take a screenshot. That is a setting
on his machine, not something this repository can change.

### Putting a lead or a call away

Swiping a row sideways reveals ארכיון and פח; the swipe reveals, a second tap
acts. Raz asked for exactly that split, and it is the whole point: a list you
scroll with your thumb must not be able to delete a lead because a finger moved
sideways. `SwipeRow` also decides swipe against scroll on the first twelve
pixels and gives ties to vertical, because scrolling a list is far commoner than
putting a row away.

Neither action removes anything. `leads` and `call_sessions` carry `archived_at`
and `deleted_at`, the lists read "everything not put away", and the archive
hands a row back. A lead is the top of the funnel and the one record whose
accidental loss cannot be undone from anywhere else, so nothing here issues a
DELETE. Only a raw lead is swipeable · a client with a quote or a signed
contract is referenced by those, and hiding one would hide the deal with it.

**Twelve Serverless Functions, and that is the ceiling.** Vercel's Hobby plan
refuses a deployment with more, and it refuses it *after* the build succeeds ·
`exceeded_serverless_functions_per_deployment`, at the deploy step, with the
previous build left serving production. Three deploys failed that way before
anyone looked at the deployment record rather than the build log. `api/push.ts`
is one file for that reason, telling its three callers apart by method and an
`action` query rather than by three files. The next endpoint has to earn its
slot or share one.

**A `.test.ts` under `api/` is a Serverless Function.** Vercel's zero-config
builder deploys every source file there whose path has no `_`-prefixed segment,
and it does not know what a test is: `api/push.test.ts` was live at
`/api/push.test` and was the thirteenth function. Tests for these endpoints live
in `api/_tests/` now, which is excluded, still type-checked and still run.
`api/_tests/functionCount.test.ts` counts what would deploy and fails past
twelve · the count is asserted where someone will see it, rather than in a
deployment nobody reads.

**The badge's loud counterpart is a push notification.** `/admin/business` has
a switch; turning it on subscribes that phone and stores the subscription in
`push_subscriptions`. Everything worth pushing already writes a row to
`admin_notifications`, so a trigger on that one table sends them all · the next
kind of notification is pushed without anyone remembering to wire it up.

Two decisions in it are Raz's rules rather than plumbing. **Nothing buzzes
between 22:00 and 08:00 Israel time**: `isQuietHours` reads `Asia/Jerusalem`
rather than adding three hours, because a fixed offset is wrong for half the
year, and the row is still written and still counted · the phone is silent, the
lead is not lost. And **the setup needed nothing from him**: the VAPID keypair
lives in `app_secrets` rather than a Vercel environment variable, because the
functions already hold the service-role key and a dashboard visit is a step. The
same table holds the secret the trigger sends, so the endpoint cannot be used by
anyone else to make his phone buzz.

`public/sw.js` has **no `fetch` handler and must never get one.** A service
worker that answers fetches is a cache outliving every deploy, which is exactly
the stale-HTML failure below. One that only listens for push cannot serve
anything stale, because it never serves anything.

**And the number on the app icon.** `navigator.setAppBadge` draws the count on
the home-screen icon the way WhatsApp does, which is the one channel Raz sees
without opening anything. Two halves: `public/sw.js` sets it when a push
arrives with the app closed · the endpoint counts the unread rows and sends the
total, because a service worker cannot query the database · and
`useUnreadNotifications` sets it again on open, which corrects the icon and
clears it once he has read everything. That second half also covers the case
the first cannot: nothing is pushed between 22:00 and 08:00, so a lead landing
at 03:00 badges the icon in the morning rather than never.

`src/lib/appBadge.ts` never throws, for the reason the next paragraph gives.
iOS grants the Badging API only to an installed app that already has
notification permission, and a browser can list `setAppBadge` and still reject
the call.

**That subscription took the whole admin down once, and the lesson is general.**
Realtime opens a WebSocket, and Safari throws `SecurityError: The operation is
insecure` outright · Lockdown Mode, blocked site data, some content blockers ·
synchronously, inside the effect. The exception escaped, React unmounted the
tree, and the admin was a black screen on Raz's phone with nothing on it to
report. Every subscription goes through `subscribeToTable` in
`src/lib/realtime.ts` now, which cannot throw. A live badge is never worth an
app, and "best effort" has to be true in the code and not only in a comment.

The black screen was also unreadable, which cost far more than the bug. Two
things fixed that and both should stay: `BootErrorBoundary` around the whole
tree, which prints the message and the stack instead of unmounting to nothing;
and a script in `index.html` that, if the app has not mounted after eight
seconds, writes what failed into the page. That script also reloads once when a
`/assets/` file 404s, which is what a deploy does to a tab holding the previous
`index.html`. It is allowed by a CSP hash, and `src/lib/cspHashes.test.ts` fails
if `index.html` and `vercel.json` ever drift apart · a blocked inline script
fails silently in a console nobody has open.

`useAuth` belongs to the same story. It awaited `getSession()` with a bare
`.then()`, and `AdminGate` rendered `null` while loading, so a `getSession()`
that rejected or hung left the admin blank forever. It hangs more easily than it
sounds: supabase-js takes a Web Lock around session reads, and a lock held by a
context that went away is never released · which is exactly a home-screen app
being opened, backgrounded and reopened. It catches, it has a six second
deadline, and the gates render טוען… rather than nothing.

### Confetti when someone signs

Opening the admin throws confetti and a card naming the client when a contract
has been signed since this browser last looked. Raz asked for it, and it is the
one purely celebratory thing in here.

The watermark is per browser in `localStorage`, not a column: he wanted it on
arriving, so a laptop unopened for a week should still say so even if his phone
already did. A session flag stops it firing again on every navigation, since
every admin screen mounts its own `AdminGate`. `src/lib/celebration.ts` holds
the decision and is tested; a browser with no memory looks back 30 days, so a
cleared cache never celebrates a year-old deal.

It watches **both** signature tables. A quote carries the whole agreement now,
so the document a client actually signs is usually the quote · and watching only
`contract_signatures` meant it had never once fired: on 2026-09-07 that table
held zero rows and `quote_signatures` held two. Whichever signature is newer
wins, because a quote and its contract are signed minutes apart and two cards
for one deal is worse than one.

`Confetti.tsx` is written rather than installed. It is eighty lines, it only
runs inside `/admin`, and the homepage is already main-thread bound. It honours
`prefers-reduced-motion` by not running, and clears its own canvas when it ends.

### Signing in from the phone

Raz keeps the admin on his home screen, and it asked him to sign in every single
time. A magic link is why: tapping it in Mail opens Safari, and on iOS a
home-screen app has its own storage container, so the session was created in
Safari where the app cannot read it.

Both logins are one component now, `src/components/EmailCodeForm.tsx`, and both
take a **six-digit code typed into the app** · which writes the session into
whatever window is already open. The link is still in the same email and still
works, which is the nicer path on a desktop. `index.html` carries the manifest
and the `apple-mobile-web-app-*` tags, so the icon opens standalone rather than
as a Safari bookmark.

**The code does not come from Supabase's mailer, and that was forced.**
`signInWithOtp` only prints the code if the Magic Link template contains
`{{ .Token }}`, and Supabase refuses to let that template be edited at all until
a custom SMTP server is configured · two dashboard screens, on a project whose
every other email already goes out through Resend. So `/api/send-login-code`
calls the admin `generate_link` endpoint, which returns the OTP and sends
nothing, and writes the email itself. Three things fall out of that: the mail is
in Hebrew and looks like the rest of the site's mail, it comes from
`hello@madebyraz.co.il` rather than Supabase's shared sender, and it is not
subject to the built-in SMTP's cap of a couple of emails an hour · which is what
"יותר מדי בקשות" on the login screen actually was.

What that cap was also doing was standing between a public endpoint and an open
mail relay. `login_code_requests` is the counter now: five per address per
quarter hour, twenty per IP per hour, RLS on with no policies so only the
service key can see it. It counts the attempt before the send, not after, or a
request that fails every time would never be throttled at all.

The one address it will create an account for is a portal client's · the portal
is open to any email by design. An unknown address on `/admin` gets 403 and no
mail.

**The code is eight digits on this project, not six.** OTP length is a Supabase
setting and every example in the docs shows six, so the form shipped with
`maxLength={6}` and silently cut the real code down to something that could
never verify · the screen said "wrong code" about a code that was right. The
endpoint returns the code's **length** (never the code) and the form sizes
itself from that, so changing the setting in Supabase needs no deploy.
`sanitizeCodeLength` clamps it to the 6-to-10 Supabase allows and is tested.

## Posting to Facebook and Instagram

`/admin/social` is one screen because it is one job, and two platforms that
answer very differently.

**Facebook groups have no API, and that is the whole design.** `publish_to_groups`
was withdrawn; there is no supported way for a program to post or comment in a
group Raz does not own. Everything sold as "Facebook group automation" is a
script driving a logged-in browser, which is precisely what accounts are
disabled for · so this screen drafts and paces, and a person presses post.
Raz pastes a group post in, the agent scores it and writes the reply, and one
button copies the reply and opens the post. He asked for something that would
not get him blocked; refusing to send is what that means.

What a machine can do honestly is the pacing, and `src/lib/socialSafety.ts`
owns it, tested. Six rules, first block wins: quiet hours, a daily cap, a gap
between comments, a per-group cooldown, a near-duplicate check on the text, and
a value ratio · so many helpful answers owed per reply that carries a link.
Each is a specific way accounts get flagged, and the near-duplicate one is the
loudest: the same paragraph in eight groups is the signal, not the volume.

Two details are load-bearing. **The rules read `social_actions`, the ledger of
what actually went out, never the queue** · a screen re-opened must not spend a
budget twice, and a comment Raz sent is only known because he marked it sent.
And **a new account ramps**: `warmup_started_on` starts the cap at one a day and
adds one every three days, because an account that begins at five a day is a new
spammer.

**Instagram is the opposite: a real publishing API, so nothing is asked of him.**
A project he finishes is queued by the daily sweep, the queue releases one a day
by dating rows forward · the same arrangement as the guides, for the same reason
· and the daily sweep in `api/cron/daily.ts` publishes what is due. Video is transcoded
between the container and the publish call, which takes longer than a function
lives, so a run that ends mid-transcode stores the container id and the next run
finishes it rather than uploading the film again.

`ig_auto_publish` decides whether a newly queued project enters as `ready` or as
`draft`. **A post with no caption never goes out on its own** whatever that
switch says: an empty caption under a client's film is worse than a day's delay.

The agent is `api/_lib/social-agent.ts` and needs `ANTHROPIC_API_KEY`. Without
it the screen still works · `src/lib/socialCopy.ts` scores posts and writes
captions deterministically, and `/api/social?action=draft` answers `configured: false`
rather than an error, because a screen whose only content is "the model did not
answer" is worse than a plain draft.

**The Instagram token is the one irreducible manual step**, and it is one
action: Meta issues it against Raz's own account and nobody else can. He pastes
the account id and the token into the Instagram tab, `/api/social?action=connection`
verifies them against Graph before storing them in `app_secrets` · RLS on, no
policies, so the browser can never read back what it wrote. A token that has
expired reports itself on that same tab, because the failure is otherwise
invisible: the queue looks healthy and every publish fails.

`content_queue` is gone. It was an empty planning list with no send path, and
leaving it would have given the same job two homes; `/admin/tools` keeps the
image generator and points at this screen.

**This feature cost four function slots and the plan allows twelve**, so three
things merged to make room, and none of them is arbitrary. `api/social.ts`
answers all three of the screen's calls behind `?action=`, the shape
`api/push.ts` already uses. `api/cron/daily.ts` is the one morning sweep:
chasing unanswered quotes and publishing what Instagram is due, each wrapped so
a Resend outage cannot stop a video going out and an expired Meta token cannot
stop a client being reminded. And `api/send-document-email.ts` is the letter
that carries a quote or a contract · two endpoints that were the same hundred
lines twice, differing only in the sentence in the middle, which is what
`src/lib/sendDocument.ts` already said on the browser's side.

The screen is built out of the admin's own parts rather than styled next to
them, and three of those parts are new because this screen needed a second copy
of something already written twice: `AdminTabs` (the tab bar the dashboard had
written out inline), `NoticeCard` (the amber card `/admin/business` uses for
missing payment details, which is also the right shape for a spent budget or an
expired token), and `SelectField` / `NumberField` / `ToggleField` in
`FieldEditors`. `ToggleField` is `PushToggle`'s card · a label, the sentence
saying what it does, and a pill · because a bare checkbox appears nowhere else
in `/admin`, and a setting that changes how the studio behaves deserves the
sentence more than it deserves the checkbox.

## What stands between these endpoints and the internet

Audited 2026-09-09, after Raz asked whether the five things a video had listed ·
rate limiting, quotas, throttling, CAPTCHA, cost controls · were actually done
here. Three were partly done and one was not done at all, and the audit found a
hole nobody had thought to look for.

**`/api/generate-image` was open.** No authentication of any kind, calling
gpt-image-1 at 1536x1024, from a public URL. Its only caller is `/admin/tools`,
which is behind a login · and that says nothing whatever about the endpoint,
which answered anyone who posted to it. The first anyone would have known is the
invoice. It verifies the owner now, and so does every endpoint here that spends
money or sends mail on the way out.

Two more were open for the same reason, and both matter more than they look:
**`/api/send-meeting-invite`** took a recipient and a body from the request and
sent them from `hello@madebyraz.co.il`, which is the domain's sending reputation
rather than its money; and **`/api/push`** let any device subscribe to the
notifications, which carry a client's name, a signature and an amount. Whoever
can subscribe can read them.

The token they check is the one `src/lib/accessToken.ts` fetches, which exists
because the same four lines were being copied into a fifth screen. `verifyAdmin`
is the one answer on the server's side; this is the one answer on the browser's.

**The contact form is the entry point that cannot ask anyone to log in**, and it
is protected in three places because no single one of them can hold:

- `throttle_lead_insert`, a trigger on `leads`. The form writes straight to the
  table with the anon key, and that key ships inside the bundle · so nothing in
  the browser is in the path of someone determined. Three per address per day,
  thirty an hour in total, and **only for the anonymous role**: the service key
  and Raz's own inserts pass untouched, so a batch of cold leads from the GPT
  cannot be refused by a cap meant for the public form.
- A rate limit on `/api/notify-lead`, five an hour per address, so his inbox
  cannot be flooded even when the writes themselves are legitimate. It counts
  through `api/_lib/rate-limit.ts`, which is `login_code_requests` generalised ·
  the endpoint is named in the row rather than in the table, so the next public
  endpoint needs no second table.
- A honeypot, `src/components/HoneypotField.tsx`, in all three forms. It is
  clipped rather than hidden or parked at -9999px: a plainly hidden field is the
  one thing the better scrapers skip, and the site is RTL, where a far negative
  offset is on the side the page can actually scroll to. A caught bot is
  answered with a success, never an error · an error is a hint.

No CAPTCHA, deliberately. It is a tax on every real visitor, and it is worth
paying only once real spam has actually arrived rather than in anticipation of
it. The three above are what make it unnecessary so far.

The audit also found that **`project_type` is `NOT NULL`** while the form sent
`null` whenever nothing was picked. The two multi-step forms happen to gate on
it, so only `/contact` could produce it · where it failed at the database and
showed the visitor "משהו השתבש": a lead lost to a field nobody had said was
required. It is validated in `useContactForm` now.

`.claude/skills/ship-safe/SKILL.md` is this audit as a standing rule, at Raz's
request: run it on anything of his that goes on the internet, before it goes,
and again whenever a public endpoint or form is added. Copy that folder into a
new project to take the rule with it.

### The second pass, over everything else

The same day, wider: every RLS policy, every function the REST API exposes, the
storage buckets, the headers, the public backup, and the dependencies. Three
things changed.

**The sign-in link trusted the `Host` header.** `originFor` built the link's
origin from `req.headers.host` under a comment saying that was not something the
caller could set · it is precisely what the caller sets. A request carrying
someone else's host would have emailed the owner of that address a working
sign-in link pointing at a stranger's site. Vercel only routes hosts it knows
and Supabase only honours redirects on its own allowlist, so it was not
reachable in practice, and neither of those is a property of this file.
`isAllowedHost` is now the whole decision, and a Vercel preview has to start
with the project's name · `*.vercel.app` on its own is anyone's deployment.

**`course_orders` had an anonymous INSERT policy and no writer anywhere in the
codebase.** An unlimited public write into a table nobody looks at is the worst
shape one can have: a flood would be found by accident, months later. It carries
the same trigger `leads` does, so the course flow can be built on it later
without rediscovering this.

**Every trigger function was reachable at `/rest/v1/rpc/<name>`,** because every
function in the `public` schema is. Postgres refuses to execute one outside a
trigger, so none was exploitable, but the names answered, and a name that
answers is a name someone probes.

**The first revoke did not take, and the check that would have caught it was
not run.** `revoke execute ... from anon, authenticated` looks right and does
nothing on its own: Postgres grants `EXECUTE` on every new function to `PUBLIC`,
and those two roles inherit it from there, so all twelve stayed callable while
the migration reported success. Re-reading the privilege afterwards is what
found it, a day later. It is `revoke all ... from public, anon, authenticated`
now, and `has_function_privilege('anon', ...)` returns false for all thirteen.

Firing a trigger does not consult `EXECUTE`, and that is asserted rather than
assumed: in one rolled-back transaction, Raz edits a guide as the owner
(`set_updated_at`), the fourth lead from one address is refused
(`throttle_lead_insert`), and a client signs a quote · which stamps the server's
own address over the one the browser sent, flips the quote to `signed` and
writes the notification, four trigger functions deep, all of them revoked.

`is_site_owner` and `has_course_access` are deliberately left alone: RLS policies
call them as the querying role, and revoking those would break every read they
gate.

What the pass confirmed rather than changed, so it does not get re-litigated:

- **The client portal's isolation holds.** Every policy on `contracts`, `quotes`,
  `client_projects` and the signature tables matches on the JWT's email, and
  `clients_guard_self_update` puts back every column but `display_name` · id,
  email, phone, company, `lead_id` and Raz's own notes included.
- **The public backup cannot publish the paid course.** `scripts/backup-content.mjs`
  reads with the **anon key**, so `course_lesson_content` comes back filtered by
  its own RLS: the free lesson's body and nothing else. The allowlist is the
  first defence and the anon read is the second, which is why a paid lesson
  written tomorrow does not quietly land in a public repository.
- **The CSP is real.** No `unsafe-inline` in `script-src` · two hashes and two
  named hosts · plus `frame-ancestors 'none'` and `X-Frame-Options: DENY`. No
  `dangerouslySetInnerHTML` anywhere in `src/`, no `eval`, and the lead's own
  text reaches the notification email through `escapeHtml`.
- **The service-role key is only ever server-side.** The client bundle carries
  `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and the Meta pixel id, and
  nothing else. `npm audit --omit=dev` is at zero.
- **The storage buckets are owner-write.** All four are publicly readable, which
  is correct for site media and the price list · but that makes `documents` the
  one to watch: anything put in it is world-readable to whoever has the URL, so
  a signed contract or an invoice does not belong there.

### The third pass, over the signing itself

The first two passes asked who can call what and who can read what. This one
asked what someone with a legitimate account can do that they should not, which
is where the remaining findings were.

**A signature recorded whatever address the signer sent.** The page fetched
`/api/client-ip` and posted the answer back as a column, so the IP on a signed
agreement was self-reported · and anyone posting straight to PostgREST could
have written any value at all into evidence about a document they are bound by.
`stamp_signature_ip` reads the address out of the request PostgREST actually
received and overwrites the column on both signature tables. Verified by signing
as a client while sending a false address and watching the real one land in the
row.

Two things fall out of it. The browser no longer sends `ip_address` at all, and
`/api/client-ip` is deleted · which also removes a failure nobody had noticed:
`QuoteView` awaited that fetch with no catch around it, so an unrelated endpoint
having a bad minute stopped a client signing. **It also gives a Serverless
Function slot back: eleven of twelve.**

**The quote's signing policy was weaker than the contract's.** Both require the
signer's email to match, but only the contract also required the document to be
open · `sent` or `viewed`. Since the quote is the document people actually sign
now, the weaker rule was on the one that matters. They match.

What this pass confirmed: a signature cannot be replaced or duplicated, because
`quote_id` and `contract_id` are each UNIQUE on their signature table · a second
signature on the same document is refused by the database rather than by the
screen. No open redirect anywhere in the app, no `postMessage` listener, and
every `searchParams` read in the admin is an id that RLS re-checks server-side.

## What the client sees

`/portal` is deliberately small: the work in flight and where it stands, the
contracts, the quotes, and one account setting. Nothing else.

**The status is the point.** `client_projects` is separate from `projects`,
which is the public portfolio and world-readable. A project carries a `stage`
from a fixed list of six and a `stage_note`, the sentence Raz types. The stage
draws the bar the client reads at a glance; the sentence is what actually
reassures them. `on_hold` sits outside the sequence and draws no bar at all,
because an empty bar reads as a stall rather than a pause. `src/lib/projectStage.ts`
holds the arithmetic and is tested. Raz moves the stage from the client's own
page in the admin, and the common case · this moved one step on · is one tap.

**There is no password.** Signing in is a one-time link to the client's address,
so the only account setting is how they want to be addressed. The email is not
editable and that is load-bearing: every contract, quote and project is matched
to the client by it, so changing it would hide their own documents from them.
A trigger on `clients` enforces this rather than the RLS policy, because RLS
chooses rows and not columns, and the owner and the client are the same Postgres
role · a column grant would have locked Raz out too.

## The sales call

`/admin/calls` is a teleprompter for a live call, and the record of it. The
script is a decision tree in `call_scripts.graph`: each node is one thing to say
plus the answers it can get, and every answer points at the next node or at a
named ending. Raz reads, taps what the lead said, and the next line is already
on screen.

- **A call starts from a person, not a blank form.** Every client card and every
  unconverted lead in `/admin/clients` has a שיחה button that carries the name,
  phone and company in. A client Raz types in by hand also becomes a lead, so
  the pipeline sees everyone.
- **A session freezes the script it ran against**, the same way a contract
  freezes its clauses. Editing the wording later never rewrites a past call.
- **Every answer is written through as it is given**, so a closed tab loses
  nothing, and the whole path sits on the lead afterwards.
- **A scoping call agreed on the phone goes in the calendar before he hangs up.**
  `call_sessions.meeting_at` is the booked moment (`follow_up_at` stays a date,
  because the dashboard's "due today" is a date comparison). `ScopingCallBooking`
  hands back a prefilled Google Calendar link and an `.ics` for everything else.
  Deliberately not an OAuth grant: that is a credential Raz would have to manage
  and re-grant, for one button. `src/lib/calendarEvent.ts` holds the formatting ·
  UTC basic stamps, CRLF, `.ics` escaping and 75-octet line folding · and is
  tested, because those are the details a calendar silently rejects a file over.
- **The endings carry the outcome.** An ending that closed on a package points
  the summary at `/admin/contracts/new?package=…`, which fills the agreement
  with the same numbers the lead just heard. Call, contract, signature, payment
  is one line.

`{{contact}}` and `{{business}}` come from the call setup; `{{pain}}`,
`{{consequence}}`, `{{goal}}` and `{{start_when}}` are derived in
`src/lib/callScript.ts` from what the lead answered, so the summary Raz reads
back is in the lead's own terms. `{{context}}` appears only in a tip, never in a
spoken line: a fallback in the opener would have had him claim he sent something
he never sent.

The script is owner-only under RLS and is deliberately absent from
`scripts/backup-content.mjs`, which reads with the public anon key and writes
into this public repository. The sales copy, the objection handling and the
coaching notes are not things to publish.

The two packages the call closes on (pilot 1,800, monthly 6,000) are defined once
in `CALL_PACKAGES` and mirrored in the price book, so the number said out loud
and the number on the contract cannot drift.

## מגדל נוף · the portfolio tower (tower-site/)

A fictional residential tower, built 2026-12-05 as a portfolio piece after Raz
sent two real-estate reels. It is its own site: `tower-site/` in this
repository, its own `package.json`, its own Vercel project (`tower-site`, live at https://noftower.com,
root directory `tower-site`, skipped when nothing under it changed). The main
site's `tsc`, vitest and oxlint all ignore that folder. The footer says
"פרויקט לדוגמה"; there is no real developer, address or phone behind it.

**The hero copies the reel Raz named as the example** (2026-12-08, michonmotion
DfC25-KtwRq: "pick a floor on the building and the camera flies you inside").
A rounded glass tower on a marina with yachts in golden light, a frosted
"בחרו את הקומה שלכם" pane over the sky on the right (`FloorPanel`, `.glass-light`):
the floor as a big number, what is on it, a slider 1 to 17, and the way in.
The picture is one Kling 4K still (`public/tower/marina.webp`, 12 credits for
two candidates), held with a slow breathing zoom. `TOWER` in `src/lib/tower.ts`
is its facade, measured off a grid: exactly 17 glazed storeys over the lobby,
so the band sits on real floors. **Rebuilt 2026-12-12** after Raz said the
entry jumped, landed on the wrong floor, the band did not sit on the building,
and the panel's font and design did not match the reel:
- The floor is drawn as an SVG path on the arch of its two slabs (`slabY`,
  `floorPath`, `floorAt` in `src/lib/tower.ts`, measured from the slab edges
  in five columns of the 5440px original), gold when something is free. Hover
  uses the same geometry, so what lights is what clicks.
- Entering is one move on the still (a 5440px crop, `tower-hi.webp`, keeps
  it sharp): push to the floor, then dive on through its glass while the
  living room fades up, itself still settling forward. `glass.mp4` was
  removed 2026-12-12: Raz saw it as a picture swapping mid-way. A true
  seamless entry needs a Kling clip whose last frame is the room still.
- A lit floor lights its whole row of windows as one band (Raz,
  2026-12-12/13): `glassPath` in `src/lib/tower.ts`, from under the slab
  fascia down to the slab below (the window runs on behind the railing),
  across the glazed core only, never pane by pane and never the slabs or
  the balcony ends. Floors are hit-tested by their own SVG paths. A
  perspective tilt on drag was tried and rejected as fake; a real
  turn needs a Kling orbit clip from the marina still.
- The panel copies the reel: blue-grey glass, a light cream title, the floor
  as a hairline (weight 100) gold number, a hairline slider with a gold
  thumb, a small cream button. **The font is Noto Sans Hebrew** (variable,
  local via fontsource), replacing Heebo across the site: the closest free
  match to the SF type in the reel, and it goes down to 100.
- Continuity: every room is now one light, the sunset of the 3-room living
  room that the glass clip also shows. Seven stills were relit with Kling
  `image_to_image` (2 credits each at 4K; image 1 the room, image 2 the 3-room
  living room as the light reference): 4, 5, ph, kitchen, kids, bath,
  view-low. 14 credits; about 39 left.
- Every room reaches every other in two clicks; where a door leads to the
  hall, the rooms beyond it are stacked on it.
**Rebuilt 2026-12-14: seven floors, Raz's own reference picture.** Everything
above about the marina tower and 17 floors is history. Raz sent a reference of
a seven-floor building with curved balconies and wanted that building.
- A Blender scene of it went live for a few hours and was rejected: "it looks
  like animation, not real, what we did with the pictures was much better".
  Converting the Blender render with Kling was rejected too: **never feed our
  own renders to Kling; send it his original reference.** "הבניין הנמוך" means
  this seven-floor building, not an older picture.
- The hero is that reference widened to 16:9 at 4K by Kling `image_to_image`
  (2 credits): `public/tower/still.webp`, with `hi.webp` as the sharp crop for
  the push in. The frame is slid down 8% (top strip mirrored into more sky, the
  same strip cut off the pavement) so the roof clears the header.
- `src/lib/towerGeo.json` holds the floor outlines, measured off a grid over
  the still: the left wing has seven floors, the right wing six, and the left
  balconies curve down toward the core. The measuring script was
  scratch (`geo.py`); a new picture needs them measured again.
- It opens on `intro.mp4`, a Kling drone shot (v4_0, 6s, 1080p, tail frame =
  the still, **90 credits**) that comes down through the palms and ends on the
  still. No orbit and no street video. Floor choice and the push and dive into
  the flat are as before.
- Data: `tower_reshape_to_7_floors` left floors 1 to 6 with units A to D and one
  penthouse on 7 (`PH16`, id kept because a test lead points at it), 25 units.
  `FLOORS = 7` in `src/lib/units.ts`; balcony views are low to 2, mid to 5.
- **Orbit (12-14):** `public/tower/orbit.mp4` (Kling drone arc, all keyframes) sits in the hero stage. A sideways drag scrubs it (`ORBIT_DRAG`), floors are hidden meanwhile, release eases back to frame 0. Never played, only scrubbed.
- **Flight clips per flat:** `CLIPS` in `TowerVideo.tsx`: `5r` → `enter360.mp4`, `6r` → `enter6r.mp4`. Kling flew into the right wing both times despite "left" in the prompt, so the left wing has no clip. `enter.mp4` was deleted.
- **Panorama seams (12-14):** each pano was shifted by half, re-edited in Kling (only partly fixed the join), then tone-matched and feathered across the join in `scratchpad seam.py` and shifted back. The balcony now shows the living room through the glass, with a drawn frame post on the join. Kids and living still show a faint line if you look for it.
- **Black rooms on phones (12-14, fixed):** the 6144 phone panorama is not a power of two, and WebGL1 draws such a texture black under `REPEAT`. `PanoTour` wraps with `CLAMP_TO_EDGE` now; never go back to `REPEAT`. Desktop (8192) hid it. Any pano change must be checked at phone size.
- **Intro on phones:** `intro-sm.mp4` (1280 wide, 1.9MB) under 800px, started by `play()` as well as autoplay, and skipped if it has not moved after 4s.
- **Raz's phone recording, 12-14 evening:** his iPhone was in Low Power Mode, which blocks autoplay and draws a play button on the frozen intro. A refused `play()` now skips the intro at once. The panel fades (and is `inert`) on entry instead of `hidden`, which had exposed the bare strip under the building.
- **Low Power Mode, second round (12-14):** the flight clip was also refused (its `play()` came 1.2s after the tap), leaving a frozen frame with a play button for 8s. The clip is now started inside the tap itself and held; if the real start is still refused the still's push takes over. The intro has no `autoPlay` attribute (only `play()`), skips after 1.5s, and `index.css` hides iOS's start-playback button on every video.
- **Room to room (12-14 night):** Raz saw a fade between rooms. `PanoTour`'s shader now has a camera per picture (`va`, `vb`): the room being left keeps zooming through its door while the new one arrives from fov 112 to 72, with a 0.5s cross-fade in the middle. `ApartmentTour` preloads every other room's panorama once the first has loaded (`panoUrl`). Still an in-viewer move; a true walk is a Kling clip per doorway (90 credits each).
- **Balcony join, second repair:** `seam_b.py` blends ceiling and floor widely across the join and draws a taller frame post.
- **Left wing clip (12-15):** `enter2l.mp4`, second floor, left wing. Given the whole still Kling flies to the right wing because that is what sits mid-frame; so the first frame was a 16:9 crop of the still (`CROPS` in `TowerVideo.tsx`: x 0.075, y 0.215, half the width) with the left balcony in the middle, and the still grows to exactly that crop before the clip takes over. Tail image as for `enter360`. Any further clip: crop first, target in the centre.
- Kling credits after this: about 45.
- Rooms made to agree with each other (2026-12-15, Raz: the balcony had two
  tables, looking back at a room showed a different room). Three Kling edits,
  5 credits each, each with the neighbouring room's panorama as `image_2`:
  the balcony (one white table, the living room behind the glass, palm garden
  and no sea), the master bedroom (its doorway shows the travertine bathroom)
  and the bathroom (its doorway shows the slat wall bed; its door moved, so
  the hotspot yaw is -88). A fourth edit took the sea out of the living
  room's view. A fifth, asking Kling to mend the bathroom's stepped cove line
  at the wrap join, changed nothing; a vertical warp near the join in
  scratch `warp.py` did (measure the edge row each side, shear each side half
  the offset, fade by distance and below the cove). The living room's join
  still shows in the kitchen cabinets. Kling credits after this: about 20.
- **Back to choosing a floor, not a flat (Raz, 2026-12-16).** The flat chips
- **The flat from above (Raz, 2026-12-16, "מה שהכי איכותי" = the photoreal Kling route):** the apartments section shows a Kling isometric cutaway with numbered points (name, size, a line of explanation) in place of the line plan. `CUTS` and `Cutaway` in `Sections.tsx`; stills in `public/cut/{kind}.webp` and `-sm`. Only the 3-room still exists (living, kitchen, one room, master, bath, balcony); 4, 5 and penthouse still show the SVG `Plan`. Three Kling images at 2 credits each got there (source `kl7/dl2/cut3.png`); about 15 credits left. Still owed: stills for 4, 5, ph (2 credits each) and the 360 turn clip scrubbed by drag (90 credits per type), both waiting on his go-ahead. Room sizes are invented for the demo.
- **Bilingual (Raz, 2026-12-18):** `src/lib/i18n.ts` holds the language; every visible string is `L("עברית", "English")`, and `main.tsx` remounts `<App key={lang}>` on a switch. Language comes from `?lang=`, then localStorage, then Hebrew: never the browser's language (Raz, 2026-12-21: the audience is Israeli, and an iPhone set to English opened the tower in English). New text must go through `L()`; English mode must show no Hebrew at all. Raz's own English wording is verbatim: hero "Choose your floor", floors "Level N", "Enter apartment", room name and description line in the tour, "Back to the building". The penthouse living room has its own panorama `/pano/ph` (the join shows at the wall behind the camera); the roof terrace has `/pano/terrace`. Hotspot yaws for both are estimates. Kling credits: about 5.
- **Raz's marking tool (2026-12-18):** `?review` on the tower site turns on `ReviewLayer.tsx` for the tab: "סמן בעיה", tap the spot, write a line. Notes land in `tower_notes` (anon insert only, owner read, 1,000 characters, sixty an hour in all by `throttle_tower_note_insert`, revoked from the API roles). Read them with `select * from tower_notes where not done order by created_at`: `place` is the section id or the tour's caption (floor and room), `x`/`y` are fractions of the `vw` by `vh` screen. Set `done` when a note is handled. When Raz says he left notes, read the table first.
  are gone from the panel and a floor lights whole, both wings. `entrySide`
  in `TowerVideo.tsx` picks the wing the way in leads to: the one a drone
  clip enters, else the right wing. He wants a drone clip into every floor
  of the right wing (floors 1 to 4 are missing, 90 credits each, 360), no
  zoom and fade; that waits on credits (20.8 left).

**2026-12-19: seams, entry, lobby, consent.**
- Panorama joins are repaired by masking, not by asking: cut a portrait view across the wrap join, paint its middle 41% to 59% solid magenta, have Kling `image_to_image` (4k, 9:16) "remove the magenta band and fill it, keep everything outside exactly", paste back. If it returns another room, describe the real content in the prompt. Done for living 4, bath, balcony, kids.
- Penthouse has its own kids' room (`/pano/phkids`); the low-floor one made no sense there.
- **Tail rule:** the tour opens framed as the clip's last frame, 72° *tall*. A tail image cut with a horizontal-fov tool must be cut at hfov 104.5 at 16:9, never 72. The old lobby clip broke this.
- **Stop before entering:** Kling clips start from rest (about a third of cruise speed for the first second). `TowerVideo` plays the clip at `playbackRate` 2.2 easing to 1 over 1.6 s, the push tween runs while the clip loads, and `holdHeavyWork`/`allowHeavyWork` in `PanoTour.tsx` keep the 8K `texImage2D` (synchronous, it froze the push) until 0.4 s into the clip.
- Lobby rebuilt (Raz: small and messy): symmetrical, three brass lifts at yaw 0, olive trees, `rest` fov 88. New `enter0.mp4` (90 credits). Not double height.
- `Assist.tsx`: accessibility button at the left edge (text size, contrast, underlined links, no motion; `nof-a11y` in localStorage) and a notice that there are no tracking cookies (`nof-notice`). Footer aligned to the start, links underlined in gold. Kling credits after this: about 690.
- **Drone clips between rooms (Raz, 12-19):** `MOVES` in `src/lib/units.ts`, keyed `${panorama}>${room}`, clips in `public/tower/mv/` (and `-sm`). Four so far, regular flats only: living to master, living to kids, living to balcony (the kitchen shares that door), master to bath; 360 credits. First frame is the panorama cut at the door (`view.py`, yaw of the spot, hfov 104.5), tail is the next room at its opening yaw. `PanoTour.fly` squares the camera to exactly that frame (`lead` 1, centred), plays the clip over the room, loads the next panorama under it and swaps when it ends. The four returns were added 12-20 (master, kids, balcony back to the living room, bath to master; tail for the first three is the living room at yaw 95, for the bath the master at yaw 10): eight clips, 720 credits. Only the kitchen and the penthouse still dissolve. Kling credits after this: about 67.
- **Every floor flies in (12-20).** Raz saw a zoom on every flat: the drone clip was fetched only once a floor was selected, and a click went in before it arrived. `App.enter` now waits on `tower.ready(f, side)` (up to 8 s) before the flight, and `TowerVideo` fetches every clip in `CLIPS` one after another once the intro is over. Floor 7 (penthouse) still has no clip and still zooms. The same day every flight and room clip was re-encoded at 1600 wide crf 25 (phones 1280 crf 27) for weight; Raz called the result very poor quality (a phone shows a narrow, enlarged strip of the frame), so the originals (1920 crf 20) are back and phones get the same full files. Do not re-encode the clips smaller again; `vercel.json` caches `/tower`, `/pano`, `/cut`, `/rooms` and every webp and mp4 for a day (stale for a week), where it was `max-age=0`. The wait is up to 15 s and the button reads מכינים את הטיסה… meanwhile. Raz then waited thirty seconds on his iPhone: iOS buffers nothing before a `play()`, so `ready()` waiting on `readyState >= 3` always ran to its timeout. Readiness is now the blob in hand (`readyState >= 1`), the clip is primed with a muted play inside the tap, the chosen floor's clip is fetched first and at high priority (from 2.5 s into the intro), and a needed clip aborts any background fetch. Throttled to 4 Mbps on a phone: a floor chosen and tapped at once starts its flight in 5.8 s; a floor looked at first, in 1.1 s. Raz then saw the clips "jump twice": the priming play moves the clip on, and on iOS the rewind to 0 was shown before it was decoded (an old frame, then back to the start). `enter` now waits for `seeked` before showing the clip. The same in `PanoTour.fly` for room clips. The bigger jump was at the end of the flight: the tour mounts under the clip and its panorama loaded mid-flight, so its ease from the clip's framing to its own view ran while it was still hidden, and on a phone it faded up 26% wider than the clip's last frame. `PanoTour` takes `live` (the tour is visible) and starts that ease only then; measured on a phone, the hand-off now matches to under a pixel.
- **12-20, iPad and the apartments section.** iPad portrait used the desktop side pane over a small building: the hero and `FloorPanel` now switch on a `wide` variant (`@custom-variant wide` in `index.css`: 640px and at least 13:10; `TowerVideo.layout` uses the same 1.3 for the sheet layout, so a near-square window gets the sheet, not a pane over the building), not `sm:`. The bottom sheet caps at 560px and leaves room for the accessibility button; the floating contact pill sits beside that button (`left: 72px`). The unit list on phones is three compact lines per unit. The strip under the hero was the still mirrored upside down (Raz saw it): it is now `public/tower/below.webp`, the pavement continued by Kling (still on top of a magenta canvas, 2 credits), tone-matched at the join. Cutaway stills for 4, 5 and the penthouse are in `public/cut/` with their room points in `cuts()` (sizes invented); the cutaway grows into place on scroll (`.cut-grow`, CSS `animation-timeline: view()`, a plain fade where unsupported). Section pictures: `band-sea` is a crop of the still, `life-terrace` the lobby panorama, `life-view-mid` a frame of `orbit.mp4`. The copy no longer speaks of the sea (Raz, 12-20, "מה שמתאים"): the building stands in a palm garden, the address is שדרות הדקלים 12, and `tower_units.direction` says גינה where it said ים. Kling credits after this: about 60.

- **12-20, closing round.** Seams at the wrap join of terrace, ph, phkids and lobby repaired with the masked fill (scratch `paste.py`: roll by half, cut rows 12% to 88% at 1350x2400, magenta band 41% to 59%, Kling fills it, ORB-aligned back, feathered paste; the terrace took Kling's whole crop plus a sky ramp). 8 credits, about 52 left. A faint line can remain above and below those rows. The balcony's garden stirs while you look round: `leaf()` in `PanoTour`'s shader moves green pixels a few texels, only for pictures in `SWAY`, off under reduced motion. Header padding widened (note `0f776ef3`).

- **Own living rooms for 3 and 5 rooms (Raz, 12-20: "all flats the same but the penthouse and lobby").** `/pano/3` (light Scandinavian) and `/pano/5` (dark walnut, stone, green velvet) are Kling restyles of `/pano/4` at 8K (5 credits each; a first pair that took the furniture from the room stills came out too close to the 4 and was dropped, 10 more). Same walls and doors, so the 4's spots and yaws hold; living and kitchen read `/pano/${kind}`. `movesFor(kind)` drops the clips back into the living room for 3 and 5 (they end on the 4's furniture); out of the living room those flats dissolve. The flight in still ends on the 4's living room, and the 3 or 5 one fades up over it in the same framing. Join smoothed by a colour ramp across the wrap. Kling credits after this: about 32. Owed, agreed 12-20 (level 1): penthouse flight 90, the 360 turn clip per type 4 x 90. Raz bought 660 credits for it on 12-20 and said not to go past them.
- **Penthouse flight (12-20):** `enter7l.mp4` (CLIPS `7l`, crop x 0.076 y 0 w 0.5: the top of the left wing, as high as the still goes), tail the `/pano/ph` panorama at yaw -40, hfov 104.5. 90 credits, first try. Every floor now flies in.
- **360 turn of each flat (12-20):** `public/cut/turn{3,4,5,ph}.mp4` (1600 wide, every frame a keyframe, `-sm` 960 for screens under 800). Kling v4_0 6s 1080p with the cutaway still as both first and tail image, so the clip goes once round and ends on the still. A sideways drag on the cutaway in `Cutaway` (`Sections.tsx`, `TURN_DRAG`) scrubs it round and wraps; release eases to the nearer end, where the still and its room points come back. The still needs `draggable={false}` or the browser's image drag swallows the pointer. 4-room needed a second take (the first barely moved). 450 credits for the turns; with the penthouse flight, 540 of Raz's 660 spent, about 120 left. Level 1 is done.
- **Penthouse rooms and the entry jump (12-20, Raz: no clip up to the terrace, kitchen and living "just zoom", a jump before the flight).** `PH_MOVES` in `units.ts`: `/pano/ph>terrace` → `/tower/mv/ph-terrace` (90 credits; first frame `/pano/ph` at yaw -47, tail `/pano/terrace` at yaw -112, which is now the terrace's opening yaw: at -150 the view crossed the panorama's join). `movesFor("ph")` returns only these, since the shared master clips end on the 4's living room. Living and kitchen are one panorama in the penthouse, so their hotspots carry `turn` and the click only turns the camera (no lean-and-zoom). Flight clips now start at `CLIP_START` 0.35 s at normal speed instead of 2.2x easing to 1: the still's push measured to within a few pixels of the clip, so the likeliest jump on an iPhone was the changing playback rate. Not checked on a real iPhone. **All 660 credits are spent bar about 30.** Still dissolving in the penthouse: terrace back to the living room, and to and from master and kids (90 each).
- **Final checks (12-20):** entering a floor from the building now opens its 4-room flat (B or D, every floor has one), because every flight lands on the 4's living room (Raz: "it's a different room when it enters"); the 3 and 5 room flats are reached from their own "סיור בדירה" button, which until now opened the wing's flat whatever its type. `enter(f, kind)` in `App.tsx`. Fonts are never inlined as `data:` (`assetsInlineLimit` in `vite.config.ts`): the CSP's `font-src 'self'` blocked two tiny subsets. Checked at 1280 and on an emulated iPhone 13: all seven floors fly in, every room tab, hotspots, the 360 turn by mouse and by touch, legal pages, English with no Hebrew, no em dash, no console errors.

**Headlines rise word by word (Raz, 12-22, as on Mitve).** `SplitHeading.tsx` is React Bits' SplitText effect (words out of a mask, 1.1 s, 0.07 s apart) done with GSAP's own SplitText on the element, because the React Bits component takes plain text and would drop the bold run of a `Mixed` headline. Used by `Lead` and the units and contact headlines; it starts the first time the headline is on screen. `useReveal` skips anything with `data-split`. Off under reduced motion and the accessibility menu's "stop animations".

**360° rooms, on trial behind `?360` (2026-12-14).** Raz wants one unbroken
drone shot: outside, in through the glass, through the rooms, with a full turn
in each room, and the inside matching the outside (same hour, same view).
- `PanoTour.tsx` is the viewer: a raw WebGL shader over an equirectangular
  picture, no library. `Room.pano` in `src/lib/units.ts` holds the picture, the
  angle it opens at and the doorways as angles. `ApartmentTour` uses it only
  when the address has `?360`; without it the live site is unchanged.
- Kling `image_to_image` at 8K (5 credits) does give a true 2:1 panorama
  (11776x5888) from a room still. It drew a camera on a tripod in the room;
  a second edit removed it. A third, with the hero still as image 2, relit it
  to the building's dusk and put the palm garden outside the glass:
  `public/pano/4.webp` (8192) and `4-sm.webp` (4096).
- **No jump rule:** a flight clip's last frame must be the flat view cut out of
  the panorama at its opening angle (yaw 95 for the living room).
  `enter360.mp4` (90 credits) does that: its tail image was cut from the
  panorama 72° tall, and `PanoTour` opens framed exactly as that frame sits on
  the screen (`flown`, `lead`), then eases to its own view. Checked frame by
  frame at 1280x720: the hand-off is not visible.
- Day and night as a switch (sun and moon, outside and inside) is wanted later;
  it doubles every picture and clip. Whole package was quoted at about 1,500
  credits for one light, 3,000 for both; a 6s 1080p clip is 90.
- Every room has its panorama now (master, kids, bath, balcony: four more
  8K edits, 20 credits), all at the building's dusk with the palm garden
  outside. The kitchen is the living room's panorama turned. A doorway click
  turns to the door, leans in and dissolves; not a video. The penthouse
  terrace still falls back to its old still.
- **Flat choice (Raz, 2026-12-14):** each wing of a floor is its own hit area
  and lights alone; flats A and B are the left wing, C and D the right
  (`sideOf`, `sideUnit` in `src/lib/units.ts`), and the panel has a chip per
  flat. `TowerVideo.enter(floor, side)` plays the clip only for the wing the
  clip really enters (`CLIP_SIDE`: right under `?360`, left without); the
  other wing is the push and dive on the still. A clip per wing or per floor
  is 90 credits each.
- The hit areas use `pointer-events: fill`. With `all`, the default 1-unit
  stroke of the last path covered the whole frame and every click landed on
  floor 7.
- On a phone the stage layout is frozen while flying (`frozen` in
  `TowerVideo`), or the building jumps when the sheet leaves. The three clips
  are 1920x1080 crf 20; the Kling source is 1080p, sharper needs a 4K clip.
- **The 360 rooms are the default since 2026-12-14** (`?classic` brings the
  old stills back). Raz filmed the live site: a stall before the clip, the
  wrong floor, and a clip ending on a picture the tour did not start on. So
  the clip now plays only for the one flat it really enters (`flownInto`,
  fifth floor, right wing) and only if already loaded; every other flat is
  the push and dive on the still at its own floor. `enter.mp4` is unused.
- The same day he sent a reel (Dg0Vjp_NdU4, "floor plans are dead"): pick a
  floor, the camera lands on an isometric cutaway of the flat, each room is
  a dot that opens its 360 in a card, with a day and night slider. Offered
  to him as the next direction; not built.
- The panoramas were re-exported sharper the same day: 8192 at quality 90, and
  the phone size is 6144 (4096 was soft on a phone: about 1,000 source pixels
  for a 1,700 pixel screen). The flat chips in the panel appear only once the
  opening shot has ended. Raz still wants to move around the building; that
  is a Kling orbit clip (90 credits), never a tilt of the still.
- Kling credits after this: about 15.

**Every room, and the view by height.** Raz said there was a 360° only in the
living room and every floor looked the same. `tourFor` in `src/lib/units.ts`
is the room map:
- 3 rooms: living, kitchen, master, bath and balcony.
- 4 and 5 rooms: add a kids' room.
- The penthouse: adds its roof terrace.

The living room is the type's own render. The balcony is one of three views
by floor: 1 to 5 low (palms and the promenade), 6 to 11 mid, 12 to 17 open
sea. `ApartmentTour.tsx` moves between rooms with chips, arrows, the keyboard,
a clickable schematic plan and **hotspots on the doorways** (Raz asked for
points to click inside the flat).

**Each room is one 4K still, not a 360°** (2026-12-06). The 360° renders were
2048px for a whole circle, so a screen showed about 430 source pixels
stretched threefold, and an equirectangular from an image model is not a true
projection, so turning bent the walls: Raz called it "low resolution and
fisheye". Twelve stills were made with Kling (`kling-image-v4_0`, 4K, 16:9,
`text_to_image`, 6 credits each, 72 in all, on credits Raz said to use):
four living rooms, kitchen, master, kids, bath, terrace and the three
balcony views. They live in `public/rooms/{key}.webp` (3200 wide) and
`-sm.webp` (1600, picked when the screen is under 2000 device pixels).
`PhotoTour.tsx` shows them: the still covers the screen with 6% to spare,
the mouse leans it a little, a finger drags it (on an upright phone that is
how you see the rest of the room). Hotspots in `tourFor` are fractions of the
still, measured off a grid over each image and kept at least 8% from the
edges, or the parallax pushes them off screen. A click zooms toward the door
it was on, the next still is decoded, then fades up over it from a slight
zoom: never through black. Kling's image upload kept answering "Service
busy", which is why the stills are text-to-image in the approved living
room's style rather than edits of the old renders. 
**The project has 17 floors because the render has 17.** It was planned at 24,
and the image model drew 17. The data was reshaped to the picture
(`tower_reshape_to_17_floors`): floors 1 to 15 with four units, penthouses on
16 and 17, 62 units. Changing `FLOORS` without the picture breaks the bands.

**The design language is "דמדומים" (dusk), since 2026-12-15.** Raz said the
site had no real language: the hero he approved (navy dusk, cream type, gold
hairline) and the page under it (Carasso's white, grey and black) were two.
The hero's language now runs the whole page, written down at the top of
`tower-site/src/index.css`: cream paper `#F7F3EA` and `#EFE9DB` in turn, navy
ink `#18203A`, one accent, gold (`--color-accent`), for hairlines, numbers and
the active state; the form and footer close the page in navy (`.on-dark .dusk`).
Headlines 200 with 500 for the words that matter, body 17/1.55, labels 13.
4px on anything pressed, 6px on anything framed. Three buttons only
(`.btn-brass`, `.btn-ghost`, `.arrow-link`; `.btn-sm` is 40px). `.sec` is every
section's padding, `.h2` its headline size, `.kicker` the label over it. The
Carasso paragraph below is history for colour, weight, radius and spacing; the
page structure it describes still holds. Not done: the band and lifestyle
pictures are still the old 17-floor tower and the sea, and the copy still
speaks of the sea; both are content, left for Raz.

**It was styled after carasso-nadlan.co.il, measured, in their light
system** (Raz, 2026-12-06: "the design line, fonts, sizes, spacing,
everything from there"). This replaced a dark cinematic version from the day
before. The language is written down in `tower-site/src/index.css`:
- Colours: white and `#F6F6F6` (`.paper`) sections in turn, `#2A2A2A` type,
  `#6B7280` for the quiet line, no accent colour; the pressable thing is a dark
  pill (`.btn-brass`, radius 7px).
- Type: Heebo only, standing in for their licensed Ploni. Headlines are light
  with the words that matter in semibold (`.headline`, `Mixed`, titles written
  "light|bold"). H2 36/42/50, body 18/1.4 at 300, big numbers 80 at 500.
- Layout: sections 80px tall padding and 90px sides, cards rounded at 20px, a
  floating white-glass header with the name in the middle, and "יצירת קשר"
  floating in the corner once the hero is behind.
- The hero and the tour are photographs, so they sit inside `.on-dark`, which
  re-points the same role tokens for white type.

The page follows the structure of a Carasso project page, with none of its
text or images:
- A "בשיווק" pill over the hero.
- A facts row with tags, then a full-bleed band.
- Lifestyle tabs (the complex, the neighbourhood map, transport).
- Apartment tabs with a plan, a "סיור בדירה" button and a filter into the
  units table.
- The units table, the spec as an accordion, a progress tracker, the form and
  a three-column footer.

Colour tokens are named by role and re-pointed inside `.on-dark`; a
hardcoded `white/…` or `black/…` class breaks that, use `line/…`.

The rest of the images are original Higgsfield renders (gpt_image_2_6), each
set approved by Raz with a budget, 31 credits in all (the tour's stills and
the drone clip replaced the interior ones, see above):
- One dusk exterior.
- Four living rooms (3, 4 and 5 rooms and the penthouse).
- Five rooms: master, kids, kitchen, bath and the roof terrace.
- Three balcony views.

The wide crops (`band-sea`, `life-*`) are cut from those renders. Raz asked to
use images from a real developer's project; that was declined (their
copyright, and a page implying work for them), and these replaced it.

**Data and admin.** `tower_units` is public read, owner write; Raz edits
statuses and prices at `/admin/tower` in this site's admin, the same login.
`tower_leads` is anon insert only, owner read. `throttle_tower_lead_insert`
allows two leads a day per phone or email and twenty an hour in total, lower
than the main form's three and thirty because a demo has no real buyer to lose;
a refused lead raises `lead_rate_limited` and the form shows success anyway.
Honeypot as on the main site. **No push and no `admin_notifications` row**: a
demo lead must never buzz Raz's phone. Both trigger functions are revoked from
`public, anon, authenticated` and `has_function_privilege` returns false.

ship-safe, 2026-12-05: one public write path (the form, covered above), no
serverless functions, no paid call reachable from the page, CSP with no
`unsafe-inline` script and `frame-ancestors 'none'`, only the publishable key in
the bundle (it is committed in `.env.production` on purpose; RLS is the guard).
Two test leads from the verification are still in `tower_leads`; Raz chose to
keep them. Re-run after the cinematic rebuild the same day, again
after the light redesign and hotspots on 2026-12-06, again after the 4K
stills and the drone clip the same day, and after the marina hero on 2026-12-08: no new write path or endpoint, every asset local (the
stills are served from `public/rooms`, never from Kling's URLs, which expire),
nothing new in the CSP. Again on 2026-12-12 (new hero, fonts, relit stills): no new endpoint or write path, all local.

**Legal pages, accessibility and headers on the tower (2026-12-18).** Raz asked
for everything his own site has. `tower-site/src/components/Legal.tsx` is the
privacy policy, the terms and the accessibility statement, in both languages,
as one dialog opened by `#privacy`, `#terms`, `#accessibility` (no router
there). The text is true to the demo and must stay so: no cookies, no
analytics, only the language in localStorage, the form's fields kept by Raz at
Supabase, contact hello@madebyraz.co.il and nobody else. A new field, cookie or
tracker changes that text in the same commit. The statement says plainly that
no licensed accessibility auditor has checked the site and that looking round a
360 room is drag only. Not vetted by a lawyer.

ship-safe the same day, code and headers only (no database tool in that
session): still two public write paths, the form (`tower_leads`) and the
`?review` notes (`tower_notes`), both insert only with their limits in database
triggers; nothing new. `vercel.json` gained HSTS, a Permissions-Policy that
turns off camera, microphone, location, motion sensors and payment, COOP
`same-origin`, and `object-src 'none'` plus `upgrade-insecure-requests` in the
CSP. `style-src` keeps `'unsafe-inline'` on purpose until someone checks in a
browser that nothing needs it. No CORP header: the main site may hotlink the
tower's pictures. Bundle holds only the publishable key; `npm audit --omit=dev`
is at zero. The policies and triggers themselves were not re-read that day.

## The buyrobots schema shares this database

buy-robots (raz2222/buy-robot) keeps its data in its own schema, `buyrobots`,
inside this Supabase project (task 005, 2026-12-20). It is exposed to the API
by a database setting, not the dashboard field: `alter role authenticator set
pgrst.db_schemas = 'public, graphql_public, buyrobots'` (Raz approved writing
it directly, 2026-12-20, after the dashboard save did not take). The dashboard's
Exposed schemas list may not show it; that is expected. Never drop `public` or
`graphql_public` from that value: the whole of madebyraz reads `public`.

## The third service hub · business automation

`/services/automation` is a hub like the other two, with six service pages under
it (`website-chatbot`, `whatsapp-bot`, `business-process-automation`,
`lead-automation`, `ai-agents`, `integrations`). Each is its own row in
`sub_services` with its own `meta_title`, `meta_description` and `seo_h1`, so
each topic ranks by itself. The copy is edited in `/admin/services`.

- **There is no film for this hub.** Where the other hubs show a video, these
  pages show `AutomationFlow`, a four-step chain drawn in markup. The steps live
  in `src/lib/automationFlows.ts`, keyed by sub-service slug.
- **A new hub slug touches the database twice.** `service_hubs.slug` and
  `sub_services.hub_slug` both carry a CHECK constraint listing the allowed
  hubs. Widen both before inserting.
- **Code ships before rows.** `WhatIDo` renders one tab per hub row. A hub row
  that the deployed bundle has no `HUB_META` for used to crash the tab, so the
  order is: deploy, insert, then deploy again so prerender and the sitemap pick
  the pages up.
- **Live since 2026-12-23.** The rows were seeded from `scripts/seed/automation-hub.sql` after the bundle that knows the hub had deployed.
- **Routes are whitelisted in four places**: `src/App.tsx`,
  `src/lib/known-routes.ts`, `vercel.json` and `scripts/generate-sitemap.mjs`.

## The order of the projects

Every project list goes through `visibleProjects` in
`src/lib/projectCategories.ts`: websites first, then apps, then AI work, with
`sort_order` kept inside each kind. Raz asked for this because the grid mixed a
site next to a film next to a site. To reorder within a kind, change
`sort_order`; do not sort in a component.

## Project tags by industry

Every project list has **one** filter row, from `ProjectFilters`. It was two rows
(סוג and ענף) for a few hours on 2026-12-23, and Raz rejected that the same day:
he wanted the row as it was, with the industries added to it as site kinds,
because "אתרי שיווק" and "אתרי חינוך" are what people search for. So a site with
`projects.industry` set also belongs to `אתרי <ענף>`, derived in
`projectCategories()`; nobody types that tag. Films and apps do not get one.
One industry per project, typed in the admin's project form; it also shows as
the lime tag on the card. `PROJECT_INDUSTRIES` in `src/lib/projectCategories.ts`
fixes the order of the chips. Do not bring the second row back.
Add a new list by rendering `ProjectFilters`, never by copying the chip markup:
there were five copies of it before.

**No project is tagged `אתרי AI`** (Raz, 12-24, pointing at the tag on the Lohet card):
a site is `אתרים`, plus its real kind (`דפי נחיתה`, `אתרי נדל״ן`, `אתרי אינדקס`). The tag
was taken off all seven rows that had it, and with no row using it the chip is gone from
the filter by itself. Do not put it on a new project. The `אתרי AI` link in `Nav.tsx` is
the name of a service page, not a project tag, and stays.

## The project card is a poster

Raz pointed at shiruziel.com on 2026-12-23 and asked for the projects to look
like hers, phone and desktop. Every list now draws `ProjectPosterCard`: a tall
3:5 card, the picture filling it, the short name and two tags on top (industry
in lime, then the kind of work). The homepage shows them as `ProjectRail`, one
sideways line with a progress bar and arrows; `/work` shows the same cards in a
grid, two across on a phone, because a rail hides nineteen of twenty.

- **A site's picture is tiled, not cropped.** The card rotates a sheet of the
  project's own screens: `thumb_image` first, then the image stills in
  `gallery`. A 16:10 screenshot cropped to 3:5 showed a strip of nothing. A site
  with fewer than two images falls back to the single cover.
- **The sheet is slid so its left column fills the card, with `thumb_image` in the
  middle of it** (`TILE_ORDER`, `left-[90%]`). Centred, the seam between the columns ran
  down the card and every screen was half cut. Raz asked for the shift on 2026-12-24 and
  rejected a single hero screenshot laid over the sheet: keep the tiles, no picture on top.
- **A film's picture is its loop**, full bleed. `Snake_jewlery` and `Tutti_ugc`
  have neither a cover nor a video and show a grey card until they get one.
- **The name on the card is the title up to the first ` · `.** Titles stay
  written for search; the card takes the head.
- `BrowserProjectCard` is no longer used by a project list. The service pages
  still use it for their "relevant projects" block.

What her site does that this one does not, and why it was left: her projects
link straight to the client's live site and have no case study page. Ours keep
the case study, because those pages rank.

## The one thing that needs a deploy

**Deploys are rationed.** The account is on Vercel's hobby plan, capped at 100
deployments a day, and one push to `main` spends three: `raz-site`,
`mitve-site` and `tower-site` all build from this repository. About thirty
pushes in a day exhausts it, and Vercel then refuses every build for 24 hours
without retrying the ones it refused. Batch commits and push once per sitting.
The refusal shows on the commit: `gh api repos/raz2222/raz-site/commits/<sha>/status`.

Prerendered HTML and `dist/sitemap.xml` are both produced at build time. A guide
whose date arrives between deploys is live for visitors and absent from the
sitemap. Any push to `main` rebuilds and fixes it, so batching articles keeps
this mostly moot — but a long gap between pushes leaves days of articles
uncrawled.

## Editing the site's own content

`/admin/pages` is the page editor, and its field system is the thing to extend
rather than route around: each block is a `site_content` row, and a field is
`text`, `textarea`, `image`, `stringlist`, `pairlist` or `triplelist`. Adding a
field means adding one entry to `BLOCKS`, not a new screen.

`image` renders the same `MediaField` the project and AI screens use, uploading
to the `site-media` bucket · public read, owner write, 20MB, images only. There
is one upload component in this codebase and it should stay that way; a second
one was written here and deleted the same hour.

**Never write site copy that was not asked for.** Stated plainly on 2026-09-06:
do not replace images or content on the site. This bites hardest in defaults · a
made-up fallback shows in the admin as though it were the current value, and one
save publishes it. So `PAGE_SEO_DEFAULTS` holds only strings copied verbatim
from the page they belong to, and a page joins that list only when its real text
moves across.

**SEO lives with whatever it describes.** Services and sub-services have
`meta_title` / `meta_description` / `seo_h1` on their own rows. Guides and
projects now have `meta_title` / `meta_description` too, and both are nullable
on purpose: empty falls back to the title and the excerpt or overview, which is
how every existing row already behaved. The hand-written pages · home, about,
contact, work, faq, the blog index, the tutorials index · keep theirs in
`site_content` under `seo_*` keys, resolved by `src/lib/pageSeo.ts` against the
values they shipped with, so clearing a field restores the original rather than
publishing an empty title.

**The layer Google reads is `src/lib/routeMeta.ts`, not the hook the page calls.**
`useDocumentMeta` mutates `document` in an effect, which never runs during
`renderToString`, so the prerendered `<head>` · the only one a crawler sees · is
patched by `scripts/prerender.mjs` from `resolveRouteMeta`. An admin field that
only feeds the hook changes the browser tab and nothing else; that is exactly
what shipped first, and the fix was to fetch the `seo_*` rows in `fetchSsrData`
and let them override `HE_STATIC` there. `SEO_KEY_FOR_ROUTE` is the map, and it
covers Hebrew only: the English mirror's copy is in the bundle, and a Hebrew
title leaking onto `/en` would be worse than not being editable.

This makes SEO the second thing on the deploy list at the top of this file. An
edit reaches visitors at once and reaches Google on the next push to `main`.

**The homepage H1 is "בניית אתרים וסרטוני AI לעסקים"** (Raz approved it on
2026-12-23, for what people search); his line "אתרים וקריאייטיב שאי אפשר להתעלם
מהם." moved to `tagline` under it. The English
homepage got the same: "Websites & AI videos for businesses", old line under it.

**Do not touch the homepage title.** Said on 2026-09-07, about
`Made by RAZ | סרטוני AI, פרסומות AI ובניית אתרים`. It carries the three head
terms and it is the string the whole site ranks under. The field exists in the
admin because he asked for one on every page; nothing should write to it.

Two consequences worth keeping in mind. `/guides` and `/tutorials` are one
component with a `section` prop but two indexed URLs, so they have two keys ·
one would have handed Google the same title twice. And the defaults in
`PAGE_SEO_DEFAULTS` are the crawler-facing strings, not the shorter ones the
pages used to pass to `useDocumentMeta`: those two had drifted, so the admin
was showing "עליי · RAZ" as the current title of a page Google had indexed as
"רז אברמוב · 200+ אתרים ו-6 שנות פיתוח", and one save would have replaced the
better one with the weaker one. A test in `src/lib/pageSeo.test.ts` now fails if
they drift again, and another proves that with nothing written in the admin the
homepage's `<head>` comes out of the build byte-identical.

Testimonials are deliberately still a `triplelist` in the page editor rather
than their own table. They already add, edit, reorder and delete there; a
separate table would buy a per-item photo and nothing else, at the cost of
migrating live content.

The admin says things in the page, not in a system dialog. `adminNotify` from
`src/components/admin/AdminToaster.tsx` replaced thirty-nine `alert()` calls · a
native alert blocks the page, cannot be styled, reads in the browser's language
around Raz's Hebrew, and on a phone drops a grey box that must be dismissed
before anything else can happen. It is imperative on purpose: the calls sit in
event handlers across a dozen screens, so the swap had to be one for one rather
than a prop threaded through everything that can fail. `confirm()` is untouched,
because it returns an answer and a toast cannot.

## The admin's design layer

Every admin screen is an `AdminPage` from `src/components/admin/AdminPage.tsx`,
which owns the padding, the width, the `h1`, the search field and the one primary
action. `AdminAction` is that action, lime, one per screen; everything else is an
outline `AdminButton`. Lists are `AdminRow` (one shape, 56px floor, a thumb not a
pointer) and `EmptyState` rather than a bare sentence. Adding another hand-rolled
page shell is the thing this file exists to prevent.

The look itself is a scoped skin: `.admin-shell` in `src/index.css`, applied by
`AdminGate`, overrides the Tailwind radius utilities and gives panels their
background and shadow. It is the visual language Raz picked out of the call-coach
prototype, so nothing inside `/admin` should style itself past it.

Five screens are deliberately bespoke and stay that way: the call teleprompter,
the client detail page, the contract editor, the price book's item form and the
quote builder. Each is a workspace, not a list.

## Links inside a case study

A project's challenges, solutions and results take internal links written as
`[the words](/path)` (`src/components/LinkedText.tsx`, tested): only a path on
this site becomes a link, anything else prints as typed, so the admin's text
fields cannot send a visitor off the site. Keep `overview` plain: it is the meta
description and the structured data. The English mirror's text in
`projectTranslations.ts` links to `/en/...`.

HEY RONI (`hey-roni-iphone-app`, 2026-12-14) is the first app in the portfolio.
It rides on the website template for its live link and tech stack; the
category `אפליקציות` is what makes that template say אפליקציה / App instead of
אתר / Website, and gives the gallery a 4:5 grid for phone-shaped designs. Raz
asked the same day for three separate projects, never one: the app, Roni Stick
with its landing page (`roni-stick`) and the site (`heyroni-app-website`). The
app's images are his own Instagram designs; its video is a slideshow of them
until he sends a real demo.

**Which projects count as sites** is `src/lib/projectCategories.ts`, from the
categories alone, on `/work` and on the homepage's עבודות נבחרות (Hebrew and
English) alike: the homepage filtered by `project_type` until 2026-12-21 and
put video projects under אתרים. That section sits right under the free AI
video offer (Raz, same day). The case study's כניסה לפרויקט (`ProjectLink`, also
floating at the bottom of the screen since 2026-12-23) is a full-width
button, centred, at the bottom of the details block, on every screen size (Raz, 2026-12-20: apps and ads were showing under אתרים).
`project_type` only picks the case study template, and the iPhone app and a UGC
ad both ride on the website template; an `אפליקציות` project is never a site.
Every project needs at least one category or it appears under no filter.
`אתרי נדל״ן` is a site kind too (Raz, 2026-12-23); it holds `migdal-nof` and
`mitve`, both concept sites. Mitve is marked `concept` and its text says the
company is fictional.

A project's `thumb_image`, when set, is its cover: the website template's hero,
the cards and the next-project backdrop show it (`ProjectCover`), and `video`
then plays as a demo under the overview. Empty, the video is the cover, as
before. Every gallery image opens full screen (`ImageLightbox`).

**A film with a version per language is one project** (Raz, 2026-12-24, `villa-limon`:
"both under the same project, it is the same film"). The versions are the videos in
`gallery`, captioned `עברית` and `English`; `FilmVersions` shows them side by side in
9:16 with sound, the page's own language first, and the rest of the gallery becomes
9:16 stills. `video` is then only the short silent loop for the card and the backdrop,
so leave `thumb_image` empty. That page also gets `VideoObject` markup
(`projectFilmJsonLd`). Its category, `פרסומות נדל״ן`, is an ad kind and not a site kind.

**A film with a wide cut and a portrait cut works the same way** (Raz, 2026-12-25, `alive`: "the wide one and the Instagram versions"). A gallery video captioned with `16:9` gets the full width and a 16:9 frame in `FilmVersions`, and the portrait cut sits centred under it. The films live in `public/videos` at about 5 Mbps (36MB each for 56 seconds), because Raz asked for the high quality version, and the Supabase bucket refuses anything over 50MB.

## Video posters

Every clip in `public/videos` has an extracted frame in
`public/images/video-posters`, listed in the generated `src/lib/videoPosters.ts`.
`AutoVideo` reads that manifest, so a video gets its poster with no call site
passing one. After adding a clip, run
`npm i -D ffmpeg-static && node scripts/generate-video-posters.mjs` once and
commit both the WebP and the regenerated manifest; ffmpeg is deliberately not a
dependency, so a normal build and Vercel never install it.

Only `/work/serve` and a project with film versions carry `VideoObject` markup,
because the film really is that page. The rest are muted loops behind headlines: Google rejects those under
"video is not the main content", and marking them up would assert something
untrue. A page earns the markup when it gets a real player and real copy about
the film.

**A film too big to upload goes to YouTube.** Supabase's free plan refuses an
upload over 50MB and that ceiling is generous for a silent loop · every clip on
the site is under 5MB · but the one film a case study is *about* is exactly the
exception. `src/lib/youtube.ts` reads the id out of whichever form was pasted,
and returns `null` for anything else, which is what keeps every existing clip on
the path it was already on. The hostname is checked separately from the id: a
URL merely containing "youtube.com" is not YouTube's, and accepting one would
put a stranger's frame on the page.

Two players, because the site has two kinds of video. `AutoVideo` is the silent
loop behind a headline and `YouTubeLoop` matches it attribute for attribute,
mounting the iframe only once the clip is scrolled to · `loop` needs `playlist`
set to the same id or YouTube plays once and stops. `VideoPlayer` is the one a
visitor presses play on, and it is a facade: the thumbnail with a play button,
and the iframe only after the click, because YouTube's player is several hundred
kilobytes of someone else's JavaScript that otherwise loads for people who never
watch.

Both use `youtube-nocookie.com`, which needs `frame-src` in the CSP in
`vercel.json`. Without it `default-src 'self'` blocks the iframe and says
nothing.

## supabase-js is off the first-paint path

It is 204KB · 53KB gzipped · and it was the largest single thing every visitor
downloaded and evaluated before the page could do anything. Not because the
homepage needs it: because the hooks that read the site's own copy imported it
at the top of the file, and `useSiteContent` is used by almost every component
on the page.

Nothing on the public site needs the client to paint. Every page is prerendered
to static HTML and each hook starts from that or from the SSR payload, so the
client only ever refreshes what is already on screen · starting that refresh a
beat later is invisible. Seven files import it inside their effect now, through
`getSupabase()` in `src/lib/supabaseLazy.ts`: `useSiteContent`, `useContent`,
`useProjects`, `useAIExperience`, `useContactForm`, `FeaturedCaseStudy`. The
admin loads it the same way on its own routes, where auth, realtime and storage
are genuinely needed.

**`scripts/lib/criticalPath.test.mjs` is what keeps it that way.** One careless
`import { supabase }` at the top of any component the homepage renders puts all
204KB back, and nobody would notice · the site would behave identically, only
slower. So the test walks the import graph the way the bundler does and fails if
the entry can reach the client synchronously, printing the exact chain to fix.

Its first version passed on a graph it had never looked at: the resolver did not
handle a specifier that already carries its extension (`./App.tsx`, in
`main.tsx`), so it walked four files and found nothing. A guard that cannot fail
is worse than no guard, so the suite also asserts the walk reaches more than
fifty modules and includes a known deep one. Both directions were proved by
reintroducing a static import and watching it fail.

## The admin's weight

Raz opens `/admin` from his home screen several times a day, and it was the
heaviest thing this project ships. Two chunks were the reason and both are
fixed.

**recharts is lazy.** It is 300KB, it drew three charts on the dashboard's
overview tab, and it sat inside `AdminDashboard` · which made that one screen
**391KB against the whole public bundle's 359KB**. `DashboardCharts.tsx` holds
the three charts now and is loaded with `React.lazy`, so the numbers, the pilot
windows and the notice cards are readable while the library is still arriving.
The dashboard chunk is **14.6KB**. Each chart keeps its exact height while it
loads, so nothing moves when it lands.

**`AdminGate` is lazy.** It was imported eagerly in `App.tsx`, which put the
whole sign-in path · `useAuth`, `AdminLogin`, `EmailCodeForm`, the confetti and
the toaster · into the entry chunk every visitor to the marketing site
downloads and evaluates, for nothing.

**`Home` must stay eager, and that is not an oversight.** It is the obvious next
chunk to split and it takes `main` from 353KB to 295KB, but `renderToString`
cannot resolve a lazy component, so `scripts/prerender.mjs` would write the
Suspense fallback into `dist/index.html` instead of the homepage · the one file
Google reads. Anything else moved out of the entry has to clear that same bar.

A local `npm run build` cannot check this: Supabase egress is blocked in the
container, so the prerender step is skipped and every route's HTML stays as
shipped. The check that means anything is fetching the deployed page and
counting the text in it.

## What is actually slow

Measured 2026-09-06 with three alternating Lighthouse runs per variant, against
the production bundle served with gzip. Mobile Performance sits around 75, with
Accessibility 100, Best Practices 96 and SEO 100.

The homepage is bound by **main-thread work**, not by transfer: roughly 650 ms
of style and layout and 470 ms of script evaluation. Converting the nine
homepage images to WebP cut 366 KB and moved the score by nothing, because the
posters were never on the critical path. Lighthouse listing an image under
"improve image delivery" is an opportunity, not a blocker — do not read it as
the cause of LCP again. The next real gain is in what runs on the main thread
during hydration.

## Search Console, 2026-10-14

Read from the domain property `sc-domain:madebyraz.co.il` in Raz's own browser.
Data runs to 2026-10-11/13.

**The traffic is close to zero because most guides are not in Google at all.**
Not a ranking problem, not a title problem: the Hebrew guides that should carry
the commercial queries were never indexed.

| | 3 months | 28 days |
|---|---|---|
| Clicks | 25 | 10 |
| Impressions | 588 | 308 |
| CTR | 4.3% | 3.2% |
| Avg position | 45.2 | 39.6 |

Week over week: 28.9 to 4.10 had 2 clicks and 63 impressions; 5.10 to 13.10 had
3 and 85. Almost every click is the homepage, `/about` or a case study, i.e.
someone searching for Raz by name. Not one click from a guide's search query.

### Indexing: 135 indexed, 145 not

| Reason | Pages | Verdict |
|---|---|---|
| Page with redirect | 71 | Fine. `www.` and `http://` 308 to the apex. |
| Duplicate, Google chose a different canonical | 69 | **The problem.** |
| Not found (404) | 3 | Fine: `/assets/` and Cloudflare's `/cdn-cgi/l/email-protection`. |
| Alternate page with proper canonical | 1 | Fine. |
| Crawled, not indexed | 1 | Ignore. |

**19 of the 30 live Hebrew guides are "duplicate, Google chose a different
canonical"**, and Google's chosen canonical is a *different guide*: for
`/guides/how-many-campaign-variations` it picked `/guides/website-cost-guide-2026`,
for `brochure-site-vs-online-store` it picked `ai-video-cost-guide`, for
`woocommerce-store-checklist` it picked `wordpress-to-ai-migration`. Those pages
were crawled 23 Aug to 14 Sep. Before commit `c940de5` (2026-09-01) guides were
not prerendered, so every guide URL served the same shell, and Google folded
them together. That has been fixed since: today each guide returns its own
title, H1, canonical, hreflang and about 1,500 words, both raw and rendered.
Google simply has not recrawled them, and a canonical decision sticks until it
does. A first validation ran 2–5 Sep and failed because the fix was barely live.

Indexed Hebrew guides (11): `website-cost-guide-2026`, `ai-video-cost-guide`,
`ugc-video-cost-israel-2026`, `wordpress-to-ai-migration`, `what-is-vibe-coding`,
`signs-you-need-a-redesign`, `why-is-my-website-slow`, `law-firm-website-checklist`,
`memorable-website-design-2026`, `ai-product-photos-without-a-studio`,
`ai-website-maintenance`. Every other Hebrew guide is out, including the two
"מה עדיף" pieces (`brochure-site-vs-online-store`, `wordpress-vs-custom-development`).
The English mirror fared better (most `/en/guides/*` are indexed), which is
why the English guides are the ones ranking.

Done on 2026-10-14: **started a new validation** on the duplicate reason (69
URLs queued for recrawl) and **resubmitted the sitemap**. Request Indexing
failed on every URL tried, with Google's own "something went wrong, try again
in a few hours", the live test too. The site was not the cause (Googlebot UA
gets 200, the sitemap read and new indexing on 5 and 8 Oct both worked), so a
later session should retry it on the commercial guides first:
`brochure-site-vs-online-store`, `wordpress-vs-custom-development`,
`how-many-campaign-variations`, `ai-commercial-production-timeline`,
`what-is-a-concept-ad`, `landing-page-in-two-days`, `ai-videos-for-business`,
`elementor-pro-is-it-worth-it`, `ai-ugc-content-that-converts`,
`ai-campaign-end-to-end`. Then the queued batch as each one goes live,
`ai-built-website-cost` and `brochure-site-cost-small-business` first.

### Sitemap, experience, manual actions

`https://madebyraz.co.il/sitemap.xml`: success, 157 URLs, last read 7 Oct,
resubmitted 14 Oct. A stray entry literally named `Sitemaps` (submitted 3 Sep)
shows "couldn't fetch"; it is noise. HTTPS 35/0, breadcrumbs 24 valid / 0
invalid, Core Web Vitals has too little traffic to report, no manual actions,
no security issues. Nothing red.

### Pages gaining momentum (impressions, prior week to last)

- `/en/guides/how-many-campaign-variations` 5 → 13, position 76 → 44, on
  "campaign content variations" (the biggest guide query, 36 impressions).
- `/services/web-design/ecommerce` 2 → 9, `/services/web-design/landing-pages`
  0 → 6, `/en/services/web-design/landing-pages` 1 → 5. All at position 75 to
  95, on "הזמנת landing page", "בניית אתר איקומרס", "מתכנת וורדפרס".
- `/guides/ai-video-cost-guide` 0 → 3 at position 25 (indexed 5 Oct) and
  `/guides/what-is-vibe-coding` 0 → 3 at position 37.

At position 5 to 20, where a title pays off fastest:
`/en/guides/what-is-a-concept-ad` (24 impressions, 9.2, 4.8 in the last 28
days; "concept ad" at 7 is the one guide click),
`/en/guides/ai-commercial-production-timeline` (13, 5.9),
`/en/guides/ai-videos-for-business` (7, 4.6), `www./en/guides/ux-ui-design-with-ai`
(5, 6.0), `/guides/ugc-video-cost-israel-2026` (5, 9.6, title already
query-first), `/guides/why-is-my-website-slow` (7, 5.1, but on "why is my home
internet slow", the wrong intent). `/experiments`, `/privacy` and `/faq` sit at
12 to 13 and do not matter.

**English guides now take `metaTitle`** in `src/lib/guidesEn.ts`, the
counterpart of `guides.meta_title`, read by `resolveRouteMeta` and the page.
Set on four: concept ad, AI commercial timeline, UX/UI with AI, and campaign
variations (to lead with "Campaign Content Variations"). No Hebrew `meta_title`
was changed: no indexed Hebrew guide is in the 5 to 20 band, and the
unindexed ones cannot be helped by a title.

### What to change, in order

1. **Get the 19 Hebrew guides recrawled.** The validation is running; retry
   Request Indexing for the list above. Until this lands, writing more guides
   adds URLs Google may file under the same duplicate verdict.
2. ~~Add `<lastmod>` to the sitemap.~~ Checked 2026-10-16: wrong. The Hebrew
   guides have carried `lastmod` from `guides.updated_at` since 2026-09-10 (32
   entries in the live file). What was missing was the English mirrors, which
   now carry their `datePublished`.
3. **`/work/real-estate-website`** has the most impressions on the site (54) on
   "בניית אתר לחברת נדל"ן" and variants at position 26 to 60. A `meta_title`
   on that project leading with the query is the best single Hebrew title
   change, but it is copy on a case study, so it waits for Raz.
4. Service pages for ecommerce, landing pages and WordPress are gaining
   impressions at position 75 to 95: they are being tested for those queries
   and lose. That is content depth, not a title.
5. Recheck this report after 2026-10-29, when the queued batch is out.

## Commands

```
npm run build     # tsc, vite build, prerender, then regenerate the sitemap
npm test          # vitest
npm run lint      # oxlint
```

`npm run build` fails soft on the sitemap step: if Supabase is unreachable it
keeps `public/sitemap.xml` as shipped rather than emitting an empty one. In this
container Supabase egress is blocked, so a local build always takes that path —
that is expected and not a failure.

## מתווה · the sample real-estate company (mitve-site/)

A fictional development company, built 2026-12-22 after Raz sent aria-residence.lovable.app as the style: not a one-pager but a full company site. Its own folder, `package.json` and Vercel project (`mitve-site`, live at https://mitve-site-razor3.vercel.app, root directory `mitve-site`, skipped when nothing under it changed), like `tower-site`. Raz, 12-22: the site does not say it is a sample; the footer carries a MADE BY RAZ credit with his mark (`public/raz-mark.svg`, linking to madebyraz.co.il) and "ההדמיות להמחשה בלבד".
- **Pages:** home, `/projects` (filter by stage), `/projects/:slug` (gallery, home types, spec, neighbourhood, lead form), `/projects/:slug/:type` (floor plan, areas, price), `/apartments` (every home type across projects, filter by size, project and availability, plan thumbnails), `/process` (six steps and a sample payment schedule), `/updates` (each project's stage and sample site posts), `/faq`, `/about`, `/contact`, `/privacy`, `/terms`, `/accessibility`, a 404. Added 12-22 when Raz said inner pages, accessibility, a floating call to action and a better logo were missing. A thirty-line router in `src/lib/router.tsx`; the build writes every path as its own HTML file (see the audit below). All content is in `src/lib/data.ts` as `[he, en]` pairs read through `t()`.
- **Four projects:** אורן (flagship tower), מגדל נוף (the tower site's own pictures, linking to its tour), אלון, תמר. Prices, areas and addresses are invented.
- **The opening:** The reveal eases toward the scroll position every frame on the GSAP ticker (Raz, 12-22: a mouse wheel moves ~100px a notch and the drawing jumped in steps); it stops when it arrives. The stage is `100svh` and the section `420svh` (`280svh` on phones; Raz asked for the reveal to take twice the scroll, 12-22), and progress is measured against the stage, never `innerHeight`: on an iPhone the address bar growing and shrinking changed `dvh` and `innerHeight` mid-scroll, and the building and the reveal jumped (Raz's recording, 12-22). On touch screens the drawing follows the scroll directly (the easing behind a finger felt like sticking), and on phones the pinned hero is shorter. The "find a home" finder under the hero was removed at Raz's request; `/apartments` still accepts `?rooms=&project=`, and under reduced motion it follows the scroll directly. the building starts as an outline drawing and the render fills in from the ground up on scroll, the headline fading behind it, and on a phone fading out entirely, since stray letters were left at the building's sides (`Hero.tsx`, `--p` from scroll, a masked gradient). Our own building, not the reference's. The drawing is a Higgsfield edit of the render asking for hairline outlines only (Raz: "she took only the outlines"); two local OpenCV edge sketches were rejected as cluttered. It was registered to the render with OpenCV ECC so nothing moves at the change, turned into ink on transparency, and the render's background was cut to alpha (`oren-hero.webp`) so no rectangle shows over the page. Any new hero pair needs both steps again.
- **Floating parts (`Assist.tsx`), as on the tower:** an accessibility menu at the bottom left (text size, contrast, readable font, underlined links, no motion; `mitve-a11y`), a no-tracking-cookies notice (`mitve-notice`) and a gold "תיאום פגישה" pill. Notice and pill appear only after a screen of scroll, so the opening is never covered; the pill hides on `/contact` and while a form is on screen. The privacy text names both keys.
- **Logo:** Raz's own mark (12-22, he said he holds the rights; the file he sent carried ®), traced to a vector path in `Header.tsx` and the favicon: a roof in three gold bands, with the name standing on the house's base line beside it (`top-[0.31em]` lowers the display font's glyphs to it), and "ייזום ובנייה" under both, spread letter by letter to exactly their combined width (Raz, 12-22). Four drawn options before it were rejected.
- **Inner pages open with `PageHead`** over a full-width photograph (Raz, 12-22: a picture, not a video, to stay light): breadcrumbs from ראשי, title and line in light type on a dark wash, `img` required, and the header turns light over it on every inner page (`onPhoto` in `Header.tsx`). Contact: "נשמח לשמוע מכם", details with Waze and Google Maps links, the form, a building filling the other half on desktop, and Google's own map embedded (Raz, 12-22: "always Google's"; `frame-src` maps.google.com and www.google.com in `vercel.json`, lazy-loaded, and the privacy text and cookie notice say Google may set its own cookies there). The phone menu is 22px per item, it was 34. Phone and email fields type left to right but align right in Hebrew, on both sites. Before 12-22: the project and apartment pages carry `Crumbs` in their own heads. Everything aligns to the start (right); nothing is centred but the hero headline over the building. `navigate` scrolls to the top *instantly* after rendering (html has smooth scroll, which showed the new page's foot first).
- **Inner pages with more body (Raz, 12-22).** `components/Bands.tsx`: `PicBand` (a full-width picture drifting on a CSS view timeline) and `CtaBand` (a picture, one line, תיאום פגישה), which now closes About, Process, FAQ, Projects, Updates and Apartments. About has the numbers row and a living-room band; Process and FAQ have a picture that stays beside the list on desktop.
- **Projects on a phone are a slider (Raz, 12-22):** `/projects` under 768px is a horizontal scroll-snap row (one card and the edge of the next), with a gold progress bar and `n / N`; desktop keeps the two staggered columns. The home page's project cards are the same slider since 12-23 (`components/PhoneSlider.tsx`).
- **Homes left is a badge (Raz, 12-22):** `LeftBadge` in `pages/Project.tsx` (styles `.left-badge` in `@layer components`, or it beats Tailwind's `md:hidden`): gold with "נותרו N", dark with a breathing gold dot at three or fewer, an outline at none. On the project page's home types, the home page and `/apartments`; on a phone it sits under the name.
- **Numbers run like a counter (Raz, 12-22, both sites).** `components/Count.tsx` (same file on the tower): GSAP from zero, or a dozen years back for a year, once on screen; the final value is in the markup, so crawlers and reduced motion see it as is. Used on the home and About numbers, the payment schedule, the walking minutes on a project page, and the tower's facts row.
- **Swipe follows the finger (Raz, 12-22, GSAP on both sites).** `src/lib/deck.tsx` (`useDeck` + `Deck`, the same file copied into `tower-site/src/lib`): only the current picture and its two neighbours are drawn, the track moves 1:1 under the pointer, and on release GSAP carries it on (past 18% of the width, or a fling of over 30px) or springs it back. In Hebrew the next picture lies to the left. The index changes when the move ends and the track resets in the same frame, so nothing jumps. A drag swallows the click that follows it. Used by the lightbox here (the home carousel and mood film came off the home page 12-22: Raz saw the projects shown twice after the cards), and the lifestyle tabs on the tower; text arrives in a GSAP stagger after the picture. Every slot is clipped, since `kenburns` scales a picture past its frame. Off under reduced motion.
- **React Bits (Raz, 12-22: "whatever fits the language").** Two components copied into `src/components/bits/` (MIT + Commons Clause: free in a site, not to resell): `SplitText`, which raises every inner page's title word by word out of a mask in `PageHead` (string titles only), and `ScrollReveal`, which brings the home page's company paragraph up from faint word by word as it is scrolled through (`wordAnimationEnd="bottom 55%"`; its wrapper was changed from an h2 to a div with no sizes of its own). Both honour reduced motion. The rest of the catalogue (neon, glitch, cursors, 3D galleries) does not suit the site; CountUp was skipped because it pulls in `motion`.
- **The home page has what Israeli developers' home pages have (Raz, 12-22: "no meat").** Five competitors were read (Azorim, Tidhar, Dimri, Carasso, Rotshtein): all list projects as cards, all have urban renewal, most have a finder, numbers, news and a form. Added in `Home.tsx`: `Cards` (status, city, rooms, area, starting price, homes left), `Renewal` (urban renewal, sample copy with no figures or real sites), `News` (the latest three `POSTS` from `Updates.tsx`) and a closing night band with `LeadForm`. No awards or rankings: those would be claims about a real index.
- **No orphans (12-22, all three sites):** `text-wrap: pretty`/`balance` in `index.css`, plus `src/lib/noOrphans.ts` on Mitve and the tower gluing the last two words of each text block. Measured at 390 and 1440: Mitve 21 to 1 (an email address), the tower 14 to 0.
- **Pictures open full screen** (`Lightbox.tsx`, one host in `App`): `Pic zoom` or the gallery; arrows, swipe, keys, Escape. The gallery also drags with a mouse; the dark project carousel on the home page swipes.
- **3D of each home** (`Turn3D`): the tower site's cutaway turn clips (`public/video/turn*.mp4`, every frame a keyframe), fetched whole as a blob and scrubbed by a sideways drag, with a full-turn button. One clip per plan type (3, 4, 5, ph; garden uses 5), shared across projects: no project has its own yet (about 90 Kling credits per clip).
- **Mood film** (`Film`): the tower site's drone intro (`public/video/nof-film*.mp4`) on the home page under the carousel and on מגדל נוף's page; plays only in view, off under reduced motion.
- **Floor plans are drawn in code** (`Plan.tsx` from `PLANS` in data): walls, door swings, glazing, hatched outdoor space, names, m², sizes, overall dimensions in cm, with a hover-linked room list.
- **Design:** paper `#F2EEEB` (the render's own background), ink `#1E1D1B`, one accent gold `#A98653`, a night footer. Same type as the tower site (Raz, 12-22): Tel Aviv Modernist for headlines (`public/fonts`, Fontef, free), Noto Sans Hebrew for body. Frank Ruhl Libre was the first choice and is gone. Pills for actions.
- **Images:** Higgsfield `gpt_image_2_6`, 14 images, about 22 credits, approved by Raz. Nothing from a real developer.
- **The forms keep nothing (Raz, 12-22, both sites).** `LeadForm` here and `ContactSection` on the tower check what was typed and then say plainly that this is a showcase built by Made by RAZ, with a link to madebyraz.co.il/contact: nothing is sent or stored. Mitve no longer has Supabase at all (client, `.env.production` and the `connect-src` host removed). The tower still reads `tower_units` and takes `?review` notes. The privacy and terms texts on both say so, and the terms carry the "showcase, fictional, no offer, no reliance, as is" clause. Raz did not want "sample site" written on the face of the pages, so it lives only in the terms and in the form's thank-you.
- **Indexing (Raz, 12-22: links back to madebyraz).** The indexable addresses are the production domains, `mitve-site.vercel.app` and `tower-site-rho.vercel.app`; the `-razor3` team aliases answer `x-robots-tag: noindex` and are not what Google should see. `robots.txt`, `sitemap.xml`, canonicals and `llms.txt` are generated at build from `src/lib/site.ts`, one line per site. The footer credit on both links to madebyraz.co.il without `nofollow`. Submitting the sitemaps in Search Console is Raz's, since the property is his.
- **ship-safe, 2026-12-22 (second pass, both sites):** no public write path left on Mitve and one on the tower, the `?review` notes (insert only, throttled). Policies `mitve_leads_anon_insert` and `tower_leads_public_insert` are dropped and insert is revoked from `anon` and `authenticated` on both lead tables; the rows already there stay. Grants were trimmed to what the policies allow (`anon` reads `tower_units` and inserts into `tower_notes`, nothing else). Read back with `has_table_privilege` and `has_function_privilege`: all false where they should be, every trigger function still revoked. Bundles carry no key but the tower's publishable one (the `sb_secret_` string in the bundle is supabase-js's own prefix check), `npm audit --omit=dev` is zero on both, CSP unchanged but for Mitve's dropped Supabase host.
- **Pre-launch audit, both sites (Raz, 12-23: security, SEO, GEO, legal).** Both sites served an empty body, and Mitve served one title for all 28 addresses (what got the main site's guides folded as duplicates). `scripts/prerender.mjs` now runs after `vite build`: it renders the app to HTML from `src/entry-server.tsx` and writes a file per route with its own title, description, canonical, share tags (`public/og`, `og.jpg`) and JSON-LD, plus a real 404, sitemap, robots and `llms.txt`. A route that comes out empty or shares a title fails the build.
  - **A new domain is one line:** `SITE` in each site's `src/lib/site.ts` (and `TOWER` in Mitve's). A new Mitve page needs an entry in `routes()` and `metaFor()` in `src/lib/meta.ts`, or it answers 404.
  - The app does not hydrate: `main.tsx` empties the root and draws afresh, and the written HTML stays hidden until then (it shows itself after 4s if script never arrives), so opening motion and a saved English start clean. Anything rendered on the server must not touch `window`, `document` or `location` outside an effect. Videos are stripped from the written HTML, or a phone would fetch the desktop film.
  - **JSON-LD and `llms.txt` say it is a fictional showcase by Made by RAZ.** Never add Offer, RealEstateListing or a company with an address: invented homes would be presented to Google and AI engines as real ones for sale.
  - English has no address of its own (`?lang=en`), so only Hebrew is indexed.
  - Legal: Mitve's terms no longer mention a binding contract, both name the renderings as AI-made, Mitve's privacy gained hosting and rights. The tower's privacy no longer says the form reaches the database. Still not vetted by a lawyer.
  - Database: policies and grants on the `tower_*` and `mitve_leads` tables re-read and right; the advisors' warnings are the main site's `admin_*` functions, which each check `is_site_owner()`.
- **Vercel's Hobby plan allows 100 deployments a day across all projects, and one push here makes three.** On 12-22 it ran out and pushes silently did not go live. Batch commits into one push and check the live site before saying something is up.
- **"אתר תצוגה · Made by RAZ" at the foot of both sites (Raz, 12-23: "really, really small"),** 11px, under the credit. It replaces his earlier wish to keep it to the terms and the form; keep it there once the real domains are connected.
- **The real domains (Raz bought them 12-23, through Vercel, auto-renew on, $11.90 a year each):** Mitve is https://mitvehomes.com and the tower https://noftower.com. `www` and the old `mitve-site.vercel.app` / `tower-site-rho.vercel.app` redirect to them with 308; the `-razor3` aliases stay noindex. DNS is on Vercel, so a Search Console TXT record can be added from here.
- **IndexNow** (tells Bing and others about new pages, no account needed; Google does not take it): the key is the `<32 hex>.txt` file in each site's `public/`. After a real content change, POST the sitemap's URLs to `https://api.indexnow.org/indexnow` with that key. Google Search Console needs Raz's own login: he adds each domain there, and the TXT record goes in through Vercel DNS.
- **Accessibility scan (12-23, axe, WCAG 2.1 A/AA, all 28 Mitve pages and the tower at 390 and 1280):** Mitve's gold and grey were about 3:1 on paper, so text and buttons now use a deeper gold (`--color-gold` / `--color-gold-deep` #7f6031) and grey #69655f, both 4.5:1 or more; `.on-dark` sets the lighter gold back, and the logo mark keeps #a98653. `.on-dark .lead/.label` have their own colours because the unlayered base rules beat the utilities. What axe still lists is the active nav link over a dark photo, which it reads against the page colour. An automated scan is not a licensed auditor's check.
- **The domains' registrant contact is verified** (checked with Vercel 12-23).
- **Search Console (12-23):** Raz verified mitvehomes.com and noftower.com as Domain properties and submitted both sitemaps. The `google-site-verification` TXT records live in Vercel DNS; do not delete them, Google rechecks.
- **AI Creative tiles (`ExperimentTiles`, Raz 12-23):** framed, name under the picture; on the home pages a sideways slider on a phone, on /experiments a grid with wider gaps.

## Demo sites for the portfolio

`demo-sites/` holds standalone static sites built to show a niche, not client
work: `zrima` (a SaaS product), `liv-clinic` (a private aesthetics clinic) and
`lohet` (a smash-burger brand, in the loud fat-type food genre).
Each is plain `index.html`, `style.css`, `main.js` with GSAP vendored beside it,
so it opens from any static host with no build. They are not part of the Vite
app and are not deployed with it.

- **Every one says it is fictional**, in the footer, and carries `noindex`. The
  forms send nothing.
- **The clinic and the burger site use AI photographs**, generated with
  Higgsfield on 2026-12-23 (17 images, about 0.75 credits each), stored as WebP
  in each site's `img/`. The footer says so. Generating more is still a paid
  step Raz approves first. `zrima` has no photographs.
- **A reference is followed, not copied.** `lohet` follows a burger site Raz
  liked: at his request it has the same section order, the same kinds of motion
  and a dark green, lime and pink palette. He also asked for a one-to-one copy,
  which was declined. The name, logo, Hebrew type, copy, photographs and the
  cheese-drip section edges are its own, and stay that way.
- **Entrance tweens that start off to the side need `overflow-x: clip`** on the
  section. Without it a phone gets a sideways scroll until the tween fires.
- **To check one in the built-in browser, finish the tweens by hand.** The pane
  throttles animation when hidden, so a screenshot catches GSAP mid-flight and
  smooth scrolling never arrives. Scroll with `scrollTo`, then set
  `progress(1)` on the tweens before judging layout.
- **The motion follows the GSAP templates from Shir's course, rewritten.** The
  templates themselves are paid material that lives outside this public
  repository and is never committed here.
- Preview both with the `demo-sites` launch config (port 5180).

## The accessibility menu

`AccessibilityWidget` floats bottom-left on every public page: above the phone's
bar on mobile, above the WhatsApp button on desktop. Raz asked for exactly
that stacking on 2026-12-23, so anything else pinned to the bottom of a phone
screen goes under it, never over it. Its choices are classes on `<html>`
(`a11y-contrast`, `a11y-links`, `a11y-motion`, `a11y-font`) plus a root font
size, styled at the end of `src/index.css` and kept in `localStorage`.

The phone's bottom bar (`MobileStickyBar`) is a floating rounded bar the full
width of the screen: home, work, WhatsApp, and the lime contact button taking
the rest. Raz approved that shape the same day, after first rejecting a narrow
centred pill.

## The baseline for every other site

`.claude/skills/site-baseline/` is this site's basics written down for reuse:
header, footer, the four legal pages, cookie consent, accessibility, security
headers, forms, inner pages, blog and SEO plumbing, each with the file paths it
was read from and a static Hebrew snippet. Raz asked for it on 2026-12-23 so
every site he builds comes out with the same structure. Its "Known gaps"
section lists what this site itself still lacks; those are findings, not
approved work. When something basic changes here, change the skill with it.

## Hebrew fonts pilot (fonts-lab/)

Raz asked on 2026-12-23 whether a font shop like fontiada.com could be built
with fonts of our own, then set the direction: take popular Latin typefaces
that have no Hebrew and make the Hebrew. `fonts-lab/` is the pilot, built
before any shop so the quality is judged first.

- **`build.py` is the whole foundry.** Each letter is centre lines on a
  6-unit grid (`SKEL`); a style in `STYLES` scales the grid, rounds the
  corners and gives the lines a weight, and fontTools writes TTF and WOFF2
  into `dist/`. Needs `pip install fonttools shapely brotli`; nothing on
  Vercel runs it.
- **Two styles so far**, names temporary: `geo` (sits next to Poppins Medium)
  and `narrow` (next to Bebas Neue). 55 glyphs each, one weight, no niqqud,
  no kerning, outlines are straight segments rather than curves, no OTF.
- **Nothing is read from the Latin font's file, and its name is never ours.**
  Only its proportions were measured (stem, heights). A Hebrew derived from an
  OFL font's outlines would have to stay OFL and could not be sold on its
  own; a commercial name is a trademark. Drawn from scratch, own name,
  "pairs with X" at most. Not vetted by a lawyer.
- `index.html` is the tester (own text, size, dark, glyph grid). Raz sees it
  as a private Claude artifact, "פיילוט פונטים עבריים"; it is not deployed.
- No shop, cart or payment exists. Those wait on Raz approving the letters.

## The figures under the hero

`HomeStats` shows three numbers on both homepages: 200+ sites and landing pages
7 years and 30 happy clients, all three given by Raz on 2026-12-23 (he turned
down a guide count taken from the data). The same day he had every "six years" on the site changed
to seven: meta descriptions and titles, the About text, the landing pages, `/en`,
and two rows in the database (`site_content.home_about`, the `web-design` hub's
meta description). The number goes up by hand; nothing computes it.

## The homepage order

Hero, the three figures, the work, "אני רז", and only then the AI showreel and
the free-video offer; `/en` mirrors it. Raz approved this on 2026-12-23 after it
had first been done without asking and reverted. The same approval covered four
baseline fixes: HSTS, `Permissions-Policy` and COOP in `vercel.json` (HSTS
without `includeSubDomains`, COOP as `same-origin-allow-popups`, both chosen to
be safe for subdomains and popups nobody has audited), the middle dot in the 404
pages, `noindex` on both thank-you pages, and a 44px menu button.

## The baseline on the demo sites

`liv-clinic` and `lohet` carry the site baseline from `.claude/skills/site-baseline`.
`zrima` does not: Raz asked for those two only (2026-12-23). The main site is the
reference the skill was written from, so the skill is never "applied" back to it.

- **`demo-sites/_base/` is the source.** `base.css` and `base.js` (skip link,
  accessibility menu, mobile menu, lead form with consent and honeypot, footer,
  legal page shell) and `build.py`, which writes each site's privacy, terms,
  cookies, accessibility, thank-you and 404 pages, its `vercel.json`, its copy of
  the two base files, and the footer between the `base:footer` markers in
  `index.html`. Edit there and run `python3 demo-sites/_base/build.py`; never edit
  a generated page or a copied `base.*`.
- **A site sets its look through `--b-*` variables** at the end of its own
  `style.css`. A rule there that must beat `base.css` needs more specificity,
  because `base.css` loads second.
- **No cookie banner, on purpose.** The demo sites measure nothing and write no
  cookies, and the skill says such a site gets no banner. The cookies page says so
  and lists the one key the code writes, `<site>-a11y`.
- **Deliberately not done, with the reason:** no JSON-LD, canonical, sitemap or
  robots.txt (the sites are `noindex` and have no domain); no analytics events;
  no `/en`; the legal pages point to Made by RAZ's contact page because a
  fictional business has no address of its own.
- **The accessibility statements quote a real axe run** (WCAG 2 A and AA, desktop
  width, 2026-12-23), stored in `_base/axe-results.json`. axe is not a dependency:
  it was fetched with `npm pack axe-core` into a scratch folder and loaded into
  the local page. Re-run it before changing the date. Scroll-driven text must be
  at rest when it runs, or mid-transition colours show up as contrast failures.
- **Text enlargement uses `zoom` on `body`**, because the demo sites size type in
  pixels and a root font-size change would do nothing.

## The order flow on the burger demo

`demo-sites/lohet/order.js`: cart, details, payment, delivery tracking and a
receipt that prints out of a slot. Raz asked for the full experience including
payment. It is a simulation and says so on every step.

- **There are no card fields.** Payment shows one fixed demo card. A demo that
  accepted a typed card number would be collecting payment details under a false
  pretence, so do not add inputs there.
- **Nothing is stored or sent.** The order lives in page memory; no storage key,
  no request. If that changes, the privacy and cookies pages change with it.
- **Every item can be added, sides included**, and what is added shows up: it
  pops to the middle of the screen and flies into a floating tray. Burgers use
  their own photo; sides, the tracker stations and the scooter are SVG drawn in
  `order.js` (`IC`). Nothing there was generated with a paid tool, so a new side
  needs a new drawing, not an image request.
- **The scooter carries the site's own logo pill**, and the tracker is stations
  with a scooter riding between them. Raz rejected a plain dot on a bar.
- **The footer credit is the real Made by RAZ wordmark**, read by `build.py` from
  `src/components/icons/Wordmark.tsx`. Raz rejected the credit as small text:
  "not prominent enough, and not the logo".
- The tracker runs on timers (about 25 seconds) and the receipt uses a stepped
  ease so the paper advances in jerks like a thermal printer.

## Liv, the clinic demo

- **The logo is the serif one.** Raz picked the footer's Frank Ruhl Libre wordmark
  over the header's on 2026-12-23, and was unhappy when a font change for the body
  text quietly swapped it for IBM Plex. Body text is IBM Plex Sans Hebrew; the
  word "Liv" in the header, the footer and the menu stays Frank Ruhl Libre. A font
  change to one must not touch the other.
- **Mobile header order is his:** menu on the right, logo centred, the booking
  button on the left.
- **A page that overflows to the left looks fine to `scrollWidth`.** In RTL the
  booking widget was 1024px wide on a 375px phone and `scrollWidth - innerWidth`
  still read 0, because the excess sits at negative x. The cause was a `1fr` grid
  column holding a horizontally scrolling row; `1fr` means `minmax(auto,1fr)` and
  grows to its widest child. Use `minmax(0,1fr)`, and check widths by comparing
  element rectangles to the viewport, not by the page's scroll width.
- **Nothing that carries content waits on a scroll animation to become visible on
  a phone.** The treatment steps were hidden until a GSAP trigger fired, and on
  his phone they never showed. They now use an observer plus a plain scroll check,
  and are visible with no script at all.

- **The clinic's blog articles are full length** (Raz, 12-23: "not ready for SEO, terribly short", at about 160 words each). They live in `demo-sites/_base/liv_posts.py`, 760 words or more each, measured by `words()` in `liv_pages.py`, with a three-line summary on top, lists, links to the treatment pages and questions at the end. The body carries no `data-rise`: an article must read with no script.
- **The accessibility button wears the site's own colours** (Raz, 12-23): dark green with the pink icon on both demo sites, set per site in its `style.css`, not the default blue from `base.css`.
- **The menu's close mark is drawn with two bars,** not the ✕ character, which sat off centre in its circle in every font tried.

- **The home page's H1 says what the place is** (Raz, 12-23: the poetic line was "unclear and not fit for SEO"). It reads "אסתטיקה רפואית בתל אביב, בלי הגזמות"; the tagline "עור שנראה כמו שלך, ביום טוב" opens the paragraph under it. A demo's H1 is the search phrase first, as on the main site's guides.
- **A card that opens has to say so.** The four "שלא נתפשר עליהם" cards carry a round plus that becomes a minus on the open one, and a one-line hint above them. Raz could not tell they opened.

- **On a touch screen no image moves or scales with the scroll position** (Raz, 12-23: "the pictures jump while scrolling, all over the site"). A phone scrolls apart from the script, so a scrubbed scale or parallax on a picture arrives a frame late and reads as jumping. `fine` (`(hover: hover) and (pointer: fine)`) gates every scroll-linked motion in `main.js` and `site.js`; on touch a picture only settles once as it enters. Hover zooms are inside `@media(hover:hover)`. The same rule belongs on any site built from this base.
- **The hero's last line is "אצל רופאת עור".** "בלי הגזמות" was tried there and Raz did not like it; do not bring it back into the heading.

- **A scroll reveal hides its element at load, never at the moment it enters the screen.** `gsap.from` inside a `ScrollTrigger.batch` `onEnter` lets the element paint, then hides it, then fades it back. In Raz's screen recording of 12-23 the blog picture is on screen for five frames and gone on the sixth; that was the "jumping", and removing the parallax the round before did not touch it. The fix is `gsap.set` for the hidden state up front and `gsap.to` on enter, in `main.js` (`.rv`) and `site.js` (`[data-rise]`). One entrance per element as well: `.quote.rv` carried two and sat at a tenth of its opacity for a second before snapping in.
- **When he sends a screen recording, measure it before guessing.** `ffmpeg` contact sheets show where to look; small gray frames and a row-profile match between consecutive frames give the scroll distance per frame, and what is left over after undoing the scroll is the thing that moved. The first fix here was written without the recording and missed.

## Putting a demo site on its own domain

Both demo sites are built to go live from one setting. In `demo-sites/_base/build.py`
each site has `domain=None, live=False`. Set `domain` and the build writes the
canonical tags, Open Graph, `llms.txt` and a blocking `robots.txt`; set
`live=True` as well and it opens indexing, writes `sitemap.xml` and drops the
`noindex` header. `DRY_DOMAIN=example.test python3 demo-sites/_base/build.py`
previews that output without changing the setting; run the build again without
it afterwards.

- **Search engines are told the truth.** On the page the site reads like a real
  business, which is what Raz wants a client to feel. In search it is described
  as what it is: the live title and description say concept site by Made by RAZ,
  the structured data is `CreativeWork` with Made by RAZ as creator, and
  `llms.txt` says nobody can order or book there. There is deliberately no
  `Restaurant`, `LocalBusiness`, `Review` or `FAQPage` markup, because the
  address, the reviews and the prices are invented. Someone searching for a
  burger in Tel Aviv must not be sent to a restaurant that does not exist.
- **The security headers only exist on Vercel.** `vercel.json` carries the CSP,
  HSTS and the rest; GitHub Pages ignores that file. A site on its own domain
  should be a Vercel project for that reason.
- **URLs keep `.html`.** `cleanUrls` is off so the canonical address is the same
  file on both hosts.
- **Accessibility is checked on every page at two widths**, by loading each page
  in a frame and running axe in it. The result is written by hand into
  `_base/axe-results.json`, which the accessibility statement prints.

**No "אתר קונספט" in a demo site's `<title>`** (Raz, 12-24): it is what Google prints as
the headline, and he wants people to click through and reach his studio from there. The
disclosure stays where it is, in the footer line, the description, the structured data and
under every form. Do not remove it from those.

**What his first pinned notes on Liv said (12-24), as rules for the next demo site.**
The page runs full width: `--wrap` is the viewport minus a fluid gutter, not a 1240px
column, and the footer follows it. No blur on anything that holds text: the stacked
step cards blurred as they were covered and he read the whole section as out of focus.
A control does not change position when its card opens. Motion he calls too fast gets
double the duration, not a small trim. Testimonials are one endless row of equal-height
cards, not a staggered grid. A hint line explaining how a component works gets deleted;
the component has to say it itself. The footer wordmark is half of what `base.css` gives.
And a running strip needs `direction:ltr` on the **box**, not only on the track: in an RTL
page the track is pinned to the right edge, so moving it left opens a gap and the loop
visibly ends. That bug shipped once after being called fixed, because it was checked by
reading the code and not by measuring where the track sits.

**How Raz gives notes on a demo site.** He does not want to list fixes in chat; he wants
to point at the thing. The marking mode is **off by default**: he used it for three rounds
on 12-24 and then asked for it to come off the sites. To run another round, set
`NOTES = True` in `build.py`, build, publish, and set it back when he is done. While it is
on, any page opened with `#notes` turns on the mode (`demo-sites/_base/notes.js`, loaded
only then, so a visitor never fetches it): סימון, tap the spot, type the note, and a numbered pin stays there. The mode
follows him from page to page until יציאה. העתקה copies every note as text, with the
page, the viewport width, a selector and the element's text, and he pastes that into the
chat: nothing is sent anywhere, because a public write path on a demo site is not worth
having. Read the selector as a pointer into the source, not as something to trust blindly.
A new demo site gets this from the build; send him the link with `#notes` on it.

**Where the domains stand (12-24).** `lohet.site` and `livclinic.site` are registered in
the Vercel team, $1.49 each for the first year, with **auto-renew off**: the renewal is $27
a year, so they expire on 2027-12-24 unless Raz decides otherwise. Each is attached to its
own project (`lohet-burger`, `liv-clinic`), `www` redirects 308 to the apex, and `build.py`
has `domain` set and `live=True`, so robots, the sitemap and the canonical are on the
domain and indexing is open. The projects are linked to the sites' own GitHub repositories,
not to this one, so a push here spends no deployments on them. **Both are live since
12-24, about 10:10**: home 200, robots and sitemap 200, `www` 308 to the apex, the security
headers from `vercel.json` served, fonts, images and GSAP loading in a real browser. The
first deployment had been refused under the 100-a-day limit on the hobby plan, and a
refused deployment is not retried: the limit cleared within about a day, and one
`create_deployment` per project from the Vercel connector (`gitSource` pointing at the
site's repository, `target: production`) got them through with no new push. From here a
`publish.sh` push deploys by itself. Still to do: the Search Console TXT record through
Vercel DNS, as on the real-estate sites.

**Both are in the portfolio (12-24)**, at his word: `projects` rows `lohet-burger` and
`liv-clinic`, `concept = true`, industries `אוכל` and `טיפוח ויופי`, pictures in
`public/images/projects/<slug>/` (a 1920x1080 cover and seven 1600x1200 screens, the shape
the tower's row has). The screens are headless Chrome against the live domain, one page
per shot. Two things made them usable: `--virtual-time-budget` does not run GSAP to the
end, so a site with scroll or entrance animation is shot with
`--force-prefers-reduced-motion`, which the demo sites honour by showing everything at
once; and a shot is of the top of a page only, because anything below the fold is still
hidden by its reveal. Count the pages and the articles before writing a number into a
project's results: the first draft said six articles where there are three.

**Deploy the pictures first, insert the row second.** On 12-24 it was done the other way
round: the row is live the moment it is inserted, the pictures only after a build, and a
404 here is served with `max-age=14400`. Raz opened the site in that gap and his phone kept
the broken pictures after the files were up. The cure is a new address, `?v=2` on
`thumb_image` and every `gallery` url of the two rows, which needs no deploy.
The registrant details for a domain purchase are the same on every call and are in the
memory note `domain-registrant-details`, never in this file: this repository is public.
A session that needs them and does not find them should search the transcripts for an
earlier `buy_domain` call before asking Raz, who has had to repeat them once already.

## The burger site's inner pages

`demo-sites/_base/lohet_pages.py` generates Lohet's branch, FAQ, allergens, club,
events and careers pages; `build.py` wraps each in the shared inner-page shell.
Edit the module and run `python3 demo-sites/_base/build.py`, never the HTML.

- **No phone number and no WhatsApp button.** The business is fictional, and an
  invented number may belong to a real person. This is why the site has no
  click-to-call and no WhatsApp, not an oversight.
- **The branch map is drawn, not embedded.** Raz asked for a real Google map or
  one that looks like theirs. The street is fictional (checked: no such street in
  Tel Aviv), so a real embed has nowhere to drop the pin, and it would also bring
  Google cookies onto a site whose cookie page says there are none. `_map()` in
  `lohet_pages.py` draws the same look in SVG; `pages.js` adds zoom and drag. A
  real embed needs a real address first, which is Raz's call.
- **Forms send nothing, and cannot leak.** The send control is `type="button"`,
  so even with JavaScript off no field value is ever submitted into the page URL.
  `pages.js` validates, shows the confirmation, and keeps nothing.
- **The floating order button is mobile only.** On the home page it is the cart
  itself (`#cart` in `order.js`): "להתחיל הזמנה" when empty, "לתשלום" with the
  count and total once something is in. Inner pages carry a plain link, `.lo-fab`.
  Both leave 76px on the left for the accessibility button.

## The burger opens into real ingredients

`demo-sites/lohet/builder.js` ("מה יש בפנים?") holds the state of one burger and
draws it two ways. A burger whose every ingredient has a photo in
`demo-sites/lohet/img/parts/` is built from those photos, stacked; all four
burgers on the menu are. The drawn CSS discs that rotate in 3D remain only as
the fallback for a future burger with an ingredient not yet shot. Tapping an
ingredient on the photo burger takes it out, the list beside it does the same.

- **Photos, not 3D models.** A real WebGL version was built first, from
  image-to-3D models (38 Higgsfield credits each). Raz rejected it twice on
  2026-12-23 as unnatural: the generated meshes read as plastic and the cheese as
  a board, whatever the lighting. The same ingredient photos, cut out and
  stacked in 2D, read as a real burger at once. Do not go back to models for food.
- **One photo per ingredient, not per burger.** A bun, a patty or a slice of
  cheese is shot once and reused by every burger that has it. `PHOTO` in
  `builder.js` is the list; a new burger needs only what it does not share.
- **How a photo is made.** One ingredient alone, studio light, three-quarter
  view from slightly above, plain light grey background (Higgsfield image, under
  1 credit). The background is cut locally with macOS Vision subject lifting
  (`VNGenerateForegroundInstanceMaskRequest`, a twenty-line Swift script), which
  costs nothing, then resized to 720px WebP with `sharp`.
- **The photos do not share a camera angle**, so each entry in `PHOTO` carries
  `s`, a vertical squash that brings its ellipse to the same depth (`TILT`), and
  `t`, how much it raises the stack. Tune those two by eye for a new ingredient.
- **The preview pane lies about timing here.** It throttles animation while
  hidden, so a screenshot taken seconds after opening a burger can still show it
  closed. Force every non-repeating tween to `progress(1)` a few times, 250 ms
  apart, before judging the open state.

## Taking a site public

`.claude/skills/site-launch` is the whole sequence (domain, audit, going live, portfolio card),
written on 2026-12-24 at Raz's request so that he never has to list the steps again.

Kaara (the dog food store) is `keara.site`, bought 2026-12-24 for $1.49, expires 2027-12-24,
auto-renew off. Its row in `projects` is `kaara`. Johnny's head in the hero moves along one
film in one order, whole frames only: the shoot cut his face to the lower right, so there he
looks straight ahead.
