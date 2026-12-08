import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import { FLOORS } from "@/lib/units"
import { TOWER } from "@/lib/tower"

export type TowerHandle = {
  /** Kept for the callers that move the band from elsewhere on the page. */
  focus: (floor: number) => void
  /** Flies from the marina into the living room; resolves as the room arrives. */
  enter: (floor: number) => Promise<void>
  /** Flies back out of the glass to the marina. */
  exit: () => Promise<void>
}

type Props = {
  availability: number[]
  selected: number
  onHover: (floor: number | null, x: number, y: number) => void
  onPick: (floor: number, viaTouch: boolean) => void
}

/** The render and the clip are both 16:9; the clip's first frame is the render. */
const RATIO = 5440 / 3072
/** The flight is six seconds; the room is on screen for its last two. */
const ARRIVE = 4.6
/** Where the tower stands across the frame every half second of the flight
 * (a share of the width): it holds left of centre while the drone crosses
 * the water, and the glass fills the frame from about three seconds in. */
const FOCUS = [0.355, 0.355, 0.355, 0.37, 0.36, 0.35, 0.42, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5]
const focusAt = (t: number) => {
  const p = Math.max(0, Math.min(FOCUS.length - 1, t * 2))
  const i = Math.min(FOCUS.length - 2, Math.floor(p))
  return FOCUS[i] + (FOCUS[i + 1] - FOCUS[i]) * (p - i)
}

