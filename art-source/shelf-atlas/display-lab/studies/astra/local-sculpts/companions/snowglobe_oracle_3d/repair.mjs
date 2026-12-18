import { empty, count, unit, dot, append, splice, kit, facet, fleck } from "../tools/geometry.mjs";

export function repair(t,shelf=false){
 const {GC,GR,CP,SP,WHITE,SNOW,flakes,cam}=t.oracle;
 const ctr=[0,GC,0];
 // The original shader always draws only the far wall for the current
 // view. An inward-facing liner does this for any turntable direction.
 // Continue the source's navy gradient onto its unpainted hemisphere
 // by reflecting those samples in the source camera's image plane.
 const wall=kit(t,0,shelf ? 3.1 : 1.1,{allAngles:true,paint:q=>{
  const v=q.slice(0,3),d=Math.max(0,dot(v,cam));
  return t.kit[0].paint(v.map((x,k)=>x-2*d*cam[k]));
 }});
 const liner=append(empty(),wall,0,count(wall),true);
 const gl=t.kit[11];
 const glass=kit(t,11,shelf ? 2.3 : .93,{allAngles:true,paint:q=>{
  // The sprite's rear hemisphere is never visible in its ghost pass.
  // Continue the clear tint around the back, with a single frosted rim.
  if(dot(unit(q.slice(0,3)),cam)<-.32)return [9,0,0,0];
  return gl.paint(q);
 }});
 // Keep the full frost at the tangent, fading to the clear body. A
 // uniformly opaque band otherwise reads as a bar when turned sideways.
 for(let i=0;i<glass.alpha.length;i++)if(glass.alpha[i]===.8){
  const y=glass.position[3*i+1]-GC,z=glass.position[3*i+2];
  const distance=Math.abs(SP*y+CP*z)/GR;
  glass.alpha[i]=.12+.68*Math.max(0,1-distance/.32)**2;
 }
 // Place snow at the exact pre-projection coordinates of the idle frame.
 // Discard free flecks whose projected image fell inside the sprite but
 // whose 3D centers would penetrate the crystal.
 for(const {v,rgb,face,alpha} of flakes){
  const r=face?.57:.51;
  if(Math.hypot(...v)+r>GR-.3)continue;
  const tint=rgb.map(x=>Math.round(x*alpha));
  fleck(t,liner,t.kit[0].T.point(v),r,tint);
 }
 // The room reflection is a final 2D pass in the original. Unproject it
 // onto the near side of the dome in the frame's camera coordinates.
 function lens(x,y){
  const z=Math.sqrt((GR+.014)**2-x*x-y*y);
  return [x,GC+CP*y+SP*z,CP*z-SP*y];
 }
 function strip(r,lo,hi,step,width,rgb,alpha) {
  const q=(a,d)=>lens(Math.cos(a)*(r+d),Math.sin(a)*(r+d));
  for(let a=lo;a<hi;a+=step){
   const b=Math.min(hi,a+step),A=q(a,-width),B=q(a,width),C=q(b,width),D=q(b,-width);
   facet(t,glass,ctr,A,B,C,rgb,alpha);facet(t,glass,ctr,A,C,D,rgb,alpha);
  }
 }
 strip(GR-3.2,1.8,2.75,.05,.46,WHITE,.85*.95);
 strip(GR-4.4,2,2.45,.05,.35,SNOW[2],.6*.95);
 strip(GR-2.4,-.95,-.45,.06,.4,SNOW[1],.55*.95);
 const x=-GR*.36,y=GR*.6;
 const poly=[[x-1,y],[x,y+1],[x+1.4,y],[x,y-1.4]].map(([u,v])=>lens(u,v));
 for(let i=0;i<4;i++)facet(t,glass,ctr,lens(x,y),poly[i],poly[(i+1)%4],WHITE,.95*.95);
 return splice(t,[[t.ranges[0],liner],[t.ranges[11],glass]]);
}
