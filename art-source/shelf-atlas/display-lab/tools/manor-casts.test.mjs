import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {buildFloor} from '../floor/plan.js'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'

const mirror=castStudy('mirrorwight','attic')
const cape=castStudy('huskwing','attic')
const robe=castStudy('sidelong','attic')
for(const [name,study] of [['Mirrorwight',mirror],['Huskwing',cape],['Sidelong',robe]]){
  test(name+' keeps the packed origin and spans with fewer vertices and triangles',study.dimensions)
  test(name+' has closed, outward-facing shells',study.shells)
  test(name+' holds together with no folded or floating parts',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
  test(name+' is supported on the shelf and inside the box',study.supports)
}

test('the two velvet stands touch both editions of the capes at their lowest points',async()=>{
  const file=readFileSync(new URL('../scenery/attic.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
  const {accents,decorate}=buildFloor()
  const stands=[]
  function put(type,x,y,z,w,h,d,c,rx,ry,rz){
    if(type==='rod'&&!rx&&!rz)stands.push({x,y:y+h/2,z,w,d,ry})
  }
  decorate({put,box(){},ball(){},face(){},label(){}})
  for(const [id,study] of [['huskwing',cape],['sidelong',robe]]){
    const m=accents.find(a=>a.model===id&&a.size>1)
    const seats=stands.filter(s=>Math.abs(s.y-m.y)<1e-6)
    const attr=scene.getObjectByName(id).geometry.attributes.position
    const original=Array.from({length:attr.count},(_,i)=>({x:attr.getX(i),y:attr.getY(i),z:attr.getZ(i)}))
    for(const points of [study.points,original]){
      const tips=points.filter(p=>p.y===0)
      assert.ok(tips.length)
      for(const tip of tips){
        const x=m.x+m.size*(tip.x*Math.cos(m.ry)+tip.z*Math.sin(m.ry))
        const z=m.z+m.size*(tip.z*Math.cos(m.ry)-tip.x*Math.sin(m.ry))
        assert.ok(seats.some(s=>{
          const u=((x-s.x)*Math.cos(s.ry)-(z-s.z)*Math.sin(s.ry))/s.w
          const v=((x-s.x)*Math.sin(s.ry)+(z-s.z)*Math.cos(s.ry))/s.d
          return Math.hypot(u,v)<=.5
        }),id+' misses the felt at '+[x,z])
      }
    }
  }
})

test('Mirrorwight has an open oval through the silver frame',()=>{
  for(const y of [.583,.644,.72])assert.equal(mirror.surface(.108,y),undefined)
  for(const x of [.066,.154]){
    const {r,g,b}=mirror.surface(x,.641).color
    assert.ok(Math.min(r,g,b)>.44)
  }
})

test('Huskwing has two amber slits and both sets of claws curl over the cloth',()=>{
  for(const p of [[-.034,.749],[.042,.745]]){
    const {r,g,b}=cape.surface(...p).color
    assert.ok(r>.88&&g>2*b)
  }
  for(const p of [[-.074,.638],[.076,.636]])assert.ok(cape.surface(...p).point.z>.21)
})

test('Sidelong looks out of the same side of both eyes over two gold buttons',()=>{
  for(const [x,y] of [[.017,.89],[.111,.888]]){
    assert.ok(robe.surface(x,y).color.r<.04)
    assert.ok(robe.surface(x+.014,y).color.r>.7)
  }
  for(const p of [[.013,.537],[.003,.46]]){
    const {r,g,b}=robe.surface(...p).color
    assert.ok(r>g&&g>3*b)
  }
})
