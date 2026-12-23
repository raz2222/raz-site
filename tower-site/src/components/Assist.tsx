import { useEffect, useState } from "react"
import { L } from "@/lib/i18n"

/* Two small things that float over the page: the accessibility menu and the
   notice about what the browser keeps. Both remember their state in local
   storage only; the privacy text in Legal.tsx names these two keys' purpose. */

const A11Y = "nof-a11y"
const NOTICE = "nof-notice"
type Prefs = { big: boolean; contrast: boolean; still: boolean; links: boolean }
const NONE: Prefs = { big: false, contrast: false, still: false, links: false }

const read = (): Prefs => {
  try {
    return { ...NONE, ...JSON.parse(localStorage.getItem(A11Y) || "{}") }
  } catch {
    return NONE
  }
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
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  const items: [keyof Prefs, string][] = [
    ["big", L("טקסט גדול", "Larger text")],
    ["contrast", L("ניגודיות גבוהה", "High contrast")],
    ["links", L("הדגשת קישורים", "Underline links")],
    ["still", L("עצירת אנימציות", "Stop animations")],
  ]

  return (
    <div className="a11y-ui fixed bottom-3 left-3 z-[70] flex flex-row-reverse items-end gap-3 sm:bottom-4 text-[14px]" dir="ltr">
      {open && (
        <div id="a11y-panel" dir={L("rtl", "ltr")} role="group" aria-label={L("התאמות נגישות", "Accessibility options")} className="w-60 rounded-[14px] bg-[#18203a] p-3 text-[#f4ecd2] shadow-xl">
          <p className="px-2 pb-2 font-medium">{L("נגישות", "Accessibility")}</p>
          {items.map(([k, label]) => (
            <button
              key={k}
              type="button"
              aria-pressed={p[k]}
              onClick={() => setP({ ...p, [k]: !p[k] })}
              className={`mb-1 flex min-h-11 w-full items-center justify-between rounded-[10px] px-3 text-start ${p[k] ? "bg-[#f2c14e] text-[#18203a]" : "bg-white/8 hover:bg-white/15"}`}
            >
              {label}
              <span aria-hidden>{p[k] ? "✓" : ""}</span>
            </button>
          ))}
          <div className="mt-2 flex items-center justify-between px-2">
            <button type="button" onClick={() => setP(NONE)} className="min-h-11 underline underline-offset-4">
              {L("איפוס", "Reset")}
            </button>
            <a href="#accessibility" onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center underline underline-offset-4">
              {L("הצהרת נגישות", "Statement")}
            </a>
          </div>
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="a11y-panel"
        aria-label={L("תפריט נגישות", "Accessibility menu")}
        onClick={() => setOpen(!open)}
        className="grid h-12 w-12 place-items-center rounded-full bg-[#18203a] text-[#f4ecd2] shadow-lg ring-1 ring-white/25"
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="12" cy="4.6" r="1.7" fill="currentColor" stroke="none" />
          <path d="M4.5 8.6c2.6.9 5 1.3 7.5 1.3s4.9-.4 7.5-1.3" />
          <path d="M12 9.9v5.1m0 0-3 5.600m3-5.600 3 5.600" />
        </svg>
      </button>
    </div>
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
  const [show, setShow] = useState(() => {
    try {
      return !localStorage.getItem(NOTICE)
    } catch {
      return false
    }
  })
  /* it waits until the visitor has scrolled past the opening shot, so the hero is never covered */
  const [past, setPast] = useState(false)
  useEffect(() => {
    if (!show || past) return
    const hero = document.getElementById("top")
    if (!hero) return setPast(true)
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio < 0.25) setPast(true)
    }, { threshold: [0, 0.25] })
    io.observe(hero)
    return () => io.disconnect()
  }, [show, past])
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
    <div ref={liftFooter} role="region" aria-label={L("הודעת עוגיות", "Cookie notice")} className="a11y-ui fixed right-3 bottom-3 left-[68px] z-[65] flex max-w-[560px] flex-wrap items-center gap-x-4 gap-y-2 rounded-[16px] bg-[#18203a] py-3 ps-5 pe-3 text-[14px] text-[#f4ecd2] shadow-xl ring-1 ring-white/15 sm:right-4 sm:bottom-4 sm:left-auto">
      <p className="min-w-0 flex-1 basis-64 text-start">
        {L("האתר לא משתמש בעוגיות מעקב. בדפדפן נשמרות רק בחירת השפה והעדפות הנגישות שלכם.", "This site uses no tracking cookies. Your browser keeps only your language choice and accessibility preferences.")}{" "}
        <a href="#cookies" className="underline underline-offset-4">
          {L("מדיניות עוגיות", "Cookie policy")}
        </a>
      </p>
      <button type="button" onClick={ok} className="min-h-11 rounded-full bg-[#f2c14e] px-5 font-medium text-[#18203a]">
        {L("הבנתי", "Got it")}
      </button>
    </div>
  )
}
