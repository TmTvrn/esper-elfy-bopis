import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PickupOrder,pin} from '../floor/pickup-order.js'
import {items} from '../floor/pickup-route.js'

test('a scan reserves a toy, only tote confirmation packs it',()=>{
  const o=new PickupOrder()
  assert.equal(o.phase,'cart')
  o.confirm('tote03')
  for(const [i,item] of items.entries()){
    const wrong=items[(i+1)%items.length].key
    for(const bad of [null,wrong,'wrongItem','stage','bay']){
      assert.ok(o.confirm(bad))
      assert.equal(o.destination,item.key)
    }
    assert.equal(o.confirm(item.key),undefined)
    assert.equal(o.picked,i)
    assert.equal(o.phase,'tote')
    assert.equal(o.destination,undefined)
    assert.ok(o.confirm(item.key))
    assert.equal(o.picked,i)
    o.confirm('tote03')
    assert.equal(o.picked,i+1)
  }
  assert.equal(o.phase,'count')
  assert.equal(o.mistakes,18)
})

test('a lone bag requires location, retrieval, driver verification and explicit release',()=>{
  const o=new PickupOrder()
  o.confirm('tote03')
  for(const item of items){o.confirm(item.key);o.confirm('tote03')}
  o.type('2')
  assert.ok(o.confirm())
  o.type('1')
  o.confirm()
  assert.equal(o.phase,'tag')
  o.confirm()
  assert.ok(o.confirm('retrieve'))
  assert.equal(o.phase,'stage')
  o.elapsed=7
  o.confirm('stage')
  assert.equal(o.arrival,7)
  assert.ok(o.confirm('stage'))
  assert.equal(o.phase,'retrieve')
  o.confirm('retrieve')
  for(const k of '1234')o.type(k)
  assert.ok(o.confirm('bay'))
  assert.equal(o.entry,'')
  o.type('0')
  o.type('Backspace')
  for(const k of pin)o.type(k)
  assert.ok(o.confirm('wrongBay'))
  assert.equal(o.phase,'verify')
  o.confirm('bay')
  assert.equal(o.phase,'handoff')
  assert.ok(o.confirm(null))
  o.confirm('bay')
  assert.equal(o.phase,'complete')
  assert.equal(o.picked,3)
  assert.equal(new PickupOrder().picked,0)
})
