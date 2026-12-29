// The one WebGL renderer of the page. Its buffer is kept, because captures and the shift read the canvas after a frame.
import * as T from 'three'

// What stands near is drawn first, so that spots behind it need not be painted at all: a tenth to a fifth less work for every view.
// Distance goes in steps that grow with it, and within a step the same materials stay together. three.js itself looks at the material first.
const step = z => Math.round(2 * Math.log2(Math.max(z, 0.5)))
const nearFirst = (a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || step(a.z) - step(b.z) || a.material.id - b.material.id || a.z - b.z || a.id - b.id

export const makeRenderer = canvas => {
  const renderer = new T.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true})
  renderer.setOpaqueSort(nearFirst)
  return renderer
}
