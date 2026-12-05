import { useEffect, useState } from "react"

const LINKS = [
  { href: "#project", label: "הפרויקט" },
  { href: "#units", label: "דירות" },
  { href: "#spec", label: "מפרט" },
  { href: "#location", label: "מיקום" },
]

export function Header({ hidden }: { hidden: boolean }) {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight * 0.6)
    on()
    window.addEventListener("scroll", on, { passive: true })
    return () => window.removeEventListener("scroll", on)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background,opacity,transform] duration-500 ${
        solid ? "border-b border-white/10 bg-night/85 backdrop-blur-md" : "bg-gradient-to-b from-night/70 to-transparent"
      } ${hidden ? "pointer-events-none -translate-y-full opacity-0" : ""}`}
    >
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-[5vw] xl:px-0">
        <a href="#top" className="flex items-baseline gap-2">
          <span className="font-display text-2xl font-bold">מגדל נוף</span>
          <span className="hidden text-xs text-mute sm:inline">על קו הים</span>
        </a>
        <nav className="hidden items-center gap-7 text-[15px] text-mute md:flex" aria-label="ניווט ראשי">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="transition-colors hover:text-ink">
              {l.label}
            </a>
          ))}
        </nav>
        <a
          href="#contact"
          className="inline-flex min-h-11 items-center rounded-full bg-sand px-5 text-[15px] font-bold text-night transition hover:brightness-105"
        >
          תיאום פגישה
        </a>
      </div>
    </header>
  )
}
