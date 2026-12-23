// Four of Local Astra's paintings outdoors: embossed copper round the Tanglefin's hull, quay timber on the freight
// wharf, the wake terrazzo on the ferry landing and forest canvas with the VEYR Scout family.
import * as T from 'three'
import {skin} from '../style/painted-surfaces.mjs'
import {PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {addStillModel} from '../core/place-model.mjs'
import {LANDS} from '../core/lands.mjs'

/** 02-08. A girdle 2.2 m high on both flanks, from the stern hoop (x -11.6) to the bow hoop (8.72), under the lit rounds
 *  and over the strakes, so the hoops and ports frame it. Same hull maths as tanglefin.mjs (P.W, surf are passed in). */
export function tanglefinBand(P, surf) {
  if (!/Hover|Water/.test(P.name)) return
  const X0 = -11.45,
    X1 = 8.6,
    LO = -1.16,
    HI = 1.06,
    OFF = 0.075,
    size = 2.4
  const at = (x, y, side, d) => {
    const s = surf(x, y, side)
    return P.W([x + s.n[0] * d, y + s.n[1] * d, s.z + s.n[2] * d])
  }
  skin('02-08', {name: P.name + ', hull band', group: P.name, both: true}, S => {
    for (const side of [-1, 1])
      S.sheet((u, v) => at(X0 + (X1 - X0) * (side > 0 ? 1 - u : u), LO + (HI - LO) * v, side, OFF), {
        nu: 72,
        nv: 6,
        U: (X1 - X0) / size,
        V: (HI - LO) / size,
        u0: side > 0 ? 0 : 0.45,
        v0: 0.04,
        shade: (u, v) => 0.95 + 0.3 * v,
      })
  })
  for (const side of [-1, 1])
    for (const [y, r] of [[HI, 0.085], [LO, 0.07]])
      P.tube(
        Array.from({length: 25}, (_, i) => {
          const x = X0 + ((X1 - X0) * i) / 24,
            s = surf(x, y, side)
          return [x + s.n[0] * 0.1, y + s.n[1] * 0.1, s.z + s.n[2] * 0.1]
        }),
        () => r,
        () => new T.Color('#c99a4a'),
        {seg: 5, step: 1.2},
      )
}

/** 04-02. Plank and iron over the wharf's timber decks, planks along each quay (20 cm, 1.6 m to a painting). The painted
 *  keep-back lines stay bare. Same frame as quay() in basin.mjs: the south deck runs along x, the east deck along z. */
export function quayTimber({X0, X1, Z0, Z1, QY}) {
  const y = QY + 0.0165,
    size = 1.6,
    L = X1 - X0
  skin('04-02', {name: 'freight wharf, timber', group: 'Site'}, S => {
    S.floor(L, 1.2, X0 + L / 2, y, Z0 - 1.8, {size, v0: 0.42}) // inland of the keep-back line
    S.floor(L, 0.82, X0 + L / 2, y, Z0 - 0.5, {size, v0: 0.06}) // water side, with the iron strake along the edge
    const n = Z1 - (Z0 + 4)
    S.floor(n, 1.04, X1 + 1.22, y, Z0 + 4 + n / 2, {size, ry: PI / 2, v0: 0.06}) // east deck, outboard of its line
    S.floor(n, 0.36, X1 + 0.22, y, Z0 + 4 + n / 2, {size, ry: PI / 2, v0: 0.5})
  })
  // flat iron along every cut edge
  addStillModel('Freight wharf · iron edges', 'Site', b => {
    for (const z of [Z0 - 2.4, Z0 - 1.2, Z0 - 0.91, Z0 - 0.09]) b.box(L, 0.022, 0.05, X0 + L / 2, y + 0.004, z, {c: '#4a4358'})
    for (const x of [X1 + 0.04, X1 + 0.4, X1 + 0.7, X1 + 1.74])
      b.box(0.05, 0.022, Z1 - Z0 - 4, x, y + 0.004, (Z0 + 4 + Z1) / 2, {c: '#4a4358'})
  })
}

/** 06-05. One painting, once, as a ring of terrazzo round the landing's compass: 11 m across, between two metal strips.
 *  cx, cz, inner come from landing() in lake.mjs; outer stops short of the landing's edges and the boat's lip. */
export function wakeInlay(cx, y, cz, inner) {
  const outer = 5.55,
    hole = inner + 0.08
  skin('06-05', {name: 'ferry landing, wake inlay', group: 'Site', both: true}, s =>
    s.disc(outer, cx, y + 0.012, cz, {up: true, hole, n: 64, shade: 1}),
  )
  addStillModel('Ferry landing · inlay strips', 'Site', b => {
    for (const r of [hole, outer]) b.ring(r, 0.045, cx, y + 0.012, cz, {rx: PI / 2, n: 64, m: 4, c: LANDS.tide.metal})
  })
}

/** 04-03. The family Scout at G07 carries its trail roll across the rear roll hoop (top at x -1, height 2.15 in
 *  art-parking.mjs). P is the car's own (x,z) -> lot frame and k its scale (rig() there). */
export function veyrCanvas(P, k) {
  const W = (x, y, z) => {
    const [X, Z] = P(x, z)
    return [X, y * k, Z]
  }
  const RX = -1,
    RY = 2.36,
    R = 0.18,
    Z0 = -0.56,
    Z1 = 0.56
  skin('04-03', {name: 'VEYR Scouts, canvas roll', both: true}, s => {
    s.sheet(
      (u, v) => {
        const a = v * tau
        return W(RX + R * cos(a), RY + R * sin(a), Z0 + (Z1 - Z0) * u)
      },
      {nu: 2, nv: 12, U: 1.15, V: 1.18, u0: 0.1, v0: 0.05, shade: (u, v) => 1.25 + 0.3 * sin(v * tau)},
    )
    for (const [z, u0] of [[Z0, 0.3], [Z1, 0.6]])
      s.sheet(
        (u, v) => {
          const a = u * tau
          return W(RX + R * v * cos(a), RY + R * v * sin(a), z)
        },
        {nu: 12, nv: 1, U: 1, V: 0.3, u0, v0: 0.4, shade: 0.75},
      )
  })
  addStillModel('VEYR Scouts · roll straps', 'props0', b => {
    for (const z of [Z0 + 0.2, Z1 - 0.2])
      b.bar(
        Array.from({length: 13}, (_, i) => {
          const a = (i / 12) * tau
          return W(RX + (R + 0.01) * cos(a), RY + (R + 0.01) * sin(a), z)
        }),
        0.026,
        {c: '#e0b06a', n: 4, smooth: false},
      )
    for (const z of [Z0, Z1]) b.ball(0.05, ...W(RX, RY, z), {c: '#f0bd55', detail: 0})
  })
}
