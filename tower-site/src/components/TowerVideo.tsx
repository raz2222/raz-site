import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import { FLOORS } from "@/lib/units"
import { TOWER } from "@/lib/tower"

export type TowerHandle = {
  /** Brings the drone back to the opening frame, where the floors are measured. */
  focus: (floor: number) => void
  /** Pushes in to the floor's glass; the tour fades in over it. */
  enter: (floor: number) => Promise<void>
  /** Out of the room, back out to the tower. */
  exit: () => Promise<void>
}

type Props = {
  availability: number[]
  selected: number
  onHover: (floor: number | null, x: number, y: number) => void
  onPick: (floor: number, viaTouch: boolean) => void
}

/** The clip is 1912×1080 and its first frame is the dusk render, so the
 * render's measured facade (`TOWER`) is where the floors are at t = 0. */
const RATIO = 1912 / 1080
const DURATION = 10
/** Where the tower stands across the clip, as a share of the frame's width,
 * measured every two seconds: the drone swings it from the left to the middle. */
const FOCUS = [0.2, 0.23, 0.29, 0.37, 0.44, 0.47]
const focusAt = (t: number) => {
  const p = Math.max(0, Math.min(FOCUS.length - 1, (t / DURATION) * (FOCUS.length - 1)))
  const i = Math.min(FOCUS.length - 2, Math.floor(p))
  return FOCUS[i] + (FOCUS[i + 1] - FOCUS[i]) * (p - i)
}
/** The bands are drawn only this close to the opening frame. */
const REST = 0.06

const floorBox = (f: number) => {
  const h = (TOWER.bottom - TOWER.top) / FLOORS
  return { top: TOWER.bottom - f * h, h }
}

/** The hero: a drone clip around the tower (Kling, from the dusk render).
 *
 * It flies once, then eases back to the opening frame and rests there, where
 * the seventeen floors are measured: hover lights a floor, a click picks it.
 * A sideways drag scrubs the flight; let go and it drifts home. Choosing a
 * floor anywhere on the page brings it home too, so the band is always on a
 * real floor. Entering pushes in to that floor's glass under letterbox bars,
 * and the tour dissolves in over it: never through black. */
