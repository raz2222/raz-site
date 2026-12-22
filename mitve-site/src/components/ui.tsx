import { L } from "@/lib/i18n"
import { openLightbox } from "./Lightbox"
import { useEffect, useRef, type ReactNode } from "react"
import { img } from "@/lib/data"
import { getLang } from "@/lib/i18n"
import { Link } from "@/lib/router"

/** A picture from public/img: the -sm file for small screens, the full one above */
/** `zoom` makes the picture open full screen on a click, with the set it belongs to */
export function Pic({ name, alt, className = "", sizes = "100vw", eager = false, zoom }: { name: string; alt: string; className?: string; sizes?: string; eager?: boolean; zoom?: boolean | { name: string; alt: string }[] }) {
  const list = zoom === true ? [{ name, alt }] : zoom || undefined
  const open = list ? () => openLightbox(list, Math.max(0, list.findIndex((x) => x.name === name))) : undefined
  return (
    <img
      onClick={open}
      onKeyDown={open && ((e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), open()))}
      tabIndex={open ? 0 : undefined}
      role={open ? "button" : undefined}
      aria-label={open ? `${alt} · ${L("הגדלה", "enlarge")}` : undefined}
      src={img(name, true)}
      srcSet={`${img(name, true)} 1000w, ${img(name)} 2000w`}
      sizes={sizes}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`block h-full w-full object-cover ${open ? "cursor-zoom-in" : ""} ${className}`}
    />
  )
}

/** Points the way reading goes: left in Hebrew, right in English */
export function Arrow({ className = "" }: { className?: string }) {
  const rtl = getLang() === "he"
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.3" className={className} aria-hidden>
      {rtl ? <path d="M16 10H4m5-5-5 5 5 5" /> : <path d="M4 10h12m-5-5 5 5-5 5" />}
    </svg>
  )
}

export function Btn({ to, children, kind = "gold", href }: { to?: string; href?: string; children: ReactNode; kind?: "gold" | "ink" }) {
  const inner = (
    <>
      <span>{children}</span>
      <span className="dot">
        <Arrow />
      </span>
    </>
  )
  if (href)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={`btn btn-${kind}`}>
        {inner}
      </a>
    )
  return (
    <Link to={to ?? "/"} className={`btn btn-${kind}`}>
      {inner}
    </Link>
  )
}

/** Adds `in` once the element is a little way into view */
export function Reveal({ children, className = "", as: Tag = "div", delay = 0 }: { children: ReactNode; className?: string; as?: "div" | "section" | "li" | "article"; delay?: number }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        // a fast scroll can carry it from below the fold to above it between two frames
        if (e.isIntersecting || e.boundingClientRect.top < 0) {
          el.classList.add("in")
          io.disconnect()
        }
      },
      { rootMargin: "0px 0px -12% 0px" }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    // @ts-expect-error a polymorphic ref is fine for these block tags
    <Tag ref={ref} className={`reveal ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </Tag>
  )
}

/** label over value, the reference's spec grid */
export function Spec({ items, cols = 3 }: { items: [string, string][]; cols?: 2 | 3 | 4 }) {
  const grid = cols === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : cols === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"
  return (
    <dl className={`grid grid-cols-1 border-t border-line ${grid}`}>
      {items.map(([k, v]) => (
        <div key={k} className="border-b border-line py-6 pe-6">
          <dt className="label">{k}</dt>
          <dd className="mt-3 text-[19px] leading-snug">{v}</dd>
        </div>
      ))}
    </dl>
  )
}
