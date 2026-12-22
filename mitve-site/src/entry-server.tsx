import { renderToString } from "react-dom/server"
import { App } from "./App"
import { PROJECTS, t } from "./lib/data"
import { metaFor, routes } from "./lib/meta"
import { setServerPath } from "./lib/router"
import { SITE, TOWER } from "./lib/site"

/** Used by scripts/prerender.mjs only: each page as HTML, in Hebrew */
export function render(path: string) {
  setServerPath(path)
  return renderToString(<App />)
}
export const projects = () => PROJECTS.map((p) => ({ slug: p.slug, name: t(p.name), city: t(p.city), line: t(p.line) }))
export { metaFor, routes, SITE, TOWER }
