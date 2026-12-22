import { useEffect } from "react"

/* The scroll-in for text, done from outside the components: what is listed
   here, inside a `.sec` section or a `[data-reveal]` wrapper, fades up 20px
   the first time it enters the screen, a beat apart within a section.
   The hidden state exists only as an attribute this file sets (`data-rv`, see
   index.css), so without script, under reduced motion, or before this runs,
   everything is simply visible. React never renders that attribute, so a
   re-render cannot strip or restore it; a remount makes new nodes and the
   effect starts over. Anything rendered later (units arriving, a tab's new
   panel) or not on the page at that moment (a closed accordion) is not marked
   and shows at once. */
const ROOTS = ".sec, [data-reveal]"
const ITEMS = "h2, h3, p, li, dl, table, form, figure, blockquote, .card, [data-reveal]"
const STEP = 70
const MAX_STEPS = 5
const DURATION = 700

export function useReveal() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const found = new Set<HTMLElement>()
    document.querySelectorAll<HTMLElement>(ROOTS).forEach((root) => {
      if (root.matches("[data-reveal]")) found.add(root)
      root.querySelectorAll<HTMLElement>(ITEMS).forEach((el) => found.add(el))
    })
    // the innermost wins: a wrapper whose lines move on their own stays put
    // and only what is on the page now: a line folded away in a closed <details>
    // or a hidden tab is never seen arriving, so it must not be left waiting
    const shown = (el: HTMLElement) =>
      !el.closest("details:not([open])") && (typeof el.checkVisibility === "function" ? el.checkVisibility() : el.offsetParent !== null)
    const items = [...found].filter((el) => !el.hasAttribute("data-split") && !el.querySelector(ITEMS) && !el.closest("[data-reveal-clip]") && shown(el))
    const timers = new Set<number>()
    const clear = (el: HTMLElement) => {
      el.removeAttribute("data-rv")
      el.style.removeProperty("--rv-d")
    }

    const io = new IntersectionObserver(
      (entries) => {
        const steps = new Map<Element | null, number>()
        for (const e of entries) {
          const el = e.target as HTMLElement
          // scrolled past without being seen (an anchor jump): just show it
          if (!e.isIntersecting) {
            if (e.boundingClientRect.bottom < 0) {
              clear(el)
              io.unobserve(el)
            }
            continue
          }
          io.unobserve(el)
          const sec = el.closest(".sec")
          const i = steps.get(sec) ?? 0
          steps.set(sec, i + 1)
          const own = Number(el.closest<HTMLElement>("[data-reveal-delay]")?.dataset.revealDelay) || 0
          const delay = own + Math.min(i, MAX_STEPS) * STEP
          el.style.setProperty("--rv-d", `${delay}ms`)
          el.setAttribute("data-rv", "in")
          // then hand the element back, so its own hover transitions are its own again
          const t = window.setTimeout(() => {
            timers.delete(t)
            clear(el)
          }, delay + DURATION + 80)
          timers.add(t)
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    )
    for (const el of items) {
      el.setAttribute("data-rv", "")
      io.observe(el)
    }
    return () => {
      io.disconnect()
      timers.forEach((t) => clearTimeout(t))
      items.forEach(clear)
    }
  }, [])
}
