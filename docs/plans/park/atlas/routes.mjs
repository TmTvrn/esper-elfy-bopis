import assert from 'node:assert/strict'
import {buildFloor} from '../../../../art-source/shelf-atlas/display-lab/floor/plan.js'
import {sketch} from '../sketch.mjs'
const {world,job}=buildFloor()
export const solids=sketch(world.solids)
const planner=job.routePlanner({solids})
// Coordinates are metres. The numbering also sets the order of the stop list.
export const walks={
 S:[[0,1.6],[0,4.2],[0,15.7],[-15.5,15.7],[-26.625,23.67],[-26.625,31.5],[-24.89,34],[-19.95,33.9],[-8,33],[0,29],[12,33.5],[25.5,22.5],[23.4,16],[18,7],[15.25,5.55],[0,1.6]],
 L:[[6.35,5],[0,4.6],[-17.90,6.575],[-17,15.5],[-20.7,21.9],[-23,21.9],[-24,32],[-17,32],[0,31.5],[15,32],[24,29.5],[16,16.5],[15,6],[6.35,5]],
 A:[[6.35,5],[-17.9,6.575],[-18.2,15.5],[-18.2,21.2],[-17,30],[-7,32],[0,32],[14,36.12],[17.9,33.63],[16,25],[16,15],[22.03,7.89],[24.45,5.8],[6.35,5]]
}
export function route(y,steps){
 let [x,z]=steps[0], prev={x,y,z},m=0, points=[[x,z]]
 for(const [x,z] of steps.slice(1)){
  const path=planner(prev,{x,y,z})
  for(const next of path){
   m+=Math.hypot(next.x-prev.x,next.z-prev.z)
   points.push([+next.x.toFixed(3),+next.z.toFixed(3)])
   prev=next
  }
  assert.ok(Math.hypot(prev.x-x,prev.z-z)<.001, 'Unreachable stop '+[x,y,z])
 }
 return {m:+m.toFixed(2),points}
}
export const loops=Object.entries(walks).map(([k,path],i)=>route(i*5.4,path))
