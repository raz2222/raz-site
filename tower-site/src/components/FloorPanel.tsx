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
  sold: "bg-white/35",
}

/** What the floor is, in one line: "3 עד 5 חדרים" or "פנטהאוז 6 חדרים". */
function floorKind(floor: number, on: Unit[]) {
  if (isPenthouseFloor(floor)) return on[0] ? `פנטהאוז · ${roomsLabel(on[0].rooms)}` : "פנטהאוז"
  const rooms = [...new Set(on.map((u) => u.rooms))].sort((a, b) => a - b)
  if (!rooms.length) return ""
  return rooms.length === 1 ? `דירות ${roomsLabel(rooms[0])}` : `דירות ${rooms[0]} עד ${roomsLabel(rooms[rooms.length - 1])}`
}

/** The glass pane over the sky, after the reference Raz picked: "choose your
 * floor", the floor as a big number, what is on it, a slider, and the way in.
 * On a phone it is a sheet along the bottom with the same parts, minus the
 * paragraph and the list. */
export function FloorPanel({ units, loading, error, floor, busy, onFloor, onEnter, onAsk }: Props) {
  const on = units.filter((u) => u.floor === floor)
  const free = on.filter((u) => u.status === "available").length
  const pct = `${((floor - 1) / (FLOORS - 1)) * 100}%`

  return (
    <aside
      className="glass-light absolute inset-x-3 bottom-3 z-20 max-h-[calc(100svh-6rem)] overflow-y-auto rounded-[22px] p-5 text-white sm:inset-x-auto sm:top-28 sm:right-[4vw] sm:bottom-auto sm:w-[380px] sm:p-7"
      aria-label="בחירת קומה"
    >
      <p className="hidden text-[14px] font-medium text-white/85 sm:flex sm:items-center sm:gap-2">
        <i className="h-2 w-2 rounded-full bg-[#9be6b2]" /> בשיווק · קו ראשון למרינה
      </p>
      <h1 className="headline text-[28px] sm:mt-3 sm:text-[44px]">
        בחרו <b>את הקומה שלכם</b>
      </h1>
      <p className="mt-3 hidden text-[16px] leading-[1.45] font-light text-white/85 sm:block">
        הזיזו את הסליידר או לחצו על קומה במגדל. המצלמה תחצה איתכם את המרינה ותיכנס פנימה, עד הסלון.
      </p>

      <div className="mt-4 flex items-end justify-between gap-4 sm:mt-6" aria-live="polite">
        <div>
          <p className="text-[14px] font-medium text-white/80">{isPenthouseFloor(floor) ? "פנטהאוז" : "קומה"}</p>
          <p className="num text-[64px] leading-[0.9] font-light tracking-[-3px] sm:text-[88px]">{floor}</p>
        </div>
        <div className="pb-1 text-left">
          <p className="text-[16px] font-semibold">{floorKind(floor, on)}</p>
          <p className="mt-0.5 text-[14px] text-white/80">
            {loading ? "טוען…" : error ? "" : free ? `${free} מתוך ${on.length} פנויות` : "אין דירות פנויות"}
          </p>
        </div>
      </div>

      {error ? (
        <p className="mt-3 text-sm text-[#ffd2c8]">לא הצלחנו לטעון את מצב הדירות כרגע. נסו לרענן בעוד רגע.</p>
      ) : (
        <ul className="mt-4 hidden divide-y divide-white/15 border-y border-white/15 [@media(min-height:860px)]:sm:block">
          {on.map((u) => (
            <li key={u.id} className="flex items-center gap-3 py-2 text-[15px]">
              <span className={`h-2 w-2 flex-none rounded-full ${dot[u.status]}`} aria-hidden />
              <span className="w-9 font-medium">{u.unit_code}</span>
              <span className="num text-white/80">{roomsLabel(u.rooms)}</span>
              <span className="num text-white/80">{u.area_sqm} מ״ר</span>
              <span className="num ms-auto">{u.status === "sold" ? <span className="text-white/70">{STATUS_LABEL.sold}</span> : formatPrice(u.price)}</span>
              {u.status === "available" && (
                <button onClick={() => onAsk(u.id)} className="rounded px-1 text-[14px] underline-offset-2 hover:underline" aria-label={`פרטים על דירה ${u.id}`}>
                  פרטים
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 sm:mt-6" dir="ltr">
        <input
          type="range"
          min={1}
          max={FLOORS}
          step={1}
          value={floor}
          onChange={(e) => onFloor(Number(e.target.value))}
          className="floor-range"
          style={{ "--p": pct } as React.CSSProperties}
          aria-label="קומה"
          aria-valuetext={`קומה ${floor}`}
        />
        <div className="num mt-1 flex justify-between text-[13px] text-white/75">
          <span>1</span>
          <span>{FLOORS}</span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-5">
        <button
          onClick={onEnter}
          disabled={busy}
          className="inline-flex min-h-12 flex-1 items-center justify-center rounded-[10px] bg-white px-5 text-[16px] font-semibold text-[#1d2a36] transition hover:bg-white/90 disabled:opacity-60 sm:flex-none"
        >
          כניסה לדירה בקומה {floor}
        </button>
        <a href="#units" className="hidden min-h-11 items-center text-[15px] font-medium text-white/90 hover:underline sm:inline-flex">
          כל הדירות ←
        </a>
      </div>
    </aside>
  )
}
