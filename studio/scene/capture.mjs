// Freezes a room of the park as it looks today, with the lamp light in it, so that the workbench opens in seconds. Only the lead runs this.
//   node studio/scene/capture.mjs little-lagoon
// room.json says where the room is. Writes room.bin.gz: a line of JSON (how long, then what is in it) followed by the numbers.
import {readFileSync, writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
import {inPark} from '../../park/tools/lib/browser.mjs'
import {takeTurn} from '../../park/tools/lib/turns.mjs'

/** Runs in the park's page. Points come out in the room's own frame: origin on the floor below the camera, -z ahead. */
async function freeze({origin, box, textureSize, packs, far}) {
  const {world, lens} = study,
    V3 = world.position.constructor,
    M4 = world.matrix.constructor,
    {light, FIELD} = await import('/src/render/light.mjs'),
    {power} = await import('/src/render/power.mjs'),
    back = new M4().makeTranslation(-origin[0], -origin[1], -origin[2]),
    names = [],
    textures = [],
    sheets = new Map(),
    M = new M4(),
    v = [new V3(), new V3(), new V3()]
  const code = async a => {
    const url = URL.createObjectURL(new Blob([a])),
      s = await (await fetch(url)).blob()
    return new Promise(done => {
      const r = new FileReader()
      r.onload = () => done(r.result.split(',')[1] || '')
      r.readAsDataURL(s)
    })
  }
  const picture = map => {
    const img = map.image
    if (!img || !(img instanceof HTMLCanvasElement || img instanceof HTMLImageElement || img instanceof ImageBitmap || img instanceof OffscreenCanvas)) return -1
    let i = textures.findIndex(t => t.image === img)
    if (i < 0) {
      const big = Math.max(img.width, img.height),
        k = Math.min(1, (big > 2000 ? 1200 : textureSize) / big),
        c = Object.assign(document.createElement('canvas'), {width: Math.max(1, Math.round(img.width * k)), height: Math.max(1, Math.round(img.height * k))})
      try {
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
        i = textures.push({image: img, url: c.toDataURL('image/webp', 0.6), flipY: map.flipY}) - 1
      } catch {
        return -1
      }
    }
    return i
  }
  world.updateMatrixWorld(true)
  const inside = ([x, y, z]) => x > box[0] && x < box[3] && y > box[1] && y < box[4] && z > box[2] && z < box[5]
  // the products on the shelves, in one color each, when room.json asks for them with "packs": true
  const goods = m => {
    const P = m.geometry.attributes.position,
      I = m.geometry.index?.array,
      tone = {r: 1, g: 1, b: 1, x: 1, y: 1, z: 1, w: 1, isVector4: true, fromArray(a, i = 0) { return Object.assign(this, {x: a[i], y: a[i + 1], z: a[i + 2], w: a[i + 3], r: a[i], g: a[i + 1], b: a[i + 2]}) }}
    for (let i = 0; i < m.instanceCount; i++) {
      if (!m.getVisibleAt(i)) continue
      m.getMatrixAt(i, M).premultiply(m.matrixWorld).premultiply(back)
      if (!inside([M.elements[12], M.elements[13], M.elements[14]])) continue
      const g = m.getGeometryRangeAt(m.getGeometryIdAt(i)),
        from = I ? g.indexStart : g.vertexStart,
        n = I ? g.indexCount : g.vertexCount
      m.getColorAt(i, tone)
      if (!sheets.has('lit|-1|1||')) sheets.set('lit|-1|1||', {p: [], c: [], u: [], n: [], order: 0})
      const s = sheets.get('lit|-1|1||')
      let name = names.indexOf('goods:packs')
      if (name < 0) name = names.push('goods:packs') - 1
      for (let k = from; k < from + n; k++) {
        v[0].fromBufferAttribute(P, I ? I[k] : k).applyMatrix4(M)
        if ((k - from) % 3 === 0) s.n.push(name)
        s.p.push(v[0].x, v[0].y, v[0].z)
        s.c.push(...[tone.r, tone.g, tone.b].map(a => Math.min(255, Math.round(255 * Math.sqrt(Math.max(0, a))))))
      }
    }
  }
  world.traverse(m => {
    if (m.isBatchedMesh) return packs && m.name === 'packs' && goods(m)
    if (!m.isMesh || !m.geometry?.attributes.position) return
    const path = []
    for (let q = m; q && q !== world; q = q.parent) {
      if (!q.visible && !/^(moves|props|people)/.test(q.name || '')) return
      if (q.name) path.unshift(q.name)
    }
    const beyond = far && !new RegExp(far.only).test(path.join('>')) // behind far.z only the things that far.only names, so that a view of a house does not freeze its rooms
    const mat = [].concat(m.material)[0]
    if (mat.visible === false || mat.isShaderMaterial || /^(sky|Horizon)/.test(path[0] || '')) return
    const P = m.geometry.attributes.position,
      C = mat.vertexColors && m.geometry.attributes.color,
      U = m.geometry.attributes.uv,
      I = m.geometry.index?.array,
      n = I ? I.length : P.count,
      map = mat.map && U ? picture(mat.map) : -1,
      add = mat.blending === 2,
      see = mat.transparent || add,
      lit = !mat.isMeshBasicMaterial,
      kind = [lit ? 'lit' : 'plain', map, see ? mat.opacity.toFixed(2) : 1, add ? 'add' : '', mat.alphaTest > 0 ? 'cut' : ''].join('|')
    const uv = map >= 0 && (mat.map.updateMatrix(), mat.map.matrix.elements)
    m.geometry.boundingSphere || m.geometry.computeBoundingSphere()
    const count = m.isInstancedMesh ? m.count : 1
    for (let k = 0; k < count; k++) {
      if (m.isInstancedMesh) {
        m.getMatrixAt(k, M)
        M.premultiply(m.matrixWorld)
      } else M.copy(m.matrixWorld)
      M.premultiply(back)
      const c = m.geometry.boundingSphere.center.clone().applyMatrix4(M),
        r = m.geometry.boundingSphere.radius * M.getMaxScaleOnAxis()
      if (!m.isSkinnedMesh && (c.x + r < box[0] || c.x - r > box[3] || c.y + r < box[1] || c.y - r > box[4] || c.z + r < box[2] || c.z - r > box[5])) continue
      const flip = M.determinant() < 0,
        t = m.instanceColor ? [m.instanceColor.getX(k), m.instanceColor.getY(k), m.instanceColor.getZ(k)] : [1, 1, 1],
        base = mat.color || {r: 1, g: 1, b: 1}
      let sheet,
        name = -1
      for (let i = 0; i < n; i += 3) {
        const ix = [0, 1, 2].map(j => (I ? I[i + j] : i + j))
        if (flip) ix.reverse()
        ix.forEach((q, j) => (m.isSkinnedMesh ? m.getVertexPosition(q, v[j]) : v[j].fromBufferAttribute(P, q)).applyMatrix4(M))
        const mid = [(v[0].x + v[1].x + v[2].x) / 3, (v[0].y + v[1].y + v[2].y) / 3, (v[0].z + v[1].z + v[2].z) / 3]
        if (v[1].distanceTo(v[0]) + v[2].distanceTo(v[0]) < 0.006 || !inside(mid) || (beyond && mid[2] < far.z) || (v.some(q => !inside([q.x, q.y, q.z])) && Math.max(v[0].distanceTo(v[1]), v[0].distanceTo(v[2])) > 9)) continue
        if (!sheet) {
          if (!sheets.has(kind)) sheets.set(kind, {p: [], c: [], u: [], n: [], order: m.renderOrder})
          sheet = sheets.get(kind)
          const say = `${m.userData.src || m.parent?.userData.src || ''}:${path.join('>')}`
          name = names.indexOf(say)
          if (name < 0) name = names.push(say) - 1
        }
        sheet.n.push(name)
        ix.forEach((q, j) => {
          sheet.p.push(v[j].x, v[j].y, v[j].z)
          const g = ['r', 'g', 'b'].map((a, w) => (C ? C.getComponent(q, w) : 1) * base[a] * t[w])
          sheet.c.push(...g.map(a => Math.min(255, Math.round(255 * Math.sqrt(Math.max(0, a))))))
          if (map >= 0) {
            const a = U.getX(q),
              b = U.getY(q)
            sheet.u.push(uv[0] * a + uv[3] * b + uv[6], uv[1] * a + uv[4] * b + uv[7])
          }
        })
      }
    }
  })
  const chunks = [],
    head = {names, sheets: [], textures: textures.map(({url, flipY}) => ({url, flipY}))},
    size = Math.max(...box.map(Math.abs)) + 9
  for (const [kind, s] of sheets) {
    const [type, map, opacity, add, cut] = kind.split('|')
    chunks.push(new Int16Array(s.p.map(a => Math.max(-32767, Math.min(32767, Math.round((a / size) * 32767))))), new Uint8Array(s.c), new Uint16Array(s.n), new Float32Array(s.u))
    head.sheets.push({lit: type === 'lit', map: +map, opacity: +opacity, add: !!add, cut: !!cut, points: s.p.length / 3, uv: s.u.length > 0})
  }
  head.size = size
  // the lamp light around the room, and how each land is keyed
  const f = light.uPkField.value.image,
    lo = [origin[0] + box[0] - 3 - FIELD.min.x, FIELD.min.y, -(origin[2] + box[5] + 3) - FIELD.min.z].map(Math.floor),
    hi = [origin[0] + box[3] + 3 - FIELD.min.x, 0, -(origin[2] + box[2] - 3) - FIELD.min.z].map(Math.ceil),
    cut = new Uint16Array((hi[0] - lo[0]) * (hi[2] - lo[2]) * f.depth * 4)
  let i = 0
  for (let y = 0; y < f.depth; y++)
    for (let z = lo[2]; z < hi[2]; z++)
      for (let x = lo[0]; x < hi[0]; x++) for (let q = 0; q < 4; q++) cut[i++] = f.data[4 * (x + f.width * (z + f.height * y)) + q]
  const keys = light.uPkTone.value.image,
    at = 4 * (Math.floor(origin[0] - FIELD.min.x) + keys.width * Math.floor(-origin[2] - 3 - FIELD.min.z))
  head.field = {lo, hi, depth: f.depth, key: [...keys.data.slice(at, at + 4)]}
  chunks.push(cut)
  const total = chunks.reduce((a, c) => a + ((c.byteLength + 3) & ~3), 0),
    out = new Uint8Array(total)
  let to = 0
  for (const c of chunks) {
    out.set(new Uint8Array(c.buffer, c.byteOffset, c.byteLength), to)
    to += (c.byteLength + 3) & ~3
  }
  return {head: JSON.stringify(head), data: await code(out), say: head.sheets.map(s => `${s.points / 3 | 0} ${s.lit ? 'lit' : 'plain'} ${s.map}`)}
}

const name = process.argv[2],
  here = join(dirname(fileURLToPath(import.meta.url)), name || ''),
  end = await takeTurn('park')
try {
  const room = JSON.parse(readFileSync(join(here, 'room.json')))
  await inPark('/?still&fat&seed=1#' + room.view, async page => {
    await page.waitForFunction(() => window.study?.work, null, {timeout: 420e3, polling: 400})
    await page.evaluate(() => window.study.ready).catch(() => {})
    await page.waitForTimeout(1500)
    const {head, data, say} = await page.evaluate(`(${freeze})(${JSON.stringify({textureSize: 224, ...room})})`),
      h = Buffer.from(head)
    let front = Buffer.from(String(h.length).padEnd(12)),
      pad = Buffer.alloc((4 - ((front.length + h.length) % 4)) % 4, 32)
    front = Buffer.from(String(h.length + pad.length).padEnd(12))
    const packed = gzipSync(Buffer.concat([front, h, pad, Buffer.from(data, 'base64')]), {level: 9})
    writeFileSync(join(here, 'room.bin.gz'), packed)
    console.log(say.join('\n'), '\nroom.bin.gz', Math.round(packed.length / 1024), 'kB')
  })
} finally {
  end()
}
