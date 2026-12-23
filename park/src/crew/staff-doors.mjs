// The line between shop and crew side. One family of parts: staff doors in the long partition, and hatch rooms that stand
// in front of every freight lift. Guests see the arch, the metal and the crest of the street they are in; crew see navy,
// orange bumpers, a mirror and the light that says the next step is on stage.
import {fit} from '../style/walls.mjs'
import {mix,PI} from '../core/prop-kit.mjs'
import {pal} from '../style/walls/stamping.mjs'
import {head,trim,spandrel,crest,cornice} from '../style/walls/mouldings.mjs'
const NAVY='#2c4560',BLUE='#5d7f9a',PALE='#c9dde0',ORANGE='#ff9a52',INK='#1c1826',POP='#ffd54a',GO='#7dff9a'

// Two leaves between jambs, seen from both sides. w clear width, top clear height; ajar swings the right leaf inwards.
function leaves(b,c,w,top,z,ajar=0){
 const lw=w/2-.02,lh=top-.05
 for(const s of[-1,1]){
   b.at(s*w/2,0,z,s>0?-ajar:0,()=>{const x=-s*lw/2
     b.box(lw,lh,.07,x,lh/2+.03,0,{c:[mix(c.body,c.deep,.4),c.mid]})
     for(const f of[-1,1]){const q=f*.04
       b.box(lw-.12,.62,.02,x,.4,q,{c:c.metal});b.box(lw-.2,.05,.025,x,.98,q,{c:c.bronze})             // kick plate where carts knock
       b.box(lw-.26,.5,.02,x,1.02+.26,q,{c:c.deep})
       b.cyl(.2,.03,x,1.78,f*.05,{c:c.metal,rx:PI/2,n:7});b.cyl(.145,.035,x,1.78,f*.056,{c:mix(c.glow,'#ffb45a',.3),glow:true,rx:PI/2,n:7})
       b.box(.05,.5,.06,x-s*(lw/2-.13),1.2,f*.07,{c:c.metal})}
   })
 }
}
// Crew face of any opening: a padded navy frame, bumper rails, a mirror, a rule light over the head.
function crewFace(b,W,H,w,top,z){
 const L=(W-w)/2
 for(const s of[-1,1]){const x=s*(w/2+L/2)
   b.box(L,H,.06,x,H/2,z,{c:[NAVY,BLUE]});b.box(L,.26,.12,x,.55,z+.04,{c:ORANGE});b.box(L,.1,.1,x,1.1,z+.03,{c:INK})
   b.box(.12,top+.1,.16,s*(w/2+.06),top/2,z+.02,{c:POP})}
 b.box(w,H-top,.06,0,(H+top)/2,z,{c:[NAVY,BLUE]})
 b.box(w+.5,.4,.12,0,top+.3,z+.05,{c:INK});b.box(w+.36,.05,.03,0,top+.12,z+.12,{c:GO,glow:true})
 if(L>.55){b.box(.46,1.5,.03,-(w/2+L/2),1.62,z+.05,{c:PALE});b.box(.38,1.4,.02,-(w/2+L/2),1.62,z+.07,{c:['#7f9cb4','#dff2f7']})}
}
function front(b,c,W,H,w,top,ajar){
 const hw=w/2,{pts}=head(c,hw+.06,top+.42,.4),yt=Math.min(H-.3,top+.78)
 spandrel(b,pts,W/2,0,yt,.3,-.2,[c.body,c.frame])
 trim(b,c,pts,0,-.37,.075,c.metal);trim(b,c,head(c,hw+.24,top+.6,.4).pts,0,-.355,.03,c.bronze)
 b.box(W,.3,.12,0,yt+.1,-.3,{c:c.metal,bevel:.03})
 if(H-yt>.5)b.box(W,H-yt,.3,0,(H+yt)/2,-.2,{c:[c.frame,c.mid]})
 cornice(b,c,W,H);crest(b,c,0,yt+.12,-.42,.24)
 const L=(W-w)/2
 for(const s of[-1,1]){const x=s*(w/2+L/2+.06)
   b.box(L-.1,.34,.16,x,.17,-.4,{c:c.deep});if(L>.4){b.box(L-.3,1.7,.04,x,1.42,-.36,{c:c.deep});b.box(L-.42,1.58,.03,x,1.42,-.385,{c:[c.dark,c.mid]});crest(b,c,x,1.5,-.42,Math.min(.2,L*.24))}
   // reveal, darker than the street
   b.box(.08,top+.4,.36,s*(hw+.04),(top+.4)/2,.02,{c:[c.deep,c.dark]})
   b.cyl(.06,.1,s*(hw+.1),top+.2,-.47,{c:c.bronze,n:6});b.ball(.075,s*(hw+.1),top+.05,-.47,{c:c.glow,glow:true,gem:true,s:[1,1.5,1]})}
 b.box(w+.1,.1,.36,0,top+.02,.02,{c:c.deep});b.box(w+.1,.5,.04,0,top+.25,.1,{c:mix(c.deep,c.glow,.14)})
 b.box(w,.05,.5,0,.03,-.05,{c:c.metal})
}
// kind 'door': stands in the partition; origin on the partition line, front to the street.
export function buildStaffDoor({land,level,x,z,y,ang=0,w=2,W=3,H=5.4,ajar=0}){
 const c=pal(land)
 fit(`sd|${land}|${w}|${W}|${H}|${ajar}`,b=>{front(b,c,W,H,w,2.35,ajar);crewFace(b,W,H,w,2.35,.24)},land,level,x,y,z,ang)
 buildSwingDoor(c,land,level,x,y,z,ang,w,ajar)
}
// The leaves go in a group of their own: they swing open for a body or a cart, so the walking check leaves them out.
export function buildSwingDoor(c,land,level,x,y,z,ang,w,ajar){fit(`lv|${land}|${w}|${ajar}`,b=>leaves(b,c,w,2.35,.1,ajar),land,'doors'+level,x,y,z,ang)}
// kind 'hatch': the room itself. Origin at the middle of the lift face, room reaching D metres south at ang 0.
export function buildLiftHatchRoom({land,level,x,z,y,ang=0,W=4.6,D=3.4,H=3.7,w=2.2,skip='',ajar=.9}){
 const c=pal(land)
 fit(`ha|${land}|${W}|${D}|${H}|${skip}|${w}`,b=>{
   const zf=-(D-.42)
   b.at(0,0,zf,0,()=>{front(b,c,W-.1,H,w,2.35,ajar);crewFace(b,W-.3,H-.1,w,2.35,.24)})
   for(const s of[-1,1]){if(skip.includes(s<0?'L':'R'))continue
     // outside: base, two panels in the land's metal, cornice carried round the corner
     const X=s*(W/2-.2)
     b.at(X,0,-(D-.4)/2,s>0?PI/2:-PI/2,()=>{const L=D-.4
       b.box(L,H,.12,0,H/2,0,{c:[c.body,c.frame]});b.box(L,.34,.26,0,.17,-.06,{c:c.deep});b.box(L,.05,.24,0,.37,-.06,{c:c.metal})
       for(const q of[-1,1]){b.box(L/2-.3,2.1,.05,q*L/4,1.62,-.07,{c:c.metal});b.box(L/2-.4,2.0,.05,q*L/4,1.62,-.085,{c:[c.deep,c.mid]});crest(b,c,q*L/4,1.7,-.15,.26)}
       cornice(b,c,L,H)
       b.box(L,H-.1,.05,0,H/2,.09,{c:[NAVY,BLUE]});b.box(L,.26,.1,0,.55,.14,{c:ORANGE})})}
   // short returns either side of the lift tower, floor plate, lid with a work light
   b.box(W-.4,.03,D-.4,0,.02,-(D-.4)/2,{c:'#4b5f70'});for(const s of[-1,1])b.box(1.5,.01,1.1,s*(W/2-1.05),.042,-.75,{c:'#889fab'})
   for(let i=0;i<5;i++)b.box(.28,.012,.5,-w/2+.2+i*(w-.4)/4,.045,-D+.95,{c:i%2?INK:POP})
   b.box(W-.2,.14,D-.2,0,H-.12,-(D-.2)/2,{c:[NAVY,c.deep]});b.box(W-1.4,.04,.3,0,H-.21,-D/2,{c:'#fff0c8',glow:true})
   // tool board with painted outlines, and the call button
   if(!skip.includes('L')){b.box(.05,1.0,1.3,-W/2+.36,1.6,-1.7,{c:PALE});for(let i=0;i<4;i++){b.box(.03,.5-.08*(i%3),.1,-W/2+.4,1.62,-1.25-.3*i,{c:[ORANGE,POP,'#4cb6b0','#ff7583'][i]})}}
   b.box(.2,.34,.06,Math.min(W/2-.5,1.75),1.25,-.06,{c:INK});b.cyl(.06,.04,Math.min(W/2-.5,1.75),1.32,-.1,{c:GO,glow:true,rx:PI/2,n:8})
 },land,level,x,y,z,ang)
 const zf=D-.42;buildSwingDoor(c,land,level,x+zf*Math.sin(ang),y,z-zf*Math.cos(ang),ang,w,ajar)
}
// Plain partition between two dressed faces, so no light leaks along the line.
export function buildPartition({land='crew',level,x,z,y,w,d,h}){
 fit(`pt|${w}|${d}|${h}`,b=>b.box(w,h,d,0,h/2,0,{c:NAVY}),land,level,x+w/2,y,z+d/2)
}
