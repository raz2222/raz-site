import { L } from "@/lib/i18n"
import { useEffect, useRef } from "react"
import gsap from "gsap"

/** `turn`: the room is in this same picture (the penthouse kitchen), so the camera just turns to it */
export type PanoSpot = { id: string; yaw: number; pitch: number; label: string; turn?: boolean }

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0., 1.); }`
/* one screen-filling quad; every pixel is a ray into the sphere */
const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D a; uniform sampler2D b; uniform float mixv;
uniform vec3 va; uniform vec3 vb; uniform float aspect; uniform float shift;
uniform float time; uniform float swa; uniform float swb;
const float PI = 3.141592653589793;
vec2 look(vec3 c){
  vec3 d = normalize(vec3(v.x * c.z * aspect + shift, v.y * c.z, 1.));
  float cp = cos(c.y), sp = sin(c.y), cy = cos(c.x), sy = sin(c.x);
  vec3 e = vec3(d.x, d.y * cp + d.z * sp, -d.y * sp + d.z * cp);
  vec3 w = vec3(e.x * cy + e.z * sy, e.y, -e.x * sy + e.z * cy);
  return vec2(atan(w.x, w.z) / (2. * PI) + .5, .5 - asin(clamp(w.y, -1., 1.)) / PI);
}
/* leaves outside the glass stir a little: only green, leafy pixels move, a few texels at most */
vec4 leaf(sampler2D t, vec2 uv, float on){
  vec4 c = texture2D(t, uv);
  if (on < .5) return c;
  float g = smoothstep(.005, .05, c.g - max(c.r, c.b) * .92);
  vec2 w = vec2(sin(time * 1.3 + uv.y * 90. + uv.x * 40.), cos(time * 1.1 + uv.x * 70.)) * vec2(.00045, .0004) * g;
  return mix(c, texture2D(t, uv + w), g);
}
void main(){
  gl_FragColor = mix(leaf(a, look(va), swa), leaf(b, look(vb), swb), mixv);
}`

/** the picture a screen this size gets: phones the lighter one */
/* Uploading an 8K panorama to the GPU blocks the page for a moment. On the way
 * in that would freeze the push on the still, so TowerVideo closes this gate
 * while the still moves and opens it once the drone clip plays by itself. */
type Gate = { open: boolean; wake: (() => void)[] }
const gate = (): Gate => ((window as unknown as { __nofGate?: Gate }).__nofGate ??= { open: true, wake: [] })
export const holdHeavyWork = () => void (gate().open = false)
export const allowHeavyWork = () => {
  const g = gate()
  g.open = true
  g.wake.splice(0).forEach((f) => f())
}
const heavyWorkAllowed = () =>
  new Promise<void>((resolve) => {
    const g = gate()
    if (g.open) return resolve()
    g.wake.push(resolve)
    setTimeout(resolve, 7000)
  })

export const panoUrl = (src: string) => `${src}${window.innerWidth * Math.min(devicePixelRatio, 2) < 1600 ? "-sm" : ""}.webp`

