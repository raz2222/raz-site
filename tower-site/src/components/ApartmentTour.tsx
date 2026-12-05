import { useCallback, useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { PanoViewer } from "@/components/PanoViewer"
import { formatPrice, type RoomKey, type Tour, type Unit } from "@/lib/units"

type Props = {
  tour: Tour
  floor: number
  unit?: Unit
  onExit: () => void
  onAsk: (unitId: string) => void
}

/* A schematic plan, not a drawing of the real one: where each room sits, so
 * the visitor knows where they are standing. */
function planRects(tour: Tour) {
  const kids = tour.rooms.some((r) => r.key === "kids")
  const r: Partial<Record<RoomKey, [number, number, number, number]>> = {
    living: [0, 0, 112, 88],
    kitchen: [112, 0, 44, 38],
    bath: [156, 0, 44, 38],
    master: [112, 38, kids ? 44 : 88, 50],
    kids: [156, 38, 44, 50],
    balcony: [0, 92, 200, 16],
    terrace: [0, 112, 200, 24],
  }
  return { rects: r, h: tour.kind === "ph" ? 136 : 108 }
}

function MiniPlan({ tour, at, go }: { tour: Tour; at: number; go: (i: number) => void }) {
  const { rects, h } = planRects(tour)
  return (
    <svg viewBox={`-2 -2 204 ${h + 4}`} className="w-full" role="group" aria-label="תוכנית הדירה">
      {tour.rooms.map((room, i) => {
        const b = rects[room.key]
        if (!b) return null
        const on = i === at
        const open = room.key === "balcony" || room.key === "terrace"
        return (
          <g key={room.key} onClick={() => go(i)} className="cursor-pointer" role="button" aria-label={room.label} aria-pressed={on}>
            <rect
              x={b[0] + 1}
              y={b[1] + 1}
              width={b[2] - 2}
              height={b[3] - 2}
              fill={on ? "rgba(200,168,107,.28)" : "rgba(239,233,223,.04)"}
              stroke={on ? "#c8a86b" : "rgba(239,233,223,.35)"}
              strokeWidth={on ? 1.6 : 1}
              strokeDasharray={open ? "4 3" : undefined}
            />
            <text x={b[0] + b[2] / 2} y={b[1] + b[3] / 2 + 4} textAnchor="middle" fontSize="10" fill={on ? "#efe9df" : "rgba(239,233,223,.6)"} fontFamily="Heebo, sans-serif">
              {room.label}
            </text>
            {on && <circle cx={b[0] + b[2] / 2} cy={b[1] + b[3] / 2 - 10} r="3" fill="#c8a86b" />}
          </g>
        )
      })}
    </svg>
  )
}

/** Inside the apartment: every room of its type, one 360° render each, with
 * the balcony looking out at what that floor really sees. Moving between rooms
 * fades through black, like a cut in a film. */
export function ApartmentTour({ tour, floor, unit, onExit, onAsk }: Props) {
  const [at, setAt] = useState(0)
  const [src, setSrc] = useState(tour.rooms[0].src)
  const cover = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches

  const go = useCallback(
    (i: number) => {
      const n = tour.rooms.length
      const next = ((i % n) + n) % n
      if (next === at || busy.current) return
      busy.current = true
      setAt(next)
      gsap.to(cover.current, {
        opacity: 1,
        duration: reduce ? 0.1 : 0.4,
        ease: "power1.in",
        onComplete: () => setSrc(tour.rooms[next].src),
      })
    },
    [at, tour, reduce]
  )

  const onLoad = useCallback(() => {
    busy.current = false
    gsap.fromTo(stage.current, { scale: reduce ? 1 : 1.06 }, { scale: 1, duration: 1.4, ease: "power2.out" })
    gsap.to(cover.current, { opacity: 0, duration: reduce ? 0.2 : 0.8, ease: "power2.out" })
  }, [reduce])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      // RTL: the left arrow moves forward
      if (e.key === "ArrowLeft") go(at + 1)
      else if (e.key === "ArrowRight") go(at - 1)
      else if (e.key === "Escape") onExit()
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [at, go, onExit])

  const room = tour.rooms[at]
  const caption = [tour.title, `קומה ${floor}`, room.label, room.key === "balcony" ? tour.view : null, "הדמיה"].filter(Boolean).join(" · ")

  return (
    <div className="absolute inset-0 z-30 bg-black" role="region" aria-label={`סיור בדירה · ${caption}`}>
      <div ref={stage} className="absolute inset-0">
        <PanoViewer src={src} onLoad={onLoad} />
      </div>
      <div ref={cover} className="pointer-events-none absolute inset-0 bg-black" />

      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[linear-gradient(to_bottom,rgba(0,0,0,.7),transparent)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-[linear-gradient(to_top,rgba(0,0,0,.8),transparent)]" />

      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-4 px-4 pt-4 sm:px-[5vw] sm:pt-7">
        <div className="glass-dark rounded-sm px-4 py-3 sm:px-5">
          <p className="eyebrow text-brass">סיור בדירה</p>
          <h2 className="mt-1 font-display text-[clamp(22px,3vw,38px)] leading-tight text-ink" aria-live="polite">
            {room.label}
            {room.key === "balcony" && <span className="text-mute"> · {tour.view}</span>}
          </h2>
          <p className="mt-1 hidden text-[13px] text-mute sm:block">{caption}</p>
        </div>
        <button onClick={onExit} className="btn-ghost glass-dark flex-none">
          חזרה למגדל
        </button>
      </div>

      <div className="absolute inset-x-0 bottom-0 px-4 pb-4 sm:px-[5vw] sm:pb-7">
        <div className="flex items-end justify-between gap-6">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <button onClick={() => go(at - 1)} className="tour-arrow" aria-label="לחדר הקודם">
                ›
              </button>
              <div className="flex min-w-0 gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="חדרים">
                {tour.rooms.map((r, i) => (
                  <button
                    key={r.key}
                    role="tab"
                    aria-selected={i === at}
                    onClick={() => go(i)}
                    className={`min-h-10 flex-none rounded-full border px-4 text-[14px] transition ${
                      i === at ? "border-brass bg-brass text-[#14110c]" : "border-line/25 text-ink/85 hover:border-line/60"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <button onClick={() => go(at + 1)} className="tour-arrow" aria-label="לחדר הבא">
                ‹
              </button>
            </div>
            <p className="mt-3 hidden text-xs text-mute sm:block">גררו כדי להסתכל סביב · החצים במקלדת עוברים חדר · Esc חוזר למגדל</p>
          </div>

          <div className="glass-dark hidden w-[240px] flex-none rounded-sm p-4 lg:block">
            <MiniPlan tour={tour} at={at} go={go} />
            {unit && (
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-line/15 pt-3 text-[13px]">
                <span className="text-mute">
                  <span className="num">{unit.area_sqm}</span> מ״ר · מרפסת <span className="num">{unit.balcony_sqm}</span>
                </span>
                {unit.status !== "sold" && (
                  <button onClick={() => onAsk(unit.id)} className="text-brass hover:underline">
                    {unit.status === "available" ? formatPrice(unit.price) : "לפרטים"}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
