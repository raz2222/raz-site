import { useEffect, useRef, type ElementType, type ReactNode } from "react"

/** The scroll-in, once: text rises and fades, an image (clip) opens from
 * behind a horizontal mask. Off under reduced motion (see index.css). */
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
    if (!el) return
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
  }, [])
  return (
    <Tag ref={ref} className={`${clip ? "reveal-clip" : "reveal"} ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </Tag>
  )
}
