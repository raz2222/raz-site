import { useMemo, useState } from "react"
import { Reveal } from "@/components/Reveal"
import { directionLabel, formatPrice, roomsLabel, statusLabel, type Unit } from "@/lib/units"
import { L } from "@/lib/i18n"
import { SplitHeading } from "@/components/SplitHeading"

type Props = {
  rooms: RoomKey
  onRooms: (k: RoomKey) => void
  units: Unit[]
  loading: boolean
  error: boolean
  onShowFloor: (f: number) => void
  onAsk: (unitId: string) => void
}

export type RoomKey = "all" | "3" | "4" | "5" | "ph"
/* a function, not a constant: the labels follow the language */
const roomFilters = (): { key: RoomKey; label: string }[] => [
  { key: "all", label: L("הכול", "All") },
  { key: "3", label: L("3 חדרים", "3 rooms") },
  { key: "4", label: L("4 חדרים", "4 rooms") },
  { key: "5", label: L("5 חדרים", "5 rooms") },
  { key: "ph", label: L("פנטהאוז", "Penthouse") },
]

const dot: Record<Unit["status"], string> = {
  available: "bg-free",
  reserved: "bg-gold",
  sold: "bg-line/30",
}

const name = (u: Unit) => (u.unit_code === "PH" ? L(`פנטהאוז ${u.floor}`, `Penthouse ${u.floor}`) : u.id)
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
    <section id="units" className="sec">
      <div className="mx-auto max-w-[1260px]">
        <Reveal>
          <p className="kicker">
            {L("מה פנוי", "Availability")}
          </p>
          <SplitHeading className="headline h2 mt-4">
            {loading || error ? L("הדירות במגדל.", "Apartments in the tower.") : <><b className="num">{free.length}</b> {L("דירות", "apartments")} <b>{L("עדיין פנויות.", "still available.")}</b></>}
          </SplitHeading>
          <p className="mt-6 max-w-[52ch] text-mute">
            {L("המצב מתעדכן ממשרד המכירות. דירה שמורה ממתינה לחתימה, וייתכן שתתפנה.", "The status is updated from the sales office. A reserved apartment is awaiting signature and may become available.")}
            {minPrice > 0 && (
              <>
                {" "}
                {L("החל מ־", "From ")}<span className="num text-ink">{formatPrice(minPrice)}</span>.
              </>
            )}
          </p>
        </Reveal>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-b border-line/15">
          <div className="flex max-w-full overflow-x-auto" role="group" aria-label={L("סינון לפי חדרים", "Filter by rooms")}>
            {roomFilters().map((f) => (
              <button
                key={f.key}
                onClick={() => {
                  setRooms(f.key)
                  setLimit(12)
                }}
                aria-pressed={rooms === f.key}
                className={`-mb-px min-h-12 flex-none border-b-2 px-4 text-[15px] transition-colors ${
                  rooms === f.key ? "border-accent text-ink" : "border-transparent text-mute hover:text-ink"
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
            {L("רק דירות פנויות", "Available only")}
          </label>
        </div>

        {error ? (
          <p className="mt-10 text-coral">{L("לא הצלחנו לטעון את רשימת הדירות. רעננו את העמוד בעוד רגע.", "We could not load the list of apartments. Refresh the page in a moment.")}</p>
        ) : (
          <div>
            <div className={`eyebrow hidden gap-4 border-b border-line/15 py-4 text-mute lg:grid ${COLS}`}>
              <span>{L("דירה", "Apartment")}</span>
              <span>{L("קומה", "Level")}</span>
              <span>{L("חדרים", "Rooms")}</span>
              <span>{L("שטח", "Area")}</span>
              <span>{L("מרפסת", "Balcony")}</span>
              <span>{L("כיוון", "Direction")}</span>
              <span className="text-end">{L("מחיר", "Price")}</span>
              <span>{L("סטטוס", "Status")}</span>
              <span className="w-[150px]" />
            </div>
            <ul>
              {loading && Array.from({ length: 6 }, (_, i) => <li key={i} className="my-3 h-12 animate-pulse bg-night-2" />)}
              {!loading && shown.length === 0 && <li className="py-12 text-mute">{L('אין דירות שמתאימות לסינון הזה. נסו לכבות את "רק דירות פנויות".', 'No apartments match this filter. Try turning off "Available only".')}</li>}
              {shown.slice(0, limit).map((u) => (
                <li key={u.id} className={`border-b border-line/10 py-4 transition-colors hover:bg-night-2 lg:grid lg:items-center lg:gap-x-4 ${COLS}`}>
                  {/* phone and tablet: one compact row per flat */}
                  <div className="lg:hidden">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-[19px]">{name(u)}</span>
                      <span className="num text-[17px]">{u.status === "sold" ? "" : formatPrice(u.price)}</span>
                    </div>
                    <p className="num mt-1 text-[14px] text-mute">
                      {L(`קומה ${u.floor}`, `Level ${u.floor}`)} · {roomsLabel(u.rooms)} · {u.area_sqm} {L("מ״ר", "m²")} · {L("מרפסת", "Balcony")} {u.balcony_sqm} {L("מ״ר", "m²")}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-3">
                      <span className="flex min-w-0 items-center gap-2 text-[13px] text-mute">
                        <i className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot[u.status]}`} aria-hidden />
                        <span className="text-ink">{statusLabel(u.status)}</span>
                        <span className="truncate">· {directionLabel(u.direction)}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-3">
                        <button onClick={() => onShowFloor(u.floor)} className="min-h-9 text-[13px] whitespace-nowrap text-mute hover:text-ink">
                          {L("במגדל ›", "On the building ›")}
                        </button>
                        {u.status !== "sold" && (
                          <button onClick={() => onAsk(u.id)} className="btn-ghost btn-sm">
                            {L("לפרטים", "Details")}
                          </button>
                        )}
                      </span>
                    </div>
                  </div>
                  {/* desktop: the table row */}
                  <div className="hidden lg:contents">
                    <span className="font-display text-[21px]">{name(u)}</span>
                    <span className="num">{u.floor}</span>
                    <span className="num">{roomsLabel(u.rooms)}</span>
                    <span className="num">{u.area_sqm} {L("מ״ר", "m²")}</span>
                    <span className="num">{u.balcony_sqm} {L("מ״ר", "m²")}</span>
                    <span className="text-[14px] text-mute">{directionLabel(u.direction)}</span>
                    <span className="num text-end">{u.status === "sold" ? "·" : formatPrice(u.price)}</span>
                    <span className="flex items-center gap-2 text-[14px]">
                      <i className={`h-1.5 w-1.5 rounded-full ${dot[u.status]}`} aria-hidden />
                      {statusLabel(u.status)}
                    </span>
                    <span className="flex w-[150px] items-center gap-5">
                      {u.status !== "sold" && (
                        <button onClick={() => onAsk(u.id)} className="btn-ghost btn-sm">
                          {L("לפרטים", "Details")}
                        </button>
                      )}
                      <button onClick={() => onShowFloor(u.floor)} className="min-h-9 text-[14px] text-mute hover:text-ink">
                        {L("במגדל ›", "On the building ›")}
                      </button>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
        {shown.length > limit && (
          <div className="mt-10 text-center">
            <button onClick={() => setLimit((l) => l + 24)} className="btn-ghost">
              {L(`עוד ${Math.min(24, shown.length - limit)} דירות`, `${Math.min(24, shown.length - limit)} more apartments`)}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
