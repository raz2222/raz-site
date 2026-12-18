import { L } from "@/lib/i18n"
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"

export type Spot = { id: string; x: number; y: number; label: string }

/** The stills are 5440×3072 (Kling, 4K, 16:9). */
const RATIO = 5440 / 3072
/** The stage is a little larger than the screen, so there is room to look around. */
const OVER = 1.06

type Layer = { id: number; file: string; spots: Spot[]; alt: string }

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Inside the apartment: each room is one 4K still that fills the screen.
 *
 * A mouse leans the picture a little toward where it points; a finger drags it
 * sideways, which on an upright phone is how you see the rest of the room.
 * The doorways are hotspots placed as fractions of the still, so they stay on
 * the door at every size.
 *
 * There is no cut between rooms. A click zooms toward the door it was on; the
 * next room is decoded meanwhile, then laid over the first and settles from a
 * slight zoom as it fades up, so one room dissolves into the next. */
export function PhotoTour({
  src,
  spots,
  alt,
  intro,
  onSpot,
  onLoad,
}: {
  /** the still's path without extension */
  src: string
  spots: Spot[]
  alt: string
  intro?: boolean
  onSpot: (id: string) => void
  onLoad?: () => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const panEl = useRef<HTMLDivElement>(null)
  const layerEls = useRef(new Map<number, HTMLDivElement>())
  const [layers, setLayers] = useState<Layer[]>([])
  const [box, setBox] = useState({ sw: 0, sh: 0, W: 0, H: 0 })
  const boxRef = useRef(box)
  boxRef.current = box
  const introRef = useRef(intro)
  introRef.current = intro
  const loaded = useRef(onLoad)
  loaded.current = onLoad
  const reduce = useRef(false)
  const aimed = useRef<Promise<unknown> | null>(null)
  const dragged = useRef(false)
  const nextId = useRef(0)

  /* stage size: cover the screen at the still's own ratio, plus a margin */
  useLayoutEffect(() => {
    reduce.current = matchMedia("(prefers-reduced-motion: reduce)").matches
    const el = host.current
    if (!el) return
    const measure = () => {
      const W = el.clientWidth
      const H = el.clientHeight
      let sw: number, sh: number
      if (W / H > RATIO) {
        sw = W * OVER
        sh = sw / RATIO
      } else {
        sh = H * OVER
        sw = sh * RATIO
      }
      setBox({ sw, sh, W, H })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  /* looking around: the mouse sets a target, a finger drags it; one loop eases toward it */
  useEffect(() => {
    const el = host.current
    if (!el) return
    const cur = { x: 0, y: 0 }
    const target = { x: 0, y: 0 }
    let down: { x: number; y: number; tx: number; ty: number } | null = null
    const limit = () => {
      const b = boxRef.current
      return { mx: Math.max(0, (b.sw - b.W) / 2), my: Math.max(0, (b.sh - b.H) / 2) }
    }
    const clamp = () => {
      const { mx, my } = limit()
      target.x = Math.max(-mx, Math.min(mx, target.x))
      target.y = Math.max(-my, Math.min(my, target.y))
    }
    const move = (e: PointerEvent) => {
      if (down) {
        const dx = e.clientX - down.x
        const dy = e.clientY - down.y
        if (Math.abs(dx) + Math.abs(dy) > 6) dragged.current = true
        target.x = down.tx + dx
        target.y = down.ty + dy
        clamp()
      } else if (e.pointerType === "mouse") {
        const r = el.getBoundingClientRect()
        const { mx, my } = limit()
        const wide = Math.min(mx, r.width * 0.03)
        target.x = -((e.clientX - r.left) / r.width - 0.5) * 2 * wide
        target.y = -((e.clientY - r.top) / r.height - 0.5) * 2 * Math.min(my, r.height * 0.03)
      }
    }
    const start = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return
      dragged.current = false
      down = { x: e.clientX, y: e.clientY, tx: target.x, ty: target.y }
    }
    const end = () => {
      down = null
    }
    el.addEventListener("pointerdown", start)
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", end)
    window.addEventListener("pointercancel", end)
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      clamp()
      const k = reduce.current ? 1 : 0.08
      cur.x += (target.x - cur.x) * k
      cur.y += (target.y - cur.y) * k
      if (panEl.current) panEl.current.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`
    }
    tick()
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener("pointerdown", start)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", end)
      window.removeEventListener("pointercancel", end)
    }
  }, [])

  const top = useCallback(() => {
    const last = layers[layers.length - 1]
    return last ? layerEls.current.get(last.id) : undefined
  }, [layers])

  /* lean in toward a point on the still: the start of a move to another room */
  const aim = useCallback(
    (x: number, y: number, scale = 1.35) => {
      const el = top()
      if (!el) return
      el.dataset.leaving = "1"
      el.style.transformOrigin = `${x * 100}% ${y * 100}%`
      gsap.to(el, { scale, duration: reduce.current ? 0 : 1.3, ease: "power2.in" })
      aimed.current = wait(reduce.current ? 0 : 380)
    },
    [top]
  )

  /* a new room: decode it first, so it never appears half drawn */
  const first = useRef(true)
  const spotsRef = useRef(spots)
  spotsRef.current = spots
  useEffect(() => {
    let live = true
    const small = window.innerWidth * Math.min(devicePixelRatio, 2) < 2000
    const file = `${src}${small ? "-sm" : ""}.webp`
    if (!first.current && !aimed.current) aim(0.5, 0.5, 1.12)
    const img = new Image()
    img.src = file
    const pending = aimed.current ?? Promise.resolve()
    aimed.current = null
    void Promise.all([img.decode().catch(() => undefined), pending]).then(() => {
      if (!live) return
      setLayers((prev) => [...prev, { id: nextId.current++, file, spots: spotsRef.current, alt }])
    })
    first.current = false
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src])

  /* the newest layer comes in over the last; then the old ones go */
  const newest = layers[layers.length - 1]
  useLayoutEffect(() => {
    if (!newest) return
    const el = layerEls.current.get(newest.id)
    if (!el) return
    const drop = () => setLayers((prev) => (prev.length > 1 ? prev.filter((l) => l.id >= newest.id) : prev))
    if (layers.length === 1) {
      // the first room: in place when the tour fades up, held close until then
      // held well forward: the camera is still diving through the glass as it shows
      gsap.set(el, { opacity: 1, scale: introRef.current && !reduce.current ? 1.22 : 1 })
    } else {
      gsap.fromTo(
        el,
        { opacity: 0, scale: 1.08 },
        { opacity: 1, scale: 1, duration: reduce.current ? 0.15 : 1.1, ease: "power2.out", onComplete: drop }
      )
    }
    loaded.current?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newest?.id])

  /* the parent lets go of the intro once the tour is on screen */
  useEffect(() => {
    if (intro) return
    const el = top()
    if (el && !el.dataset.leaving) gsap.to(el, { scale: 1, duration: reduce.current ? 0 : 2.2, ease: "power2.out" })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intro])

  useEffect(() => () => layerEls.current.forEach((el) => gsap.killTweensOf(el)), [])

  const { sw, sh, W, H } = box
  return (
    <div ref={host} className="absolute inset-0 cursor-grab touch-none overflow-hidden bg-[#1b1712] select-none active:cursor-grabbing">
      <div
        ref={panEl}
        className="absolute will-change-transform"
        style={{ width: sw, height: sh, left: (W - sw) / 2, top: (H - sh) / 2 }}
      >
        {layers.map((l, i) => (
          <div
            key={l.id}
            ref={(el) => {
              if (el) layerEls.current.set(l.id, el)
              else layerEls.current.delete(l.id)
            }}
            className="photo-layer absolute inset-0 will-change-transform"
            style={{ opacity: i === 0 ? 1 : 0 }}
          >
            <img src={l.file} alt={l.alt} draggable={false} className="absolute inset-0 h-full w-full" />
            {i === layers.length - 1 &&
              l.spots.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    if (dragged.current) return
                    aim(s.x, s.y)
                    onSpot(s.id)
                  }}
                  className="hotspot absolute"
                  style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, transform: "translate(-50%, -22px)" }}
                  aria-label={L(`מעבר ל${s.label}`, `Go to ${s.label}`)}
                >
                  <span className="hotspot-dot" aria-hidden />
                  <span className="hotspot-label">{s.label}</span>
                </button>
              ))}
          </div>
        ))}
      </div>
    </div>
  )
}
