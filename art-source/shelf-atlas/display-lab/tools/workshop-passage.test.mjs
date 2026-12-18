import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {CollisionWorld} from '../../../../game/src/game/collision-world.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {tour} from '../floor/tour.js'
import {cartEye} from '../floor/shot-framing.js'
import workshop,{workbench} from '../floor/workshop-feature.js'
import geode from '../floor/deep-glow-feature.js'
import goo from '../floor/gunkworks-feature.js'
import {portal,flanks,recesses} from '../floor/workshop-passage-site.js'
import {castContacts} from './cast-contacts.mjs'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,DoubleSide,Group,Raycaster,Triangle,Vector3}=await import('three')
const {passage}=await import('../floor/workshop-passage.js')
hooks.deregister()

const {world}=buildFloor()
const root=passage({scene:new Group(),track(){}})
root.updateMatrixWorld(true)
const eyes=[cartEye,PLAYER.eyeHeight]
const mm=1e-3
const pos=[],indices=[]
for(const mesh of root.children){
  mesh.material.side=DoubleSide
  const {index,attributes:{position}}=mesh.geometry,first=pos.length
  for(let j=0;j<position.count;j++)
    pos.push(new Vector3().fromBufferAttribute(position,j).applyMatrix4(mesh.matrixWorld).toArray())
  for(const k of index.array)indices.push(first+k)
}

test('the arch and the inlaid bypass rest on the floor with no loose parts',()=>{
  const {groups,crossings}=castContacts({pos,indices})
  assert.deepEqual(crossings,[])
  assert.equal(groups.length,2)
  assert.ok(indices.length/3<26000)
  assert.equal(new Box3().setFromObject(root,true).min.y,0)
  const picture=root.getObjectByName('workshop-threshold')
  const {width,height}=picture.geometry.parameters
  assert.equal(width/height,1024/524)
  const {uv}=picture.geometry.attributes
  assert.equal(uv.getY(0),774/1024)
  assert.equal(uv.getY(3),250/1024)
})

test('every slate, pane and inlay clears the two recesses and both cart ways',()=>{
  const volumes=[...Object.values(recesses).map(({x,y,z,w,h,d})=>[x,y+h/2,z,d,h,w]),
    [portal.x,1.145,34,portal.half*2,portal.headroom-.01,4.1],
    [-27.29,1.145,34,1.78,portal.headroom-.01,4.1]]
  for(const [x,y,z,w,h,d] of volumes){
    const box=new Box3().setFromCenterAndSize(new Vector3(x,y,z),new Vector3(w,h,d).addScalar(-.0001))
    const triangle=new Triangle()
    for(let i=0;i<indices.length;i+=3){
      triangle.a.fromArray(pos[indices[i]])
      triangle.b.fromArray(pos[indices[i+1]])
      triangle.c.fromArray(pos[indices[i+2]])
      assert.ok(!box.intersectsTriangle(triangle),'face '+i/3+' at '+[x,y,z])
    }
  }
})

test('a full cart can turn at both mouths and reach both shelves by the bright bypass',()=>{
  const solids=world.solids.filter(s=>s.minY<PLAYER.height&&s.maxY>0)
  const walls=solids.filter(s=>s.area==='Workshop • slate wall')
  assert.equal(walls.length,2)
  const collision=new CollisionWorld(solids)
  assert.ok(Math.abs(flanks[1].west-flanks[0].east-2.22)<1e-6)
  // A 700 × 1200 mm cart can spin inside the same 1440 mm square
  // throughout each walk, including the elbow beside the endcap.
  const {x,z}=workshop.stop
  const join=[x,30.25],bypass=[[x,z],[-27.29,z],[-27.29,30.25],join]
  const direct=[[x,z],[x,34.74],[portal.x,34.74],[portal.x,33.26],[x,33.26],join]
  for(const approach of [bypass,direct])for(const {stop} of [goo,geode]){
    const path=[...approach,[stop.x,30.25],[stop.x,stop.z]]
    const p={x,y:0,z}
    for(const [a,b] of [...path,...path.reverse()]){
      const X=p.x,Z=p.z,n=Math.max(1,Math.ceil(Math.hypot(a-X,b-Z)/.06))
      for(let i=0;i<n;i++){
        collision.slide(p,(a-X)/n,(b-Z)/n,.72,PLAYER.height)
        world.onMove(p)
        assert.equal(p.y,0)
      }
      assert.ok(Math.hypot(a-p.x,b-p.z)<mm,stop.name+' obstructed near '+[a,b])
    }
  }
})

test('Riftwick, the glowing fissure and the four neighboring displays stay visible from their stops',()=>{
  function clear(name,from,to){
    const ray=new Raycaster(from,to.clone().sub(from).normalize(),0,to.distanceTo(from)-.0001)
    const [hit]=ray.intersectObject(root)
    assert.ok(!hit,name+' blocked by '+hit?.object.name+' on the ray toward '+to.toArray())
  }
  const aim=(origin,x,z,h)=>clear('Workshop',origin,new Vector3(x,h,z))
  const {x,z,w,d}=workbench
  const [X,,Z]=workshop.view.from
  for(const eye of eyes){
    for(const [a,b] of [[X,Z],[workshop.stop.x,workshop.stop.z]]){
      const origin=new Vector3(a,eye,b)
      for(const dx of [-w/2,0,w/2])for(const y of [.08,1.2,2.6,3.24])
        aim(origin,x+dx,z+d,y)
    }
    const view=new Vector3(portal.x,eye,recesses.peek.z)
    for(const u of [-.53,0,.53])for(const h of [.99,1.23,1.46])
      aim(view,-26.371,recesses.peek.z+u,h)
    for(const [key,side,front,start,end] of [
      ['geode',true,-28.18,24.555,35.805],
      ['goo',false,26.87,-23.58,-17.42],
      ['frostfire',true,-24.13,35.63,37.51],
      ['front16',false,35.54,-23.58,-17.42]
    ]){
      const stop=tour.find(s=>s.key===key)
      const from=new Vector3(stop.x,eye,stop.z)
      for(let i=0;i<=12;i++)for(const h of [.08,.93,1.7,2.6,3.24]){
        const a=start+(end-start)*i/12
        clear(key,from,side?new Vector3(front,h,a):new Vector3(a,h,front))
      }
    }
  }
})