const floorBox = (f: number) => {
  const h = (TOWER.bottom - TOWER.top) / FLOORS
  return { top: TOWER.bottom - f * h, h }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** The hero, after the reference Raz picked: a glass tower on a marina in
 * golden light, a floor lit on the facade, and choosing it flies the camera
 * across the water and in through the glass to the living room.
 *
 * At rest it is the 4K render, breathing very slowly, with the floor band
 * on the measured facade. Entering crossfades to the clip (whose first frame
 * is the same render) and plays it; the tour dissolves in over its last
 * frames, so there is no cut. Leaving plays the flight backwards. */
export const TowerVideo = forwardRef<TowerHandle, Props>(function TowerVideo({ availability, selected, onHover, onPick }, ref) {
  const host = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const breathe = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const [flying, setFlying] = useState(false)
  const [small, setSmall] = useState(false)
  const cb = useRef({ onHover, onPick })
  cb.current = { onHover, onPick }
  const flyingRef = useRef(false)
  flyingRef.current = flying
  const reduce = useRef(false)

  useLayoutEffect(() => {
    reduce.current = matchMedia("(prefers-reduced-motion: reduce)").matches
    // the frame covers the screen, so what matters is the drawn height in device pixels
    setSmall(Math.max(window.innerWidth / RATIO, window.innerHeight) * Math.min(devicePixelRatio, 2) < 760)
  }, [])

  /* lay the stage out around the tower: on an upright phone the crop follows it */
  useEffect(() => {
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      const s = stage.current
      const h = host.current
      if (!s || !h) return
      const W = h.clientWidth
      const H = h.clientHeight
      let sw: number, sh: number
      if (W / H > RATIO) {
        sw = W
        sh = W / RATIO
      } else {
        sh = H
        sw = H * RATIO
      }
      const t = flyingRef.current ? (video.current?.currentTime ?? 0) : 0
      // a wide screen shows the frame as composed, the tower left of centre and
      // the sky free for the panel; an upright one follows the tower
      const anchor = W / H > 1.2 ? 0.5 : focusAt(t)
      const left = Math.max(W - sw, Math.min(0, W / 2 - anchor * sw))
      const top = Math.max(H - sh, Math.min(0, H * 0.45 - 0.45 * sh))
      s.style.width = `${sw}px`
      s.style.height = `${sh}px`
      s.style.transform = `translate3d(${left}px, ${top}px, 0)`
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [])

  /* the render is never quite still: a slow push in and out, like a held drone */
  useEffect(() => {
    const el = breathe.current
    if (!el || reduce.current) return
    const tw = gsap.fromTo(el, { scale: 1 }, { scale: 1.035, duration: 14, ease: "sine.inOut", yoyo: true, repeat: -1 })
    return () => {
      tw.kill()
    }
  }, [])

  /* pointer: hover lights a floor, a click picks it */
  useEffect(() => {
    const el = host.current
    if (!el) return
    const floorAt = (e: PointerEvent) => {
      const s = breathe.current
      if (!s || flyingRef.current) return null
      const r = s.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      if (x < TOWER.left || x > TOWER.right || y < TOWER.top || y > TOWER.bottom) return null
      return Math.min(FLOORS, Math.max(1, Math.ceil(((TOWER.bottom - y) / (TOWER.bottom - TOWER.top)) * FLOORS)))
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      const f = floorAt(e)
      setHover(f)
      cb.current.onHover(f, e.clientX, e.clientY)
      el.style.cursor = f ? "pointer" : ""
    }
    const up = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button, a, input")) return
      const f = floorAt(e)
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

  /* the clip has to be playable before the flight starts */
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
        if (b) {
          // settle the breathing and let the chosen floor glow a beat before take-off
          gsap.killTweensOf(b)
          gsap.to(b, { scale: 1, duration: reduce.current ? 0 : 0.6, ease: "power2.out" })
        }
        const ok = !reduce.current && (await loaded())
        await wait(reduce.current ? 0 : 650)
        if (!v || !ok) return
        void f
        v.currentTime = 0
        setFlying(true)
        await v.play().catch(() => undefined)
        // resolve as the room comes in, so the tour dissolves over the last frames
        await new Promise<void>((resolve) => {
          const check = () => (v.currentTime >= ARRIVE || v.ended || v.paused ? resolve() : requestAnimationFrame(check))
          check()
        })
      },
      async exit() {
        const v = video.current
        if (!v || !flyingRef.current) {
          setFlying(false)
          return
        }
        v.pause()
        // there is no reverse playback: seek backwards, one keyframe at a time
        const from = v.currentTime
        const len = reduce.current ? 0 : 2600
        const t0 = performance.now()
        await new Promise<void>((resolve) => {
          const step = () => {
            const k = len ? Math.min(1, (performance.now() - t0) / len) : 1
            const e = 1 - Math.pow(1 - k, 2.2)
            const t = from * (1 - e)
            if (!v.seeking) v.currentTime = t
            if (k < 1) requestAnimationFrame(step)
            else resolve()
          }
          step()
        })
        v.currentTime = 0
        await wait(120)
        setFlying(false)
        const b = breathe.current
        if (b && !reduce.current) gsap.fromTo(b, { scale: 1 }, { scale: 1.035, duration: 14, ease: "sine.inOut", yoyo: true, repeat: -1 })
      },
    }),
    [loaded]
  )

  const band = hover ?? selected
  const free = (availability[band - 1] ?? 0) > 0
  const box = floorBox(band)

  return (
    <div ref={host} className="absolute inset-0 touch-pan-y overflow-hidden bg-[#8fb3cf] select-none">
      <div ref={stage} className="absolute top-0 left-0 will-change-transform">
        <div ref={breathe} className="absolute inset-0 origin-[35%_55%] will-change-transform">
          <img
            src="/tower/marina.webp"
            srcSet="/tower/marina-sm.webp 1600w, /tower/marina.webp 3200w"
            sizes="(min-aspect-ratio: 16/9) 100vw, 178vh"
            alt="הדמיית מגדל נוף, מגדל זכוכית מעוגל מעל המרינה בשעת זהב"
            fetchPriority="high"
            draggable={false}
            className="absolute inset-0 h-full w-full"
          />
          {/* the floor band, on the measured facade */}
          <div
            aria-hidden
            className={`pointer-events-none absolute transition-[opacity,top] duration-300 ${flying ? "opacity-0" : "opacity-100"}`}
            style={{
              left: `${TOWER.left * 100}%`,
              width: `${(TOWER.right - TOWER.left) * 100}%`,
              top: `${box.top * 100}%`,
              height: `${box.h * 100}%`,
              borderRadius: "40% / 50%",
              background: free ? "rgba(140,230,170,.34)" : "rgba(240,180,90,.36)",
              boxShadow: `0 0 0 1.5px ${free ? "#9be6b2" : "#f0b45a"}, 0 0 30px ${free ? "rgba(140,230,170,.55)" : "rgba(240,180,90,.55)"}`,
              mixBlendMode: "screen",
            }}
          />
          <div
            aria-hidden
            className={`pointer-events-none absolute flex items-center gap-2 transition-[opacity,top] duration-300 ${flying ? "opacity-0" : "opacity-100"}`}
            style={{ left: `${TOWER.right * 100}%`, top: `${(box.top + box.h / 2) * 100}%`, transform: "translateY(-50%)" }}
          >
            <span className="block h-px w-8 bg-white/80" />
            <span className="num glass-light rounded-full px-2.5 py-0.5 text-[15px] font-medium text-white">{band}</span>
          </div>
        </div>
        <video
          ref={video}
          src={small ? "/tower/flyin-sm.mp4" : "/tower/flyin.mp4"}
          muted
          playsInline
          preload="auto"
          aria-hidden
          className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${flying ? "opacity-100" : "opacity-0"}`}
        />
      </div>

      {/* the panel's side darkens a little so its white type stays readable */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_left,rgba(10,20,35,.28),rgba(10,20,35,0)_45%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-[linear-gradient(to_top,rgba(10,20,35,.35),transparent)]" />
    </div>
  )
})
