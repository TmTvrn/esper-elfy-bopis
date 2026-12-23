// A small set of its own, away from the park: a scene, a camera and a loop that draws it while the game stands still.
import * as T from 'three'
import {createPackBatch} from '../view/pack-batch.mjs'
import {createSprites} from '../view/sprites.mjs'

export const paint = (w, h, draw) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export const solid = (color, o) => new T.MeshStandardMaterial({color, roughness: 0.75, ...o})

/** kit: the running game's. frame(t, dt) is called before every picture. */
export function createSet(kit, {sky = '#1a1f4a', fov = 50, packs = 90} = {}) {
  const {renderer} = kit,
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(fov, innerWidth / innerHeight, 0.05, 40),
    batch = createPackBatch(kit.ctx.stock, packs, 220000),
    sprites = createSprites()
  scene.background = new T.Color(sky)
  scene.add(batch.root)
  let frame = null,
    raf = 0,
    before = performance.now(),
    t = 0
  function fit() {
    const aspect = innerWidth / innerHeight
    camera.aspect = aspect
    // on a tall screen the view widens so the set still fits
    camera.fov = aspect < 1.2 ? Math.min(84, (fov * 1.2) / aspect) : fov
    camera.updateProjectionMatrix()
  }
  function draw(now) {
    raf = requestAnimationFrame(draw)
    const dt = Math.min(0.05, Math.max(0, (now - before) / 1000))
    before = now
    t += dt
    fit()
    frame?.(t, dt)
    renderer.render(scene, camera)
  }
  return {
    scene,
    camera,
    packs: batch,
    sprites,
    /** A box, cylinder or other mesh, placed. */
    mesh(geometry, material, x = 0, y = 0, z = 0, parent = scene) {
      const m = new T.Mesh(geometry, material)
      m.position.set(x, y, z)
      parent.add(m)
      return m
    },
    run(f) {
      frame = f
      if (!raf) raf = requestAnimationFrame(draw)
    },
    /** One picture now, for a still. */
    draw(dt = 0.016) {
      t += dt
      fit()
      frame?.(t, dt)
      renderer.render(scene, camera)
    },
    dispose() {
      cancelAnimationFrame(raf)
      batch.dispose()
      sprites.dispose()
      scene.traverse(o => {
        if (!o.isMesh || o.userData.shared) return o.userData.shared && o.dispose?.()
        o.geometry.dispose()
        for (const m of [o.material].flat()) {
          m.map?.dispose()
          m.dispose()
        }
      })
    },
  }
}
