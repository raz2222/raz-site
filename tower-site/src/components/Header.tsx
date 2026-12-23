import { useEffect, useState } from "react"
import { getLang, L, setLang } from "@/lib/i18n"
import { Logo } from "@/components/Logo"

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

/** A rounded bar of glass floating in from the edges. Over the hero it is
 * clear glass with cream type; once the hero has passed under it, frosted
 * paper with navy type (see .hdr in index.css).
 * On a phone it holds three things and no menu: the logo, the language, and a
 * round button with a handset that goes to the contact form. From 1024px the
 * section links sit beside the logo and the button is spelled out. */
export function Header({ hidden }: { hidden: boolean }) {
  const [solid, setSolid] = useState(false)
  const NAV = nav()
  const en = getLang() === "en"
  useEffect(() => {
    // the bar is 16 to 20px from the top and up to 68px tall: it changes as the hero's edge reaches it
    const on = () => setSolid(window.scrollY > window.innerHeight - 92)
    on()
    window.addEventListener("scroll", on, { passive: true })
    window.addEventListener("resize", on)
    return () => {
      window.removeEventListener("scroll", on)
      window.removeEventListener("resize", on)
    }
  }, [])

  return (
    <>
      <header
        className={`hdr fixed inset-x-3 top-3 z-40 rounded-full text-ink sm:inset-x-5 sm:top-4 md:inset-x-10 md:top-5 ${solid ? "" : "on-dark"} ${
          hidden ? "pointer-events-none -translate-y-[140%] opacity-0" : ""
        }`}
      >
        <div className="flex h-[56px] items-center justify-between gap-3 ps-6 pe-2 md:h-[68px] md:gap-8 md:ps-10 md:pe-4">
          <a href="#top" className="flex items-center transition-opacity hover:opacity-70" aria-label={L("מגדל נוף, לראש העמוד", "Nof Tower, back to top")}>
            <Logo size={28} />
          </a>
          <nav className={`hidden items-center text-[15px] font-normal lg:flex xl:text-[16px] ${en ? "gap-4 xl:gap-6" : "gap-5 xl:gap-8"}`} aria-label={L("ניווט ראשי", "Main navigation")}>
            {NAV.slice(0, 6).map((l) => (
              <a key={l.id} href={`#${l.id}`} className="whitespace-nowrap text-ink transition-opacity hover:opacity-60">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2.5 md:gap-3">
            <button
              onClick={() => setLang(en ? "he" : "en")}
              className="grid min-h-11 min-w-11 place-items-center text-[14px] font-normal tracking-[0.04em] text-ink transition-opacity hover:opacity-60"
              aria-label={L("EN · Switch to English", "HE · Switch to Hebrew")}
            >
              {L("EN", "HE")}
            </button>
            <a href="#contact" className="hdr-round md:hidden!" aria-label={L("תיאום פגישה", "Book a visit")}>
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 16.5v2.6a1.9 1.9 0 0 1-2.1 1.9 18.6 18.6 0 0 1-8.1-2.9 18.3 18.3 0 0 1-5.6-5.6A18.6 18.6 0 0 1 2.3 4.3 1.9 1.9 0 0 1 4.2 2.2h2.6a1.9 1.9 0 0 1 1.9 1.6c.1.9.4 1.8.7 2.7a1.9 1.9 0 0 1-.4 2L7.9 9.6a15 15 0 0 0 5.600 5.600l1.100-1.100a1.900 1.900 0 0 1 2-.4c.9.3 1.800.6 2.700.7a1.900 1.900 0 0 1 1.700 2.100Z" />
              </svg>
            </a>
            <a href="#contact" className="btn-brass btn-sm max-md:hidden!">
              {L("תיאום פגישה", "Book a visit")}
            </a>
          </div>
        </div>
      </header>

      {/* "יצירת קשר" stays floating in the corner once the hero is behind */}
      {solid && !hidden && (
        <a href="#contact" className="btn-brass float-contact">
          {L("יצירת קשר", "Contact us")}
        </a>
      )}
    </>
  )
}
