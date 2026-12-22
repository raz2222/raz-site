import { useEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

/** A number that runs up from zero the first time it is on screen (Raz, 12-22: "numbers should run like a counter").
 * The final value is in the markup from the start, so a reader, a crawler or reduced motion sees it as is. */
export function Count({ value, className = "", duration = 1.8 }: { value: string | number; className?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const text = String(value)
  useEffect(() => {
    const el = ref.current
    const m = text.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/)
    if (!el || !m) return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-still")) return
    const [, pre, num, post] = m
    const end = parseFloat(num.replace(/,/g, ""))
    const commas = num.includes(",")
    const show = (n: number) => (el.textContent = pre + (commas ? Math.round(n).toLocaleString("en-US") : String(Math.round(n))) + post)
    /* a year runs up from a dozen years before, not from zero */
    const from = !commas && end >= 1900 && end < 2100 ? end - 12 : 0
    const o = { n: from }
    show(from)
    const tw = gsap.to(o, {
      n: end,
      duration,
      ease: "power3.out",
      paused: true,
      onUpdate: () => show(o.n),
    })
    const st = ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: () => tw.play() })
    return () => {
      st.kill()
      tw.kill()
      el.textContent = text
    }
  }, [text, duration])
  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  )
}
