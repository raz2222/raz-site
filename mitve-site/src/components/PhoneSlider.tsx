import { type ReactNode, useEffect, useRef, useState } from "react"

/** The classes one card needs to be a slide on a phone */
export const slide = "max-md:w-[84%] max-md:shrink-0 max-md:snap-start"

/** Project cards: a grid on a desktop, a slider on a phone, one card and the edge of the
 * next, swiped sideways (Raz, 12-22 on /projects, 12-23 on the home page).
 * `reset` sends it back to the first card when the list changes. */
export function PhoneSlider({ count, reset, className = "", children }: { count: number; reset?: string; className?: string; children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null)
  const [at, setAt] = useState(0)
  /* which card is in front: the nearest to the start edge (works the same in RTL, where scrollLeft runs negative) */
  const onScroll = () => {
    const el = track.current
    const first = el?.firstElementChild as HTMLElement | null
    if (!el || !first) return
    setAt(Math.min(count - 1, Math.round(Math.abs(el.scrollLeft) / (first.offsetWidth + 16))))
  }
  useEffect(() => {
    setAt(0)
    track.current?.scrollTo({ left: 0 })
  }, [reset])
  return (
    <>
      <ul ref={track} onScroll={onScroll} className={`phone-slider grid md:grid-cols-2 max-md:-mx-5 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:gap-4 max-md:overflow-x-auto max-md:scroll-px-5 max-md:px-5 max-md:pb-2 max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden ${className}`}>
        {children}
      </ul>
      {count > 1 && (
        <div className="mt-8 flex items-center gap-2 md:hidden" aria-hidden>
          {Array.from({ length: count }, (_, i) => (
            <span key={i} className={`h-[3px] rounded-full transition-all duration-500 ${i === at ? "w-8 bg-gold" : "w-3 bg-line"}`} />
          ))}
          <span dir="ltr" className="num ms-auto text-[13px] text-ink-3">{at + 1} / {count}</span>
        </div>
      )}
    </>
  )
}
