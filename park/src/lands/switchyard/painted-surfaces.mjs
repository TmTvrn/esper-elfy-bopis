// Five paintings fitted to real things in the north: the canyon awning, the planked stage, the ring field under the loop, the
// sand of the dig tray and the slate at the back of Understone. Each function is called where the thing itself is built and
// takes its measures from there. Hems, rails and frames are kit work in the metal of the land.
import {skin} from '../../style/painted-surfaces.mjs'
import {hero} from '../../core/lean-builder-flat.mjs'
import {LANDS} from '../../style/lands.mjs'
import {PI,sin,cos} from '../../core/prop-kit.mjs'
const {abs}=Math,lerp=(a,b,t)=>a+(b-a)*t
const YARD=LANDS.yard.metal,CREAM=['#c9a47a','#fff0cf']

/** Crawler Canyon: a woven awning over the arched bay between Turbo Puff and Radbug. x0..x1 between the pilasters, z of their face, y of the rail. */
export function canyonAwning(x0,x1,z,y){
 const w=x1-x0,OUT=.86,DROP=.44,HEM=.2,BAYS=3,SC=8,SIZE=w/2                     // two paintings across: eight zigzags, one to a scallop
 const bay=u=>abs(sin(PI*u*BAYS))                                               // 0 on a rib, 1 in the middle of a bay
 // the cloth is drawn tight at the wall and hangs between the ribs further out
 const top=(u,t)=>[x0+u*w,y-DROP*t-.085*bay(u)*sin(PI*Math.min(1,t*.72)),z-OUT*t-.02*bay(u)*t]
 const hem=u=>HEM+.1*abs(sin(PI*u*SC))**.7
 const fall=(u,s)=>{const p=top(u,1);return[p[0],p[1]-hem(u)*s,p[2]-.012-.022*sin(PI*s)*sin(PI*u*SC)**2]}
 const L=Math.hypot(OUT,DROP)/SIZE,H=.28/SIZE
 skin('02-03',{name:'Crawler Canyon, awning',both:true},s=>{
  s.sheet((u,v)=>top(u,1-v),{nu:48,nv:8,U:2,V:L,v0:.115+H,shade:(u,v)=>(1.5-.55*v)*(1-.2*bay(u)*(1-v*.6))})
  s.sheet((u,v)=>fall(u,1-v),{nu:96,nv:4,U:2,V:H,v0:.115,shade:(u,v)=>1.34-.3*abs(sin(PI*u*SC*2))*(1-v)*.6})
 })
 hero('Crawler Canyon · awning frame','props0',b=>{
  b.box(w+.12,.09,.07,(x0+x1)/2,y+.02,z-.02,{c:YARD,bevel:.015})                 // wall rail
  b.bar([[x0-.04,y-DROP-.1,z-OUT+.03],[x1+.04,y-DROP-.1,z-OUT+.03]],.02,{c:YARD,n:6}) // front rod under the cloth
  for(const s of [x0-.05,x1+.05])b.ball(.045,s,y-DROP-.1,z-OUT+.03,{c:[YARD[1],YARD[0]]})
  for(let i=0;i<=BAYS;i++){const x=lerp(x0+.02,x1-.02,i/BAYS);b.bar([[x,y-.03,z-.02],[x,y-DROP-.09,z-OUT+.03]],.014,{c:YARD[1],n:4})}
  for(const x of [x0+.02,x1-.02])b.bar([[x,y-.95,z-.03],[x,y-.62,z-OUT*.42],[x,y-DROP-.09,z-OUT*.95]],.018,{c:YARD,n:5,seg:6}) // stays from the pilasters
  const edge=Array.from({length:SC*8+1},(_,i)=>fall(i/(SC*8),1));b.bar(edge,.013,{c:CREAM,n:4,seg:SC*8})      // rolled hem along the scallops
 })
}
/** Skiff Works: twelve-centimetre planks over the sunken middle of the round stage; the raised ring round it is the trim. */
export function skiffDeck(cx,cz,r,y){
 skin('04-05',{name:'Skiff Works, stage planks',x:cx,z:cz},s=>s.disc(r,0,y,0,{up:true,size:1.2,n:40,u0:.55,v0:.31,shade:q=>q>.9?.95:1.12}))
 hero('Skiff Works · plank rim','props0',b=>b.bar(Array.from({length:41},(_,i)=>[cx+(r+.004)*cos(i*PI/20),y+.004,cz+(r+.004)*sin(i*PI/20)]),.018,{c:YARD,n:4,seg:40}))
}
/** Skyway: one painting lies over the whole table top that carries the loop, its great rings centred under the loop's four feet. */
export function loopField(x0,x1,z0,z1,y){
 const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2,F=.055
 skin('07-09',{name:'Skyway, ring field',x,z},s=>s.floor(w-F,d-F,0,y+.009,0,{size:d,u0:.5-(w-F)/d/2,v0:.5-(d-F)/d/2,nu:6,nv:8,shade:(u,v)=>2*(.72+.28*Math.min(1,6*Math.min(u,1-u,v,1-v)))}))
 hero('Skyway · ring field frame','props0',b=>{
  for(const s of [-1,1]){b.box(F,.024,d,x+s*(w-F)/2,y+.01,z,{c:YARD,bevel:.006});b.box(w-2*F,.024,F,x,y+.01,z+s*(d-F)/2,{c:YARD,bevel:.006})}
 })
}
/** Fossil Dig: one slab of sandstone fills the tilted tray; the coiled shell lies in its middle, under the arch of the neck. T is the tray's own slope, K its scale. */
export function digSand(T,w,d){
 const U=1,W=d/w,mu=.68,mv=.325                                                   // the shell's place in the painting
 skin('02-01',{name:'Fossil Dig, tray'},s=>s.sheet((u,v)=>T(u*w,v*d,.009),{nu:20,nv:10,U,V:W,u0:mu-1.2/w,v0:mv-.4/w,shade:(u,v)=>1.25*(.62+.38*Math.min(1,9*Math.min(u,1-u),5*Math.min(v,1-v)))}))
}
/** Understone: banded slate set into the recess behind the counter, in a sawn frame. Front looks south. */
export function slateWall(x0,x1,y0,y1,z){
 const w=x1-x0,h=y1-y0,x=(x0+x1)/2,y=(y0+y1)/2,F=.075,OAK=[LANDS.dig.metal[1],'#4a3a34']
 skin('03-03',{name:'Understone, slate wall'},s=>s.panel(w-F,h-F,x,y,z-.02,{size:2.35,u0:.12,v0:0,nu:8,nv:10,shade:(u,v)=>1.7*(.55+.45*Math.min(1,5*Math.min(u,1-u),4*Math.min(v,1-v)))}))
 hero('Understone · slate frame','props0',b=>{
  for(const s of [-1,1]){b.chamfer(F,h,.12,x+s*(w-F)/2,y,z-.05,{c:OAK,r:.02});b.chamfer(w,F,.13,x,y+s*(h-F)/2,z-.055,{c:OAK,r:.02})}
 })
}
