import { useEffect, useRef, type ElementType, type ReactNode } from "react"

/** A marker for the scroll-in. Text is handled from outside by `useReveal`
 * (lib/reveal.ts), which finds this wrapper by `data-reveal` and lifts its
 * lines in one after the other; `delay` holds the whole group back.
 * An image (`clip`) opens from behind a horizontal mask, and that part is
 * done here. Both are off under reduced motion (see index.css). */
export function Reveal({
  as: Tag = "div",
  className = "",
  delay = 0,
  clip = false,
  children,
}: {
  as?: ElementType
  className?: string
  delay?: number
  clip?: boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !clip) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("in")
          io.disconnect()
        }
      },
      { rootMargin: "0px 0px -12% 0px" }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [clip])
  if (clip)
    return (
      <Tag ref={ref} data-reveal-clip="" className={`reveal-clip ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
        {children}
      </Tag>
    )
  return (
    <Tag data-reveal="" data-reveal-delay={delay || undefined} className={className}>
      {children}
    </Tag>
  )
}
