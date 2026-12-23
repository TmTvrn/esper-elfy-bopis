// The street-size Drizzle Bead, opened up again so shelf-figures.mjs can thin it to shelf size.
import * as T from 'three'
import {FIGURES} from '../../assets/figures.bin.mjs'
const lin = v => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))

export function drizzle() {
  const {data, q, nv, nt} = FIGURES.find(f => f.slug === 'drizzle_bead')
  const raw = Uint8Array.from(atob(data), c => c.charCodeAt(0)),
    P = new Int16Array(raw.buffer, 0, nv * 3),
    I = new Uint16Array(raw.buffer, nv * 6, nt * 3),
    C = raw.subarray(nv * 6 + nt * 6)
  const pos = new Float32Array(nt * 9),
    col = new Float32Array(nt * 9)
  for (let t = 0; t < nt; t++)
    for (let k = 0; k < 3; k++)
      for (let a = 0; a < 3; a++) {
        pos[t * 9 + k * 3 + a] = P[I[t * 3 + k] * 3 + a] * q
        col[t * 9 + k * 3 + a] = lin(C[t * 3 + a] / 255)
      }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(pos, 3))
  g.setAttribute('color', new T.BufferAttribute(col, 3))
  return g
}
