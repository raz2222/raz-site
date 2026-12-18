import { useEffect, useState } from "react"
import { getLang, L, setLang } from "@/lib/i18n"

/* a function, not a constant: module scope runs once, and the labels follow the language */
export const nav = () => [
  { id: "project", label: L("הפרויקט", "Project") },
  { id: "lifestyle", label: L("איכות חיים", "Lifestyle") },
  { id: "apartments", label: L("הדירות", "Apartments") },
  { id: "units", label: L("מה פנוי", "Availability") },
  { id: "spec", label: L("מפרט", "Specs") },
  { id: "progress", label: L("התקדמות", "Progress") },
  { id: "contact", label: L("צור קשר", "Contact") },
]

/** Carasso's header: a rounded bar of white glass floating 20 to 40px in from
 * the edges, the name in the middle on a wide screen, the links on one side
 * and the one dark button on the other. More opaque once the page takes over.
 * On a phone the links open as a full-screen menu. */
export function Header({ hidden }: { hidden: boolean }) {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const NAV = nav()
  const en = getLang() === "en"
  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight * 0.7)
    on()
    window.addEventListener("scroll", on, { passive: true })
    return () => window.removeEventListener("scroll", on)
  }, [])
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
  }, [open])

  return (
    <>
      <header
        className={`fixed inset-x-5 top-4 z-40 rounded-[28px] backdrop-blur-xl transition-[background,box-shadow,opacity,transform] duration-500 md:inset-x-10 md:top-5 ${
          solid ? "bg-night/90 shadow-[0_8px_30px_rgba(19,26,48,.10)]" : "bg-night/60"
        } ${hidden ? "pointer-events-none -translate-y-[140%] opacity-0" : ""}`}
      >
        <div className="relative flex h-[64px] items-center justify-between gap-4 px-4 md:h-[72px] md:px-6">
          <nav className={`hidden items-center text-[16px] font-normal xl:flex ${en ? "gap-5" : "gap-7"}`} aria-label={L("ניווט ראשי", "Main navigation")}>
            {NAV.slice(0, 6).map((l) => (
              <a key={l.id} href={`#${l.id}`} className="text-ink transition-opacity hover:opacity-60">
                {l.label}
              </a>
            ))}
          </nav>
          <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center xl:hidden" aria-label={L("תפריט", "Menu")} aria-expanded={open}>
            <span className="block h-[1.5px] w-6 bg-ink shadow-[0_7px_0_var(--color-ink),0_-7px_0_var(--color-ink)]" />
          </button>
          <a href="#top" className="flex flex-col items-center leading-none xl:absolute xl:left-1/2 xl:-translate-x-1/2">
            <span className="text-[24px] font-medium tracking-tight whitespace-nowrap md:text-[26px]">{L("מגדל נוף", "Nof Tower")}</span>
            <span className="mt-1 hidden text-[12px] text-mute sm:block">{L("שדרות הים 12", "12 HaYam Boulevard")}</span>
          </a>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setLang(en ? "he" : "en")}
              className="grid min-h-11 min-w-11 place-items-center text-[15px] font-normal text-ink transition-opacity hover:opacity-60"
              aria-label={L("Switch to English", "Switch to Hebrew")}
            >
              {L("EN", "HE")}
            </button>
            <a href="#contact" className="btn-brass btn-sm">
              {L("תיאום פגישה", "Book a visit")}
            </a>
          </div>
        </div>
      </header>

      {/* Carasso keeps "יצירת קשר" floating in the corner once the hero is behind */}
      {solid && !hidden && (
        <a href="#contact" className="btn-brass float-contact">
          {L("יצירת קשר", "Contact us")}
        </a>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-night px-6 pt-7 pb-10" role="dialog" aria-modal="true" aria-label={L("תפריט", "Menu")}>
          <div className="flex items-center justify-between">
            <span className="text-[24px] font-medium">{L("מגדל נוף", "Nof Tower")}</span>
            <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center text-[28px] leading-none" aria-label={L("סגירה", "Close")}>
              ×
            </button>
          </div>
          <nav className="mt-12 grid gap-1" aria-label={L("ניווט", "Navigation")}>
            {NAV.map((l, i) => (
              <a key={l.id} href={`#${l.id}`} onClick={() => setOpen(false)} className="flex items-baseline gap-4 border-b border-line/10 py-4">
                <span className="num text-[14px] text-mute">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[30px] leading-none font-light">{l.label}</span>
              </a>
            ))}
          </nav>
        </div>
      )}
    </>
  )
}
