// Merged drawing for level 1: still models are gathered by quarter, moving ones share one mesh per material, and the acts
// on the hour read their time here.
import {builder, lit, solid, glass, PI} from '../core/prop-kit.mjs'
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {every} from '../core/clock.mjs'
import {since} from './turn-of-the-tide.mjs'
import {smoothstep} from '../core/math.mjs'
import {LANDS} from '../core/lands.mjs'
// The metal of the land that is being drawn, bright and dark. setLandMetal('market') changes it for everything drawn after.
export let [BR, BR2] = LANDS.clock.metal
export const setLandMetal = k => {
  ;[BR, BR2] = LANDS[k].metal
}
const tau2 = PI * 2
// Still models are gathered by quarter of the plan and closed by flushMergedModels(), so a whole quarter costs one draw per material.
const heaps = {},
  rigs = {}
const quarter = g => {
  g.computeBoundingBox()
  const b = g.boundingBox,
    x = (b.min.x + b.max.x) / 2,
    z = -(b.min.z + b.max.z) / 2
  return z > 58 ? 'north' : x > 8 ? 'east' : z > 24.5 ? 'west' : 'south'
}
// Fewer triangles where nobody can tell: a straight bar needs one step, a curve with five or more points two per point, and
// a lamp bead of 6 cm eight faces, a rod thinner than 5 cm four sides, a bead under 5 cm twenty faces.
const lean = b => {
  const {bar: bar0, ball: ball0, ring, slab, box, lathe} = b
  const bar = (p, r, o = {}) => bar0(p, r, typeof r === 'number' && r < 0.026 && (o.n ?? 8) > 4 ? {...o, n: 4} : o)
  const ball = (r, x, y, z, o = {}) => ball0(r, x, y, z, r < 0.055 && !o.n && (o.detail ?? 1) > 0 ? {...o, detail: 0} : o)
  b.ring = (R, r, x, y, z, o = {}) => ring(R, r, x, y, z, r < 0.045 && (o.m ?? 6) > 4 ? {...o, m: 4} : o)
  // edges cut finer than 16 mm, and turned pieces under 24 cm across
  const plain = o => (o.bevel < 0.016 ? {...o, bevel: 0} : o)
  b.slab = (p, d, x, y, z, o = {}) => slab(p, d, x, y, z, plain(o))
  b.box = (w, h, d, x, y, z, o = {}) => box(w, h, d, x, y, z, plain(o))
  b.lathe = (p, x, y, z, o = {}) => lathe(p, x, y, z, (o.n ?? 12) > 7 && !o.s && Math.max(...p.map(q => q[0])) < 0.12 ? {...o, n: 7} : o)
  b.bar = (p, r, o = {}) =>
    bar(
      p,
      r,
      o.seg || o.smooth === false
        ? o
        : p.length === 2 && typeof r === 'number'
          ? {...o, seg: 1}
          : p.length > 4
            ? {...o, seg: (p.length - 1) * 2}
            : o,
    )
  b.ball = (r, x, y, z, o = {}) => (o.detail === 0 && r < 0.062 && !o.gem ? ball(r * 1.1, x, y, z, {...o, gem: true}) : ball(r, x, y, z, o))
  return b
}

export function gatherStillModel(name, group, build, ground = false) {
  const b = lean(builder())
  build(b)
  const out = b.done(ground)
  for (const k of ['solid', 'glow', 'glass'])
    if (out[k]) {
      const at = group + '|' + (group === 'propsG' ? 'hall' : quarter(out[k])) + '|' + k
      ;(heaps[at] ??= []).push(out[k])
    }
  return out.tris
}

// A model that turns or swings: drawn round its own origin, then moved by step(o,t). t=0 is a good still.
// All of them share one mesh per material: each frame only the parts that moved are written again.
export function gatherMovingModel(name, group, at, build, step, ground = false) {
  const b = lean(builder())
  build(b)
  const out = b.done(ground)
  return part(group, at, out, step)
}

// The same small model n times: step(o,t,i).
export function gatherMovingCopies(name, group, n, build, step) {
  const b = lean(builder())
  build(b)
  const out = b.done(false)
  for (let i = 0; i < n; i++) part(group, [0, 0, 0], out, (o, t) => step(o, t, i))
}

