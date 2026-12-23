// Shared kit of the High Orchard displays: the stone and leaf palette, light shafts, floor pools, contact shadows and sun dapples,
// downlight cans and the looped ornamental plant.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../../core/scene-context.mjs'
import {tau} from '../../../core/math.mjs'

export const FY = 12.08 // Attic floor finish

export const STONE = ['#e6d8bb', '#d6c39f', '#c8b189', '#ddcba8'],
  BRASS = '#d9a93c',
  DKGREEN = '#1f4d3b',
  LEAF = '#2f7d57',
  LEAF2 = '#4e9a4f',
  COPPER = '#bb6a3b',
  AMBER = '#ffb845'
export const MOSS = ['#8fb23a', '#6f9a2f', '#a5c443'],
  BEAD = ['#f5c92e', '#ea6fa0', '#6ec6ea', '#ffffff', '#ff8a3c']
export const CLAY = ['#8fb035', '#e0566a', '#3d5fd0', '#f0962a', '#8a56c0', '#35b8b0', '#a8c940', '#f06a5a'] // Mudberry lettering, left to right
export const BRICK = ['#e0a96a', '#c9854a', '#d9b47c', '#b8693a', '#ecc48b']

// Orientation from two plan-space directions (local X, local Y); the third axis follows the right-hand rule.
export const add = (name, m) => ctx.groups[name].add(m)

// Translucent light volume between two plan points; a is the wide end.
export function shaft(name, a, b, r1, r2, c, op) {
  const A = V(...a),
    B = V(...b),
    d = A.clone().sub(B),
    m = new T.Mesh(
      new T.CylinderGeometry(r1, r2, d.length(), 20, 1, true),
      new T.MeshBasicMaterial({
        color: c,
        transparent: true,
        opacity: op,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
      }),
    )
  m.position.copy(A.clone().add(B).multiplyScalar(0.5))
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
  add(name, m)
}
let poolMat

function pool() {
  if (poolMat) return poolMat
  const cv = document.createElement('canvas')
  cv.width = cv.height = 128
  const a = cv.getContext('2d'),
    g = a.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,200,120,0.8)')
  g.addColorStop(0.5, 'rgba(255,170,90,0.3)')
  g.addColorStop(1, 'rgba(255,140,60,0)')
  a.fillStyle = g
  a.fillRect(0, 0, 128, 128)
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  return (poolMat = new T.MeshBasicMaterial({
    map: t,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  }))
}
const disc = new T.CircleGeometry(1, 24)
let shadowMatCache

function contactShadowMat() {
  if (shadowMatCache) return shadowMatCache
  const cv = document.createElement('canvas')
  cv.width = cv.height = 64
  const a = cv.getContext('2d'),
    g = a.createRadialGradient(32, 32, 2, 32, 32, 31)
  g.addColorStop(0, 'rgba(11,31,26,0.44)')
  g.addColorStop(0.52, 'rgba(11,31,26,0.22)')
  g.addColorStop(1, 'rgba(11,31,26,0)')
  a.fillStyle = g
  a.fillRect(0, 0, 64, 64)
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  return (shadowMatCache = new T.MeshBasicMaterial({
    map: t,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  }))
}

