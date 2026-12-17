import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,MeshBasicMaterial,Raycaster,SphereGeometry,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {buildFloor} from '../floor/plan.js'
import {castStudy} from './loft-check.mjs'

const {dimensions,shells,surface,points}=castStudy('wave_sprite','loop')
test('Drainspout keeps the width of the original with fewer triangles',dimensions)
test('the wave, fingertip streams and airborne droplets are closed solids',shells)
test('both glassy eyes and the lower lip extend in front of a hollow grin',()=>{
  const throat=surface(.014,.441)
  assert.ok(throat.color.b<.18)
  for(const [x,y] of [[-.044,.563],[.091,.568],[.041,.35]]){
    const hit=surface(x,y)
    assert.ok(hit.point.z>throat.point.z+.13)
    assert.ok(hit.color.b>hit.color.r)
  }
})

test('both curved pools sit on the glowing pearl coffer without piercing the light',()=>{
  const {accents,decorate}=buildFloor()
  const p=accents.find(t=>t.model==='wave_sprite')
  const globes=[]
  decorate({put(type,x,y,z,w,h,d){
    if(type==='bulb'&&Math.hypot(x-p.x,z-p.z)<.01&&Math.abs(y-p.y)<.06){
      const mesh=new Mesh(new SphereGeometry(.5,8,5),new MeshBasicMaterial())
      mesh.position.set(x,y,z)
      mesh.scale.set(w,h,d)
      mesh.updateMatrixWorld()
      globes.push(mesh)
    }
  },box(){},ball(){},label(){}})
  assert.equal(globes.length,1)
  const ray=new Raycaster(),down=new Vector3(0,-1,0)
  const base=new Vector3(p.x,p.y,p.z)
  for(const s of [-1,1]){
    let gap=Infinity
    for(const v of points){
      if(v.y>.065||v.x*s<=0)continue
      const q=v.clone().multiplyScalar(p.size).applyAxisAngle(down,-p.ry).add(base)
      ray.set(q,down)
      ray.ray.origin.y+=.12
      const [top]=ray.intersectObject(globes[0])
      if(top)gap=Math.min(gap,q.y-top.point.y)
    }
    assert.ok(gap>=0&&gap<.002,'coffer gap '+gap)
  }
})
