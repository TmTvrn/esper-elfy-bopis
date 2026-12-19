import assert from 'node:assert/strict'
import {T,V} from './facets.mjs'
import {keeper} from './keeper.mjs'
import {setDropPose} from './drop.mjs'
import {gallery} from './gallery.mjs'

const root=new T.Group()
const update=keeper(root)
gallery(root)
const drop=root.getObjectByName('The little crossing')
const center=V(0,.136,0),pt=V()
let r=0
const pos=drop.geometry.attributes.position
for(let i=0;i<pos.count;i++)r=Math.max(r,pt.fromBufferAttribute(pos,i).distanceTo(center))

// Bound the droplet over each interval by the sphere at its start enlarged
// by the full travel of the centre. Its x and z are non-increasing. The y
// derivative stays positive even at max shrink (4.74 − .136×.52×1.5/.36).
// No spray collision test. Those small light particles are free to overlap.
const triangles=[]
for(const name of ['Tidekeeper','Model shop and ramp']){
  const buf=root.getObjectByName(name).geometry.attributes.position
  for(let i=0;i<buf.count;i+=3){
    const tri=new T.Triangle(...[i,i+1,i+2].map(k=>V().fromBufferAttribute(buf,k)))
    const box=new T.Box3().setFromPoints([tri.a,tri.b,tri.c])
    if(box.max.x<0||box.min.x>3.2||box.max.y<.3||box.min.y>7||box.max.z<17.5||box.min.z>20.8)continue
    if(tri.getArea()>1e-10)triangles.push({tri,box,name})
  }
}
assert.ok(triangles.length>0)
const state=t=>{
  setDropPose(drop,t)
  return {c:center.clone().multiplyScalar(drop.scale.x).add(drop.position),r:r*drop.scale.x}
}
let prev=state(0),clearance=Infinity,nearest
for(let i=1;i<=512;i++){
  const cur=state(i/512)
  const bound=prev.r+cur.c.distanceTo(prev.c)
  for(const {tri,box,name} of triangles){
    if(box.distanceToPoint(prev.c)>bound+clearance)continue
    const gap=tri.closestPointToPoint(prev.c,pt).distanceTo(prev.c)-bound
    if(gap<clearance){
      clearance=gap
      nearest={name,rise:i/512,point:pt.toArray()}
    }
  }
  prev=cur
}
console.log('Terrace drop vs glass, pedestal and ledges',clearance.toFixed(4),'m',nearest)
assert.ok(clearance>0)

update(33)
root.updateMatrixWorld()
const ray=new T.Raycaster()
function cast(eye,mark){
  ray.set(eye,V().subVectors(mark,eye).normalize())
  const hit=ray.intersectObjects(root.children,true).find(i=>!i.object.material.transparent)
  assert.ok(hit)
  return hit
}
for(const h of [.95,1.1,1.65]){
  const eye=V(6.65,h,20)
  const target=drop.position.clone().add(V(0,.021,0))
  const hit=cast(eye,target)
  assert.equal(hit.object,drop)
  assert.ok(hit.point.distanceTo(target)<.081,'Shell masks the gold seed')
  for(let i=0;i<6;i++){
    const mark=V(5.4,.45,20-(i-2.5)*.23)
    assert.ok(cast(eye,mark).point.distanceTo(mark)<.05,'Bridge arch '+i+' blocked')
  }
}
console.log('All six settings and the gold seed visible from the east approach at three heights.')
