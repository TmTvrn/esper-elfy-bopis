// Coordinates throughout are x, height, north. Only this layer mirrors z into WebGL.
import * as T from 'three'
import {prism} from './prism.mjs'
import {default as D} from '../../data/modelled-rooms.json'
import {default as P} from '../../data/layout.json'
export const V = (x, y, z) => new T.Vector3(x, y, -z)
export const ctx = {D, P, plan: false, src: '', own: null, halls: {audienceG: 'L1', sluice0: 'S3'}}

// arrange(rows,groups) runs once, just before the boxes are batched: it may move rows, or drop one by clearing its `g`.
export function openContext(scene, {arrange = () => {}} = {}) {
  const groups = {},
    instances = [],
    rows = [],
    dummy = new T.Object3D(),
    cache = new Map()
  const flat = new T.MeshStandardMaterial({roughness: 0.89, flatShading: true, side: T.DoubleSide})
  const light = new T.MeshBasicMaterial({side: T.DoubleSide})
  const shapes = {
    box: new T.BoxGeometry(),
    stone: new T.IcosahedronGeometry(1, 0),
    round: new T.IcosahedronGeometry(1, 1),
    seed: new T.SphereGeometry(1, 16, 12),
    post: new T.CylinderGeometry(1, 1, 1, 12),
    spire: new T.ConeGeometry(1, 1, 8),
    flute: new T.CylinderGeometry(0.62, 1, 1, 9),
    band: new T.TorusGeometry(1, 0.034, 6, 48),
    tri: prism([[-0.5, 0], [0.5, 0], [0, 1]]),
    saw: prism([[-0.5, 0], [0.5, 0], [0.5, 1]]),
    half: prism(Array.from({length: 13}, (_, i) => [0.5 * Math.cos((Math.PI * i) / 12), Math.sin((Math.PI * i) / 12)])),
    dome: new T.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2),
  }
  let g,
    sec = 0,
    seq = 0
  // Each group() call opens a new section. Sections and drawing order tell the mover which things belong together.
  const mark = o => {
    if (o?.isObject3D && o.userData.seq === undefined)
      Object.assign(o.userData, {sec, seq: seq++, src: ctx.src, own: ctx.own, plan: ctx.plan})
    return o
  }
  const group = k => {
    if (!groups[k]) {
      const o = new T.Group(),
        add = o.add
      o.add = (...list) => {
        list.forEach(mark)
        return add.apply(o, list)
      }
      o.name = k
      groups[k] = o
      scene.add(o)
    }
    sec++
    g = groups[k]
    return g
  }
  function put(kind, x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0, lit = false) {
    dummy.position.set(x, y, -z)
    dummy.scale.set(w, h, d)
    if (rx?.isQuaternion) dummy.quaternion.copy(rx)
    else dummy.rotation.set(rx, ry, rz)
    dummy.updateMatrix()
    rows.push({
      g: g.name,
      kind,
      lit,
      m: dummy.matrix.clone(),
      c: new T.Color(c),
      sec,
      seq: seq++,
      src: ctx.src,
      own: ctx.own,
      plan: ctx.plan,
    })
  }
  const box = (...p) => put('box', ...p)
  const pad = ([x, z, w, d], y, h, c, lit = false) => box(x + w / 2, y + h / 2, z + d / 2, w, h, d, c, 0, 0, 0, lit)
  function beam(a, b, r, c, lit = false) {
    let u = V(...b).sub(V(...a)),
      q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), u.clone().normalize())
    put('post', ...a.map((v, i) => (v + b[i]) / 2), r, u.length(), r, c, q, 0, 0, lit)
  }
  function tube(pts, r, c, lit = false, smooth = false) {
    const curve = smooth ? new T.CatmullRomCurve3(pts.map(p => V(...p))) : new T.CurvePath()
    if (!smooth) for (let i = 1; i < pts.length; i++) curve.add(new T.LineCurve3(V(...pts[i - 1]), V(...pts[i])))
    const obj = new T.Mesh(
      new T.TubeGeometry(curve, smooth ? pts.length * 5 : pts.length * 2, r, 7, false),
      lit ? new T.MeshBasicMaterial({color: c}) : new T.MeshStandardMaterial({color: c}),
    )
    g.add(obj)
  }
  function sign(str, x, y, z, w, h, c = '#251e40', angle = 0, fg = '#ffdf94') {
    let key = str + c + fg
    if (!cache.has(key)) {
      let cv = document.createElement('canvas')
      cv.width = 512
      cv.height = 112
      let a = cv.getContext('2d')
      a.fillStyle = c
      a.fillRect(0, 0, 512, 112)
      a.fillStyle = fg
      a.fillRect(10, 10, 5, 92)
      a.fillRect(497, 10, 5, 92)
      a.font = 'bold 64px sans-serif'
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      a.fillText(str.toUpperCase(), 256, 59, 455)
      let t = new T.CanvasTexture(cv)
      t.colorSpace = T.SRGBColorSpace
      t.anisotropy = 4
      cache.set(key, new T.MeshBasicMaterial({map: t}))
    }
    let o = new T.Mesh(new T.PlaneGeometry(w, h), cache.get(key))
    o.position.copy(V(x, y, z))
    o.rotation.y = angle
    g.add(o)
  }
  // A strip seventy metres long and a centimetre thick has edges too thin to draw cleanly: they break up into stray dots
  // that show through whatever stands in front. Cut such strips into pieces of six metres; the joints do not show.
  function shorten() {
    const p = new T.Vector3(),
      q = new T.Quaternion(),
      s = new T.Vector3(),
      u = new T.Vector3()
    for (let i = 0, n = rows.length; i < n; i++) {
      const r = rows[i]
      if (!r.g || (r.kind !== 'box' && r.kind !== 'post')) continue
      r.m.decompose(p, q, s)
      const d = (r.kind === 'box' ? [s.x, s.y, s.z] : [s.x * 2, s.y, s.z * 2]).map(Math.abs),
        L = Math.max(...d)
      if (!((L > 8 && Math.min(...d) < 0.15) || (L > 12 && Math.min(...d) < 0.5))) continue
      const k = d.indexOf(L),
        n = Math.ceil(L / 6),
        step = u.set(0, 0, 0).setComponent(k, L / n).applyQuaternion(q).clone()
      s.setComponent(k, s.getComponent(k) / n)
      p.addScaledVector(step, -(n - 1) / 2)
      for (let j = 0; j < n; j++) {
        const m = new T.Matrix4().compose(p, q, s)
        if (j) rows.push({...r, m})
        else r.m = m
        p.add(step)
      }
    }
  }
  function finish() {
    arrange(rows, groups)
    shorten()
    const batches = new Map()
    for (const r of rows) {
      if (!r.g) continue
      const key = r.g + '|' + r.kind + '|' + r.lit
      if (!batches.has(key)) batches.set(key, [])
      batches.get(key).push(r)
    }
    for (const list of batches.values()) {
      const {g: name, kind, lit} = list[0],
        im = new T.InstancedMesh(shapes[kind], lit ? light : flat, list.length)
      list.forEach(({m, c}, i) => {
        im.setMatrixAt(i, m)
        im.setColorAt(i, c)
      })
      im.name = kind
      im.userData.settled = true
      group(name).add(im)
      instances.push(im)
    }
    rows.length = 0
  }
  Object.assign(ctx, {put, box, pad, group, groups, sign, tube, beam, finish, instances})
  return ctx
}
export const {sin, cos} = Math
