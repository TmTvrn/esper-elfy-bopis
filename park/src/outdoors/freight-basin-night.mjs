// Freight Basin after dark: pools of warm light, the lighthouse sweep and lit windows.
import {ctx, V, cos, sin} from '../core/scene-context.mjs'
import * as T from 'three'
import {QY, Z0, WY, X1, OFX, OFZ, LHX, LHZ, Z1, HX, HZ, put, MINT, CORAL, AMB} from './freight-basin-kit.mjs'
import {tau} from '../core/math.mjs'

// ---------------------------------------------------------------- night: pools of warm light, a swept beam, glow on the water
export function night() {
  ctx.group('nightBasin')
  const mat = new T.MeshBasicMaterial({
    color: '#ffb35c',
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    blending: T.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -6,
  })
  const matM = new T.MeshBasicMaterial({
    color: '#8fe3cf',
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    blending: T.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -6,
  })
  const disc = new T.CircleGeometry(1, 24)
  const pool = (x, y, z, r, m = mat) => {
    const o = new T.Mesh(disc, m)
    o.rotation.x = -Math.PI / 2
    o.position.copy(V(x, y, z))
    o.scale.setScalar(r)
    ctx.groups.nightBasin.add(o)
  }
  for (const x of [-146.5, -137, -127.5, -120]) {
    pool(x, QY + 0.03, Z0 - 0.6 + 1, 3.2)
    pool(x, WY + 0.2, Z0 + 4.5, 3.4)
  }
  for (const z of [92.2, 102.5, 109]) {
    pool(X1 + 1.4, QY + 0.03, z, 3)
    pool(X1 - 4.5, WY + 0.2, z, 3.2)
  }
  pool(OFX - 4.5, 0.1, OFZ, 5.2)
  pool(OFX, 0.1, OFZ, 6.5)
  pool(LHX, 3, LHZ, 4.2)
  pool(LHX, WY + 0.2, Z1 - 3, 7, mat)
  pool(HX, WY + 0.2, HZ, 18, matM)
  for (const [x, z] of [[-123.5, 117], [-118.5, 117], [-123.7, 131], [-117.6, 131]])
    pool(x, WY + 0.2, z, 2.2, x < -120 ? mat : matM)
  pool(-114.95, 3, Z1 + 6.2, 3, matM)
  // lighthouse sweeps: two faint additive wedges, one over the sea, one across the basin and the hull
  for (const a of [1.35, 1.35 + Math.PI]) {
    const g = new T.ConeGeometry(3.4, 24, 12, 1, true).translate(0, -12, 0)
    const o = new T.Mesh(
      g,
      new T.MeshBasicMaterial({
        color: '#ffd9a0',
        transparent: true,
        opacity: 0.05,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
      }),
    )
    o.position.copy(V(LHX, 15.2, LHZ))
    o.rotation.set(0, a, Math.PI / 2)
    ctx.groups.nightBasin.add(o)
  }
  // glowing window panes at the harbour office and the reed tips (lit instances)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8 + tau / 16
    put('box', OFX + 3.3 * cos(a), 2.42, OFZ + 3.3 * sin(a), 0.04, 0.8, 0.9, '#f2b56c', 0, a, 0, true)
  }
  put('box', OFX - 3.365, 2.1, OFZ, 0.02, 0.84, 1.0, '#ffb35c', 0, 0, 0, true)
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 7
    put('seed', HX + 17.5 * cos(a), WY + 0.2, HZ + 14.5 * sin(a), 0.12, 0.1, 0.12, i % 2 ? MINT : CORAL, 0, 0, 0, true)
  }
  const pl = [
    [LHX, 18, LHZ, AMB, 1.6, 60],
    [OFX, 5.5, OFZ, '#ffb35c', 1.1, 28],
    [-132, 2.5, Z0 - 0.6, '#ffb35c', 0.9, 36],
    [-113, 4.4, Z1 - 6.5, '#ffb35c', 0.8, 22],
  ]
  for (const [x, y, z, c, i, d] of pl) {
    const p = new T.PointLight(c, i, d, 2)
    p.position.copy(V(x, y, z))
    ctx.groups.nightBasin.add(p)
  }
}
