import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'

const {orders, steps, snapshot, replay} = createRequire(import.meta.url)('../staging/model.js')

test('each bag or loose item has a unique tag and reserved location', () => {
  assert.deepEqual(orders.map(o => [o.id,o.name]), [[4472,'Rill'],[4473,'Pip'],[4474,'Moro']])
  const {units} = snapshot(4472, steps.indexOf('Ready'))
  for (const key of ['tag','slot']) assert.equal(new Set(units.map(u => u[key])).size, 6)
  assert.deepEqual(units.map(u => [u.orderId,u.kind,u.zone,u.slot]), [
    [4472,'bag','Dry','A03'],
    [4473,'bag','Dry','A02'],
    [4473,'bag','Chilled','C01'],
    [4473,'bag','Frozen','F01'],
    [4474,'loose','Oversize','X01'],
    [4474,'bag','Dry','A01']
  ])
})

test('arrival, verification and release remain distinct', () => {
  assert.deepEqual(steps, ['Packed','Staging','Ready','Nearby','Arrived','Retrieving','On cart','At bay','Verified','Released'])
  const arrivals = ['Waiting','Waiting','Waiting','Nearby','Arrived','Arrived','Arrived','Arrived','Arrived','Served']
  for (const [i,step] of steps.entries()) {
    const state = snapshot(4473,i)
    assert.equal(state.arrival, arrivals[i], step)
    assert.equal(state.verified, i >= 8, step)
    assert.equal(state.released, i === 9, step)
  }
})

test('one unit moves at a time during staging and retrieval, leaving other orders in place', () => {
  for (const {id} of orders) {
    const slots = snapshot(id,0).units.filter(u => u.orderId === id).map(u => u.slot)
    const bench = slots.map(() => 'bench')
    const bay = slots.map(() => 'bay')
    const expected = [
      bench, [slots[0], ...bench.slice(1)], slots, slots, slots,
      ['cart', ...slots.slice(1)], slots.map(() => 'cart'), bay, bay, slots.map(() => 'gone')
    ]
    for (const [i,step] of steps.entries()) {
      const {units} = snapshot(id,i)
      assert.deepEqual(units.filter(u => u.orderId === id).map(u => u.place), expected[i], id+' '+step)
      for (const u of units) if (u.orderId !== id) assert.equal(u.place, u.slot)
    }
  }
})

test('only a valid location and label pair can move a bag', () => {
  const view = replay(4473, [
    ['Stage','B02'], ['Location','A03'], ['Stage','B02'],
    ['Location','C01'], ['Stage','B04'], ['Stage','B03'],
    ['Stage','B03'], ['Arrived','06'], ['Retrieve','B03']
  ])
  assert.deepEqual(view.history.map(r=>!r.error), [false,false,false,true,false,true,false,true,false])
  assert.deepEqual(view.units.filter(u=>u.orderId===4473).map(u=>u.place), ['bench','C01','bench'])
  assert.equal(view.history.at(-1).error, 'Staging incomplete')
})

test('a mixed cart needs every label, the right bay and a separate release', () => {
  const view = replay(4473, [
    ['Location','A02'], ['Stage','B02'], ['Location','C01'], ['Stage','B03'],
    ['Location','F01'], ['Stage','B04'], ['Nearby'], ['Retrieve','B02'],
    ['Arrived','06'], ['Retrieve','B01'], ['Retrieve','B02'], ['Retrieve','B02'],
    ['At bay','06'], ['Retrieve','B03'], ['Retrieve','B04'], ['At bay','03'],
    ['At bay','06'], ['Released'], ['Verified'], ['Released']
  ])
  assert.deepEqual(view.history.filter(r=>r.error).map(r=>r.error), [
    'Awaiting check-in', 'Wrong order', 'Already retrieved', 'Check bay and cart contents',
    'Check bay and cart contents', 'Customer verification required'
  ])
  assert.equal(view.released,true)
  assert.equal(view.units.find(u=>u.tag==='B01').place,'A03')
})
