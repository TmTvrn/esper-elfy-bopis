// The many small things: leaves stir and the boards on rods swing a little. Both are done in the vertex shader from one
// attribute (direction of travel times lever, and a phase), so they cost nothing per frame. Steam is a few sprites.
import * as T from 'three'
import {ctx, V} from '../core/scene-context.mjs'
import {time, every} from '../core/clock.mjs'
import {hung} from '../style/signage.mjs'
import {blades} from '../building/spring/plants.mjs'

const CELL = 0.8
const cell = (i, j, k) => (i + 2048) * 16777216 + (j + 2048) * 4096 + k + 2048 // one number a cell: a string for every corner is slow
const key = (x, y, z) => cell(Math.floor(x / CELL), Math.floor(y / CELL), Math.floor(z / CELL))
const spread = (map, item, min, max) => {
  for (let x = Math.floor(min[0] / CELL); x <= Math.floor(max[0] / CELL); x++)
    for (let y = Math.floor(min[1] / CELL); y <= Math.floor(max[1] / CELL); y++)
      for (let z = Math.floor(min[2] / CELL); z <= Math.floor(max[2] / CELL); z++) {
        const k = cell(x, y, z)
        ;(map.get(k) || map.set(k, []).get(k)).push(item)
      }
}

function swaying(material) {
  const m = material.clone(),
    own = material.onBeforeCompile
  m.onBeforeCompile = (s, r) => {
    if (own !== T.Material.prototype.onBeforeCompile) own.call(m, s, r)
    s.uniforms.swayTime = time
    s.vertexShader =
      'attribute vec3 aSway;\nuniform float swayTime;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ntransformed.xz+=aSway.xy*(sin(swayTime*1.5+aSway.z)-sin(aSway.z));',
      )
  }
  m.customProgramCacheKey = () =>
    'sway ' + material.type + (Object.hasOwn(material, 'customProgramCacheKey') ? material.customProgramCacheKey() : '')
  return m
}

export function runSwayAndSteam(moves) {
  const report = (moves.small = {leaves: 0, signs: 0, flags: 0, meshes: 0})
  const leaf = new Map(),
    sign = new Map(),
    colour = new T.Color()
  blades.forEach((b, i) => {
    const p = V(...b.p),
      item = {p, l: b.l, rgb: [b.c, b.tint].map(c => colour.set(c).toArray()), a: i * 2.4}
    spread(leaf, item, [p.x - b.l, p.y - 0.1, p.z - b.l], [p.x + b.l, p.y + b.l * 1.4, p.z + b.l])
  })
  hung.forEach((h, i) => {
    const c = V(h.x, h.y, h.z),
      r = h.bw / 2 + 0.08,
      top = c.y + h.bh / 2 + h.drop
    // ang turns the board about the vertical; it swings out of its own plane.
    const item = {c, top, low: c.y - h.bh / 2 - 0.12, face: [Math.sin(h.ang), -Math.cos(h.ang)], r, a: i * 1.7}
    spread(sign, item, [c.x - r, item.low, c.z - r], [c.x + r, top, c.z + r])
  })
  const cloned = new Map(),
    v = new T.Vector3()
  const meshes = []
  for (const g of Object.values(ctx.groups))
    g.traverse(o => {
      if (o.isMesh && !o.isInstancedMesh && !o.userData.moving && !Array.isArray(o.material)) meshes.push(o)
    })
  for (const mesh of meshes) {
    const string = /pennant|bunting|festoon/i.test(mesh.name),
      signs = mesh.name.startsWith('signs_'),
      col = mesh.geometry.attributes.color,
      pos = mesh.geometry.attributes.position
    if (!string && !signs && (!col || !mesh.material.vertexColors)) continue
    const e = mesh.matrixWorld.elements
    mesh.updateWorldMatrix(true, false)
    // The offset is applied in the mesh's own frame, so only upright, unscaled meshes take part.
    if (Math.abs(e[0] - 1) > 0.01 || Math.abs(e[10] - 1) > 0.01) continue
    let data = null
    const set = (i, x, z, phase) => {
      data ||= new Float32Array(pos.count * 3)
      data[3 * i] = x
      data[3 * i + 1] = z
      data[3 * i + 2] = phase
    }
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld)
      const k = key(v.x, v.y, v.z)
      if (string) {
        set(i, 0.012, 0.035, v.x * 1.7 + v.z * 1.3)
        report.flags++
        continue
      }
      if (signs) {
        for (const h of sign.get(k) || []) {
          if (v.y < h.low || v.y > h.top || Math.hypot(v.x - h.c.x, v.z - h.c.z) > h.r) continue
          const w = (h.top - v.y) * 0.018
          set(i, h.face[0] * w, h.face[1] * w, h.a)
          report.signs++
          break
        }
        continue
      }
      for (const b of leaf.get(k) || []) {
        const d = Math.hypot(v.x - b.p.x, v.y - b.p.y, v.z - b.p.z)
        if (d > b.l * 1.35 || d < 0.02) continue
        const same = b.rgb.some(
          c => Math.abs(col.getX(i) - c[0]) < 0.012 && Math.abs(col.getY(i) - c[1]) < 0.012 && Math.abs(col.getZ(i) - c[2]) < 0.012,
        )
        if (!same) continue
        const w = Math.min(1, d / b.l) * 0.035
        set(i, Math.cos(b.a) * w, Math.sin(b.a) * w, b.a)
        report.leaves++
        break
      }
    }
    if (!data) continue
    const geo = new T.BufferGeometry()
    for (const n in mesh.geometry.attributes) geo.setAttribute(n, mesh.geometry.attributes[n])
    geo.setIndex(mesh.geometry.index)
    geo.setAttribute('aSway', new T.BufferAttribute(data, 3))
    mesh.geometry = geo
    if (!cloned.has(mesh.material)) cloned.set(mesh.material, swaying(mesh.material))
    mesh.material = cloned.get(mesh.material)
    report.meshes++
  }
  hanging(report)
  clouds(report)
  steam(report)
}

