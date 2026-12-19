import assert from 'node:assert/strict'
import {T,V} from './facets.mjs'
import {gallery} from './gallery.mjs'
import {keeper} from './keeper.mjs'
import {village} from './village.mjs'
import {lights} from './lights.mjs'
const scene=new T.Scene(),shop=new T.Group(),model=new T.Group()
scene.add(shop,model)
const act=keeper(model),ride=village(model)
gallery(shop)
const light=lights(scene,shop,model)
const pose=t=>{act(t);ride(t);light(t);scene.updateMatrixWorld()}
const ranges=new Map()
const point=V()
let count=0,tris=0
const moving=new Set(['Seed','Sixth boat','Rising water','Amber lenses','Seed tram','The little crossing'])
// Check the actual vertices, including the underside and the rotating hull.
// 0.25 s sampling is an animation regression test, not a swept-volume proof.
for(let frame=0;frame<=360;frame++){
  pose(frame/4)
  model.traverse(m=>{
    if(!m.isMesh||frame&&!moving.has(m.name))return
    const p=m.geometry.attributes.position
    if(!frame){count++;tris+=p.count/3}
    const box=ranges.get(m.name)||new T.Box3()
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld)
      const {x,y,z}=point
      if(!(y>=0&&y<=15&&Math.abs(x)<=(y<3?4:y>12.8?4.8:5.2)
          &&z>=(y>12.8?18:17.60)&&z<=22)){
        assert.fail(m.name+' outside show at '+frame/4+' s, position '+[x,y,z])
      }
      box.expandByPoint(point)
    }
    ranges.set(m.name,box)
  })
}
for(const [name,b] of ranges){
  console.log(name,...[b.min,b.max].map(v=>v.toArray().map(a=>a.toFixed(3)).join(', ')))
}
console.log(count,'opaque show assemblies in',tris,'triangles. One additional halo batch.')
assert.ok(count+1<=12)
const ray=new T.Raycaster()
function expectFirst(from,to,name){
  const vec=to.clone().sub(from)
  ray.far=vec.length()
  ray.set(from,vec.normalize())
  const hit=ray.intersectObjects([model,shop],true).find(h=>!h.object.material.transparent)
  assert.equal(hit?.object.name,name,'From '+from.toArray()+' to '+to.toArray()+' hit '+hit?.object.name+' before '+name)
}
pose(62)
for(const eye of [.95,1.10,1.65]){
  for(const side of [-1,1]){
    const aim=V(-1.02+1.30*side,9.04,19.8)
    expectFirst(V(0,eye,1.6),aim,'Model shop and ramp')
    expectFirst(V(0,eye,4.2),aim,'Amber lenses')
    expectFirst(V(0,5.4+eye,24.2),V(.107*side,6.2,21.58),'Seed')
    // Aim at the two illuminated panes, not the central mullion.
    expectFirst(V(0,10.8+eye,27.2),V(.0697*side,12.20,21.40),'Answering windows')
  }
}
console.log('Both lenses occluded then visible. Both seed eyes and first window panes visible at 3 heights.')
