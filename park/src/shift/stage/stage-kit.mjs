// What everything on the shift's stage is made of: paints, painted signs, models from the park's kit and its travellers.
import * as T from 'three'
import {geometry, solid, lit, glass} from '../../core/prop-kit.mjs'
import {SPECIES, TINTS, STRIDE} from '../../people/traveller-figures.mjs'
import {walkerMaterial} from '../../people/person-shaders.mjs'

/** A place on the plan (north is +z) as a point in the scene. */
export const V = (x, y, z) => new T.Vector3(x, y, -z)
export const INK = '#142039',
  CREAM = '#fff8e8',
  GOLD = '#ffda85',
  MINT = '#a2f8e5',
  CORAL = '#ff9f7a'
export const mat = (color, o) => new T.MeshStandardMaterial({color, roughness: 0.62, metalness: 0.05, ...o})
const flat = (color, o) => new T.MeshBasicMaterial({color, fog: false, toneMapped: false, ...o})
// Paint for the floor. Park floors carry tiles and rugs up to a hand high, so depth is taken a little nearer the eye:
// the line lies on top of any of them, and walls still hide it.
export const onFloor = (color, o) => {
  const m = flat(color, {side: T.DoubleSide, ...o})
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\nvec4 lifted=projectionMatrix*vec4(mvPosition.xyz*.92,1.);gl_Position.z=lifted.z/lifted.w*gl_Position.w;',
    )
  }
  return m
}
export const onTop = (color, o) => flat(color, {transparent: true, depthTest: false, depthWrite: false, ...o})

export function plate(text, w, h, {bg = CREAM, fg = INK, px = 512, size = 0.62} = {}) {
  const c = document.createElement('canvas')
  c.width = px
  c.height = Math.round((px * h) / w)
  const x = c.getContext('2d')
  x.fillStyle = bg
  x.fillRect(0, 0, c.width, c.height)
  x.fillStyle = fg
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  const words = String(text).split(' '),
    lines = []
  let f = c.height * size
  const fit = n => {
    lines.length = 0
    const per = Math.ceil(words.length / n)
    for (let i = 0; i < words.length; i += per) lines.push(words.slice(i, i + per).join(' '))
  }
  fit(c.height / c.width > 0.45 && words.length > 1 ? Math.min(3, words.length) : 1)
  f = Math.min(f, (c.height * 0.86) / lines.length)
  x.font = `800 ${f}px system-ui`
  const widest = Math.max(...lines.map(l => x.measureText(l).width))
  if (widest > c.width * 0.9) f *= (c.width * 0.9) / widest
  x.font = `800 ${f}px system-ui`
  lines.forEach((l, i) => x.fillText(l, c.width / 2, c.height / 2 + (i - (lines.length - 1) / 2) * f * 1.12))
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: t, toneMapped: false}))
}
const KIT = {solid, glow: lit, glass}

/** A model from the park's kit, ready to move about. Its shape and paint are shared, so nothing here frees them. */
export function piece(name) {
  const g = new T.Group(),
    geo = geometry(name)
  for (const k of ['solid', 'glow', 'glass'])
    if (geo[k]) {
      const m = new T.Mesh(geo[k], KIT[k])
      m.userData.shared = true
      g.add(m)
    }
  g.name = name
  return g
}
/** One of the park's own travellers. walk(seconds, meters a second) moves the legs; pose names are the crowd's. */
const LEGS = ['stand', 'carry', 'look']

export function person(seed, pose = 'stand', crew) {
  const g = new T.Group(),
    sp = SPECIES[seed % SPECIES.length].key,
    tint = new T.Color(crew ? '#ffffff' : TINTS[(seed * 5 + 3) % TINTS.length])
  g.pose = p => {
    if (g.now === p) return g
    g.now = p
    for (const m of [...g.children])
      if (m.userData.body) {
        g.remove(m)
        m.dispose()
      }
    const name = crew ? `crew_${crew}_${p}` : `guest_${sp}_adult_${p}`,
      geo = geometry(name),
      legs = LEGS.includes(p)
    for (const k of ['solid', 'glow', 'glass'])
      if (geo[k]) {
        let q = geo[k],
          mt = KIT[k]
        if (k === 'solid' && legs) {
          q = q.clone()
          g.gait = new T.InstancedBufferAttribute(new Float32Array(3), 3)
          q.setAttribute('aGait', g.gait)
          mt = walkerMaterial
        }
        const m = new T.InstancedMesh(q, mt, 1)
        m.setMatrixAt(0, new T.Matrix4())
        m.setColorAt(0, tint)
        m.userData.shared = true
        m.userData.body = true
        m.frustumCulled = false
        g.add(m)
      }
    g.stride = STRIDE[name] || 0.6
    return g
  }
  g.walk = (d, amount) => {
    if (g.gait) {
      g.gait.setXYZ(0, (d / (2 * g.stride)) % 1, amount, 0)
      g.gait.needsUpdate = true
    }
  }
  return g.pose(pose)
}
export const halo = () => {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d'),
    q = x.createRadialGradient(64, 64, 6, 64, 64, 62)
  q.addColorStop(0, 'rgba(255,224,150,.85)')
  q.addColorStop(0.5, 'rgba(255,206,110,.32)')
  q.addColorStop(1, 'rgba(255,206,110,0)')
  x.fillStyle = q
  x.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(c)
}
export const ease = t => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t))
export const box = (w, h, d, m, x = 0, y = 0, z = 0) => {
  const q = new T.Mesh(new T.BoxGeometry(w, h, d), m)
  q.position.set(x, y, z)
  return q
}

/** A packed parcel with the guest's name and code on its label. */
export function parcel(temp, o) {
  const g = piece('parcel_' + temp),
    n = plate(`${o.guest} ${o.code}`, 0.125, 0.08, {px: 256, size: 0.8})
  n.position.set(-0.085, 0.115, 0.1345)
  g.add(n)
  return g
}

/** Frees what was made for the shift under `o`, and leaves the shared models and paints alone. */
export function free(o) {
  o.traverse(q => {
    if (!q.isMesh) return
    if (q.userData.shared) {
      q.dispose?.()
      return
    }
    q.geometry?.dispose()
    for (const m of [q.material].flat())
      if (m && !q.userData.own) {
        m.map?.dispose()
        m.dispose()
      }
  })
}
