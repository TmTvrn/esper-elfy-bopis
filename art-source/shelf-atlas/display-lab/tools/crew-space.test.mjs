import assert from 'node:assert/strict'
import test from 'node:test'
import { PLAYER, PlayerState } from '../../../../game/src/game/player-state.js'
import { floorPlanner } from '../floor/levels.js'
import { buildFloor } from '../floor/plan.js'
import { distance, guide } from '../floor/pickup-walk.js'
import { staff, staffStops } from '../floor/staff.js'

const {world}=buildFloor()
const obstacles=world.solids.filter(s=>s.minY<PLAYER.height && s.maxY>.05)
const fixtures=name=>obstacles.filter(s=>s.area===name)
const stop=name=>staffStops.find(s=>s.name===name)
const point=(x,z)=>({x,y:0,z,yaw:0,pitch:0})
const route=floorPlanner(world)
function walk(start,...targets){
  const player=new PlayerState({spawn:[start.x,0,start.z],facing_degrees:0})
  const walker=guide(world)
  for(const target of targets){
    const path=route(player,target)
    assert.ok(path.length,'Missing route to '+JSON.stringify(target))
    walker.start(player,path,target)
    for(let n=0;walker.active;n++){
      assert.ok(n<1200,'Crew route stalled')
      assert.equal(walker.step(player,1/60),undefined)
    }
    assert.ok(distance(player,target)<.005)
    assert.equal(player.y,0)
  }
}

// Exact closest distance from a horizontal or vertical centerline to each
// solid. The swept disk covers all headings at the ends and corners too.
function sweep(radius,...points){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i]
    assert.ok(x===X || z===Z)
    for(const s of obstacles){
      const dx=Math.max(0,s.minX-Math.max(x,X),Math.min(x,X)-s.maxX)
      const dz=Math.max(0,s.minZ-Math.max(z,Z),Math.min(z,Z)-s.maxZ)
      if(Math.hypot(dx,dz)<radius)assert.fail(s.area+' obstructs '+[x,z]+' to '+[X,Z])
    }
  }
}

const front=point(-26.1,4.7), rear=point(-28,40.7)
for(const name of ['Sun washroom','Moon washroom']){
  test(name+' has a clear entrance, a turn and access to both fittings from the crew door',()=>{
    const room=stop(name),{x}=room
    const posts=fixtures('Washroom post').filter(s=>Math.abs((s.minX+s.maxX)/2-x)<2)
    assert.equal(posts.length,2)
    posts.sort((a,b)=>a.minX-b.minX)
    assert.ok(posts[1].minX-posts[0].maxX>=1.86)
    sweep(.9,[x,5.2],[x,2.65])
    sweep(1.1,[x,2.65],[x,2.65])
    const fittings=['Sink','Washroom stall'].map(area=>{
      const hits=fixtures(area).filter(s=>Math.abs((s.minX+s.maxX)/2-x)<2)
      assert.equal(hits.length,1)
      const s=hits[0]
      return point((s.minX+s.maxX)/2,s.maxZ+.55)
    })
    walk(front,room,...fittings,room,stop('Break room'),stop('Crew lockers'),front)
  })
}

test('locker hall and both store openings remain clear of furniture',()=>{
  sweep(1,[-48,5.2],[-32,5.2])
  sweep(1.3,[-34.2,4.7],[-28,4.7])
  sweep(1.3,[-34.2,40.7],[-28,40.7])
})

test('framed break, dispatch and stock entrances still fit the crew circuit',()=>{
  assert.equal(fixtures('Crew gate post').length,8)
  const lintels=world.solids.filter(s=>s.area==='Crew lintel')
  assert.equal(lintels.length,7)
  assert.ok(lintels.every(s=>s.minY>=2.8))
  sweep(.91,[-44.55,5.2],[-44.55,7.65])
  sweep(.91,[-41.15,10.15],[-38.9,10.15])
  sweep(.91,[-41.35,19.8],[-38.9,19.8])
  sweep(1.49,[-34.2,23.35],[-34.2,26])
  walk(front,stop('Break room'),point(-39,10.15),stop('Dispatch office'),point(-34.2,23.8),
    stop('Receiving'),stop('Pallet stock'),stop('Shipping dock'),rear)
})

test('the lowered tail lift connects to receiving and the dock stays open to crew',()=>{
  assert.equal(fixtures('Lift guide').length,2)
  const guards=fixtures('Dock guard').sort((a,b)=>a.minX-b.minX)
  assert.equal(guards.length,4)
  assert.ok(guards[2].minX-guards[1].maxX>=8.4)
  const [truck]=fixtures('Parcel Express')
  assert.ok(truck.minZ-Math.max(...guards.map(s=>s.maxZ))>=3)
  // Retain a 2.9 m corridor for a turning trolley. receiving.test.mjs
  // also checks the motion of the load, jack and operator at each turn.
  sweep(1.45,[-32,52],[-32,48.2],[-39.25,48.2],[-39.25,40.7],[-34.2,40.7],[-34.2,31.5])
  walk(rear,stop('Shipping dock'),stop('Parcel Express'),point(-32.8,52),stop('Receiving'),rear)
})

