import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { packs } from '../floor/cast-packs.js'
import { sheets } from '../floor/brand-sheets.js'
import { buildFloor } from '../floor/plan.js'
import { tour } from '../floor/tour.js'
import { walls } from '../floor/walls.js'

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

// A walkable camera position can still put a tall side rack across a
// marquee. Clip the segment from the eye to the sign against each fixture.
function blocks(from,to,box){
  let start=0,end=1
  for(const axis of ['X','Y','Z']){
    const a=from[axis],d=to[axis]-a,lo=box['min'+axis],hi=box['max'+axis]
    if(!d){
      if(a<lo || a>hi)return false
      continue
    }
    const t0=(lo-a)/d,t1=(hi-a)/d
    start=Math.max(start,Math.min(t0,t1))
    end=Math.min(end,Math.max(t0,t1))
    if(start>=end)return false
  }
  return true
}

test('wall tour cameras can see the center and both ends of each marquee',()=>{
  const {world,accents}=buildFloor()
  for(const wall of walls){
    const camera=tour.find(p=>p.key===wall.key)
    const key=wall.key==='tide'?'bubbles':wall.key
    const sign=accents.filter(p=>p.logo===key).sort((a,b)=>b.w-a.w)[0]
    assert.ok(sign,wall.name)
    const eye={X:camera.x,Y:camera.y+1.62,Z:camera.z}
    for(const f of [-.4,0,.4]){
      const u=f*sign.w
      const target={X:sign.x+Math.cos(sign.ry)*u,Y:sign.y,Z:sign.z-Math.sin(sign.ry)*u}
      const hit=world.solids.find(b=>b.area!==wall.name && blocks(eye,target,b))
      assert.ok(!hit,wall.name+' obscured by '+hit?.area)
    }
  }
})

function packModels(pack){
  const file=readFileSync(new URL('../scenery/'+pack+'.glb',import.meta.url))
  assert.equal(file.toString('ascii',0,4),'glTF','fetch Git LFS assets before testing')
  assert.equal(file.readUInt32LE(8),file.length)
  const {nodes}=JSON.parse(file.toString('utf8',20,20+file.readUInt32LE(12)))
  return nodes.filter(n=>!n.extras.glass)
}

test('each placed toy has exactly one model across all floor packs',()=>{
  const toys=buildFloor().accents.filter(p=>p.model)
  const resident=new Set(toys.filter(p=>!p.stop).map(p=>p.model))
  for(const p of toys)if(p.stop)assert.ok(resident.has(p.model),'Missing home shelf for '+p.model)
  const casts=packs.flatMap(packModels)
  assert.equal(casts.length,new Set(casts.map(n=>n.name)).size)
  assert.deepEqual(new Set(toys.map(p=>p.model)),new Set(['shardling',...casts.map(n=>n.name)]))
  for(const p of toys)assert.ok([p.x,p.y,p.z,p.ry,p.size].every(Number.isFinite)&&p.size>0,p.model)
})

test('the original landmarks all retain their take-home miniatures',()=>{
  const toys=buildFloor().accents.filter(p=>p.model)
  const casts=packModels('collectibles')
  for(const name of ['shardling',...casts.filter(n=>n.extras.baked).map(n=>n.name)]){
    const sizes=toys.filter(p=>p.model===name).map(p=>p.size)
    assert.ok(Math.min(...sizes)<.8 && Math.max(...sizes)>=.8,name)
  }
})
