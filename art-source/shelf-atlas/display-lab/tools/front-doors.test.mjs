import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Ray,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {CollisionWorld} from '../../../../game/src/game/collision-world.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {makeShotCamera,resizeCamera} from '../../../../game/src/render/cameras.js'
import {buildFloor} from '../floor/plan.js'
import {cartEye} from '../floor/shot-framing.js'
import {lanes} from '../floor/checkout.js'
import {shaft} from '../floor/lift-shaft.js'

const {world,decorate}=buildFloor()
const queues=lanes.map(({x,number})=>({
  area:'Occupied lane '+number,minX:x-.6,maxX:x+.6,minZ:8.15,maxZ:10.65,minY:0,maxY:PLAYER.height
}))
const ground=[...world.solids,...queues].filter(s=>s.maxY>.05&&s.minY<PLAYER.height)
const collision=new CollisionWorld(ground.map(s=>({...s})))
const signs=[],returns=[],marks=[],chevrons=[],discs=[]
decorate({box(){},ball(){},
  label(text,x,y,z,ry,w,h){
    if(text==='CHECKOUT'||text==='LANTERN LIFT')(ry===0?returns:signs).push({text,x,y,z,ry,w,h})
  },
  put(type,x,y,z,w,h,d,color){
    if(type==='box'&&y===.014&&w===.346)chevrons.push(color)
    if(type==='rod'&&y===.008&&w===.613)discs.push(color)
    // Collect the brass floor discs by their flush bottom faces.
    if(type==='rod'&&y===h/2&&w>.5&&Math.abs(x)<7&&z>3&&z<10)marks.push([x,z])
  }
})
function arrows(side){
  const path=marks.filter(([x])=>Math.sign(x)===side).sort((a,b)=>Math.abs(a[0])-Math.abs(b[0]))
  assert.equal(path.length,3)
  return path
}

// Follow the actual markers, including the diagonal past the shelf tip.
// A 1 cm buffer covers the space between samples 2 cm apart. Reserve a
// full turning circle for a loaded 70 × 120 cm cart even at the corners.
function travel(path,radius=Math.hypot(.35,.60)){
  const body={x:path[0][0],y:0,z:path[0][1]}
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[X,Z]=path[i]
    const steps=Math.ceil(Math.hypot(x-X,z-Z)/.02)
    for(let j=0;j<=steps;j++){
      const u=x+(X-x)*j/steps,v=z+(Z-z)*j/steps
      collision.slide(body,u-body.x,v-body.z,PLAYER.halfWidth,PLAYER.height)
      assert.ok(Math.hypot(body.x-u,body.z-v)<1e-6,'Walker stuck at '+[body.x,body.z])
      for(const s of ground){
        const dx=Math.max(0,s.minX-u,u-s.maxX),dz=Math.max(0,s.minZ-v,v-s.maxZ)
        if(dx*dx+dz*dz<(radius+.01)**2)assert.fail(s.area+' blocks '+[u,v])
      }
    }
  }
}

test('a loaded cart can cut through beside Bolt Crew and circle Ollo with both queues full',()=>{
  // The west leg meets the existing checkout bypass at (-6.3, 8.3).
  travel([[0,-2],[0,1.6],...arrows(-1),[-6.3,8.3],[-6.3,11.59],[0,11.59],[0,-2]])
})

test('the opposite turn goes around the crane to the open side of Lantern Lift',()=>{
  travel([[0,-2],[0,1.6],...arrows(1),[shaft.x,shaft.z]])
})

test('both door streams and the front walk keep 85 cm radial clearance',()=>{
  travel([[-11,2.62],[-1.13,2.62],[-1.13,-2]],.85)
  for(const x of [-1.13,1.13])travel([[x,-2],[x,12]],.85)
})

test('checkout and lift tickets face arriving visitors at both eye heights',()=>{
  assert.deepEqual(signs.sort((a,b)=>a.x-b.x).map(s=>s.text),['CHECKOUT','LANTERN LIFT'])
  const front=world.solids.filter(s=>s.minZ<6&&s.maxZ>0&&s.minX<4&&s.maxX> -4)
  // Explore lands just inside the door. The timed shift starts further in.
  for(const [z,pitch] of [[.59,.116],[world.spawn.spawn[2],.15]])for(const y of [cartEye,PLAYER.eyeHeight]){
    const from=new Vector3(0,y,z)
    const camera=makeShotCamera({entry:{from:from.toArray(),to:[0,y+Math.tan(pitch),z+1]}},'entry')
    resizeCamera(camera,16/10)
    camera.updateMatrixWorld(true)
    for(const sign of signs){
      assert.equal(sign.ry,Math.PI)
      for(const u of [-1,1])for(const v of [-1,1]){
        const corner=new Vector3(sign.x+u*sign.w/2,sign.y+v*sign.h/2,sign.z)
        const frame=corner.clone().project(camera)
        assert.ok(Math.abs(frame.x)<1&&Math.abs(frame.y)<1&&Math.abs(frame.z)<1,sign.text+' clipped')
        const ray=new Ray(from,corner.clone().sub(from).normalize())
        for(const s of front){
          const bounds=new Box3(new Vector3(s.minX,s.minY,s.minZ),new Vector3(s.maxX,s.maxY,s.maxZ))
          const hit=ray.intersectBox(bounds,new Vector3())
          if(hit&&hit.distanceTo(from)<corner.distanceTo(from))assert.fail(s.area+' hides '+sign.text)
        }
      }
    }
  }
})

test('guests returning from the wheel see the two tickets and six high-contrast arrows',()=>{
  assert.equal(returns.length,2)
  for(const face of returns){
    const front=signs.find(s=>s.text===face.text)
    assert.equal(face.x,front.x)
    assert.ok(face.z>front.z&&face.w>1.5)
    assert.equal(Math.sign(face.x),face.text==='CHECKOUT'?-1:1)
    for(const y of [cartEye,PLAYER.eyeHeight]){
      const eye=new Vector3(0,y,14.69)
      for(const dx of [-1,1])for(const dy of [-1,1]){
        const end=new Vector3(face.x+dx*face.w/2,face.y+dy*face.h/2,face.z)
        const ray=new Ray(eye,end.clone().sub(eye).normalize())
        for(const s of world.solids){
          const hit=ray.intersectBox(new Box3(new Vector3(s.minX,s.minY,s.minZ),new Vector3(s.maxX,s.maxY,s.maxZ)),new Vector3())
          if(hit&&hit.distanceTo(eye)<eye.distanceTo(end))assert.fail(s.area+' hides '+face.text)
        }
      }
    }
  }
  assert.deepEqual(discs,Array(6).fill('#fff4cc'))
  assert.deepEqual(chevrons,Array(12).fill('#643699'))
})
