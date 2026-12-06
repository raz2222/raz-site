/* The dusk render is 2688x1520 and the drone clip's first frame is that same
 * render, so these are measured off it: the facade's outer edges, the top of
 * floor 17 and the top of the lobby, as a share of the frame. The seventeen
 * slabs between those two lines are evenly spaced (61.5px apart in the
 * render), so one division puts every band on a real floor. Replacing the
 * render or the clip means re-measuring this. */
export const TOWER = { left: 0.1183, right: 0.2827, top: 0.0987, bottom: 0.7862 }
