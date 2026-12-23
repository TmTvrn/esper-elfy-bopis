// Boxes that fit in no tote ride on top of all four. They slide and tip a little later than the cart does, so you see what is about to go.
import {drop} from '../../order-packs.mjs'
import {wireLight} from '../../../render/light.mjs'
import {createSpring} from './spring.mjs'

const RIM = 0.36, // the totes' upper edge over the basket floor
  LONG = 0.32, // the longest side a box is drawn with
  LOW = 0.15 // and how high it may stand, so you see over the pile
export function createTopLoad(kit, load) {
  let shown = []
  const slide = createSpring(70, 5.5),
    tip = createSpring(60, 5)
  function rebuild(want) {
    for (const q of shown) drop(q.box)
    const tops = [RIM, RIM]
    shown = want.map((key, i) => {
      const box = kit.goods.copy(key),
        s = box.size || [0.34, 0.24, 0.26],
        flat = s[1] > s[2] * 1.2, // tall boxes lie on their backs
        k = Math.min(1, LONG / Math.max(...s), LOW / (flat ? s[2] : s[1])),
        end = i % 2 // front and back in turn, then a second layer
      const high = (flat ? s[2] : s[1]) * k
      box.scale.setScalar(k)
      box.rotation.set(flat ? -Math.PI / 2 : 0, flat ? 0 : (i * 1.3) % 0.5, flat ? 0.12 - i * 0.09 : 0)
      const at = [
        (i % 3 ? 0.03 : -0.02) * (i > 1 ? 2 : 1),
        tops[end] + (flat ? high / 2 : 0),
        (end ? 0.2 : -0.17) + (flat ? (s[1] * k) / 2 : 0),
      ]
      tops[end] += high
      load.add(box)
      wireLight(box)
      return {key, box, at, layer: 1 + (i >> 1), turn: box.rotation.z}
    })
  }
  return {
    frame(day, ride, dt) {
      const want = day.cart.totes.flatMap(o => o?.bag?.filter(b => b.loose).map(b => b.key) || [])
      if (want.length !== shown.length || want.some((k, i) => k !== shown[i].key)) rebuild(want)
      if (!shown.length) return
      const a = slide.step((ride.on ? ride.lean / 0.55 : 0) * 0.055, dt),
        b = tip.step(ride.on ? -ride.squeeze * 0.05 : 0, dt)
      for (const q of shown) {
        q.box.position.set(q.at[0] + a * q.layer, q.at[1] + Math.abs(a) * 0.12, q.at[2] + b * q.layer)
        q.box.rotation.z = q.turn - a * 1.5 * q.layer
      }
    },
    end() {
      for (const q of shown) drop(q.box)
      shown = []
    },
  }
}
