import { useEffect, useState } from "react"
import { L } from "@/lib/i18n"
import { Link, usePath } from "@/lib/router"

/* What floats over the page: the accessibility menu, the notice about what the
   browser keeps, and the "book a visit" pill. Both settings live in local storage
   only; the privacy page names these two keys. Same arrangement as the tower site. */

const A11Y = "mitve-a11y"
const NOTICE = "mitve-notice"
type Prefs = { big: boolean; contrast: boolean; still: boolean; links: boolean; readable: boolean }
const NONE: Prefs = { big: false, contrast: false, still: false, links: false, readable: false }

const read = (): Prefs => {
  try {
    return { ...NONE, ...JSON.parse(localStorage.getItem(A11Y) || "{}") }
  } catch {
    return NONE
  }
}

/** true once the visitor has scrolled a screen down, so nothing covers the opening */
function usePast() {
  const [past, setPast] = useState(false)
  useEffect(() => {
    const on = () => setPast(scrollY > innerHeight * 0.9)
    on()
    addEventListener("scroll", on, { passive: true })
    return () => removeEventListener("scroll", on)
  }, [])
  return past
}

export function A11yMenu() {
  const [open, setOpen] = useState(false)
  const [p, setP] = useState<Prefs>(read)

  useEffect(() => {
    const c = document.documentElement.classList
    c.toggle("a11y-big", p.big)
    c.toggle("a11y-contrast", p.contrast)
    c.toggle("a11y-still", p.still)
    c.toggle("a11y-links", p.links)
    c.toggle("a11y-readable", p.readable)
    try {
      if (Object.values(p).some(Boolean)) localStorage.setItem(A11Y, JSON.stringify(p))
      else localStorage.removeItem(A11Y)
    } catch {
      /* private mode: the choice lasts for this visit */
    }
  }, [p])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    addEventListener("keydown", onKey)
    return () => removeEventListener("keydown", onKey)
  }, [open])

  const items: [keyof Prefs, string][] = [
    ["big", L("הגדלת טקסט", "Larger text")],
    ["contrast", L("ניגודיות גבוהה", "High contrast")],
    ["readable", L("גופן קריא", "Readable font")],
    ["links", L("הדגשת קישורים", "Underline links")],
    ["still", L("עצירת אנימציות", "Stop animations")],
  ]

  return (
    <div className="a11y-ui fixed bottom-4 left-4 z-[60] flex flex-row-reverse items-end gap-3 text-[14px]" dir="ltr">
      {open && (
        <div id="a11y-panel" dir={L("rtl", "ltr")} role="group" aria-label={L("התאמות נגישות", "Accessibility options")} className="w-64 rounded-[18px] bg-night p-3 text-paper shadow-[0_20px_60px_-20px_rgb(26_26_24/.6)]">
          <p className="px-2 pb-2 pt-1 font-medium">{L("נגישות", "Accessibility")}</p>
          {items.map(([k, label]) => (
            <button
              key={k}
              type="button"
              aria-pressed={p[k]}
              onClick={() => setP({ ...p, [k]: !p[k] })}
              className={`mb-1 flex min-h-11 w-full items-center justify-between rounded-[12px] px-3 text-start transition-colors ${p[k] ? "bg-gold text-white" : "bg-white/[.06] hover:bg-white/[.12]"}`}
            >
              {label}
              <span aria-hidden>{p[k] ? "✓" : ""}</span>
            </button>
          ))}
          <div className="mt-2 flex items-center justify-between px-2">
            <button type="button" onClick={() => setP(NONE)} className="min-h-11 underline underline-offset-4">
              {L("איפוס", "Reset")}
            </button>
            <Link to="/accessibility" onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center underline underline-offset-4">
              {L("הצהרת נגישות", "Statement")}
            </Link>
          </div>
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="a11y-panel"
        aria-label={L("תפריט נגישות", "Accessibility menu")}
        onClick={() => setOpen(!open)}
        className="grid h-12 w-12 place-items-center rounded-full bg-night text-paper shadow-lg ring-1 ring-white/20 transition-transform active:scale-95"
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="12" cy="4.6" r="1.7" fill="currentColor" stroke="none" />
          <path d="M4.5 8.6c2.6.9 5 1.3 7.5 1.3s4.9-.4 7.5-1.3" />
          <path d="M12 9.9v5.1m0 0-3 5.6m3-5.6 3 5.6" />
        </svg>
      </button>
    </div>
  )
}

/** The call to action that follows the visitor once the opening is behind them.
 * Hidden on the contact page and while the visit form itself is on screen. */
export function FloatingCta() {
  const past = usePast()
  const path = usePath()
  const [formOnScreen, setFormOnScreen] = useState(false)
  useEffect(() => {
    const forms = document.querySelectorAll("form, footer")
    if (!forms.length) return setFormOnScreen(false)
    const io = new IntersectionObserver((es) => setFormOnScreen(es.some((e) => e.isIntersecting)))
    forms.forEach((f) => io.observe(f))
    return () => io.disconnect()
  }, [path])
  const show = past && !formOnScreen && path !== "/contact"
  return (
    <Link
      to={`/contact`}
      aria-hidden={!show}
      tabIndex={show ? 0 : -1}
      className={`a11y-ui fixed bottom-4 left-[76px] z-[59] flex h-12 items-center gap-3 rounded-full bg-gold ps-5 pe-2 text-[15px] font-medium text-white shadow-[0_14px_40px_-12px_rgb(169_134_83/.8)] transition-all duration-500 ease-[var(--ease-out-soft)] hover:bg-[#95743f] ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}
    >
      {L("תיאום פגישה", "Book a visit")}
      <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15">
        <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden className="rtl:-scale-x-100">
          <path d="M4 10h12m-5-5 5 5-5 5" />
        </svg>
      </span>
    </Link>
  )
}

/** While the notice is open it says how much of the bottom of the screen it takes, and the
 * footer grows by that much: at the end of the page it sat on the Made by RAZ credit (Raz, 12-23) */
function liftFooter(el: HTMLElement | null) {
  if (!el) return
  const root = document.documentElement
  const set = () => root.style.setProperty("--notice", `${Math.round(window.innerHeight - el.getBoundingClientRect().top)}px`)
  const ro = new ResizeObserver(set)
  ro.observe(el)
  window.addEventListener("resize", set)
  return () => {
    ro.disconnect()
    window.removeEventListener("resize", set)
    root.style.removeProperty("--notice")
  }
}

export function StorageNotice() {
  const past = usePast()
  const [show, setShow] = useState(() => {
    try {
      return !localStorage.getItem(NOTICE)
    } catch {
      return false
    }
  })
  if (!show || !past) return null
  const ok = () => {
    try {
      localStorage.setItem(NOTICE, "1")
    } catch {
      /* nothing to remember it with */
    }
    setShow(false)
  }
  return (
    <div ref={liftFooter} role="region" aria-label={L("הודעת עוגיות", "Cookie notice")} className="a11y-ui fixed inset-x-4 bottom-20 z-[58] flex max-w-[520px] flex-wrap items-center gap-x-4 gap-y-2 rounded-[18px] bg-night py-3 pe-3 ps-5 text-[14px] text-paper shadow-xl ring-1 ring-white/10 sm:bottom-4 sm:start-4 sm:end-auto">
      <p className="min-w-0 flex-1 basis-60 text-start">
        {L("האתר עצמו לא משתמש בעוגיות מעקב. בדפדפן נשמרות רק בחירת השפה והעדפות הנגישות שלכם.", "This site itself uses no tracking cookies. Your browser keeps only your language and accessibility choices.")}{" "}
        <Link to="/privacy" className="underline underline-offset-4">
          {L("פרטיות", "Privacy")}
        </Link>
      </p>
      <button type="button" onClick={ok} className="min-h-11 rounded-full bg-gold px-5 font-medium text-white">
        {L("הבנתי", "Got it")}
      </button>
    </div>
  )
}
