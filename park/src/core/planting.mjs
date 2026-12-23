import {ctx} from './scene-context.mjs'
const {cos, sin} = Math

export const C = ['#332449', '#634778', '#9974a2', '#ecd1a5', '#fff1c4', '#4cd6c5', '#ffb845', '#ff7583']

export function plant(x, y, z, r, hue = 0) {
  const {put, beam} = ctx,
    inks = [['#245656', '#47a67c', '#aace60'], ['#214459', '#26737c', '#75d9b4'], ['#663561', '#be5781', '#faa874']][hue]
  beam([x, y, z], [x, y + r * 1.6, z], r * 0.1, '#604457')
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4 + x
    put(
      'stone',
      x + cos(a) * 0.38 * r,
      y + r * (1.34 + i * 0.14),
      z + sin(a) * 0.38 * r,
      r * 0.24,
      r * (0.66 + 0.06 * i),
      r * 0.32,
      inks[i % 3],
      0,
      a,
      0.85 - i * 0.09,
    )
  }
  put('seed', x, y + 2.8 * r, z, 0.15 * r, 0.26 * r, 0.15 * r, C[6], 0, 0, 0, true)
}
