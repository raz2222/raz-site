import { useLayoutEffect, useRef, type ReactNode } from "react"
import gsap from "gsap"
import { SplitText } from "gsap/SplitText"

gsap.registerPlugin(SplitText)

/** A section headline that rises word by word out of a mask the first time it
 * comes on screen: React Bits' SplitText effect (words, mask, the same timing
 * as on Mitve), done with GSAP's own SplitText on the element so the bold run
 * inside a headline survives (Raz, 12-22). Off under reduced motion and the
 * accessibility menu's "stop animations". `useReveal` skips it (`data-split`). */
export function SplitHeading({ className = "", children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-still")) return
    let split: SplitText | null = null
    let io: IntersectionObserver | null = null
    const ctx = gsap.context(() => {
      split = new SplitText(el, { type: "words", mask: "words" })
      gsap.set(split.words, { yPercent: 110 })
      io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return
          io?.disconnect()
          gsap.to(split!.words, { yPercent: 0, duration: 1.1, ease: "power3.out", stagger: 0.07 })
        },
        { rootMargin: "0px 0px -10% 0px" }
      )
      io.observe(el)
    }, el)
    return () => {
      io?.disconnect()
      ctx.revert()
      split?.revert()
    }
  }, [])
  return (
    <h2 ref={ref} data-split="" className={className}>
      {children}
    </h2>
  )
}
