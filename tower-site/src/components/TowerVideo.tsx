import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import { FLOOR_COUNT, floorCentre, floorPath, glassPath, slabY, TOWER, TOWER_HI } from "@/lib/tower"

export type TowerHandle = {
  /** Kept for the callers that move the band from elsewhere on the page. */
  focus: (floor: number) => void
  /** Flies in on the chosen floor and through its glass; resolves as the room should start to show. */
  enter: (floor: number) => Promise<void>
  /** Pulls back out of the glass to the marina. */
  exit: () => Promise<void>
}

type Props = {
  availability: number[]
  selected: number
  onHover: (floor: number | null, x: number, y: number) => void
  onPick: (floor: number, viaTouch: boolean) => void
}

/** The render is 16:9. */
const RATIO = 5440 / 3072
/** The push: about seven floors fill the screen. */
const PUSH = 3.4
/** The dive: past the glass, where the room takes over. */
const DIVE = 11
/** How far a drag turns the view, in degrees. */
const TURN_Y = 7
const TURN_X = 3

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const tween = (target: gsap.TweenTarget, vars: gsap.TweenVars) =>
  new Promise<void>((resolve) => {
    gsap.to(target, { ...vars, onComplete: () => resolve() })
  })

const breatheOn = (el: HTMLElement) => {
  gsap.set(el, { transformOrigin: "35% 55%", x: 0, y: 0 })
  return gsap.fromTo(el, { scale: 1 }, { scale: 1.035, duration: 14, ease: "sine.inOut", yoyo: true, repeat: -1 })
}

/** The hero, after the reference Raz picked: a glass tower on a marina in
 * golden light, a floor lit on the facade, and choosing it flies the camera
 * to that floor and in through its glass.
 *
 * At rest the 4K render drifts slowly, as if held from a drone, and a drag
 * turns it in perspective so the tower can be seen a little from the side.
 * Hit testing is done by the floor paths themselves, so it stays exact at any
 * angle. Entering is one move: the camera pushes in on the chosen floor and
 * keeps going through its glass, and the room fades up as the camera passes
 * it, still moving forward. No clip in between, so nothing changes mid-way. */