// Hanging lamps turn a little on their chains and flags stir on their poles. The batches are copied out of the culled
// ones, so each lamp can be turned by itself; only those near the camera are.
function hanging(report) {
  const batches = []
  for (const [name, g] of Object.entries(ctx.groups)) {
    const level = name.slice(-1)
    if (!/^props/.test(name)) continue
    for (const o of [...g.children]) {
      if (!o.isInstancedMesh || !/^pendant_|lantern|^flag_/.test(o.name)) continue
      const copy = new T.InstancedMesh(o.geometry, o.material, o.count),
        M = new T.Matrix4(),
        c = new T.Color(),
        list = []
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, M)
        copy.setMatrixAt(i, M)
        if (o.instanceColor) {
          o.getColorAt(i, c)
          copy.setColorAt(i, c)
        }
        const p = new T.Vector3(),
          q = new T.Quaternion(),
          s = new T.Vector3()
        M.decompose(p, q, s)
        list.push({p, q, s, i})
        o.setMatrixAt(i, new T.Matrix4().makeScale(0, 0, 0))
      }
      o.instanceMatrix.needsUpdate = true
      copy.name = o.name + ' swaying'
      copy.userData = {...o.userData, moving: true}
      copy.frustumCulled = false
      g.add(copy)
      batches.push({copy, list, flag: /^flag_/.test(o.name), cloud: /cloud/.test(o.name), level})
      report.lamps = (report.lamps || 0) + o.count
    }
  }
  const M = new T.Matrix4(),
    q = new T.Quaternion(),
    tip = new T.Quaternion(),
    p = new T.Vector3(),
    up = new T.Vector3(0, 1, 0),
    side = new T.Vector3(1, 0, 0)
  every((t, dt, view) => {
    const cam = view?.cam?.position
    for (const b of batches) {
      let moved = false
      for (const l of b.list) {
        if (cam && (l.p.distanceToSquared(cam) > 900 || Math.abs(l.p.y - cam.y) > 9)) continue
        if (!b.copy.instanceMatrix.array[l.i * 16 + 5]) continue // a finished room took it away (core/clear-away.mjs)
        const f = l.i * 1.7,
          swing = Math.sin(t * (b.flag ? 2.1 : 0.8) + f) - Math.sin(f)
        q.setFromAxisAngle(up, swing * (b.flag ? 0.14 : 0.3)).multiply(l.q)
        if (!b.flag) q.premultiply(tip.setFromAxisAngle(side, 0.022 * (Math.sin(t * 1.25 + f) - Math.sin(f))))
        p.copy(l.p)
        if (b.cloud) p.y += 0.045 * (Math.sin(t * 0.9 + f) - Math.sin(f))
        b.copy.setMatrixAt(l.i, M.compose(p, q, l.s))
        moved = true
      }
      if (moved) b.copy.instanceMatrix.needsUpdate = true
    }
  })
}

