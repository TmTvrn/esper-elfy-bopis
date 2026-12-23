// The bag that changes hands: a paper sack with a code tag, a glow inside while it is being looked into, and drips
// when what was frozen is not any more. It stands on y = 0 with the tag facing +z.
import * as T from 'three'
import {builder, solid} from '../../core/prop-kit.mjs'
import {plate, free} from '../stage/stage-kit.mjs'

let shape
const paint = solid.clone()
paint.onBeforeCompile = () => {}
paint.customProgramCacheKey = () => 'guest-bag'
const inside = new T.MeshBasicMaterial({color: '#ffe9a0', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending})

function sack() {
  const b = builder(),
    PAPER = '#e2a96a',
    SIDE = '#c48a4e'
  b.box(0.34, 0.3, 0.2, 0, 0.15, 0, {c: [SIDE, PAPER], bevel: 0.02})
  b.box(0.3, 0.012, 0.17, 0, 0.306, 0, {c: '#5a3a28'})
  for (const [x, c, h] of [[-0.08, '#5fe0e8', 0.09], [0.02, '#ff77a8', 0.06], [0.09, '#ffd94a', 0.11]])
    b.box(0.07, h, 0.07, x, 0.29 + h / 2, 0, {c, bevel: 0.012, rz: x})
  for (const s of [-1, 1])
    b.bar([[-0.08, 0.3, s * 0.092], [0, 0.42, s * 0.1], [0.08, 0.3, s * 0.092]], 0.011, {n: 5, c: '#7a4a2a'})
  b.box(0.342, 0.034, 0.202, 0, 0.07, 0, {c: '#35c2b4'})
  return b.done(false).solid
}

export function createBag(code) {
  shape ??= sack()
  const group = new T.Group(),
    body = new T.Mesh(shape, paint),
    tag = plate(code, 0.17, 0.085, {px: 256, size: 0.82}),
    light = new T.Mesh(new T.SphereGeometry(0.13, 14, 10), inside.clone())
  body.userData.shared = true
  tag.position.set(0, 0.18, -0.103)
  tag.rotation.y = Math.PI
  const front = tag.clone()
  front.position.z = 0.103
  front.rotation.y = 0
  front.userData.shared = true
  light.position.y = 0.33
  light.scale.y = 0.55
  group.add(body, tag, front, light)
  return {
    group,
    /** 0..1: how much light comes out of it. */
    glow(k) {
      light.material.opacity = 0.75 * k
      light.visible = k > 0.02
    },
    free() {
      group.removeFromParent()
      free(group)
      light.material.dispose()
    },
  }
}
