// Small pictures of the toys, taken once each from the park's own packs and kept. The shelf is far; the picture is what you look for.
import * as T from 'three'

const SIZE = 192
const kept = new Map(), // key -> url, or '' when there is nothing to show
  wanted = new Map() // key -> [callbacks]
let maker = null,
  busy = false

/** hold(key): a mesh of a pack with its feet on 0, or null (ctx.stock.hold). The pictures are taken one at a time, between frames. */
export function picturesFrom({renderer, hold}) {
  // One studio for the whole visit: a new one each day would never be freed.
  maker = maker?.renderer === renderer ? {...maker, hold} : {renderer, hold, ...studio()}
  work()
}
/** Calls done(url) now or later; url is '' if no picture can be made. */
export function toyPicture(key, done) {
  if (kept.has(key)) return done(kept.get(key))
  if (!wanted.has(key)) wanted.set(key, [])
  wanted.get(key).push(done)
  work()
}
function work() {
  if (busy || !maker || !wanted.size) return
  busy = true
  setTimeout(() => {
    const [key, calls] = wanted.entries().next().value
    wanted.delete(key)
    let url = ''
    try {
      url = take(key)
    } catch (error) {
      console.warn('No picture of', key, error)
    }
    kept.set(key, url)
    for (const f of calls) f(url)
    busy = false
    work()
  }, 30)
}
function studio() {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(22, 1, 0.01, 40),
    sun = new T.DirectionalLight('#fff4dc', 3.4),
    cool = new T.DirectionalLight('#9fe4ff', 1.5)
  sun.position.set(-2, 4, 5)
  cool.position.set(4, 1, -2)
  scene.add(sun, cool, new T.HemisphereLight('#ffffff', '#b9d4ee', 1.7))
  const target = new T.WebGLRenderTarget(SIZE, SIZE, {type: T.HalfFloatType, samples: 4}),
    page = document.createElement('canvas')
  page.width = page.height = SIZE
  return {scene, cam, target, page, pixels: new Uint16Array(SIZE * SIZE * 4)}
}
// from the renderer's light to the page's colors
const print = v => {
  const c = Math.min(1, Math.max(0, v))
  return 255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)
}
function take(key) {
  const {renderer, hold, scene, cam, target, page, pixels} = maker,
    m = hold(key)
  if (!m) return ''
  const turn = new T.Group()
  turn.add(m)
  turn.rotation.y = -0.42
  scene.add(turn)
  scene.updateMatrixWorld(true)
  const [w, h, d] = m.userData.size || new T.Box3().setFromObject(m).getSize(new T.Vector3()).toArray(),
    r = Math.hypot(w, h, d) / 2
  cam.position.set(0, h / 2 + r * 1.7, r * 5.4)
  cam.lookAt(0, h / 2, 0)
  const was = {
    target: renderer.getRenderTarget(),
    clear: renderer.getClearColor(new T.Color()),
    alpha: renderer.getClearAlpha(),
    shadow: renderer.shadowMap.autoUpdate,
  }
  renderer.shadowMap.autoUpdate = false
  try {
    renderer.setRenderTarget(target)
    renderer.setClearColor(0, 0)
    renderer.clear()
    renderer.render(scene, cam)
    renderer.readRenderTargetPixels(target, 0, 0, SIZE, SIZE, pixels)
  } finally {
    renderer.setRenderTarget(was.target)
    renderer.setClearColor(was.clear, was.alpha)
    renderer.shadowMap.autoUpdate = was.shadow
    turn.removeFromParent()
    m.dispose?.()
  }
  const g = page.getContext('2d'),
    out = g.createImageData(SIZE, SIZE),
    half = T.DataUtils.fromHalfFloat
  let some = false
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const i = ((SIZE - 1 - y) * SIZE + x) * 4,
        o = (y * SIZE + x) * 4,
        a = Math.min(1, half(pixels[i + 3]))
      if (a > 0.004) {
        some = true
        for (let c = 0; c < 3; c++) out.data[o + c] = print(half(pixels[i + c]) / a)
        out.data[o + 3] = a * 255
      }
    }
  if (!some) return ''
  g.putImageData(out, 0, 0)
  return page.toDataURL()
}
