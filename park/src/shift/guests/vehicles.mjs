// The bodies guests drive: the park's own cars out of the lot in new paint, and four that no lot has, made with the prop
// kit. A vehicle is a body that rides on springs, four wheels or none, and the places where its lamps go. Nose along +z.
import * as T from 'three'
import {builder, mix} from '../../core/prop-kit.mjs'

const INK = '#231a3c',
  CHROME = '#dfe6f4',
  GOLD = '#f2bb4c',
  GLASS = '#bfe6ff',
  SEAT = '#5a3d6e'
const solid = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.34, metalness: 0.12, flatShading: true}),
  glow = new T.MeshBasicMaterial({vertexColors: true}),
  glass = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    side: T.DoubleSide,
  })
const MATERIALS = {solid, glow, glass}

/** Model space with f forward: the builder counts z backwards. */
function shaped(draw) {
  const b = builder()
  draw(b, f => -f)
  const geo = b.done(false),
    g = new T.Group()
  for (const k of ['solid', 'glow', 'glass']) if (geo[k]) g.add(new T.Mesh(geo[k], MATERIALS[k]))
  return g
}

function wheelModel(r, width, hub) {
  return shaped(b => {
    b.cyl(r, width, 0, 0, 0, {rz: Math.PI / 2, n: 14, c: INK})
    b.cyl(r * 0.56, width + 0.02, 0, 0, 0, {rz: Math.PI / 2, n: 8, c: hub})
    for (let i = 0; i < 3; i++) b.box(width + 0.035, r * 0.9, 0.035, 0, 0, 0, {rx: (i * Math.PI) / 3, c: CHROME})
  })
}

