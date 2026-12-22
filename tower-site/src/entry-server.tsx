import { renderToString } from "react-dom/server"
import { App } from "./App"
import { META } from "./lib/i18n"
import { SITE } from "./lib/site"

/** Used by scripts/prerender.mjs only: the page as HTML, in Hebrew */
export const render = () => renderToString(<App />)
export const meta = META.he
export { SITE }
