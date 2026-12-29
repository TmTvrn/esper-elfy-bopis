// The workbench: one room of the park, alone, with the park's own lens and light. See README.md.
// /scene/little-lagoon            walk around: drag to look, W A S D to walk, C back to the camera, T the finished picture, O old and new
// ?piece=table&save               what look.mjs opens: draws the sheet of one piece and hands it over in window.sheet
import * as T from 'three'
import {light, wireLight, mood} from '/src/render/light.mjs'
import {makeLens} from '/src/render/lens.mjs'
import {dayAt, setSky, HOURS} from '/src/render/sky.mjs'
import {mat} from '/src/style/pbr/materials.mjs'
import {dress, seams} from '/src/people/dress.mjs'
import {RECIPES} from '/src/style/pbr/recipes.mjs'
import {room} from '/src/style/pbr/room-light.mjs'

const name = location.pathname.split('/').pop(),
  here = import.meta.url,
  base = here.slice(0, here.lastIndexOf('/') + 1) + name + '/',
  q = new URLSearchParams(location.search),
  {REGIONS, GUESTS} = await import(/* @vite-ignore */ base + 'regions.mjs'),
  json = f => fetch(base + f).then(r => r.json()),
  info = await json('room.json'),
  {build, light: lightUp, ORIGIN, PIECES, LENS, KEY} = await import(/* @vite-ignore */ info.module)
const picture = src =>
  new Promise((done, no) => {
    const i = new Image()
    i.onload = () => done(i)
    i.onerror = () => no(Error('no picture ' + src))
    i.src = src
  })

/** The old room, without what the finished pieces replace. */
async function oldRoom(gone) {
  const file = await (await fetch(base + 'room.bin.gz')).arrayBuffer(),
    head2 = new Uint8Array(file, 0, 2),
    raw = head2[0] === 31 ? await new Response(new Blob([file]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : file,
    n = +new TextDecoder().decode(new Uint8Array(raw, 0, 12)),
    head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 12, n)))
  let at = 12 + n
  const take = (Kind, count) => {
      const a = new Kind(raw, at, count)
      at += (a.byteLength + 3) & ~3
      return a
    },
    group = new T.Group()
  const pictures = await Promise.all(
    head.textures.map(async t => {
      const x = new T.Texture(await picture(t.url))
      Object.assign(x, {colorSpace: T.SRGBColorSpace, flipY: t.flipY, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 4, needsUpdate: true})
      return x
    }),
  )
  const rules = [GUESTS, ...gone.flatMap(g => REGIONS[g].replaces || [])],
    k = head.size / 32767
  const hidden = (x, y, z, say) =>
    rules.some(({box: b, only, not}) => (!b || (x > b[0] && y > b[1] && z > b[2] && x < b[3] && y < b[4] && z < b[5])) && (!only || only.test(say)) && !not?.test(say))
  for (const s of head.sheets) {
    const P = take(Int16Array, 3 * s.points),
      C = take(Uint8Array, 3 * s.points),
      N = take(Uint16Array, s.points / 3),
      U = s.uv ? take(Float32Array, 2 * s.points) : null,
      p = [],
      c = [],
      u = [],
      w = [] // who is a guest
    for (let t = 0; t < s.points / 3; t++) {
      const v = Array.from({length: 9}, (_, i) => P[9 * t + i] * k)
      if (rules.length && hidden((v[0] + v[3] + v[6]) / 3, (v[1] + v[4] + v[7]) / 3, (v[2] + v[5] + v[8]) / 3, head.names[N[t]])) continue
      p.push(...v)
      for (let i = 0; i < 9; i++) c.push((C[9 * t + i] / 255) ** 2)
      if (U) for (let i = 0; i < 6; i++) u.push(U[6 * t + i])
      const guest = +/guest_/.test(head.names[N[t]])
      w.push(guest, guest, guest)
    }
    if (!p.length) continue
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)).setAttribute('color', new T.Float32BufferAttribute(c, 3))
    if (U) g.setAttribute('uv', new T.Float32BufferAttribute(u, 2))
    g.computeVertexNormals()
    const crowd = s.lit && s.opacity === 1 && w.includes(1)
    if (crowd) (g.setAttribute('aCrowd', new T.Float32BufferAttribute(w, 1)), seams(g))
    const o = {
      vertexColors: true,
      side: T.DoubleSide,
      map: s.map < 0 ? null : pictures[s.map],
      transparent: s.opacity < 1 || s.add,
      opacity: s.opacity,
      depthWrite: s.opacity === 1 && !s.add,
      blending: s.add ? T.AdditiveBlending : T.NormalBlending,
      alphaTest: s.cut ? 0.5 : 0,
    }
    const m = new T.Mesh(g, s.lit ? new T.MeshStandardMaterial({...o, roughness: 0.8}) : new T.MeshBasicMaterial(o))
    if (crowd) m.material.onBeforeCompile = s => ((s.vertexShader = 'attribute float aCrowd;\n' + s.vertexShader), dress(s, 'aCrowd'))
    m.name = 'old'
    group.add(m)
  }
  // the park's lamp light around the room
  const f = light.uPkField.value.image,
    F = head.field,
    data = take(Uint16Array, (F.hi[0] - F.lo[0]) * (F.hi[2] - F.lo[2]) * F.depth * 4)
  let i = 0
  for (let y = 0; y < F.depth; y++)
    for (let z = F.lo[2]; z < F.hi[2]; z++) for (let x = F.lo[0]; x < F.hi[0]; x++) for (let c = 0; c < 4; c++) f.data[4 * (x + f.width * (z + f.height * y)) + c] = data[i++]
  light.uPkField.value.needsUpdate = true
  const keys = light.uPkTone.value
  for (let j = 0; j < keys.image.data.length; j++) keys.image.data[j] = KEY.storeys.includes(j % 4) ? KEY.key : F.key[j % 4]
  keys.needsUpdate = true
  group.position.set(...ORIGIN)
  return group
}

