// Two paintings of the Diggings, fitted to real things: the sand of the Fossil Dig tray and the slate wall of Understone.
import {skin} from '../style/painted-surfaces.mjs'
import {hero} from '../core/lean-builder-flat.mjs'
import {LANDS} from '../core/lands.mjs'

/** Fossil Dig: one slab of sandstone fills the tilted tray; the coiled shell lies in its middle, under the arch of the neck. T is the tray's own slope, K its scale. */
export function digSand(T, w, d) {
  const U = 1,
    W = d / w,
    mu = 0.68,
    mv = 0.325 // the shell's place in the painting
  skin('02-01', {name: 'Fossil Dig, tray'}, s =>
    s.sheet((u, v) => T(u * w, v * d, 0.009), {
      nu: 20,
      nv: 10,
      U,
      V: W,
      u0: mu - 1.2 / w,
      v0: mv - 0.4 / w,
      shade: (u, v) => 1.25 * (0.62 + 0.38 * Math.min(1, 9 * Math.min(u, 1 - u), 5 * Math.min(v, 1 - v))),
    }),
  )
}

/** Understone: banded slate set into the recess behind the counter, in a sawn frame. Front looks south. */
export function slateWall(x0, x1, y0, y1, z) {
  const w = x1 - x0,
    h = y1 - y0,
    x = (x0 + x1) / 2,
    y = (y0 + y1) / 2,
    F = 0.075,
    OAK = [LANDS.dig.metal[1], '#4a3a34']
  skin('03-03', {name: 'Understone, slate wall'}, s =>
    s.panel(w - F, h - F, x, y, z - 0.02, {
      size: 2.35,
      u0: 0.12,
      v0: 0,
      nu: 8,
      nv: 10,
      shade: (u, v) => 1.7 * (0.55 + 0.45 * Math.min(1, 5 * Math.min(u, 1 - u), 4 * Math.min(v, 1 - v))),
    }),
  )
  hero('Understone · slate frame', 'props0', b => {
    for (const s of [-1, 1]) {
      b.chamfer(F, h, 0.12, x + (s * (w - F)) / 2, y, z - 0.05, {c: OAK, r: 0.02})
      b.chamfer(w, F, 0.13, x, y + (s * (h - F)) / 2, z - 0.055, {c: OAK, r: 0.02})
    }
  })
}
