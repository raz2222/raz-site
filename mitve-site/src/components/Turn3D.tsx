import { useEffect, useRef, useState } from "react"
import { L } from "@/lib/i18n"
import { img } from "@/lib/data"

/** The flat in 3D: a drone clip that goes once round the cutaway, scrubbed by a
 * sideways drag (every frame is a keyframe, so seeking is instant). The clip is
 * fetched whole into memory once the section is near, because iOS will not seek
 * a clip it has not buffered. Released, it eases to the nearer end, where the
 * still takes over again. */
const DRAG = 1.6 // pixels of drag per percent of the turn

export function Turn3D({ kind }: { kind: "3" | "4" | "5" | "ph" }) {
  const box = useRef<HTMLDivElement>(null)
  const vid = useRef<HTMLVideoElement>(null)
  const [src, setSrc] = useState<string>()
  const [active, setActive] = useState(false)
  const [hint, setHint] = useState(true)
  const drag = useRef<{ x: number; t: number } | null>(null)
  const raf = useRef(0)

  useEffect(() => {
    const el = box.current
    if (!el) return
    let url = ""
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const small = innerWidth < 800
      const r = await fetch(`/video/turn${kind}${small ? "-sm" : ""}.mp4`)
      url = URL.createObjectURL(await r.blob())
      setSrc(url)
    }, { rootMargin: "600px" })
    io.observe(el)
    return () => {
      io.disconnect()
      if (url) URL.revokeObjectURL(url)
    }
  }, [kind])

  const ease = () => {
    const v = vid.current
    if (!v || !v.duration) return setActive(false)
    const target = v.currentTime / v.duration < 0.5 ? 0 : v.duration - 0.04
    const from = v.currentTime
    const t0 = performance.now()
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 600)
      v.currentTime = from + (target - from) * (1 - Math.pow(1 - k, 3))
      if (k < 1) raf.current = requestAnimationFrame(step)
      else setActive(false)
    }
    raf.current = requestAnimationFrame(step)
  }

  const down = (e: React.PointerEvent) => {
    const v = vid.current
    if (!v || !v.duration) return
    cancelAnimationFrame(raf.current)
    ;(e.target as Element).setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, t: v.currentTime }
    setActive(true)
    setHint(false)
  }
  const move = (e: React.PointerEvent) => {
    const v = vid.current
    if (!drag.current || !v) return
    const d = v.duration
    const dt = ((e.clientX - drag.current.x) / DRAG / 100) * d
    v.currentTime = (((drag.current.t + dt) % d) + d) % d
  }
  const up = () => {
    if (!drag.current) return
    drag.current = null
    ease()
  }
  /* a full turn on a button, for anyone who does not drag (keyboard, a quick look) */
  const spin = () => {
    const v = vid.current
    if (!v || !v.duration) return
    setHint(false)
    setActive(true)
    v.currentTime = 0
    v.play().catch(() => setActive(false))
    v.onended = () => setActive(false)
  }

  return (
    <div>
      <div
        ref={box}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="relative aspect-video cursor-grab touch-pan-y select-none overflow-hidden bg-paper-2 active:cursor-grabbing"
        aria-label={L("הדירה בתלת מימד, גררו הצידה כדי לסובב", "The home in 3D, drag sideways to turn it")}
        role="img"
      >
        <img src={img(`nof-cut-${kind}`)} alt="" draggable={false} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${active ? "opacity-0" : "opacity-100"}`} />
        {src && <video ref={vid} src={src} muted playsInline preload="auto" className={`absolute inset-0 h-full w-full object-cover ${active ? "opacity-100" : "opacity-0"}`} />}
        <span className={`pill pointer-events-none absolute bottom-5 start-5 flex items-center gap-2 transition-opacity duration-500 ${hint && src ? "opacity-100" : "opacity-0"}`}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4" /></svg>
          {L("גררו כדי לסובב", "Drag to turn")}
        </span>
      </div>
      <button type="button" onClick={spin} disabled={!src} className="arrow-link mt-5 disabled:opacity-40">
        {L("סיבוב מלא של 360°", "A full 360° turn")}
      </button>
    </div>
  )
}