export const TowerVideo = forwardRef<TowerHandle, Props>(function TowerVideo({ availability, selected, onHover, onPick }, ref) {
  const host = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const zoom = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const barTop = useRef<HTMLDivElement>(null)
  const barBot = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [rest, setRest] = useState(true)
  const [hover, setHover] = useState<number | null>(null)
  const [diving, setDiving] = useState(false)
  const [small, setSmall] = useState(false)
  const cb = useRef({ onHover, onPick })
  cb.current = { onHover, onPick }

  /* the clock: either the video plays itself, or `target` is chased by seeking */
  const clock = useRef({ mode: "rest" as "rest" | "play" | "seek" | "drag", target: 0, cur: 0, idle: 0 as ReturnType<typeof setTimeout> | 0 })
  const reduce = useRef(false)

  useLayoutEffect(() => {
    reduce.current = matchMedia("(prefers-reduced-motion: reduce)").matches
    // the frame covers the screen, so an upright phone shows it at full screen
    // height: what matters is the drawn height in device pixels, not the width
    const W = window.innerWidth
    const H = window.innerHeight
    setSmall(Math.max(W / RATIO, H) * Math.min(devicePixelRatio, 2) < 760)
  }, [])

  const home = useCallback((delay = 0) => {
    const c = clock.current
    if (c.idle) clearTimeout(c.idle)
    c.idle = setTimeout(() => {
      c.mode = "seek"
      c.target = 0
      video.current?.pause()
    }, delay)
  }, [])

  /* one loop: lay the stage out around where the tower is, and seek */
  useEffect(() => {
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      const v = video.current
      const s = stage.current
      const c = clock.current
      if (v && ready) {
        if (c.mode === "play") c.cur = v.currentTime
        else if (c.mode === "seek" || c.mode === "drag") {
          const k = c.mode === "drag" ? 0.25 : 0.035
          c.cur += (c.target - c.cur) * k
          if (Math.abs(c.target - c.cur) < 0.01) {
            c.cur = c.target
            if (c.mode === "seek" && c.target === 0) c.mode = "rest"
          }
          if (!v.seeking && Math.abs(v.currentTime - c.cur) > 1 / 48) v.currentTime = c.cur
        }
        const atRest = c.mode === "rest" && v.currentTime < REST
        setRest((was) => (was === atRest ? was : atRest))
      }
      if (s && host.current) {
        const W = host.current.clientWidth
        const H = host.current.clientHeight
        let sw: number, sh: number
        if (W / H > RATIO) {
          sw = W
          sh = W / RATIO
        } else {
          sh = H
          sw = H * RATIO
        }
        const left = Math.max(W - sw, Math.min(0, W / 2 - focusAt(c.cur) * sw))
        const top = Math.max(H - sh, Math.min(0, H * 0.42 - 0.42 * sh))
        s.style.width = `${sw}px`
        s.style.height = `${sh}px`
        s.style.transform = `translate3d(${left}px, ${top}px, 0)`
      }
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [ready])

  /* the opening: hold on the render a beat, fly once, come home */
  useEffect(() => {
    const v = video.current
    if (!v || !ready || reduce.current) return
    const c = clock.current
    const t = setTimeout(() => {
      if (c.mode !== "rest") return
      c.mode = "play"
      void v.play().catch(() => (c.mode = "rest"))
    }, 1400)
    const ended = () => {
      if (c.mode !== "play") return
      c.cur = v.currentTime
      home(1600)
    }
    v.addEventListener("ended", ended)
    return () => {
      clearTimeout(t)
      v.removeEventListener("ended", ended)
    }
  }, [ready, home])

  /* a floor picked anywhere (the panel, the table) brings the drone home */
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (clock.current.mode !== "rest") home(0)
  }, [selected, home])

  /* pointer: drag scrubs, hover and click find the floor at rest */
  useEffect(() => {
    const el = host.current
    if (!el) return
    let down: { x: number; y: number; t: number; moved: boolean; touch: boolean } | null = null
    const floorAt = (e: PointerEvent) => {
      const s = stage.current
      if (!s) return null
      const r = s.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      if (x < TOWER.left || x > TOWER.right || y < TOWER.top || y > TOWER.bottom) return null
      return Math.min(FLOORS, Math.max(1, Math.ceil(((TOWER.bottom - y) / (TOWER.bottom - TOWER.top)) * FLOORS)))
    }
    const atRest = () => clock.current.mode === "rest" && (video.current?.currentTime ?? 0) < REST
    const start = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button")) return
      down = { x: e.clientX, y: e.clientY, t: clock.current.cur, moved: false, touch: e.pointerType !== "mouse" }
    }
    const move = (e: PointerEvent) => {
      if (down) {
        const dx = e.clientX - down.x
        const dy = e.clientY - down.y
        if (!down.moved && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
          down.moved = true
          const c = clock.current
          if (c.idle) clearTimeout(c.idle)
          c.mode = "drag"
          video.current?.pause()
          setHover(null)
          cb.current.onHover(null, 0, 0)
        }
        if (down.moved) {
          // dragging left flies on; the whole width is the whole flight
          clock.current.target = Math.max(0, Math.min(DURATION - 0.05, down.t - (dx / el.clientWidth) * DURATION * 1.2))
        }
        return
      }
      if (e.pointerType !== "mouse") return
      const f = atRest() ? floorAt(e) : null
      setHover(f)
      cb.current.onHover(f, e.clientX, e.clientY)
      el.style.cursor = f ? "pointer" : "grab"
    }
    const end = (e: PointerEvent) => {
      const d = down
      down = null
      if (!d) return
      if (d.moved) {
        clock.current.mode = "seek"
        home(2200)
        return
      }
      if (e.type !== "pointerup") return
      const f = floorAt(e)
      if (!f) return
      if (!atRest()) {
        home(0)
        return
      }
      cb.current.onPick(f, d.touch)
    }
    const leave = () => {
      setHover(null)
      cb.current.onHover(null, 0, 0)
    }
    el.addEventListener("pointerdown", start)
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", end)
    window.addEventListener("pointercancel", end)
    el.addEventListener("pointerleave", leave)
    return () => {
      el.removeEventListener("pointerdown", start)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", end)
      window.removeEventListener("pointercancel", end)
      el.removeEventListener("pointerleave", leave)
    }
  }, [home])

  /* wait for the drone to be home */
  const settle = () =>
    new Promise<void>((resolve) => {
      if (clock.current.mode !== "rest") home(0)
      const check = () => (clock.current.mode === "rest" ? resolve() : setTimeout(check, 50))
      check()
    })

  useImperativeHandle(
    ref,
    () => ({
      focus() {
        home(0)
      },
      async enter(f) {
        await settle()
        setDiving(true)
        const z = zoom.current
        if (!z) return
        const { top, h } = floorBox(f)
        const r = reduce.current
        z.style.transformOrigin = `${((TOWER.left + TOWER.right) / 2) * 100}% ${(top + h / 2) * 100}%`
        gsap.to([barTop.current, barBot.current], { scaleY: 1, duration: r ? 0 : 0.8, ease: "power2.out" })
        await gsap.to(z, { scale: 3.4, duration: r ? 0 : 1.9, ease: "power2.in" })
      },
      async exit() {
        const r = reduce.current
        gsap.to([barTop.current, barBot.current], { scaleY: 0, duration: r ? 0 : 1, delay: r ? 0 : 0.6, ease: "power2.inOut" })
        await gsap.to(zoom.current, { scale: 1, duration: r ? 0 : 1.6, ease: "power3.out" })
        setDiving(false)
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [home]
  )

  const band = hover ?? selected
  const free = (availability[band - 1] ?? 0) > 0
  const box = floorBox(band)

  return (
    <div ref={host} className="absolute inset-0 cursor-grab touch-pan-y overflow-hidden bg-[#0b1020] select-none">
      <div ref={stage} className="absolute top-0 left-0 will-change-transform">
        <div ref={zoom} className="absolute inset-0 will-change-transform">
          <img
            src="/tower-dusk.webp"
            srcSet="/tower-dusk-sm.webp 1344w, /tower-dusk.webp 2688w"
            sizes="100vw"
            alt="הדמיית מגדל נוף בשעת דמדומים, מול הים"
            fetchPriority="high"
            draggable={false}
            className="absolute inset-0 h-full w-full"
          />
          <video
            ref={video}
            src={small ? "/tower/orbit-sm.mp4" : "/tower/orbit.mp4"}
            muted
            playsInline
            preload="auto"
            aria-hidden
            onCanPlayThrough={() => setReady(true)}
            onLoadedData={(e) => e.currentTarget.readyState >= 3 && setReady(true)}
            className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
          />
          {/* the floor band, drawn on the measured facade at the opening frame */}
          <div
            aria-hidden
            className={`pointer-events-none absolute transition-[opacity,top] duration-300 ${rest ? "opacity-100" : "opacity-0"}`}
            style={{
              left: `${TOWER.left * 100}%`,
              width: `${(TOWER.right - TOWER.left) * 100}%`,
              top: `${box.top * 100}%`,
              height: `${box.h * 100}%`,
              background: free ? "rgba(127,212,154,.32)" : "rgba(224,168,74,.34)",
              boxShadow: `0 0 0 1.5px ${free ? "#7fd49a" : "#e0a84a"}, 0 0 28px ${free ? "rgba(127,212,154,.5)" : "rgba(224,168,74,.5)"}`,
              mixBlendMode: "screen",
            }}
          />
          <div
            aria-hidden
            className={`pointer-events-none absolute flex items-center gap-2 transition-[opacity,top] duration-300 ${rest && !diving ? "opacity-100" : "opacity-0"}`}
            style={{ left: `${TOWER.right * 100}%`, top: `${(box.top + box.h / 2) * 100}%`, transform: "translateY(-50%)" }}
          >
            <span className={`block h-px w-7 ${free ? "bg-free" : "bg-gold"}`} />
            <span className="num glass-dark rounded-2xl px-2 py-0.5 font-display text-[15px] text-ink">{band}</span>
          </div>
        </div>
      </div>

      {/* the copy side darkens so white type stays readable */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_left,rgba(8,7,6,.55),rgba(8,7,6,0)_50%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,rgba(8,7,6,.7),transparent)]" />

      <div ref={barTop} className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[11vh] origin-top scale-y-0 bg-black" />
      <div ref={barBot} className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[11vh] origin-bottom scale-y-0 bg-black" />
    </div>
  )
})
