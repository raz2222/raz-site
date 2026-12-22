import { useEffect, useRef, useState } from "react"
import { L } from "@/lib/i18n"
import { Link } from "@/lib/router"

/** The mood film: one property, from the air, playing silently as the section
 * comes into view and pausing when it leaves. A phone gets the lighter file. */
export function Film({ to = "/projects/nof", caption }: { to?: string; caption?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [small] = useState(() => typeof innerWidth !== "undefined" && innerWidth < 800)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-still")) return
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.25 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return (
    <section className="on-dark relative h-[86dvh] min-h-[520px] overflow-hidden bg-night text-paper" aria-label={L("סרטון", "Film")}>
      <video ref={ref} src={`/video/nof-film${small ? "-sm" : ""}.mp4`} poster="/video/nof-film.webp" muted loop playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
      <div className="wrap absolute inset-x-0 bottom-0 pb-[clamp(36px,6vw,80px)]">
        <p className="label !text-paper/70">{caption ?? L("מגדל נוף · גינת הדקלים", "Nof Tower · Palm Garden")}</p>
        <h2 className="display h1 mt-5 max-w-[14ch]">{L("שבע קומות בתוך גינה", "Seven storeys in a garden")}</h2>
        {to && <Link to={to} className="arrow-link mt-8 inline-flex text-paper">{L("לפרויקט", "See the project")}</Link>}
      </div>
    </section>
  )
}
