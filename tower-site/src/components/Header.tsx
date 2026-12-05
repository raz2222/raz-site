import { useEffect, useState } from "react"

const LINKS = [
  { href: "#project", label: "הפרויקט" },
  { href: "#units", label: "דירות" },
  { href: "#spec", label: "מפרט" },
  { href: "#location", label: "מיקום" },
]

/** Apple's global bar: 48px, frosted, small type. Dark glass while the dark
 * hero is under it, light glass once the page below takes over. */
export function Header({ hidden }: { hidden: boolean }) {
  const [light, setLight] = useState(false)
  useEffect(() => {
    const on = () => setLight(window.scrollY > window.innerHeight - 48)
    on()
    window.addEventListener("scroll", on, { passive: true })
    return () => window.removeEventListener("scroll", on)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background,color,opacity,transform] duration-500 ${
        light ? "glass-light border-b border-black/[0.08] text-ink" : "stage-dark glass-dark"
      } ${hidden ? "pointer-events-none -translate-y-full opacity-0" : ""}`}
    >
      <div className="mx-auto flex h-12 max-w-[1024px] items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#top" className="text-[17px] font-semibold tracking-[-0.02em]">
          מגדל נוף
        </a>
        <nav className="hidden items-center gap-8 text-[12px] md:flex" aria-label="ניווט ראשי">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="opacity-80 transition-opacity hover:opacity-100">
              {l.label}
            </a>
          ))}
        </nav>
        <a
          href="#contact"
          className="relative inline-flex min-h-8 items-center rounded-full bg-[#0071e3] after:absolute after:-inset-1.5 after:content-[''] px-3.5 text-[12px] font-medium text-white transition hover:bg-[#0077ed]"
        >
          תיאום פגישה
        </a>
      </div>
    </header>
  )
}
