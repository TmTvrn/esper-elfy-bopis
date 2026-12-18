import assert from 'node:assert/strict'
import test from 'node:test'
import {Script} from 'node:vm'
import {page,program} from './build.mjs'

test('each aisle opens a distinct offline toy and each silent loop comes with the file',async()=>{
  const html=await page()
  const embedded=html.match(/<script id="data" type="application\/json">([^<]+)<\/script>/)
  assert.ok(embedded)
  const {toys,films}=JSON.parse(embedded[1])
  assert.equal(toys.length,19)
  assert.ok(toys.some(t=>t.id==='patchbay'&&t.shot==='patchloop'&&t.app.includes('audio/wav')))
  assert.ok(toys.some(t=>t.id==='spoons'&&t.shot==='jarbar'&&t.app.includes('Sipfruit')))
  assert.ok(toys.some(t=>t.id==='monster-maker'))
  assert.ok(toys.some(t=>t.id==='zoomkin'&&t.shot==='zoomkin'))
  assert.ok(toys.some(t=>t.id==='finders'&&t.shot==='finders'&&t.app.includes('Starstone')))
  assert.deepEqual(toys.map(t=>t.id),program.map(t=>t.id))
  for(const key of ['id','title','shot','photo','app'])assert.equal(new Set(toys.map(t=>t[key])).size,toys.length,key)
  for(const t of toys){
    assert.match(t.photo,/^data:image\/webp;base64,UklGR/)
    assert.ok(!t.app.includes('shelf-atlas/research/photos/'))
    assert.ok(!t.app.includes('shelf-atlas/media/scenes/'))
    if(t.id==='postcards'){
      assert.ok(t.app.includes('id="ticket"')&&t.app.includes('id="paper"'))
      continue
    }
    if(t.id==='keepsakes')assert.match(t.app,/kb-tray/)
    else assert.match(t.app,/<canvas/i)
    assert.ok(t.app.includes('Permission is hereby granted'))
  }
  assert.deepEqual(Object.keys(films),['marquee','boatyard','moonmilk'])
  assert.equal(new Set(Object.values(films)).size,3)
  assert.ok(toys.some(t=>t.id==='moonmilk'&&t.app.includes('Little Dipper')))
  for(const film of Object.values(films))assert.equal(Buffer.from(film.split(',')[1],'base64').readUInt32BE(),0x1a45dfa3)
  const shell=html.replace(embedded[0],'')
  assert.equal(shell.match(/<script>/g).length,1)
  assert.ok(!shell.includes('/*SKIN*/'))
  assert.ok(!shell.includes('/*SHOW*/'))
  assert.match(shell,/<video[^>]*muted playsinline loop/)
  new Script(shell.match(/<script>([\s\S]+?)<\/script>/)[1])
})
