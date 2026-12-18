import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {W,H,cut,products} from '../floor/first-play-layout.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Group,Mesh,Raycaster,Vector3}=await import('three')
const makers=await Promise.all(['sproutlab','firstcrack','gardenbench','seedgames','fieldclub']
  .map(id=>import('../floor/'+id+'-live.js')))
hooks.deregister()
const scene=new Group(),games=[],stock=new Map()
for(const {default:make} of makers){
  make({scene,track(){},reduced:true,bus:{emit(){}},shop:{register(bank,items,show){
    games.push(bank.slots.filter(s=>s.demo))
    for(const {id} of items)stock.set(id,n=>show(id,n))
  }}})
}
const get=name=>scene.getObjectByName(name)
function surface(name,x,y){
  const m=get(name),ray=new Raycaster(new Vector3(x,y,110),new Vector3(0,0,-1))
  return ray.intersectObject(new Mesh(m.geometry,m.material))[0]?.point.z
}

test('six approved art cuts occupy separate cells of one shared game sheet',()=>{
  const file=readFileSync(new URL('../prints/vendors/first-play.webp',import.meta.url))
  assert.equal(file.toString('ascii',8,16),'WEBPVP8 ')
  assert.deepEqual([file.readUInt16LE(26),file.readUInt16LE(28)],[W,H])
  const ink=get('Rootlight • underground').material
  const pieces={
    'rootlight-underground':['Rootlight • underground'],
    'pocket-twins':['Fuzzy Theory • plush patch','Fuzzy Theory • pocket patch'],
    'flock-seasons':['Flock Roller • lemon swatch','Flock Roller • indigo swatch'],
    'nibbin-burrow':['Nibbin • burrow'],
    'bloom-finish':['Bloom Turbo • finish rail'],
    'nesting-sky':['Campoodle • flask map','Campoodle • mug map']
  }
  for(const [slug,id] of Object.entries(products)){
    const file='../studies/claude/vendor-production/derivatives/surfaces/'+slug+'/plate.json'
    const plate=JSON.parse(readFileSync(new URL(file,import.meta.url)))
    assert.equal(plate.parent_job,id)
    assert.equal(plate.status,'ready')
    const [x,y,w,h]=cut(slug)
    for(const name of pieces[slug]){
      const m=get(name),uv=m.geometry.attributes.uv
      assert.equal(m.material,ink)
      for(let i=0;i<uv.count;i++){
        const a=uv.getX(i)*W,b=(1-uv.getY(i))*H
        assert(a>=x-.01&&a<=x+w+.01&&b>=y-.01&&b<=y+h+.01,name)
      }
    }
  }
})

test('the Rootlight opening exposes a real seed and all three layers share their stock count',()=>{
  const layers=['Rootlight cartons','Rootlight • seed well','Rootlight • underground']
  assert.equal(surface(layers[0],0,150),undefined)
  assert.equal(surface(layers[0],103,150),80)
  assert.equal(surface(layers[2],0,150),56)
  const z=surface(layers[1],0,150)
  assert(z>70&&z<80)
  for(const n of [3,2,1,0,4]){
    stock.get('earth-love-rootlight')(n)
    for(const k of layers){
      assert.equal(get(k).count,n)
      assert.equal(get(k).instanceMatrix,get(layers[0]).instanceMatrix)
    }
  }
})

test('the small patch swings with the clip and the three Nibbin openings work independently',()=>{
  const [,nursery]=games
  const small=get('Fuzzy Theory • pocket patch'),large=get('Fuzzy Theory • plush patch')
  const point=m=>m.getWorldPosition(new Vector3())
  const [start,fixed]=[small,large].map(point)
  nursery[1].demo()
  assert(point(small).distanceTo(start)>.005)
  assert(point(large).equals(fixed))
  const faces=[1,2,3].map(n=>get('Nibbin • nest '+n))
  const rest=faces.map(f=>f.position.y)
  for(const [i,actor] of faces.entries()){
    nursery[i+3].demo()
    assert.equal(surface('Nibbin • burrow',actor.position.x,actor.position.y-59),undefined)
    for(const [j,f] of faces.entries())assert.equal(f.position.y,rest[j]+(i===j?13:0))
    nursery[i+3].demo()
  }
})

test('the rolled path clears both swatches, the rail stays up and the two map cuts meet',()=>{
  const [,,bench,race,club]=games
  const path=get('Flock Roller • trail 1')
  const panels=['lemon','indigo'].map(n=>get('Flock Roller • '+n+' swatch'))
  bench[3].demo()
  assert(path.visible)
  for(const p of panels)assert(p.position.y<path.geometry.attributes.position.getY(0))
  assert(panels[0].position.x+160<panels[1].position.x)
  const rail=get('Bloom Turbo • finish rail')
  race[1].demo()
  assert(rail.visible&&get('Bloom Turbo • coral flag').visible)
  const top=get('Campoodle • flask map'),base=get('Campoodle • mug map')
  assert(base.parent.rotation.y>.6)
  club[1].demo()
  assert.equal(base.parent.rotation.y,top.parent.rotation.y)
  const a=top.geometry.attributes.uv,b=base.geometry.attributes.uv
  for(let i=0;i<a.count/2;i++){
    assert.equal(a.getY(i+a.count/2),b.getY(i))
    assert.equal(a.getX(i+a.count/2),b.getX(i))
  }
})
