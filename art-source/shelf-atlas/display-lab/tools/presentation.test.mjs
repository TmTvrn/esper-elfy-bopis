import test from 'node:test'
import assert from 'node:assert/strict'
import {STOCK} from '../catalog/catalog.js'
import {ORIGINAL_ITEMS} from '../floor/originals.js'
import {miniatures} from '../floor/miniatures.js'
import {buildFloor} from '../floor/plan.js'
import {presentStock} from '../floor/presentation.js'
import {inspectionTarget} from '../floor/inspect.js'

const archive=buildFloor()
const source=structuredClone([archive.bays,archive.extras])
const store=presentStock(archive)
const indexed=new Map(STOCK.map(p=>[p.id,p]))
const plates=miniatures(archive.bays)
const prints=new Map(archive.bays.flatMap(b=>b.prims.filter(p=>p.source).map(p=>[p.source,p])))
const changed=store.bays.filter((b,i)=>b!==archive.bays[i])
const street=changed.find(b=>b.id==='07')

test('the archive retains every price, facing and tile while live play uses the same footprint',()=>{
  assert.deepEqual([archive.bays,archive.extras],source)
  assert.deepEqual([...prints.keys()].sort(),[...indexed.keys()].sort())
  assert.deepEqual(changed.map(b=>b.id).sort(),
    ['07','18','19','26','27','28','32','35','36','39','40','41','42','43','45','46','47'])
  for(const key of ['world','job','poses','accents','stations'])assert.equal(store[key],archive[key])
  assert.ok(archive.bays.find(b=>b.id==='07').prims.some(p=>p.text?.includes('Gymkhana')))
  for(const [i,e] of store.extras.entries())if(e!==archive.extras[i]){
    const original=archive.extras[i]
    if(e.title==='Little Wild'){
      for(const frame of original.prims.filter(p=>p.img&&p.z>1)){
        const parts=e.prims.filter(p=>p.z>1&&p.y>=frame.y&&p.y<frame.y+frame.h&&Math.abs(p.x-frame.x)<frame.w/2)
        assert.equal(parts.filter(p=>p.kind==='box').length,1)
        assert.equal(parts.filter(p=>p.kind==='label').length,1)
        const cards=parts.filter(p=>p.img)
        assert.equal(cards.length,frame.w>1?4:frame.source==='005-06'?2:1)
        for(const p of parts){
          assert.ok(Math.abs(p.x-frame.x)+p.w/2<=frame.w/2+1e-6)
          assert.ok(p.y+p.h<=frame.y+frame.h+1e-6&&p.z+(p.d||0)/2<1.47)
        }
      }
      continue
    }
    assert.equal(e.prims.length,original.prims.length)
    for(const [j,p] of e.prims.entries()){
      const old=original.prims[j]
      if(old===p)continue
      assert.ok(old.img&&p.img&&old.source,e.title)
      assert.ok(p.w<=old.w+1e-6&&p.h<=old.h+1e-6&&p.y>=old.y-1e-6&&p.y+p.h<=old.y+old.h+1e-6)
      for(const k of ['x','z','d','ry','rx','rz'])assert.equal(p[k],old[k])
    }
  }
  // Dropping even one collector image from the source sheet shifts the
  // sorted indices of every later photo, including other departments.
  assert.ok(plates.size>miniatures(store.bays).size)
  for(const b of [...store.bays,...store.extras])for(const p of b.prims)if(p.img)
    assert.ok(plates.has(p.img),p.img)
})

test('each live facing points to the right crop or a separately painted package',()=>{
  const refills=store.extras.flatMap((e,i)=>e.prims.filter(p=>!archive.extras[i].prims.includes(p)))
  for(const p of [...changed.flatMap(b=>b.prims),...refills]){
    if(!p.img)continue
    if(!p.source&&!ORIGINAL_ITEMS[p.img]){
      assert.match(p.img,/^(05-dolls\/(06-1|08-1|25-[12]|26-[16]|38-2)|09-plush\/3[34]-1)\.webp$/)
      continue
    }
    const item=p.source?indexed.get(p.source):ORIGINAL_ITEMS[p.img]
    assert.equal(p.title,item.title)
    const [w,h]=item.crop?item.crop.slice(2):[item.w,item.h]
    assert.ok(Math.abs(p.w/(p.face==='top'?p.d:p.h)-w/h)<1e-6,p.title)
    if(p.source){
      const src=prints.get(p.source)
      assert.equal(p.img,src.img)
      assert.deepEqual(p.uv,src.uv)
      assert.deepEqual(p.crop,src.crop)
    }else{
      assert.deepEqual(p.uv,[0,0,1,1])
      assert.equal(p.crop,undefined)
    }
  }
})

test('the four plush lots have distinct products and matching shelf tickets',()=>{
  const homes=new Map()
  for(const b of changed.filter(b=>+b.id>=40&&+b.id<=43)){
    const faces=b.prims.filter(p=>p.img&&!p.duplicate),tickets=b.prims.filter(p=>p.kind==='label')
    assert.equal(faces.length,tickets.length)
    for(const [i,p] of faces.entries()){
      const id=p.source||p.img,ticket=tickets[i]
      assert.equal(homes.get(id)??b.id,b.id,p.title)
      homes.set(id,b.id)
      assert.ok(Math.abs(ticket.x-p.x)<ticket.w/2&&ticket.y<p.y)
      const expected=p.source==='134-05'?'Moon Buddies trio':p.title.split(' · ').at(-1)
      assert.equal(ticket.text.replace('\n',' ').toLowerCase(),expected.toLowerCase())
    }
  }
  assert.ok(homes.size>=24)
  for(const f of [...store.bays,...store.extras].filter(b=>
    ['Cuddle Corner','Fluff Parade','Soft Friends','Pocket Pals'].includes(b.title))){
    for(const p of f.prims.filter(p=>p.img))assert.equal(homes.get(p.source||p.img),f.id)
  }
})

