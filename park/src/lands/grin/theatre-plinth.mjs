// Floor heights and the low display plinth used by the figure displays.
import {ctx} from '../../core/scene-context.mjs'

// ================================================================================================================
// placement
// ================================================================================================================
export const G = ctx.D.levels['G'] + 0.08,
  L0 = ctx.D.levels['0'] + 0.08

// A low display plinth: top surface at y0+h. Colour, trim colour.
export function plinth(nx, y0, nz, w, d, h, col, trim) {
  ctx.put('box', nx, y0 + h / 2, nz, w, h, d, col, 0, 0, 0, false)
  ctx.put('box', nx, y0 + h + 0.012, nz, w + 0.06, 0.024, d + 0.06, trim, 0, 0, 0, true) // The trim is lit so the plinth edge shows at night
}
