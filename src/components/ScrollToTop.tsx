import { useEffect, useLayoutEffect } from "react"
import { useLocation } from "react-router-dom"

/**
 * Every new page opens at its top.
 *
 * Raz, 2026-12-20, on his iPhone: opening a project landed at the bottom of
 * the page. Pages are lazy, so between routes the Suspense fallback leaves
 * only the header and footer and the old scroll offset is clamped to the
 * footer. A plain scrollTo(0, 0) then inherits `scroll-behavior: smooth`
 * from index.css and becomes an animation, which Safari abandons when the
 * new page's content lands mid-way. So: an instant jump, before paint, and
 * again for the next moments while the lazy page mounts, unless the visitor
 * has started scrolling or the address carries a #hash to scroll to.
 */
// Layout effect in the browser (before paint); plain effect while prerendering,
// where neither runs and React would otherwise warn.
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect

export function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useBeforePaint(() => {
    if (hash) return
    if ("scrollRestoration" in history) history.scrollRestoration = "manual"

    const top = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior })
    top()

    let cancelled = false
    const stop = () => { cancelled = true }
    const events = ["wheel", "touchstart", "keydown"] as const
    events.forEach((e) => window.addEventListener(e, stop, { passive: true, once: true }))

    const timers = [0, 60, 200, 450, 900].map((ms) =>
      window.setTimeout(() => { if (!cancelled) top() }, ms),
    )
    return () => {
      timers.forEach(clearTimeout)
      events.forEach((e) => window.removeEventListener(e, stop))
    }
  }, [pathname, hash])

  return null
}
