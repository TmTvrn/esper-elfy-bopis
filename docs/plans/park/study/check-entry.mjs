import assert from 'node:assert/strict'
import {T,V} from './facets.mjs'
import {gallery} from './gallery.mjs'
import {front} from './front.mjs'
import {doorSweep} from '../check-tills.mjs'

// Join the exterior overlay and the interior without the forced perspective
// set behind the entrance. Inspect the triangles, including the decorations.
const scene=front({diorama:false})
gallery(scene)
scene.updateMatrixWorld()
const box=(x,X,z,Z,y=.036,Y=2.39999)=>new T.Box3(V(x,y,z),V(X,Y,Z))
const empty=[
  ['Entrance',box(-1.69999,1.69999,-4,4.87)],
  ['West return',box(-3,-1.7,1.20001,4.87)],
]
for(const x of [-1,1]){
  empty.push(['Seat '+x,box(5.405*x-.245,5.405*x+.245,19.25,20.75,.48,1.8)])
  empty.push(['Companion '+x,box(6.20*x-.45,6.20*x+.45,20.8,22.1,.036,1.8)])
}
const turns=doorSweep()
const region=box(-6.5,.1,-5,3.65,.036,1.8)
const a=V(),b=V(),c=V(),tri=new T.Triangle(a,b,c),local=new T.Triangle()
const tests=[]
scene.traverse(m=>{
  if(!m.isMesh)return
  const p=m.geometry.attributes.position
  assert.equal(m.geometry.index,null)
  for(let i=0;i<p.count;i+=3){
    a.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld)
    b.fromBufferAttribute(p,i+1).applyMatrix4(m.matrixWorld)
    c.fromBufferAttribute(p,i+2).applyMatrix4(m.matrixWorld)
    for(const [name,volume] of empty){
      if(volume.intersectsTriangle(tri))assert.fail(name+' obstructed by '+m.name+' near '+a.toArray())
    }
    if(!region.intersectsTriangle(tri))continue
    const bounds=new T.Box3().setFromPoints([a,b,c])
    tests.push({bounds,source:tri.clone(),name:m.name})
  }
})
for(const p of turns){
  const {x,z,fx,fz,w,l}=p
  const reach=Math.hypot(l,w),body=box(-w,w,-l,l,.036,1.8)
  const aim=(v,out)=>out.set((v.x-x)*fz-(v.z-z)*fx,v.y,(v.x-x)*fx+(v.z-z)*fz)
  for(const {bounds:{min,max},source,name} of tests){
    if(min.x>x+reach||max.x<x-reach||min.z>z+reach||max.z<z-reach)continue
    aim(source.a,local.a)
    aim(source.b,local.b)
    aim(source.c,local.c)
    if(body.intersectsTriangle(local))assert.fail('Cart intersects '+name+' at '+[x,z]+' near '+source.a.toArray())
  }
}
assert.ok(tests.length&&turns.length>10000)
console.log(turns.length,'poses clear of entrance geometry. Garden, exit turn, both seats and companion spaces clear.')
