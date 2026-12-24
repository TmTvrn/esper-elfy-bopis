// Faces for the roster, the messages and the Crew page: each figure photographed once, head and shoulders.
import * as T from 'three'
import {createFigure} from './figures/index.mjs'
import {PEOPLE} from './people.mjs'

const SIZE = 320
// where the lens looks, and how much it takes in, for each body
const FRAME = {ottaline: [1.8, 0.95], pim: [1.3, 0.85], pell: [2.02, 0.85], gutter: [0.55, 1.05], desk: [0.95, 1.15], brightly: [1.55, 1]}
let cache = null

export function portraits() {
  if (cache) return cache
  cache = {}
  const renderer = new T.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true}),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(24, 1, 0.1, 20),
    sun = new T.DirectionalLight('#ffe6c2', 2.4)
  renderer.setSize(SIZE, SIZE, false)
  sun.position.set(2, 3, 4)
  scene.add(new T.HemisphereLight('#dff0ff', '#7a4a78', 2.2), sun)
  for (const id of Object.keys(PEOPLE)) {
    const f = createFigure(id, {still: true}),
      [y, take] = FRAME[id]
    f.set({mood: id === 'brightly' ? 'glad' : 'happy'})
    f.place(0, 0, Math.PI - 0.22)
    for (let i = 0; i < 20; i++) f.frame(0.05)
    scene.add(f.group)
    cam.position.set(0, y + take * 0.12, take / (2 * Math.tan((12 * Math.PI) / 180)))
    cam.lookAt(0, y, 0)
    renderer.render(scene, cam)
    cache[id] = renderer.domElement.toDataURL('image/png')
    f.dispose()
  }
  renderer.dispose()
  renderer.forceContextLoss()
  return cache
}
