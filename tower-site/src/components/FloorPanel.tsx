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
  available: "bg-free",
  reserved: "bg-gold",
  sold: "bg-line/25",
}

/** The floor strip (top to 1, a dot per unit in its status colour) and the card
 * for the chosen floor, both in Apple's dark glass. On a phone the strip runs
 * sideways above the card. */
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
        className={`glass-dark absolute top-20 bottom-6 left-4 z-20 hidden w-[92px] flex-col overflow-hidden rounded-[22px] transition-opacity duration-500 sm:left-[5vw] md:flex ${
          inside ? "pointer-events-none opacity-0" : ""
        }`}
      >
        <p className="px-3 pt-3 pb-2 text-center text-[11px] font-semibold tracking-wide text-mute">קומה</p>
        <div ref={stripRef} className="flex-1 overflow-y-auto px-1.5 pb-1.5" role="listbox" aria-label="בחירת קומה">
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
                className={`flex min-h-9 w-full items-center justify-between gap-2 rounded-xl px-2.5 text-[13px] transition-colors ${
                  f === floor ? "bg-line/15 text-ink" : "text-mute hover:bg-line/[0.07] hover:text-ink"
                }`}
              >
                <b className="num font-semibold">{f}</b>
                <span className="flex gap-[3px]" aria-label={`${free} פנויות`}>
                  {on.map((u) => (
                    <i key={u.id} className={`block h-1.5 w-1.5 rounded-full ${dot[u.status]}`} />
                  ))}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="absolute inset-x-3 bottom-3 z-20 sm:inset-x-auto sm:right-[5vw] sm:bottom-6 sm:w-[400px]">
        <div className={`glass-dark mb-2 flex gap-1 overflow-x-auto rounded-2xl p-1 md:hidden ${inside ? "hidden" : ""}`}>
          {floors.map((f) => (
            <button
              key={f}
              onClick={() => onFloor(f)}
              className={`num min-h-10 min-w-10 flex-none rounded-xl text-[15px] font-semibold ${f === floor ? "bg-[#0071e3] text-white" : "text-mute"}`}
            >
              {f}
            </button>
          ))}
        </div>

        <section className="glass-dark rounded-[22px] p-5 shadow-[0_20px_60px_rgba(0,0,0,.35)] sm:p-6" aria-live="polite">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-[28px] leading-none font-semibold tracking-[-0.02em]">
              {isPenthouseFloor(floor) ? "פנטהאוז" : "קומה"} <span className="num">{floor}</span>
            </h2>
            <span className="text-[13px] text-mute">
              {loading ? "טוען…" : error ? "" : `${onFloorUnits.filter((u) => u.status === "available").length} מתוך ${onFloorUnits.length} פנויות`}
            </span>
          </div>

          {error ? (
            <p className="mt-3 text-sm text-coral">לא הצלחנו לטעון את מצב הדירות כרגע. נסו לרענן בעוד רגע.</p>
          ) : (
            <ul className="mt-3 hidden divide-y divide-line/10 sm:block">
              {(loading ? [] : onFloorUnits).map((u) => (
                <li key={u.id} className="flex items-center gap-3 py-2.5 text-[15px]">
                  <span className={`h-2 w-2 flex-none rounded-full ${dot[u.status]}`} aria-hidden />
                  <span className="w-10 font-semibold">{u.unit_code === "PH" ? "PH" : u.unit_code}</span>
                  <span className="num text-mute">{roomsLabel(u.rooms)}</span>
                  <span className="num text-mute">{u.area_sqm} מ״ר</span>
                  <span className="num ms-auto">
                    {u.status === "sold" ? <span className="text-mute">{STATUS_LABEL.sold}</span> : formatPrice(u.price)}
                  </span>
                  {u.status === "available" && (
                    <button onClick={() => onAsk(u.id)} className="rounded-md px-1.5 py-1 text-[15px] text-aqua hover:underline" aria-label={`פרטים על דירה ${u.id}`}>
                      פרטים
                    </button>
                  )}
                </li>
              ))}
              {loading && <li className="py-6 text-sm text-mute">טוען את הדירות בקומה…</li>}
            </ul>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            {inside ? (
              <button
                onClick={onExit}
                disabled={busy}
                className="min-h-11 rounded-full bg-line/15 px-6 text-[15px] font-medium transition hover:bg-line/25 disabled:opacity-50"
              >
                חזרה למגדל
              </button>
            ) : (
              <button
                onClick={onEnter}
                disabled={busy}
                className="min-h-11 rounded-full bg-[#0071e3] px-6 text-[15px] font-medium text-white transition hover:bg-[#0077ed] disabled:opacity-50"
              >
                היכנסו לדירה בקומה {floor}
              </button>
            )}
            <a href="#units" className="inline-flex min-h-11 items-center text-[15px] text-aqua hover:underline">
              כל הדירות ›
            </a>
          </div>
          {inside ? (
            <p className="mt-3 text-xs text-mute">גררו כדי להסתכל סביב. ההדמיה להמחשה בלבד.</p>
          ) : (
            <p className="mt-3 hidden gap-4 text-xs text-mute sm:flex" aria-hidden>
              <span className="flex items-center gap-1.5">
                <i className="h-1.5 w-1.5 rounded-full bg-free" /> פנויה
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-1.5 w-1.5 rounded-full bg-gold" /> שמורה
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-1.5 w-1.5 rounded-full bg-line/25" /> נמכרה
              </span>
            </p>
          )}
        </section>
      </div>
    </>
  )
}