const save = q.has('save'),
  piece = q.get('piece'),
  size = save ? [1672, 941] : [innerWidth, innerHeight],
  canvas = document.body.appendChild(document.createElement('canvas')),
  renderer = new T.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true}),
  world = new T.Scene(),
  cam = new T.PerspectiveCamera(info.camera.fov, size[0] / size[1], 0.045, 300),
  sun = new T.DirectionalLight(),
  sky = new T.HemisphereLight()
document.body.style.cssText = 'margin:0;overflow:hidden;background:#222;color:#eee;font:13px system-ui'
renderer.setSize(...size)
world.add(sun, sky)
const home = () => {
  cam.position.set(...info.camera.at).add(new T.Vector3(...ORIGIN))
  cam.lookAt(new T.Vector3(...info.camera.look).add(new T.Vector3(...ORIGIN)))
  cam.updateMatrixWorld()
}
home()
const all = Object.keys(PIECES).filter(p => PIECES[p].ready),
  unknown = piece && piece !== 'all' && piece !== 'materials' && !REGIONS[piece]
if (unknown) throw Error(`no piece ${piece}. There are: ${Object.keys(REGIONS).join(', ')}`)
const old = q.has('bare') ? new T.Group() : await oldRoom(q.has('gone') ? Object.keys(REGIONS) : all)
world.add(old)
const ours = build(undefined, !!piece && piece !== 'all') // the second: keep the pieces apart, for rooms that join equal materials
world.add(ours)
wireLight(world)
const lens = makeLens(renderer),
  day = dayAt(HOURS.day)
setSky(day, {sun, sky, world})
mood({day, cut: false, plain: false, sun, lens})
sun.intensity = 0 // under a roof
for (const [k, v] of Object.entries(LENS)) lens.look[k].value.set ? lens.look[k].value.set(...v) : (lens.look[k].value = v)
ours.userData.tick(0)
await lightUp(renderer, world, ours, old.children.filter(m => !m.material.transparent))
if (info.behind) world.background = new T.Color(info.behind) // what stands beyond the captured box is not there: a dusk instead of the bright day sky
const draw = () => lens.draw(() => renderer.render(world, cam), cam)

// ---------------------------------------------------------------- the sheet
const page = (w, h) => {
  const c = Object.assign(document.createElement('canvas'), {width: w, height: h})
  return [c, c.getContext('2d', {willReadFrequently: true})]
}
const COLS = 12,
  ROWS = 8
