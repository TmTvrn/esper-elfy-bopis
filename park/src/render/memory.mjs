// Memory, after the park is built. Works from the finished scene, with no lists:
//  pictures of one flat colour or a plain gradient shrink to almost nothing, the rest to what their size on the wall can
//  show; small signs and prints are gathered onto a few large sheets; everything goes to the graphics card at once and is
//  then dropped from the page. Vertex colours and normals take half the bytes, and unlit shapes carry no normals.
import * as T from 'three'

const PAINT = 200,
  LETTERS = 350 // texels a metre worth keeping, seen from two metres
const FLOOR = 96 // never shrink a picture below this many texels on its long side
const SHEET = 4096,
  GUTTER = 4,
  SMALL = [1024, 520] // sheet width; space round each picture; the largest that goes on a sheet

// How many metres one whole picture covers, and every mesh that uses it.
function survey(world) {
  const out = new Map(),
    M = new T.Matrix4(),
    a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3(),
    u = new T.Vector2(),
    v = new T.Vector2(),
    w = new T.Vector2()
  world.traverse(o => {
    const mats = [o.material].flat().filter(Boolean)
    const maps = mats.flatMap(m => [...Object.values(m), ...Object.values(m.uniforms || {}).map(x => x?.value)].filter(t => t?.isTexture))
    if (!maps.length) return
    for (const t of maps) {
      let e = out.get(t)
      if (!e) out.set(t, (e = {metres: 0, users: [], loose: false}))
      e.users.push(o)
      // only a plain mesh with the picture as its colour map can take it from a sheet
      if (
        !o.isMesh ||
        o.isSkinnedMesh ||
        Array.isArray(o.material) ||
        o.material.map !== t ||
        Object.values(o.material).filter(x => x === t).length > 1 ||
        o.material.isShaderMaterial
      )
        e.loose = true
    }
    const g = o.geometry
    if (!o.isMesh || !g?.attributes.uv) return
    const p = g.attributes.position,
      uv = g.attributes.uv,
      ix = g.index,
      n = (ix ? ix.count : p.count) / 3,
      step = Math.max(1, (n / 300) | 0)
    let scale = o.matrixWorld.getMaxScaleOnAxis()
    if (o.isInstancedMesh) {
      let s = 0
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, M)
        s = Math.max(s, M.getMaxScaleOnAxis())
      }
      scale *= s
    }
    let area = 0,
      cover = 0
    for (let t = 0; t < n; t += step) {
      const i = ix ? ix.getX(3 * t) : 3 * t,
        j = ix ? ix.getX(3 * t + 1) : 3 * t + 1,
        k = ix ? ix.getX(3 * t + 2) : 3 * t + 2
      a.fromBufferAttribute(p, i)
      b.fromBufferAttribute(p, j)
      c.fromBufferAttribute(p, k)
      u.fromBufferAttribute(uv, i)
      v.fromBufferAttribute(uv, j)
      w.fromBufferAttribute(uv, k)
      const t2 = Math.abs((v.x - u.x) * (w.y - u.y) - (v.y - u.y) * (w.x - u.x))
      if (t2 < 1e-8) continue
      area += b.sub(a).cross(c.sub(a)).length()
      cover += t2
    }
    if (!cover) return
    const metres = Math.sqrt(area / cover) * scale
    for (const t of maps) {
      const e = out.get(t)
      e.metres = Math.max(e.metres, metres / Math.sqrt(Math.abs(t.repeat.x * t.repeat.y) || 1))
    }
  })
  return out
}

const canvas = (w, h) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

