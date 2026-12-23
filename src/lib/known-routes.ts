import { match } from "path-to-regexp"

// Mirrors vercel.json's rewrite whitelist exactly (kept in sync by
// tests/vercel-routes.test.mjs). middleware.ts uses this to serve a real,
// markdown 404 for genuinely unknown paths: Vercel's implicit
// 404.html-fallback convention returns a real 404 status, but does not
// apply the custom Content-Type/X-Robots-Tag headers configured for it in
// vercel.json (verified against a live deployment), so middleware handles
// the response directly instead for the "full credit" markdown-body bonus.
export const KNOWN_ROUTE_PATTERNS = [
  // A storyboard page from the control tower, served on this domain so the
  // link a prospect gets is madebyraz.co.il (Raz, 2026-10-11). Not indexed
  // (X-Robots-Tag in vercel.json, robots noindex on the page itself).
  "/c/:brand",
  "/",
  "/gift",
  "/recipe/serve",
  "/work",
  "/work/serve",
  "/work/:slug",
  "/experiments",
  "/faq",
  "/guides",
  "/guides/:slug",
  "/tutorials",
  "/tutorials/serve",
  "/tutorials/:slug",
  "/services",
  "/services/web-design",
  "/services/ai-content",
  "/services/automation",
  "/services/:hubSlug/:subSlug",
  "/ai-creative",
  "/web-development",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/cookies",
  "/accessibility",
  "/thank-you",
  "/en/thank-you",
  "/tools",
  "/en",
  "/en/services",
  "/en/contact",
  "/en/faq",
  "/en/about",
  "/en/work",
  "/en/work/:slug",
  "/en/guides",
  "/en/guides/:slug",
  "/en/experiments",
  "/en/services/web-design",
  "/en/services/ai-content",
  "/en/services/automation",
  "/en/services/:hubSlug/:subSlug",
  "/admin",
  "/admin/clients",
  "/admin/clients/:id",
  "/admin/price-book",
  "/admin/business",
  "/admin/ai-experience",
  "/admin/quotes",
  "/admin/quotes/:id",
  "/admin/contracts",
  "/admin/contracts/:id",
  "/admin/tools",
  "/admin/tower",
  "/admin/social",
  "/admin/calls",
  "/admin/calls/:id",
  "/admin/services",
  "/admin/projects",
  "/admin/guides",
  "/admin/faq",
  "/admin/pages",
  "/portal",
  "/portal/quote/:id",
  "/portal/contract/:id",
]

const matchers = KNOWN_ROUTE_PATTERNS.map((pattern) => match(pattern, { end: true }))

export function isKnownRoute(pathname: string): boolean {
  return matchers.some((m) => m(pathname) !== false)
}

// Files the control tower's storyboard page loads (its images under /review
// and its scripts under /_next), proxied from the tower by vercel.json. They
// all end in a file extension, which middleware.ts lets through before any
// route check, so they are not routes - but vercel.json's rewrite sources must
// still all be accounted for (tests/vercel-routes.test.mjs).
export const PROXIED_FILE_SOURCES = ["/review/:path*", "/_next/:path*"]

