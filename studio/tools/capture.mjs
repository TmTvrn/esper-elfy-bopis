// Freezes how a model looks in the park today as models/<name>/before.bin. Only the person who adds models needs this.
//   node studio/tools/capture.mjs            every model that has no before.bin yet
//   node studio/tools/capture.mjs scarfling  these, again
// info.json says where the model is, in `from`:
//   {props: ['chair_out']}                                kit props, by name
//   {place: 'fig_ollo', box: [w, h, d]}                   what stands where the plan puts that prop, inside a box in meters
//   {at: [x, y, north], turn: 0, box: [w, h, d], only: 'words', not: 'words'}   what stands at a place, facing `turn`; mesh names can narrow it
//   {object: 'host fitter', only, not, box}               a named thing in the scene, with all that hangs on it
//   {mesh: 'Bobbins'}                                     every mesh whose name starts so, as it was made
//   {module: '/src/x.mjs', make: 'name', args: []}        whatever that function builds
import {existsSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {inPark} from '../../park/tools/lib/browser.mjs'
import {MODELS, info, slugs} from '../server.mjs'

/** Runs in the park's page. Returns {triangles, size, data} with before.bin as base64. */
export async function capture(from) {
  const {world} = study,
    V3 = world.position.constructor,
    M4 = world.matrix.constructor,
    kit = await import('/src/core/prop-kit.mjs'),
    {ctx} = await import('/src/core/scene-context.mjs'),
    out = {solid: [], glow: [], glass: []},
    v = [new V3(), new V3(), new V3()],
    M = new M4(),
    back = new M4(),
    [w, h, d] = from.box || [1e9, 1e9, 1e9],
    low = from.low ?? (from.box ? -0.02 : -1e9),
    side = from.shift || [0, 0],
    only = from.only && new RegExp(from.only),
    not = from.not && new RegExp(from.not)
  const add = (g, kind, base, tint) => {
    const P = g.attributes.position,
      C = g.attributes.color,
      I = g.index?.array,
      n = I ? I.length : P.count,
      flip = M.determinant() < 0
    return mesh => {
      for (let i = 0; i < n; i += 3) {
        const ix = [0, 1, 2].map(j => (I ? I[i + j] : i + j)),
          mid = [0, 0, 0]
        if (flip) ix.reverse()
        ix.forEach((k, j) => {
          if (mesh?.isSkinnedMesh) mesh.getVertexPosition(k, v[j])
          else v[j].fromBufferAttribute(P, k)
          v[j].applyMatrix4(M)
          mid[0] += v[j].x / 3
          mid[1] += v[j].y / 3
          mid[2] += v[j].z / 3
        })
        if (v.some(q => Math.abs(q.x - side[0]) > w / 2 + 0.12 || Math.abs(q.z - side[1]) > d / 2 + 0.12)) continue // floors and walls that pass through
        if (Math.abs(mid[0] - side[0]) > w / 2 || mid[1] < low || mid[1] > h || Math.abs(mid[2] - side[1]) > d / 2) continue
        out[kind].push(
          ix.map((k, j) => [v[j].x, v[j].y, v[j].z, ...['r', 'g', 'b'].map((c, q) => (C ? C.getComponent(k, q) : 1) * base[c] * tint[q])]),
        )
      }
    }
  }
  const walk = (root, need) => {
    root.updateMatrixWorld(true)
    root.traverse(m => {
      if (!m.isMesh || !m.geometry?.attributes.position) return
      const names = []
      let shown = true
      for (let q = m; q && q !== world; q = q.parent) {
        if (q.name) names.unshift(q.name)
        if (!q.visible && q !== root) shown = need && q.name && /^(moves|props|people)/.test(q.name)
      }
      const name = names.join('>')
      if ((only && !only.test(name)) || not?.test(name) || (shown === false && !need)) return
      const mat = [].concat(m.material)[0],
        kind = mat.transparent && mat.opacity < 0.95 ? 'glass' : mat.type === 'MeshBasicMaterial' ? 'glow' : 'solid',
        base = mat.color || {r: 1, g: 1, b: 1}
      for (let k = 0; k < (m.isInstancedMesh ? m.count : 1); k++) {
        if (m.isInstancedMesh) {
          m.getMatrixAt(k, M)
          M.premultiply(m.matrixWorld)
        } else M.copy(m.matrixWorld)
        M.premultiply(back)
        // skip copies far away from the box
        m.geometry.boundingSphere || m.geometry.computeBoundingSphere()
        const s = m.geometry.boundingSphere,
          c = s.center.clone().applyMatrix4(M),
          r = s.radius * M.getMaxScaleOnAxis()
        if (Math.abs(c.x) - r > w / 2 + 5 || Math.abs(c.z) - r > d / 2 + 5 || c.y - r > h + 5) continue
        const i = m.isInstancedMesh && m.instanceColor,
          tint = i ? [i.getX(k), i.getY(k), i.getZ(k)] : [1, 1, 1]
        add(m.geometry, kind, base, tint)(m)
      }
    })
  }
  const white = {r: 1, g: 1, b: 1}
  if (from.props) {
    for (const n of from.props) {
      const g = kit.geometry(n)
      for (const kind of ['solid', 'glow', 'glass']) if (g[kind]) add(g[kind], kind, white, [1, 1, 1])()
    }
  } else if (from.mesh) {
    // the shape itself, without the places where it stands
    world.traverse(m => {
      if (m.isMesh && m.name.startsWith(from.mesh)) add(m.geometry, m.material.type === 'MeshBasicMaterial' ? 'glow' : 'solid', m.material.color, [1, 1, 1])()
    })
  } else if (from.make) {
    let thing = (await import(from.module))[from.make]
    if (typeof thing === 'function') thing = await thing(...(from.args || []))
    if (from.pick) for (const k of from.pick) thing = thing[k]
    if (thing.isObject3D || thing.group) walk(thing.group || thing)
    else for (const kind of ['solid', 'glow', 'glass']) if (thing[kind]) add(thing[kind], kind, white, [1, 1, 1])()
  } else if (from.object) {
    const o = world.getObjectByName(from.object)
    if (!o) throw Error('no object ' + from.object)
    world.updateMatrixWorld(true)
    back.copy(o.matrixWorld).invert()
    walk(o)
  } else {
    if (!from.box) throw Error('a place needs a box')
    let {at, turn = 0} = from
    if (from.place) {
      const row = ctx.P.props.find(q => q[0] === from.place && (from.level === undefined || q[1] === from.level))
      if (!row) throw Error('not placed: ' + from.place)
      at = [row[2], ctx.D.levels[row[1]] + (row[5] || 0), row[3]]
      turn = row[4] || 0
    }
    back.makeRotationY(turn).setPosition(at[0], at[1], -at[2]).invert()
    walk(world, true)
  }
  // to the middle, standing on the floor, front towards +z
  const all = [...out.solid, ...out.glow, ...out.glass].flat(),
    lo = [0, 1, 2].map(a => all.reduce((m, p) => Math.min(m, p[a]), Infinity)),
    hi = [0, 1, 2].map(a => all.reduce((m, p) => Math.max(m, p[a]), -Infinity))
  if (!all.length) throw Error('nothing there')
  const move = from.keep || ((from.props || from.mesh) && !from.center) ? [0, 0, 0] : [-(lo[0] + hi[0]) / 2, -lo[1], -(lo[2] + hi[2]) / 2],
    turned = ((from.face || 0) * Math.PI) / 180,
    spin = ([x, y, z]) => [x * Math.cos(turned) + z * Math.sin(turned), y, z * Math.cos(turned) - x * Math.sin(turned)]
  const unit = Math.max(...lo.map(Math.abs), ...hi.map(Math.abs), ...hi.map((q, i) => q - lo[i])) / 32000,
    kinds = [],
    body = []
  const srgb = c => Math.round(255 * Math.min(1, Math.max(0, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)))
  for (const kind of ['solid', 'glow', 'glass']) {
    if (!out[kind].length) continue
    const seen = new Map(),
      P = [],
      C = [],
      I = []
    for (const t of out[kind])
      for (const p of t) {
        const at = spin([p[0] + move[0], p[1] + move[1], p[2] + move[2]]).map(q => Math.round(q / unit)),
          c = p.slice(3).map(srgb),
          key = at + '|' + c
        if (!seen.has(key)) {
          seen.set(key, P.length / 3)
          P.push(...at)
          C.push(...c)
        }
        I.push(seen.get(key))
      }
    kinds.push([kind, P.length / 3, I.length / 3])
    body.push(new Uint8Array(new Int16Array(P).buffer), new Uint8Array(C), new Uint8Array(new (P.length / 3 > 65535 ? Uint32Array : Uint16Array)(I).buffer))
  }
  const blob = new Blob([JSON.stringify({unit, kinds}) + '\n', ...body]),
    data = await new Promise(done => {
      const r = new FileReader()
      r.onload = () => done(r.result.split(',')[1])
      r.readAsDataURL(blob)
    })
  return {triangles: kinds.reduce((n, k) => n + k[2], 0), size: hi.map((q, i) => +(q - lo[i]).toFixed(2)), data}
}

if (process.argv[1]?.endsWith('capture.mjs')) {
  const names = process.argv.slice(2),
    todo = (names.length ? names : slugs().filter(s => !existsSync(join(MODELS, s, 'before.bin')))).map(info)
  if (todo.length)
    await inPark('/?still', async page => {
      await page.waitForFunction(() => window.study?.now, null, {timeout: 300_000, polling: 500})
      for (const m of todo) {
        const r = await page.evaluate(capture, m.from).catch(e => ({error: e.message.split('\n')[0]}))
        if (r.error) console.log(m.slug, 'FAILED', r.error)
        else {
          writeFileSync(join(MODELS, m.slug, 'before.bin'), Buffer.from(r.data, 'base64'))
          console.log(m.slug, r.triangles, r.size.join(' x '))
        }
      }
    })
}
