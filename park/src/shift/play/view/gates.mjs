// The gates of a timed line: only the three ahead are drawn, the next one in gold with a veil of light.
import * as T from 'three'
import {V, piece, onFloor, ease} from '../../stage/stage-kit.mjs'

const GOLD = new T.Color('#ffd45a'),
  MINT = new T.Color('#53e0c4')

/** place(i) gives the i-th gate of the run as {x, y, z, yaw, half}, in plan meters. */
export function createGates(root, place, still) {
  const band = new T.TorusGeometry(1, 0.04, 6, 48, Math.PI)
  // Light that rises from the floor and is gone before the eye: what you add at the bottom, nothing at the top.
  const sheet = new T.PlaneGeometry(1, 1.2).translate(0, 0.6, 0)
  sheet.setAttribute('color', new T.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0.5, 0.36, 0.1, 0.5, 0.36, 0.1], 3))
  const light = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    toneMapped: false,
  })
  const slots = [0, 1, 2].map(i => {
    const g = new T.Group(),
      paint = new T.MeshBasicMaterial({color: MINT, transparent: true, opacity: 0.95 - i * 0.3, toneMapped: false}),
      posts = [piece('play_post'), piece('play_post')],
      arch = new T.Mesh(band, paint),
      floor = new T.Mesh(new T.PlaneGeometry(1, 0.24), onFloor(MINT, {transparent: true, opacity: 0.7 - i * 0.2}))
    floor.rotation.x = -Math.PI / 2
    floor.position.y = 0.012
    const arrow = piece('play_arrow'),
      veil = new T.Mesh(sheet, light)
    g.add(...posts, arch, floor)
    if (!i) g.add(arrow, veil)
    g.visible = false
    root.add(g)
    return {g, paint, posts, arch, floor, arrow, veil, at: -1, born: 0}
  })
  function seat(slot, i, now) {
    const p = place(i)
    slot.at = i
    slot.born = now
    slot.g.position.copy(V(p.x, p.y, p.z))
    slot.g.rotation.y = -p.yaw
    slot.posts[0].position.x = -p.half
    slot.posts[1].position.x = p.half
    slot.arch.scale.set(p.half, 0.55, 1)
    slot.arch.position.y = 1.92
    slot.floor.scale.x = slot.veil.scale.x = p.half * 2
  }
  /** next: the gate to make for, or -1 to put them all away. */
  return function show(next, total, now) {
    slots.forEach((slot, k) => {
      const i = next + k,
        on = next >= 0 && i < total
      slot.g.visible = on
      if (!on) return void (slot.at = -1)
      if (slot.at !== i) seat(slot, i, now)
      slot.g.scale.setScalar(still ? 1 : 0.7 + 0.3 * ease((now - slot.born) / 260))
      slot.paint.color.copy(k ? MINT : GOLD)
      slot.floor.material.color.copy(k ? MINT : GOLD)
      if (!k) slot.arrow.position.set(0, 2.8 + (still ? 0 : 0.09 * Math.sin(now / 200)), 0)
    })
  }
}
