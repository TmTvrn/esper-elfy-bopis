// What stands in the shop windows of style/walls.mjs. Every land tells its own short stories, cut from paper and built small:
// light papers at the back, darker ones towards the glass, one hero in the middle, and nobody sees the lamp.
//   scene(b,land,n,{hw,y0,top,move})   n counts the windows of a land; from the fourth on a story goes on or changes color
// hw is half the width inside the frame, y0 the stage, top the crown. Everything stays between z -.045 and -.28.
// move(x,y,z,build,step) is given to one window of a land: that piece moves, slowly. Without it the same piece stands still.
import {PI} from '../core/prop-kit.mjs'
import {flat, disc, cutAt} from './shop-window-paper.mjs'
import {STORY} from './shop-window-stories.mjs'

// which story, and which time it is told. Where a post or a board stands before a window, the plan of that wall decides.
const ORDER = {star: [[2, 0], [0, 1], [1, 0], [0, 0]], market: [[1, 0], [0, 0], [2, 0]]}
const pick = (land, n) => (ORDER[land] ? ORDER[land][n % ORDER[land].length] : [n % STORY[land].length, Math.floor(n / STORY[land].length)])
export const STORIES = Object.fromEntries(Object.entries(STORY).map(([k, v]) => [k, v.length]))
// a coin seen from the front needs only its face
const faces = b => {
  const {cyl} = b
  b.cyl = (r, h, x, y, z, o = {}) =>
    o.rx === PI / 2 && h <= 0.05 && !o.ry && !o.r2 && !o.glass
      ? flat(
          b,
          disc(r, o.n || 10).map(([u, v]) => [u, v * (o.s?.[2] ?? 1)]),
          z - h / 2,
          o.c,
          x,
          y,
          0,
          !!o.glow,
        )
      : cyl(r, h, x, y, z, o)
  return b
}

/** Draws window n of a land; n counts on through all its windows, so neighbours differ. */
export function scene(b, land, n, w) {
  const [i, k] = pick(land, n)
  cutAt(w)
  STORY[land][i](faces(b), {...w, move: k ? null : w.move}, k)
}
