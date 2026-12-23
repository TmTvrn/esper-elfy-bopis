// Front walk: the two open shop windows in the rock beside the arch.
import {addScaled} from '../core/points.mjs'
import {cos, sin} from '../core/scene-context.mjs'
import {pi, gold, honey, light, bronze, ink, deep, teal, mint, pearl, up, seams} from './front-walk-palette.mjs'
import {tau} from '../core/math.mjs'

export function buildFrontWalkWindows({oval, blade, pipe, cutBox, quad, lantern, tone, tri, boxSet, jewel, rocketToy, eye, lathe}) {
  // Finned, brass-shod express used both in the window demonstration and in the child's arms.
  function engine(x, y, z, r, body = teal) {
    const p = (a, b, c = 0) => [x + r * a, y + r * b, z + r * c]
    oval(p(0, 0), 0.54 * r, 0.19 * r, 0.205 * r, body, mint, 9)
    oval(p(0, -0.14), 0.54 * r, 0.056 * r, 0.2 * r, ink, bronze, 7)
    for (const s of seams) {
      for (let i = -1; i < 2; i++) {
        oval(p(0.15 + 0.14 * i, 0.02, s * 0.183), 0.088 * r, 0.092 * r, 0.037 * r, gold, light, 6)
        oval(p(0.15 + 0.14 * i, 0.024, s * 0.206), 0.053 * r, 0.072 * r, 0.024 * r, '#ff5965', light, 6)
      }
      blade(p(-0.28, 0.13, s * 0.09), p(0.42, 0.34, s * 0.24), [0.076 * r, -0.084 * r, s * 0.028 * r], teal, mint, [
        0,
        0.033 * r,
        -0.045 * r,
      ])
      pipe([p(-0.47, -0.065, s * 0.11), p(-0.19, -0.11, s * 0.2), p(0.42, -0.11, s * 0.18)], 0.018 * r, honey, 4)
    }
    oval(p(-0.25, 0.069), 0.196 * r, 0.121 * r, 0.201 * r, ink, '#206799', 7)
    oval(p(-0.49, 0.01), 0.1 * r, 0.135 * r, 0.132 * r, gold, honey)
    oval(p(-0.535, 0.018, -0.052), 0.084 * r, 0.094 * r, 0.093 * r, light, pearl)
  }
  function parcel(p, w, c) {
    const [x, y, z] = p
    cutBox(p, w, w * 0.73, w * 0.76, c)
    cutBox(p, w * 0.16, w * 0.746, w * 0.78, honey)
    cutBox(p, w * 1.014, w * 0.113, w * 0.785, gold)
    for (const s of seams)
      blade([x, y, z - w * 0.406], [x + s * w * 0.27, y, z - w * 0.41], [0, w * 0.12, 0], honey, pearl, [0, 0, -w * 0.025])
  }
  // Two open shop windows nested in the existing rock line. Neither counter projects onto the crossing to parking.
  for (const s of seams) {
    const X = s * 9.83,
      Z = -17.98
    const at = (u, h, v = 0) => [X + u, h, Z + v]
    // Warm sunlit amber interior back-panel + dark frame recess.
    cutBox(at(0, 1.78, 1.07), 5.72, 3.58, 0.24, '#652d46')
    quad(
      at(-2.68, 1.04, 0.86),
      at(2.68, 1.04, 0.86),
      at(2.68, 3.16, 0.86),
      at(-2.68, 3.16, 0.86),
      '#9b4338',
      '#9b4338',
      '#f8aa4c',
      '#f8aa4c',
    )
    for (const e of seams) {
      cutBox(at(e * 2.82, 1.75, 0.25), 0.26, 3.52, 1.94, bronze)
      cutBox(at(e * 2.82, 1.5, -0.74), 0.135, 3.04, 0.14, honey)
      // Wrought-brass angled awning brackets & hanging warm amber corner lanterns under each awning.
      pipe([at(e * 2.78, 2.55, -0.72), at(e * 2.78, 3.15, -1.04)], 0.042, gold, 4)
      pipe([at(e * 2.62, 3.34, -1.02), at(e * 2.62, 2.98, -1.02)], 0.018, bronze, 3)
      lantern(at(e * 2.62, 2.78, -1.02), 0.34)
    }
    // Crisp cream-butter & coral-red striped awning with dark underside soffit and brass valance.
    quad(at(-2.98, 3.92, 0.96), at(2.98, 3.92, 0.96), at(2.98, 3.32, -1.04), at(-2.98, 3.32, -1.04), '#3f1f3e')
    for (let i = 0; i < 11; i++) {
      const u = (i - 5) * 0.548,
        c = i % 2 ? '#ffdf9e' : '#eb4d4b'
      const corners = [at(u - 0.27, 4.01, 1), at(u + 0.27, 4.01, 1), at(u + 0.27, 3.38, -1.08), at(u - 0.27, 3.38, -1.08)]
      quad(...corners, c, c, tone(c, 1.18), tone(c, 1.18))
      const [, , a, b] = corners,
        m = at(u, 3.1, -1.08)
      quad(a, b, addScaled(b, up, -0.18), addScaled(a, up, -0.18), c)
      tri(addScaled(a, up, -0.18), addScaled(b, up, -0.18), m, c, c, honey)
      pipe([addScaled(b, up, -0.18), m, addScaled(a, up, -0.18)], 0.024, honey, 4)
    }
    pipe([at(-3.02, 3.4, -1.08), at(3.02, 3.4, -1.08)], 0.052, honey)
    cutBox(at(0, 0.52, 0.18), 5.68, 1.04, 1.24, bronze)
    for (let y of [0.09, 0.98, 2.98]) cutBox(at(0, y, -0.47), 5.64, 0.105, 0.25, honey)
    for (let j = 0; j < 4; j++) {
      const u = (j - 1.5) * 1.36
      // Framed recessed shadowbox display bays along the lower counter plinth.
      cutBox(at(u, 0.52, -0.46), 1.28, 0.75, 0.11, gold)
      cutBox(at(u, 0.52, -0.485), 1.16, 0.63, 0.1, j % 2 ? '#421a6e' : '#144a62')
      if (s < 0) {
        boxSet(at(u, 0.52, -0.54), 0.98, 0.5, 0.08, j % 2 ? '#322866' : '#205468', j % 2 ? '#ff7c4c' : mint)
        engine(...at(u, 0.49, -0.64), 0.82, j % 2 ? '#e3485a' : teal)
      } else {
        parcel(at(u, 0.54, -0.58), 0.58, j % 2 ? teal : '#b347a0')
        jewel(at(u, 0.54, -0.82), 0.055, light)
      }
    }
    if (s < 0) {
      // Illuminated upper back shelves stocked with tiny readable rockets, boxes and star globes.
      for (const sy of [1.85, 2.42]) {
        cutBox(at(0.92, sy, 0.64), 3.05, 0.07, 0.38, gold)
        for (let k = 0; k < 5; k++) {
          const ux = -0.28 + k * 0.58
          if (k % 3 === 0) rocketToy(at(ux, sy + 0.04, 0.58), 0.48, k % 2 ? teal : '#ff5872', honey)
          else if (k % 3 === 1) boxSet(at(ux, sy + 0.22, 0.6), 0.42, 0.34, 0.22, '#8235a8', honey)
          else oval(at(ux, sy + 0.2, 0.58), 0.15, 0.19, 0.15, '#35dfcb', light, 6)
        }
      }
      // Giant grinning turquoise 3-eyed windup conductor with brass shoulder windup key & uniform coat.
      const head = at(-1.15, 2.26, -0.26)
      oval(at(-1.16, 1.42), 0.56, 0.74, 0.52, '#7c296b', '#d94668')
      // Brass uniform belt, lapels, collar and twin shoulder epaulets.
      cutBox(at(-1.16, 1.38, -0.52), 0.14, 0.58, 0.08, honey)
      for (const e of seams) {
        oval(at(-1.16 + e * 0.48, 1.74, -0.16), 0.2, 0.1, 0.16, gold, light, 6)
        jewel(at(-1.16 + e * 0.18, 1.52, -0.54), 0.048, light)
        jewel(at(-1.16 + e * 0.18, 1.28, -0.54), 0.048, honey)
      }
      // Iconic giant gleaming brass windup key jutting out to the conductor's left.
      pipe([at(-1.62, 1.72, -0.22), at(-2.22, 1.84, -0.28)], 0.072, gold, 6)
      for (const e of seams) {
        const kLoop = Array.from({length: 11}, (_, i) =>
          at(-2.26 - 0.22 * cos((i * tau) / 10), 1.84 + e * 0.24 + 0.22 * sin((i * tau) / 10), -0.28),
        )
        pipe(kLoop, 0.054, honey, 5)
      }
      oval(head, 0.95, 0.6, 0.62, '#11a8ac', mint, 12)
      for (const j of [-1, 0, 1]) {
        const p = addScaled(head, [j * 0.46, 0.1 - j * j * 0.07, -0.55 + 0.11 * j * j])
        oval(p, 0.228, 0.246, 0.115, light, pearl)
        eye(addScaled(p, [0.023, 0, -0.088]), 0.128)
      }
      // Wide cheerful grinning mouth with bright cream tooth strip.
      pipe([at(-1.68, 2.01, -0.69), at(-1.39, 1.88, -0.75), at(-1.08, 1.86, -0.76), at(-0.74, 2.03, -0.69)], 0.058, ink)
      pipe([at(-1.58, 1.98, -0.72), at(-1.36, 1.9, -0.77), at(-1.09, 1.89, -0.78), at(-0.82, 2, -0.72)], 0.03, pearl)
      lathe(head, [[0.45, 0.68, 0.52, deep], [0.54, 0.76, 0.62, honey], [0.79, 0.85, 0.6, '#a73878'], [0.93, 0, 0, '#f4326c']])
      jewel(at(-1.15, 2.96, -0.84), 0.128, mint)
      for (const e of seams) {
        pipe([at(-1.13 + e * 0.37, 1.55), at(-1.09 + e * 0.74, 1.33, -0.4), at(-0.8 + e * 0.62, 1.56, -0.8)], 0.126, teal)
        oval(at(-0.8 + e * 0.62, 1.56, -0.8), 0.19, 0.16, 0.162, honey, light)
      }
      // Gleaming brass hand crank & miniature curved track supporting a 3-car colorful express display.
      pipe([at(-0.18, 1.56, -0.8), at(0.13, 1.56, -0.8), at(0.13, 1.28, -0.8), at(0.44, 1.28, -0.8)], 0.076, gold)
      jewel(at(0.44, 1.28, -0.8), 0.1, light)
      pipe([at(0.18, 1.12, -0.36), at(1.3, 1.12, -0.52), at(2.58, 1.12, -0.32)], 0.045, honey, 5)
      engine(...at(0.96, 1.44, -0.44), 1.48, teal)
      engine(...at(2.14, 1.42, -0.34), 1.18, '#e5456f')
      oval(at(1.62, 1.4, -0.39), 0.3, 0.17, 0.17, '#ffae34', light, 7)
    } else {
      // Illuminated dark-navy oval mascot/parcel seal sign above the right pickup clerk.
      cutBox(at(-1.15, 2.58, 0.32), 1.72, 0.84, 0.12, gold)
      cutBox(at(-1.15, 2.58, 0.26), 1.54, 0.68, 0.12, deep)
      oval(at(-1.15, 2.58, 0.18), 0.28, 0.22, 0.06, honey, light, 8)
      for (const e of seams) blade(at(-1.15 + e * 0.22, 2.58, 0.18), at(-1.15 + e * 0.66, 2.66, 0.16), [0, 0.09, 0], gold, light)
      jewel(at(-1.15, 2.58, 0.14), 0.08, mint)
      // Cheerful pickup clerk handing a star-ribboned gift parcel across the counter.
      oval(at(-1, 1.41, 0.01), 0.46, 0.64, 0.38, '#2c558e', '#65c7d6')
      oval(at(-1, 2.05, -0.13), 0.56, 0.5, 0.44, '#c55ba0', '#ffa890')
      for (const e of seams) {
        eye(at(-1 + e * 0.21, 2.11, -0.55), 0.108)
        pipe([at(-1 + e * 0.18, 2.45, -0.12), at(-1 + e * 0.34, 2.66, -0.16)], 0.032, honey, 4)
        jewel(at(-1 + e * 0.34, 2.66, -0.16), 0.062, mint)
        pipe([at(-1 + e * 0.34, 1.59), at(-0.68 + 0.49 * e, 1.54, -0.68)], 0.084, '#df68aa')
      }
      parcel(at(-0.67, 1.56, -0.69), 0.68, teal)
      // Three-tier slatted wooden gift-basket shelf unit brimming with nested ring-handled baskets.
      for (const [row, sy] of [1.14, 1.84, 2.48].entries()) {
        cutBox(at(1.22, sy - 0.04, 0.24), 2.62, 0.07, 0.68, bronze)
        for (let j = 0; j < 3; j++) {
          const u = 0.28 + j * 0.86
          const stacks = row === 0 ? 3 : 2
          for (let i = 0; i < stacks; i++) {
            const y = sy + 0.04 + i * 0.125
            lathe(at(u, y, 0.18), [[0, 0.21, 0.19, bronze], [0.22, 0.31, 0.24, honey], [0.25, 0.33, 0.27, light]], 7)
          }
          pipe(
            Array.from({length: 9}, (_, i) => at(u + 0.27 * cos((i * pi) / 8), sy + 0.38 + 0.31 * sin((i * pi) / 8), 0.18)),
            0.03,
            honey,
            4,
          )
        }
      }
    }
  }
  return {engine, parcel}
}
