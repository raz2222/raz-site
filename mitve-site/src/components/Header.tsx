import { useEffect, useState } from "react"
import { L, getLang, setLang } from "@/lib/i18n"
import { Link, usePath } from "@/lib/router"

const nav = () => [
  { to: "/projects", label: L("פרויקטים", "Projects") },
  { to: "/apartments", label: L("דירות ותוכניות", "Homes & plans") },
  { to: "/process", label: L("תהליך הרכישה", "Buying") },
  { to: "/updates", label: L("עדכוני בנייה", "Site updates") },
  { to: "/about", label: L("החברה", "Company") },
  { to: "/contact", label: L("צור קשר", "Contact") },
]

/** The mark is the company's name drawn: one line that rises into a tower with
 * the rounded crown of the flagship, two fins down its face, and a gold ground
 * line it stands on. The wordmark sits beside it with the trade under it. */
export function Logo({ light = false, small = false }: { light?: boolean; small?: boolean }) {
  return (
    <span className={`flex items-center gap-3 ${light ? "text-paper" : "text-ink"}`}>
      <svg viewBox="0 0 32 36" width={small ? 26 : 30} height={small ? 29 : 34} fill="none" aria-hidden>
        <path d="M9 32V12.5C9 7.8 12.3 4.5 17 4.5h1.5C21 4.5 23 6.5 23 9v23" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M14.3 9v23M17.7 9v23" stroke="currentColor" strokeWidth="0.9" />
        <path d="M9 14.5h14M9 20.5h14M9 26.5h14" stroke="currentColor" strokeWidth="0.6" opacity=".55" />
        <path d="M3 32.2h26" stroke="#a98653" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="display text-[25px] leading-none tracking-[0.01em]">{L("מתווה", "MITVE")}</span>
        {!small && <span className={`mt-1.5 text-[10.5px] font-medium tracking-[0.22em] ${light ? "text-paper/60" : "text-ink-3"}`}>{L("ייזום ובנייה", "DEVELOPMENT")}</span>}
      </span>
    </span>
  )
}

export function Header() {
  const path = usePath()
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    const on = () => setSolid(scrollY > 40)
    on()
    addEventListener("scroll", on, { passive: true })
    return () => removeEventListener("scroll", on)
  }, [])
  const other = getLang() === "he" ? "en" : "he"
  // a project page opens on a full-bleed photograph: light type until it scrolls away
  const onPhoto = /^\/projects\/[^/]+\/?$/.test(path) && !solid && !open
  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${solid || open ? "bg-paper/90 backdrop-blur-md" : ""} ${onPhoto ? "text-paper" : "text-ink"}`}>
      <div className={`wrap flex h-[76px] items-center justify-between border-b transition-colors duration-500 ${solid ? "border-line" : "border-transparent"}`}>
        <Link to="/" aria-label={L("מתווה · דף הבית", "Mitve · home")}>
          <Logo light={onPhoto} />
        </Link>
        <nav className="hidden items-center gap-7 xl:gap-9 lg:flex" aria-label={L("ניווט ראשי", "Main")}>
          {nav().map((n) => (
            <Link key={n.to} to={n.to} className={`text-[15px] transition-colors hover:text-gold ${path.startsWith(n.to) ? "text-gold" : ""}`} aria-current={path.startsWith(n.to) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
          <button onClick={() => setLang(other)} className={`label hover:!text-gold ${onPhoto ? "!text-paper" : "!text-ink"}`} lang={other}>
            {other === "en" ? "EN" : "HE"}
          </button>
          <Link to="/contact" className="btn btn-gold !h-11 !ps-5 !pe-5 text-[14px]">
            {L("תיאום פגישה", "Book a visit")}
          </Link>
        </nav>
        <button className="relative h-10 w-10 lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={L("תפריט", "Menu")}>
          <span className={`absolute inset-x-2 top-[15px] h-px bg-current transition-transform duration-500 ${open ? "translate-y-[5px] rotate-45" : ""}`} />
          <span className={`absolute inset-x-2 top-[25px] h-px bg-current transition-transform duration-500 ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
        </button>
      </div>
      <div className={`grid overflow-hidden transition-[grid-template-rows] duration-500 lg:hidden ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <nav className="min-h-0 wrap" aria-label={L("ניווט ראשי", "Main")}>
          <ul className="pb-8 pt-4">
            {nav().map((n) => (
              <li key={n.to} className="border-b border-line">
                <Link to={n.to} className="display block py-5 text-[34px]">
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="pt-6">
              <button onClick={() => setLang(other)} className="label !text-ink" lang={other}>
                {other === "en" ? "English" : "Hebrew"}
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
