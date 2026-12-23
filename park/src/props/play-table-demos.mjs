// Small demonstrations, within the original play and machine footprints.
// These are static samples. No input bindings, stock counts or prices.
import {ctx, V, cos, sin} from '../core/scene-context.mjs'
import {placeModel} from '../people/sculpted-cast.mjs'
import gamepad from '../../../art-source/shelf-atlas/display-lab/scenery/gamepad.glb?url&inline'
import {tau} from '../core/math.mjs'
const ink = '#231d40',
  plum = '#572c6b',
  cream = '#ffedca',
  teal = '#2ccdc5',
  gold = '#ffc45a',
  red = '#ff4772'

// G1 / island-gamepad. Two Player's original paired climbers from Display Lab,
// each with one half of the heart. The two handsets share one sculpt and texture.
export function twoPlayer(x, y, z) {
  const {group, box, put} = ctx
  const stage = group('fit0')
  box(x, y + 0.436, z + 0.27, 3.83, 0.87, 1.29, plum)
  box(x, y + 0.85, z - 0.155, 3.94, 0.11, 1.52, ink)
  box(x, y + 1.33, z + 0.195, 3.62, 0.94, 0.23, ink)
  for (const s of [-1, 1]) {
    const u = x + 0.874 * s,
      c = s < 0 ? red : teal
    box(u, y + 0.815, z - 0.91, 1.72, 0.067, 0.043, c, 0, 0, 0, true)
    box(u, y + 1.34, z + 0.069, 1.711, 0.826, 0.04, c, 0, 0, 0, true)
    box(u, y + 1.34, z + 0.045, 1.647, 0.759, 0.024, s < 0 ? '#292357' : '#143461', 0, 0, 0, true)
    for (let i = 0; i < 5; i++) {
      const a = u + s * (0.667 - i * 0.326),
        h = y + 1.015 + 0.076 * i
      box(a, h, z + 0.026, 0.254, 0.048, 0.024, c, 0, 0, 0, true)
      if (i === 1) {
        box(a, h + 0.164, z + 0.019, 0.213, 0.181, 0.033, c, 0, 0, 0, true)
        for (const d of [-1, 1]) {
          box(a + d * 0.067, h + 0.05, z + 0.023, 0.054, 0.06, 0.02, cream)
          box(a + d * 0.047, h + 0.168, z - 0.002, 0.036, 0.077, 0.02, ink)
        }
      }
    }
    for (let i = 1; i <= 3; i++)
      box(u - s * (0.806 - 0.039 * i), y + 1.312 + 0.072 * i, z + 0.022, 0.078 * i, 0.073, 0.034, red, 0, 0, 0, true)
    box(u - s * 0.644, y + 1.602, z + 0.022, 0.163, 0.073, 0.034, red, 0, 0, 0, true)
    // Directional speaker to the outside of each player.
    box(x + 1.842 * s, y + 1.314, z + 0.119, 0.172, 0.79, 0.212, plum)
    for (let i = -2; i <= 2; i++) box(x + 1.842 * s, y + 1.304 + i * 0.068, z + 0.008, 0.108, 0.028, 0.027, cream)
    put('post', u, y + 0.929, z - 0.477, 0.404, 0.047, 0.254, c)
    placeModel(stage, 'gamepad', gamepad, V(u, y + 0.953, z - 0.477), [0.764, 0.438, 0.425])
  }
  box(x, y + 0.626, z - 0.845, 1.554, 0.36, 0.112, ink)
  ctx.sign('Two Player', x, y + 0.626, z - 0.906, 1.48, 0.32, ink, 0, cream)
  ctx.sign('Two Player', x, y + 1.33, z + 0.316, 2.19, 0.43, ink, Math.PI, cream)
}

