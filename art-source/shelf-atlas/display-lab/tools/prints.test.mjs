import assert from 'node:assert/strict'
import test from 'node:test'
import { Buf, addBill, addFace, mergePrints } from '../lab/geometry.js'
import { buildFloor } from '../floor/plan.js'
import { exhibits } from '../floor/islands.js'
import { walls } from '../floor/walls.js'
import { tour, islandStart, wallStart } from '../floor/tour.js'

test('distant sheet preserves crops, offsets and turning centers without changing nearby artwork',()=>{
  const tiles=new Map([['poster',[0,0,256]],['carton',[160,848,80]]])
  for(const billboard of [true,false]){
    const buffers=new Map()
    for(const [img,[x,y]] of tiles){
      const p={x,y,z:2,ry:1.7,w:.4,h:.6,bill:35,uv:[.25,0,.75,1]}
      const buf=new Buf()
      if(billboard)addBill(buf,p)
      else addFace(buf,p,p.w,p.h,.15,'front',[1,1,1],p.uv)
      buffers.set(img,buf)
    }
    const original=structuredClone(buffers)
    const merged=mergePrints(buffers,tiles)
    assert.equal(merged.count,8)
    assert.deepEqual(merged.idx,[0,1,2,0,2,3,4,5,6,4,6,7])
    for(const key of ['pos','nor','col','uv','extra'])for(const [img,b] of buffers)assert.deepEqual(b[key],original.get(img)[key])
    const [a,b]=buffers.values()
    for(const key of ['pos','nor','col'])assert.deepEqual(merged[key],[...a[key],...b[key]])
    if(billboard)for(const key of ['center','yaw'])assert.deepEqual(merged.extra[key],[...a.extra[key],...b.extra[key]])
    for(let i=0;i<8;i++){
      const [x,y,size]=tiles.get(i<4?'poster':'carton')
      const [u,v]=(i<4?a:b).uv.slice(i%4*2)
      assert.equal(merged.uv[i*2]*2048,x+1+u*(size-2))
      assert.equal(merged.uv[i*2+1]*2048,2048-y-size+1+v*(size-2))
    }
  }
})

test('each feature has a source scene, a stocked fixture and a reachable view in its own tour',()=>{
  const {extras,poses}=buildFloor()
  assert.deepEqual(tour.slice(wallStart,islandStart).map(s=>s.key),walls.map(w=>w.key))
  assert.deepEqual(tour.slice(islandStart).map(s=>s.key),exhibits.map(e=>'island-'+e.name))
  assert.deepEqual(poses.map(p=>p.name),exhibits.map(e=>e.name))
  for(const p of poses)assert.ok([p.x,p.y,p.z,p.ry,p.size].every(Number.isFinite) && p.size>0,p.name)
  for(const view of tour.slice(wallStart)){
    const fixture=extras.find(b=>b.radius && b.title===view.name && b.level===view.level)
    assert.ok(fixture,view.name)
    assert.ok(fixture.prims.some(p=>p.source?.startsWith(String(view.ref).padStart(3,'0')+'-')),view.name)
  }
})
