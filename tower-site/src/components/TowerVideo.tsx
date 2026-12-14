import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import { ANGLES, CENTRE, FLOOR_COUNT, REST, STRIP_TOP, TOWER_HI, floorCentre, floorPath, floorTag, glassPath, type FrameGeo } from "@/lib/tower"

export type TowerHandle = {
  /** Kept for the callers that move the band from elsewhere on the page. */
  focus: (floor: number) => void
  /** Flies in on the chosen floor and through its glass; resolves as the room should start to show. */
  enter: (floor: number) => Promise<void>
  /** Pulls back out of the glass to the street. */
  exit: () => Promise<void>
}

type Props = {
  availability: number[]
  selected: number
  onHover: (floor: number | null, x: number, y: number) => void
  onPick: (floor: number, viaTouch: boolean) => void
}

/** The render is 16:9. */
const RATIO = 16 / 9
/** The push: the chosen floor fills most of the screen. */
const PUSH = 3.2
/** The dive: past the glass, where the room takes over. */
const DIVE = 11
/** A drag across the whole screen turns the view this many frames. */
const SWEEP = 70
const frameSrc = (i: number) => `/tower/orbit/${String(i).padStart(2, "0")}.webp`

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const tween = (target: gsap.TweenTarget, vars: gsap.TweenVars) =>
  new Promise<void>((resolve) => {
    gsap.to(target, { ...vars, onComplete: () => resolve() })
  })

const breatheOn = (el: HTMLElement) => {
  gsap.set(el, { transformOrigin: "50% 60%", x: 0, y: 0 })
  return gsap.fromTo(el, { scale: 1 }, { scale: 1.025, duration: 14, ease: "sine.inOut", yoyo: true, repeat: -1 })
}


/** The hero: the seven-floor building at blue hour, rendered in Blender
 * (Raz, 2026-12-14), so the camera can really move.
 *
 * It opens on a crane shot that comes down from above the street to the
 * entrance and ends on the still the floors are picked on. At rest the street
 * moves (a strip of video laid over the still). A drag turns the view round
 * the building through pre-rendered frames; the floor outlines come from the
 * same scene for every frame, so the lit floor stays on the building at any
 * angle. Choosing a floor squares the view up, pushes in on that floor and
 * dives through its glass while the room fades up. */
