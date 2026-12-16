import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { sheets } from '../floor/brand-sheets.js'
import { buildFloor } from '../floor/plan.js'
import { tour } from '../floor/tour.js'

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

test('the gallery leads to real displays and every cutout has a placement',()=>{
  const guide=readFileSync(new URL('logos/README.md',prints),'utf8')
  for(const file of readdirSync(new URL('logos/',prints)).filter(n=>n.endsWith('.webp'))){
    assert.ok(guide.includes('('+file+')') && guide.includes('('+file.replace('.webp','.txt')+')'),file)
  }
  for(const [,key] of guide.matchAll(/\?shot=([\w-]+)/g))assert.ok(tour.some(p=>p.key===key),key)
  const logos=buildFloor().accents.filter(p=>p.logo)
  assert.deepEqual(new Set(logos.map(p=>p.logo)),new Set(sheets.flatMap(([,regions])=>Object.keys(regions))))
  for(const p of logos)assert.ok([p.x,p.y,p.z,p.ry,p.w,p.h].every(Number.isFinite)&&p.w>0&&p.h>0,p.logo)
})

test('all toy placements resolve to casts, with large and miniature versions of each Sparky character',()=>{
  const file=readFileSync(new URL('../scenery/collectibles.glb',import.meta.url))
  assert.equal(file.toString('ascii',0,4),'glTF','fetch Git LFS assets before testing')
  assert.equal(file.readUInt32LE(8),file.length)
  const {nodes}=JSON.parse(file.toString('utf8',20,20+file.readUInt32LE(12)))
  const toys=buildFloor().accents.filter(p=>p.model)
  const casts=nodes.filter(n=>!n.extras.glass)
  assert.deepEqual(new Set(toys.map(p=>p.model)),new Set(['shardling',...casts.map(n=>n.name)]))
  for(const p of toys)assert.ok([p.x,p.y,p.z,p.ry,p.size].every(Number.isFinite)&&p.size>0,p.model)
  for(const name of ['shardling',...casts.filter(n=>n.extras.baked).map(n=>n.name)]){
    const sizes=toys.filter(p=>p.model===name).map(p=>p.size)
    assert.ok(Math.min(...sizes)<.8 && Math.max(...sizes)>=.8,name)
  }
})
