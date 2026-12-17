import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Euler,Matrix4,Ray,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {makeShotCamera,resizeCamera} from '../../../../game/src/render/cameras.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {arrival,arrivalStops} from '../floor/arrival.js'
import {cartEye} from '../floor/shot-framing.js'
import {starfallTrain} from '../floor/starfall-train.js'

const parts=[]
function put(kind,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
  const bounds=new Box3(new Vector3(-w/2,-h/2,-d/2),new Vector3(w/2,h/2,d/2))
  bounds.applyMatrix4(new Matrix4().makeRotationFromEuler(new Euler(rx,ry,rz,'YXZ')))
  bounds.translate(new Vector3(x,y,z))
  parts.push({kind,x,y,z,bounds})
}
starfallTrain({put,box:(...p)=>put('box',...p),ball:(x,y,z,d,c)=>put('bulb',x,y,z,d,d,d,c)})

test('the engine and its four coaches have both treads of every axle on the actual viaduct',()=>{
  let deck
  const noop=()=>{},mounted=[]
  arrival({label:noop,solid:noop,ball:noop,
    box(x,y,z,w,h,d){
      if(x===32.8&&z===-17&&d===34&&(!deck||y>deck.y))deck={x,y,z,w,h,d}
    },
    put(kind,x,y,z,w,h,d){
      if(kind==='rod'&&x>31.7&&x<33.9&&Math.abs(y-w*.5-8.7)<.001)mounted.push(z)
    }})
  const top=deck.y+deck.h/2,contacts=[]
  for(const {kind,z,bounds} of parts){
    assert.ok(bounds.min.y>=top-1e-6 && bounds.max.y<18)
    assert.ok(bounds.min.x>31 && bounds.max.x<34.1)
    assert.ok(bounds.min.z>deck.z-deck.d/2 && bounds.max.z<deck.z+deck.d/2)
    if(Math.abs(bounds.min.y-top)>.001)continue
    assert.equal(kind,'rod')
    assert.ok(bounds.min.x>=deck.x-deck.w/2 && bounds.max.x<=deck.x+deck.w/2)
    contacts.push(z)
  }
  assert.equal(contacts.length,2*(3+4*2))
  assert.equal(new Set(contacts).size,11)
  assert.deepEqual(mounted,contacts)
})

test('Starfall Pass frames the entire whistle and every car, keeping the central waterfall visible',()=>{
  const {x,z,yaw,pitch}=arrivalStops.find(s=>s.name==='Starfall Pass')
  for(const h of [cartEye,PLAYER.eyeHeight]){
    const from=new Vector3(x,h,z)
    const to=[x-Math.sin(yaw),h+Math.tan(pitch),z-Math.cos(yaw)]
    const camera=makeShotCamera({shot:{from:from.toArray(),to}},'shot')
    resizeCamera(camera,16/10)
    camera.updateMatrixWorld(true)
    for(const {bounds:b} of parts){
      for(const y of [3,6,16,20,25.3]){
        const aim=new Ray(from,new Vector3(35,y,-17).sub(from).normalize())
        assert.ok(!aim.intersectsBox(b))
      }
      for(const a of [b.min.x,b.max.x])for(const c of [b.min.y,b.max.y])for(const d of [b.min.z,b.max.z]){
        const q=new Vector3(a,c,d).project(camera)
        assert.ok(Math.abs(q.x)<1 && Math.abs(q.y)<1)
      }
    }
  }
})
