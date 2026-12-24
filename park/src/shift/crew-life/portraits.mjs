// Faces for the roster, the messages and the Crew page: each figure photographed once, head and shoulders.
import * as T from 'three'
import {createFigure} from './figures/index.mjs'
import {polish} from './figures/polish.mjs'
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
    sun = new T.DirectionalLight('#fff0d8', 3),
    edge = new T.DirectionalLight('#bfe6ff', 2.2)
  renderer.setSize(SIZE, SIZE, false)
  sun.position.set(-1.6, 2.6, 4)
  edge.position.set(3, 2.5, -2.5) // cuts them out of their ground
  scene.add(new T.HemisphereLight('#f4f6ff', '#8a5a94', 1.45), sun, edge)
  for (const id of Object.keys(PEOPLE)) {
    const f = createFigure(id, {still: true}),
      [y, take] = FRAME[id]
    const bare = polish(f.group)
    f.set({mood: id === 'brightly' ? 'glad' : 'happy'})
    f.place(0, 0, Math.PI - 0.22)
    for (let i = 0; i < 20; i++) f.frame(0.05)
    // the Desk is photographed mid-laugh: its eyes are two arcs
    if (id === 'desk') for (const n of ['f0eyeL', 'f0eyeR']) f.group.getObjectByName(n)?.scale.setScalar(0.001)
    scene.add(f.group)
    cam.position.set(0, y + take * 0.12, take / (2 * Math.tan((12 * Math.PI) / 180)))
    cam.lookAt(0, y, 0)
    renderer.render(scene, cam)
    cache[id] = renderer.domElement.toDataURL('image/png')
    f.dispose()
    bare()
  }
  renderer.dispose()
  renderer.forceContextLoss()
  return cache
}
