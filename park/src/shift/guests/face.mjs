// What a guest's face does. The park's heads already have eyes and a smile; this finds them and lays lids, brows and
// mouths over them, so seven kinds of head can all be happy, cross, surprised or heartbroken.
import * as T from 'three'
import {oneMesh} from './one-mesh.mjs'

const INK = '#1c0f30'
/** name -> lids (how far shut, slant: + is cross, - is sad), mouth, eyes wide. */
export const FACES = {
  plain: {shut: 0, slant: 0, mouth: null},
  blink: {shut: 1, slant: 0, mouth: null},
  happy: {shut: 1, slant: 0, mouth: 'grin', arcs: true},
  content: {shut: 0.28, slant: 0, mouth: null},
  wow: {shut: 0, slant: 0, mouth: 'o', wide: true},
  love: {shut: 0, slant: 0, mouth: 'grin', wide: true},
  cross: {shut: 0.42, slant: 0.34, mouth: 'frown'},
  furious: {shut: 0.5, slant: 0.48, mouth: 'shout'},
  sad: {shut: 0.38, slant: -0.34, mouth: 'frown'},
  unsure: {shut: 0.2, slant: -0.12, mouth: 'wavy'},
  bored: {shut: 0.55, slant: 0, mouth: 'flat'},
  aghast: {shut: 0, slant: -0.22, mouth: 'shout', wide: true},
}

/** Where the triangles of one color sit, split into what is left, right and in the middle. */
function spots(geo, hex, keep = () => true) {
  const p = geo.attributes.position,
    c = geo.attributes.color,
    n = geo.attributes.normal,
    want = new T.Color(hex),
    groups = new Map()
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(c.getX(i) - want.r) + Math.abs(c.getY(i) - want.g) + Math.abs(c.getZ(i) - want.b) > 0.02) continue
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    if (z < 0 || !keep(x, y, z)) continue // the face looks along +z
    const k = x < -0.035 ? 'l' : x > 0.035 ? 'r' : 'm',
      g = groups.get(k) || {lo: new T.Vector3(9, 9, 9), hi: new T.Vector3(-9, -9, -9), n: new T.Vector3()}
    g.lo.min({x, y, z})
    g.hi.max({x, y, z})
    g.n.add({x: n.getX(i), y: n.getY(i), z: n.getZ(i)})
    groups.set(k, g)
  }
  return [...groups.values()].map(g => ({
    at: g.lo.clone().add(g.hi).multiplyScalar(0.5),
    w: (g.hi.x - g.lo.x) / 2,
    h: (g.hi.y - g.lo.y) / 2,
    front: g.hi.z,
    normal: g.n.normalize(),
  }))
}