test('the three-metre crew entrance joins the staff walk to the locker hall',()=>{
  const posts=fixtures('Crew entry post').sort((a,b)=>a.minX-b.minX)
  assert.equal(posts.length,2)
  assert.ok(Math.abs(posts[1].minX-posts[0].maxX-3)<1e-6)
  sweep(1.49,[-34.2,-1.8],[-34.2,3])
  sweep(1,[-33.8,-3],[-33.8,4.7])
  const outside=point(-33.8,-2.8)
  walk(outside,stop('Crew lockers'),stop('Sun washroom'),stop('Moon washroom'),outside)
})

test('the west road has a continuous surface and closed sides and end',()=>{
  const walls=fixtures('Freight tunnel wall').sort((a,b)=>a.minZ-b.minZ)
  const [end]=fixtures('Freight shutter')
  assert.equal(walls.length,2)
  assert.equal(end.maxX,-65)
  assert.equal(walls[0].maxZ,49)
  assert.equal(walls[1].minZ,55)
  for(const wall of walls){
    assert.ok(wall.minX<=end.maxX && wall.maxX>=-50 && wall.maxY>=PLAYER.height)
    assert.ok(end.minZ<=wall.minZ && end.maxZ>=wall.maxZ)
    assert.ok(fixtures('Apron wall').some(a=>a.minX<=wall.maxX && a.maxX>=wall.maxX &&
      a.minZ<=wall.minZ && a.maxZ>=wall.maxZ))
  }
  walk(stop('Parcel Express'),point(-64,52),stop('Shipping dock'))
})

test('the complete truck fits the west tunnel in either direction with the tail lift stowed',async()=>{
  const {Box3,Vector3,Object3D}=await import('../../../../game/node_modules/three/build/three.module.js')
  const [truck]=fixtures('Parcel Express')
  const unit=new Box3(new Vector3(-.5,-.5,-.5),new Vector3(.5,.5,.5))
  const mesh=new Object3D(), body=new Box3(), scenery=[]
  let onTruck=false
  // Match the YXZ transform in hall.js. Exclude floor paint, shadow and
  // the lowered lift leaf. The two upright guides travel with the truck.
  function part(x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
    mesh.position.set(x,y,z)
    mesh.scale.set(w,h,d)
    mesh.rotation.set(rx,ry,rz,'YXZ')
    mesh.updateMatrix()
    const bounds=unit.clone().applyMatrix4(mesh.matrix)
    if(bounds.max.y<=.05)return
    if(onTruck)body.union(bounds)
    else scenery.push(bounds)
  }
  const road=[]
  staff({
    solid:area=>{if(area==='Parcel Express')onTruck=true},
    label:()=>{},
    box:(x,y,z,w,h,d,...rest)=>{
      if(y+h/2===0 && z===52)road.push([x-w/2,x+w/2,d])
      part(x,y,z,w,h,d,...rest)
    },
    put:(type,...args)=>part(...args),
    ball:(x,y,z,d,color)=>part(x,y,z,d,d,d,color)
  })
  assert.ok(road.some(([a,b,d])=>a<=-65 && b>=-50 && d>=6))
  assert.ok(road.some(([a,b,d])=>a<=-50 && b>=-34 && d>=6))
  assert.ok(body.max.x-body.min.x>12 && body.max.y>4.6)
  const swept=new Box3(new Vector3(truck.minX,0,truck.minZ),new Vector3(truck.maxX,truck.maxY,truck.maxZ))
  assert.ok(swept.containsBox(body),'Truck mesh projects outside its collision bounds')
  // No rotation. The union of translated boxes is exactly this prism.
  // Leave 50 cm before the closed shutter with the whole truck in the road.
  assert.ok(-64.5+truck.maxX-truck.minX<-50)
  swept.min.x=-64.5
  for(const s of world.solids){
    if(s===truck || s.area==='Lift guide' || s.maxY<=.05)continue
    const obstacle=new Box3(new Vector3(s.minX,s.minY,s.minZ),new Vector3(s.maxX,s.maxY,s.maxZ))
    assert.ok(!swept.intersectsBox(obstacle),s.area+' blocks the truck')
  }
  for(const b of scenery)assert.ok(!swept.intersectsBox(b),'Freight route intersects '+JSON.stringify(b))
})