export const TowerVideo = forwardRef<TowerHandle, Props>(function TowerVideo({ availability, selected, onHover, onPick }, ref) {
  const host = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const tilt = useRef<HTMLDivElement>(null)
  const breathe = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  /** the camera is moving: the band and its number step aside */
  const [flying, setFlying] = useState(false)
  const [hi, setHi] = useState(false)
  const cb = useRef({ onHover, onPick })
  cb.current = { onHover, onPick }
  const flyingRef = useRef(false)
  flyingRef.current = flying
  const breath = useRef<gsap.core.Tween | null>(null)
  const reduce = useRef(false)
  /** the turn: where the pointer wants it, and where it is */
  const turn = useRef({ tx: 0, ty: 0, x: 0, y: 0, hold: false, still: false })

  useLayoutEffect(() => {
    reduce.current = matchMedia("(prefers-reduced-motion: reduce)").matches
  }, [])

  /* lay the stage out: a wide screen shows the frame as composed, the tower
     left of centre and the sky free for the panel; an upright one centres
     the tower */
  const layout = useCallback(() => {
    const s = stage.current
    const h = host.current
    if (!s || !h) return null
    const W = h.clientWidth
    const H = h.clientHeight
    const sw = W / H > RATIO ? W : H * RATIO
    const sh = sw / RATIO
    const anchor = W / H > 1.2 ? 0.5 : (TOWER.left + TOWER.right) / 2
    const left = Math.max(W - sw, Math.min(0, W / 2 - anchor * sw))
    const top = Math.max(H - sh, Math.min(0, H * 0.45 - 0.45 * sh))
    s.style.width = `${sw}px`
    s.style.height = `${sh}px`
    s.style.transform = `translate3d(${left}px, ${top}px, 0)`
    return { W, H, sw, sh, left, top }
  }, [])

  useEffect(() => {
    layout()
    const ro = new ResizeObserver(() => layout())
    if (host.current) ro.observe(host.current)
    return () => ro.disconnect()
  }, [layout])

  /* the render is never quite still: a slow push in and out, like a held drone */
  useEffect(() => {
    const el = breathe.current
    if (!el || reduce.current) return
    breath.current = breatheOn(el)
    return () => {
      breath.current?.kill()
    }
  }, [])

  /* the sharp crop of the tower arrives after the page has painted */
  useEffect(() => {
    const go = () => {
      const img = new Image()
      img.src = "/tower/tower-hi.webp"
      img
        .decode()
        .then(() => setHi(true))
        .catch(() => undefined)
    }
    const id = window.setTimeout(go, 900)
    return () => clearTimeout(id)
  }, [])

  /* pointer: hover lights a floor, a drag turns the view, a tap picks */
  useEffect(() => {
    const el = host.current
    if (!el) return
    const floorOf = (e: PointerEvent) => {
      if (flyingRef.current) return null
      const hit = (e.target as Element | null)?.closest?.("[data-floor]")
      return hit ? Number(hit.getAttribute("data-floor")) : null
    }
    let down: { x: number; y: number; ty: number; tx: number; moved: boolean } | null = null
    const t = turn.current
    const start = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button, a, input")) return
      if (e.pointerType === "mouse" && e.button !== 0) return
      down = { x: e.clientX, y: e.clientY, ty: t.ty, tx: t.tx, moved: false }
    }
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      if (down) {
        const dx = e.clientX - down.x
        const dy = e.clientY - down.y
        if (!down.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
          down.moved = true
          t.hold = true
          el.style.cursor = ""
        }
        if (down.moved) {
          t.ty = Math.max(-TURN_Y, Math.min(TURN_Y, down.ty + (dx / r.width) * TURN_Y * 2.4))
          t.tx = Math.max(-TURN_X, Math.min(TURN_X, down.tx - (dy / r.height) * TURN_X * 2))
          return
        }
      }
      if (e.pointerType !== "mouse") return
      // a mouse at rest leans the view a little toward itself
      t.ty = ((e.clientX - r.left) / r.width - 0.5) * 2.4
      t.tx = -((e.clientY - r.top) / r.height - 0.5) * 1.2
      const f = floorOf(e)
      setHover(f)
      cb.current.onHover(f, e.clientX, e.clientY)
      el.style.cursor = f ? "pointer" : ""
    }
    const up = (e: PointerEvent) => {
      const was = down
      down = null
      t.hold = false
      el.style.cursor = ""
      if (!was) return
      if (was.moved) {
        // let go: the view eases back toward where it was held from
        t.ty *= 0.35
        t.tx *= 0.35
        return
      }
      const f = floorOf(e)
      if (f) cb.current.onPick(f, e.pointerType !== "mouse")
    }
    const leave = () => {
      if (down) return
      t.ty = 0
      t.tx = 0
      setHover(null)
      cb.current.onHover(null, 0, 0)
    }
    el.addEventListener("pointerdown", start)
    el.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
    el.addEventListener("pointerleave", leave)
    return () => {
      el.removeEventListener("pointerdown", start)
      el.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      el.removeEventListener("pointerleave", leave)
    }
  }, [])

  /* stop the turn and square the view up before the camera moves */
  const square = useCallback(async () => {
    const t = turn.current
    const el = tilt.current
    t.still = true
    t.tx = t.ty = t.x = t.y = 0
    if (el) await tween(el, { rotationY: 0, rotationX: 0, scale: 1, duration: 0.5, ease: "power2.out" })
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      focus() {
        setHover(null)
      },
      async enter(f) {
        const b = breathe.current
        setHover(null)
        cb.current.onHover(null, 0, 0)
        if (reduce.current || !b) return
        breath.current?.kill()
        await Promise.all([square(), tween(b, { scale: 1, x: 0, y: 0, duration: 0.5, ease: "power2.out" })])
        const box = layout()
        if (!box) return
        const p = floorCentre(f)
        gsap.set(b, { transformOrigin: `${p.x * 100}% ${p.y * 100}%` })
        const cx = box.W / 2 - box.left - p.x * box.sw
        const cy = box.H / 2 - box.top - p.y * box.sh
        setFlying(true)
        // one move: close in on the floor, and without stopping, on through its glass
        const tl = gsap.timeline()
        tl.to(b, { x: cx, y: cy, scale: PUSH, duration: 2.1, ease: "power2.inOut" })
        tl.to(b, { scale: DIVE, duration: 1.3, ease: "power2.in" }, "-=0.15")
        // the room starts to show as the camera reaches the glass
        await wait(2100 + 450)
      },
      async exit() {
        const b = breathe.current
        if (!b || reduce.current) {
          setFlying(false)
          return
        }
        // back out of the glass, then off the floor to the marina
        const tl = gsap.timeline()
        tl.to(b, { scale: PUSH, duration: 1.1, ease: "power2.out" })
        tl.to(b, { x: 0, y: 0, scale: 1, duration: 1.8, ease: "power2.inOut" }, "-=0.2")
        await wait(1500)
        setFlying(false)
        await tl.then()
        breath.current = breatheOn(b)
        const el = tilt.current
        if (el) gsap.set(el, { clearProps: "transform" })
        turn.current.still = false
      },
    }),
    [layout, square]
  )

  const band = hover ?? selected
  const free = (availability[band - 1] ?? 0) > 0
  // the number sits off the tower's right edge, level with the floor's middle there
  const tagY = (slabY(17 - band, TOWER.right) + slabY(18 - band, TOWER.right)) / 2
  const floors = Array.from({ length: FLOOR_COUNT }, (_, i) => i + 1)

  return (
    <div
      ref={host}
      className="absolute inset-0 touch-pan-y overflow-hidden bg-[#8fb3cf] select-none"
    >
      <div ref={stage} className="absolute top-0 left-0 will-change-transform">
        <div ref={tilt} className="absolute inset-0 will-change-transform" style={{ transformOrigin: "35% 45%" }}>
          <div ref={breathe} className="absolute inset-0 will-change-transform">
            <img
              src="/tower/marina.webp"
              srcSet="/tower/marina-sm.webp 1600w, /tower/marina.webp 3200w"
              sizes="(min-aspect-ratio: 16/9) 100vw, 178vh"
              alt="הדמיית מגדל נוף, מגדל זכוכית מעוגל מעל המרינה בשעת זהב"
              fetchPriority="high"
              draggable={false}
              className="absolute inset-0 h-full w-full"
            />
            {hi && (
              <img
                src="/tower/tower-hi.webp"
                alt=""
                aria-hidden
                draggable={false}
                className="absolute"
                style={{
                  left: `${TOWER_HI.left * 100}%`,
                  top: `${TOWER_HI.top * 100}%`,
                  width: `${TOWER_HI.width * 100}%`,
                  height: `${TOWER_HI.height * 100}%`,
                }}
              />
            )}
            {/* the floor's lights: only its glass, as if the rooms behind it were lit */}
            <div
              aria-hidden
              className="pointer-events-none absolute transition-opacity duration-500"
              style={{
                left: `${TOWER_HI.left * 100}%`,
                top: `${TOWER_HI.top * 100}%`,
                width: `${TOWER_HI.width * 100}%`,
                height: `${TOWER_HI.height * 100}%`,
                opacity: flying ? 0 : 1,
                mixBlendMode: "screen",
                WebkitMaskImage: "url(/tower/glass-mask.webp)",
                maskImage: "url(/tower/glass-mask.webp)",
                WebkitMaskSize: "100% 100%",
                maskSize: "100% 100%",
              }}
            >
              <svg
                viewBox={`${TOWER_HI.left} ${TOWER_HI.top} ${TOWER_HI.width} ${TOWER_HI.height}`}
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
              >
                <defs>
                  <linearGradient id="lit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor={free ? "#ffcf6a" : "#f2f6f9"} stopOpacity={free ? 1 : 0.8} />
                    <stop offset="1" stopColor={free ? "#ffab3d" : "#ffffff"} stopOpacity={free ? 1 : 0.7} />
                  </linearGradient>
                </defs>
                <path d={glassPath(band)} fill="url(#lit)" />
              </svg>
            </div>
            {/* the floor, drawn on the arch of its two slabs; every floor is also its own hit area */}
            <svg
              aria-hidden
              viewBox="0 0 1 1"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <path
                d={glassPath(band)}
                fill="none"
                stroke={free ? "#ffd27a" : "rgba(255,255,255,.9)"}
                strokeWidth={1.5}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                className="transition-opacity duration-500"
                style={{ opacity: flying ? 0 : 1, filter: `drop-shadow(0 0 6px ${free ? "rgba(255,190,80,.8)" : "rgba(255,255,255,.6)"})` }}
              />
              {!flying &&
                floors.map((f) => <path key={f} d={floorPath(f)} data-floor={f} fill="transparent" style={{ pointerEvents: "all", cursor: "pointer" }} />)}
            </svg>
            <div
              aria-hidden
              className={`pointer-events-none absolute flex items-center gap-2.5 transition-opacity duration-300 ${flying ? "opacity-0" : "opacity-100"}`}
              style={{ left: `${(TOWER.right + 0.006) * 100}%`, top: `${tagY * 100}%`, transform: "translateY(-50%)" }}
            >
              <span className="block h-px w-7 bg-[#f4ecd2]/80" />
              <span className="num text-[30px] leading-none font-extralight text-[#f4ecd2] [text-shadow:0_1px_12px_rgba(20,30,45,.35)]">{band}</span>
            </div>
          </div>
        </div>
      </div>

      {/* the panel's side darkens a little so its type stays readable */}
      <div
        className={`pointer-events-none absolute inset-0 bg-[linear-gradient(to_left,rgba(10,20,35,.26),rgba(10,20,35,0)_45%)] transition-opacity duration-700 ${flying ? "opacity-0" : ""}`}
      />
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-[linear-gradient(to_top,rgba(10,20,35,.3),transparent)] transition-opacity duration-700 ${flying ? "opacity-0" : ""}`}
      />
    </div>
  )
})
