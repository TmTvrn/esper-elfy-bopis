import test from 'node:test'
import assert from 'node:assert/strict'
import {collection,worlds,findWorld} from '../floor/keepsake-stories.js'
import {page} from '../../../../coordination/vendor/keepsakes/build.mjs'

const ids=worlds.map(w=>w.item.slug)
test('every press has a unique note, story and scene on the same numbered tray',()=>{
  assert.equal(worlds.length,9)
  for(const values of [ids,worlds.map(w=>w.item.note),worlds.map(w=>w.story),worlds.map(w=>w.scene)]){
    assert.equal(new Set(values).size,9)
  }
  worlds.forEach((w,i)=>{
    assert.equal(w.item.lane,i+1)
    assert.equal(findWorld(ids[i]),w)
  })
})

test('repeated impressions count once and the next unclaimed press wraps around',()=>{
  const album=collection([ids[0],ids[0],ids[8],'unknown'])
  assert.equal(album.count,2)
  assert.equal(album.stamp(ids[0]),false)
  assert.equal(album.stamp('unknown'),false)
  assert.equal(album.next(ids[8]),worlds[1])
  assert.equal(album.next(),worlds[1])
  for(const slug of ids.slice(1,8).reverse())assert.equal(album.stamp(slug),true)
  assert.ok(album.finished)
  assert.equal(album.next(ids[4]),undefined)
  album.clear()
  assert.equal(album.count,0)
  assert.equal(album.finished,false)
  assert.equal(album.next(),worlds[0])
})

test('table edition embeds both sheets and loads without a store or network',async()=>{
  const html=await page()
  assert.ok(html.includes('Which medal belongs here?'))
  assert.ok((html.match(/data:image\/webp;base64,/g)||[]).length>=2)
  assert.ok(!/<(?:script|img|link)\b[^>]*(?:href|src)=["']https?:/i.test(html))
  assert.ok(!html.includes('/*SKIN*/'))
  assert.ok(!html.includes('/*TOY*/'))
})