/* pictures with plants outside the glass that stir while you look round (off under reduced motion) */
const SWAY = ["/pano/balcony"]
const rad = (d: number) => (d * Math.PI) / 180
/** the same angle as `to`, written as the nearest one to `from` */
const near = (from: number, to: number) => from + (((to - from + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI
/* the flight clip: 16:9, its last frame cut from the panorama 72° tall, and
 * laid over the screen as object-cover at 40% across (FLY_X in TowerVideo) */
const CLIP = 16 / 9
const CLIP_TAN = Math.tan(rad(36))
const CLIP_X = 0.4

/** Inside the apartment, a room you turn around in: a true 360° panorama
 * (equirectangular, 2:1) drawn by a small WebGL shader, no library.
 *
 * `src` is the path without extension: `.webp` is 8192 wide, `-sm.webp` 6144
 * for phones and for cards that cannot hold the large one. A finger or the
 * mouse turns the room all the way round. Doorways are hotspots given as
 * angles, so they stay on the door wherever you look. A new room is decoded
 * first and dissolves over the old one: never through black.
 *
 * `yaw` is where the room opens. The flight clip that brings the visitor in
 * ends on the flat view cut out of this same panorama at that angle, which is
 * why there is no jump between the clip and the room. */
export function PanoTour({
  src,
  yaw,
  spots,
  alt,
  flown,
  live = true,
  onSpot,
  onLoad,
  rest = 72,
  moves,
}: {
  /** doorways that are walked as a drone clip, keyed `${src}>${spot id}`, to the clip path (no extension).
   * All of a flat's clips stay mounted, so the one playing survives the room changing under it.
   * Its first frame is this room cut at the door, 72° tall; its last is the next
   * room cut at its opening angle, so both hand-offs are invisible. */
  moves?: Record<string, string>
  /** the field of view the room settles on; a big hall opens wider */
  rest?: number
  /** the visitor arrives on the flight clip: open framed exactly as its last
   * frame sits on this screen, then ease out to the room's own view */
  flown?: boolean
  /** the room is on screen. A flown-in room loads under the clip and must hold the
   * clip's framing until it is shown, or it has already moved when it fades up */
  live?: boolean
  src: string
  yaw: number
  spots: PanoSpot[]
  alt: string
  onSpot: (id: string) => void
  onLoad?: () => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const spotEls = useRef(new Map<string, HTMLButtonElement>())
  const view = useRef({ yaw: rad(yaw), pitch: 0, fov: rest, mix: 0, lead: flown ? 1 : 0 })
  // the ease from the clip's framing to the room's own, started only once the room shows
  const settle = useRef<(() => void) | null>(null)
  const liveRef = useRef(live)
  useEffect(() => {
    liveRef.current = live
    if (live && settle.current) {
      settle.current()
      settle.current = null
    }
  }, [live])
  // the marking tool (?review) reads where the camera looks
  useEffect(() => {
    const w = window as unknown as { __pano?: unknown }
    w.__pano = view.current
    return () => {
      if (w.__pano === view.current) delete w.__pano
    }
  }, [])
  const spotsRef = useRef(spots)
  spotsRef.current = spots
  const loaded = useRef(onLoad)
  loaded.current = onLoad
  const dragged = useRef(false)
  const api = useRef<{ show: (img: HTMLImageElement, first: boolean) => void } | null>(null)
  /* where the clip sits across a portrait screen: the flight in is framed at 40%, a room move centred */
  const clipX = useRef(CLIP_X)
  const vids = useRef(new Map<string, HTMLVideoElement>())
  /* a move under way: the next room waits under the clip until it ends */
  const arrive = useRef<{ ended: Promise<void>; video: HTMLVideoElement } | null>(null)

  useEffect(() => {
    const el = host.current
    const cv = canvas.current
    if (!el || !cv) return
    const gl = cv.getContext("webgl", { antialias: false, alpha: false })
    if (!gl) return
    const sh = (type: number, code: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, code)
      gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, "p")
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const u = (n: string) => gl.getUniformLocation(prog, n)
    const tex = [gl.createTexture(), gl.createTexture()]
    const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number
    const put = (slot: number, img: HTMLImageElement) => {
      let source: TexImageSource = img
      if (img.naturalWidth > maxTex) {
        const c = document.createElement("canvas")
        c.width = maxTex
        c.height = maxTex / 2
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height)
        source = c
      }
      gl.activeTexture(gl.TEXTURE0 + slot)
      gl.bindTexture(gl.TEXTURE_2D, tex[slot])
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      // never REPEAT: WebGL1 draws a picture whose sides are not powers of two (6144) as black with it
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source)
      sway[slot] = SWAY.some((k) => img.src.includes(k)) ? 1 : 0
    }
    const sway = [0, 0]
    gl.uniform1i(u("a"), 0)
    gl.uniform1i(u("b"), 1)

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const v = view.current
    let front = 0 // which texture slot is the room on screen
    const old = { yaw: v.yaw, pitch: 0, fov: 72 } // the camera of the room being left
    api.current = {
      show(img, first) {
        const move = arrive.current
        if (move && !first) {
          // under the clip: load the next room now, swap to it the moment the clip ends on its first view
          const back = 1 - front
          put(back, img)
          void move.ended.then(() => {
            if (arrive.current !== move) return
            arrive.current = null
            gsap.killTweensOf(v)
            gsap.killTweensOf(old)
            front = back
            v.mix = back
            v.lead = 1
            move.video.style.opacity = "0"
            gsap.to(v, { lead: 0, duration: reduce ? 0 : 1.8, delay: 0.2, ease: "power2.inOut" })
          })
          return
        }
        if (first) {
          put(0, img)
          put(1, img)
          if (v.lead) settle.current = () => gsap.to(v, { lead: 0, duration: reduce ? 0 : 2.4, delay: 1.3, ease: "power2.inOut" })
          if (liveRef.current && settle.current) { settle.current(); settle.current = null }
          return
        }
        const back = 1 - front
        put(back, img)
        gsap.killTweensOf(v)
        gsap.killTweensOf(old)
        v.lead = 0
        // the room being left keeps moving on through its door...
        old.yaw = v.yaw
        old.pitch = v.pitch
        old.fov = v.fov
        gsap.to(old, { fov: Math.max(14, v.fov * 0.5), duration: reduce ? 0 : 0.9, ease: "power1.out" })
        // ...and the next one arrives still moving forward, from wide to its own view: one walk, not a dissolve
        gsap.fromTo(v, { mix: front === 0 ? 0 : 1 }, { mix: back, duration: reduce ? 0.15 : 0.5, ease: "power1.inOut" })
        gsap.fromTo(v, { fov: 112 }, { fov: rest, duration: reduce ? 0 : 1.5, ease: "power3.out" })
        front = back
      },
    }

    let W = 0
    let H = 0
    const size = () => {
      const dpr = Math.min(devicePixelRatio, 2)
      W = el.clientWidth
      H = el.clientHeight
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      gl.viewport(0, 0, cv.width, cv.height)
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(el)

    /* turning: drag, with a little glide after the finger lifts */
    let down: { x: number; y: number } | null = null
    let vel = 0
    const perPx = () => (2 * Math.atan(Math.tan(rad(v.fov) / 2))) / Math.max(1, H)
    const start = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return
      dragged.current = false
      down = { x: e.clientX, y: e.clientY }
      vel = 0
    }
    const move = (e: PointerEvent) => {
      if (!down) return
      const dx = e.clientX - down.x
      const dy = e.clientY - down.y
      if (Math.abs(dx) + Math.abs(dy) > 6) dragged.current = true
      down = { x: e.clientX, y: e.clientY }
      const k = perPx()
      vel = -dx * k
      v.yaw += vel
      v.pitch = Math.max(-1, Math.min(1, v.pitch + dy * k))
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
      if (!down && !reduce) {
        v.yaw += vel
        vel *= 0.93
      }
      // an upright phone sees less to the sides, so it gets a taller angle
      const fov = W < H ? v.fov + 18 : v.fov
      const aspect = W / Math.max(1, H)
      let tanf = Math.tan(rad(fov) / 2)
      let shift = 0
      if (v.lead > 0) {
        // where the clip's last frame sits on this screen
        const wide = aspect >= CLIP
        const from = wide ? (CLIP_TAN * CLIP) / aspect : CLIP_TAN
        const vw = H * CLIP
        const cx = wide ? 0.5 : (clipX.current * (vw - W) + W / 2) / vw
        tanf = from + (tanf - from) * (1 - v.lead)
        shift = (2 * cx - 1) * CLIP_TAN * CLIP * v.lead
      }
      gl.uniform1f(u("shift"), shift)
      const oldTan = Math.tan(rad(W < H ? old.fov + 18 : old.fov) / 2)
      gl.uniform3f(u(front === 0 ? "va" : "vb"), v.yaw, v.pitch, tanf)
      gl.uniform3f(u(front === 0 ? "vb" : "va"), old.yaw, old.pitch, oldTan)
      gl.uniform1f(u("aspect"), aspect)
      gl.uniform1f(u("mixv"), v.mix)
      gl.uniform1f(u("time"), performance.now() / 1000)
      gl.uniform1f(u("swa"), reduce ? 0 : sway[0])
      gl.uniform1f(u("swb"), reduce ? 0 : sway[1])
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), cp = Math.cos(v.pitch), sp = Math.sin(v.pitch)
      for (const s of spotsRef.current) {
        const b = spotEls.current.get(s.id)
        if (!b) continue
        const a = rad(s.yaw), p = rad(s.pitch)
        const wx = Math.sin(a) * Math.cos(p), wy = Math.sin(p), wz = Math.cos(a) * Math.cos(p)
        const x1 = wx * cy - wz * sy, z1 = wx * sy + wz * cy
        const y2 = wy * cp - z1 * sp, z2 = wy * sp + z1 * cp
        if (z2 < 0.15) {
          b.style.visibility = "hidden"
          continue
        }
        b.style.visibility = "visible"
        const px = W / 2 + ((x1 / z2 - shift) / (tanf * aspect)) * (W / 2)
        const py = H / 2 - (y2 / z2 / tanf) * (H / 2)
        b.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -22px)`
      }
    }
    tick()
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      gsap.killTweensOf(v)
      el.removeEventListener("pointerdown", start)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", end)
      window.removeEventListener("pointercancel", end)
      gl.getExtension("WEBGL_lose_context")?.loseContext()
    }
  }, [])

  /* a new room: decode it first, then let it dissolve in, facing its own way in.
   * The same picture again (the kitchen, open to the living room) is a turn. */
  const first = useRef(true)
  const shownSrc = useRef("")
  useEffect(() => {
    const v = view.current
    if (shownSrc.current === src) {
      gsap.killTweensOf(v)
      v.lead = 0
      gsap.to(v, { yaw: near(v.yaw, rad(yaw)), pitch: 0, fov: rest, duration: 1.4, ease: "power2.inOut" })
      return
    }
    let live = true
    const img = new Image()
    img.src = panoUrl(src)
    void img
      .decode()
      .catch(() => undefined)
      .then(() => (first.current ? heavyWorkAllowed() : undefined))
      .then(() => {
        if (!live || !img.naturalWidth) return
        shownSrc.current = src
        api.current?.show(img, first.current)
        v.yaw = rad(yaw)
        v.pitch = 0
        first.current = false
        loaded.current?.()
      })
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, yaw])

  /* through a door on a drone clip: square up to the door exactly as the clip's
   * first frame, run the clip over the room, and let the next room load under it */
  const fly = (s: PanoSpot, video: HTMLVideoElement) => {
    const v = view.current
    gsap.killTweensOf(v)
    clipX.current = 0.5
    video.currentTime = 0
    let started = false
    // started inside the tap, so a phone that refuses autoplay still lets it run; held until the turn is done
    const go = video.play().then(
      () => {
        if (!started) video.pause()
        return true
      },
      () => false
    )
    gsap.to(v, { yaw: near(v.yaw, rad(s.yaw)), pitch: 0, fov: rest, lead: 1, duration: 0.6, ease: "power2.inOut" })
    window.setTimeout(async () => {
      if (!(await go)) {
        clipX.current = CLIP_X
        return walk(s)
      }
      started = true
      // the priming play moved the clip on: back to its first frame, and shown only once
      // that frame is decoded, or iOS shows the old frame and jumps back (Raz, 12-20)
      if (video.currentTime > 0) {
        await new Promise<void>((r) => {
          video.addEventListener("seeked", () => r(), { once: true })
          window.setTimeout(r, 1200)
          video.currentTime = 0
        })
      }
      video.style.opacity = "1"
      // a Kling clip starts from rest; run its first second fast so the move never seems to stop
      video.playbackRate = 2
      gsap.to(video, { playbackRate: 1, duration: 1.4, ease: "power1.out" })
      const ended = new Promise<void>((done) => {
        const end = () => {
          video.removeEventListener("ended", end)
          done()
        }
        video.addEventListener("ended", end)
        window.setTimeout(end, 9000)
      })
      arrive.current = { ended, video }
      void video.play().catch(() => undefined)
      onSpot(s.id)
    }, 620)
  }

  /* walking to a door: turn to it and lean in, while the next room loads */
  const walk = (s: PanoSpot) => {
    const v = view.current
    gsap.killTweensOf(v)
    v.lead = 0
    gsap.to(v, { yaw: near(v.yaw, rad(s.yaw)), pitch: rad(s.pitch) * 0.5, duration: 0.55, ease: "power2.inOut" })
    gsap.to(v, { fov: 34, duration: 1, ease: "power2.in" })
    window.setTimeout(() => onSpot(s.id), 780)
  }

  return (
    <div ref={host} className="absolute inset-0 cursor-grab touch-none overflow-hidden bg-[#0f1420] select-none active:cursor-grabbing">
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" role="img" aria-label={alt} />
      {spots.map((s) => (
        <button
          key={s.id}
          ref={(el) => {
            if (el) spotEls.current.set(s.id, el)
            else spotEls.current.delete(s.id)
          }}
          onClick={() => {
            if (dragged.current || arrive.current) return
            if (s.turn) return onSpot(s.id)
            const clip = vids.current.get(`${src}>${s.id}`)
            if (clip && clip.readyState >= 3) fly(s, clip)
            else walk(s)
          }}
          className="hotspot absolute top-0 left-0"
          style={{ visibility: "hidden" }}
          aria-label={L(`מעבר ל${s.label}`, `Go to ${s.label}`)}
        >
          <span className="hotspot-dot" aria-hidden />
          <span className="hotspot-label">{s.label}</span>
        </button>
      ))}
      {/* this room's drone clips, loaded ahead and kept invisible until one runs */}
      {Object.entries(moves ?? {}).map(([id, clip]) => (
        <video
          key={id}
          ref={(el) => {
            if (el) vids.current.set(id, el)
            else vids.current.delete(id)
          }}
          src={`${clip}.mp4`}
          muted
          playsInline
          preload="auto"
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-200"
          style={{ opacity: 0 }}
        />
      ))}
    </div>
  )
}
