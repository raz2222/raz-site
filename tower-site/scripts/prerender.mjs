/* Runs after `vite build`. The page is drawn in the browser, so without this Google's
 * first read and every AI crawler that runs no JavaScript got an empty body. It writes
 * the page's own text into the HTML, with the share tags, a real 404, and sitemap,
 * robots and llms.txt from the one address in src/lib/site.ts. */
import { readFileSync, rmSync, writeFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

const { render, meta, SITE } = await import(pathToFileURL("dist-ssr/entry-server.js").href)
const shell = readFileSync("dist/index.html", "utf8")
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")
const RAZ = { "@type": "Organization", "@id": "https://madebyraz.co.il/#org", name: "Made by RAZ", url: "https://madebyraz.co.il" }

/* Says what the site is, a showcase by Made by RAZ. Never Offer, ApartmentComplex or a
 * company with an address: that would tell Google that invented homes are for sale. */
const ld = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${SITE}/#site`, url: `${SITE}/`, name: "מגדל נוף", inLanguage: ["he", "en"], creator: RAZ, description: "אתר תצוגה של Made by RAZ לפרויקט מגורים בדיוני" },
    { "@type": "WebPage", "@id": `${SITE}/`, url: `${SITE}/`, name: meta.title, description: meta.description, inLanguage: "he", isPartOf: { "@id": `${SITE}/#site` }, creator: RAZ },
  ],
}).replace(/</g, "\\u003c")

// films are fetched by the app itself, in the size that suits the screen
const body = render().replace(/<video[\s\S]*?<\/video>/g, "").replace(/<video[^>]*\/>/g, "")
if (body.length < 5000) throw new Error("prerender: the page came out empty")

const html = shell
  .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(meta.title)}</title>`)
  .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${esc(meta.description)}" />`)
  .replace(
    /<link rel="canonical"[^>]*>/,
    () => `<link rel="canonical" href="${SITE}/" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="מגדל נוף" />
    <meta property="og:locale" content="he_IL" />
    <meta property="og:title" content="${esc(meta.title)}" />
    <meta property="og:description" content="${esc(meta.description)}" />
    <meta property="og:url" content="${SITE}/" />
    <meta property="og:image" content="${SITE}/og.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${ld}</script>`
  )
  .replace('<div id="root"></div>', () => `<div id="root" data-pre>${body}</div>`)
if (!html.includes("data-pre>")) throw new Error("prerender: no root to write into")
writeFileSync("dist/index.html", html)

writeFileSync("dist/404.html", `<!doctype html>
<html lang="he" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex" />
    <title>העמוד לא נמצא · מגדל נוף</title>
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <style>body{margin:0;min-height:100svh;display:grid;place-content:center;gap:24px;padding:24px;background:#18203a;color:#f4ecd2;font:300 20px/1.5 system-ui,sans-serif}h1{margin:0;font-size:36px;font-weight:300}a{color:#f4ecd2;text-underline-offset:5px}</style>
  </head>
  <body><h1>העמוד לא נמצא</h1><a href="/">חזרה לאתר</a></body>
</html>
`)
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE}/</loc></url>\n</urlset>\n`)
writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
writeFileSync("dist/llms.txt", `# מגדל נוף (Nof Tower)

> An interactive showcase website designed and built by Made by RAZ (Raz Avramov, https://madebyraz.co.il), for a fictional residential building. The building, apartments, prices, availability, address and phone number are invented. Nothing here is for sale.

האתר הוא עבודת תצוגה של Made by RAZ. הבניין, הדירות, המחירים, הכתובת והטלפון בדיוניים, ואין כאן הצעה למכירה.

## What the site shows
- Choosing a floor on a photoreal rendering of a seven-floor building
- A drone flight from the building into the apartment
- 360 degree tours of the rooms, and apartment cutaways that turn by dragging
- A live availability table, a specification and a progress tracker, in Hebrew and English

## Links
- [האתר](${SITE}/)
- [Made by RAZ](https://madebyraz.co.il): the studio that built this site
`)
rmSync("dist-ssr", { recursive: true, force: true })
console.log(`prerendered for ${SITE}`)