const MODELS = {
  // a round little pod with a spout for a nose and a lid knob
  teapot: c => ({
    length: 3.3,
    width: 2,
    wheel: {r: 0.34, width: 0.24, at: [0.86, 1.05], hub: GOLD},
    head: [[-0.46, 0.78, 1.5], [0.46, 0.78, 1.5]],
    tail: [[-0.5, 0.86, -1.46], [0.5, 0.86, -1.46]],
    blink: [[-0.86, 0.74, 1.12], [0.86, 0.74, 1.12], [-0.86, 0.74, -1.12], [0.86, 0.74, -1.12]],
    draw(b, z) {
      const dark = mix(c, INK, 0.32),
        light = mix(c, '#ffffff', 0.45)
      b.ball(1, 0, 0.92, z(0), {s: [0.96, 0.66, 1.56], n: 16, c: [dark, c]})
      b.cyl(0.9, 0.14, 0, 1.33, z(-0.1), {s: [1, 1, 1.3], n: 16, c: light})
      b.ball(0.78, 0, 1.36, z(-0.1), {s: [1, 0.86, 1.16], n: 14, glass: true, c: GLASS})
      b.box(0.9, 0.34, 0.5, 0, 1.3, z(-0.42), {c: SEAT, r: 0.1})
      b.cyl(0.52, 0.12, 0, 2.02, z(-0.1), {r2: 0.34, n: 12, c})
      b.ball(0.15, 0, 2.18, z(-0.1), {n: 10, c: GOLD})
      // the spout, curling up out of the nose
      b.bar([[0, 0.9, z(1.4)], [0, 0.98, z(1.78)], [0, 1.34, z(1.96)]], t => 0.17 - 0.09 * t, {n: 8, c})
      b.ring(0.07, 0.025, 0, 1.35, z(1.96), {rx: Math.PI / 2, c: GOLD})
      // the handle at the back
      b.ring(0.4, 0.085, 0, 1.08, z(-1.52), {ry: Math.PI / 2, m: 7, c: dark})
      for (const s of [-1, 1]) {
        b.cyl(0.43, 0.2, s * 0.84, 0.55, z(1.05), {rz: Math.PI / 2, n: 12, c: dark})
        b.cyl(0.43, 0.2, s * 0.84, 0.55, z(-1.05), {rz: Math.PI / 2, n: 12, c: dark})
        b.ball(0.09, s * 0.94, 1.16, z(0.6), {c: CHROME})
      }
      b.box(1.3, 0.12, 2.5, 0, 0.42, z(0), {c: INK, bevel: 0.05})
    },
  }),
  // a low wedge with two tall fins, for people in a hurry
  dart: c => ({
    length: 3.9,
    width: 2.1,
    wheel: {r: 0.4, width: 0.32, at: [0.94, 1.28], hub: c},
    head: [[-0.55, 0.62, 1.93], [0.55, 0.62, 1.93]],
    tail: [[-0.62, 0.86, -1.86], [0.62, 0.86, -1.86]],
    blink: [[-0.84, 0.62, 1.74], [0.84, 0.62, 1.74], [-0.88, 0.8, -1.82], [0.88, 0.8, -1.82]],
    draw(b, z) {
      const dark = mix(c, INK, 0.4),
        light = mix(c, '#ffffff', 0.5)
      // the side of the wedge, pulled to the car's width
      b.slab(
        [[-1.9, 0.34], [-1.86, 0.98], [-0.9, 1.06], [0.3, 0.98], [1.5, 0.74], [1.98, 0.52], [1.84, 0.34]].map(([f, y]) => [f, y]),
        1.5,
        0,
        0,
        0,
        {ry: -Math.PI / 2, bevel: 0.07, c},
      )
      b.box(0.34, 0.02, 2.2, 0, 1.075, z(-0.2), {c: light})
      b.ball(0.62, 0, 1.02, z(-0.34), {s: [0.9, 0.78, 1.45], n: 12, glass: true, c: GLASS})
      b.box(0.72, 0.3, 0.4, 0, 1.0, z(-0.6), {c: SEAT, r: 0.08})
      for (const s of [-1, 1]) {
        b.slab(
          [[-1.9, 0.9], [-2.12, 1.66], [-1.74, 1.66], [-0.95, 1.0]],
          0.08,
          s * 0.72,
          0,
          0,
          {ry: -Math.PI / 2, c: dark},
        )
        b.cyl(0.16, 0.5, s * 0.46, 0.66, z(-1.86), {rx: Math.PI / 2, n: 10, c: CHROME})
        b.cyl(0.1, 0.06, s * 0.46, 0.66, z(-2.12), {rx: Math.PI / 2, n: 10, glow: true, c: '#7ff0ff'})
        for (const f of [1.28, -1.28]) b.box(0.3, 0.12, 0.96, s * 0.9, 0.9, z(f), {c: dark, r: 0.05})
        b.box(0.06, 0.1, 2.1, s * 0.8, 0.62, z(0), {c: light})
      }
      b.box(1.7, 0.12, 0.3, 0, 0.36, z(1.82), {c: INK, r: 0.04})
    },
  }),
  // a tall glass bubble on a deep round tub, with big wheels and two feelers
  beetle: c => ({
    length: 3.2,
    width: 2.2,
    wheel: {r: 0.52, width: 0.38, at: [0.98, 1.02], hub: GOLD},
    head: [[-0.42, 1.0, 1.42], [0.42, 1.0, 1.42]],
    tail: [[-0.45, 1.05, -1.4], [0.45, 1.05, -1.4]],
    blink: [[-0.8, 1.02, 1.1], [0.8, 1.02, 1.1], [-0.8, 1.02, -1.1], [0.8, 1.02, -1.1]],
    draw(b, z) {
      const dark = mix(c, INK, 0.34),
        light = mix(c, '#ffffff', 0.4)
      b.ball(1, 0, 1.0, z(0), {s: [0.9, 0.52, 1.48], n: 16, c: [dark, c]})
      b.cyl(0.86, 0.1, 0, 1.32, z(-0.05), {s: [1, 1, 1.42], n: 16, c: light})
      b.ball(0.82, 0, 1.42, z(-0.05), {s: [0.96, 1.05, 1.18], n: 14, glass: true, c: GLASS})
      b.box(0.9, 0.4, 0.5, 0, 1.42, z(-0.36), {c: SEAT, r: 0.12})
      for (const s of [-1, 1]) {
        b.bar([[s * 0.3, 2.18, z(0.1)], [s * 0.44, 2.6, z(0.25)], [s * 0.66, 2.72, z(0.42)]], 0.025, {n: 5, c: INK})
        b.ball(0.11, s * 0.66, 2.72, z(0.42), {n: 8, glow: true, c: '#ffe27a'})
        for (const f of [1.02, -1.02]) b.ball(0.5, s * 0.82, 0.92, z(f), {s: [0.62, 0.74, 1.06], n: 10, c: light})
        for (let i = 0; i < 3; i++) b.ball(0.1, s * 0.86, 1.14, z(-0.4 + i * 0.4), {n: 8, c: dark})
      }
      b.box(1.1, 0.16, 2.3, 0, 0.58, z(0), {c: INK, bevel: 0.05})
    },
  }),
  // a saucer that floats, with a dome and trailing bobbles
  jelly: c => ({
    length: 3,
    width: 2.6,
    hover: 0.45,
    head: [[-0.55, 0.72, 1.24], [0.55, 0.72, 1.24]],
    tail: [[-0.55, 0.72, -1.24], [0.55, 0.72, -1.24]],
    blink: [[-1.22, 0.72, 0.5], [1.22, 0.72, 0.5], [-1.22, 0.72, -0.5], [1.22, 0.72, -0.5]],
    draw(b, z) {
      const dark = mix(c, INK, 0.3),
        light = mix(c, '#ffffff', 0.55)
      b.lathe(
        [[0.2, 0.2], [0.9, 0.34], [1.36, 0.66], [1.3, 0.82], [0.95, 0.96], [0.7, 1.0]],
        0,
        0,
        z(0),
        {n: 20, c: [dark, c]},
      )
      b.ring(1.33, 0.07, 0, 0.74, z(0), {rx: Math.PI / 2, m: 6, n: 24, c: light})
      b.ball(0.76, 0, 1.0, z(0), {s: [1, 0.92, 1], n: 16, glass: true, c: GLASS})
      b.box(0.8, 0.36, 0.44, 0, 1.06, z(-0.26), {c: SEAT, r: 0.1})
      b.cyl(0.42, 0.06, 0, 0.21, z(0), {n: 16, glow: true, c: '#8ff7ff'})
      b.around(8, i => {
        b.ball(0.09, 0, 0.72, z(1.34), {n: 8, glow: true, c: i % 2 ? '#fff2a8' : '#a8fff0'})
      })
      b.around(5, i => {
        const h = 0.16 + (i % 2) * 0.1
        b.bar([[0, 0.34, z(0.78)], [0, 0.12, z(0.9)], [0, 0.04 - h * 0.3, z(0.86)]], 0.035, {n: 5, c: light})
        b.ball(0.085, 0, 0.04 - h * 0.3, z(0.86), {n: 8, c})
      })
      b.bar([[0, 1.66, z(0)], [0, 1.95, z(-0.12)]], 0.03, {c: dark})
      b.ball(0.12, 0, 1.98, z(-0.13), {n: 10, glow: true, c: '#ff9ec4'})
    },
  }),
}

