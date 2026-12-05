import { useEffect, useRef } from "react"
import { FLOORS, isPenthouseFloor, STATUS_LABEL, formatPrice, roomsLabel, type Unit } from "@/lib/units"

type Props = {
  units: Unit[]
  loading: boolean
  error: boolean
  floor: number
  inside: boolean
  busy: boolean
  onFloor: (f: number) => void
  onEnter: () => void
  onExit: () => void
  onAsk: (unitId: string) => void
}

const dot: Record<Unit["status"], string> = {
  available: "bg-aqua",
  reserved: "bg-gold",
  sold: "bg-white/25",
}

/** The floor strip (top to 1, with a fill showing what is still for sale) and the
 * card for the chosen floor. On a phone the strip runs sideways above the card. */
export function FloorPanel({ units, loading, error, floor, inside, busy, onFloor, onEnter, onExit, onAsk }: Props) {
  const onFloorUnits = units.filter((u) => u.floor === floor)
  const stripRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    stripRef.current?.querySelector<HTMLElement>(`[data-floor="${floor}"]`)?.scrollIntoView({ block: "nearest", inline: "center" })
  }, [floor])

  const floors = Array.from({ length: FLOORS }, (_, i) => FLOORS - i)

  return (
    <>
      <div
        className={`absolute top-28 bottom-6 left-4 z-20 hidden w-[92px] flex-col rounded-2xl border border-white/10 bg-night/70 backdrop-blur-md transition-opacity duration-500 sm:left-[5vw] md:flex ${
          inside ? "pointer-events-none opacity-0" : ""
        }`}
      >
        <p className="border-b border-white/10 px-3 py-2 text-center text-xs text-mute">קומה</p>
        <div ref={stripRef} className="flex-1 overflow-y-auto p-1.5" role="listbox" aria-label="בחירת קומה">
          {floors.map((f) => {
            const on = units.filter((u) => u.floor === f)
            const free = on.filter((u) => u.status === "available").length
            return (
              <button
                key={f}
                data-floor={f}
                role="option"
                aria-selected={f === floor}
                onClick={() => onFloor(f)}
                className={`flex min-h-9 w-full items-center justify-between gap-2 rounded-lg px-2.5 text-sm transition-colors ${
                  f === floor ? "bg-aqua/20 text-ink" : "text-mute hover:bg-white/5 hover:text-ink"
                }`}
              >
                <b className="num font-bold">{f}</b>
                <span className="flex gap-[3px]" aria-label={`${free} פנויות`}>
                  {on.map((u) => (
                    <i key={u.id} className={`block h-2 w-1.5 rounded-[1px] ${dot[u.status]}`} />
                  ))}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="absolute inset-x-3 bottom-3 z-20 sm:inset-x-auto sm:right-[5vw] sm:bottom-6 sm:w-[400px]">
        <div
          className={`mb-2 flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-night/70 p-1 backdrop-blur-md md:hidden ${inside ? "hidden" : ""}`}
        >
          {floors.map((f) => (
            <button
              key={f}
              onClick={() => onFloor(f)}
              className={`num min-h-10 min-w-10 flex-none rounded-lg text-sm font-bold ${f === floor ? "bg-aqua text-night" : "text-mute"}`}
            >
              {f}
            </button>
          ))}
        </div>

        <section className="rounded-2xl border border-white/10 bg-night/80 p-4 shadow-2xl backdrop-blur-md sm:p-5" aria-live="polite">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-[28px] leading-none font-bold">
              {isPenthouseFloor(floor) ? "פנטהאוז" : "קומה"} <span className="num">{floor}</span>
            </h2>
            <span className="text-sm text-mute">
              {loading ? "טוען…" : error ? "" : `${onFloorUnits.filter((u) => u.status === "available").length} מתוך ${onFloorUnits.length} פנויות`}
            </span>
          </div>

          {error ? (
            <p className="mt-3 text-sm text-coral">לא הצלחנו לטעון את מצב הדירות כרגע. נסו לרענן בעוד רגע.</p>
          ) : (
            <ul className="mt-3 hidden divide-y divide-white/10 sm:block">
              {(loading ? [] : onFloorUnits).map((u) => (
                <li key={u.id} className="flex items-center gap-3 py-2 text-[15px]">
                  <span className={`h-2.5 w-2.5 flex-none rounded-full ${dot[u.status]}`} aria-hidden />
                  <span className="w-12 font-bold">{u.unit_code === "PH" ? "PH" : u.unit_code}</span>
                  <span className="num text-mute">{roomsLabel(u.rooms)}</span>
                  <span className="num text-mute">{u.area_sqm} מ״ר</span>
                  <span className="num ms-auto font-medium">
                    {u.status === "sold" ? <span className="text-mute">{STATUS_LABEL.sold}</span> : formatPrice(u.price)}
                  </span>
                  {u.status === "available" && (
                    <button onClick={() => onAsk(u.id)} className="rounded-md px-1.5 py-1 text-sm text-aqua hover:bg-aqua/10" aria-label={`פרטים על דירה ${u.id}`}>
                      פרטים
                    </button>
                  )}
                </li>
              ))}
              {loading && <li className="py-6 text-sm text-mute">טוען את הדירות בקומה…</li>}
            </ul>
          )}

          <div className="mt-3 flex flex-wrap gap-2 sm:mt-4">
            {inside ? (
              <button
                onClick={onExit}
                disabled={busy}
                className="min-h-11 rounded-xl border border-white/20 px-5 font-bold transition hover:bg-white/5 disabled:opacity-50"
              >
                חזרה למגדל
              </button>
            ) : (
              <button
                onClick={onEnter}
                disabled={busy}
                className="min-h-11 rounded-xl bg-aqua px-5 font-bold text-night transition hover:brightness-105 disabled:opacity-50"
              >
                היכנסו לדירה בקומה {floor}
              </button>
            )}
            <a href="#units" className="inline-flex min-h-11 items-center rounded-xl px-3 text-[15px] text-mute hover:text-ink">
              כל הדירות
            </a>
          </div>
          {inside && <p className="mt-3 text-xs text-mute">גררו כדי להסתכל סביב. ההדמיה להמחשה בלבד.</p>}
        </section>
      </div>
    </>
  )
}
