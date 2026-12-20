import { L } from "@/lib/i18n"
import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import { CENTRE, FLOOR_COUNT, TOWER_HI, floorCentre, floorPath, floorTag, glassPath, wings, type Side } from "@/lib/tower"
import { allowHeavyWork, holdHeavyWork } from "@/components/PanoTour"

export type TowerHandle = {
  /** Kept for the callers that move the band from elsewhere on the page. */
  focus: (floor: number) => void
  /** Flies in on the chosen floor and through its glass; resolves as the room should start to show. */
  enter: (floor: number, side?: Side) => Promise<void>
  /** waits (up to a cap) until the flight clip for that floor is loaded, after the floor was chosen */
  ready: (floor: number, side: Side) => Promise<void>
  /** Pulls back out of the glass to the street. */
  exit: () => Promise<void>
}

type Props = {
  availability: number[]
  selected: number
  /** the wing whose flat is chosen */
  side: Side
  onHover: (floor: number | null, x: number, y: number, side?: Side) => void
  onPick: (floor: number, viaTouch: boolean, side: Side) => void
  /** the opening shot is over and the building stands still */
  onSettled?: () => void
}

/** The render is 16:9. */
const RATIO = 16 / 9
/** Where the building's middle is across the still, and how far down its lobby ends. */
const MIDDLE = TOWER_HI.left + TOWER_HI.width / 2
const ROOF_TO_GROUND = 0.84
/** The flight clip covers the screen, held a little left of centre where the building is. */
const FLY_X = 0.4
/** where a flight clip starts: past the first, nearly still third of a second, which barely moves off the still */
const CLIP_START = 0.35
/* the 360° rooms and the flight that ends on their first view; ?classic brings the old stills back */
const USE_360 = typeof location === "undefined" || !new URLSearchParams(location.search).has("classic")
/** The flats a flight clip really enters, each with its own shot. Given the
 * whole still, Kling flies to the right wing whatever the prompt says (it is
 * what sits in the middle of the frame), so the left wing's shot starts on a
 * crop of the still with its balcony in the middle. */
const CLIPS: Record<string, string> = { "0r": "/tower/enter0.mp4", "1r": "/tower/enter1r.mp4", "2r": "/tower/enter2r.mp4", "3r": "/tower/enter3r.mp4", "4r": "/tower/enter4r.mp4", "5r": "/tower/enter360.mp4", "6r": "/tower/enter6r.mp4", "2l": "/tower/enter2l.mp4", "7l": "/tower/enter7l.mp4" }
/** A clip that starts on part of the still: where that part begins, how much of the width it is, and where it is held. */
/** Right-wing crops share one column; only the height changes with the floor. */
const RIGHT = (y: number) => ({ x: 0.243, y, w: 0.5, at: FLY_X })
const CROPS: Record<string, { x: number; y: number; w: number; at: number }> = {
  "/tower/enter2l.mp4": { x: 0.075, y: 0.215, w: 0.5, at: FLY_X },
  // the penthouse: the top of the left wing, the crop as high as the still goes
  "/tower/enter7l.mp4": { x: 0.076, y: 0, w: 0.5, at: FLY_X },
  "/tower/enter0.mp4": { x: 0.164, y: 0.5, w: 0.5, at: FLY_X },
  "/tower/enter4r.mp4": RIGHT(0.2415),
  "/tower/enter3r.mp4": RIGHT(0.3265),
  "/tower/enter2r.mp4": RIGHT(0.409),
  "/tower/enter1r.mp4": RIGHT(0.4885),
}
/** The lobby is entered like a floor, as floor 0: its clip flies up the path and through the doors. */
export const LOBBY = 0
const LOBBY_CLIP = "/tower/enter0.mp4"
const LOBBY_AT = { x: 0.414, y: 0.83 }
/* A clip is fetched whole before it may play, so it can never stall half way in
 * (Raz, 2026-12-18: "the videos get stuck"). Phones get the full 1920 file: an upright
 * phone shows a narrow strip of the frame, and the 1280 one looked soft (12-20). */
