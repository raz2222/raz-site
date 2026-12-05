import { FLOORS } from "@/lib/units"

/* The dusk render is 2688x1520 and these are measured off it: the facade's
 * outer edges, the top of floor 17 and the top of the lobby, as a share of the
 * image. The seventeen slabs between those two lines are evenly spaced (61.5px
 * apart), so one division puts every band on a real floor.
 * public/tower-facade.webp is that facade cut out (x 320 to 760, y 44 to 1380)
 * and wrapped on the 3D tower. Replacing the render means re-measuring both. */
export const IMG = { w: 2688, h: 1520 }
export const TOWER = { left: 0.1183, right: 0.2827, top: 0.0987, bottom: 0.7862 }
export const FACADE_CROP = { y0: 44, y1: 1380 }

/** Texture v (0 at the foot, 1 at the crown) of the lobby's top and of floor 17's top. */
const span = FACADE_CROP.y1 - FACADE_CROP.y0
export const V_LOBBY = 1 - (TOWER.bottom * IMG.h - FACADE_CROP.y0) / span
export const V_TOP = 1 - (TOWER.top * IMG.h - FACADE_CROP.y0) / span
export const V_FLOOR = (V_TOP - V_LOBBY) / FLOORS

/** The floor under a point on the facade, or null for the lobby and the crown. */
export function floorAtV(v: number): number | null {
  if (v < V_LOBBY || v > V_TOP) return null
  return Math.min(FLOORS, Math.max(1, Math.ceil((v - V_LOBBY) / V_FLOOR)))
}

/** World size of the 3D tower: the facade crop is 440x1336 px. */
export const TOWER_H = 13.36
export const TOWER_W = 4.4
export const TOWER_D = 3.3
export const floorCentreY = (f: number) => (V_LOBBY + (f - 0.5) * V_FLOOR) * TOWER_H
export const FLOOR_H = V_FLOOR * TOWER_H
