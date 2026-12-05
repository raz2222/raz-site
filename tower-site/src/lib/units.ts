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

/** The 360° room a floor opens. There are four renders: 3, 4 and 5 rooms and
 * the penthouse. A floor shows the first unit still for sale on it, or its
 * first unit when none is. */
export function panoForFloor(units: Unit[], floor: number): string {
  if (isPenthouseFloor(floor)) return "/pano/ph.webp"
  const on = units.filter((u) => u.floor === floor)
  const u = on.find((x) => x.status === "available") ?? on[0]
  const rooms = Math.min(5, Math.max(3, Math.round(u?.rooms ?? 4)))
  return `/pano/${rooms}.webp`
}