// 'flat', 'rows' (each row one colour), 'columns', or null for a real picture. A band across the middle settles most real
// pictures without reading the whole of them: what is not uniform inside the band is not uniform at all.
function plain(image) {
  const W = image.width,
    H = image.height,
    c = canvas(W, H),
    x = c.getContext('2d', {willReadFrequently: true})
  const look = (y0, h) => {
    const d = new Uint32Array(x.getImageData(0, y0, W, h).data.buffer)
    let rows = true,
      cols = true
    for (let y = 0; y < h && (rows || cols); y++)
      for (let k = 0, o = y * W; k < W; k++) {
        const p = d[o + k]
        if (rows && p !== d[o]) rows = false
        if (cols && p !== d[k]) cols = false
        if (!rows && !cols) break
      }
    return rows && cols ? 'flat' : rows ? 'rows' : cols ? 'columns' : null
  }
  let kind = null
  const band = Math.min(8, H),
    top = (H - band) >> 1
  x.drawImage(image, 0, top, W, band, 0, top, W, band)
  if (look(top, band)) {
    x.clearRect(0, 0, W, H)
    x.drawImage(image, 0, 0)
    kind = look(0, H)
  }
  c.width = c.height = 1
  return kind
}

function resized(image, w, h) {
  const c = canvas(w, h),
    x = c.getContext('2d')
  x.imageSmoothingQuality = 'high'
  x.drawImage(image, 0, 0, w, h)
  return c
}
const kindOf = i => i instanceof HTMLCanvasElement || i instanceof HTMLImageElement || i instanceof ImageBitmap
const usable = t =>
  !(t.isDataTexture || t.isCubeTexture || t.isVideoTexture || t.isRenderTargetTexture || t.isCompressedTexture) &&
  t.image?.width &&
  t.image.complete !== false &&
  kindOf(t.image)

// may this texture be moved onto a sheet?
function fits(t, e, w, h) {
  if (e.loose || w > SMALL[0] || h > SMALL[1]) return false
  if (
    t.wrapS !== T.ClampToEdgeWrapping ||
    t.wrapT !== T.ClampToEdgeWrapping ||
    t.repeat.x !== 1 ||
    t.repeat.y !== 1 ||
    t.offset.x ||
    t.offset.y ||
    t.rotation ||
    t.channel
  )
    return false
  return e.users.every(o => {
    const uv = o.geometry.attributes.uv
    if (!uv || uv.isInterleavedBufferAttribute) return false
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i)
      if (u < -0.002 || u > 1.002 || v < -0.002 || v > 1.002) return false
    }
    return true
  })
}

// shelf packing: tallest first, then one canvas for each group of like settings
function gather(renderer, groups, stats) {
  const moved = new Map() // geometry and place on a sheet -> the geometry that points there
  for (const list of groups.values()) {
    list.sort((a, b) => b.h - a.h || b.w - a.w)
    while (list.length) {
      let x = 0,
        y = 0,
        row = 0,
        n = 0
      for (; n < list.length; n++) {
        const q = list[n],
          w = Math.ceil((q.w + 2 * GUTTER) / 8) * 8,
          h = Math.ceil((q.h + 2 * GUTTER) / 8) * 8
        if (x + w > SHEET) {
          x = 0
          y += row
          row = 0
        }
        if (y + h > SHEET) break
        q.x = x + GUTTER
        q.y = y + GUTTER
        x += w
        row = Math.max(row, h)
      }
      const on = list.splice(0, n),
        height = Math.ceil((y + row) / 256) * 256,
        sheet = canvas(SHEET, height),
        c = sheet.getContext('2d')
      c.imageSmoothingQuality = 'high'
      for (const q of on) {
        // stretched underneath first, so the gutter carries the picture's own edge colours into the smaller mip levels
        c.drawImage(q.image, q.x - GUTTER, q.y - GUTTER, q.w + 2 * GUTTER, q.h + 2 * GUTTER)
        c.clearRect(q.x, q.y, q.w, q.h)
        c.drawImage(q.image, q.x, q.y, q.w, q.h)
      }
      stats.mark?.('compose')
      const like = on[0].texture,
        tex = new T.CanvasTexture(sheet)
      for (const k of ['colorSpace', 'anisotropy', 'magFilter', 'minFilter', 'premultiplyAlpha']) tex[k] = like[k]
      tex.name = 'sheet'
      for (const q of on) {
        for (const o of q.entry.users) {
          const g = o.geometry,
            key = g.uuid + ':' + q.x + ':' + q.y + ':' + stats.sheets
          let out = moved.get(key)
          if (!out) {
            out = new T.BufferGeometry()
            const from = g.userData.plain || g
            for (const [name, a] of Object.entries(from.attributes)) out.setAttribute(name, a)
            out.setIndex(from.index)
            out.groups = from.groups.map(v => ({...v}))
            out.drawRange = {...from.drawRange}
            out.boundingBox = from.boundingBox
            out.boundingSphere = from.boundingSphere
            const uv = from.attributes.uv,
              to = new Float32Array(uv.count * 2)
            for (let i = 0; i < uv.count; i++) {
              to[2 * i] = (q.x + Math.min(1, Math.max(0, uv.getX(i))) * q.w) / SHEET
              to[2 * i + 1] = 1 - (q.y + (1 - Math.min(1, Math.max(0, uv.getY(i)))) * q.h) / height
            }
            out.setAttribute('uv', new T.BufferAttribute(to, 2))
            out.userData = {...from.userData, onSheet: true, plain: from}
            moved.set(key, out)
          }
          q.to ??= new Map()
          q.to.set(o, out)
        }
      }
      // every user of these pictures now takes them from the sheet
      for (const q of on) {
        for (const [o, g] of q.to) {
          if (o.geometry !== g) {
            o.geometry.dispose()
            o.geometry = g
          }
          o.material.map = tex
          o.material.needsUpdate = true
        }
        q.texture.dispose()
        for (const i of [q.source, q.image])
          if (i instanceof HTMLCanvasElement) i.width = i.height = 1
          else if (i instanceof ImageBitmap) i.close()
      }
      stats.mark?.('repoint')
      send(renderer, [tex], sheet, stats)
      stats.mark?.('sheetUpload')
      stats.sheets++
      stats.onSheets += on.length
    }
  }
}