export function buildFace(headGeo, look, own) {
  const group = new T.Group()
  const flat = color => {
    const m = new T.MeshStandardMaterial({color, roughness: 0.7, flatShading: true, side: T.DoubleSide})
    own.push(m)
    return m
  }
  const ink = flat(INK),
    skin = flat(look.skin),
    lip = flat('#ff6f8e'),
    white = new T.MeshBasicMaterial({color: '#fffdf4'})
  own.push(white)
  const add = (parent, geo, mat) => {
    const m = new T.Mesh(geo, mat)
    own.push(geo)
    parent.add(m)
    return m
  }
  const found = spots(headGeo, look.iris).filter(e => e.w > 0.012)
  // A small third eye on top is left alone; the two or three at eye height do the talking.
  const biggest = Math.max(0.02, ...found.map(e => e.w))
  const eyes = found.filter(e => e.w > biggest * 0.75)
  const parts = eyes.map(e => {
    const r = e.w * 1.2,
      socket = new T.Group()
    socket.position.copy(e.at).setZ(e.front)
    socket.lookAt(socket.position.clone().add(e.normal))
    group.add(socket)
    // The lid is a cap of skin that comes down over the eye; its lower edge slants to scowl or plead.
    const hinge = new T.Group()
    hinge.position.set(0, r * 1.12, 0.022)
    socket.add(hinge)
    const lid = add(hinge, new T.CircleGeometry(r * 1.14, 10).scale(1, 0.5, 1).translate(0, -r * 0.55, 0), skin),
      lash = add(hinge, new T.BoxGeometry(r * 2.15, r * 0.2, 0.008).translate(0, -r * 1.1, 0.004), ink)
    const arc = add(socket, new T.TorusGeometry(r * 0.66, r * 0.15, 4, 10, Math.PI).translate(0, -r * 0.3, 0.036), ink)
    const wide = new T.Group()
    wide.position.z = 0.05
    socket.add(wide)
    add(wide, new T.CircleGeometry(r * 0.27, 8).translate(r * 0.22, r * 0.34, 0), white)
    add(wide, new T.CircleGeometry(r * 0.13, 8).translate(-r * 0.34, -r * 0.3, 0), white)
    const side = e.at.x < -0.035 ? -1 : e.at.x > 0.035 ? 1 : 0
    return {r, side, hinge, lid, lash, arc, wide, socket}
  })
  // The mouth: find the baked smile, patch it over and draw the mood on the patch.
  const low = eyes.length ? Math.min(...eyes.map(e => e.at.y - e.h * 0.5)) : 0.1
  const lips = spots(headGeo, INK, (x, y) => y < low - 0.02 && Math.abs(x) < 0.09)
  const m = lips.length
    ? lips.reduce((p, q) => (q.front > p.front ? q : p))
    : {at: new T.Vector3(0, low - 0.09, 0), w: 0.07, front: 0.2, normal: new T.Vector3(0, 0, 1)}
  const w = Math.min(0.11, Math.max(0.055, m.w)),
    mouth = new T.Group()
  mouth.position.set(0, m.at.y, m.front + 0.002)
  mouth.lookAt(mouth.position.clone().add(new T.Vector3(0, m.normal.y * 0.5, 1)))
  group.add(mouth)
  const patch = add(mouth, new T.CircleGeometry(w * 1.25, 12).scale(1, 0.72, 1), skin)
  const half = (rx, ry, turn) => new T.CircleGeometry(rx, 14, turn, Math.PI).scale(1, ry / rx, 1)
  const stroke = (R, tube, arc) => new T.TorusGeometry(R, tube, 4, 14, arc)
  const shape = make => {
    const g = new T.Group()
    g.position.z = 0.008
    make(g)
    g.visible = false
    mouth.add(g)
    return g
  }
  const mouths = {
    grin: shape(g => {
      add(g, half(w, w * 0.9, Math.PI), ink).position.y = w * 0.3
      add(g, half(w * 0.55, w * 0.3, 0), lip).position.set(0, -w * 0.52, 0.003)
    }),
    o: shape(g => add(g, new T.CircleGeometry(w * 0.45, 12).scale(1, 1.25, 1), ink)),
    frown: shape(g => (add(g, stroke(w * 0.7, w * 0.13, Math.PI * 0.7).rotateZ(Math.PI * 0.15), ink).position.y = -w * 0.55)),
    shout: shape(g => {
      add(g, half(w * 0.85, w * 0.95, 0), ink).position.y = -w * 0.45
      add(g, half(w * 0.4, w * 0.22, 0), lip).position.set(0, -w * 0.43, 0.003)
    }),
    wavy: shape(g => {
      for (let i = -1; i <= 1; i++) add(g, stroke(w * 0.27, w * 0.1, Math.PI).rotateZ(i ? 0 : Math.PI), ink).position.x = i * w * 0.54
    }),
    flat: shape(g => add(g, new T.BoxGeometry(w * 1.3, w * 0.2, 0.006), ink)),
  }
  for (const e of parts) oneMesh(e.wide, own)
  for (const g of Object.values(mouths)) oneMesh(g, own)
  let shut = 0,
    slant = 0,
    now = 'plain'
  const face = {
    group,
    /** Change to a face by name; lids ease there, mouths swap at once. */
    set(name) {
      if (name === now || !FACES[name]) return
      now = name
      const f = FACES[name]
      patch.visible = !!f.mouth
      for (const [k, g] of Object.entries(mouths)) g.visible = k === f.mouth
    },
    get name() {
      return now
    },
    /** blink: 0..1 on top of the face's own lids. */
    step(dt, blink = 0) {
      const f = FACES[now],
        ease = 1 - Math.exp(-dt * 22)
      shut += (f.shut - shut) * ease
      slant += (f.slant - slant) * ease
      const s = Math.max(shut, blink),
        arcs = f.arcs && shut > 0.8
      for (const e of parts) {
        e.hinge.visible = s > 0.04
        e.lid.scale.y = Math.max(0.01, s) * 2.1
        e.lid.position.y = 0
        e.lash.position.y = e.r * 1.1 * (1 - s * 2.05)
        e.hinge.rotation.z = slant * e.side
        e.lash.visible = !arcs && s > 0.2
        e.arc.visible = !!arcs
        e.wide.visible = !!f.wide
      }
    },
  }
  patch.visible = false
  face.step(1)
  return face
}