/** Outlines of both pictures on each other (picture red, ours cyan, white where they meet) and where the light and color differ. */
function compare(a, b, [x0, y0, x1, y1]) {
  const [w, h] = [a.width, a.height],
    A = a.getContext('2d').getImageData(0, 0, w, h).data,
    B = b.getContext('2d').getImageData(0, 0, w, h).data
  const blur = D => {
    let g = new Float32Array(w * h)
    for (let i = 0; i < w * h; i++) g[i] = (0.3 * D[4 * i] + 0.59 * D[4 * i + 1] + 0.11 * D[4 * i + 2]) / 255
    for (const s of [1, w, 1, w]) {
      const o = g.slice()
      for (let i = 2 * w; i < w * h - 2 * w; i++) o[i] = (g[i - 2 * s] + 2 * g[i - s] + 3 * g[i] + 2 * g[i + s] + g[i + 2 * s]) / 9
      g = o
    }
    const e = new Float32Array(w * h)
    for (let i = w; i < w * h - w; i++) e[i] = Math.hypot(g[i + 1] - g[i - 1], g[i + w] - g[i - w])
    const top = [...e.filter((_, i) => i % 7 === 0)].sort((p, r) => p - r)[Math.floor(((w * h) / 7) * 0.955)] || 1
    return e.map(v => Math.min(1, v / top))
  }
  const [ea, eb] = [blur(A), blur(B)],
    [lines, L] = page(w, h),
    [map, D] = page(w, h),
    li = L.createImageData(w, h),
    di = D.createImageData(w, h),
    sum = new Float32Array(COLS * ROWS),
    count = new Float32Array(COLS * ROWS)
  for (let i = 0; i < w * h; i++) {
    const d = Math.min(1, ((Math.abs(A[4 * i] - B[4 * i]) + Math.abs(A[4 * i + 1] - B[4 * i + 1]) + Math.abs(A[4 * i + 2] - B[4 * i + 2])) / 765) * 1.6)
    li.data.set([255 * ea[i], 255 * eb[i], 255 * eb[i], 255], 4 * i)
    di.data.set([255 * d, 255 * d, 255 * d, 255], 4 * i)
    const fx = x0 + ((i % w) / w) * (x1 - x0),
      fy = y0 + (Math.floor(i / w) / h) * (y1 - y0),
      cell = Math.min(COLS - 1, Math.floor(fx * COLS)) + COLS * Math.min(ROWS - 1, Math.floor(fy * ROWS))
    sum[cell] += d
    count[cell]++
  }
  L.putImageData(li, 0, 0)
  D.putImageData(di, 0, 0)
  const scores = []
  for (const g of [L, D]) {
    g.strokeStyle = 'rgba(255,210,60,.55)'
    g.fillStyle = '#ffd23c'
    g.font = '600 15px system-ui'
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        const X = ((c / COLS - x0) / (x1 - x0)) * w,
          Y = ((r / ROWS - y0) / (y1 - y0)) * h,
          i = c + COLS * r
        if (count[i] < (w * h) / 600) continue
        g.strokeRect(X, Y, w / (x1 - x0) / COLS, h / (y1 - y0) / ROWS)
        const s = (100 * sum[i]) / count[i],
          tag = 'ABCDEFGH'[r] + (c + 1)
        g.fillText(g === D ? `${tag} ${s.toFixed(0)}` : tag, Math.max(3, X + 4), Math.max(15, Y + 16))
        if (g === D) scores.push([tag, s])
      }
  }
  return {lines, map, scores: scores.sort((a, b) => b[1] - a[1])}
}
const crop = (img, [x0, y0, x1, y1], w) => {
  const W = img.naturalWidth || img.width,
    H = img.naturalHeight || img.height,
    h = Math.round((w * (y1 - y0) * 941) / ((x1 - x0) * 1672)),
    [c, g] = page(w, h)
  g.drawImage(img, x0 * W, y0 * H, (x1 - x0) * W, (y1 - y0) * H, 0, 0, w, h)
  return c
}
/** The piece alone on gray, from four sides. */
function around(name, w, h) {
  const g = ours.children.find(c => c.name === (REGIONS[name].of || name)),
    [out, o] = page(4 * w, h)
  if (!g) return out
  const f = REGIONS[name].focus,
    box = f ? new T.Box3(new T.Vector3(...f.slice(0, 3)), new T.Vector3(...f.slice(3))).translate(new T.Vector3(...ORIGIN)) : new T.Box3().setFromObject(g),
    mid = box.getCenter(new T.Vector3()),
    r = box.getSize(new T.Vector3()).length() / 2,
    eye = new T.PerspectiveCamera(28, w / h, 0.05, 200),
    shown = world.children.map(c => [c, c.visible]),
    parts = ours.children.map(c => [c, c.visible]),
    back = world.background,
    fog = world.fog
  old.visible = false
  for (const [c] of parts) c.visible = c === g
  world.background = new T.Color('#808080')
  world.fog = null
  renderer.setSize(w, h)
  ;(REGIONS[name].from || [[0, 0.15], [0.85, 0.35], [-0.85, 0.35], [Math.PI, 0.2]]).forEach(([a, up], i) => {
    const far = r / Math.sin((14 * Math.PI) / 180)
    eye.position.set(mid.x + far * Math.sin(a) * Math.cos(up), mid.y + far * Math.sin(up), mid.z + far * Math.cos(a) * Math.cos(up))
    eye.lookAt(mid)
    eye.updateMatrixWorld()
    renderer.setRenderTarget(null)
    lens.quality = 0
    lens.draw(() => renderer.render(world, eye), eye)
    o.drawImage(canvas, i * w, 0)
  })
  lens.quality = 2
  for (const [c, v] of [...shown, ...parts]) c.visible = v
  world.background = back
  world.fog = fog
  renderer.setSize(...size)
  return out
}
async function sheet() {
  const target = await picture(base + 'target.webp'),
    region = piece === 'all' ? {crop: [[0, 0, 1, 1]]} : REGIONS[piece]
  draw()
  const mine = page(...size)
  mine[1].drawImage(canvas, 0, 0)
  const w = 900,
    parts = region.crop.map(r => {
      const wide = Math.min(w, Math.round(((r[2] - r[0]) * 1672 * 900) / ((r[3] - r[1]) * 941))),
        a = crop(target, r, wide),
        b = crop(mine[0], r, wide)
      return {a, b, ...compare(a, b, r)}
    }),
    side = piece === 'all' ? 0 : 340,
    // a wide part takes two rows, a tall one a single row
    [out, o] = page(2 * w, parts.reduce((s, p) => s + p.a.height * (p.a.width > w / 2 ? 2 : 1), side))
  let y = 0
  for (const {a, b, lines, map} of parts) {
    const h = a.height,
      W = a.width
    if (W > w / 2) [a, b, lines, map].forEach((c, i) => o.drawImage(c, (i % 2) * w, y + (i > 1 ? h : 0)))
    else [a, b, lines, map].forEach((c, i) => o.drawImage(c, i * (W + 8), y))
    y += W > w / 2 ? 2 * h : h
  }
  if (side) o.drawImage(around(piece, w / 2, side), 0, y)
  const scores = parts.flatMap(p => p.scores).sort((p, q) => q[1] - p[1])
  let faces = 0,
    meshes = 0
  const whole = piece === 'all' ? ours : ours.children.find(c => c.name === (REGIONS[piece].of || piece))
  whole?.traverse(m => m.isMesh && (meshes++, (faces += ((m.geometry.index?.count || m.geometry.attributes.position.count) / 3) * (m.isInstancedMesh ? m.count : 1))))
  const total = scores.reduce((s, x) => s + x[1], 0) / scores.length
  return {
    picture: out.toDataURL('image/webp', 0.86),
    view: mine[0].toDataURL('image/webp', 0.9),
    lines: [`difference ${total.toFixed(1)} (0 is the same)`, 'worst cells: ' + scores.slice(0, 6).map(([t, s]) => `${t} ${s.toFixed(0)}`).join(', '), `${Math.round(faces)} triangles, ${meshes} meshes`],
  }
}
/** Every material on a ball and a block, to choose from. */
function materials() {
  old.visible = ours.visible = false
  const names = Object.keys(RECIPES),
    g = new T.Group(),
    W = 1800,
    H = 1370
  return import('/src/style/pbr/kit.mjs').then(({Set3, block, turned, rope, leaf}) => {
    const s = new Set3('materials')
    names.forEach((n, i) => {
      const x = (i % 6) * 1.1 - 2.75,
        y = -Math.floor(i / 6) * 1.12 + 1.7
      if (n === 'rope') s.add(n, rope([x - 0.4, y + 0.2, 0], [x + 0.4, y + 0.2, 0], 0.3, 0.05))
      else if (n === 'leaf') for (const a of [-0.6, 0, 0.6]) s.add(n, leaf(0.7, 0.3, 0.5), {at: [x, y - 0.35, 0], turn: [0, 0, a]})
      else {
        s.add(n, turned([[0, -0.3], [0.17, -0.27], [0.27, -0.14], [0.3, 0], [0.27, 0.14], [0.17, 0.27], [0, 0.3]], 14), {at: [x - 0.2, y + 0.05, 0.05], smooth: n === 'crystal' ? 0 : 50, scale: 0.6})
        s.add(n, block(0.44, 0.5, 0.4, 0.03), {at: [x + 0.28, y - 0.05, -0.1], turn: [0.1, -0.5, 0], scale: 0.6})
      }
    })
    g.add(s.finish())
    g.position.set(ORIGIN[0], ORIGIN[1] + 1.5, ORIGIN[2] - 4)
    world.add(g)
    wireLight(world)
    room.uShadeLo.value.set(-1e4, 0, -1e4)
    room.uDome.value.set(ORIGIN[0] - 1.5, 4.6, ORIGIN[2] - 1, 1)
    room.uCaustic.value = 0
    world.background = new T.Color('#6a6c70')
    renderer.setSize(W, H)
    cam.aspect = W / H
    cam.fov = 45
    cam.position.set(ORIGIN[0], ORIGIN[1] + 1.65, ORIGIN[2] + 2.0)
    cam.lookAt(ORIGIN[0], ORIGIN[1] + 1.5, ORIGIN[2] - 4)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    lens.quality = 0
    draw()
    const [c, o] = page(W, H)
    o.drawImage(canvas, 0, 0)
    o.fillStyle = '#fff'
    o.font = '600 20px system-ui'
    const v = new T.Vector3()
    names.forEach((n, i) => {
      v.set((i % 6) * 1.1 - 2.75, -Math.floor(i / 6) * 1.12 + 1.7 - 0.47, 0).add(g.position).project(cam)
      o.fillText(n, (v.x * 0.5 + 0.5) * W - 40, (0.5 - v.y * 0.5) * H)
    })
    return {picture: c.toDataURL('image/webp', 0.9), lines: names}
  })
}
/** What stands at a spot of the picture, 0..1 from the left and from the top. For the console and for the lead. */
window.at = (u, v) => {
  const r = new T.Raycaster()
  r.setFromCamera(new T.Vector2(2 * u - 1, 1 - 2 * v), cam)
  const h = r.intersectObjects([old, ours], true).find(x => !x.object.material.transparent)
  return h && [h.object.name, ...h.point.sub(new T.Vector3(...ORIGIN)).toArray().map(x => +x.toFixed(2))]
}
/** The spot of the picture where a point of the room lands. */
window.spot = p => {
  const v = new T.Vector3(...p).add(new T.Vector3(...ORIGIN)).project(cam)
  return [+(v.x / 2 + 0.5).toFixed(3), +(0.5 - v.y / 2).toFixed(3)]
}
/** The point of the room behind a spot of the picture, at depth z. */
window.deep = (u, v, z) => {
  const o = new T.Vector3(...ORIGIN),
    d = new T.Vector3(2 * u - 1, 1 - 2 * v, 0.5).unproject(cam).sub(cam.position)
  return cam.position.clone().sub(o).addScaledVector(d, (z - cam.position.z + o.z) / d.z).toArray().map(x => +x.toFixed(2))
}
/** The room from places of your own, two pictures in a row. q cam: 'x,y,z>x,y,z>fov' in the room, more of them behind |. */
function views(list) {
  const [w, h] = [900, 506],
    [out, o] = page(2 * w, h * Math.ceil(list.length / 2)),
    eye = new T.PerspectiveCamera(60, w / h, 0.05, 200)
  renderer.setSize(w, h)
  list.forEach((c, i) => {
    const [from, to, fov] = c.split('>')
    eye.fov = +fov || 60
    eye.updateProjectionMatrix()
    eye.position.set(...from.split(',').map(Number)).add(ours.position)
    eye.lookAt(new T.Vector3(...to.split(',').map(Number)).add(ours.position))
    eye.updateMatrixWorld()
    lens.draw(() => renderer.render(world, eye), eye)
    o.drawImage(canvas, (i % 2) * w, h * (i >> 1))
  })
  renderer.setSize(...size)
  return out.toDataURL('image/webp', 0.9)
}
if (save && q.has('cam')) window.views = views(q.get('cam').split('|'))
/** One more picture for peek.mjs: a part of the finished picture's own view, enlarged ([left, top, right, bottom], 0..1), or a camera of its own. */
window.shot = (crop, from, to, fov = 60) => {
  home()
  cam.fov = from ? fov : info.camera.fov
  cam.clearViewOffset()
  if (crop) cam.setViewOffset(1672, 941, crop[0] * 1672, crop[1] * 941, (crop[2] - crop[0]) * 1672, (crop[3] - crop[1]) * 941)
  if (from) {
    cam.position.set(...from).add(new T.Vector3(...ORIGIN))
    cam.lookAt(new T.Vector3(...to).add(new T.Vector3(...ORIGIN)))
  }
  const wide = crop ? ((crop[2] - crop[0]) * 1672) / ((crop[3] - crop[1]) * 941) : 1672 / 941
  renderer.setSize(1400, Math.round(1400 / wide))
  cam.aspect = from ? wide : 1672 / 941
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  draw()
  return canvas.toDataURL('image/jpeg', 0.9)
}
/** The room from any other place: at and look in the room's frame. Returns a picture. For checks from a script. */
window.snap = (at, look, fov = info.camera.fov) => {
  const o = new T.Vector3(...ORIGIN),
    was = cam.fov
  cam.fov = fov
  cam.updateProjectionMatrix()
  cam.position.set(...at).add(o)
  cam.lookAt(new T.Vector3(...look).add(o))
  cam.updateMatrixWorld()
  draw()
  const d = canvas.toDataURL('image/webp', 0.92)
  cam.fov = was
  cam.updateProjectionMatrix()
  home()
  return d
}
if (save) window.sheet = q.has('peek') ? {} : piece === 'materials' ? await materials() : await sheet()
else {
  // ---------------------------------------------------------------- by hand
  const keys = {},
    over = document.body.appendChild(Object.assign(await picture(base + 'target.webp'), {hidden: true}))
  over.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;opacity:.5;pointer-events:none'
  document.body.append(Object.assign(document.createElement('div'), {textContent: 'drag: look · WASD: walk · C: camera · T: picture · O: old room'}))
  document.body.lastChild.style.cssText = 'position:fixed;left:12px;bottom:10px;text-shadow:0 1px 2px #000'
  addEventListener('keydown', e => {
    keys[e.key.toLowerCase()] = true
    if (e.key === 'c') home()
    if (e.key === 't') over.hidden = !over.hidden
    if (e.key === 'o') old.visible = !old.visible
  })
  addEventListener('keyup', e => (keys[e.key.toLowerCase()] = false))
  addEventListener('pointermove', e => {
    if (!e.buttons) return
    const r = new T.Euler().setFromQuaternion(cam.quaternion, 'YXZ')
    cam.quaternion.setFromEuler(new T.Euler(r.x + e.movementY * 0.003, r.y + e.movementX * 0.003, 0, 'YXZ'))
  })
  addEventListener('resize', () => {
    renderer.setSize(innerWidth, innerHeight)
    cam.aspect = innerWidth / innerHeight
    cam.updateProjectionMatrix()
  })
  let last = 0
  renderer.setAnimationLoop(t => {
    const d = Math.min(0.1, (t - last) / 1000) * 1.6
    last = t
    const go = new T.Vector3((keys.d ? 1 : 0) - (keys.a ? 1 : 0), 0, (keys.s ? 1 : 0) - (keys.w ? 1 : 0)).applyQuaternion(cam.quaternion).setY(0)
    if (go.lengthSq()) cam.position.addScaledVector(go.normalize(), d)
    cam.updateMatrixWorld()
    ours.userData.tick(t / 1000)
    draw()
  })
}
