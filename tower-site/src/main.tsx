import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { noOrphans } from "@/lib/noOrphans"
import "./index.css"
import { App } from "./App"
import { useLang } from "./lib/i18n"
import { ReviewLayer, reviewOn } from "./components/ReviewLayer"

/** A language switch remounts the app, so every `L()` call runs again. */
function Root() {
  const lang = useLang()
  return (
    <>
      <App key={lang} />
      {reviewOn && <ReviewLayer key={`r${lang}`} />}
    </>
  )
}

/* the HTML the build wrote is for crawlers and for a browser without script; the app
 * draws the page afresh, so its opening shot and a saved English start clean */
const root = document.getElementById("root")!
root.textContent = ""
root.removeAttribute("data-pre")
createRoot(root).render(
  <StrictMode>
    <Root />
  </StrictMode>
)
noOrphans()
