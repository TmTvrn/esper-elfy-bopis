// The picture on the page: draws the scene through the lens, only what can be seen and only when something changed.
import {quick} from '../render/culling.mjs'
import {tuner} from '../render/auto-quality.mjs'
import {STILL, WHOLE} from '../core/page-options.mjs'
const everything = () => Object.assign((cam, render) => render(), {reset() {}, probe: () => ({ms: 0}), stats: {}})

export function makePicture({renderer, world, cam, lens}) {
  const canvas = renderer.domElement,
    tune = tuner({lens, resize: () => picture.resize()})
  const visible = WHOLE ? everything() : quick(world, {cam}),
    paint = () => renderer.render(world, cam)
  const picture = {
    tune,
    visible,
    dirty: true,
    changed() {
      picture.dirty = true
    },
    /** What stands in the scene changed: look at all of it again. */
    reset() {
      visible.reset()
      picture.dirty = true
    },
    draw() {
      tune.frame(performance.now())
      cam.updateMatrixWorld()
      const back = picture.rooms?.look(lens, cam)
      visible(cam, () => lens.draw(paint, cam), canvas.height)
      back?.()
      picture.dirty = false
    },
    resize() {
      renderer.setPixelRatio(Math.min(tune.ratio, devicePixelRatio))
      renderer.setSize(innerWidth, innerHeight, false)
      cam.aspect = innerWidth / innerHeight
      cam.updateProjectionMatrix()
      picture.dirty = true
    },
  }
  if (STILL) tune.set(0) // captures always use the best picture
  window.onresize = picture.resize
  return picture
}
