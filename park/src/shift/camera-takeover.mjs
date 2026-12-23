// Takes the camera and the keys from the tour while somebody walks or works, and gives them back exactly as they were.
const FOV = 68

export function createCameraTakeover({canvas, renderer, cam, ctx}) {
  let saved = null
  function take() {
    saved = {
      fov: cam.fov,
      near: cam.near,
      far: cam.far,
      pos: cam.position.clone(),
      quat: cam.quaternion.clone(),
      vis: Object.entries(ctx.groups).map(([k, g]) => [g, g.visible]),
      ratio: renderer.getPixelRatio(),
    }
    for (const k of ['onpointerdown', 'onpointermove', 'onwheel']) {
      saved[k] = canvas[k]
      canvas[k] = null
    }
    for (const k of ['onkeydown', 'onkeyup', 'onhashchange']) {
      saved['w' + k] = window[k]
      window[k] = null
    }
  }
  function release() {
    for (const [g, v] of saved.vis) g.visible = v
    for (const k of ['onpointerdown', 'onpointermove', 'onwheel']) canvas[k] = saved[k]
    for (const k of ['onkeydown', 'onkeyup', 'onhashchange']) window[k] = saved['w' + k]
    cam.near = saved.near
    cam.far = saved.far
    cam.fov = saved.fov
    cam.updateProjectionMatrix()
    renderer.setPixelRatio(saved.ratio)
    saved = null
    window.onresize?.()
  }
  function lens() {
    cam.near = 0.06
    cam.fov = innerWidth < innerHeight ? 82 : FOV
    cam.updateProjectionMatrix()
  }
  return {
    take,
    release,
    lens,
    get taken() {
      return !!saved
    },
    get groups() {
      return saved.vis
    },
  }
}
