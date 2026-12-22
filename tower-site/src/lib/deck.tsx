import { useCallback, useLayoutEffect, useRef, type ReactNode } from "react"
import gsap from "gsap"

/** A swipe that moves under the finger (Raz, 12-22: "smooth transitions on swipe,
 * GSAP for gentle motion"). Only the current picture and its two neighbours are
 * drawn; the track follows the pointer 1:1, and on release GSAP carries it on to
 * the next picture or springs it back. In Hebrew the next picture lies to the
 * left, as a reader turns the page. The index changes only once the move ends,
 * and the track is reset to 0 in the same frame the new pictures are placed. */
const still = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches

export function useDeck(count: number, index: number, setIndex: (i: number) => void) {
  const track = useRef<HTMLDivElement>(null)
  const area = useRef<HTMLElement | null>(null)
  const busy = useRef(false)
  const moved = useRef(false)
  const rtl = () => document.documentElement.dir === "rtl"
  const width = () => track.current?.offsetWidth ?? innerWidth

  // the new index is drawn with the track back at rest
  useLayoutEffect(() => {
    if (track.current) gsap.set(track.current, { x: 0 })
    busy.current = false
  }, [index])

  /** d = +1 for the next picture, -1 for the previous one */
  const go = useCallback(
    (d: number, fromVelocity = 0) => {
      if (busy.current || count < 2 || !track.current) return
      busy.current = true
      const sign = rtl() ? 1 : -1 // next is to the left in Hebrew, so the track moves right
      gsap.to(track.current, {
        x: d * sign * width(),
        duration: still() ? 0 : Math.max(0.45, 0.9 - Math.abs(fromVelocity) * 0.15),
        ease: "power3.out",
        onComplete: () => setIndex((index + d + count) % count),
      })
    },
    [count, index, setIndex],
  )

  const bind = {
    onPointerDown: (e: React.PointerEvent) => {
      if (busy.current || count < 2 || e.button !== 0) return
      const x0 = e.clientX
      const y0 = e.clientY
      let last = x0
      let lastT = performance.now()
      let v = 0
      let dir: "x" | "y" | null = null
      moved.current = false
      area.current = e.currentTarget as HTMLElement
      gsap.killTweensOf(track.current)
      const move = (ev: PointerEvent) => {
        const dx = ev.clientX - x0
        if (!dir) {
          if (Math.abs(dx) < 6 && Math.abs(ev.clientY - y0) < 6) return
          dir = Math.abs(dx) > Math.abs(ev.clientY - y0) ? "x" : "y"
        }
        if (dir === "y") return
        moved.current = true
        const now = performance.now()
        v = (ev.clientX - last) / Math.max(1, now - lastT) // px per ms
        last = ev.clientX
        lastT = now
        gsap.set(track.current, { x: dx })
      }
      const up = (ev: PointerEvent) => {
        removeEventListener("pointermove", move)
        removeEventListener("pointerup", up)
        removeEventListener("pointercancel", up)
        if (dir !== "x") return
        const dx = ev.clientX - x0
        const fling = Math.abs(v) > 0.45 && Math.abs(dx) > 30
        if (Math.abs(dx) > width() * 0.18 || fling) {
          const towardLeft = (fling ? v : dx) < 0
          // dragging left reveals what lies to the right: next in English, previous in Hebrew
          go(towardLeft !== rtl() ? 1 : -1, v)
        } else {
          gsap.to(track.current, { x: 0, duration: still() ? 0 : 0.6, ease: "elastic.out(1, 0.75)" })
        }
      }
      addEventListener("pointermove", move)
      addEventListener("pointerup", up)
      addEventListener("pointercancel", up)
    },
    // a drag is not a click: the gallery behind must not close, a link must not open
    onClickCapture: (e: React.MouseEvent) => {
      if (moved.current) {
        e.stopPropagation()
        e.preventDefault()
        moved.current = false
      }
    },
  }
  return { track, bind, go }
}

/** The three visible slots, placed by offset from the current picture. */
export function Deck({ count, index, track, render, className = "" }: { count: number; index: number; track: React.RefObject<HTMLDivElement | null>; render: (k: number, offset: number) => ReactNode; className?: string }) {
  const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl"
  const slots = count < 2 ? [0] : [-1, 0, 1]
  return (
    <div ref={track} className={`absolute inset-0 will-change-transform ${className}`}>
      {slots.map((o) => (
        <div key={o} className="absolute inset-0 overflow-hidden" style={{ transform: `translateX(${o * (rtl ? -100 : 100)}%)` }} aria-hidden={o !== 0 || undefined}>
          {render((index + o + count) % count, o)}
        </div>
      ))}
    </div>
  )
}
