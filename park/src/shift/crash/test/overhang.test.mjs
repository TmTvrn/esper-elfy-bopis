// In the page the walking map also blocks what is drawn beyond the plan. A rim round a shelf must still be that shelf.
import test from 'node:test'
import assert from 'node:assert/strict'
import {data, world as parkWorld} from '../../sim/test/load.mjs'
import {breakables} from '../breakables.mjs'
import {createDriver} from '../../drive/index.mjs'
import {newcomer} from '../../drive/hall.mjs'

const RIM = 0.25
const rims = grids => {
  for (const b of breakables(data())) {
    const c = Math.abs(Math.cos(b.turn)),
      s = Math.abs(Math.sin(b.turn)),
      w = b.w * c + b.d * s + 2 * RIM,
      d = b.w * s + b.d * c + 2 * RIM
    if (b.what !== 'prop') grids[b.l].rect([b.x - w / 2, b.z - d / 2, w, d], 0)
  }
}
const park = parkWorld({burn: rims})

test('a cart that meets the rim of a shelf meets the shelf, and rides on once it is down', () => {
  for (const id of ['S4/I', 'A3/I#1']) {
    const b = park.breakables.get(id),
      a = Math.PI - b.turn,
      me = newcomer(b.x - Math.sin(a) * 6, b.z - Math.cos(a) * 6, a),
      driver = createDriver(park)
    me.l = b.l
    let first = null,
      far = -9
    for (let i = 0; i < 110; i++) {
      for (const c of driver.step(me, {z: 1, run: true, yaw: a}, 1 / 60, {vehicle: 'cart'})) {
        first ??= c
        if (c.id) park.breakables.knock(c)
      }
      far = Math.max(far, (me.x - b.x) * Math.sin(a) + (me.z - b.z) * Math.cos(a))
    }
    assert.equal(first.id, id)
    assert.ok(far > 0, id + ' lets it through')
    park.breakables.reset()
  }
})
test('no cell of the plan itself is claimed', () => {
  const bare = parkWorld()
  for (const b of park.breakables) for (const k of b.over) assert.equal(bare.grids[b.l].open[k], 1, b.id)
})
