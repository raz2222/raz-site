import { useContext } from "react"
import { Link, useLocation } from "react-router-dom"
import { WhatsAppMessageContext } from "@/hooks/useWhatsAppMessage"
import { trackEvent } from "@/lib/analytics"
import { cn } from "@/lib/utils"

const ICON = "flex h-11 w-11 flex-none items-center justify-center rounded-full text-white/80 transition-colors active:bg-white/10"

/**
 * The phone's navigation: a floating pill with home, the work, WhatsApp and the
 * one lime action. It was a two-button bar glued to the bottom edge; Raz,
 * 2026-12-23, wanted the work one thumb away from anywhere, the way the
 * competitor's site keeps it. The two icons carry an aria-label and the current
 * page is marked, so it is a real nav and not decoration.
 */
export function MobileStickyBar() {
  const { message } = useContext(WhatsAppMessageContext)
  const { pathname } = useLocation()
  const isEnglish = pathname.startsWith("/en")
  const text = message ? `?text=${encodeURIComponent(message)}` : ""
  const home = isEnglish ? "/en" : "/"
  const work = isEnglish ? "/en/work" : "/work"
  const onWork = pathname.startsWith(work)

  return (
    <nav
      dir={isEnglish ? "ltr" : "rtl"}
      aria-label={isEnglish ? "Quick navigation" : "ניווט מהיר"}
      className="md:hidden fixed inset-x-0 z-40 flex justify-center px-3 pointer-events-none"
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 12px)" }}
    >
      <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/15 bg-background/85 p-1.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-xl">
        <Link to={home} aria-label={isEnglish ? "Home" : "בית"} aria-current={pathname === home ? "page" : undefined} className={cn(ICON, pathname === home && "bg-white/10 text-white")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
            <path d="M3 10.5 12 3l9 7.5" />
            <path d="M5 9.5V20h14V9.5" />
          </svg>
        </Link>
        <Link to={work} aria-label={isEnglish ? "Work" : "עבודות"} aria-current={onWork ? "page" : undefined} className={cn(ICON, onWork && "bg-white/10 text-white")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
            <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
            <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
            <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
            <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
          </svg>
        </Link>
        <a
          href={`https://wa.me/972506944443${text}`}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp"
          onClick={() => trackEvent("whatsapp_click", { location: "mobile_sticky_bar" })}
          className={ICON}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.78 14.15c-.24.68-1.4 1.3-1.94 1.38-.5.08-1.12.11-1.81-.11-.42-.13-.95-.31-1.64-.6-2.88-1.24-4.76-4.15-4.9-4.34-.14-.19-1.17-1.56-1.17-2.98 0-1.42.74-2.11 1-2.4.26-.29.57-.36.76-.36.19 0 .38 0 .55.01.18.01.41-.07.64.49.24.58.81 1.99.88 2.13.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.46.29.15.46.13.63-.08.17-.21.72-.84.91-1.13.19-.29.38-.24.64-.14.26.1 1.64.77 1.92.91.28.14.47.21.54.33.07.12.07.68-.17 1.36Z" />
        </svg>
        </a>
        <Link
          to={isEnglish ? "/en/contact" : "/contact"}
          onClick={() => trackEvent("contact_click", { location: "mobile_sticky_bar" })}
          className="flex h-11 items-center justify-center rounded-full bg-[#D1FE17] px-5 font-mono text-[11px] font-bold uppercase tracking-wide text-black"
        >
          {isEnglish ? "Contact" : "יצירת קשר"}
        </Link>
      </div>
    </nav>
  )
}
