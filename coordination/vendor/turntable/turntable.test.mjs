import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {collection,page} from './build.mjs'

const list=JSON.parse(readFileSync(new URL('selection.json',import.meta.url),'utf8'))
const selected=await collection()

test('selection order is preserved with the original, complete Gallery portraits',()=>{
  assert.deepEqual(selected.figures.map(f=>f.id),list.map(row=>row.id??row))
  for(const {id,image} of selected.figures){
    const file=new URL('../../../art-source/shelf-atlas/display-lab/casting/refs/'+id+'.jpg',import.meta.url)
    assert.equal(image,'data:image/jpeg;base64,'+readFileSync(file).toString('base64'))
  }
})

test('packed and recast draw data have matching counts and complete indices',()=>{
  const types={Float32Array,Int16Array,Uint8Array,Uint16Array,Uint32Array}
  const decode=([key,,,data])=>new types[key](Uint8Array.from(Buffer.from(data,'base64')).buffer)
  for(const {id,original,recast} of selected.figures){
    assert.notEqual(original.position[3],recast.position[3],id)
    for(const {position,color,index,vertices,triangles} of [original,recast]){
      const p=decode(position),c=decode(color),ix=decode(index)
      assert.equal(p.length,vertices*3)
      assert.equal(c.length,vertices*color[1])
      assert.equal(ix.length,triangles*3)
      assert.ok(ix.every(i=>i<vertices))
      assert.ok(p.every(Number.isFinite)&&c.every(Number.isFinite))
    }
  }
})

test('standalone output runs from one inline script with no remote data path',async()=>{
  const html=await page(selected)
  assert.match(html,/Copyright © 2010-\d{4} three\.js authors/)
  assert.match(html,/default-src 'none'; img-src data:/)
  assert.doesNotMatch(html,/<script[^>]* src=|(?:src|href)=["']https?:|research\/photos|media\/scenes/)
  const data=JSON.parse(html.match(/<script id="data" type="application\/json">(.+?)<\/script>/)[1])
  assert.deepEqual(data,selected)
  const code=html.match(/<script>([\s\S]+?)<\/script>/)[1]
  assert.doesNotThrow(()=>new Function(code))
})

test('invalid or unregistered selections fail instead of showing a duplicate original',async()=>{
  await assert.rejects(collection(['../photos']),/Unknown Gallery ID/)
  await assert.rejects(collection(['bubblepox','bubblepox']),/Repeated Gallery ID/)
  await assert.rejects(collection([{id:'bubblepox',pitch:90}]),/Invalid color or viewing angle/)
  await assert.rejects(collection(['flesh_cabinet']),/No custom cast registered/)
})

test('the full tray starts with the same picks and shows the main display for repeat guests',async()=>{
  const {figures,logos}=await collection(undefined,true)
  assert.deepEqual(figures.slice(0,list.length).map(f=>f.id),selected.figures.map(f=>f.id))
  const rows=new Map(figures.map(f=>[f.id,f]))
  for(const [id,mark] of [['garden_sentry','little-wild'],['voltkin','tiny-titans'],
    ['settee_snarl','otherself'],['ragebark','metal-and-moss']]){
    assert.equal(rows.get(id).logo,mark)
    assert.ok(logos[mark].startsWith('data:image/webp;base64,'))
  }
  assert.equal(rows.get('lode_bristle').yaw,43)
})
