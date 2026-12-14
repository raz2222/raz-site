import centre from "./towerGeo.json"

/** The hero is a Blender render of the seven-floor building (Raz, 2026-12-14),
 * so nothing here is measured off a picture any more: the same script that
 * renders the frames projects every floor into them and writes the outlines
 * out. `towerGeo.json` is the frame the page rests on; `/tower/orbit.json`
 * holds the same for every angle a drag can reach. Rebuilding the scene
 * rewrites both (`bl3d/build2.py`, then `bl3d/pack.py`). */

/** One closed outline, as x y pairs in fractions of the frame. */
export type Poly = number[]
/** A floor is two outlines, the left wing and the right. */
export type FrameGeo = { glass: Poly[][]; hit: Poly[][] }

export const FLOOR_COUNT: number = centre.floors
/** How many angles a drag moves through, and the one the page rests on. */
export const ANGLES: number = centre.angles
export const REST: number = (centre.angles - 1) / 2
export const CENTRE: FrameGeo = centre.frame
/** The 4K crop of the building laid over the still so the push in stays sharp. */
export const TOWER_HI = { left: centre.hi[0], top: centre.hi[1], width: centre.hi[2] - centre.hi[0], height: centre.hi[3] - centre.hi[1] }
/** Where the strip of street that moves begins, as a fraction of the height. */
export const STRIP_TOP: number = centre.strip_top

const path = (polys: Poly[]) =>
  polys
    .map((p) => {
      let d = ""
      for (let i = 0; i < p.length; i += 2) d += `${i ? "L" : "M"}${p[i]} ${p[i + 1]}`
      return d + "Z"
    })
    .join("")

/** A floor's row of windows, both wings, as one SVG path (viewBox 0 0 1 1). */
export const glassPath = (g: FrameGeo, f: number) => path(g.glass[f - 1])
/** The whole floor, slab to slab with its balconies: what a click lands on. */
export const floorPath = (g: FrameGeo, f: number) => path(g.hit[f - 1])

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

/** Where the camera flies to: the middle of the wider wing's glass. */
export const floorCentre = (f: number) => {
  const b = box(CENTRE.glass[f - 1][0])
  return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 }
}

/** Where the floor's number sits: off the building's right edge, level with the floor. */
export const floorTag = (g: FrameGeo, f: number) => {
  const b = box(g.hit[f - 1][1])
  return { x: b.x1, y: (b.y0 + b.y1) / 2 }
}
