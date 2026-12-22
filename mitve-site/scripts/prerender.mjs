/* Runs after `vite build`. The site is drawn in the browser, so without this every
 * address served the same empty page: Google saw one title for all of them, and an
 * AI crawler that runs no JavaScript saw nothing. It writes each page as a file with
 * its own text and head, a real 404, and sitemap, robots and llms.txt from the same list. */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname } from "node:path"
import { pathToFileURL } from "node:url"

const { render, metaFor, routes, projects, SITE, TOWER } = await import(pathToFileURL("dist-ssr/entry-server.js").href)
const shell = readFileSync("dist/index.html", "utf8")
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")
const RAZ = { "@type": "Organization", "@id": "https://madebyraz.co.il/#org", name: "Made by RAZ", url: "https://madebyraz.co.il" }

/* Says what the site is, a showcase by Made by RAZ. Never Offer, RealEstateListing or
 * a company with an address: that would tell Google that invented homes are for sale. */
const ld = (path, m) => {
  const url = SITE + path
  const graph = [
    { "@type": "WebSite", "@id": `${SITE}/#site`, url: `${SITE}/`, name: "מתווה", inLanguage: ["he", "en"], creator: RAZ, description: "אתר תצוגה של Made by RAZ לחברת ייזום ובנייה בדיונית" },
    { "@type": "WebPage", "@id": url, url, name: m.title, description: m.description, inLanguage: "he", isPartOf: { "@id": `${SITE}/#site` }, creator: RAZ },
  ]
  if (m.crumbs.length)
    graph.push({ "@type": "BreadcrumbList", itemListElement: [["ראשי", "/"], ...m.crumbs].map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + p })) })
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")
}

function page(path, m) {
  const url = SITE + path
  // films are fetched by the app itself, in the size that suits the screen; the map only when it is reached
  const body = render(path).replace(/<video[\s\S]*?<\/video>/g, "").replace(/<iframe[\s\S]*?<\/iframe>/g, "")
  const head = m.found
    ? `<link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="מתווה" />
    <meta property="og:locale" content="he_IL" />
    <meta property="og:title" content="${esc(m.title)}" />
    <meta property="og:description" content="${esc(m.description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${SITE}/og/${m.image}.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${ld(path, m)}</script>`
    : `<meta name="robots" content="noindex" />`
  let html = shell
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(m.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${esc(m.description)}" />`)
    .replace(/<link rel="canonical"[^>]*>/, () => head)
    .replace('<div id="root"></div>', () => `<div id="root" data-pre>${body}</div>`)
  if (path !== "/") html = html.replace(/\s*<link rel="preload" as="image"[^>]*>/, "")
  if (!html.includes("data-pre>") || body.length < 2000) throw new Error(`prerender: ${path} came out empty`)
  return html
}

const write = (file, s) => {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, s)
}
const list = routes()
const titles = new Set()
for (const r of list) {
  const m = metaFor(r)
  if (!m.found || titles.has(m.title)) throw new Error(`prerender: ${r} has no title of its own`)
  titles.add(m.title)
  write(r === "/" ? "dist/index.html" : `dist${r}.html`, page(r, m))
}
write("dist/404.html", page("/404", metaFor("/404")))

write("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map((r) => `  <url><loc>${SITE}${r}</loc></url>`).join("\n")}\n</urlset>\n`)
write("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
write(
  "dist/llms.txt",
  `# מתווה (Mitve)

> A showcase website designed and built by Made by RAZ (Raz Avramov, https://madebyraz.co.il), for a fictional Israeli residential developer. The company, projects, homes, prices and addresses are invented. Nothing here is for sale.

האתר הוא עבודת תצוגה של Made by RAZ. החברה, הפרויקטים, הדירות, המחירים והכתובות בדיוניים, ואין כאן הצעה למכירה.

## Projects shown
${projects().map((p) => `- [${p.name}, ${p.city}](${SITE}/projects/${p.slug}): ${p.line}`).join("\n")}

## Pages
${["/projects", "/apartments", "/process", "/faq", "/about", "/terms"].map((r) => `- [${metaFor(r).crumbs[0][0]}](${SITE}${r}): ${metaFor(r).description}`).join("\n")}

## Related
- [מגדל נוף](${TOWER}): an interactive site for one of the projects, also by Made by RAZ
- [Made by RAZ](https://madebyraz.co.il): the studio that built this site
`
)
rmSync("dist-ssr", { recursive: true, force: true })
console.log(`prerendered ${list.length} pages for ${SITE}`)
