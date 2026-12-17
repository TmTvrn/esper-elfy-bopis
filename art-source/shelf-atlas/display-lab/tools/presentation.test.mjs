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
  assert.deepEqual(changed.map(b=>b.id).sort(),['07','28','32','35','40','41','42','43'])
  for(const key of ['world','job','poses','accents','stations'])assert.equal(store[key],archive[key])
  assert.ok(archive.bays.find(b=>b.id==='07').prims.some(p=>p.text?.includes('Gymkhana')))
  for(const [i,e] of store.extras.entries())if(e!==archive.extras[i]){
    assert.ok(['Cuddle Corner','Fluff Parade','Soft Friends','Pocket Pals'].includes(e.title))
    assert.equal(e.prims.length,archive.extras[i].prims.length)
  }
  // Dropping even one collector image from the source sheet shifts the
  // sorted indices of every later photo, including other departments.
  assert.ok(plates.size>miniatures(store.bays).size)
  for(const b of [...store.bays,...store.extras])for(const p of b.prims)if(p.img)
    assert.ok(plates.has(p.img),p.img)
})

test('each live facing points to the right crop or a separately painted package',()=>{
  const returns=store.extras.filter((e,i)=>e!==archive.extras[i])
  for(const b of [...changed,...returns])for(const p of b.prims){
    if(!p.img)continue
    if(b===street&&!p.source)continue // existing collector lockets and furniture
    const item=p.source?indexed.get(p.source):ORIGINAL_ITEMS[p.img]
    assert.equal(p.title,item.title)
    const [w,h]=item.crop?item.crop.slice(2):[item.w,item.h]
    assert.ok(Math.abs(p.w/p.h-w/h)<1e-6,p.title)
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
  for(const b of changed.filter(b=>+b.id>=40)){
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
  for(const b of changed.filter(b=>b!==street)){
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
