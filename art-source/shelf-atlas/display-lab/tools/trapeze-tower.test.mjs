import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Euler,Matrix4,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {plushTheater} from '../floor/theater-fronts.js'
import {vinylWindow} from '../floor/loop-windows.js'
import {napEnd} from '../floor/gloss-ends.js'
import {casting} from './casting.mjs'

function study(draw,w,h){
  const parts=[],figures=[],logos=[],prints=[]
  function put(kind,x,y,z,W,H,d,color,rx=0,ry=0,rz=0){
    const matrix=new Matrix4().makeRotationFromEuler(new Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z)
    const half=new Vector3(W,H,d).multiplyScalar(.5)
    const bounds=new Box3(half.clone().negate(),half).applyMatrix4(matrix)
    parts.push({kind,x,y,z,w:W,h:H,d,rx,ry,rz,bounds})
  }
  draw({w,h,put,box:(...p)=>put('box',...p),ball:(x,y,z,d)=>put('bulb',x,y,z,d,d,d),
    rotor(){},logo:id=>logos.push(id),art:id=>prints.push(id),figure:id=>figures.push(id)})
  return {parts,figures,logos,prints}
}
const act=study(plushTheater,6,2.8),city=study(vinylWindow,2.16,1.245),room=study(napEnd)

test('the two lights and floating chair each keep one home and each scene keeps a pickable cast',()=>{
  const rows=casting()
  const sites=id=>rows.find(r=>r.id===id).sites
  for(const [toy,home] of [['moon_harlequin','afterlight'],['nightgrin','afterlight'],['loungelev','front7']])
    assert.deepEqual(sites(toy).map(s=>s.key),[home],toy)
  assert.deepEqual(act.figures,['stringfellow'])
  assert.deepEqual(city.figures,['smoulderjaw','zippermaw'])
  assert.deepEqual(room.figures,['coma'])
  for(const [show,key] of [[act,'front18'],[city,'front38'],[room,'dreams']])
    for(const id of show.figures)assert.ok(sites(id).some(s=>s.key===key&&s.pickable>0),id)
  assert.deepEqual(city.logos,['vinyl'])
  assert.deepEqual(room.logos,['moonport'])
  assert.deepEqual(room.prints,['134-06','134-03','134-03','134-01'])
})

test('the new scenery fits the existing case depths and clears the adjacent stock',()=>{
  for(const [show,x,y,z] of [[act,3,2.8,.46],[city,1.08,1.245,.65],[room,.94,2.2,.55]]){
    for(const {bounds:{min,max},kind} of show.parts){
      assert.ok(min.x>=-x&&max.x<=x&&min.y>=-1e-6&&max.y<=y&&max.z<=z,kind+' '+max.toArray())
      if(show!==act)assert.ok(min.z>=0)
    }
  }
})

test('the tilted tower windows would stack directly above their matching lower windows when shut',()=>{
  const panes=city.parts.filter(p=>p.kind==='box'&&p.x<-.5&&p.z>.45&&p.w===.042&&p.h===.034)
  const pin=city.parts.find(p=>p.kind==='rod'&&p.x<-.5&&p.rx&&p.z>.45)
  const lower=panes.filter(p=>!p.rz),upper=panes.filter(p=>p.rz>.3)
  assert.equal(lower.length,6)
  assert.equal(upper.length,6)
  for(const window of upper){
    const x=window.x-pin.x,y=window.y-pin.y,c=Math.cos(window.rz),s=Math.sin(window.rz)
    assert.ok(lower.some(p=>Math.hypot(p.x-pin.x-x*c-y*s,p.y-pin.y-x*s+y*c)<1e-6))
  }
})

test('the Liloon chair stands on four feet and the book has two illustrated pages',()=>{
  const rug=room.parts.find(p=>p.kind==='rod'&&p.y===.526)
  const feet=room.parts.filter(p=>p.kind==='rod'&&p.x<0&&p.y<.6&&p.y>rug.y)
  assert.equal(feet.length,4)
  for(const {bounds:{min,max}} of feet){
    assert.ok(Math.abs(min.y-rug.bounds.max.y)<.001)
    for(const u of [min.x,max.x])for(const v of [min.z,max.z])
      assert.ok(Math.hypot((u-rug.x)/rug.w,(v-rug.z)/rug.d)<.5)
  }
  const pages=room.parts.filter(p=>p.kind==='gem'&&p.rx>.5)
  assert.equal(pages.filter(p=>p.rz<0).length,2)
  assert.equal(pages.filter(p=>p.rz>0).length,2)
})
