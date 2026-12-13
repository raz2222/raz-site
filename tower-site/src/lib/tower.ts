/** Where the facade is in the marina render (`public/tower/marina.webp`), as
 * fractions of the image: the roof slab to the top of the lobby, which is
 * the seventeen glazed storeys. Measured off a grid over the 5440px original.
 * A new render means measuring these again, and SLAB0, SLAB_STEP and DROOP. */
export const TOWER = { left: 0.252, right: 0.455, top: 0.078, bottom: 0.742 }

/** The slabs are ellipses seen from below, so each one is an arch: highest
 * at the column nearest the camera, falling away to both sides (more to the
 * right) and flatter the lower it is, as it nears eye level. Measured by
 * finding the white slab edges in five columns of the 5440px original.
 * Slab k: 0 is the roof, 17 the top of the lobby. */
const SLAB0 = 0.0771
const SLAB_STEP = 0.039
/** How far the roof slab's edge sits below its highest point, across the
 * tower (x and drop both fractions of the image). */
const DROOP: [number, number][] = [
  [0.2528, 0.0417],
  [0.2583, 0.0339],
  [0.284, 0.0085],
  [0.3171, 0.0013],
  [0.3502, 0],
  [0.3833, 0.0098],
  [0.4164, 0.0391],
  [0.4458, 0.082],
  [0.4542, 0.0977],
]
const droop = (x: number) => {
  if (x <= DROOP[0][0]) return DROOP[0][1]
  for (let i = 1; i < DROOP.length; i++) {
    const [x1, y1] = DROOP[i]
    if (x <= x1) {
      const [x0, y0] = DROOP[i - 1]
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
    }
  }
  return DROOP[DROOP.length - 1][1]
}
/** The arch flattens toward the lobby: full at the roof, 6% of it at the bottom. */
const flat = (k: number) => 0.06 + 0.94 * (1 - k / 17)

/** Glazed storeys over the lobby, as drawn in the render. */
export const FLOOR_COUNT = 17

/** Height of slab k at image column x. */
export const slabY = (k: number, x: number) => SLAB0 + SLAB_STEP * k + droop(x) * flat(k)

/** The floor whose glass is at (x, y) in the image, or null. Floor f sits
 * between slab 17 − f above it and slab 18 − f below. */
export function floorAt(x: number, y: number): number | null {
  if (x < TOWER.left || x > TOWER.right) return null
  for (let k = 0; k < 17; k++) {
    if (y >= slabY(k, x) && y < slabY(k + 1, x)) return 17 - k
  }
  return null
}

/** A floor's outline as an SVG path in image fractions (viewBox 0 0 1 1),
 * following the arch of the slab above it and the slab below. */
export function floorPath(f: number) {
  const top = 17 - f
  const n = 32
  const xs = Array.from({ length: n + 1 }, (_, i) => TOWER.left + ((TOWER.right - TOWER.left) * i) / n)
  const upper = xs.map((x) => `${x.toFixed(4)} ${slabY(top, x).toFixed(4)}`)
  const lower = [...xs].reverse().map((x) => `${x.toFixed(4)} ${slabY(top + 1, x).toFixed(4)}`)
  return `M${upper.join(" L")} L${lower.join(" L")} Z`
}

/** A floor's row of windows: from under the white slab above it (whose
 * fascia runs from slabY down about 0.0072) all the way down to the slab
 * below (the window carries on behind the glass railing), and only across
 * the glazed core, not the balcony that runs past it on both sides. Lit as
 * one row, never pane by pane (Raz, 2026-12-13). Measured on the 5440px crop. */
const GLASS_TOP = 0.0072
const GLASS_BOTTOM = -0.0004
const CORE = { left: 0.263, right: 0.4435 }
export function glassPath(f: number) {
  const top = 17 - f
  const n = 48
  const xs = Array.from({ length: n + 1 }, (_, i) => CORE.left + ((CORE.right - CORE.left) * i) / n)
  const upper = xs.map((x) => `${x.toFixed(4)} ${(slabY(top, x) + GLASS_TOP).toFixed(4)}`)
  const lower = [...xs].reverse().map((x) => `${x.toFixed(4)} ${(slabY(top + 1, x) + GLASS_BOTTOM).toFixed(4)}`)
  return `M${upper.join(" L")} L${lower.join(" L")} Z`
}

/** Where the camera flies to: the floor at the column nearest the camera. */
export const floorCentre = (f: number) => {
  const x = 0.3502
  return { x, y: (slabY(17 - f, x) + slabY(18 - f, x)) / 2 }
}

/** The 5440px crop of the tower laid over the 3200px still, so the push in
 * stays sharp (`public/tower/tower-hi.webp`), as fractions of the still. */
export const TOWER_HI = { left: 0.225, top: 0.0501, width: 0.2599, height: 0.7305 }
