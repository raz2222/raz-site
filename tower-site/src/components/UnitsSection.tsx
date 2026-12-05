import { useMemo, useState } from "react"
import { Reveal } from "@/components/Reveal"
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
  available: "bg-free/10 text-free",
  reserved: "bg-gold/10 text-gold",
  sold: "bg-line/[0.06] text-mute",
}

const COLS = "lg:grid-cols-[1.1fr_0.5fr_0.7fr_0.8fr_0.7fr_1.2fr_1.3fr_0.7fr_auto]"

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
    <section id="units" className="bg-night-2 px-5 py-24 md:py-36">
      <Reveal className="mx-auto max-w-[820px] text-center">
        <p className="mb-2 text-[clamp(17px,1.6vw,21px)] font-semibold text-gold">דירות</p>
        <h2 className="font-display text-[clamp(36px,5.2vw,64px)] leading-[1.06] font-semibold tracking-[-0.03em]">
          {loading || error ? "הדירות במגדל." : `${free.length} דירות עדיין פנויות.`}
        </h2>
        <p className="mx-auto mt-4 max-w-[46ch] text-[clamp(17px,1.6vw,21px)] leading-[1.4] text-mute">
          המצב מתעדכן ממשרד המכירות. דירה שמורה ממתינה לחתימה, וייתכן שתתפנה.
          {minPrice > 0 && (
            <>
              {" "}
              החל מ־<span className="num text-ink">{formatPrice(minPrice)}</span>.
            </>
          )}
        </p>
      </Reveal>

      <div className="mx-auto mt-14 max-w-[1024px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex max-w-full overflow-x-auto rounded-full bg-[#e8e8ed] p-1" role="group" aria-label="סינון לפי חדרים">
            {ROOM_FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => {
                  setRooms(f.key)
                  setLimit(12)
                }}
                aria-pressed={rooms === f.key}
                className={`min-h-9 flex-none rounded-full px-4 text-[14px] transition ${
                  rooms === f.key ? "bg-white font-medium text-ink shadow-[0_1px_4px_rgba(0,0,0,.12)]" : "text-mute hover:text-ink"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
            <input type="checkbox" id="only-free" checked={onlyFree} onChange={(e) => setOnlyFree(e.target.checked)} className="peer sr-only" />
            <span
              aria-hidden
              className="relative h-[31px] w-[51px] flex-none rounded-full bg-[#e9e9eb] transition-colors peer-checked:bg-[#34c759] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#0071e3] after:absolute after:top-[2px] after:right-[2px] after:h-[27px] after:w-[27px] after:rounded-full after:bg-white after:shadow-[0_3px_8px_rgba(0,0,0,.15)] after:transition-transform after:content-[''] peer-checked:after:-translate-x-5"
            />
            רק דירות פנויות
          </label>
        </div>

        {error ? (
          <p className="mt-10 text-coral">לא הצלחנו לטעון את רשימת הדירות. רעננו את העמוד בעוד רגע.</p>
        ) : (
          <div className="mt-6 overflow-hidden rounded-[28px] bg-white shadow-[0_2px_12px_rgba(0,0,0,.04)]">
            <div className={`hidden gap-4 border-b border-line/10 px-6 pt-5 pb-3 text-[12px] font-medium text-mute lg:grid ${COLS}`}>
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
            <ul className="divide-y divide-line/[0.08]">
              {loading && Array.from({ length: 6 }, (_, i) => <li key={i} className="mx-6 my-3 h-12 animate-pulse rounded-xl bg-night-2" />)}
              {!loading && shown.length === 0 && (
                <li className="px-6 py-12 text-mute">אין דירות שמתאימות לסינון הזה. נסו לכבות את "רק דירות פנויות".</li>
              )}
              {shown.slice(0, limit).map((u) => (
                <li key={u.id} className={`grid grid-cols-2 items-center gap-x-4 gap-y-1 px-6 py-4 transition-colors hover:bg-[#fafafc] lg:py-3.5 ${COLS}`}>
                  <span className="text-[17px] font-semibold">{u.unit_code === "PH" ? `פנטהאוז ${u.floor}` : u.id}</span>
                  <span className="num text-left text-[17px] lg:hidden">{u.status === "sold" ? "" : formatPrice(u.price)}</span>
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
                  <span className="col-span-2 text-[14px] text-mute lg:col-span-1 lg:text-[15px]">{u.direction}</span>
                  <span className="num hidden text-left lg:block">{u.status === "sold" ? "·" : formatPrice(u.price)}</span>
                  <span>
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[12px] font-medium ${pill[u.status]}`}>{STATUS_LABEL[u.status]}</span>
                  </span>
                  <span className="col-span-2 mt-2 flex items-center gap-4 lg:col-span-1 lg:mt-0 lg:w-[150px]">
                    {u.status !== "sold" && (
                      <button onClick={() => onAsk(u.id)} className="min-h-9 rounded-full bg-[#0071e3] px-4 text-[14px] text-white hover:bg-[#0077ed]">
                        לפרטים
                      </button>
                    )}
                    <button onClick={() => onShowFloor(u.floor)} className="min-h-9 text-[14px] text-aqua hover:underline">
                      במגדל ›
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {shown.length > limit && (
          <div className="mt-6 text-center">
            <button onClick={() => setLimit((l) => l + 24)} className="min-h-11 text-[17px] text-aqua hover:underline">
              עוד {Math.min(24, shown.length - limit)} דירות ›
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