test('both reticle modes reach the repacked stock without intruding on the show windows',()=>{
  for(const b of changed.filter(b=>b.opening)){
    const {opening:o}=b,c=Math.cos(b.ry),s=Math.sin(b.ry)
    for(const p of b.prims.filter(p=>p.img)){
      assert.ok(Math.abs(p.x-o.x)>=(p.w+o.w)/2-1e-6||
        p.y>=o.y+o.h-1e-6||p.y+p.h<=o.y+1e-6,p.title)
      const aim={x:b.x+c*p.x+s*2.5,y:b.y,z:b.z-s*p.x+c*2.5,yaw:b.ry,pitch:0}
      for(const turn of [false,true])assert.equal(inspectionTarget([b],aim,p.y+p.h/2,turn)?.p,p)
    }
  }
})

test('Mini Worlds fills the steps of the tiny street and keeps the lockets and domes',()=>{
  const packs=street.prims.filter(p=>p.img),labels=street.prims.filter(p=>p.text).map(p=>p.text)
  assert.ok(packs.some(p=>p.img==='05-dolls/06-1.webp')&&packs.some(p=>p.img==='05-dolls/08-1.webp'))
  assert.ok(!packs.some(p=>/^05-dolls\/(04|05|18|36)-/.test(p.img)))
  assert.ok(!labels.some(t=>/pony|Oshare|Gymkhana|Dream Castle/i.test(t)))
  for(const s of ['Town Square','Corner Café','Heritage Manor','Miniature dining room','Mushroom house','Miniature wooden houses'])
    assert.ok(labels.some(t=>t.startsWith(s)),s)
  const b=street,c=Math.cos(b.ry),s=Math.sin(b.ry)
  for(const p of packs.filter(p=>p.source))for(const eye of [.95,1.62]){
    const aim={x:b.x+c*p.x+s*3.3,y:b.y,z:b.z-s*p.x+c*3.3,yaw:b.ry,
      pitch:Math.atan2(p.y+p.h/2-eye,3.3-p.z-(p.d||0)/2)}
    // Several copies are stocked behind the front carton of each run.
    for(const turn of [false,true])assert.equal(inspectionTarget([b],aim,eye,turn)?.p.source,p.source)
  }
})

test('the theater and the capsule counter offer every advertised product at both heights',()=>{
  for(const b of store.bays.filter(b=>b.id==='18'||b.id==='19')){
    const theater=b.id==='18',original=archive.bays.find(o=>o.id===b.id)
    const packs=b.prims.filter(p=>p.img),old=original.prims.filter(p=>p.img)
    const caption=b.prims.filter(p=>p.text).map(p=>p.text).join(' ')
    assert.doesNotMatch(caption,/Furby|Ruxpin|Elmo|Hatchimals|Softies|Bear|Taggies/i)
    assert.match(caption,theater?/Starring Dusk Dragon/:/CAPSULE EXCHANGE/)
    assert.equal(packs.length,old.length)
    const ids=new Set()
    for(const [i,p] of packs.entries()){
      if(!p.source){
        assert.ok(!theater&&p===old[i]&&/^09-plush\/3[34]-1/.test(p.img))
        continue
      }
      assert.ok(p.source.startsWith(theater?'014-':'020-'))
      ids.add(p.source)
      // The apron still clears the audience. Every new front sits inside
      // the original volume, including tilted clips and upward-facing pins.
      const prev=old[i],dx=p.x-prev.x,dz=p.z-prev.z,s=Math.sin(p.ry),c=Math.cos(p.ry)
      assert.ok(Math.abs(dx*c-dz*s)+p.w/2<=prev.w/2+1e-6)
      assert.ok(Math.abs(dx*s+dz*c)+(p.d||0)/2<=(prev.d||0)/2+1e-6)
      assert.ok(p.y>=prev.y&&p.y+p.h<=prev.y+prev.h+1e-6)
    }
    assert.equal(ids.size,theater?8:12)
    const c=Math.cos(b.ry),s=Math.sin(b.ry)
    for(const eye of [.95,1.62])for(const turn of [false,true]){
      const visible=new Set()
      for(const p of packs.filter(p=>p.source)){
        const aim={x:b.x+c*p.x+s*3.3,y:b.y,z:b.z-s*p.x+c*3.3,yaw:b.ry,
          pitch:Math.atan2(p.y+p.h/2-eye,3.3-p.z-(p.d||0)/2)}
        const hit=inspectionTarget([b],aim,eye,turn)
        if(hit?.p.source===p.source)visible.add(p.source)
      }
      assert.deepEqual(visible,ids)
    }
  }
})

test('the mask, garden and puppet sets use the same replacements on all visible runs',()=>{
  const live=[...store.bays,...store.extras].flatMap(b=>b.prims).filter(p=>p.img)
  const retired=/^(005-|008-01|009-08|026-0[3489]|036-(0[45679]|1[023456789]|2[02])|044-|090-04|121-0[67]|research-05-dolls-31-)/
  for(const p of live)assert.ok(!retired.test(p.source),p.source)
  function inventory(title){
    return store.extras.find(b=>b.title===title).prims.filter(p=>p.source).map(p=>p.source)
  }
  const library=inventory('Little Wild')
  assert.equal(new Set(library).size,9)
  for(const id of library)assert.match(id,/^039-(0[3-9]|10|14)$/)
  assert.ok(new Set(inventory('Palace Charms')).size>=6)
  assert.ok(inventory('Cabinet 13 • Split Grins').includes('120-03'))
  assert.ok(inventory('Cabinet 13 • Split Grins').includes('019-08'))
})
