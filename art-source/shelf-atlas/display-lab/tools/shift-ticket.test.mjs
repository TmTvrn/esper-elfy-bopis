import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Euler,Matrix4,Ray,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {buildSite} from '../floor/site.js'
import {shiftTicket} from '../floor/shift-ticket.js'

const pieces=[]
function put(kind,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
  const bounds=new Box3(new Vector3(-w/2,-h/2,-d/2),new Vector3(w/2,h/2,d/2))
  bounds.applyMatrix4(new Matrix4().makeRotationFromEuler(new Euler(rx,ry,rz,'YXZ')))
  bounds.translate(new Vector3(x,y,z))
  pieces.push({kind,x,y,z,bounds})
}
shiftTicket({put,box:(...p)=>put('box',...p)})

test('the Fold and shift canopy leave the crew walk, door and west turret clear',()=>{
  const opening=new Box3(new Vector3(-35.7,0,-3),new Vector3(-32.7,2.8375,0))
  const walk=new Box3(new Vector3(-49,0,-2.52),new Vector3(-32,2.1,-.68))
  assert.ok(pieces.length>0 && pieces.length<180)
  for(const {bounds} of pieces){
    assert.ok(bounds.min.x> -50 && bounds.max.x< -31.5)
    assert.ok(bounds.max.z<0 && bounds.min.z> -2.2)
    assert.ok(bounds.min.y>0 && bounds.max.y<6.5)
    assert.ok(!bounds.intersectsBox(opening) && !bounds.intersectsBox(walk))
  }
})

test('the crew sign remains readable below the clock card from both eye heights',()=>{
  let sign,installed=false
  const dial=pieces.find(p=>p.kind==='rod'&&p.y>5&&p.bounds.max.x-p.bounds.min.x>2)
  buildSite({
    label:(text,x,y,z,ry,w,h)=>{if(text==='CREW ONLY')sign={x,y,z,w,h}},
    put:(kind,x,y,z)=>{if(kind===dial.kind&&x===dial.x&&y===dial.y&&z===dial.z)installed=true}
  })
  assert.ok(installed)
  assert.equal(dial.x,sign.x)
  for(const height of [.95,1.65]){
    const eye=new Vector3(-33.8,height,-5)
    for(const dx of [-.5,.5])for(const dy of [-.5,.5]){
      const corner=new Vector3(sign.x+sign.w*dx,sign.y+sign.h*dy,sign.z)
      const aim=new Ray(eye,corner.clone().sub(eye).normalize())
      assert.ok(!pieces.some(p=>aim.intersectsBox(p.bounds)))
    }
  }
})
