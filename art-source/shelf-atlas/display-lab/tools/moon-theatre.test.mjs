import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { buildFloor } from '../floor/plan.js'
import { STEP } from '../floor/levels.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hook=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const { Vector3, Triangle, Raycaster, Color }=await import('three')
const { moonTheatre }=await import('../floor/moon-theatre.js')
hook.deregister()

const panel=moonTheatre()
const {index,attributes:{position,color}}=panel.geometry
const {world}=buildFloor()

test('every fold stays within the existing Loop corner, even across the hinge',()=>{
  const side=world.solids.find(s=>s.area==='Staff wall'&&s.minZ===42.4)
  const rear=world.solids.find(s=>s.area==='Rear')
  const point=i=>new Vector3().fromBufferAttribute(position,index.getX(i))
  assert.equal(color.count,position.count)
  assert.ok(!Array.isArray(panel.material)&&index.count/3<2000,'Single low-poly draw')
  let sideFaces=0,returnFaces=0
  for(let i=0;i<index.count;i+=3){
    const a=point(i),b=point(i+1),c=point(i+2)
    assert.ok(new Triangle(a,b,c).getArea()>1e-10,'Collapsed cut at face '+i/3)
    const points=[a,b,c]
    for(const p of points){
      assert.ok(p.y>=STEP&&p.y<STEP+4.92)
      assert.ok(p.z>=side.minZ&&p.z<=rear.maxZ)
      assert.ok(p.x>=rear.minX&&p.x<=-28.39)
    }
    // Vertex checks alone would miss a triangle cutting diagonally
    // across the open floor between the two perpendicular wall faces.
    if(points.every(p=>p.x<=side.maxX))sideFaces++
    else if(points.every(p=>p.z>=rear.minZ))returnFaces++
    else assert.fail('Paper crosses the aisle at face '+i/3)
  }
  assert.ok(sideFaces>0&&returnFaces>0)
})

test('the castle reads against the moon from the Loop aisle and the Cabinet return',()=>{
  const sample=(eye,u,y)=>{
    const target=new Vector3(-29.94,STEP+y,46.09-u)
    const [hit]=new Raycaster(eye,target.sub(eye).normalize()).intersectObject(panel)
    assert.ok(hit)
    const c=new Color().fromBufferAttribute(color,hit.face.a)
    return .2126*c.r+.7152*c.g+.0722*c.b
  }
  for(const height of [.95,1.62])for(const [x,z] of [[-25.39,40.69],[-26.09,43.94],[-27.71,43.87]]){
    const eye=new Vector3(x,STEP+height,z)
    const moon=sample(eye,1.835,3.1),tower=sample(eye,1.33,2.596)
    assert.ok((moon+.05)/(tower+.05)>5,'Silhouette at '+eye.toArray())
  }
})