// GX / set-board. The two wheels of the Sector 13 vault show the solution
// from lockworks-feature.js. Preserve the low rim and both approaches.
export function gameNight(x, y, z) {
  const {box, put, beam, sign} = ctx
  for (const s of [-1, 1]) {
    box(x + s * 1.287, y + 0.406, z, 0.15, 0.81, 1.2, plum)
    box(x + s * 1.287, y + 0.057, z, 0.23, 0.111, 1.41, teal)
  }
  box(x, y + 0.812, z, 2.96, 0.135, 1.549, ink)
  box(x, y + 0.892, z, 2.88, 0.045, 1.485, '#2f7382')
  const t = x - 0.697
  put('post', t, y + 0.94, z, 0.507, 0.056, 0.485, plum)
  beam([t, y + 0.94, z], [t, y + 1.56, z], 0.047, gold)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const h = y + 1.114 + i * 0.22,
        a = t + s * (0.452 - 0.171 * i),
        rise = 0.067 * s * (i ? -1 : 1)
      beam([t, h, z], [a, h + rise, z], 0.026, gold)
      beam([a, h + rise, z], [a, h + 0.12 + rise, z], 0.023, gold)
      put('round', a, h + 0.086 + rise, z, 0.097, 0.113, 0.099, i === 0 ? teal : red)
    }
  }
  put('round', t, y + 1.535, z, 0.094, 0.06, 0.091, gold)
  const bx = x + 0.674
  box(bx, y + 0.96, z, 1.18, 0.092, 1.27, plum)
  for (const s of [-1, 1]) {
    const side = z + s * 0.246
    box(bx, y + 1.243, side, 1.04, 0.478, 0.492, ink)
    box(bx, y + 1.49, side, 1.09, 0.058, 0.508, '#ff8b12')
    for (const k of [-1, 1]) {
      const u = bx + k * 0.238
      put('post', u, y + 1.238, z + s * 0.52, 0.197, 0.086, 0.197, gold, Math.PI / 2)
      put('post', u, y + 1.238, z + s * 0.572, 0.159, 0.029, 0.159, plum, Math.PI / 2)
      for (let i = 0; i < 10; i++) {
        const a = (tau * i) / 10
        box(u + 0.18 * sin(a), y + 1.238 + 0.18 * cos(a), z + s * 0.566, 0.012, 0.022, 0.012, ink, 0, 0, -a)
      }
      const digit = k === s ? '1' : '3'
      box(u - 0.033 * s, y + 1.238, z + s * 0.596, 0.023, 0.176, 0.018, cream, 0, 0, 0, true)
      if (digit === '3') for (const j of [-1, 0, 1]) box(u, y + 1.238 + j * 0.078, z + s * 0.596, 0.103, 0.02, 0.018, cream, 0, 0, 0, true)
      else box(u - 0.014 * s, y + 1.309, z + s * 0.596, 0.06, 0.026, 0.018, cream, 0, 0, 0, true)
    }
    const h = y + 0.794,
      v = z + 0.784 * s
    sign('Balance Tree', t, h, v, 1.13, 0.2, ink, s < 0 ? 0 : Math.PI, gold)
    sign('Sector 13', bx, h, v, 1.11, 0.2, ink, s < 0 ? 0 : Math.PI, '#ffaad3')
  }
}

// S6 / soft course. Follow the tracks through a padded tunnel, or use the
// parallel lane of alternating stepping pads. Keep the whole sample on its mat.
export function tumbleYard(x, y, z) {
  const {box, put} = ctx
  box(x, y + 0.059, z, 3.967, 0.118, 3.475, plum)
  box(x, y + 0.127, z, 3.876, 0.036, 3.38, '#82caba')
  const u = x - 0.708
  for (let j = 0; j < 4; j++) {
    const v = z - 0.574 + j * 0.384,
      c = [red, '#ff925c', gold, teal][j]
    for (const s of [-1, 1]) box(u + s * 0.754, y + 0.399, v, 0.262, 0.506, 0.368, c)
    // Separate rolled foam blocks leave the middle hollow on both sides.
    for (let i = 0; i < 9; i++) {
      const a = ((i + 0.5) * Math.PI) / 9
      box(u + 0.754 * cos(a), y + 0.648 + 0.69 * sin(a), v, 0.268, 0.258, 0.368, c, 0, 0, a)
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = x + 1.04 + 0.224 * cos(Math.PI * i),
      v = z - 1.241 + i * 0.622,
      h = [0.11, 0.196, 0.26, 0.196, 0.11][i]
    put('post', a, y + 0.145 + h / 2, v, 0.343, h, 0.294, [gold, red, plum, teal, gold][i])
    for (let j = 0; j < 3; j++)
      put('round', a + 0.123 * cos((tau * j) / 3), y + 0.145 + h, v + 0.123 * sin((tau * j) / 3), 0.051, 0.014, 0.062, cream)
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      put('round', u + (i % 2 ? 0.144 : -0.136), y + 0.151, z + s * (0.891 + 0.286 * i), 0.086, 0.015, 0.12, cream)
    }
}