function part(group, [x, y, z], out, step) {
  const o = new T.Object3D()
  o.rotation.order = 'YXZ'
  o.position.set(x, y, -z)
  ;(rigs[group] ??= []).push({o, out, step})
  return o
}
const MATS = {solid: solid, glow: lit, glass}

function joined(list) {
  const n = list.reduce((a, g) => a + g.attributes.position.count, 0),
    g = new T.BufferGeometry()
  for (const k of ['position', 'color', 'normal']) {
    const A = new Float32Array(n * 3)
    let i = 0
    for (const q of list) {
      A.set(q.attributes[k].array, i)
      i += q.attributes[k].array.length
    }
    g.setAttribute(k, new T.BufferAttribute(A, 3))
  }
  return g
}

// Call once, after everything of the Loop is built.
export function flushMergedModels() {
  for (const [k, list] of Object.entries(heaps)) {
    const [group, where, m] = k.split('|'),
      o = new T.Mesh(joined(list), MATS[m])
    o.name = `Loop · ${where} · ${m}`
    o.userData.plan = true
    ctx.group(group).add(o)
  }
  for (const [group, parts] of Object.entries(rigs)) {
    const meshes = {}
    for (const m of ['solid', 'glow', 'glass']) {
      const mine = parts.filter(p => p.out[m])
      if (!mine.length) continue
      let i = 0
      for (const p of mine) {
        ;(p.at ??= {})[m] = i
        i += p.out[m].attributes.position.array.length
      }
      const o = (meshes[m] = new T.Mesh(joined(mine.map(p => p.out[m])), MATS[m]))
      o.name = `Loop · moving · ${m}`
      o.frustumCulled = false
      o.userData.moving = o.userData.plan = true
      o.geometry.attributes.position.setUsage(T.DynamicDrawUsage)
      ctx.group(group).add(o)
    }
    const go = (t, cam) => {
      for (const o of Object.values(meshes)) o.geometry.attributes.position.clearUpdateRanges()
      for (const p of parts) {
        p.step(p.o, t)
        // far from the guest nothing is written; the first call sets every part
        if (p.last && cam && (p.o.position.x - cam.x) ** 2 + (p.o.position.z - cam.z) ** 2 > 3600) continue
        p.o.updateMatrix()
        const M = p.o.matrix,
          E = M.elements,
          L = p.last,
          on = p.o.visible
        if (L && on === p.on && (!on || L.every((v, i) => Math.abs(v - E[i]) < 1e-5))) continue
        p.last = E.slice()
        p.on = on
        for (const m in p.at) {
          const src = p.out[m].attributes.position.array,
            A = meshes[m].geometry.attributes.position,
            d = A.array,
            s = p.at[m]
          if (!on) {
            d.fill(0, s, s + src.length)
            for (let i = s; i < s + src.length; i += 3) {
              d[i] = E[12]
              d[i + 1] = -60
              d[i + 2] = E[14]
            }
          } else
            for (let i = 0; i < src.length; i += 3) {
              const x = src[i],
                y = src[i + 1],
                z = src[i + 2]
              d[s + i] = E[0] * x + E[4] * y + E[8] * z + E[12]
              d[s + i + 1] = E[1] * x + E[5] * y + E[9] * z + E[13]
              d[s + i + 2] = E[2] * x + E[6] * y + E[10] * z + E[14]
            }
          A.addUpdateRange(s, src.length)
          A.needsUpdate = true
        }
      }
    }
    go(0)
    every((t, dt, v) => go(t, v?.cam?.position))
  }
}

// The act on the hour (turn-of-the-tide.mjs). since a spot was reached: strength 0..1 over len seconds, extra angle for whole turns, seconds.
export const hourActStrength = (x, z, len = 12) => {
  const s = since(x, z)
  return s < 0 || s > len ? 0 : smoothstep(0, 1.2, s) * (1 - smoothstep(len - 1.8, len, s))
}
export const hourActTurn = (x, z, turns, len = 12) => {
  const s = since(x, z)
  return s < 0 || s > len ? 0 : smoothstep(0, len, s) * turns * tau2
}
export const hourActSeconds = (x, z, len = 12) => {
  const s = since(x, z)
  return s < 0 || s > len ? -1 : s
}
