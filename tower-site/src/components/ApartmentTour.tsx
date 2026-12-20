import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { PhotoTour, type Spot } from "@/components/PhotoTour"
import { PanoTour, panoUrl } from "@/components/PanoTour"

/* The 360° rooms are on trial: only with ?360 in the address, until a whole
 * flat has them and the flight in ends on the room's first view. */
const USE_360 = typeof location === "undefined" || !new URLSearchParams(location.search).has("classic")
import { formatPrice, movesFor, type RoomKey, type Tour, type Unit } from "@/lib/units"
import { getLang, L } from "@/lib/i18n"

type Props = {
  /** false while the camera is still flying in, and again on the way out */
  shown: boolean
  tour: Tour
  floor: number
  unit?: Unit
  /** the flight clip brought the visitor in, so the room opens on its last frame */
  flown: boolean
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
    <svg viewBox={`-2 -2 204 ${h + 4}`} className="w-full" role="group" aria-label={L("תוכנית הדירה", "Apartment plan")}>
      {tour.rooms.map((room, i) => {
        const b = rects[room.key]
        if (!b) return null
        const on = i === at
        const open = room.key === "balcony" || room.key === "terrace"
        return (
          <g
            key={room.key}
            onClick={() => go(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                go(i)
              }
            }}
            tabIndex={0}
            className="cursor-pointer"
            role="button"
            aria-label={room.label}
            aria-pressed={on}
          >
            <rect
              x={b[0] + 1}
              y={b[1] + 1}
              width={b[2] - 2}
              height={b[3] - 2}
              fill={on ? "rgba(255,255,255,.22)" : "rgba(255,255,255,.04)"}
              stroke={on ? "#ffffff" : "rgba(255,255,255,.35)"}
              strokeWidth={on ? 1.6 : 1}
              strokeDasharray={open ? "4 3" : undefined}
            />
            <text
              x={b[0] + b[2] / 2}
              y={b[1] + b[3] / 2 + 4}
              textAnchor="middle"
              fontSize="10"
              fill={on ? "#ffffff" : "rgba(255,255,255,.6)"}
              fontFamily="Noto Sans Hebrew Variable, sans-serif"
            >
              {room.short}
            </text>
            {on && <circle cx={b[0] + b[2] / 2} cy={b[1] + b[3] / 2 - 10} r="3" fill="#ffffff" />}
          </g>
        )
      })}
    </svg>
  )
}

/** Inside the apartment: every room of its type, one 4K still each, with the
 * balcony looking out at what that floor really sees. The doorways in each
 * still are hotspots; a click zooms toward the door and the next room
 * dissolves in. Nothing here ever goes to black. */
