import assert from "node:assert/strict";
import { empty, unit, dot, append, splice, kit, fleck } from "../tools/geometry.mjs";

export function repair(t,shelf=false){
 // The original sprite enforces DEPTH_CORE < JUNK < SKIN < EYES using
 // screen-space bias. In real 3D the opaque core and translucent skin
 // coincide. Show the core from inside only so the far wall keeps its
 // original tone, the near side shows the toy and no front facets fight.
 const back=append(empty(),t.original,...t.ranges[0],true);
 let skin;
 globalThis._compareSkinShift=true;
 try{
  const outer=t.kit[1];
  skin=kit(t,1,shelf ? .91 : .36,{paint:(q,f)=>f.flat?[1,-1]:outer.paint(q)});
 }finally{delete globalThis._compareSkinShift}
 for(const [k,{at,rgb}] of t.soak.bubbles.entries())
  fleck(t,back,at,k%3===0?.86:.64,rgb);
 const changes=[[t.ranges[0],back],[t.ranges[1],skin]];
 // Source button eyes inside the bath toy and the large bubble pupils.
 for(const i of [24,25])changes.push([t.ranges[i],kit(t,i,shelf ? .31 : .16,{allAngles:true})]);
 for(const i of [26,27]){
  const eye=t.kit[i],v=t.soak.glints[i-26];
  assert(v);
  const paint=q=>dot(unit(q.slice(0,3)),v)>.988?[4,0,0,3]:eye.paint(q);
  changes.push([t.ranges[i],kit(t,i,shelf ? .34 : .145,{allAngles:true,paint})]);
 }
 return splice(t,changes);
}
