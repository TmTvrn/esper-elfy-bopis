// Run from any directory with the checkout's game dependencies installed.
// Sketch only. Check the proposed solid rectangles with the existing Explore
// pedestrian planner. The cart spur below is a separate geometric check.
import {buildFloor} from '../../../art-source/shelf-atlas/display-lab/floor/plan.js'
import {liftStop} from '../../../art-source/shelf-atlas/display-lab/floor/lift-shaft.js'
import {checkoutStop, lanes, till} from '../../../art-source/shelf-atlas/display-lab/floor/checkout.js'
import assert from 'node:assert/strict'

const {world, job} = buildFloor()
const rects = [
  ['P0 west', -2.15, -1.7, .12, 2.3],
  ['P0 east', 1.7, 2.15, .12, 2.3],
  ['P3 west', -19.4, -18.85, 21.15, 22.45],
  ['P3 east', -16.05, -15.5, 21.15, 22.45],
  ['West of Tumble Yard', -22.10, -21.74, 3.25, 9.75],
  ['West of Try Me', -22.70, -22.34, 11.35, 17.85],
  ['East atrium', 10.80, 11.10, 12.95, 19.05],
  ['Vinyl arches', -23.40, -16.80, 24.67, 25.09],
  ['Goo north', -22.50, -15.50, 29.15, 29.65],
  ['Goo wells', -21.60, -18.90, 22.50, 24.65],
]
const additions = rects.map(([area,minX,maxX,minZ,maxZ]) =>
  ({area,minX,maxX,minZ,maxZ,minY:0,maxY:3.7}))
const start = [0,1.6]
const checkout = [checkoutStop.x,checkoutStop.z]
const walks = {
  promenade: [[0,4.2],[0,15.7],[-15.5,15.7],[-17.5,21.8],[-20.2,20.5],
    [-17.5,18.2],[-11.3,15.7],checkout,[lanes[0].x,till.z],[-10,4.5],start],
  direct: [checkout],
  lift: [[liftStop.x,liftStop.z]],
}
for (const [test,solids] of [['base',world.solids],['draft',[...world.solids,...additions]]]) {
  const plan = job.routePlanner({solids})
  for (const [name,stops] of Object.entries(walks)) {
    let prev = {x:start[0],y:0,z:start[1]}, length = 0
    const points=[start]
    for (const [x,z] of stops) {
      const path = plan(prev,{x,y:0,z})
      assert.ok(path.length, test+' '+name+' disconnected at '+[x,z])
      for (const next of path) {
        length += Math.hypot(next.x-prev.x,next.z-prev.z)
        points.push([+next.x.toFixed(3),+next.z.toFixed(3)])
        prev = next
      }
      assert.ok(Math.hypot(prev.x-x,prev.z-z)<.001, 'Unreachable stop '+[x,z])
    }
    console.log(test, name, length.toFixed(2)+' m', JSON.stringify(points))
  }
}

// Conservative rotating envelope for a buffered 900 × 1520 mm cart.
// Sample a single optional visit. Through traffic can stay at z 15.70.
const spur = [[-15.5,15.7],[-17.45,18.2],[-17.45,21.8],[-17.45,19.74],
  [-20.45,19.74],[-18.1,19.74],[-17.45,18.2],[-11.3,15.7]]
const family = {area:'Stopped group',minX:-21.4,maxX:-19.6,minZ:20.85,maxZ:21.95}
const cartRadius = Math.hypot(.45,.76)
const obstacles = [...world.solids.filter(s=>s.minY<1.2 && s.maxY>0),...additions,family]
let margin = Infinity, nearest
for (let i=1;i<spur.length;i++) {
  const [x0,z0] = spur[i-1], [x1,z1] = spur[i]
  for (let j=0;j<=1000;j++) {
    const x=x0+(x1-x0)*j/1000, z=z0+(z1-z0)*j/1000
    for (const s of obstacles) {
      const d = Math.hypot(Math.max(s.minX-x,0,x-s.maxX),Math.max(s.minZ-z,0,z-s.maxZ))-cartRadius
      if (d<margin) {margin=d; nearest=s.area}
    }
  }
}
assert.ok(Number.isFinite(margin) && margin>.20, 'Cart clearance at '+nearest+' '+margin)
console.log('P3 single cart, minimum sampled margin', margin.toFixed(3)+' m at',nearest)