/** The lot's car in another color: only the strongly colored paint changes, and keeps its light and shade. */
function repaint(geo, color) {
  const g = geo.clone(),
    attr = g.attributes.color
  if (!attr) return g
  const want = new T.Color(color),
    c = new T.Color(),
    hsl = {},
    to = want.getHSL({})
  for (let i = 0; i < attr.count; i++) {
    c.fromBufferAttribute(attr, i)
    c.getHSL(hsl)
    if (hsl.s < 0.4 || hsl.l < 0.06 || hsl.l > 0.8) continue
    c.setHSL(to.h, to.s, Math.min(0.85, (hsl.l * (to.l + 0.15)) / 0.5))
    attr.setXYZ(i, c.r, c.g, c.b)
  }
  return g
}

const made = new Map()
/** kind: 'lot' or a model's name. lot: what guest-cars.mjs cut out, or nothing. Returns a fresh group to drive. */
export function buildVehicle(kind, color, lot, pick = 0) {
  const source = kind === 'lot' && lot?.length ? lot[pick % lot.length] : null
  if (!source && !MODELS[kind]) kind = 'teapot'
  const key = (source ? 'lot' + (pick % lot.length) : kind) + color
  let m = made.get(key)
  if (!m) {
    if (source) {
      const body = new T.Group()
      let box = null
      for (const part of source.parts) {
        const geo = repaint(part.geometry, color),
          mesh = new T.Mesh(geo, part.material)
        geo.computeBoundingBox()
        box = box ? box.union(geo.boundingBox) : geo.boundingBox.clone()
        body.add(mesh)
      }
      const x = Math.max(box.max.x, -box.min.x) - 0.24,
        y = Math.min(0.86, box.max.y * 0.45),
        f = box.max.z - 0.06,
        r = box.min.z + 0.06
      m = {
        body,
        length: box.max.z - box.min.z,
        width: box.max.x - box.min.x,
        head: [[-x * 0.7, y, f], [x * 0.7, y, f]],
        tail: [[-x * 0.7, y, r], [x * 0.7, y, r]],
        blink: [[-x, y, f - 0.14], [x, y, f - 0.14], [-x, y, r + 0.14], [x, y, r + 0.14]],
      }
    } else {
      const d = MODELS[kind](color)
      m = {...d, body: shaped(d.draw), wheelBody: d.wheel && wheelModel(d.wheel.r, d.wheel.width, d.wheel.hub)}
    }
    made.set(key, m)
  }
  const group = new T.Group(),
    body = m.body.clone(),
    wheels = []
  group.add(body)
  if (m.wheelBody)
    for (const f of [1, -1])
      for (const s of [-1, 1]) {
        const turn = new T.Group(), // steers
          roll = m.wheelBody.clone()
        turn.position.set(s * m.wheel.at[0], m.wheel.r, f * m.wheel.at[1])
        turn.add(roll)
        group.add(turn)
        wheels.push({turn, roll, front: f > 0, r: m.wheel.r})
      }
  return {group, body, wheels, length: m.length, width: m.width, hover: m.hover || 0, head: m.head, tail: m.tail, blink: m.blink}
}
export const MODEL_NAMES = Object.keys(MODELS)
