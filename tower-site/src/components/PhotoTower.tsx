import { forwardRef, lazy, Suspense, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import { FLOORS } from "@/lib/units"

const PanoViewer = lazy(() => import("@/components/PanoViewer").then((m) => ({ default: m.PanoViewer })))

export type TowerHandle = {
  focus: (floor: number) => void
  enter: (floor: number) => Promise<void>
  exit: () => Promise<void>
}

type Props = {
  availability: number[]
  selected: number
  /** Which panorama a floor opens: /pano/<key>.webp */
  panoFor: (floor: number) => string
  onHover: (floor: number | null, x: number, y: number) => void
  onPick: (floor: number, viaTouch: boolean) => void
}

/* The render is 2688x1520. These are measured off it: the facade's outer edges,
 * the top of floor 17 and the top of the lobby, as a share of the image. The
 * seventeen slabs between those two lines are evenly spaced (61.5px apart), so
 * one division puts every band on a real floor. */
const IMG = { w: 2688, h: 1520 }
const TOWER = { left: 0.1183, right: 0.2827, top: 0.0987, bottom: 0.7862 }

type Layout = { left: number; top: number; w: number; h: number; vw: number; vh: number }

/** Where the image sits in a box of vw x vh. Wide screens: cover, a little
 * oversized, slid so the tower clears the floor strip. Phones: sized by the
 * tower, centred, so the title above it and the card below it both fit. */
function layoutFor(vw: number, vh: number): Layout {
  const aspect = IMG.w / IMG.h
  const towerH = TOWER.bottom - TOWER.top
  if (vw < 768) {
    let h = (vh * 0.52) / towerH
    let w = h * aspect
    if (w < vw) {
      w = vw
      h = w / aspect
    }
    const top = vh * 0.25 - TOWER.top * h
    const centre = ((TOWER.left + TOWER.right) / 2) * w
    const left = Math.min(0, Math.max(vw - w, vw / 2 - centre))
    return { left, top, w, h, vw, vh }
  }
  const s = Math.max(vw / IMG.w, vh / IMG.h) * 1.12
  const w = IMG.w * s
  const h = IMG.h * s
  const stripRight = Math.max(16, vw * 0.05) + 92 + 48
  const left = Math.min(0, Math.max(vw - w, stripRight - TOWER.left * w))
  const top = Math.min(0, Math.max(vh - h, vh * 0.1 - TOWER.top * h))
  return { left, top, w, h, vw, vh }
}

function floorRect(l: Layout, f: number) {
  const top = l.top + TOWER.top * l.h
  const fh = ((TOWER.bottom - TOWER.top) * l.h) / FLOORS
  return {
    x: l.left + TOWER.left * l.w,
    w: (TOWER.right - TOWER.left) * l.w,
    y: top + (FLOORS - f) * fh,
    h: fh,
  }
}

export const PhotoTower = forwardRef<TowerHandle, Props>(function PhotoTower(
  { availability, selected, panoFor, onHover, onPick },
  ref
) {
  const boxRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const veilRef = useRef<HTMLDivElement>(null)
  const panoRef = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState<Layout | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const [pano, setPano] = useState<string | null>(null)
  const [pulse, setPulse] = useState(0)
  const busy = useRef(false)
  const layoutRef = useRef<Layout | null>(null)
  layoutRef.current = layout

  useLayoutEffect(() => {
    const el = boxRef.current
    if (!el) return
    const measure = () => setLayout(layoutFor(el.clientWidth, el.clientHeight))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  /** Pointer position to floor, or null when it is off the facade. */
  const floorAt = useCallback((clientX: number, clientY: number) => {
    const l = layoutRef.current
    const el = boxRef.current
    if (!l || !el) return null
    const r = el.getBoundingClientRect()
    const x = clientX - r.left
    const y = clientY - r.top
    const x0 = l.left + TOWER.left * l.w
    const x1 = l.left + TOWER.right * l.w
    const y0 = l.top + TOWER.top * l.h
    const y1 = l.top + TOWER.bottom * l.h
    const pad = (x1 - x0) * 0.12
    if (x < x0 - pad || x > x1 + pad || y < y0 || y > y1) return null
    return Math.min(FLOORS, Math.max(1, Math.ceil((y1 - y) / ((y1 - y0) / FLOORS))))
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      focus() {
        setPulse((p) => p + 1)
      },
      enter(f) {
        const l = layoutRef.current
        if (!l || busy.current) return Promise.resolve()
        busy.current = true
        setHover(null)
        setPano(panoFor(f))
        const r = floorRect(l, f)
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
        return new Promise<void>((done) => {
          const tl = gsap.timeline({
            onComplete: () => {
              busy.current = false
              done()
            },
          })
          tl.set(stageRef.current, { transformOrigin: `${r.x + r.w / 2}px ${r.y + r.h / 2}px` })
          if (!reduce) tl.to(stageRef.current, { scale: 6, duration: 1.4, ease: "power3.in" }, 0)
          tl.to(veilRef.current, { opacity: 1, duration: reduce ? 0.25 : 0.5, ease: "power1.in" }, reduce ? 0 : 0.95)
          tl.set(panoRef.current, { display: "block" })
          tl.fromTo(panoRef.current, { opacity: 0, scale: reduce ? 1 : 1.08 }, { opacity: 1, scale: 1, duration: 0.9, ease: "power2.out" })
        })
      },
      exit() {
        if (busy.current) return Promise.resolve()
        busy.current = true
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
        return new Promise<void>((done) => {
          const tl = gsap.timeline({
            onComplete: () => {
              busy.current = false
              setPano(null)
              done()
            },
          })
          tl.to(panoRef.current, { opacity: 0, duration: 0.45, ease: "power1.in" })
          tl.set(panoRef.current, { display: "none" })
          tl.to(veilRef.current, { opacity: 0, duration: 0.6 }, reduce ? undefined : "<0.3")
          if (!reduce) tl.to(stageRef.current, { scale: 1, duration: 1.2, ease: "power3.out" }, "<")
        })
      },
    }),
    [panoFor]
  )

  useEffect(() => () => onHover(null, 0, 0), [onHover])

  const shown = hover ?? selected
  const band = layout ? floorRect(layout, shown) : null
  const free = availability[shown - 1] ?? 0
  const tone = free > 0 ? "95,225,214" : "255,199,119"

  return (
    <div ref={boxRef} className="absolute inset-0 overflow-hidden bg-[#141a26]">
      <div
        ref={stageRef}
        className="absolute inset-0 cursor-pointer touch-manipulation will-change-transform"
        onPointerMove={(e) => {
          if (busy.current || pano || e.pointerType === "touch") return
          const f = floorAt(e.clientX, e.clientY)
          setHover(f)
          onHover(f, e.clientX, e.clientY)
        }}
        onPointerLeave={() => {
          setHover(null)
          onHover(null, 0, 0)
        }}
        onClick={(e) => {
          if (busy.current || pano) return
          const f = floorAt(e.clientX, e.clientY)
          const touch = (e.nativeEvent as PointerEvent).pointerType === "touch"
          if (f) onPick(f, touch)
        }}
      >
        {/* on a phone the photo starts below the title; the space above takes
            the colour of the sky at the photo's top edge so there is no seam */}
        {layout && layout.top > 0 && (
          <div
            className="absolute inset-x-0 top-0 bg-[linear-gradient(to_bottom,#0b1526,#133370)]"
            style={{ height: layout.top + 1 }}
          />
        )}
        {layout && (
          <img
            src="/tower-dusk.webp"
            srcSet="/tower-dusk-sm.webp 1344w, /tower-dusk.webp 2688w"
            sizes={`${Math.round(layout.w)}px`}
            alt="הדמיית מגדל נוף בשעת דמדומים, מול הים"
            draggable={false}
            fetchPriority="high"
            className="absolute max-w-none select-none"
            style={{ left: layout.left, top: layout.top, width: layout.w, height: layout.h }}
          />
        )}
        {/* the sea side darkens toward the copy, so white text stays readable */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_left,rgba(11,21,38,.55),rgba(11,21,38,0)_55%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,rgba(11,21,38,.75),transparent)]" />

        {band && (
          <div
            key={pulse}
            aria-hidden
            className="pointer-events-none absolute transition-[top] duration-150 ease-out motion-safe:animate-[band_.6s_ease-out]"
            style={{
              left: band.x - band.w * 0.04,
              width: band.w * 1.08,
              top: band.y,
              height: band.h,
              background: `linear-gradient(90deg, rgba(${tone},.10), rgba(${tone},.42) 50%, rgba(${tone},.10))`,
              boxShadow: `0 0 0 1.5px rgba(${tone},.95), 0 0 28px 6px rgba(${tone},.45)`,
              borderRadius: 3,
            }}
          />
        )}
        {band && (
          <div
            aria-hidden
            className="pointer-events-none absolute flex items-center gap-2 transition-[top] duration-150 ease-out"
            style={{ left: band.x + band.w * 1.08, top: band.y + band.h / 2, transform: "translateY(-50%)" }}
          >
            <span className="block h-px w-6" style={{ background: `rgb(${tone})` }} />
            <span className="num rounded-md bg-night/80 px-2 py-0.5 text-[13px] font-bold text-ink backdrop-blur">{shown}</span>
          </div>
        )}
      </div>

      <div ref={veilRef} className="pointer-events-none absolute inset-0 bg-night opacity-0" />

      <div ref={panoRef} className="absolute inset-0 hidden">
        {pano && (
          <Suspense fallback={<div className="absolute inset-0 grid place-items-center text-mute">טוען את הדירה…</div>}>
            <PanoViewer src={pano} />
          </Suspense>
        )}
      </div>
    </div>
  )
})
