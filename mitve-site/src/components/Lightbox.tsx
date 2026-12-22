import { useEffect, useRef, useSyncExternalStore } from "react"
import { L } from "@/lib/i18n"
import { img } from "@/lib/data"

/** One full-screen viewer for the whole site. Any picture opens it with the set
 * it belongs to; arrows, a swipe, the keyboard and Escape move through it. */
type Shot = { name: string; alt: string }
let state: { list: Shot[]; i: number } | null = null
const subs = new Set<() => void>()
const set = (s: typeof state) => {
  state = s
  subs.forEach((f) => f())
}
export const openLightbox = (list: Shot[], i = 0) => set({ list, i })
const useBox = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => state, () => null)

export function LightboxHost() {
  const s = useBox()
  const close = useRef<HTMLButtonElement>(null)
  const startX = useRef<number | null>(null)
  const rtl = document.documentElement.dir === "rtl"
  const go = (d: number) => s && set({ ...s, i: (s.i + d + s.list.length) % s.list.length })

  useEffect(() => {
    if (!s) return
    const back = document.activeElement as HTMLElement | null
    document.body.style.overflow = "hidden"
    close.current?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") set(null)
      if (e.key === "ArrowLeft") go(rtl ? 1 : -1)
      if (e.key === "ArrowRight") go(rtl ? -1 : 1)
    }
    addEventListener("keydown", key)
    return () => {
      removeEventListener("keydown", key)
      document.body.style.overflow = ""
      back?.focus?.()
    }
  }, [!!s, s?.i])

  if (!s) return null
  const shot = s.list[s.i]
  const many = s.list.length > 1
  const arrow = (d: number, label: string, path: string) => (
    <button type="button" onClick={(e) => (e.stopPropagation(), go(d))} aria-label={label} className="grid h-12 w-12 place-items-center rounded-full bg-white/10 text-paper backdrop-blur transition-colors hover:bg-white/25">
      <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" className="rtl:-scale-x-100" aria-hidden><path d={path} /></svg>
    </button>
  )
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={shot.alt || L("תמונה", "Image")}
      className="fixed inset-0 z-[90] flex flex-col bg-night/95 animate-[fadein_.35s_var(--ease-out-soft)]"
      onClick={() => set(null)}
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null || !many) return
        const dx = e.clientX - startX.current
        startX.current = null
        if (Math.abs(dx) > 50) go((dx > 0 ? -1 : 1) * (rtl ? -1 : 1))
      }}
    >
      <div className="flex items-center justify-between p-4 text-[14px] text-paper/70">
        <span className="num">{many ? `${s.i + 1} / ${s.list.length}` : ""}</span>
        <button ref={close} type="button" onClick={() => set(null)} aria-label={L("סגירה", "Close")} className="grid h-12 w-12 place-items-center rounded-full bg-white/10 text-paper hover:bg-white/25">
          <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="m5 5 10 10M15 5 5 15" /></svg>
        </button>
      </div>
      <div className="relative min-h-0 flex-1 px-4">
        <img key={shot.name} src={img(shot.name)} alt={shot.alt} draggable={false} onClick={(e) => e.stopPropagation()} className="mx-auto h-full w-full select-none object-contain animate-[fadein_.45s_var(--ease-out-soft)]" />
      </div>
      <div className="flex min-h-20 items-center justify-center gap-4 p-4">
        {many && (
          <>
            {arrow(-1, L("הקודמת", "Previous"), "M16 10H4m5-5-5 5 5 5")}
            <p className="max-w-[40ch] text-center text-[14px] text-paper/80" onClick={(e) => e.stopPropagation()}>{shot.alt}</p>
            {arrow(1, L("הבאה", "Next"), "M4 10h12m-5-5 5 5-5 5")}
          </>
        )}
        {!many && <p className="text-[14px] text-paper/80">{shot.alt}</p>}
      </div>
    </div>
  )
}
