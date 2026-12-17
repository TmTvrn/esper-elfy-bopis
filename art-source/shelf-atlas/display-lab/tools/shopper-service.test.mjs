import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hook=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {makeShopper}=await import('../floor/star-shoppers.js')
const {checkout,lanes,till}=await import('../floor/checkout.js')
const {starPostTraffic,transfer}=await import('../floor/shopper-parade.js')
const T=await import('three')
hook.deregister()

// Project the moving parcel against the same instanced shapes, primitive
// dimensions and rotation order that the close-up hall renderer uses.
const geom={
  box: new T.BoxGeometry(),rod:new T.CylinderGeometry(.5,.5,1,12),
  bead: new T.SphereGeometry(.5,12,8),bulb:new T.SphereGeometry(.5,8,5),
  spire:new T.CylinderGeometry(.04,.5,1,12),gem:new T.OctahedronGeometry(.5)
}
const parts=[]
function put(type,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
  const mesh=new T.Mesh(geom[type])
  mesh.position.set(x,y,z)
  mesh.scale.set(w,h,d)
  mesh.rotation.set(rx,ry,rz,'YXZ')
  mesh.updateMatrixWorld()
  const {index,attributes:{position}}=mesh.geometry
  const ts=[]
  for(let k=0;k<(index?.count??position.count);k+=3){
    const t=new T.Triangle()
    t.setFromAttributeAndIndices(position,...(index?index.array.slice(k,k+3):[k,k+1,k+2]))
    t.a.applyMatrix4(mesh.matrixWorld);t.b.applyMatrix4(mesh.matrixWorld);t.c.applyMatrix4(mesh.matrixWorld)
    ts.push(t)
  }
  parts.push({name:[type,x,y,z,w,h,d].join(','),tris:ts,bb:new T.Box3().setFromObject(mesh,true)})
}
checkout({box:(...a)=>put('box',...a),put,ball:(x,y,z,r,c)=>put('bulb',x,y,z,r,r,r,c),label(){},solid(){}})
for(const kind of [0,1,2]){
  const o=makeShopper(kind),gift=o.userData.gift,rest=gift.position.clone()
  const base=-gift.geometry.boundingBox.min.y
  for(const {x,side,name} of lanes){
    test(o.name+' clears the '+name+' reader and returns the gift to the basket',()=>{
      o.rotation.y=Math.PI
      o.position.set(x,.022,till.z-.18)
      for(let k=0;k<=240;k++){
        transfer(gift,rest,base,o.position.y,side,k/240)
        o.updateMatrixWorld()
        const box=new T.Box3().setFromObject(gift,true)
        if(k===120)assert.ok(Math.abs(box.min.y-.945)<1e-6)
        for(const p of parts){
          if(!p.bb.intersectsBox(box))continue
          assert.ok(!p.tris.some(t=>box.intersectsTriangle(t)),p.name+' at sample '+k)
        }
      }
      assert.ok(gift.position.distanceTo(rest)<1e-6)
    })
  }
}

for(const reduced of [true,false]){
  test(reduced?'reduced motion parks the carts and suppresses the stamp':'the register stamps a parcel and customers move only while enabled',()=>{
    const scene=new T.Scene()
    const traffic=starPostTraffic(scene,reduced)
    const group=scene.getObjectByName('Luna Line shoppers')
    const customers=group.children.filter(c=>c.userData.gift)
    const snapshot=()=>customers.map(c=>[...c.position.toArray(),...c.userData.gift.position.toArray()])
    const advance=()=>{
      for(let i=0;i<8*60;i++)traffic.step(1/60)
      traffic.draw(1)
    }
    assert.equal(group.visible,false)
    assert.equal(customers.length,11)
    traffic.enable(true)
    traffic.draw(1)
    assert.equal(group.visible,true)
    assert.equal(scene.getObjectByName('Star Post stamp 02').visible,!reduced)
    const arrived=snapshot()
    advance()
    if(reduced)assert.deepEqual(snapshot(),arrived)
    else assert.notDeepEqual(snapshot(),arrived)
    const stopped=snapshot()
    traffic.enable(false)
    advance()
    assert.equal(group.visible,false)
    traffic.enable(true)
    traffic.draw(1)
    assert.deepEqual(snapshot(),stopped)
  })
}

test('the Star Post clerks stay on the desk, stamp at the scan and remain on duty with the queue hidden',()=>{
  for(const reduced of [true,false]){
    const scene=new T.Scene()
    const traffic=starPostTraffic(scene,reduced)
    const clerks=lanes.map(({number})=>scene.getObjectByName('Fold '+number))
    const height=()=>clerks.map(o=>new T.Box3().setFromObject(o,true).max.y)
    const rest=height()
    traffic.enable(true)
    let lowest=Infinity,highest=0
    for(let i=0;i<=480;i++){
      traffic.step(1/60)
      traffic.draw(1)
      for(const [j,o] of clerks.entries()){
        const bounds=new T.Box3().setFromObject(o,true)
        assert.ok(bounds.min.y>.79 && bounds.max.y<2.01)
        assert.ok(bounds.min.z>till.z-.35 && bounds.max.z<till.z+.61)
        if(j===0)assert.ok(bounds.max.x<till.x && bounds.min.x>till.x-.594,[bounds.min.x-till.x,bounds.max.x-till.x].join(' '))
        else assert.ok(bounds.min.x>till.x && bounds.max.x<till.x+.594)
        lowest=Math.min(lowest,bounds.max.y)
        highest=Math.max(highest,bounds.max.y)
        if(reduced)assert.equal(bounds.max.y,rest[j])
      }
    }
    if(!reduced)assert.ok(highest-lowest>.13)
    traffic.enable(false)
    assert.deepEqual(height(),rest)
    assert.ok(clerks.every(o=>o.visible && o.parent===scene))
  }
})
