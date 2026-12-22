import { useSyncExternalStore } from "react"

/** Two languages, one function. `L("עברית", "English")` returns the string for
 * the current language. It is a plain function, not a hook: `main.tsx` renders
 * `<App key={lang} />`, so a switch remounts the app and every call runs again.
 * Module scope does not run again, so a constant holding text must be a
 * function (see `nav()` in Header.tsx). */
export type Lang = "he" | "en"

const KEY = "mitve-lang"
const isLang = (x: unknown): x is Lang => x === "he" || x === "en"

const META: Record<Lang, { title: string; description: string }> = {
  he: {
    title: "מתווה · ייזום ובנייה",
    description: "מתווה · חברת ייזום ובנייה. פרויקטים למגורים, תוכניות דירות, מפרט ותיאום פגישה.",
  },
  en: {
    title: "Mitve · Development & Construction",
    description: "Mitve · a residential development company. Projects, apartment plans, specifications and visits.",
  },
}

function initial(): Lang {
  if (typeof window === "undefined") return "he"
  try {
    const q = new URLSearchParams(location.search).get("lang")
    if (isLang(q)) return q
    const saved = localStorage.getItem(KEY)
    if (isLang(saved)) return saved
  } catch {
    /* storage can be blocked; fall through to Hebrew */
  }
  // Hebrew first, whatever the browser's language (Raz, 2026-12-21: the
  // audience is Israeli, and many Israeli phones run in English). English
  // only by ?lang=en or by the visitor's own switch.
  return "he"
}

let current: Lang = initial()
let pageTitle = ""
/** each page names itself; the company name follows */
export function setPageTitle(t: string) {
  pageTitle = t
  apply(current)
}
const subs = new Set<() => void>()

function apply(lang: Lang) {
  if (typeof document === "undefined") return
  const root = document.documentElement
  root.lang = lang
  root.dir = lang === "he" ? "rtl" : "ltr"
  document.title = pageTitle ? `${pageTitle} · ${META[lang].title}` : META[lang].title
  document.querySelector('meta[name="description"]')?.setAttribute("content", META[lang].description)
  // every route is its own page to a crawler: the canonical follows the path, never "/" for all
  document.querySelector('link[rel="canonical"]')?.setAttribute("href", "https://mitve-site.vercel.app" + location.pathname)
}
apply(current)

export const getLang = (): Lang => current

export function setLang(lang: Lang) {
  if (lang === current) return
  current = lang
  try {
    localStorage.setItem(KEY, lang)
    // an address that names a language would win over the choice on reload
    const url = new URL(location.href)
    if (url.searchParams.has("lang")) {
      url.searchParams.set("lang", lang)
      history.replaceState(null, "", url)
    }
  } catch {
    /* the choice still holds for this visit */
  }
  apply(lang)
  subs.forEach((f) => f())
}

export const L = (he: string, en: string): string => (current === "he" ? he : en)

const subscribe = (f: () => void) => {
  subs.add(f)
  return () => subs.delete(f)
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, getLang)
}
