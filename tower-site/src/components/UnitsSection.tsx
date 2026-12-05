import { useMemo, useState } from "react"
import { Reveal } from "@/components/Reveal"
import { STATUS_LABEL, formatPrice, roomsLabel, type Unit } from "@/lib/units"

type Props = {
  rooms: RoomKey
  onRooms: (k: RoomKey) => void
  units: Unit[]
  loading: boolean
  error: boolean
  onShowFloor: (f: number) => void
  onAsk: (unitId: string) => void
}

const ROOM_FILTERS = [
  { key: "all", label: "הכול" },
  { key: "3", label: "3 חדרים" },
  { key: "4", label: "4 חדרים" },
  { key: "5", label: "5 חדרים" },
  { key: "ph", label: "פנטהאוז" },
] as const
export type RoomKey = (typeof ROOM_FILTERS)[number]["key"]

const dot: Record<Unit["status"], string> = {
  available: "bg-free",
  reserved: "bg-gold",
  sold: "bg-line/30",
}

const COLS = "lg:grid-cols-[1.1fr_0.5fr_0.7fr_0.8fr_0.7fr_1.2fr_1.3fr_0.7fr_auto]"

export function UnitsSection({ rooms, onRooms: setRooms, units, loading, error, onShowFloor, onAsk }: Props) {
  const [onlyFree, setOnlyFree] = useState(true)
  const [limit, setLimit] = useState(12)

  const shown = useMemo(
    () =>
      units
        .filter((u) => (rooms === "all" ? true : rooms === "ph" ? u.unit_code === "PH" : u.unit_code !== "PH" && String(u.rooms) === rooms))
        .filter((u) => (onlyFree ? u.status === "available" : true))
        .sort((a, b) => b.floor - a.floor || a.unit_code.localeCompare(b.unit_code)),
    [units, rooms, onlyFree]
  )

  const free = units.filter((u) => u.status === "available")
  const minPrice = free.length ? Math.min(...free.filter((u) => u.unit_code !== "PH").map((u) => u.price)) : 0

  return (
    <section id="units" className="px-5 py-28 sm:px-[5vw] md:py-40">
      <div className="mx-auto max-w-[1320px]">
        <Reveal>
          <p className="eyebrow flex items-center gap-3 text-brass">
            <span className="block h-px w-8 bg-brass" />
            מה פנוי
          </p>
          <h2 className="mt-5 font-display text-[clamp(38px,5.4vw,76px)] leading-[1.04]">
            {loading || error ? "הדירות במגדל." : `${free.length} דירות עדיין פנויות.`}
          </h2>
          <p className="mt-6 max-w-[52ch] text-mute">
            המצב מתעדכן ממשרד המכירות. דירה שמורה ממתינה לחתימה, וייתכן שתתפנה.
            {minPrice > 0 && (
              <>
                {" "}
                החל מ־<span className="num text-ink">{formatPrice(minPrice)}</span>.
              </>
            )}
          </p>
        </Reveal>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-b border-line/15">
          <div className="flex max-w-full overflow-x-auto" role="group" aria-label="סינון לפי חדרים">
            {ROOM_FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => {
                  setRooms(f.key)
                  setLimit(12)
                }}
                aria-pressed={rooms === f.key}
                className={`-mb-px min-h-12 flex-none border-b-2 px-4 text-[15px] transition-colors ${
                  rooms === f.key ? "border-brass text-ink" : "border-transparent text-mute hover:text-ink"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <label className="mb-2 inline-flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
            <input type="checkbox" id="only-free" checked={onlyFree} onChange={(e) => setOnlyFree(e.target.checked)} className="peer sr-only" />
            <span
              aria-hidden
              className="relative h-6 w-11 flex-none rounded-full border border-line/30 transition-colors peer-checked:border-brass peer-checked:bg-brass/25 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brass after:absolute after:top-[3px] after:right-[3px] after:h-4 after:w-4 after:rounded-full after:bg-ink after:transition-transform after:content-[''] peer-checked:after:-translate-x-5 peer-checked:after:bg-brass"
            />
            רק דירות פנויות
          </label>
        </div>

        {error ? (
          <p className="mt-10 text-coral">לא הצלחנו לטעון את רשימת הדירות. רעננו את העמוד בעוד רגע.</p>
        ) : (
          <div>
            <div className={`eyebrow hidden gap-4 border-b border-line/15 py-4 text-mute lg:grid ${COLS}`}>
              <span>דירה</span>
              <span>קומה</span>
              <span>חדרים</span>
              <span>שטח</span>
              <span>מרפסת</span>
              <span>כיוון</span>
              <span className="text-left">מחיר</span>
              <span>סטטוס</span>
              <span className="w-[150px]" />
            </div>
            <ul>
              {loading && Array.from({ length: 6 }, (_, i) => <li key={i} className="my-3 h-12 animate-pulse bg-night-2" />)}
              {!loading && shown.length === 0 && <li className="py-12 text-mute">אין דירות שמתאימות לסינון הזה. נסו לכבות את "רק דירות פנויות".</li>}
              {shown.slice(0, limit).map((u) => (
                <li key={u.id} className={`grid grid-cols-2 items-center gap-x-4 gap-y-1 border-b border-line/10 py-5 transition-colors hover:bg-night-2 lg:py-4 ${COLS}`}>
                  <span className="font-display text-[21px]">{u.unit_code === "PH" ? `פנטהאוז ${u.floor}` : u.id}</span>
                  <span className="num text-left lg:hidden">{u.status === "sold" ? "" : formatPrice(u.price)}</span>
                  <span className="num text-mute lg:text-ink">
                    <span className="lg:hidden">קומה </span>
                    {u.floor}
                  </span>
                  <span className="num">{roomsLabel(u.rooms)}</span>
                  <span className="num text-mute lg:text-ink">{u.area_sqm} מ״ר</span>
                  <span className="num text-mute lg:text-ink">
                    <span className="lg:hidden">מרפסת </span>
                    {u.balcony_sqm} מ״ר
                  </span>
                  <span className="col-span-2 text-[14px] text-mute lg:col-span-1">{u.direction}</span>
                  <span className="num hidden text-left lg:block">{u.status === "sold" ? "·" : formatPrice(u.price)}</span>
                  <span className="flex items-center gap-2 text-[14px]">
                    <i className={`h-1.5 w-1.5 rounded-full ${dot[u.status]}`} aria-hidden />
                    {STATUS_LABEL[u.status]}
                  </span>
                  <span className="col-span-2 mt-2 flex items-center gap-5 lg:col-span-1 lg:mt-0 lg:w-[150px]">
                    {u.status !== "sold" && (
                      <button onClick={() => onAsk(u.id)} className="min-h-9 border border-brass/60 px-4 text-[14px] text-brass transition hover:bg-brass hover:text-[#14110c]">
                        לפרטים
                      </button>
                    )}
                    <button onClick={() => onShowFloor(u.floor)} className="min-h-9 text-[14px] text-mute hover:text-ink">
                      במגדל ›
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {shown.length > limit && (
          <div className="mt-10 text-center">
            <button onClick={() => setLimit((l) => l + 24)} className="btn-ghost">
              עוד {Math.min(24, shown.length - limit)} דירות
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