export function ApartmentTour({ shown, tour, floor, unit, flown, onExit, onAsk }: Props) {
  const [at, setAt] = useState(0)
  /* once the first room is up, fetch the others, so walking through a door never waits on the network */
  const [warm, setWarm] = useState(false)
  useEffect(() => {
    if (!warm || !USE_360) return
    const srcs = [...new Set(tour.rooms.map((r) => r.pano?.src).filter((x): x is string => !!x))]
    const keep = srcs.map((src) => {
      const img = new Image()
      img.src = panoUrl(src)
      return img
    })
    return () => keep.forEach((img) => (img.src = ""))
  }, [warm, tour])
  const [ready, setReady] = useState(false)
  const visible = shown && ready
  // the panel behind goes inert on entry, so the keyboard would be left nowhere; it lands on the tour
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (visible) root.current?.focus({ preventScroll: true })
  }, [visible])

  const go = useCallback(
    (i: number) => {
      const n = tour.rooms.length
      setAt(((i % n) + n) % n)
    },
    [tour]
  )
  const onSpot = useCallback((key: string) => go(tour.rooms.findIndex((r) => r.key === key)), [go, tour])

  const room = tour.rooms[at]
  const spots: Spot[] = useMemo(
    () =>
      room.hotspots.map((h) => ({
        id: h.to,
        x: h.x,
        y: h.y,
        label: tour.rooms.find((r) => r.key === h.to)?.label ?? "",
      })),
    [room, tour]
  )

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!visible) return
      // in Hebrew the left arrow moves forward, in English the right one
      const fwd = getLang() === "he" ? "ArrowLeft" : "ArrowRight"
      if (e.key === fwd) go(at + 1)
      else if (e.key === "ArrowLeft" || e.key === "ArrowRight") go(at - 1)
      else if (e.key === "Escape") onExit()
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [at, go, onExit, visible])

  const en = getLang() === "en"
  const render = L("הדמיה", "Rendering")
  const lobby = tour.kind === "lobby"
  const caption = [tour.title, lobby ? null : L(`קומה ${floor}`, `Level ${floor}`), lobby ? null : room.label, room.key === "balcony" ? tour.view : null, render].filter(Boolean).join(" · ")

  return (
    <div
      ref={root}
      tabIndex={-1}
      className={`on-dark absolute inset-0 z-30 outline-none transition-opacity duration-[1100ms] ease-out ${visible ? "opacity-100" : "pointer-events-none opacity-0"}`}
      role="region"
      aria-label={`${L("סיור בדירה", "Apartment tour")} · ${caption}`}
      aria-hidden={!visible}
      inert={!visible}
    >
      {USE_360 && room.pano ? (
        <PanoTour
          src={room.pano.src}
          yaw={room.pano.yaw}
          flown={at === 0 && flown}
          live={visible}
          rest={lobby ? 88 : 72}
          moves={warm && !lobby ? movesFor(tour.kind) : undefined}
          spots={room.pano.spots
            .filter((s) => tour.rooms.some((r) => r.key === s.to))
            .map((s) => ({ id: s.to, yaw: s.yaw, pitch: s.pitch, label: tour.rooms.find((r) => r.key === s.to)?.label ?? "", turn: tour.rooms.find((r) => r.key === s.to)?.pano?.src === room.pano!.src }))}
          alt={`${tour.title} · ${room.label} · ${render}`}
          onSpot={onSpot}
          onLoad={() => {
            setReady(true)
            setWarm(true)
          }}
        />
      ) : (
        <PhotoTour
          src={room.src}
          spots={spots}
          alt={`${tour.title} · ${room.label} · ${render}`}
          intro={!visible}
          onSpot={onSpot}
          onLoad={() => setReady(true)}
        />
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[linear-gradient(to_bottom,rgba(0,0,0,.7),transparent)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-[linear-gradient(to_top,rgba(0,0,0,.8),transparent)]" />

      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-4 px-4 pt-4 sm:px-[5vw] sm:pt-7">
        {/* the room's name and one line about it; in English plain white type on a soft gradient, no pane */}
        <div className={en ? "rounded-[6px] bg-linear-to-r from-black/50 to-transparent px-4 py-3 text-left text-white sm:px-5" : "glass-dark rounded-2xl px-4 py-3 sm:px-5"}>
          <p className={`text-[14px] ${en ? "text-white/80" : "text-mute"}`}>
            {lobby ? tour.title : `${L("סיור בדירה", "Apartment tour")} · ${tour.title}`}
          </p>
          <h2 className={`headline h3 mt-1 ${en ? "text-white" : "text-ink"}`} aria-live="polite">
            <b>{room.label}</b>
            {!en && room.key === "balcony" && <span className="text-mute"> · {tour.view}</span>}
          </h2>
          <p className={`mt-1 text-[15px] ${en ? "text-white" : "text-ink/85"}`}>{room.desc}</p>
          <p className={`mt-1 hidden text-[13px] sm:block ${en ? "text-white/70" : "text-mute"}`}>{caption}</p>
        </div>
        {!en && (
          <button onClick={onExit} className="btn-ghost glass-dark flex-none !rounded-full">
            חזרה למגדל
          </button>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 px-4 pb-4 sm:px-[5vw] sm:pb-7">
        <div className="flex items-end justify-between gap-6">
          <div className="min-w-0 flex-1">
            {en && (
              <button onClick={onExit} className="mb-2 inline-flex min-h-11 items-center gap-2 text-left text-[16px] font-medium text-white hover:underline">
                <span aria-hidden>←</span> Back to the building
              </button>
            )}
            <div className={`items-center gap-2 ${lobby ? "hidden" : "flex"}`}>
              <button onClick={() => go(at - 1)} className="tour-arrow" aria-label={L("לחדר הקודם", "Previous room")}>
                {L("›", "‹")}
              </button>
              <div className="flex min-w-0 gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label={L("חדרים", "Rooms")}>
                {tour.rooms.map((r, i) => (
                  <button
                    key={r.key}
                    role="tab"
                    aria-selected={i === at}
                    onClick={() => go(i)}
                    className={`min-h-10 flex-none rounded-full border px-4 text-[15px] font-medium transition ${
                      i === at ? "border-brass bg-brass text-on-brass" : "border-line/25 text-ink/85 hover:border-line/60"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <button onClick={() => go(at + 1)} className="tour-arrow" aria-label={L("לחדר הבא", "Next room")}>
                {L("‹", "›")}
              </button>
            </div>
            <p className="mt-3 hidden text-[13px] text-mute sm:block">{L("לחצו על נקודה כדי לעבור חדר · Esc חוזר למגדל", "Click a point to change rooms · Esc returns to the building")}</p>
          </div>

          <div className={`glass-dark hidden w-[240px] flex-none rounded-sm p-4 ${lobby ? "" : "lg:block"}`}>
            {!lobby && <MiniPlan tour={tour} at={at} go={go} />}
            {unit && (
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-line/15 pt-3 text-[13px]">
                <span className="text-mute">
                  <span className="num">{unit.area_sqm}</span> {L("מ״ר · מרפסת", "m² · balcony")} <span className="num">{unit.balcony_sqm}</span>
                </span>
                {unit.status !== "sold" && (
                  <button onClick={() => onAsk(unit.id)} className="text-brass hover:underline">
                    {unit.status === "available" ? formatPrice(unit.price) : L("לפרטים", "Details")}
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