// A few small clouds adrift under the Cloud Room's roof, bobbing.
function clouds(report) {
  const F = ctx.D.levels['2'],
    spots = [[-34.3, 3.35, 19.2, 0.34], [-27.4, 3.5, 19.6, 0.28], [-33.9, 3.55, 27.4, 0.3], [-27, 3.4, 28.2, 0.36], [-31, 3.75, 31.5, 0.26]]
  const mat = new T.MeshStandardMaterial({color: '#f4ecff', emissive: '#6a5a90', roughness: 1, flatShading: true}),
    ball = new T.IcosahedronGeometry(1, 1)
  const list = spots.map(([x, h, z, r], n) => {
    const g = new T.Group()
    g.name = 'drifting cloud'
    for (const [dx, dy, s] of [[0, 0, 1], [-0.95, -0.12, 0.68], [1, -0.14, 0.72], [-0.35, 0.34, 0.66], [0.45, 0.28, 0.7]]) {
      const m = new T.Mesh(ball, mat)
      m.position.set(dx * r, dy * r, 0)
      m.scale.set(s * r, s * r * 0.72, s * r * 0.9)
      m.userData.moving = true
      g.add(m)
    }
    g.position.copy(V(x, F + h, z))
    g.rotation.y = n * 1.3
    g.userData.moving = true
    ctx.group('moves2').add(g)
    return {g, y: F + h, x, n}
  })
  every((t, dt, view) => {
    if (view?.cam && Math.abs(view.cam.position.y - F - 3) > 11) return
    for (const c of list) {
      const f = c.n * 2.1
      c.g.position.y = c.y + 0.13 * (Math.sin(t * 0.7 + f) - Math.sin(f))
      c.g.position.x = c.x + 0.18 * (Math.sin(t * 0.23 + f) - Math.sin(f))
    }
  })
  report.clouds = list.length
}

// Steam off the hot vats and pipes: soft points that rise, grow and fade, all in the shader.
function steam(report) {
  const at = (x, y, z) => [x - 34, y, z + 18]
  const vents = [at(-3.2, 1.75, 4.2), at(-3.2, 1.75, 8), at(-3.2, 1.75, 11.9), at(2.55, 5.3, 5.7)]
  const N = 14,
    pos = [],
    seed = []
  vents.forEach((p, j) => {
    const w = V(...p)
    for (let i = 0; i < N; i++) {
      pos.push(w.x, w.y, w.z)
      seed.push((i + j * 0.37) / N, ((i * 7 + j) % 13) / 13)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('seed', new T.Float32BufferAttribute(seed, 2))
  g.computeBoundingSphere()
  g.boundingSphere.radius += 2
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {t: time},
    vertexShader: `attribute vec2 seed;uniform float t;varying float a;
     void main(){float u=fract(seed.x+t*.16);vec3 p=position;
       p.y+=u*1.5;p.x+=sin(seed.y*6.28+t*.7)*u*.28;p.z+=cos(seed.y*9.4+t*.5)*u*.28;
       vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
       gl_PointSize=min(160.,(.16+u*.5)*520./-v.z);a=sin(u*3.14159)*.2;}`,
    fragmentShader: `varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(.86,1.,.8,a*(1.-d*d));}`,
  })
  const points = new T.Points(g, m)
  points.name = 'steam'
  points.userData.moving = true
  ctx.group('moves0').add(points)
  report.steam = vents.length
}
