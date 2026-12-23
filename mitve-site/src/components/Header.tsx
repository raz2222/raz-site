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

/** Raz's own mark (2026-12-22, he holds the rights): a roof drawn in three gold
 * bands, traced to vector from the file he sent. The wordmark sits beside it. */
export function Logo({ light = false, small = false }: { light?: boolean; small?: boolean }) {
  /* Raz, 12-22: the name stands on the house's base line, and the trade line
     runs under both, spread letter by letter to exactly their combined width */
  return (
    <span className={`inline-grid leading-none ${light ? "text-paper" : "text-ink"}`}>
      <span className="flex items-end gap-3">
        <svg viewBox="0 0 97 90" width={small ? 34 : 42} height={small ? 32 : 39} aria-hidden className={`flex-none ${light ? "text-[#d6c994]" : "text-[#a98653]"}`}>
          <path fill="currentColor" d="M36 57.2 24.4 49.6 1 65v24h15.7V70.5ZM1 33.5V49l24-15 55 36.4V89h16V65.2L25.2 18ZM37 9.4l59 39.5V34.1L48.8 2Z" />
        </svg>
        <span className={`display relative top-[0.31em] leading-[0.74] ${small ? "text-[28px]" : "text-[34px]"}`}>{L("מתווה", "MITVE")}</span>
      </span>
      {!small && (
        <span className={`mt-2 flex w-0 min-w-full justify-between text-[10px] font-medium ${light ? "text-paper/60" : "text-ink-3"}`}>
          <span className="sr-only">{L("ייזום ובנייה", "Development")}</span>
          {[...L("ייזום ובנייה", "DEVELOPMENT")].map((c, i) => (
            <span key={i} aria-hidden>{c === " " ? "\u00a0" : c}</span>
          ))}
        </span>
      )}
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
  // every inner page and a project page open on a full-bleed photograph: light type until it scrolls away
  const onPhoto = /^\/(projects(\/[^/]+)?|about|apartments|process|updates|faq|contact|privacy|terms|accessibility)\/?$/.test(path) && !solid && !open
  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${solid || open ? "bg-paper/90 backdrop-blur-md" : ""} ${onPhoto ? "text-paper [--color-gold:#d6c994]" : "text-ink"}`}>
      <div className={`wrap flex h-[76px] items-center justify-between border-b transition-colors duration-500 ${solid ? "border-line" : "border-transparent"}`}>
        <Link to="/">
          <Logo light={onPhoto} />
          <span className="sr-only">{L(" · דף הבית", " · home")}</span>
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
                <Link to={n.to} className="display block py-3.5 text-[22px]">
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
