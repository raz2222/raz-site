import { LightboxHost } from "./components/Lightbox"
import { useEffect } from "react"
import { A11yMenu, FloatingCta, StorageNotice } from "./components/Assist"
import { Footer } from "./components/Footer"
import { Header } from "./components/Header"
import { Btn } from "./components/ui"
import { project } from "./lib/data"
import { L, setPageTitle } from "./lib/i18n"
import { applyMeta } from "./lib/meta"
import { usePath } from "./lib/router"
import { About } from "./pages/About"
import { Apartment } from "./pages/Apartment"
import { Apartments } from "./pages/Apartments"
import { Faq } from "./pages/Faq"
import { Process } from "./pages/Process"
import { Updates } from "./pages/Updates"
import { Contact } from "./pages/Contact"
import { Home } from "./pages/Home"
import { Legal } from "./pages/Legal"
import { Project } from "./pages/Project"
import { Projects } from "./pages/Projects"

function NotFound() {
  useEffect(() => setPageTitle(L("העמוד לא נמצא", "Page not found")), [])
  return (
    <div className="wrap flex min-h-[80dvh] flex-col items-start justify-center pt-24">
      <p className="label">404</p>
      <h1 className="display h1 mt-6 max-w-[12ch]">{L("הקו הזה לא מוביל לשום מקום", "This line leads nowhere")}</h1>
      <div className="mt-10">
        <Btn to="/">{L("לדף הבית", "Back home")}</Btn>
      </div>
    </div>
  )
}

function Route({ path }: { path: string }) {
  const parts = path.replace(/\/+$/, "").split("/").filter(Boolean)
  if (parts.length === 0) return <Home />
  const [a, b, c] = parts
  if (a === "projects") {
    if (!b) return <Projects />
    const p = project(b)
    if (!p) return <NotFound />
    if (!c) return <Project key={p.slug} p={p} />
    const t = p.types.find((x) => x.slug === c)
    return t ? <Apartment key={`${p.slug}/${c}`} p={p} a={t} /> : <NotFound />
  }
  if (parts.length === 1) {
    if (a === "about") return <About />
    if (a === "apartments") return <Apartments />
    if (a === "process") return <Process />
    if (a === "updates") return <Updates />
    if (a === "faq") return <Faq />
    if (a === "contact") return <Contact />
    if (a === "privacy" || a === "terms" || a === "accessibility") return <Legal doc={a} />
  }
  return <NotFound />
}

export function App() {
  const path = usePath()
  // after the page has named itself (a parent's effect runs last)
  useEffect(() => applyMeta(path), [path])
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        {L("דילוג לתוכן", "Skip to content")}
      </a>
      <Header />
      <main id="main">
        <Route path={path} />
      </main>
      <Footer />
      <FloatingCta />
      <StorageNotice />
      <A11yMenu />
      <LightboxHost />
    </>
  )
}