const blobs = new Map<string, Promise<string>>()
/** background fetches, dropped the moment a clip is actually needed so it gets the whole line */
const background = new Map<string, AbortController>()
const whole = (clip: string, high = false) => {
  if (high) for (const [c, ac] of background) if (c !== clip) ac.abort()
  let p = blobs.get(clip)
  if (!p) {
    const ac = new AbortController()
    if (!high) background.set(clip, ac)
    p = fetch(clip, { priority: high ? "high" : "low", signal: ac.signal } as RequestInit)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error("clip"))))
      .then((b) => URL.createObjectURL(b))
    p.catch(() => blobs.delete(clip)).finally(() => background.delete(clip))
    blobs.set(clip, p)
  }
  return p
}
const frameOf = (src?: string | null) => (src && CROPS[src]) || { x: 0, y: 0, w: 1, at: FLY_X }
const clipFor = (floor: number, side: Side): string | undefined => (USE_360 ? CLIPS[`${floor}${side}`] : undefined)
/** Whether a clip is the way into this flat; every other flat is entered on the still, at its own floor. */
export const flownInto = (floor: number, side: Side) => !!clipFor(floor, side)
/** A floor is chosen whole (Raz, 2026-12-16); this is the wing its way in leads to: the one a drone clip enters, else the right wing where there is one. */
export const entrySide = (floor: number): Side => (clipFor(floor, "r") ? "r" : clipFor(floor, "l") ? "l" : wings(CENTRE, floor).includes("r") ? "r" : "l")
/** Dragging sideways scrubs a drone shot that arcs round the building's right side; this much of the screen is the whole arc. */
const ORBIT_DRAG = 0.55
/** The push: the chosen floor fills most of the screen. */
const PUSH = 3.2
/** The dive: past the glass, where the room takes over. */
const DIVE = 11

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const tween = (target: gsap.TweenTarget, vars: gsap.TweenVars) =>
  new Promise<void>((resolve) => {
    gsap.to(target, { ...vars, onComplete: () => resolve() })
  })

const breatheOn = (el: HTMLElement) => {
  gsap.set(el, { transformOrigin: "50% 60%", x: 0, y: 0 })
  return gsap.fromTo(el, { scale: 1 }, { scale: 1.025, duration: 14, ease: "sine.inOut", yoyo: true, repeat: -1 })
}


/** The hero: the seven-floor building at blue hour, one photographed-looking
 * still (Raz's reference, widened by Kling, 2026-12-14).
 *
 * It opens on a drone shot that comes down from above the palms and ends on
 * the still the floors are picked on. At rest the still breathes. Choosing a
 * floor pushes in on it and dives through its glass while the room fades up. */
