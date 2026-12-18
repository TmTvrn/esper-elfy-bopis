import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Group,Mesh,Raycaster,Vector3}=await import('three')
const {roll,slope}=await import('../floor/softcourse-track.js')
const {letterToy}=await import('../floor/monster-letters.js')
const {makerStock}=await import('../floor/monster-packs.js')
hooks.deregister()

const surface=(o,x,y)=>new Raycaster(new Vector3(x,y,120),new Vector3(0,0,-1)).intersectObject(o,false)[0]?.point.z

test('Foamline keeps both colours entirely under the moving sleeve and off the dovetail',()=>{
  const {root,pose}=roll(()=>new Group())
  const slide=root.getObjectByName('Orange channel'),film=root.getObjectByName('Clear bead sleeve')
  const {position:p,color:c}=slide.geometry.attributes
  assert.equal(film.parent,slide)
  assert(film.material.transparent&&!film.material.depthWrite)
  for(const t of [0,.12,.37]){
    pose(t)
    root.updateMatrixWorld()
    let cream=0,orange=0
    for(let i=0;i<p.count;i++){
      // Both the base and the apex of each dome sit inside the film.
      if(p.getZ(i)<65.5||p.getZ(i)>=69)continue
      const x=p.getX(i),y=p.getY(i)
      assert(x>-42&&x<153)
      const z=surface(film,x+slide.position.x,y+slide.position.y)
      assert(z>p.getZ(i))
      if(p.getZ(i)<68)continue
      assert(z<p.getZ(i)+1)
      if(y>slope(x)-9.5){cream++;assert(c.getY(i)>.6&&c.getZ(i)>.3)}
      else{orange++;assert(c.getY(i)<.25&&c.getZ(i)<.08)}
    }
    assert.deepEqual([cream,orange],[123,119])
  }
})

test('the crest has a recessed joint on both faces and the two ankle catches stay on the A',()=>{
  const {root,pose}=letterToy()
  const cap=root.getObjectByName('Cobalt crest'),body=root.getObjectByName('Orange A')
  for(const lift of [0,63]){
    pose(lift)
    root.updateMatrixWorld()
    for(const sign of [-1,1]){
      const distance=y=>new Raycaster(new Vector3(0,cap.position.y+y,sign*50),
        new Vector3(0,0,-sign)).intersectObject(cap)[0].distance
      assert(distance(38.5)>distance(44)+1.5)
      assert(surface(body,sign*61,28)>38)
      assert(surface(body,sign*47,73)>35)
    }
  }
})

test('the matching stamped joints lift off with both Mutation Station boxes',()=>{
  const group=new Group(),update=makerStock(group)
  const parts=group.getObjectByName('Mutation Station parts')
  const front=new Mesh(parts.geometry,parts.material)
  for(const [x,y] of [[-1.7,453],[-45.5,351]]){
    assert(surface(front,x,y)>0)
    assert(surface(front,x+6,y)<0)
  }
  update('mutation-station',0)
  assert.equal(parts.count,0)
})