// to the card now; the page keeps only the size, so there is no second copy
function send(renderer, textures, data, stats) {
  const source = textures[0].source
  source.data = data
  for (const t of textures) {
    t.dispose()
    t.needsUpdate = true
    renderer.initTexture(t)
  }
  source.data = {width: data.width, height: data.height}
  stats.after += data.width * data.height * 4
  if (data instanceof HTMLCanvasElement) data.width = data.height = 1
  else if (data instanceof ImageBitmap) data.close()
}

function pictures(renderer, world, stats) {
  const by = new Map() // one entry for each picture, with every texture that uses it
  let u = performance.now()
  const found = survey(world)
  const lap = k => {
    const v = performance.now()
    stats.split[k] = Math.round((stats.split[k] ?? 0) + v - u)
    u = v
  }
  lap('survey')
  for (const [t, e] of found) {
    if (!usable(t) || !e.metres) continue
    let s = by.get(t.source)
    if (!s) by.set(t.source, (s = {image: t.image, textures: [], metres: 0, entries: []}))
    s.textures.push(t)
    s.entries.push(e)
    s.metres = Math.max(s.metres, e.metres)
  }
  const groups = new Map()
  for (const [source, {image, textures, entries, metres}] of by) {
    lap('other')
    const W = image.width,
      H = image.height,
      kind = plain(image)
    lap('plain')
    let w = W,
      h = H
    if (kind === 'flat') {
      w = h = 4
      stats.plain++
    } else if (kind === 'rows') {
      w = 4
      h = Math.min(H, 256)
      stats.plain++
    } else if (kind === 'columns') {
      w = Math.min(W, 256)
      h = 4
      stats.plain++
    } else {
      const want = (Math.max(W / H, H / W) >= 1.6 ? LETTERS : PAINT) * metres,
        s = Math.min(1, Math.max(want, FLOOR) / Math.max(W, H))
      w = Math.max(1, Math.round(W * s))
      h = Math.max(1, Math.round(H * s))
    }
    stats.before += W * H * 4
    const t = textures[0]
    if (textures.length === 1 && fits(t, entries[0], w, h)) {
      const key = [t.colorSpace, t.anisotropy, t.magFilter, t.minFilter, t.premultiplyAlpha].join()
      let list = groups.get(key)
      if (!list) groups.set(key, (list = []))
      // a bitmap is stored the way up it is uploaded; a sheet is a canvas and is turned over
      let from = image
      if (image instanceof ImageBitmap && !t.flipY) {
        from = canvas(W, H)
        const x = from.getContext('2d')
        x.translate(0, H)
        x.scale(1, -1)
        x.drawImage(image, 0, 0)
      }
      list.push({texture: t, entry: entries[0], image: from, source: image, w, h})
      continue
    }
    let data = image
    if (w !== W || h !== H) {
      data = resized(image, w, h)
      stats.shrunk++
      lap('resize')
      // a bitmap is uploaded as it stands; a canvas would be turned over
      if (image instanceof ImageBitmap) for (const t of textures) t.flipY = false
    }
    send(renderer, textures, data, stats)
    lap('upload')
    if (data !== image) {
      if (image instanceof HTMLCanvasElement) image.width = image.height = 1
      else if (image instanceof ImageBitmap) image.close()
    }
    stats.pictures++
  }
  lap('other')
  stats.mark = lap
  gather(renderer, groups, stats)
  delete stats.mark
}