// Build a single batched mesh of soft painted floor contact shadows in garden2.
export function addContactShadows(quads) {
  const pos = [],
    uv = []
  for (const [x, z, rx, rz, y = FY + 0.009] of quads) {
    const a = [x - rx, y, -(z - rz)],
      b = [x + rx, y, -(z - rz)],
      c = [x + rx, y, -(z + rz)],
      d = [x - rx, y, -(z + rz)]
    pos.push(...a, ...b, ...c, ...a, ...c, ...d)
    uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  add('garden2', new T.Mesh(g, contactShadowMat()))
}

// Build a single batched mesh of soft diagonal skylight sunlight bars across the green atrium floor.
export function addSunDapples(slats) {
  const pos = []
  for (const [x0, x1, z, w, skew, y = FY + 0.014] of slats) {
    const a = [x0, y, -(z - w / 2)],
      b = [x1, y, -(z - w / 2 + skew)],
      c = [x1, y, -(z + w / 2 + skew)],
      d = [x0, y, -(z + w / 2)]
    pos.push(...a, ...b, ...c, ...a, ...c, ...d)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  add(
    'garden2',
    new T.Mesh(
      g,
      new T.MeshBasicMaterial({
        color: '#ffe48c',
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    ),
  )
}

// Warm pool on the floor (flat) or the wall (facing west when wall is set).
export function glow(x, y, z, r, wall) {
  const m = new T.Mesh(disc, pool())
  m.position.copy(V(x, y, z))
  m.scale.setScalar(r)
  if (wall) m.rotation.y = -Math.PI / 2
  else m.rotation.x = -Math.PI / 2
  add('night2', m)
}

export function spot(from, to, power, angle, range, color = '#ffc98a') {
  const s = new T.SpotLight(color, power, range, angle, 0.6, 2)
  s.position.copy(V(...from))
  s.target.position.copy(V(...to))
  add('night2', s)
  add('night2', s.target)
}

// Downlight can with a cone of light (night only) falling on a target.
export function can(x, y, z, tx, ty, tz, power, r = 0.55) {
  const {put, beam} = ctx
  put('round', x, y, z, 0.11, 0.13, 0.11, BRASS)
  put('seed', x, y - 0.1, z, 0.07, 0.05, 0.07, '#fff1c4', 0, 0, 0, true)
  const A = V(x, y - 0.1, z),
    B = V(tx, ty, tz),
    d = A.clone().sub(B)
  const m = new T.Mesh(
    new T.CylinderGeometry(0.06, r, d.length(), 16, 1, true),
    new T.MeshBasicMaterial({
      color: '#ffd9a0',
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
    }),
  )
  m.position.copy(A.clone().add(B).multiplyScalar(0.5))
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
  add('night2', m)
  spot([x, y - 0.1, z], [tx, ty, tz], 22, 0.5, 9)
}
export const blk = (x, y0, z, w, h, d, c, ry = 0) => ctx.put('box', x, y0 + h / 2, z, w, h, d, c, 0, ry, 0)

// A looped scroll leaf (Stillgrove bonsai, Mudberry pot plant): a flat ribbon loop on a stalk, with amber beads on the rim.
export function scrollPlant(x, y, z, s, c1, c2, beads = true, turn = 0) {
  const {tube, put, beam} = ctx
  tube(
    [[x, y, z], [x + 0.05 * s * cos(turn), y + 0.55 * s, z + 0.05 * s * sin(turn)], [x - 0.05 * s, y + 1.1 * s, z]],
    0.035 * s,
    '#a4742f',
    false,
    true,
  )
  for (let k = 0; k < 3; k++) {
    const a = turn + (k * tau) / 3 + 0.4,
      top = y + (0.85 + 0.2 * k) * s
    const cx = x + cos(a) * 0.35 * s,
      cz = z + sin(a) * 0.35 * s
    const pts = [
      [x, top - 0.1 * s, z],
      [x + cos(a) * 0.35 * s, top + 0.1 * s, z + sin(a) * 0.35 * s],
      [x + cos(a) * 0.7 * s, top + 0.5 * s, z + sin(a) * 0.7 * s],
      [x + cos(a) * 0.45 * s, top + 0.75 * s, z + sin(a) * 0.45 * s],
      [x + cos(a + 0.5) * 0.15 * s, top + 0.45 * s, z + sin(a + 0.5) * 0.15 * s],
      [x + cos(a) * 0.35 * s, top + 0.2 * s, z + sin(a) * 0.35 * s],
    ]
    tube(pts, 0.055 * s, k % 2 ? c1 : c2, false, true)
    if (beads) for (const p of [2, 3]) put('seed', ...pts[p], 0.05 * s, 0.05 * s, 0.05 * s, AMBER, 0, 0, 0, true)
  }
}
