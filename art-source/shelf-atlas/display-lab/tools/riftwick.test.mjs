import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {Box3,Vector3,Raycaster} from '../../../../game/node_modules/three/build/three.module.js'
import {opening,position,advice,rotate,files} from '../floor/riftwick-lock.js'

const hook=registerHooks({resolve(id,context,next){
  if(id==='three')return {url:new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href,shortCircuit:true}
  return next(id,context)
}})
const {makeRiftwick}=await import('../floor/riftwick.js')
hook.deregister()

test('the workshop and folding hideout share a footed, solidly colored four-eyed toy',()=>{
  const {root,pose}=makeRiftwick()
  const mesh=[],geometry=[]
  root.traverse(o=>{
    if(!o.isMesh)return
    mesh.push(o)
    const {position,normal,color}=o.geometry.attributes
    assert.equal(position.count,color.count,o.name)
    assert.equal(position.count,normal.count,o.name)
    for(const v of [position,normal,color])assert.ok(v.array.every(Number.isFinite),o.name)
    assert.ok(o.geometry.index.array.every(i=>i<position.count))
    geometry.push(o.geometry)
  })
  assert.equal(mesh.filter(p=>p.name.startsWith('Pupil')).length,4)
  assert.equal(mesh.filter(p=>p.name.startsWith('Amber lens')).length,4)
  assert.ok(geometry.reduce((sum,g)=>sum+g.index.count/3,0)<17000)
  for(let i=0;i<=20;i++){
    const f=i/20
    pose({time:5*f,turn:f,wind:f,aim:f*2-1,look:1-2*f,blink:Math.sin(Math.PI*f)})
    root.updateMatrixWorld(true)
    const box=new Box3().setFromObject(root,true),p=box.getSize(new Vector3())
    assert.equal(box.min.y,0)
    assert.ok(p.x<1.06&&p.y<.98&&p.z<.54,JSON.stringify(p))
    assert.ok(p.y>.84)
  }
  assert.ok(mesh.every((p,i)=>p.geometry===geometry[i]))
})

test('the metal key has a real opening on its spindle',()=>{
  const {root,pose}=makeRiftwick()
  const bow=root.getObjectByName('Starstone • open bow and two offset teeth')
  for(let j=0;j<=4;j++){
    pose({turn:j/4})
    root.updateMatrixWorld(true)
    const eye=x=>bow.localToWorld(new Vector3(x,161,80))
    const direction=new Vector3(0,0,-1).transformDirection(bow.matrixWorld)
    assert.equal(new Raycaster(eye(0),direction).intersectObject(bow).length,0)
    assert.ok(new Raycaster(eye(51),direction).intersectObject(bow).length>0)
  }
})

test('a turn drives the adjacent gear, and four aligned dials stay open',()=>{
  assert.deepEqual(rotate(opening,0).pins,[3,0,2,1])
  assert.deepEqual(opening,[2,1,2,1])
  const victory=rotate([0,0,0,3],3)
  assert.equal(victory.open,true)
  assert.deepEqual(rotate(victory.pins,1),victory)
  assert.throws(()=>position([0,0,1,4]))
})

test('every dial arrangement can be unlocked from the left in twelve taps or fewer',()=>{
  for(let key=0;key<256;key++){
    const d=[0,2,4,6].map(bits=>(key>>bits)&3)
    let state=position(d),moves=0
    while(!state.open&&moves<12){
      const old=state.next
      assert.ok(advice(state.pins).includes('Turn'))
      state=rotate(state.pins,old)
      if(state.next!==-1)assert.ok(state.next>=old)
      moves++
    }
    assert.ok(state.open)
  }
})
test('four tool squares, four scenes and the panoramic workshop have real prints',()=>{
  for(const name of [...files,'bench']){
    const bytes=readFileSync(new URL('../prints/vendors/riftwick/'+name+'.webp',import.meta.url))
    assert.equal(bytes.toString('ascii',8,12),'WEBP')
    assert.equal(bytes.readUInt32LE(4)+8,bytes.length)
    const dims=[bytes.readUInt16LE(26),bytes.readUInt16LE(28)]
    assert.deepEqual(dims,name==='bench'?[1024,768]:files.indexOf(name)<4?[384,384]:[1152,576])
  }
})
