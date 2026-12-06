import { useEffect, useState } from "react"

export const NAV = [
  { id: "project", label: "הפרויקט" },
  { id: "lifestyle", label: "איכות חיים" },
  { id: "apartments", label: "הדירות" },
  { id: "units", label: "מה פנוי" },
  { id: "spec", label: "מפרט" },
  { id: "progress", label: "התקדמות" },
  { id: "contact", label: "צור קשר" },
]

/** Carasso's header: a rounded bar of white glass floating 20 to 40px in from
 * the edges, the name in the middle on a wide screen, the links on one side
 * and the one dark button on the other. More opaque once the page takes over.
 * On a phone the links open as a full-screen menu. */
export function Header({ hidden }: { hidden: boolean }) {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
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
        className={`fixed inset-x-5 top-4 z-40 rounded-2xl backdrop-blur-xl transition-[background,box-shadow,opacity,transform] duration-500 md:inset-x-10 md:top-5 ${
          solid ? "bg-white/90 shadow-[0_8px_30px_rgba(0,0,0,.08)]" : "bg-white/60"
        } ${hidden ? "pointer-events-none -translate-y-[140%] opacity-0" : ""}`}
      >
        <div className="relative flex h-[64px] items-center justify-between gap-4 px-4 md:h-[72px] md:px-6">
          <nav className="hidden items-center gap-7 text-[16px] font-normal xl:flex" aria-label="ניווט ראשי">
            {NAV.slice(0, 6).map((l) => (
              <a key={l.id} href={`#${l.id}`} className="text-ink transition-opacity hover:opacity-60">
                {l.label}
              </a>
            ))}
          </nav>
          <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center xl:hidden" aria-label="תפריט" aria-expanded={open}>
            <span className="block h-[1.5px] w-6 bg-ink shadow-[0_7px_0_var(--color-ink),0_-7px_0_var(--color-ink)]" />
          </button>
          <a href="#top" className="flex flex-col items-center leading-none xl:absolute xl:left-1/2 xl:-translate-x-1/2">
            <span className="text-[24px] font-semibold tracking-tight md:text-[26px]">מגדל נוף</span>
            <span className="mt-1 hidden text-[12px] text-mute sm:block">שדרות הים 12</span>
          </a>
          <a href="#contact" className="btn-brass !min-h-10 !px-4 !text-[16px]">
            תיאום פגישה
          </a>
        </div>
      </header>

      {/* Carasso keeps "יצירת קשר" floating in the corner once the hero is behind */}
      {solid && !hidden && (
        <a href="#contact" className="btn-brass float-contact">
          יצירת קשר
        </a>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-night px-6 pt-7 pb-10" role="dialog" aria-modal="true" aria-label="תפריט">
          <div className="flex items-center justify-between">
            <span className="text-[24px] font-semibold">מגדל נוף</span>
            <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center text-[28px] leading-none" aria-label="סגירה">
              ×
            </button>
          </div>
          <nav className="mt-12 grid gap-1" aria-label="ניווט">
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