export const TowerVideo = forwardRef<TowerHandle, Props>(function TowerVideo({ availability, selected, side, onHover, onPick, onSettled }, ref) {
  const host = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const breathe = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<{ f: number; s: Side } | null>(null)
  /** the camera is moving: the band and its number step aside */
  const [flying, setFlying] = useState(false)
  /** the opening shot is still playing */
  const [intro, setIntro] = useState(true)
  const introEl = useRef<HTMLVideoElement>(null)
  // a phone gets the lighter file, so the shot starts sooner on mobile data
  const introSrc = useRef(typeof window !== "undefined" && window.innerWidth < 800 ? "/tower/intro-sm.mp4" : "/tower/intro.mp4")
  const [hi, setHi] = useState(false)
  /** the flight into the flat is on screen */
  const [flight, setFlight] = useState<"" | "fly" | "lobby">("")
  const fly = useRef<HTMLVideoElement>(null)
  const lobbyFly = useRef<HTMLVideoElement>(null)
  /** clips already fetched whole: the path, and the blob it plays from */
  const [got, setGot] = useState<Record<string, string>>({})
  const inFlight = useRef(false)
  const cb = useRef({ onHover, onPick, onSettled })
  cb.current = { onHover, onPick, onSettled }
  useEffect(() => {
    if (!intro) cb.current.onSettled?.()
  }, [intro])
  const breath = useRef<gsap.core.Tween | null>(null)
  const reduce = useRef(false)
  const box = useRef<{ W: number; H: number; sw: number; sh: number; left: number; top: number } | null>(null)
  const sheetH = useRef(250)
  const frozen = useRef(false)
  /** the visitor is turning round the building: the still gives way to the orbit shot */
  const [orbit, setOrbit] = useState(false)
  const busy = useRef(false)
  busy.current = flying || intro || orbit
  const orb = useRef<HTMLVideoElement>(null)
  const turn = useRef({ p: 0 })
  // the clip for the flat now chosen, loaded ahead of the click
  const src = clipFor(selected, side)
  const lastSrc = useRef(src)
  if (src) lastSrc.current = src
  // the chosen floor's clip comes first, even while the opening shot plays, so a tap
  // never waits behind the lobby or the other floors (Raz, 12-20: thirty seconds)
  const introDone = !intro
  useEffect(() => {
    if (reduce.current || !USE_360) return
    let live = true
    const keep = (c: string) => (u: string) => live && setGot((g) => (g[c] ? g : { ...g, [c]: u }))
    void (async () => {
      if (!introDone) await wait(2500)
      if (!live) return
      if (src) await whole(src, true).then(keep(src), () => undefined)
      if (!live) return
      await whole(LOBBY_CLIP).then(keep(LOBBY_CLIP), () => undefined)
      for (const c of Object.values(CLIPS)) {
        if (!live) return
        await whole(c).catch(() => undefined)
      }
    })()
    return () => {
      live = false
    }
  }, [src, introDone])

  useLayoutEffect(() => {
    reduce.current = matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce.current) setIntro(false)
  }, [])

  /* lay the stage out: cover the screen, the building in the middle */
  const layout = useCallback(() => {
    const s = stage.current
    const h = host.current
    if (!s || !h) return null
    // in flight the sheet is gone; laying out again would make the building jump
    if (frozen.current && box.current) return box.current
    const W = h.clientWidth
    const H = h.clientHeight
    let sw = W / H > RATIO ? W : H * RATIO
    let sh = sw / RATIO
    let left = Math.max(W - sw, Math.min(0, W / 2 - 0.5 * sw))
    let top = Math.max(H - sh, Math.min(0, H * 0.5 - 0.5 * sh))
    if (W / H < 1.3) {
      // an upright phone, or a window near square (matches the `wide` variant in index.css): the whole building, roof to lobby, between the header and the sheet
      const sheet = h.parentElement?.querySelector<HTMLElement>("aside")?.offsetHeight || sheetH.current
      sheetH.current = sheet
      sh = Math.max(360, (H - sheet - 20) / ROOF_TO_GROUND)
      sw = Math.max(sh * RATIO, W)
      sh = sw / RATIO
      left = sw === W ? 0 : W / 2 - MIDDLE * sw
      top = 0
    }
    s.style.width = `${sw}px`
    s.style.height = `${sh}px`
    s.style.transform = `translate3d(${left}px, ${top}px, 0)`
    box.current = { W, H, sw, sh, left, top }
    return box.current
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

  /* start the opening shot by hand as well. A phone that refuses to play it
   * (iPhone in Low Power Mode) would show a play button over a frozen frame,
   * so there the shot is skipped at once and the building is simply there. */
  useEffect(() => {
    const v = introEl.current
    if (!v || !intro) return
    v.muted = true
    void v.play().catch(() => setIntro(false))
    const id = window.setTimeout(() => v.currentTime < 0.05 && setIntro(false), 1500)
    return () => clearTimeout(id)
  }, [intro])

  /* an opening shot that cannot play must not hold the page */
  useEffect(() => {
    if (!intro) return
    const id = window.setTimeout(() => setIntro(false), 9000)
    return () => clearTimeout(id)
  }, [intro])

  /* after the opening: the sharp crop */
  useEffect(() => {
    if (intro) return
    let alive = true
    const img = new Image()
    img.src = "/tower/hi.webp"
    img
      .decode()
      .then(() => alive && setHi(true))
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [intro])

  /* pointer: hover lights a floor, a tap picks it */
  useEffect(() => {
    const el = host.current
    if (!el) return
    const floorOf = (e: PointerEvent) => {
      if (busy.current) return null
      const hit = (e.target as Element | null)?.closest?.("[data-floor]")
      return hit ? { f: Number(hit.getAttribute("data-floor")), s: (hit.getAttribute("data-side") as Side) || "l" } : null
    }
    let down: { x: number; y: number } | null = null
    const start = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button, a, input")) return
      if (e.pointerType === "mouse" && e.button !== 0) return
      down = { x: e.clientX, y: e.clientY }
    }
    let turning = false
    const seek = () => {
      const v = orb.current
      if (!v || !v.duration || v.seeking) return
      // the shot barely moves for its first 2.4s, so the first bit of the drag runs through it
      const p = turn.current.p
      const t = (p < 0.15 ? (p / 0.15) * 0.4 : 0.4 + ((p - 0.15) / 0.85) * 0.6) * (v.duration - 0.05)
      if (Math.abs(v.currentTime - t) > 0.02) v.currentTime = t
    }
    const drag = (e: PointerEvent) => {
      if (!down || !orb.current || (busy.current && !turning)) return
      const dx = e.clientX - down.x
      const dy = e.clientY - down.y
      if (!turning) {
        if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.2) return
        turning = true
        gsap.killTweensOf(turn.current)
        setHover(null)
        cb.current.onHover(null, 0, 0)
        setOrbit(true)
      }
      turn.current.p = Math.max(0, Math.min(1, Math.abs(dx) / (el.clientWidth * ORBIT_DRAG)))
      seek()
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || turning) return
      const f = floorOf(e)
      setHover((h) => (h?.f === f?.f && h?.s === f?.s ? h : f))
      cb.current.onHover(f?.f ?? null, e.clientX, e.clientY, f?.s)
      el.style.cursor = f ? "pointer" : ""
    }
    const up = (e: PointerEvent) => {
      const was = down
      down = null
      if (turning) {
        // let go: the camera swings back to the front, where the floors can be picked
        turning = false
        gsap.to(turn.current, { p: 0, duration: 0.9, ease: "power2.inOut", onUpdate: seek, onComplete: () => setOrbit(false) })
        return
      }
      // a finger that travelled was scrolling the page, not picking a floor
      if (!was || Math.hypot(e.clientX - was.x, e.clientY - was.y) > 10) return
      const f = floorOf(e)
      if (f) cb.current.onPick(f.f, e.pointerType !== "mouse", f.s)
    }
    const leave = () => {
      setHover(null)
      cb.current.onHover(null, 0, 0)
    }
    el.addEventListener("pointerdown", start)
    el.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
    window.addEventListener("pointermove", drag)
    el.addEventListener("pointerleave", leave)
    return () => {
      el.removeEventListener("pointerdown", start)
      el.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      window.removeEventListener("pointermove", drag)
      el.removeEventListener("pointerleave", leave)
    }
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      focus() {
        setHover(null)
      },
      async ready(f, s) {
        const want = clipFor(f, s)
        if (!want || reduce.current) return
        const el = () => (f === LOBBY ? lobbyFly.current : fly.current)
        // still inside the tap: start the clip muted and stop it at once. iOS buffers
        // nothing before a play, so without this its readyState never moves
        const now = el()
        if (now && now.dataset.clip === want) void now.play().then(() => !inFlight.current && now.pause(), () => undefined)
        // the clip is a blob already in memory once fetched, so "loaded" is enough;
        // waiting on readyState 3 was what held an iPhone for the whole timeout
        for (let i = 0; i < 100; i++) {
          const v = el()
          if (v && v.dataset.clip === want && v.readyState >= 1) return
          await wait(100)
        }
      },
      async enter(f, s = "l") {
        const b = breathe.current
        setHover(null)
        cb.current.onHover(null, 0, 0)
        setIntro(false)
        if (reduce.current || !b) return
        // a phone saving battery only lets a video play from inside the tap itself, so the
        // clip is started here, hidden, and held; the real start below is then allowed
        const held = f === LOBBY ? lobbyFly.current : fly.current
        if (held && clipFor(f, s) === held.dataset.clip && held.readyState >= 1) {
          held.muted = true
          void held.play().then(() => !inFlight.current && held.pause(), () => undefined)
        }
        breath.current?.kill()
        holdHeavyWork()
        layout()
        frozen.current = true
        setFlying(true)
        await tween(b, { scale: 1, x: 0, y: 0, duration: 0.15, ease: "none" })
        const box = layout()
        if (!box) return allowHeavyWork()
        // the real flight: a clip that starts on this still and ends in the living room
        // the flight clip is one real shot into one flat; it plays only for that flat,
        // and only if it is already loaded, so nothing waits on the network mid-move
        const clip = f === LOBBY ? lobbyFly.current : fly.current
        const want = clipFor(f, s)
        const ready = () => !!(clip && want && clip.dataset.clip === want && clip.readyState >= 1)
        // the still starts growing toward the clip's first frame at once; the clip is
        // checked while it moves, so nothing stands still waiting for it
        const vw = Math.max(box.W, box.H * RATIO)
        const vh = vw / RATIO
        const fr = frameOf(want)
        const k = vw / (box.sw * fr.w)
        const going = want && clip && clip.dataset.clip === want
        if (going) gsap.set(b, { transformOrigin: "0 0" })
        const grow = !going ? Promise.resolve() : tween(b, { scale: k, x: (box.W - vw) * fr.at - box.left - fr.x * box.sw * k, y: (box.H - vh) / 2 - box.top - fr.y * box.sh * k, duration: fr.w < 1 ? 1.1 : 0.7, ease: "power1.in" })
        // the priming play may have moved the clip on; it goes back to its first frame and
        // is not shown until that frame is really decoded, or iOS shows the old frame and
        // then jumps back to the start (Raz, 12-20: "jumps twice")
        let rewound: Promise<void> = Promise.resolve()
        if (going) {
          clip.pause()
          if (Math.abs(clip.currentTime - CLIP_START) > 0.02) {
            rewound = new Promise<void>((r) => {
              clip.addEventListener("seeked", () => r(), { once: true })
              setTimeout(r, 1500)
            })
            clip.currentTime = CLIP_START
          }
        }
        for (let i = 0; going && !(ready() && clip.readyState >= 2) && i < 15; i++) await wait(100)
        const v = going && clip.readyState >= 1 ? clip : null
        if (going && !v) {
          // the clip never came: back to the whole still, then the push and dive
          await grow
          await tween(b, { scale: 1, x: 0, y: 0, duration: 0.5, ease: "power2.out" })
        }
        let played = false
        if (v) {
          await Promise.all([grow, rewound])
          inFlight.current = true
          // Kling's clips set off from rest; the clip starts past that, at its own speed.
          // It used to start at 2.2x easing to 1, and iPhone stuttered on the changing rate
          // (Raz, 12-20: "a jump before the drone clip")
          v.playbackRate = 1
          played = await v.play().then(() => true, () => false)
          if (played) {
            // the clip now plays by itself; the room behind it may load
            setTimeout(allowHeavyWork, 400)
          }
          else v.playbackRate = 1
          if (!played) {
            // refused after all: no frozen frame with a play button, the still takes over
            inFlight.current = false
            gsap.set(b, { scale: 1, x: 0, y: 0 })
          }
        }
        if (v && played) {
          setFlight(f === LOBBY ? "lobby" : "fly")
          await new Promise<void>((resolve) => {
            let over = false
            const done = () => {
              if (over) return
              over = true
              v.removeEventListener("timeupdate", tick)
              resolve()
            }
            // the room starts to show as the camera settles
            // (the 360° room is the clip's own last frame, so it waits for it)
            const tick = () => v.currentTime >= v.duration - 0.08 && done()
            v.addEventListener("timeupdate", tick)
            v.addEventListener("ended", done, { once: true })
            setTimeout(done, ((v.duration || 6) + 2) * 1000)
          })
          return
        }
        // no clip: push in on the floor and dive through its glass on the still
        const p = f === LOBBY ? LOBBY_AT : floorCentre(f, s)
        gsap.set(b, { transformOrigin: `${p.x * 100}% ${p.y * 100}%` })
        const cx = box.W / 2 - box.left - p.x * box.sw
        const cy = box.H / 2 - box.top - p.y * box.sh
        const tl = gsap.timeline()
        tl.to(b, { x: cx, y: cy, scale: PUSH, duration: 2.1, ease: "power2.inOut" })
        tl.to(b, { scale: DIVE, duration: 1.3, ease: "power2.in" }, "-=0.15")
        await wait(2100 + 450)
        allowHeavyWork()
      },
      async exit() {
        const b = breathe.current
        if (!b || reduce.current) {
          frozen.current = false
          setFlying(false)
          return
        }
        if (inFlight.current) {
          // the clip fades off the still, which settles back to where it rests
          inFlight.current = false
          setFlight("")
          await tween(b, { scale: 1, x: 0, y: 0, duration: 0.9, ease: "power2.inOut" })
          frozen.current = false
          setFlying(false)
          layout()
          breath.current = breatheOn(b)
          return
        }
        const tl = gsap.timeline()
        tl.to(b, { scale: PUSH, duration: 1.1, ease: "power2.out" })
        tl.to(b, { x: 0, y: 0, scale: 1, duration: 1.8, ease: "power2.inOut" }, "-=0.2")
        await wait(1500)
        frozen.current = false
        setFlying(false)
        layout()
        await tl.then()
        breath.current = breatheOn(b)
      },
    }),
    [layout]
  )

  const geo = CENTRE
  const band = hover?.f ?? selected
  // the whole floor lights, both wings
  const wingOn = undefined
  const free = (availability[band - 1] ?? 0) > 0
  const tag = floorTag(geo, band)
  const floors = Array.from({ length: FLOOR_COUNT }, (_, i) => i + 1)
  const quiet = flying || intro || orbit

  return (
    <div ref={host} className="absolute inset-0 touch-pan-y overflow-hidden bg-[linear-gradient(#27386e,#1a2238_60%)] select-none">
      <div ref={stage} className="absolute top-0 left-0 will-change-transform">
        <div ref={breathe} className="absolute inset-0 will-change-transform">
          <img
            src="/tower/still.webp"
            alt={L("מגדל נוף, בניין מגורים בן שבע קומות עם מרפסות מעוגלות מוארות ודקלים, בשעת דמדומים", "Nof Tower, a seven-floor residential building with lit curved balconies and palm trees, at dusk")}
            draggable={false}
            className="absolute inset-0 h-full w-full"
          />
          {/* an upright phone shows the stage's lower edge once the sheet leaves: the pavement runs on, fading into the dusk */}
          <img
            src="/tower/below.webp"
            alt=""
            aria-hidden
            draggable={false}
            className="absolute top-full left-0 h-full w-full object-cover object-top [mask-image:linear-gradient(to_bottom,#000_60%,transparent_96%)]"
            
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
            <path d={glassPath(geo, band, wingOn)} fill="url(#lit)" />
          </svg>
          {/* its outline, and every floor as its own hit area */}
          <svg aria-hidden viewBox="0 0 1 1" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
            <path
              d={glassPath(geo, band, wingOn)}
              fill="none"
              stroke={free ? "#ffd27a" : "rgba(255,255,255,.9)"}
              strokeWidth={1.5}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className="transition-opacity duration-500"
              style={{ opacity: quiet ? 0 : 1, filter: `drop-shadow(0 0 6px ${free ? "rgba(255,190,80,.8)" : "rgba(255,255,255,.6)"})` }}
            />
            {!quiet &&
              floors.flatMap((f) =>
                wings(geo, f).map((s) => (
                  <path key={`${f}${s}`} d={floorPath(geo, f, s)} data-floor={f} data-side={s} fill="transparent" style={{ pointerEvents: "fill", cursor: "pointer" }} />
                ))
              )}
          </svg>
          <div
            aria-hidden
            className={`pointer-events-none absolute flex items-center gap-2.5 transition-opacity duration-300 ${quiet ? "opacity-0" : "opacity-100"}`}
            style={{ left: `${(tag.x + 0.006) * 100}%`, top: `${tag.y * 100}%`, transform: "translateY(-50%)" }}
          >
            <span className="block h-px w-7 bg-[#f4ecd2]/80" />
            <span className="num text-[30px] leading-none font-extralight text-[#f4ecd2] [text-shadow:0_1px_12px_rgba(20,30,45,.35)]">{band}</span>
          </div>
          {/* the opening shot: down from above the palms to the entrance, ending on the still */}
          {!reduce.current && (
            <video
              ref={introEl}
              src={introSrc.current}
              poster="/tower/intro.webp"
              muted
              playsInline
              preload="auto"
              aria-hidden
              onEnded={() => setIntro(false)}
              onError={() => setIntro(false)}
              className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700 ${intro ? "opacity-100" : "opacity-0"}`}
            />
          )}
          {/* the way round the building: scrubbed by a sideways drag, never played */}
          {!reduce.current && !intro && (
            <video
              ref={orb}
              src="/tower/orbit.mp4"
              muted
              playsInline
              preload="auto"
              aria-hidden
              className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${orbit ? "opacity-100" : "opacity-0"}`}
            />
          )}
        </div>
      </div>

      {/* the flight into the flat, laid over the still it starts on */}
      {lastSrc.current && !reduce.current && !intro && (
        <video
          ref={fly}
          src={got[lastSrc.current]}
          data-clip={got[lastSrc.current] ? lastSrc.current : undefined}
          muted
          playsInline
          preload="auto"
          aria-hidden
          style={{ objectPosition: `${frameOf(lastSrc.current).at * 100}% 50%` }}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-150 ${flight === "fly" ? "opacity-100" : "opacity-0"}`}
        />
      )}
      {got[LOBBY_CLIP] && !reduce.current && !intro && (
        <video
          ref={lobbyFly}
          src={got[LOBBY_CLIP]}
          data-clip={LOBBY_CLIP}
          muted
          playsInline
          preload="auto"
          aria-hidden
          style={{ objectPosition: `${frameOf(LOBBY_CLIP).at * 100}% 50%` }}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-150 ${flight === "lobby" ? "opacity-100" : "opacity-0"}`}
        />
      )}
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
