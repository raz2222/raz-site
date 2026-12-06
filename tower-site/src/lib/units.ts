import { useEffect, useState } from "react"
import { getSupabase } from "./supabase"

export type UnitStatus = "available" | "reserved" | "sold"

export type Unit = {
  id: string
  floor: number
  unit_code: string
  rooms: number
  area_sqm: number
  balcony_sqm: number
  direction: string
  price: number
  status: UnitStatus
}

export const FLOORS = 17

/** Floors whose single unit is a penthouse. */
export const isPenthouseFloor = (f: number) => f >= FLOORS - 1

export const STATUS_LABEL: Record<UnitStatus, string> = {
  available: "פנויה",
  reserved: "שמורה",
  sold: "נמכרה",
}

export const formatPrice = (n: number) => "₪" + n.toLocaleString("en-US")

export const roomsLabel = (r: number) => (Number.isInteger(r) ? String(r) : r.toFixed(1)) + " חד׳"

export function unitName(u: Unit) {
  return u.unit_code === "PH" ? `פנטהאוז · קומה ${u.floor}` : `דירה ${u.id}`
}

export type UnitsState = { units: Unit[]; loading: boolean; error: boolean }

/** Reads the live list once. Status is edited by Raz in /admin/tower. */
export function useUnits(): UnitsState {
  const [state, setState] = useState<UnitsState>({ units: [], loading: true, error: false })
  useEffect(() => {
    let alive = true
    getSupabase()
      .then((sb) =>
        sb
          .from("tower_units")
          .select("id,floor,unit_code,rooms,area_sqm,balcony_sqm,direction,price,status")
          .order("floor")
          .order("unit_code")
      )
      .then(({ data, error }) => {
        if (!alive) return
        if (error || !data) setState({ units: [], loading: false, error: true })
        else setState({ units: data.map((u) => ({ ...u, rooms: Number(u.rooms) })) as Unit[], loading: false, error: false })
      })
      .catch(() => alive && setState({ units: [], loading: false, error: true }))
    return () => {
      alive = false
    }
  }, [])
  return state
}

/** Per-floor share of units still for sale, 0 to 1, used to light the model. */
export function floorAvailability(units: Unit[]): number[] {
  return Array.from({ length: FLOORS }, (_, i) => {
    const on = units.filter((u) => u.floor === i + 1)
    if (!on.length) return 0.5
    return on.filter((u) => u.status === "available").length / on.length
  })
}

/** The unit a floor's tour shows: the first still for sale, else its first. */
export function tourUnit(units: Unit[], floor: number): Unit | undefined {
  const on = units.filter((u) => u.floor === floor)
  return on.find((x) => x.status === "available") ?? on[0]
}

export type RoomKey = "living" | "kitchen" | "master" | "kids" | "bath" | "balcony" | "terrace"
/** A doorway drawn on the render: x and y are fractions of the image, and
 * clicking it walks into `to`. Measured off a grid laid over each render. */
export type Hotspot = { to: RoomKey; x: number; y: number }
export type Room = { key: RoomKey; label: string; src: string; hotspots: Hotspot[] }
export type Tour = { kind: "3" | "4" | "5" | "ph"; title: string; view: string; rooms: Room[] }

/** The balcony faces the sea, and what it sees depends on the height. */
export function viewForFloor(floor: number): { src: string; label: string } {
  if (floor <= 5) return { src: "/pano/view-low.webp", label: "נוף לטיילת ולדקלים" }
  if (floor <= 11) return { src: "/pano/view-mid.webp", label: "נוף לים ולחוף" }
  return { src: "/pano/view-high.webp", label: "נוף ים פתוח" }
}

/** Which rooms a visitor can stand in, by apartment type and floor. The living
 * room is the type's own render; the bedrooms, kitchen and bath are shared
 * renders; the balcony changes with the floor; the penthouse adds its roof. */
