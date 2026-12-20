import { FLOORS, isPenthouseFloor, formatPrice, type Unit } from "@/lib/units"
import { L } from "@/lib/i18n"

type Props = {
  units: Unit[]
  loading: boolean
  error: boolean
  floor: number
  inside: boolean
  busy: boolean
  onFloor: (f: number) => void
  onEnter: () => void
  onLobby?: () => void
  onExit: () => void
  onAsk: (unitId: string) => void
}

/** What is on the floor, as a title: "4 חדרים" or "3 עד 5 חדרים". */
function floorKind(floor: number, on: Unit[]) {
  const rooms = [...new Set(on.map((u) => u.rooms))].sort((a, b) => a - b)
  const label = (r: number) => (Number.isInteger(r) ? String(r) : r.toFixed(1))
  if (isPenthouseFloor(floor)) return rooms.length ? L(`פנטהאוז ${label(rooms[0])} חדרים`, `Penthouse, ${label(rooms[0])} rooms`) : L("פנטהאוז", "Penthouse")
  if (!rooms.length) return ""
  if (rooms.length === 1) return L(`${label(rooms[0])} חדרים`, `${label(rooms[0])} rooms`)
  const last = label(rooms[rooms.length - 1])
  return L(`${label(rooms[0])} עד ${last} חדרים`, `${label(rooms[0])} to ${last} rooms`)
}

/** The sentence under it, like the reel's "A two-bedroom residence, 1,050 sq ft,
 * from …": how many homes, how big, from what price, how many are left. */
function floorLine(on: Unit[]) {
  if (!on.length) return ""
  const areas = on.map((u) => u.area_sqm)
  const lo = Math.min(...areas)
  const hi = Math.max(...areas)
  const open = on.filter((u) => u.status !== "sold")
  const from = open.length ? Math.min(...open.map((u) => u.price)) : 0
  const free = on.filter((u) => u.status === "available").length
  const size = lo === hi ? L(`${lo} מ״ר`, `${lo} m²`) : L(`${lo} עד ${hi} מ״ר`, `${lo} to ${hi} m²`)
  const homes = on.length === 1 ? L("דירה אחת בקומה", "1 apartment on this floor") : L(`${on.length} דירות בקומה`, `${on.length} apartments on this floor`)
  const left = free
    ? free === 1
      ? L("אחת עדיין פנויה", "One is still available")
      : L(`${free} עדיין פנויות`, `${free} are still available`)
    : L("כל הדירות בקומה נמכרו", "All apartments on this floor are sold")
  return `${homes}, ${size}${from ? L(`, החל מ־${formatPrice(from)}`, `, from ${formatPrice(from)}`) : ""}. ${left}.`
}

/** The frosted pane over the sky, copied from the reel Raz chose as the
 * example (michonmotion, "pick a floor on the building"): a light title in
 * cream, one short sentence, the floor as a hairline number in gold with a
 * small label beside it, what is on it and a line about it, a hairline
 * slider with a gold thumb, and a small cream button at the bottom.
 * On a phone it is a sheet along the bottom with the same parts, minus the
 * sentences. */
export function FloorPanel({ units, loading, error, floor, busy, onFloor, onEnter, onLobby }: Props) {
  const on = units.filter((u) => u.floor === floor)
  const pct = `${((floor - 1) / (FLOORS - 1)) * 100}%`

  return (
    <aside
      className="glass-pane absolute inset-x-3 bottom-3 mx-auto max-w-[560px] wide:max-w-none z-20 flex flex-col rounded-[10px] px-5 pt-4 pb-4 text-[#f4ecd2] wide:inset-x-auto wide:top-24 wide:right-[4.5vw] wide:bottom-10 wide:w-[372px] wide:px-8 wide:pt-9 wide:pb-8"
      aria-label={L("בחירת קומה", "Floor picker")}
    >
      <h2 className="headline h3 wide:h2">
        {L("בחרו את ", "Select ")}
        <br className="hidden wide:block" />
        {L("הקומה שלכם", "a floor")}
      </h2>
      <p className="mt-4 hidden max-w-[34ch] text-[15px] text-balance leading-[1.55] font-light text-[#f4ecd2]/80 wide:block">
        {L("סמנו קומה על המגדל או גררו את הסליידר. המצלמה תטוס אל הקומה ותיכנס דרך הזכוכית.", "Tap a floor on the building or drag the slider. The camera flies to the floor and goes in through the glass.")}
      </p>

      <div className="mt-2 flex items-end justify-between gap-4 wide:mt-auto wide:block" aria-live="polite">
        <div className="flex items-baseline gap-3.5">
          <span className="text-[15px] font-light text-[#f4ecd2]/85 wide:text-[17px]">{L(isPenthouseFloor(floor) ? "פנטהאוז" : "קומה", "Level")}</span>
          <span className="num text-[56px] leading-[0.86] font-[100] tracking-[-0.04em] text-[#f2c14e] wide:text-[120px]">{floor}</span>
        </div>
        <p className="text-[17px] font-normal wide:mt-5 wide:text-[22px]">{floorKind(floor, on)}</p>
        <p className="mt-1.5 hidden min-h-[3em] text-[14px] leading-[1.55] font-light text-[#f4ecd2]/75 wide:block">
          {loading
            ? L("טוען את מצב הדירות…", "Loading availability…")
            : error
              ? L("לא הצלחנו לטעון את מצב הדירות כרגע. נסו לרענן בעוד רגע.", "We could not load availability right now. Try refreshing in a moment.")
              : floorLine(on)}
        </p>
      </div>

      <div className="mt-3 wide:mt-7" dir="ltr">
        <input
          type="range"
          min={1}
          max={FLOORS}
          step={1}
          value={floor}
          onChange={(e) => onFloor(Number(e.target.value))}
          className="floor-range"
          style={{ "--p": pct } as React.CSSProperties}
          aria-label={L("קומה", "Level")}
          aria-valuetext={L(`קומה ${floor}`, `Level ${floor}`)}
        />
        <div className="num mt-1 flex justify-between text-[12px] font-light text-[#f4ecd2]/60">
          <span>1</span>
          <span>{FLOORS}</span>
        </div>
      </div>

      <div className="mt-3 me-9 flex items-center gap-5 wide:mt-auto wide:me-0 wide:gap-4 wide:pt-8">
        <button
          onClick={onEnter}
          disabled={busy}
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-[#f1e6bf] px-5 text-[15px] font-medium text-[#2b2a24] shadow-[0_6px_20px_rgba(10,20,35,.18)] transition hover:bg-[#f7eed0] active:scale-[0.98] disabled:opacity-60 wide:flex-none"
        >
          {busy ? L("מכינים את הטיסה…", "Preparing the flight…") : L(`כניסה לקומה ${floor}`, "Enter apartment")}
        </button>
        {onLobby && (
          <button
            onClick={onLobby}
            disabled={busy}
            className="inline-flex min-h-11 flex-none items-center justify-center rounded-full border border-[#f4ecd2]/45 px-5 text-[15px] font-medium text-[#f4ecd2] transition hover:border-[#f4ecd2] active:scale-[0.98] disabled:opacity-60"
          >
            {L("הלובי", "Lobby")}
          </button>
        )}
        <a href="#units" className="hidden min-h-11 items-center whitespace-nowrap text-[14px] font-light text-[#f4ecd2]/85 hover:text-[#f4ecd2] wide:inline-flex">
          {L("כל הדירות ←", "All apartments →")}
        </a>
      </div>
    </aside>
  )
}
