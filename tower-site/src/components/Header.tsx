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

/** Transparent over the film, a dark bar with a hairline once the page takes
 * over. On a phone the links open as a full-screen menu. */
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
        className={`fixed inset-x-0 top-0 z-40 transition-[background,border-color,opacity,transform] duration-700 ${
          solid ? "border-b border-line/10 bg-night/90 backdrop-blur-md" : "border-b border-transparent bg-transparent"
        } ${hidden ? "pointer-events-none -translate-y-full opacity-0" : ""}`}
      >
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-[5vw]">
          <a href="#top" className="flex items-baseline gap-3">
            <span className="font-display text-[24px] leading-none">מגדל נוף</span>
            <span className="eyebrow hidden text-mute sm:inline">שדרות הים 12</span>
          </a>
          <nav className="hidden items-center gap-7 text-[14px] lg:flex" aria-label="ניווט ראשי">
            {NAV.slice(0, 6).map((l) => (
              <a key={l.id} href={`#${l.id}`} className="text-ink/75 transition-colors hover:text-brass">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href="#contact" className="btn-brass !min-h-10 !px-5 !text-[14px]">
              תיאום פגישה
            </a>
            <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center lg:hidden" aria-label="תפריט" aria-expanded={open}>
              <span className="block h-px w-6 bg-ink shadow-[0_6px_0_var(--color-ink),0_-6px_0_var(--color-ink)]" />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-night px-6 pt-5 pb-10" role="dialog" aria-modal="true" aria-label="תפריט">
          <div className="flex items-center justify-between">
            <span className="font-display text-[24px]">מגדל נוף</span>
            <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center text-[28px] leading-none" aria-label="סגירה">
              ×
            </button>
          </div>
          <nav className="mt-12 grid gap-1" aria-label="ניווט">
            {NAV.map((l, i) => (
              <a key={l.id} href={`#${l.id}`} onClick={() => setOpen(false)} className="flex items-baseline gap-4 border-b border-line/10 py-4">
                <span className="num eyebrow text-brass">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-[30px] leading-none">{l.label}</span>
              </a>
            ))}
          </nav>
        </div>
      )}
    </>
  )
}

/** The sticky index on the side of a wide screen, Carasso's way: where you are
 * on the page, and the project's sales status under it. */
export function SideNav() {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: "-45% 0px -50% 0px" }
    )
    els.forEach((el) => io.observe(el))
    const top = () => window.scrollY < window.innerHeight * 0.6 && setActive(null)
    window.addEventListener("scroll", top, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener("scroll", top)
    }
  }, [])

  return (
    <aside
      className={`glass-dark fixed top-1/2 left-6 z-30 hidden -translate-y-1/2 p-5 transition-opacity duration-700 2xl:block ${active ? "opacity-100" : "pointer-events-none opacity-0"}`}
      aria-label="ניווט בעמוד"
    >
      <p className="mb-5 inline-flex items-center gap-2 border border-brass/50 px-3 py-1 text-[12px] tracking-[0.12em] text-brass">
        <i className="h-1.5 w-1.5 rounded-full bg-free" /> בשיווק
      </p>
      <ol className="grid gap-3 text-[13px]">
        {NAV.map((n) => (
          <li key={n.id}>
            <a href={`#${n.id}`} className={`flex items-center gap-3 transition-colors ${active === n.id ? "text-ink" : "text-mute hover:text-ink"}`}>
              <span className={`block h-px transition-all duration-500 ${active === n.id ? "w-8 bg-brass" : "w-3 bg-line/30"}`} />
              {n.label}
            </a>
          </li>
        ))}
      </ol>
    </aside>
  )
}
