import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { sheets } from '../floor/brand-sheets.js'

const prints=new URL('../prints/',import.meta.url)
const prompt=name=>readFileSync(new URL(name+'.txt',prints),'utf8')
function dimensions(name){
  const b=readFileSync(new URL(name+'.webp',prints))
  assert.equal(b.toString('ascii',8,16),'WEBPVP8X',name)
  assert.ok(b[20]&16,name+' needs alpha')
  return [b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1]
}

test('each logo keeps its own brief and the complete sheet prompt alongside the image',()=>{
  const files=readdirSync(new URL('logos/',prints))
  const stems=ext=>files.filter(n=>n.endsWith(ext)).map(n=>n.slice(0,-ext.length)).sort()
  assert.deepEqual(stems('.txt'),stems('.webp'))
  const remaining=new Map()
  for(const [page,rects] of sheets){
    const [width,height]=dimensions(page)
    const entries=Object.values(rects).map(([a,b])=>{
      assert.ok(a>=0 && a<b && b<=height,page)
      return [width,b-a]
    })
    remaining.set(String(page),entries)
  }
  for(const stem of stems('.webp')){
    const name='logos/'+stem
    const [brief,original]=prompt(name).split('\nExact original generation prompt\n\n')
    const [title,source,,row]=brief.split('\n')
    const page=source.match(/Sheet (\d+)$/)[1]
    assert.equal(original,prompt(page),stem)
    assert.ok(row.includes('"'+title.toUpperCase()+'"') && original.includes(row),stem)
    const [width,height]=dimensions(name),rows=remaining.get(page)
    const index=rows.findIndex(([w,h])=>w===width && h===height)
    assert.ok(index>=0,stem)
    rows.splice(index,1)
  }
  for(const [page,rows] of remaining)assert.equal(rows.length,0,'unpaired logo on sheet '+page)
})

test('the only Pocket Arcade cutout comes from the lightning revision',()=>{
  assert.deepEqual(sheets.filter(([,regions])=>regions.arcadewall).map(([id])=>id),[95])
  assert.deepEqual(Object.keys(sheets.find(([id])=>id===94)[1]),['botwall','dollhouse'])
  assert.match(prompt('logos/pocket-arcade'),/Top row · Sheet 95/)
})