export const TowerVideo = forwardRef<TowerHandle, Props>(function TowerVideo({ availability, selected, onHover, onPick }, ref) {
  const host = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const breathe = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  /** the camera is moving: the band and its number step aside */
  const [flying, setFlying] = useState(false)
  /** the opening shot is still playing */
  const [intro, setIntro] = useState(true)
  const [hi, setHi] = useState(false)
  /** which frame of the turn is showing */
  const [ang, setAng] = useState(REST)
  const angRef = useRef(REST)
  const frames = useRef<(HTMLImageElement | undefined)[]>([])
  const geos = useRef<FrameGeo[] | null>(null)
  const cb = useRef({ onHover, onPick })
  cb.current = { onHover, onPick }
  const busy = useRef(false)
  busy.current = flying || intro
  const breath = useRef<gsap.core.Tween | null>(null)
  const reduce = useRef(false)

  useLayoutEffect(() => {
    reduce.current = matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce.current) setIntro(false)
  }, [])

  /* lay the stage out: cover the screen, the building in the middle */
  const layout = useCallback(() => {
    const s = stage.current
    const h = host.current
    if (!s || !h) return null
    const W = h.clientWidth
    const H = h.clientHeight
    const sw = W / H > RATIO ? W : H * RATIO
    const sh = sw / RATIO
    // an upright screen centres the building, which sits left of the frame's middle
    const anchor = W / H > 1.2 ? 0.5 : TOWER_HI.left + TOWER_HI.width / 2
    const left = Math.max(W - sw, Math.min(0, W / 2 - anchor * sw))
    const top = Math.max(H - sh, Math.min(0, H * 0.5 - 0.5 * sh))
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

  /* once the opening shot is over the render is never quite still */
  useEffect(() => {
    const el = breathe.current
    if (!el || reduce.current || intro) return
    breath.current = breatheOn(el)
    return () => {
      breath.current?.kill()
    }
  }, [intro])

  /* an opening shot that cannot play must not hold the page */
  useEffect(() => {
    if (!intro) return
    const id = window.setTimeout(() => setIntro(false), 9000)
    return () => clearTimeout(id)
  }, [intro])

  /* after the opening: the sharp crop, then the frames of the turn and their outlines */
  useEffect(() => {
    if (intro) return
    let alive = true
    const img = new Image()
    img.src = "/tower/hi.webp"
    img
      .decode()
      .then(() => alive && setHi(true))
      .catch(() => undefined)
    fetch("/tower/orbit.json")
      .then((r) => r.json())
      .then((j: { frames: FrameGeo[] }) => {
        if (alive) geos.current = j.frames
      })
      .catch(() => undefined)
    // nearest the resting view first, so a short drag works at once
    const order = Array.from({ length: ANGLES }, (_, i) => i).sort((a, b) => Math.abs(a - REST) - Math.abs(b - REST))
    let k = 0
    const next = () => {
      if (!alive || k >= order.length) return
      const i = order[k++]
      const f = new Image()
      f.src = frameSrc(i)
      f.decode()
        .then(() => {
          frames.current[i] = f
        })
        .catch(() => undefined)
        .finally(next)
    }
    next()
    next()
    return () => {
      alive = false
    }
  }, [intro])

  /* show a frame of the turn: the nearest one that has arrived */
  const show = useCallback((want: number) => {
    let i = Math.max(0, Math.min(ANGLES - 1, Math.round(want)))
    if (i !== REST && (!frames.current[i] || !geos.current)) {
      const step = i > REST ? -1 : 1
      while (i !== REST && !frames.current[i]) i += step
      if (!geos.current) i = REST
    }
    if (i === angRef.current) return
    angRef.current = i
    const cv = canvas.current
    const f = frames.current[i]
    if (cv && f && i !== REST) cv.getContext("2d")?.drawImage(f, 0, 0, cv.width, cv.height)
    setAng(i)
  }, [])

  /* pointer: hover lights a floor, a drag turns the view, a tap picks */
  useEffect(() => {
    const el = host.current
    if (!el) return
    const floorOf = (e: PointerEvent) => {
      if (busy.current) return null
      const hit = (e.target as Element | null)?.closest?.("[data-floor]")
      return hit ? Number(hit.getAttribute("data-floor")) : null
    }
    let down: { x: number; y: number; a: number; moved: boolean } | null = null
    const start = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button, a, input")) return
      if (e.pointerType === "mouse" && e.button !== 0) return
      down = { x: e.clientX, y: e.clientY, a: angRef.current, moved: false }
    }
    const move = (e: PointerEvent) => {
      if (down && !busy.current) {
        const dx = e.clientX - down.x
        const dy = e.clientY - down.y
        if (!down.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
          down.moved = true
          setHover(null)
          cb.current.onHover(null, 0, 0)
          el.style.cursor = "grabbing"
        }
        if (down.moved) {
          show(down.a - (dx / el.clientWidth) * SWEEP)
          return
        }
      }
      if (e.pointerType !== "mouse") return
      const f = floorOf(e)
      setHover(f)
      cb.current.onHover(f, e.clientX, e.clientY)
      el.style.cursor = f ? "pointer" : ""
    }
    const up = (e: PointerEvent) => {
      const was = down
      down = null
      el.style.cursor = ""
      if (!was || was.moved) return
      const f = floorOf(e)
      if (f) cb.current.onPick(f, e.pointerType !== "mouse")
    }
    const leave = () => {
      if (down) return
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
  }, [show])

  /* turn back to the resting view before the camera moves */
  const square = useCallback(async () => {
    if (angRef.current === REST) return
    const o = { v: angRef.current }
    await tween(o, { v: REST, duration: 0.25 + Math.abs(o.v - REST) * 0.02, ease: "power2.inOut", onUpdate: () => show(o.v) })
    show(REST)
  }, [show])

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
        setIntro(false)
        if (reduce.current || !b) return
        breath.current?.kill()
        setFlying(true)
        await Promise.all([square(), tween(b, { scale: 1, x: 0, y: 0, duration: 0.5, ease: "power2.out" })])
        const box = layout()
        if (!box) return
        const p = floorCentre(f)
        gsap.set(b, { transformOrigin: `${p.x * 100}% ${p.y * 100}%` })
        const cx = box.W / 2 - box.left - p.x * box.sw
        const cy = box.H / 2 - box.top - p.y * box.sh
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
        // back out of the glass, then off the floor to the street
        const tl = gsap.timeline()
        tl.to(b, { scale: PUSH, duration: 1.1, ease: "power2.out" })
        tl.to(b, { x: 0, y: 0, scale: 1, duration: 1.8, ease: "power2.inOut" }, "-=0.2")
        await wait(1500)
        setFlying(false)
        await tl.then()
        breath.current = breatheOn(b)
      },
    }),
    [layout, square]
  )

  const rest = ang === REST
  const geo = rest ? CENTRE : (geos.current?.[ang] ?? CENTRE)
  const band = hover ?? selected
  const free = (availability[band - 1] ?? 0) > 0
  const tag = floorTag(geo, band)
  const floors = Array.from({ length: FLOOR_COUNT }, (_, i) => i + 1)
  const quiet = flying || intro

  return (
    <div ref={host} className="absolute inset-0 touch-pan-y overflow-hidden bg-[#1b2440] select-none">
      <div ref={stage} className="absolute top-0 left-0 will-change-transform">
        <div ref={breathe} className="absolute inset-0 will-change-transform">
          <img
            src="/tower/still.webp"
            alt="הדמיית מגדל נוף, בניין מגורים בן שבע קומות עם מרפסות מעוגלות מוארות, בשעת דמדומים"
            draggable={false}
            className="absolute inset-0 h-full w-full"
          />
          {hi && (
            <img
              src="/tower/hi.webp"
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
          {/* the street: cars passing, as a strip of video over the still */}
          {!intro && !reduce.current && (
            <video
              src="/tower/life.mp4"
              muted
              loop
              autoPlay
              playsInline
              aria-hidden
              className="absolute left-0 w-full object-fill"
              style={{
                top: `${STRIP_TOP * 100}%`,
                height: `${(1 - STRIP_TOP) * 100}%`,
                maskImage: "linear-gradient(to bottom, transparent, #000 22%)",
                WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 22%)",
              }}
            />
          )}
          {/* the turn: a frame from another angle, over everything above */}
          <canvas ref={canvas} width={1280} height={720} aria-hidden className="absolute inset-0 h-full w-full" style={{ visibility: rest ? "hidden" : "visible" }} />
          {/* the floor's lights: its whole row of windows, as one band */}
          <svg
            aria-hidden
            viewBox="0 0 1 1"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500"
            style={{ opacity: quiet ? 0 : 1, mixBlendMode: "screen" }}
          >
            <defs>
              <linearGradient id="lit" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={free ? "#ffcf6a" : "#f2f6f9"} stopOpacity={free ? 0.5 : 0.42} />
                <stop offset="1" stopColor={free ? "#ffab3d" : "#ffffff"} stopOpacity={free ? 0.42 : 0.34} />
              </linearGradient>
            </defs>
            <path d={glassPath(geo, band)} fill="url(#lit)" />
          </svg>
          {/* its outline, and every floor as its own hit area */}
          <svg aria-hidden viewBox="0 0 1 1" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
            <path
              d={glassPath(geo, band)}
              fill="none"
              stroke={free ? "#ffd27a" : "rgba(255,255,255,.9)"}
              strokeWidth={1.5}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className="transition-opacity duration-500"
              style={{ opacity: quiet ? 0 : 1, filter: `drop-shadow(0 0 6px ${free ? "rgba(255,190,80,.8)" : "rgba(255,255,255,.6)"})` }}
            />
            {!quiet &&
              floors.map((f) => <path key={f} d={floorPath(geo, f)} data-floor={f} fill="transparent" style={{ pointerEvents: "all", cursor: "pointer" }} />)}
          </svg>
          <div
            aria-hidden
            className={`pointer-events-none absolute flex items-center gap-2.5 transition-opacity duration-300 ${quiet ? "opacity-0" : "opacity-100"}`}
            style={{ left: `${(tag.x + 0.006) * 100}%`, top: `${tag.y * 100}%`, transform: "translateY(-50%)" }}
          >
            <span className="block h-px w-7 bg-[#f4ecd2]/80" />
            <span className="num text-[30px] leading-none font-extralight text-[#f4ecd2] [text-shadow:0_1px_12px_rgba(20,30,45,.35)]">{band}</span>
          </div>
          {/* the opening shot: down from above the street to the entrance, ending on the still */}
          {!reduce.current && (
            <video
              src="/tower/intro.mp4"
              poster="/tower/intro.webp"
              muted
              autoPlay
              playsInline
              aria-hidden
              onEnded={() => setIntro(false)}
              onError={() => setIntro(false)}
              className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700 ${intro ? "opacity-100" : "opacity-0"}`}
            />
          )}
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
