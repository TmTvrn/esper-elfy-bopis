import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Euler,Ray,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {FIELD_OF_VIEW,makeShotCamera,resizeCamera} from '../../../../game/src/render/cameras.js'
import {buildFloor} from '../floor/plan.js'
import {bayHalf} from '../floor/anchors.js'
import {endcaps} from '../floor/endcaps.js'
import {tour} from '../floor/tour.js'
import {cartEye,endShot,mineralShot} from '../floor/shot-framing.js'

const {bays,extras,accents,world}=buildFloor()
const blockers=world.solids.map(s=>({area:s.area,box:new Box3(
  new Vector3(s.minX,s.minY,s.minZ),new Vector3(s.maxX,s.maxY,s.maxZ)
)}))
const ends=endcaps.map(end=>{
  const key=end.shot[0],bay=bays.find(b=>Number(b.id)===end.dept)
  const sign=extras.find(f=>f.level===bay.level&&f.x===bay.x&&f.z===bay.z&&f.title===bay.title)
  const {x,y,z,yaw,pitch}=tour.find(t=>t.key===key)
  const view={from:[x,y+1.62,z],to:[x-Math.sin(yaw),y+1.62+Math.tan(pitch),z-Math.cos(yaw)]}
  return {key,end,bay,sign,view}
})

test('the full Deep Glow crest and the lowest grow kits fit at cart height',()=>{
  const {name,x,z,yaw,pitch}=tour.find(t=>t.key==='minerals')
  const {level,x:u,z:v}=extras.find(f=>f.title===name)
  const logo=accents.find(a=>a.logo==='geode'&&a.display===[level,u,v].join('/'))
  const shelf=world.solids.find(s=>s.area===name)
  const view={from:[x,1.62,z],to:[x-Math.sin(yaw),1.62+Math.tan(pitch),z-Math.cos(yaw)]}
  const before=structuredClone(view)
  const camera=makeShotCamera({shot:mineralShot(view)},'shot')
  camera.position.y=cartEye
  resizeCamera(camera,1.6)
  camera.updateMatrixWorld(true)
  assert.deepEqual(view,before)
  for(const t of [-.5,.5]){
    const crest=new Vector3(logo.x+t*logo.w*Math.cos(logo.ry),
      logo.y+logo.h/2,logo.z-t*logo.w*Math.sin(logo.ry)).project(camera)
    const foot=new Vector3(shelf.maxX,0,t<0?shelf.minZ:shelf.maxZ).project(camera)
    for(const p of [crest,foot])assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<.9&&Math.abs(p.z)<1)
  }
})

// Project the eight corners of every solid in the header as rendered,
// as well as the logo face and front corners of the stock footprint.
function corners({x,y,z,ry},p){
  const pts=[]
  for(const a of [-.5,.5])for(const b of [-.5,.5])for(const c of [-.5,.5]){
    pts.push(new Vector3(a*p.w,b*p.h,c*(p.d||0))
      .applyEuler(new Euler(p.rx,p.ry,p.rz,'YXZ')).add(new Vector3(p.x,p.y+p.h/2,p.z))
      .applyAxisAngle(new Vector3(0,1,0),ry).add(new Vector3(x,y,z)))
  }
  return pts
}

for(const cart of [false,true])test('all endcap numbers, logos and base plates fit at '+(cart?'cart':'standing')+' height',()=>{
  assert.equal(ends.length,17)
  for(const {end,view,bay,sign,key} of ends){
    const shot=endShot(end,view,sign,FIELD_OF_VIEW,cart)
    const camera=makeShotCamera({shot},'shot')
    if(cart)camera.position.y=bay.y+cartEye
    resizeCamera(camera,1.6)
    camera.updateMatrixWorld(true)
    const {mount:m,side}=end
    const panels=sign.prims.filter(p=>side*p.x>bayHalf&&p.y>=2)
    assert.ok(panels.some(p=>p.text===bay.id)&&panels.some(p=>p.text===bay.title.toUpperCase()),key)
    const logos=accents.filter(p=>p.logo&&p.display===[m.level,m.x,m.z].join('/'))
    assert.ok(logos.length,key)
    const points=panels.flatMap(p=>corners(bay,p))
    for(const {x,y,z,w,h,ry} of logos)for(const u of [-.5,.5])for(const v of [-.5,.5])
      points.push(new Vector3(x+w*u*Math.cos(ry),y+h*v,z-w*u*Math.sin(ry)))
    points.push(...corners({...m,y:bay.y},{x:0,y:0,z:.275,w:m.width,h:.08,d:.55,rx:0,ry:0,rz:0}))
    const half=FIELD_OF_VIEW/2
    const neighbors=blockers.filter(b=>b.area!==bay.title&&b.box.min.y<bay.y+5&&b.box.max.y>bay.y)
    const hit=new Vector3(),eye=camera.position
    for(const point of points){
      const ray=new Ray(eye,point.clone().sub(eye).normalize())
      const obstacle=neighbors.find(b=>ray.intersectBox(b.box,hit)&&eye.distanceTo(hit)<eye.distanceTo(point)-1e-6)
      assert.ok(!obstacle,key+' obscured by '+obstacle?.area)
      const {x,y,z}=point.project(camera)
      assert.ok(Math.abs(x)<1&&Math.abs(z)<1,key+' sides')
      const pitch=Math.atan(y*Math.tan(half*Math.PI/180))*180/Math.PI
      assert.ok(half-pitch>=2.4999,key+' crest')
      assert.ok(half+pitch>=1.4999,key+' floor')
    }
  }
})

test('framing leaves tour stops unchanged and moves straight back through open space',()=>{
  for(const {end,view,bay,sign,key} of ends){
    const before=structuredClone(view)
    assert.equal(endShot(end,view,sign,130,false),view)
    for(const cart of [true,false]){
      const {from,to}=endShot(end,view,sign,FIELD_OF_VIEW,cart)
      assert.deepEqual(view,before)
      const dx=from[0]-view.from[0],dz=from[2]-view.from[2]
      const u=to[0]-from[0],v=to[2]-from[2]
      assert.ok(Math.hypot(dx,dz)<.55&&dx*u+dz*v<=0,key)
      assert.ok(Math.abs(dx*v-dz*u)<1e-8,key+' lateral drift')
      assert.ok(Math.abs(u-view.to[0]+view.from[0])+Math.abs(v-view.to[2]+view.from[2])<1e-8,key+' yaw')
      for(const t of [0,.5,1]){
        const x=view.from[0]+dx*t,z=view.from[2]+dz*t
        const blocked=world.solids.find(s=>s.minY<bay.y+1.8&&s.maxY>bay.y+.01&&
          x+.35>s.minX&&x-.35<s.maxX&&z+.35>s.minZ&&z-.35<s.maxZ)
        assert.ok(!blocked,key+' blocked by '+blocked?.area)
      }
    }
  }
})
