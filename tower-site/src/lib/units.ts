import { useEffect, useState } from "react"
import { getSupabase } from "./supabase"
import { getLang, L } from "./i18n"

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

export const FLOORS = 7

/** The floor whose single unit is the penthouse. */
export const isPenthouseFloor = (f: number) => f >= FLOORS

export const statusLabel = (s: UnitStatus): string =>
  ({
    available: L("פנויה", "Available"),
    reserved: L("שמורה", "Reserved"),
    sold: L("נמכרה", "Sold"),
  })[s]

/** The direction column is Hebrew text in the database ("מערב · ים"). In
 * English each part is looked up; a part with no entry is left out rather
 * than shown in Hebrew. */
const DIRECTION_EN: Record<string, string> = {
  צפון: "North",
  דרום: "South",
  מזרח: "East",
  מערב: "West",
  "צפון־מערב": "North-west",
  "צפון־מזרח": "North-east",
  "דרום־מערב": "South-west",
  "דרום־מזרח": "South-east",
  ים: "sea",
  גינה: "garden",
  עיר: "city",
  פארק: "park",
  "ארבעה כיווני אוויר": "Four exposures",
}
export function directionLabel(d: string): string {
  if (getLang() === "he") return d
  return d
    .split("·")
    .map((part) => {
      const key = part.trim().replace(/-/g, "־")
      return DIRECTION_EN[key] ?? (/[\u0590-\u05FF]/.test(key) ? "" : key)
    })
    .filter(Boolean)
    .join(" · ")
}

export const formatPrice = (n: number) => "₪" + n.toLocaleString("en-US")

export const roomsLabel = (r: number) => (Number.isInteger(r) ? String(r) : r.toFixed(1)) + L(" חד׳", " rooms")

