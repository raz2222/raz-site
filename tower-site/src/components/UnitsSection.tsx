import { useMemo, useState } from "react"
import { STATUS_LABEL, formatPrice, roomsLabel, type Unit } from "@/lib/units"

type Props = {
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
type RoomKey = (typeof ROOM_FILTERS)[number]["key"]

const pill: Record<Unit["status"], string> = {
  available: "border-aqua/50 text-aqua",
  reserved: "border-gold/50 text-gold",
  sold: "border-white/15 text-mute",
}

export function UnitsSection({ units, loading, error, onShowFloor, onAsk }: Props) {
  const [rooms, setRooms] = useState<RoomKey>("all")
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
    <section id="units" className="border-t border-white/10 bg-night-2 px-4 py-20 sm:px-[5vw] md:py-28">
      <div className="mx-auto max-w-[1240px]">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div>
            <h2 className="font-display text-[clamp(32px,4vw,52px)] leading-[1.05] font-bold">
              {loading || error ? "הדירות במגדל" : `${free.length} דירות עדיין פנויות`}
            </h2>
            <p className="mt-3 max-w-[52ch] text-mute">
              המצב מתעדכן ממשרד המכירות. דירה שמורה ממתינה לחתימה, וייתכן שתתפנה.
              {minPrice > 0 && (
                <>
                  {" "}
                  המחירים מתחילים ב־<span className="num text-ink">{formatPrice(minPrice)}</span>.
                </>
              )}
            </p>
          </div>
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
            <input type="checkbox" id="only-free" checked={onlyFree} onChange={(e) => setOnlyFree(e.target.checked)} className="h-5 w-5 accent-[#5fe1d6]" />
            רק דירות פנויות
          </label>
        </div>

        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="סינון לפי חדרים">
          {ROOM_FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => {
                setRooms(f.key)
                setLimit(12)
              }}
              aria-pressed={rooms === f.key}
              className={`min-h-11 rounded-full border px-4 text-[15px] transition ${
                rooms === f.key ? "border-sand bg-sand font-bold text-night" : "border-white/15 text-mute hover:border-white/40 hover:text-ink"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {error ? (
          <p className="mt-10 text-coral">לא הצלחנו לטעון את רשימת הדירות. רעננו את העמוד בעוד רגע.</p>
        ) : (
          <div className="mt-8">
            <div className="hidden grid-cols-[1.2fr_0.6fr_0.8fr_0.8fr_0.8fr_1.4fr_1fr_0.8fr_auto] gap-4 border-b border-white/15 px-4 pb-3 text-[13px] text-mute lg:grid">
              <span>דירה</span>
              <span>קומה</span>
              <span>חדרים</span>
              <span>שטח</span>
              <span>מרפסת</span>
              <span>כיוון</span>
              <span className="text-left">מחיר</span>
              <span>סטטוס</span>
              <span className="w-[164px]" />
            </div>
            <ul>
              {loading &&
                Array.from({ length: 6 }, (_, i) => <li key={i} className="my-2 h-14 animate-pulse rounded-xl bg-white/5" />)}
              {!loading && shown.length === 0 && (
                <li className="py-12 text-mute">אין דירות שמתאימות לסינון הזה. נסו להוריד את הסימון של "רק דירות פנויות".</li>
              )}
              {shown.slice(0, limit).map((u) => (
                <li
                  key={u.id}
                  className="grid grid-cols-2 items-center gap-x-4 gap-y-1 border-b border-white/10 px-4 py-4 transition-colors hover:bg-white/[0.03] lg:grid-cols-[1.2fr_0.6fr_0.8fr_0.8fr_0.8fr_1.4fr_1fr_0.8fr_auto] lg:py-3"
                >
                  <span className="text-[17px] font-bold">{u.unit_code === "PH" ? `פנטהאוז ${u.floor}` : u.id}</span>
                  <span className="num text-left text-[17px] font-medium lg:hidden">{u.status === "sold" ? "" : formatPrice(u.price)}</span>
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
                  <span className="col-span-2 text-sm text-mute lg:col-span-1 lg:text-[15px]">{u.direction}</span>
                  <span className="num hidden text-left font-medium lg:block">{u.status === "sold" ? "·" : formatPrice(u.price)}</span>
                  <span>
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[13px] ${pill[u.status]}`}>{STATUS_LABEL[u.status]}</span>
                  </span>
                  <span className="col-span-2 mt-2 flex gap-2 lg:col-span-1 lg:mt-0 lg:w-[164px]">
                    <button
                      onClick={() => onShowFloor(u.floor)}
                      className="min-h-10 rounded-lg border border-white/15 px-3 text-sm hover:border-white/40"
                    >
                      במגדל
                    </button>
                    {u.status !== "sold" && (
                      <button onClick={() => onAsk(u.id)} className="min-h-10 rounded-lg bg-aqua/15 px-3 text-sm font-bold text-aqua hover:bg-aqua/25">
                        לפרטים
                      </button>
                    )}
                  </span>
                </li>
              ))}
            </ul>
            {shown.length > limit && (
              <button
                onClick={() => setLimit((l) => l + 24)}
                className="mt-6 min-h-11 rounded-full border border-white/20 px-6 text-[15px] hover:border-white/50"
              >
                עוד {Math.min(24, shown.length - limit)} דירות · מתוך <span className="num">{shown.length - limit}</span> שנותרו
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
