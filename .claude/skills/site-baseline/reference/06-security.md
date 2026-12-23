# Security

This file covers what every site carries from day one: response headers, the
content security policy, the public write path, and what stays out of a public
repository.

**The full abuse and cost audit is a separate skill and is not repeated here:**
`.claude/skills/ship-safe/SKILL.md` (a copy also lives at
`~/.claude/skills/ship-safe/SKILL.md`; the two have drifted slightly, so read
both until they are reconciled). Run it before a site is reachable and again
whenever a public endpoint, form or write path is added. Its record for the
main site is the section "What stands between these endpoints and the
internet" in the repository's `CLAUDE.md`, with the second and third passes
under it.

## What the main site does

Evidence: `vercel.json`, `tower-site/vercel.json`, `mitve-site/vercel.json`,
`middleware.ts`, `api/_lib/rate-limit.ts`, `api/notify-lead.ts`,
`src/components/HoneypotField.tsx`, `src/lib/cspHashes.test.ts`,
`tests/vercel-routes.test.mjs`, `public/robots.txt`, `.gitignore`.

### Headers

Three `vercel.json` files, two levels of strictness. The two sibling sites are
stricter than the main one.

| Header | Main site | tower-site and mitve-site |
|---|---|---|
| `X-Content-Type-Options: nosniff` | yes | yes |
| `X-Frame-Options: DENY` | yes | yes |
| `Referrer-Policy: strict-origin-when-cross-origin` | yes | yes |
| `Content-Security-Policy` | yes | yes, tighter |
| `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` | **not present** | yes |
| `Permissions-Policy` (camera, microphone, geolocation, payment, usb and others off) | **not present** | yes |
| `Cross-Origin-Opener-Policy: same-origin` | **not present** | yes |

The main site sits behind Cloudflare, which may add HSTS at the edge. That
could not be verified from the repository.

### Content security policy

Main site, in outline: `default-src 'self'`; `script-src 'self'` plus two
SHA-256 hashes for the two inline scripts in `index.html` plus the two
analytics hosts; `style-src 'self' 'unsafe-inline'`; `img-src` and `media-src`
open to `https:`; `connect-src` limited to the database host and the analytics
hosts; `frame-src` limited to the privacy-enhanced video player;
`frame-ancestors 'none'`.

Sibling sites add what the main one lacks: `base-uri 'self'`,
`form-action 'self'`, `object-src 'none'`, `upgrade-insecure-requests`,
`font-src 'self'`, and an `img-src` limited to `'self' data: blob:`. They have
no third-party script host at all.

The properties that matter, which all three share:

- **No `unsafe-inline` in `script-src`.** Inline scripts are allowed by hash.
- **A test ties the hashes to the file.** `cspHashes.test.ts` recomputes the
  hash of every inline script in `index.html` and fails if `vercel.json` does
  not contain it. Without it, an edit to the snippet stops the script in
  production only, with the error in a console nobody has open.
- **`frame-ancestors 'none'`** as well as `X-Frame-Options`.
- JSON-LD blocks are data and need no hash.
- `style-src 'unsafe-inline'` is accepted on all three.

The `CLAUDE.md` audit also records: no `dangerouslySetInnerHTML`, no `eval`,
user text escaped before it reaches an email, `npm audit --omit=dev` at zero.

### Routing and the edge (`middleware.ts`, `vercel.json`)

- **A route whitelist.** `vercel.json` rewrites only known paths to the app,
  `src/lib/known-routes.ts` mirrors it, and a test keeps the two in sync. Any
  other path gets a real **404 status** from the middleware, with
  `X-Robots-Tag: noindex, follow`, instead of a soft 404 that renders the app.
- `/api/` and static files pass straight through.
- Review-only hosts and private link pages get `X-Robots-Tag: noindex`.
- `www` redirects permanently to the bare domain. The sibling sites redirect
  their `*.vercel.app` hostname to the real domain so the deployment URL is
  never a second copy of the site.
- `robots.txt` disallows `/admin` and `/portal`.

### The public write path

The contact form cannot ask anyone to sign in, so it is defended in three
places, because no single one holds:

1. **A database trigger on the leads table**, for the anonymous role only:
   three per address per day, thirty an hour in total. The form writes with a
   publishable key that ships in the bundle, so the limit has to live in the
   database. (Documented in `CLAUDE.md`; the SQL is not in this repository.)
2. **A rate limit on the notification endpoint**: five an hour per address.
   The counter is a database table with RLS on and no policies, read with the
   service key, named by `bucket` so the next endpoint needs no new table. It
   counts the attempt before serving it, and fails open so a broken counter
   cannot take the form down.
3. **A honeypot field** in every form. See [07-forms.md](07-forms.md).

No CAPTCHA, deliberately, until real spam arrives.

### Habits with the database

From the audit record in `CLAUDE.md`:

- RLS on every table. Policies match on identity from the token, never on an id from the URL.
- The service-role key exists only in server functions. The browser bundle
  carries the public URL, the publishable key and the pixel id, nothing else.
- Every endpoint that spends money or sends mail verifies the owner, even if
  its only caller is a screen behind a login.
- Functions in the public schema are revoked from `PUBLIC`, not only from the
  named roles, and the privilege is read back afterwards.
- Never build a URL from a request header (`Host`, `Origin`) without an allowlist.
- Anything that is evidence about the person who wrote it (an IP, a timestamp)
  is written by the server.
- Public storage buckets hold only what is meant to be public.

### What must never be in a public repository

The main repository is public. From `CLAUDE.md` and `.gitignore`:

- `.env` and every key or token. Check the built assets for provider key
  prefixes before a first deploy.
- Private sales material: scripts, objection handling, coaching notes. The
  backup script reads with the publishable key so RLS filters the export too.
- Paid third-party material (course templates, licensed assets).
- Anything a client would not want public: signed documents, client lists,
  phone numbers, notes.
- Paid content of the site's own (a course lesson body).

## The rule for another site

1. Ship the stricter header set on every new site: the four the main site has,
   plus HSTS, `Permissions-Policy` and `Cross-Origin-Opener-Policy`.
2. Start the CSP from the sibling sites' policy and add hosts only as the site
   genuinely needs them. Never add `unsafe-inline` to `script-src`; hash the
   inline snippet and test the hash, or move the script to a file.
3. Unknown paths return a real 404. The platform hostname redirects to the real domain.
4. A static site whose form sends nothing has no write path to defend. The
   moment a form posts anywhere, it gets a honeypot and a server-side limit,
   and ship-safe is run.
5. Keys live in the host's environment settings. Nothing secret in the repository,
   in the bundle, or in a skill.
6. Write what was decided, and why, into the project's own `CLAUDE.md`.

## Snippet: `vercel.json` for a static site

```json
{
  "cleanUrls": true,
  "trailingSlash": false,
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests"
        },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains; preload" },
        {
          "key": "Permissions-Policy",
          "value": "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=(), browsing-topics=()"
        },
        { "key": "Cross-Origin-Opener-Policy", "value": "same-origin" }
      ]
    }
  ],
  "redirects": [
    {
      "source": "/:path*",
      "has": [{ "type": "host", "value": "{{PROJECT}}.vercel.app" }],
      "destination": "{{SITE_URL}}/:path*",
      "statusCode": 308
    }
  ]
}
```

What to add to that CSP, and only when the site uses it:

| The site uses | Add |
|---|---|
| Google Analytics | `script-src https://www.googletagmanager.com` and the hash of the inline consent snippet; `connect-src https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com` |
| Meta Pixel | `script-src https://connect.facebook.net`; `connect-src https://connect.facebook.net https://www.facebook.com`; `img-src https://www.facebook.com` |
| An embedded map | `frame-src https://www.google.com https://maps.google.com` |
| Embedded video | `frame-src https://www.youtube-nocookie.com` |
| A hosted database or API | its exact origin in `connect-src` |
| Images from a CDN | that origin in `img-src` |

Hash an inline script for the policy:

```sh
# the exact text between <script> and </script>, whitespace included
printf '%s' "$SNIPPET" | openssl dgst -sha256 -binary | openssl base64
# then add  'sha256-<output>'  to script-src
```