export function unitName(u: Unit) {
  return u.unit_code === "PH" ? L(`פנטהאוז · קומה ${u.floor}`, `Penthouse · Level ${u.floor}`) : L(`דירה ${u.id}`, `Apartment ${u.id}`)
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

/** The flats of one wing of a floor: as the units are lettered, the first half (A, B)
 * is on the left of the building and the second half (C, D) on the right. */
export type Side = "l" | "r"
export const sideOf = (units: Unit[], u: Unit): Side => {
  const on = units.filter((x) => x.floor === u.floor)
  return on.length > 1 && on.indexOf(u) >= on.length / 2 ? "r" : "l"
}
/** The flat a click on a wing goes into: its first still for sale, else its first. */
export function sideUnit(units: Unit[], floor: number, side: Side): Unit | undefined {
  const on = units.filter((u) => u.floor === floor && sideOf(units, u) === side)
  return on.find((x) => x.status === "available") ?? on[0] ?? tourUnit(units, floor)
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
/** A room you can turn around in: a 360° panorama under `/pano`, the angle it
 * opens at, and its doorways as angles (degrees; yaw 0 is the picture's centre). */
export type Pano = { src: string; yaw: number; spots: { to: RoomKey; yaw: number; pitch: number }[] }
/** `label` names the room, `short` fits the small plan, `desc` is the one line under the name. */
export type Room = { key: RoomKey; label: string; short: string; desc: string; src: string; hotspots: Hotspot[]; pano?: Pano }
export type FlatKind = "3" | "4" | "5" | "ph"
export type Tour = { kind: FlatKind | "lobby"; title: string; view: string; rooms: Room[] }

/** The balcony faces the garden, and what it sees depends on the height. */
export function viewForFloor(floor: number): { src: string; label: string } {
  if (floor <= 2) return { src: "/rooms/view-low", label: L("נוף לגינה ולדקלים", "View of the garden and the palms") }
  if (floor <= 5) return { src: "/rooms/view-mid", label: L("נוף מעל צמרות הדקלים", "View over the palm tops") }
  return { src: "/rooms/view-high", label: L("נוף פתוח מעל העיר", "Open view over the city") }
}

/** Which rooms a visitor can stand in, by apartment type and floor. Each room
 * is one 4K still (`src` is the path without extension: `.webp` is 3200 wide,
 * `-sm.webp` 1600 for phones). The living room is the type's own; the
 * bedrooms, kitchen and bath are shared; the balcony changes with the floor;
 * the penthouse adds its roof. Hotspots are fractions of the still, measured
 * off a grid over each image, on the doorway or the glass they lead through.
 * Every room reaches every other in at most two clicks (Raz, 2026-12-08: "you
 * can't really move through the whole flat"); where one doorway leads to the
 * hall, the rooms beyond it are stacked on it. */
export function tourFor(units: Unit[], floor: number, pick?: Unit): Tour {
  const ph = isPenthouseFloor(floor)
  const u = pick ?? tourUnit(units, floor)
  const r = ph ? 6 : Math.min(5, Math.max(3, Math.round(u?.rooms ?? 4)))
  const kind: FlatKind = ph ? "ph" : (String(r) as "3" | "4" | "5")
  const view = viewForFloor(floor)
  const living: Record<FlatKind, Hotspot[]> = {
    "3": [{ to: "kitchen", x: 0.09, y: 0.42 }, { to: "balcony", x: 0.44, y: 0.36 }, { to: "master", x: 0.92, y: 0.36 }],
    "4": [{ to: "balcony", x: 0.24, y: 0.4 }, { to: "master", x: 0.79, y: 0.4 }, { to: "kids", x: 0.79, y: 0.58 }, { to: "kitchen", x: 0.91, y: 0.5 }],
    "5": [{ to: "balcony", x: 0.55, y: 0.36 }, { to: "kitchen", x: 0.88, y: 0.5 }, { to: "master", x: 0.14, y: 0.4 }, { to: "kids", x: 0.14, y: 0.58 }],
    ph: [{ to: "terrace", x: 0.3, y: 0.42 }, { to: "master", x: 0.66, y: 0.46 }, { to: "kids", x: 0.66, y: 0.64 }, { to: "kitchen", x: 0.88, y: 0.5 }],
  }
  // Dusk, with the palm garden outside the glass: the same hour and the same
  // surroundings as the building in the hero. Angles are degrees across the
  // picture (yaw 0 is its centre), read off each panorama. The kitchen is open
  // to the living room, so it is the same panorama, turned to face it.
  const D = { master: { yaw: 119, pitch: 0 }, kids: { yaw: 119, pitch: -11 } }
  const panos: Partial<Record<RoomKey, Pano>> = {
    living: {
      src: `/pano/${kind}`,
      yaw: 95,
      spots: [{ to: "balcony", yaw: -75, pitch: -6 }, { to: "master", ...D.master }, { to: "kids", ...D.kids }, { to: "kitchen", yaw: 158, pitch: -6 }],
    },
    kitchen: {
      src: `/pano/${kind}`,
      yaw: 160,
      spots: [{ to: "living", yaw: 40, pitch: -10 }, { to: "balcony", yaw: -75, pitch: -6 }, { to: "master", ...D.master }, { to: "kids", ...D.kids }],
    },
    master: {
      src: "/pano/bed",
      yaw: 10,
      spots: [{ to: "living", yaw: -158, pitch: -2 }, { to: "kids", yaw: -158, pitch: -13 }, { to: "bath", yaw: 151, pitch: -3 }],
    },
    kids: {
      src: "/pano/kids",
      yaw: 60,
      spots: [{ to: "living", yaw: -68, pitch: -2 }, { to: "master", yaw: -68, pitch: -13 }],
    },
    bath: {
      src: "/pano/bath",
      yaw: 40,
      spots: [{ to: "master", yaw: -88, pitch: -3 }, { to: "living", yaw: -88, pitch: -14 }],
    },
    balcony: {
      src: "/pano/balcony",
      yaw: -60,
      spots: [{ to: "living", yaw: 126, pitch: -3 }, { to: "kitchen", yaw: 126, pitch: -14 }],
    },
  }
  // The penthouse has its own living room and open kitchen: one panorama,
  // turned to the glass for the living room and to the island for the kitchen.
  const P = { master: { yaw: 155, pitch: -2 }, kids: { yaw: 155, pitch: -13 }, terrace: { yaw: -47, pitch: -6 } }
  const phPanos: Partial<Record<RoomKey, Pano>> = {
    living: { src: "/pano/ph", yaw: -40, spots: [{ to: "terrace", ...P.terrace }, { to: "kitchen", yaw: 97, pitch: -5 }, { to: "master", ...P.master }, { to: "kids", ...P.kids }] },
    kitchen: { src: "/pano/ph", yaw: 97, spots: [{ to: "living", yaw: -10, pitch: -14 }, { to: "terrace", ...P.terrace }, { to: "master", ...P.master }, { to: "kids", ...P.kids }] },
    kids: { src: "/pano/phkids", yaw: 5, spots: [{ to: "living", yaw: 120, pitch: -2 }, { to: "master", yaw: 120, pitch: -13 }] },
    terrace: { src: "/pano/terrace", yaw: -112, spots: [{ to: "living", yaw: -14, pitch: -5 }, { to: "master", yaw: -14, pitch: -16 }] },
  }
  const text: Record<RoomKey, { label: string; short: string; desc: string }> = {
    living: { label: L("סלון", "Living room"), short: L("סלון", "Living"), desc: L("חלל מגורים מרווח עם נוף", "Spacious living space with a view") },
    kitchen: { label: L("מטבח", "Kitchen"), short: L("מטבח", "Kitchen"), desc: L("מטבח פתוח עם אי עבודה", "Open kitchen with a work island") },
    master: { label: L("חדר הורים", "Primary bedroom"), short: L("חדר הורים", "Bedroom"), desc: L("חדר שינה שקט עם חדר רחצה צמוד", "Quiet bedroom with its own bathroom") },
    kids: { label: L("חדר ילדים", "Kids' room"), short: L("חדר ילדים", "Kids"), desc: L("חדר מואר לילדים או לעבודה", "Bright room for children or a study") },
    bath: { label: L("חדר רחצה", "Primary bathroom"), short: L("חדר רחצה", "Bath"), desc: L("אמבטיה עומדת עם נוף", "Freestanding tub with a view") },
    balcony: { label: L("מרפסת", "Balcony"), short: L("מרפסת", "Balcony"), desc: L("נוף פנורמי אל הדקלים", "Panoramic view over the palms") },
    terrace: { label: L("מרפסת גג", "Roof terrace"), short: L("מרפסת גג", "Roof terrace"), desc: L("גג פתוח עם בריכה", "Open roof terrace with a pool") },
  }
  const rooms: Room[] = [
    { key: "living", ...text.living, src: `/rooms/${kind}`, hotspots: living[kind], },
    {
      key: "kitchen",
      ...text.kitchen,
      src: "/rooms/kitchen",
      hotspots: [{ to: "living", x: 0.2, y: 0.55 }, { to: "balcony", x: 0.88, y: 0.42 }],
    },
    {
      key: "master",
      ...text.master,
      src: "/rooms/bed",
      hotspots: [{ to: "bath", x: 0.12, y: 0.36 }, { to: "living", x: 0.12, y: 0.54 }, { to: "kids", x: 0.12, y: 0.7 }],
    },
  ]
  if (kind !== "3") rooms.push({ key: "kids", ...text.kids, src: "/rooms/kids", hotspots: [{ to: "living", x: 0.11, y: 0.4 }, { to: "master", x: 0.11, y: 0.58 }] })
  rooms.push({ key: "bath", ...text.bath, src: "/rooms/bath", hotspots: [{ to: "master", x: 0.18, y: 0.42 }, { to: "living", x: 0.18, y: 0.6 }] })
  rooms.push({ key: "balcony", ...text.balcony, src: view.src, hotspots: [{ to: "living", x: 0.1, y: 0.4 }, { to: "kitchen", x: 0.1, y: 0.58 }] })
  if (ph) rooms.push({ key: "terrace", ...text.terrace, src: "/rooms/terrace", hotspots: [{ to: "living", x: 0.1, y: 0.42 }, { to: "master", x: 0.1, y: 0.6 }] })
  // a doorway only leads somewhere this apartment has
  const keys = new Set(rooms.map((x) => x.key))
  for (const room of rooms) {
    room.hotspots = room.hotspots.filter((h) => keys.has(h.to))
    room.pano = (ph && phPanos[room.key]) || panos[room.key]
  }
  const title = ph ? L("פנטהאוז", "Penthouse") : L(`דירת ${r} חדרים`, `${r}-room apartment`)
  return { kind, title, view: view.label, rooms }
}

/** A representative floor for a type, for the "tour" button on a plan:
 * the highest floor that has one of that type still for sale. */
export function floorForKind(units: Unit[], kind: Tour["kind"]): number {
  if (kind === "ph") return FLOORS
  const match = units
    .filter((u) => u.unit_code !== "PH" && Math.round(u.rooms) === Number(kind))
    .sort((a, b) => (a.status === "available" ? 0 : 1) - (b.status === "available" ? 0 : 1) || b.floor - a.floor)
  return match[0]?.floor ?? 5
}

/** Drone clips between rooms of the regular flats, keyed `${panorama}>${room}`:
 * each starts on the panorama cut at that door and ends on the next room's opening view. */
/* The 3 and 5 room flats have their own living rooms (/pano/3, /pano/5) on the same
 * walls and doors as the 4's, so they keep its doorways; the clips back into the
 * living room end on the 4's furniture, so those flats leave them out. */
export const movesFor = (kind: string): Record<string, string> =>
  kind === "ph" ? PH_MOVES : kind === "4" ? MOVES : Object.fromEntries(Object.entries(MOVES).filter(([, clip]) => !clip.endsWith("-living")))
/** The penthouse's own: up from the living room onto the roof terrace (its tail is the terrace at yaw -112, clear of the panorama's join). */
export const PH_MOVES: Record<string, string> = {
  "/pano/ph>terrace": "/tower/mv/ph-terrace",
}
export const MOVES: Record<string, string> = {
  "/pano/4>master": "/tower/mv/living-master",
  "/pano/4>kids": "/tower/mv/living-kids",
  "/pano/4>balcony": "/tower/mv/living-balcony",
  "/pano/bed>bath": "/tower/mv/master-bath",
  "/pano/bed>living": "/tower/mv/master-living",
  "/pano/kids>living": "/tower/mv/kids-living",
  "/pano/balcony>living": "/tower/mv/balcony-living",
  "/pano/bath>master": "/tower/mv/bath-master",
}

/** The ground-floor lobby: one room, its own panorama, entered on its own drone clip. */
export function lobbyTour(): Tour {
  return {
    kind: "lobby",
    title: L("לובי הדיירים", "Residents' lobby"),
    view: "",
    rooms: [
      {
        key: "living",
        label: L("לובי", "Lobby"),
        short: L("לובי", "Lobby"),
        desc: L("לובי בגובה כפול מול הגינה", "Double-height lobby facing the garden"),
        src: "/pano/lobby-sm.webp",
        hotspots: [],
        pano: { src: "/pano/lobby", yaw: 0, spots: [] },
      },
    ],
  }
}
