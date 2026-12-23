import { useEffect, useRef, useState } from "react"
import { Link, useLocation } from "react-router-dom"

/** The floating accessibility menu. It sits bottom-left on every public page:
 * above the phone's sticky bar on mobile, above the WhatsApp button on desktop.
 * Preferences live in localStorage and are applied as classes on <html>, so the
 * rules themselves are plain CSS in index.css under "Accessibility menu". */

type Prefs = { scale: number; contrast: boolean; links: boolean; motion: boolean; font: boolean }

const KEY = "a11y-prefs"
const DEFAULTS: Prefs = { scale: 0, contrast: false, links: false, motion: false, font: false }
const MAX_SCALE = 3

function apply(p: Prefs) {
  const el = document.documentElement
  el.classList.toggle("a11y-contrast", p.contrast)
  el.classList.toggle("a11y-links", p.links)
  el.classList.toggle("a11y-motion", p.motion)
  el.classList.toggle("a11y-font", p.font)
  el.style.fontSize = p.scale ? `${100 + p.scale * 10}%` : ""
  if (p.motion) document.querySelectorAll("video").forEach((v) => v.pause())
}

const COPY = {
  he: {
    open: "תפריט נגישות",
    close: "סגירה",
    bigger: "הגדלת טקסט",
    smaller: "הקטנת טקסט",
    contrast: "ניגודיות גבוהה",
    links: "הדגשת קישורים",
    motion: "עצירת אנימציות",
    font: "גופן קריא",
    reset: "איפוס",
    statement: "הצהרת נגישות",
    href: "/accessibility",
  },
  en: {
    open: "Accessibility menu",
    close: "Close",
    bigger: "Larger text",
    smaller: "Smaller text",
    contrast: "High contrast",
    links: "Highlight links",
    motion: "Stop animations",
    font: "Readable font",
    reset: "Reset",
    statement: "Accessibility statement",
    href: "/accessibility",
  },
}

export function AccessibilityWidget() {
  const isEnglish = useLocation().pathname.startsWith("/en")
  const t = isEnglish ? COPY.en : COPY.he
  const [open, setOpen] = useState(false)
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  // Read after mount only: the page is prerendered, and the stored choice must
  // not make the first client render differ from the HTML.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY)
      if (saved) {
        const next = { ...DEFAULTS, ...JSON.parse(saved) }
        setPrefs(next)
        apply(next)
      }
    } catch {
      /* private mode or a corrupt value: start from the defaults */
    }
  }, [])

  useEffect(() => {
    if (!open) return
    panel.current?.querySelector<HTMLElement>("button")?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        button.current?.focus()
      }
    }
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (!panel.current?.contains(target) && !button.current?.contains(target)) setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onDown)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onDown)
    }
  }, [open])

  // Kept in a ref as well, so two changes in one tick build on each other.
  const latest = useRef(prefs)
  latest.current = prefs
  const update = (patch: Partial<Prefs>) => {
    const next = { ...latest.current, ...patch }
    latest.current = next
    setPrefs(next)
    apply(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      /* nothing to persist to */
    }
  }

  const toggles: { key: "contrast" | "links" | "motion" | "font"; label: string }[] = [
    { key: "contrast", label: t.contrast },
    { key: "links", label: t.links },
    { key: "motion", label: t.motion },
    { key: "font", label: t.font },
  ]
  const row =
    "flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm text-start transition-colors"

  return (
    <div
      dir={isEnglish ? "ltr" : "rtl"}
      className="a11y-widget fixed left-3 md:left-6 z-50 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] md:bottom-24"
    >
      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-label={t.open}
          className="absolute bottom-full left-0 mb-3 w-64 rounded-2xl border border-white/15 bg-[#111] p-3 text-white shadow-2xl"
        >
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-bold">{t.open}</p>
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                button.current?.focus()
              }}
              aria-label={t.close}
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <div className="mb-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={prefs.scale >= MAX_SCALE}
              onClick={() => update({ scale: Math.min(MAX_SCALE, prefs.scale + 1) })}
              className={`${row} justify-center border-white/15 hover:bg-white/10 disabled:opacity-40`}
            >
              {t.bigger}
            </button>
            <button
              type="button"
              disabled={prefs.scale <= 0}
              onClick={() => update({ scale: Math.max(0, prefs.scale - 1) })}
              className={`${row} justify-center border-white/15 hover:bg-white/10 disabled:opacity-40`}
            >
              {t.smaller}
            </button>
          </div>
          <div className="grid gap-2">
            {toggles.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                aria-pressed={prefs[key]}
                onClick={() => update({ [key]: !prefs[key] })}
                className={`${row} ${prefs[key] ? "border-[#D1FE17] bg-[#D1FE17] text-black" : "border-white/15 hover:bg-white/10"}`}
              >
                {label}
                <span aria-hidden="true" className="font-mono text-xs">
                  {prefs[key] ? "ON" : "OFF"}
                </span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <button type="button" onClick={() => update(DEFAULTS)} className="min-h-9 underline underline-offset-4">
              {t.reset}
            </button>
            <Link to={t.href} onClick={() => setOpen(false)} className="underline underline-offset-4">
              {t.statement}
            </Link>
          </div>
        </div>
      )}
      <button
        ref={button}
        type="button"
        aria-label={t.open}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-[#1557D6] text-white shadow-lg transition-transform hover:scale-105"
      >
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="4.5" r="2" />
          <path d="M20 8.2c0 .6-.4 1-1 1.1l-4.5.6v3.4l1.9 6.3c.2.6-.2 1.2-.8 1.4-.6.2-1.2-.2-1.4-.8L12.3 15h-.6l-1.9 5.2c-.2.6-.8.9-1.4.8-.6-.2-1-.8-.8-1.4l1.9-6.3V9.9L5 9.3c-.6-.1-1-.5-1-1.1 0-.6.6-1.1 1.2-1l4.6.6h4.4l4.6-.6c.6-.1 1.2.4 1.2 1Z" />
        </svg>
      </button>
    </div>
  )
}
