// Level 1, the Loop, and the Grin hall: everything modelled new for the present plan. Coordinates here are the plan's own (layout.json), so nothing in
// this file is carried by relocate.mjs. Draw with the kit in park/kit.mjs or with group()/box() from ../model.mjs.
import {builder,lit,solid as mat,glass,mix,PI,tau,sin,cos} from './kit.mjs'
import {LANDS} from './lands.mjs'
import * as T from 'three'
import {ctx} from '../model.mjs'
export const TOP=6.08
// One hero model, drawn at park coordinates in a level's group.
export function hero(name,group,build,ground=false){
 const b=builder();build(b);const out=b.done(ground),g=ctx.group(group)
 for(const [k,m] of [['solid',mat],['glow',lit],['glass',glass]])if(out[k]){const o=new T.Mesh(out[k],m);o.name=name+' · '+k;o.userData.plan=true;g.add(o)}
 return out.tris
}
// Frieze that closes the gap between an open shopfront and the street ceiling. Its face is on the right walking a to b.
export function frieze(b,land,a,c,y0,y1){
 const L=LANDS[land],len=Math.hypot(c[0]-a[0],c[1]-a[1]),ang=Math.atan2(c[1]-a[1],c[0]-a[0]),h=y1-y0,n=Math.max(2,Math.round(len/1.1))
 b.at((a[0]+c[0])/2,y0,(a[1]+c[1])/2,ang,()=>{
  b.box(len,h,.16,0,h/2,.02,{c:[L.wall[1],L.wall[0]]})
  b.box(len+.08,.13,.3,0,.065,-.05,{c:L.metal[0],bevel:.03});b.box(len+.04,.07,.2,0,.19,-.03,{c:L.wall[2]})
  b.box(len+.08,.1,.26,0,h-.05,-.04,{c:L.metal[1],bevel:.02})
  for(let i=0;i<n;i++){const x=-len/2+len*(i+.5)/n,r=Math.min(.2,h*.24)
   b.cyl(r,.06,x,h*.55,-.09,{c:i%2?L.metal[0]:L.seat[0],n:8,rx:PI/2});b.ball(r*.5,x,h*.55,-.14,{c:i%2?L.pop:L.glow,glow:!(i%2),detail:0,s:[1,1,.5]})
   b.ball(.045,x+len/n/2,-.04,-.12,{c:L.glow,glow:true,detail:0})}
 })
}
// Plain inner side for the kit walls, which only have a street face. The room is on the left walking a to b.
export function lining(b,a,c,h,cols=['#3a2a52','#5e4379','#d9ad5b'],y=TOP){
 const len=Math.hypot(c[0]-a[0],c[1]-a[1]),ang=Math.atan2(c[1]-a[1],c[0]-a[0]),n=Math.max(1,Math.round(len/1.5))
 b.at((a[0]+c[0])/2,y,(a[1]+c[1])/2,ang,()=>{
  b.box(len,h,.08,0,h/2,.05,{c:[mix(cols[0],'#000000',.25),cols[0]]})
  b.box(len,.9,.05,0,.5,.12,{c:cols[1]});b.box(len,.05,.09,0,.97,.13,{c:cols[2]});b.box(len,.16,.09,0,.08,.13,{c:mix(cols[0],'#000000',.4)})
  for(let i=0;i<n;i++)b.box(len/n-.3,h-1.7,.03,-len/2+len*(i+.5)/n,1.15+(h-1.7)/2,.1,{c:mix(cols[0],cols[1],.4)})
 })
}
export function landLoop(){
 hero('Loop · wall linings','props1',b=>{
  const Q=['#2a1d3d','#5a1a31','#d9ad5b'],M=['#2c4560','#5d7f9a','#ff9a52'],h=3.4
  for(const [p,q] of [[[-7,60.2],[-7,69.4]],[[-7,72.6],[-7,80]],[[-7,80],[-19,80]]])lining(b,p,q,h,['#2b3759','#4a3c78','#d9ad5b'])
  for(const [p,q] of [[[-2.4,76.1],[-2.4,71.5]],[[-2.4,67.5],[-2.4,63]],[[-2.4,63],[7,63]],[[7,63],[7,71.2]],[[7,74.2],[7,76.1]]])lining(b,p,q,h,Q)
  lining(b,[5,60],[5,56],h,Q)
  for(const [p,q] of [[[7,76.2],[2.2,76.2]],[[.6,76.2],[-2.4,76.2]]])lining(b,q,p,h,Q)
  for(const [p,q] of [[[-2.4,78.25],[-2.4,76.1]],[[4.75,78.25],[-2.4,78.25]]])lining(b,p,q,h,M)
  for(const [p,q] of [[[26,51.95],[26,51.05]],[[26,47.95],[26,46.7]],[[26,44.6],[26,43.05]],[[35.4,51.95],[26,51.95]],[[35.4,43.05],[35.4,51.95]]])lining(b,p,q,5.5,M)
  lining(b,[-40,20.6],[-37.1,20.6],5.5,M);lining(b,[-37.1,38.6],[-40,38.6],5.5,M)
 })
 // The Attic floor ends at z 55.5 and the lower north roof starts at 56: one beam closes the slot, a frieze faces it on the street.
 hero('Loop · step in the ceiling','props1',b=>{
  b.box(80,2.4,1,0,10.98,56.05,{c:'#241d38'})
  frieze(b,'clock',[-40,55.5],[-7,55.5],9.42,11.62);frieze(b,'collect',[-7,55.5],[16.3,55.5],9.42,11.62)
 })
 hero('Loop · shopfront friezes','props1',b=>{
  const Z=11.62
  frieze(b,'clock',[-35.5,39],[-26,39],10.72,Z)
  frieze(b,'market',[20.5,7.55],[-13.5,7.55],10,Z);frieze(b,'market',[-13.55,7.5],[-13.55,12.1],10.8,Z)
  frieze(b,'market',[20.55,0],[20.55,7.5],10,Z)
  frieze(b,'collect',[5,48],[16,48],10.8,Z)
  frieze(b,'clock',[-24.75,25],[-24.75,35],9.8,Z);frieze(b,'clock',[-24.8,35.05],[-28.1,35.05],9.8,Z);frieze(b,'clock',[-30.8,24.95],[-24.8,24.95],9.8,Z)
  frieze(b,'midway',[35.5,11.55],[26.5,11.55],10,Z);frieze(b,'clock',[-16.3,52.05],[-18.7,52.05],10,Z)
 })
}
