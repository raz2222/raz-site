import centre from "./towerGeo.json"

/** The hero is one photographed-looking still of the seven-floor building:
 * Raz's own reference picture, widened to 16:9 by Kling (2026-12-14). The
 * Blender render that stood here before was dropped because it read as
 * animation. The outlines in `towerGeo.json` are measured off a grid over the
 * still (the left wing has seven floors, the right wing six; the balconies of
 * the left wing curve down toward the core). A new picture needs them measured
 * again. */

/** One closed outline, as x y pairs in fractions of the frame. */
export type Poly = number[]
/** A floor is its outlines: the left wing and, below the top floor, the right. */
export type FrameGeo = { glass: Poly[][]; hit: Poly[][] }

/** A wing of the building as it faces the street: the flats on the left, the flats on the right. */
export type Side = "l" | "r"
const wing = (polys: Poly[], side?: Side) => (side ? [polys[side === "r" ? 1 : 0] ?? polys[0]] : polys)
/** How many wings a floor has: the top floor is the left wing alone. */
export const wings = (g: FrameGeo, f: number): Side[] => (g.hit[f - 1].length > 1 ? ["l", "r"] : ["l"])

export const FLOOR_COUNT: number = centre.floors
export const CENTRE: FrameGeo = centre.frame
/** The 4K crop of the building laid over the still so the push in stays sharp. */
export const TOWER_HI = { left: centre.hi[0], top: centre.hi[1], width: centre.hi[2] - centre.hi[0], height: centre.hi[3] - centre.hi[1] }

const path = (polys: Poly[]) =>
  polys
    .map((p) => {
      let d = ""
      for (let i = 0; i < p.length; i += 2) d += `${i ? "L" : "M"}${p[i]} ${p[i + 1]}`
      return d + "Z"
    })
    .join("")

/** A floor's row of windows, both wings, as one SVG path (viewBox 0 0 1 1). */
export const glassPath = (g: FrameGeo, f: number, side?: Side) => path(wing(g.glass[f - 1], side))
/** The whole floor, slab to slab with its balconies: what a click lands on. */
export const floorPath = (g: FrameGeo, f: number, side?: Side) => path(wing(g.hit[f - 1], side))

const box = (p: Poly) => {
  let x0 = 1, y0 = 1, x1 = 0, y1 = 0
  for (let i = 0; i < p.length; i += 2) {
    x0 = Math.min(x0, p[i])
    x1 = Math.max(x1, p[i])
    y0 = Math.min(y0, p[i + 1])
    y1 = Math.max(y1, p[i + 1])
  }
  return { x0, y0, x1, y1 }
}

/** Where the camera flies to: the middle of the chosen wing's glass. */
export const floorCentre = (f: number, side: Side = "l") => {
  const b = box(wing(CENTRE.glass[f - 1], side)[0])
  return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 }
}

/** Where the floor's number sits: off the building's right edge, level with the floor. */
export const floorTag = (g: FrameGeo, f: number) => {
  const polys = g.hit[f - 1]
  const b = box(polys[polys.length - 1])
  return { x: Math.max(b.x1, 0.435), y: (b.y0 + b.y1) / 2 }
}