// Colours and normals need no more than sixteen bits. Readers go through getX and friends, which undo the packing.
function vertices(world, stats) {
  const done = new Map()
  const pack = (a, Type, top, low) => {
    if (done.has(a)) return done.get(a)
    const x = a.array
    let out = null
    if (x instanceof Float32Array && !a.isInterleavedBufferAttribute && !a.isInstancedBufferAttribute && a.usage === T.StaticDrawUsage) {
      let fits = true
      for (let i = 0; i < x.length; i++)
        if (!(x[i] >= low && x[i] <= 1.0001)) {
          fits = false
          break
        }
      if (fits) {
        const y = new Type(x.length)
        for (let i = 0; i < x.length; i++) y[i] = Math.round(Math.min(1, x[i]) * top)
        out = new T.BufferAttribute(y, a.itemSize, true)
        stats.packed += x.byteLength - y.byteLength
      }
    }
    done.set(a, out)
    return out
  }
  const seen = new Set(),
    dull = new Set(),
    lit = new Set()
  world.traverse(o => {
    if (o.geometry)
      ([o.material].flat().every(m => m?.isMeshBasicMaterial && !m.envMap) && o.isMesh && !o.isSkinnedMesh ? dull : lit).add(o.geometry)
  })
  for (const g of lit) dull.delete(g)
  world.traverse(o => {
    const g = o.geometry
    if (!o.isMesh || !g || seen.has(g) || o.isSkinnedMesh) return
    seen.add(g)
    // unlit paint never reads a normal
    if (g.attributes.normal && dull.has(g)) {
      stats.packed += g.attributes.normal.array.byteLength
      g.dispose()
      g.deleteAttribute('normal')
    }
    const color = g.attributes.color && pack(g.attributes.color, Uint16Array, 65535, 0),
      normal = g.attributes.normal && pack(g.attributes.normal, Int16Array, 32767, -1.0001)
    if (!color && !normal) return
    g.dispose() // the old buffers leave the card; they are sent again when next drawn
    if (color) g.setAttribute('color', color)
    if (normal) g.setAttribute('normal', normal)
  })
}

export function lean(renderer, world) {
  const stats = {pictures: 0, shrunk: 0, plain: 0, sheets: 0, onSheets: 0, before: 0, after: 0, packed: 0, split: {}},
    t = performance.now()
  world.updateMatrixWorld(true)
  vertices(world, stats)
  stats.split.vertices = Math.round(performance.now() - t)
  pictures(renderer, world, stats)
  stats.ms = performance.now() - t
  return stats
}

// A lost graphics context cannot be rebuilt (the pictures are only on the card): say so, and offer the one way on.
export function lostPicture(canvas) {
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      const box = document.createElement('div'),
        line = document.createElement('p'),
        again = document.createElement('button')
      box.style.cssText =
        'position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#1b1430;color:#fff;font:18px system-ui,sans-serif'
      line.textContent = 'The picture stopped. Reload the page.'
      again.textContent = 'Reload'
      again.style.cssText = 'font:inherit;padding:10px 26px;cursor:pointer'
      again.onclick = () => location.reload()
      box.append(line, again)
      document.body.append(box)
    },
    {once: true},
  )
}
