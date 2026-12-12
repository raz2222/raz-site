import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import { floorAt, floorCentre, floorPath, slabY, TOWER, TOWER_HI } from "@/lib/tower"

export type TowerHandle = {
  /** Kept for the callers that move the band from elsewhere on the page. */
  focus: (floor: number) => void
  /** Pushes in on the chosen floor and through its glass; resolves as the room arrives. */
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

/** The render is 16:9, like the clip. */
const RATIO = 5440 / 3072
/** How close the push gets: about seven floors fill the screen, which is
 * where the glass clip picks up. */
const PUSH = 3.4
/** The glass clip is 1.2s of the Kling flight (3.4s to 4.6s), slowed down.
 * The room behind the glass is clear from 0.45s in; the tour starts to
 * dissolve over it there, so it is whole before the camera passes the frame. */
const CLIP_RATE = 0.72
const CLIP_ARRIVE = 0.45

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
 * At rest it is the 4K render, breathing very slowly, with the floor drawn on
 * the measured arch of its slabs. Entering pushes in on the still itself, to
 * the floor chosen (a 5440px crop of the tower keeps it sharp), then dissolves
 * into a short clip of the camera passing the glass, and the tour dissolves in
 * over that. The camera never leaves the chosen floor, and nothing cuts. */
export const TowerVideo = forwardRef<TowerHandle, Props>(function TowerVideo({ availability, selected, onHover, onPick }, ref) {
  const host = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const breathe = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  /** the camera is moving: the band and its number step aside */
  const [flying, setFlying] = useState(false)
  /** the glass clip is over the still */
  const [clip, setClip] = useState(false)
  const [hi, setHi] = useState(false)
  const [small, setSmall] = useState(false)
  const cb = useRef({ onHover, onPick })
  cb.current = { onHover, onPick }
  const flyingRef = useRef(false)
  flyingRef.current = flying
  const breath = useRef<gsap.core.Tween | null>(null)
  const reduce = useRef(false)

  useLayoutEffect(() => {
    reduce.current = matchMedia("(prefers-reduced-motion: reduce)").matches
    // the frame covers the screen, so what matters is the drawn height in device pixels
    setSmall(Math.max(window.innerWidth / RATIO, window.innerHeight) * Math.min(devicePixelRatio, 2) < 760)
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

  /* pointer: hover lights a floor, a click picks it */
  useEffect(() => {
    const el = host.current
    if (!el) return
    const pick = (e: PointerEvent) => {
      const s = breathe.current
      if (!s || flyingRef.current) return null
      const r = s.getBoundingClientRect()
      return floorAt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      const f = pick(e)
      setHover(f)
      cb.current.onHover(f, e.clientX, e.clientY)
      el.style.cursor = f ? "pointer" : ""
    }
    const up = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button, a, input")) return
      const f = pick(e)
      if (f) cb.current.onPick(f, e.pointerType !== "mouse")
    }
    const leave = () => {
      setHover(null)
      cb.current.onHover(null, 0, 0)
    }
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerup", up)
    el.addEventListener("pointerleave", leave)
    return () => {
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerup", up)
      el.removeEventListener("pointerleave", leave)
    }
  }, [])

  /* the clip has to be playable before the camera reaches the glass */
  const loaded = useCallback(async () => {
    const v = video.current
    if (!v) return false
    if (v.readyState >= 3) return true
    v.load()
    return Promise.race([
      new Promise<boolean>((r) => v.addEventListener("canplaythrough", () => r(true), { once: true })),
      wait(5000).then(() => v.readyState >= 3),
    ])
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      focus() {
        setHover(null)
      },
      async enter(f) {
        const v = video.current
        const b = breathe.current
        setHover(null)
        cb.current.onHover(null, 0, 0)
        if (reduce.current || !b) return
        const ready = loaded()
        // settle the breathing, and let the chosen floor glow a beat before the move
        breath.current?.kill()
        await tween(b, { scale: 1, x: 0, y: 0, duration: 0.5, ease: "power2.out" })
        const box = layout()
        if (!box) return
        const p = floorCentre(f)
        gsap.set(b, { transformOrigin: `${p.x * 100}% ${p.y * 100}%` })
        // bring the floor to the middle of the screen as the camera closes in on it
        const push = tween(b, {
          x: box.W / 2 - box.left - p.x * box.sw,
          y: box.H / 2 - box.top - p.y * box.sh,
          scale: PUSH,
          duration: 2.3,
          ease: "power2.inOut",
        })
        await wait(300)
        setFlying(true)
        await wait(1300)
        if (!v || !(await ready)) {
          await push
          return
        }
        // the glass clip picks up where the push is heading, and dissolves in over its end
        v.currentTime = 0
        v.playbackRate = CLIP_RATE
        await v.play().catch(() => undefined)
        setClip(true)
        await push
        await new Promise<void>((resolve) => {
          const check = () => (v.currentTime >= CLIP_ARRIVE || v.ended || v.paused ? resolve() : requestAnimationFrame(check))
          check()
        })
      },
      async exit() {
        const v = video.current
        const b = breathe.current
        if (!b || reduce.current) {
          setClip(false)
          setFlying(false)
          return
        }
        // back off the glass: the clip fades to the still, held close on the floor
        v?.pause()
        setClip(false)
        await wait(450)
        await tween(b, { x: 0, y: 0, scale: 1, duration: 1.9, ease: "power2.inOut" })
        setFlying(false)
        breath.current = breatheOn(b)
      },
    }),
    [loaded, layout]
  )

  const band = hover ?? selected
  const free = (availability[band - 1] ?? 0) > 0
  // the number sits off the tower's right edge, level with the floor's middle there
  const tagY = (slabY(17 - band, TOWER.right) + slabY(18 - band, TOWER.right)) / 2

  return (
    <div ref={host} className="absolute inset-0 touch-pan-y overflow-hidden bg-[#8fb3cf] select-none">
      <div ref={stage} className="absolute top-0 left-0 will-change-transform">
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
          {/* the floor, drawn on the arch of its two slabs */}
          <svg
            aria-hidden
            viewBox="0 0 1 1"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500"
            style={{
              opacity: flying && !clip ? 0.55 : clip ? 0 : 1,
              filter: `drop-shadow(0 0 10px ${free ? "rgba(242,193,78,.75)" : "rgba(235,235,235,.6)"})`,
            }}
          >
            <path
              d={floorPath(band)}
              fill={free ? "rgba(242,193,78,.34)" : "rgba(235,235,235,.26)"}
              stroke={free ? "#f6d27a" : "rgba(245,245,245,.85)"}
              strokeWidth={1.25}
              vectorEffect="non-scaling-stroke"
              style={{ mixBlendMode: "screen" }}
            />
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
        <video
          ref={video}
          src={small ? "/tower/glass-sm.mp4" : "/tower/glass.mp4"}
          muted
          playsInline
          preload="auto"
          aria-hidden
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${clip ? "opacity-100" : "opacity-0"}`}
        />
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