export function tourFor(units: Unit[], floor: number): Tour {
  const ph = isPenthouseFloor(floor)
  const u = tourUnit(units, floor)
  const r = ph ? 6 : Math.min(5, Math.max(3, Math.round(u?.rooms ?? 4)))
  const kind: Tour["kind"] = ph ? "ph" : (String(r) as "3" | "4" | "5")
  const view = viewForFloor(floor)
  const living: Record<Tour["kind"], Hotspot[]> = {
    "3": [{ to: "kitchen", x: 0.12, y: 0.52 }, { to: "balcony", x: 0.5, y: 0.5 }, { to: "master", x: 0.96, y: 0.5 }, { to: "bath", x: 0.02, y: 0.5 }],
    "4": [{ to: "balcony", x: 0.35, y: 0.5 }, { to: "master", x: 0.78, y: 0.5 }, { to: "kitchen", x: 0.9, y: 0.55 }, { to: "kids", x: 0.05, y: 0.5 }],
    "5": [{ to: "master", x: 0.17, y: 0.5 }, { to: "balcony", x: 0.5, y: 0.5 }, { to: "kitchen", x: 0.8, y: 0.55 }, { to: "kids", x: 0.03, y: 0.5 }],
    ph: [{ to: "terrace", x: 0.4, y: 0.5 }, { to: "balcony", x: 0.25, y: 0.5 }, { to: "master", x: 0.68, y: 0.45 }, { to: "kitchen", x: 0.85, y: 0.55 }],
  }
  const rooms: Room[] = [
    { key: "living", label: "סלון", src: ph ? "/pano/ph.webp" : `/pano/${r}.webp`, hotspots: living[kind] },
    {
      key: "kitchen",
      label: "מטבח",
      src: "/pano/kitchen.webp",
      hotspots: [{ to: "master", x: 0.03, y: 0.5 }, { to: "living", x: 0.5, y: 0.52 }, { to: "balcony", x: 0.72, y: 0.5 }],
    },
    {
      key: "master",
      label: "חדר הורים",
      src: "/pano/bed.webp",
      hotspots: [{ to: "living", x: 0.02, y: 0.5 }, { to: "bath", x: 0.24, y: 0.52 }, { to: "balcony", x: 0.8, y: 0.5 }],
    },
  ]
  if (kind !== "3") rooms.push({ key: "kids", label: "חדר ילדים", src: "/pano/kids.webp", hotspots: [{ to: "living", x: 0.03, y: 0.5 }] })
  rooms.push({ key: "bath", label: "חדר רחצה", src: "/pano/bath.webp", hotspots: [{ to: "master", x: 0.08, y: 0.5 }] })
  const out = { "/pano/view-low.webp": 0.06, "/pano/view-mid.webp": 0.3, "/pano/view-high.webp": 0.5 }[view.src] ?? 0.3
  rooms.push({ key: "balcony", label: "מרפסת", src: view.src, hotspots: [{ to: "living", x: out, y: 0.5 }] })
  if (ph) rooms.push({ key: "terrace", label: "מרפסת גג", src: "/pano/terrace.webp", hotspots: [{ to: "living", x: 0.18, y: 0.5 }] })
  // a doorway only leads somewhere this apartment has
  const keys = new Set(rooms.map((x) => x.key))
  for (const room of rooms) room.hotspots = room.hotspots.filter((h) => keys.has(h.to))
  const title = ph ? "פנטהאוז" : `דירת ${r} חדרים`
  return { kind, title, view: view.label, rooms }
}

/** A representative floor for a type, for the "360° tour" button on a plan:
 * the highest floor that has one of that type still for sale. */
export function floorForKind(units: Unit[], kind: Tour["kind"]): number {
  if (kind === "ph") return FLOORS
  const match = units
    .filter((u) => u.unit_code !== "PH" && Math.round(u.rooms) === Number(kind))
    .sort((a, b) => (a.status === "available" ? 0 : 1) - (b.status === "available" ? 0 : 1) || b.floor - a.floor)
  return match[0]?.floor ?? 12
}
