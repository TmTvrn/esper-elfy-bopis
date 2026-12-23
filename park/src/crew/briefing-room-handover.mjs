// The morning handover in the team briefing room: ceiling, briefing board and dawn map, crew, benches,
// radio wall and lectern. The base shell and fittings come from the working rooms. Plan metres.
import * as T from 'three'
import {ctx,cos,sin} from '../core/scene-context.mjs'
import {addScaled} from '../core/points.mjs'
import {tau} from '../core/math.mjs'

export function buildBriefingRoomHandover(){
 const ink='#19132f',navy='#292554',indigo='#37326e',violet='#554b98',periwinkle='#8e85c4',
       gold='#ffac25',saffron='#ffb833',honey='#ffe576',white='#fffae3',copper='#ae4a28',
       apricot='#ff9d57',peach='#ffc898',aqua='#54fbff',cyan='#1ed9e8',sea='#12667d',
       petrol='#1a4355',petrolHi='#275d6e',plum='#64264e',orchid='#f55e9d',sides=[-1,1]
 const batch=()=>({p:[],c:[]}),room=batch(),crew=batch(),cache=new Map()
 let out=room
 const lerp=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v))
 function point([x,y,z],c,k){
   if(!cache.has(c))cache.set(c,new T.Color(c))
   const C=cache.get(c)
   out.p.push(x,y,-z);out.c.push(C.r*k,C.g*k,C.b*k)
 }
 function tri(a,b,c,A,B=A,C=B,k=1){point(a,A,k);point(b,B,k);point(c,C,k)}
 function quad(a,b,c,d,A,B=A,C=B,D=A,k=1){tri(a,b,c,A,B,C,k);tri(c,d,a,C,D,A,k)}
 const box=(x,y,z,w,h,d,c,lit=false)=>ctx.box(x,y,z,w,h,d,c,0,0,0,lit)
 const front=(x,y,z,w,h,A,B=A)=>quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],A,A,B,B)
 const wall=(x,y,z,w,h,A,B=A)=>quad([x,y-h/2,z-w/2],[x,y-h/2,z+w/2],[x,y+h/2,z+w/2],[x,y+h/2,z-w/2],A,A,B,B)
 const floorQ=(x0,x1,z0,z1,y,A,B=A,C=B,D=A)=>quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],A,B,C,D)
 // Directional-shaded low-poly box pushed directly into the active vertex-color batch (0 extra draw calls).
 function vBox(x,y,z,w,h,d,topC,sideC=topC,botC=sideC,frontC=sideC){
   const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2
   quad([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],topC,topC,topC,topC,1.02)
   quad([x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0],botC,botC,botC,botC,.78)
   quad([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],frontC,frontC,topC,topC,.95)
   quad([x1,y0,z1],[x0,y0,z1],[x0,y1,z1],[x1,y1,z1],botC,botC,sideC,sideC,.84)
   quad([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],sideC,sideC,topC,topC,.92)
   quad([x0,y0,z1],[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],botC,botC,sideC,sideC,.86)
 }
 // Profiles of revolution with an optional skew, e.g. caps, helmets and cheeks.
 function turn(x,y,z,rows,n=8,f=1,skew=0){
   let prev
   for(const [dy,r,col,dx=0,dz=0] of rows){
     const ring=Array.from({length:n},(_,i)=>[x+dx+r*cos(i*tau/n),y+dy+skew*r*cos(i*tau/n),z+dz+f*r*sin(i*tau/n)])
     if(prev)for(let i=0;i<n;i++){
       const j=(i+1)%n,k=.83+.22*cos((i+.5)*tau/n+.78)
       if(prev.r)tri(prev.ring[i],prev.ring[j],ring[i],prev.col,prev.col,col,k)
       if(r)tri(ring[j],ring[i],prev.ring[j],col,col,prev.col,k)
     }
     prev={ring,r,col}
   }
 }
 function gem(x,y,z,w,h,d,A,B=A,C=B,n=7){
   turn(x,y,z,[[-h,0,A],[-.35*h,w*.92,A],[h*.29,w,B],[h*.8,w*.64,C],[h,0,C]],n,d/w)
 }
 function rod(a,b,r,A,B=A,R=r,n=5){
   const e=new T.Vector3(...b).sub(new T.Vector3(...a))
   if(e.lengthSq()<1e-8)return
   e.normalize()
   const u=e.clone().cross(Math.abs(e.y)>.94?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),v=e.clone().cross(u)
   const axis=i=>u.clone().multiplyScalar(cos(i*tau/n)).addScaledVector(v,sin(i*tau/n)).toArray()
   let p=axis(0)
   for(let i=1;i<=n;i++){
     const q=axis(i)
     quad(addScaled(a,p,r),addScaled(a,q,r),addScaled(b,q,R),addScaled(b,p,R),A,A,B,B,.79+.17*p[0]+.2*p[1]-.14*p[2])
     p=q
   }
 }
 function line(pts,r,A,B=A,n=4){for(let j=1;j<pts.length;j++)rod(pts[j-1],pts[j],r,A,B,r,n)}
 // Folded blade, pinched at the ends, with a light-catching ridge.
 function leaf(a,b,w,bulge,A,B,C){
   const p=addScaled(lerp(a,b,.48),bulge,.46),l=addScaled(p,w),r=addScaled(p,w,-1),m=addScaled(p,bulge)
   tri(a,l,m,A,B,C);tri(a,m,r,A,C,A);tri(b,l,m,C,B,C);tri(b,m,r,C,C,B)
   tri(a,l,r,A,B,A);tri(l,r,b,B,A,C)
 }
 const fan=(p,edge,n,A,B=A)=>{for(let i=0;i<n;i++)tri(p,edge(tau*i/n),edge(tau*(i+1)/n),A,B,B)}
 const oval=(x,y,z,w,h,A,B=A,n=10)=>fan([x,y,z],t=>[x+w*cos(t),y+h*sin(t),z],n,A,B)
 const foot=(x,y,z,w,d,c=ink)=>fan([x,y,z],t=>[x+w*cos(t),y,z+d*sin(t)],8,c)
 function star(x,y,z,r,A=gold,B=honey,axis='z'){
   if(axis==='x'){
     const edge=i=>[x,y+r*sin(i*tau/8)*(i%2?.32:1),z+r*cos(i*tau/8)*(i%2?.32:1)]
     for(let i=0;i<8;i++)tri([x+.23*r,y,z],edge(i),edge(i+1),white,i%2?A:B,i%2?A:B)
     return
   }
   const edge=i=>[x+r*cos(i*tau/8)*(i%2?.32:1),y+r*sin(i*tau/8)*(i%2?.32:1),z]
   for(let i=0;i<8;i++)tri([x,y,z-.23*r],edge(i),edge(i+1),white,i%2?A:B,i%2?A:B)
 }
 function arc(x,y,z,w,h,r,A,B=A,start=0,end=tau,n=20){
   const p=(t,d)=>[x+(w+d)*cos(t),y+(h+d)*sin(t),z]
   for(let i=0;i<n;i++){
     const t=start+(end-start)*i/n,u=t+(end-start)/n
     quad(p(t,-r),p(u,-r),p(u,r),p(t,r),A,A,B,B)
   }
 }

 // ==========================================================================
 // 1. ARCHITECTURAL SHELL, CEILING SEAMS, SUNBURST RAFTERS & FAR WINDOW VISTA
 // ==========================================================================
 ctx.group('shiftBriefing0')

 // Continuous twilight-indigo ceiling liner (y=5.19) sealing the ceiling datum
 // cleanly over BRIEF (x -65.48..-57.02, z 44.3..55.52) with subtle bay ribs.
 floorQ(-65.48,-57.02,44.3,55.52,5.192,ink,navy,indigo,ink)
 // Seal the 0.312 m north-wall top gap (model.mjs partial north wall stops at y=4.888)
 // and back the entire Briefing Board behind z=55.28 so zero raw Rota/sky leaks through.
 front(-61.9,2.64,55.28,7.16,5.12,ink,'#24214d')
 // Continuous north ceiling lintel fascia spanning across both wall & far-right window header.
 vBox(-61.25,5.02,55.44,8.46,.36,.24,navy,indigo,ink,ink)
 // Left upper petrol-teal architectural wall (x=-64.69 over the radio bay z=44.3..52.05,
 // stepping cleanly back to x=-65.44 behind the left planter for z=52.05..55.30).
 // Completely conceals the orange-striped ST-CN stair wall and seals the left ceiling seam.
 wall(-64.69,3.34,48.175,7.75,2.24,petrol,petrolHi)
 wall(-64.68,2.255,48.175,7.75,.11,copper,honey)
 wall(-64.685,4.82,48.175,7.75,.76,ink,navy)
 // Stepped return cheek at z=52.05 into the dark indigo left-rear planter alcove.
 front(-65.065,2.64,52.05,.76,5.12,ink,petrol)
 wall(-65.44,2.64,53.68,3.26,5.12,ink,navy)
 // Small magenta-lit service doorway trim niche at extreme near-left (echoing 02.png).
 wall(-64.68,1.15,44.85,.62,2.14,ink,plum)
 wall(-64.66,1.15,44.85,.44,1.94,'#3c1846','#7d2968')
 tri([-64.64,1.42,44.94],[-64.64,1.50,44.80],[-64.64,1.34,44.80],orchid,white,orchid)

 // Right upper wall spandrel above the yellow bulk lockers (x=-57.015, y=2.70..5.195, z=44.3..53.45)
 // staying strictly on the BRIEF side (x < -57.0) so Stock Control (OPS) is untouched.
 wall(-57.015,3.95,48.875,9.15,2.50,navy,indigo)
 vBox(-57.10,2.74,48.875,.18,.12,9.15,honey,gold,copper,gold)
 // Stout indigo-slate corner pier framing the transition from right storage into the far stairwell.
 vBox(-57.12,2.64,53.50,.22,5.12,.22,indigo,navy,ink,indigo)

 // Far-right twilight stairwell & mullioned alien skyline window (x=-58.35..-57.02, z=54.65..55.88).
 // Side reveal wall (east cheek) and tidy dark exterior backplate at z=55.90 so adjacent views stay clean.
 wall(-57.02,2.64,54.68,2.44,5.12,indigo,'#5e4f8c')
 front(-57.685,2.64,55.90,1.32,5.12,ink,navy)
 // Ascending flight of 8 twilight-lit steps rising toward the window sill (y=0.14..2.14).
 for(let i=0;i<8;i++){
   const y0=.08+i*.255,z0=54.66+i*.128
   vBox(-57.685,y0+.125,z0+.065,1.24,.25,.13,'#e7b4c8','#7a66a6',navy,'#544782')
   floorQ(-58.30,-57.07,z0,z0+.13,y0+.252,'#c7a2d1',peach,honey,'#d4a6cb')
 }
 // Slim stair cheek wall & brass handrail posts on left of stair flight.
 vBox(-58.31,1.38,55.18,.08,2.6,1.08,indigo,navy,ink,indigo)
 rod([-58.26,.85,54.66],[-58.26,2.52,55.66],.028,gold,honey,.028,5)
 for(const t of [.15,.5,.85])rod([-58.26,.2+t*1.9,54.66+t],[-58.26,.85+t*1.67,54.66+t],.018,copper,gold,.018,4)
 // Luminous dawn sky gradient backdrop behind the window mullions (z=55.84, y=2.14..5.16).
 front(-57.685,2.66,55.84,1.31,1.05,honey,'#ffb976')
 front(-57.685,3.58,55.84,1.31,.84,'#ffb976','#f28ca8')
 front(-57.685,4.58,55.84,1.31,1.20,'#f28ca8','#473f82')
 // Layered faceted violet alien mountain skyline seen through the tall window (z=55.76..55.81).
 for(const [px,py,w,h,z,sh,lit,rim] of [
   [-57.96,2.16,.37,1.18,55.81,'#846bb5','#b998de','#ffd19c'],
   [-57.44,2.16,.40,1.34,55.80,'#7b62ad','#b493db','#ffd49f'],
   [-57.74,2.16,.44,.92,55.78,'#5c478f','#9174bf','#ffb984'],
   [-57.34,2.16,.30,.82,55.77,'#4d3a7d','#7f63b0','#ffae7a'],
   [-58.04,2.16,.28,.68,55.76,'#443370','#6c539e','#e396a6']]){
   const l=[px-w,py,z],r=[px+w,py,z],tip=[px,py+h,z],ridge=[px-.06*w,py+h*.42,z-.015]
   tri(l,ridge,tip,sh,sh,lit);tri(ridge,r,tip,lit,lit,rim)
   tri(tip,lerp(tip,r,.32),lerp(tip,ridge,.36),white,rim,lit)
 }
 // Crisp dark-indigo window mullions, sill, header & transoms (z=55.69).
 for(const x of [-58.31,-57.90,-57.47,-57.06])vBox(x,3.66,55.69,.072,3.06,.11,indigo,navy,ink,ink)
 for(const y of [2.16,3.26,4.28,5.12])vBox(-57.685,y,55.69,1.32,.085,.12,gold,navy,ink,indigo)
 // Two delicate warm-amber stairwell drop lanterns hanging inside the window opening.
 for(const [lx,ly,lz] of [[-57.70,4.52,55.44],[-57.34,4.28,55.52]]){
   rod([lx,5.18,lz],[lx,ly+.12,lz],.014,gold,copper,.014,4)
   gem(lx,ly,lz,.065,.115,.065,gold,honey,white,6)
   vBox(lx,ly+.11,lz,.08,.04,.08,copper,gold,ink,gold)
 }

 // Perspective sunrise across all 8 acoustic ceiling fins (i=0..7) with ALL 5 visible sides
 // wrapped cleanly up to y=5.195 so zero raw crewfit yellow/white undersides or ceiling gaps show.
 for(let i=0;i<8;i++){
   const x=-64.234+.9*i,xW=x-.072,xC=(x+xW)/2
   // Bottom soffit cap (y=3.972) + south/north end caps sealing crewfit's raw colored boxes.
   floorQ(xW,x,46.39,53.21,3.972,ink,navy,'#433978',ink)
   front(xC,4.584,46.392,.074,1.224,ink,violet)
   front(xC,4.584,53.208,.074,1.224,ink,indigo)
   for(const s of [0,-.072]){
     const xs=x+s,off=s?-.004:.004
     const p=(t,r)=>[xs+off,3.98+r*sin(t),49.77+2.67*r*cos(t)]
     wall(xs,4.584,49.8,6.816,1.224,i%2?navy:indigo,ink)
     for(let j=0;j<16;j++){
       const t=Math.PI*j/16,b=t+Math.PI/16
       // Rising golden sun hemisphere with crisp butter-cream outer rim.
       tri(p(t,0),p(t,.52),p(b,.52),gold,saffron,gold)
       quad(p(t,.52),p(b,.52),p(b,.575),p(t,.575),honey,white,white,honey)
       if(j%2)quad(p(t,.58),p(b,.58),p(b-.022,1.20),p(t+.022,1.20),saffron,honey,apricot,gold)
     }
   }
 }
 // Transverse dark-indigo acoustic header beam tying the south ends of the fins into the left cornice.
 vBox(-61.1,4.16,46.46,7.1,.34,.22,indigo,navy,ink,violet)

 // Four sculpted hanging violet-and-amber faceted seed drop lanterns with full brass stems up to y=5.19.
 for(const x of [-62.8,-58.6])for(const z of [46.2,52.9]){
   rod([x,3.84,z],[x,5.19,z],.032,gold,copper,.032,6)
   vBox(x,5.16,z,.18,.06,.18,copper,gold,ink,gold)
   vBox(x,3.86,z,.14,.07,.14,honey,gold,copper,gold)
   // Radiant faceted golden diamond crystal core (engulfs crewfit's plain yellow sphere at y=3.58).
   gem(x,3.55,z,.175,.285,.175,gold,honey,white,6)
   // Four cupped deep-violet/indigo calyx petals cradling the glowing amber crystal.
   for(let k=0;k<4;k++){
     const a=k*tau/4+.42,ca=cos(a),sa=sin(a)
     const base=[x,3.26,z],tip=[x+.285*ca,3.84,z+.285*sa]
     const side=[-sa*.135,.02,ca*.135],bulge=[ca*.11,-.04,sa*.11]
     leaf(base,tip,side,bulge,ink,violet,'#a77ad4')
     rod([x+.11*ca,3.44,z+.11*sa],[x+.255*ca,3.82,z+.255*sa],.014,gold,honey,.009,4)
   }
 }

 // Sculptural jewel-leaf planters: faceted honey-gold pots on plinths + luminous leaf sprays
 // flanking the rear rail and upper right stair landing (clamped cleanly inside BRIEF x bounds).
 for(const [px,py,pz,sc] of [[-57.7,.08,54.7,.92],[-64.96,.08,54.3,.88],[-57.44,.64,55.14,.64]]){
   turn(px,py,pz,[[0,.34*sc,ink],[.12*sc,.38*sc,navy],[.48*sc,.46*sc,copper],[.58*sc,.50*sc,gold],[.63*sc,.44*sc,honey],[.63*sc,0,ink]],6,1)
   for(let i=-2;i<=2;i++){
     const h=(1.42-.24*Math.abs(i))*sc,dx=.20*i*sc,dz=(-.19+.04*Math.abs(i))*sc
     leaf([px,py+.60*sc,pz],[px+dx,py+.60*sc+h,pz+dz],[.10*sc,0,.08*sc],[.05*sc,.04*sc,-.14*sc],
       sea,i===0?orchid:i%2?'#8ed659':aqua,honey)
   }
 }

 // ==========================================================================
 // 2. REAR HERO WALL: BRIEFING BOARD, ROTATING DAWN PARK MAP & ROTA PANEL
 // ==========================================================================
 const X=-61.73
 // Main board housing backing the relief map & ROTA (keeps fittings.mjs's BRIEFING BOARD sign face clear).
 box(-60.9,3.08,54.55,5.4,2.24,.45,navy)
 front(-60.9,3.06,54.31,5.36,2.22,'#161837','#423a73')
 // Stepped gold/copper frame aligned tightly around the BRIEFING BOARD sign (y=1.085..1.755, x=-62.6..-59.2).
 box(-60.9,1.06,54.335,5.38,.065,.065,gold,true)
 box(-60.9,1.80,54.335,5.38,.072,.072,gold,true)
 // Iconic central 4-point brass star emblem perched right above BRIEFING BOARD (matches 02.png).
 star(-60.9,1.89,54.24,.23,gold,honey)
 for(const s of sides){
   box(-60.9+1.74*s,1.43,54.34,.08,.74,.06,copper)
   front(-60.9+2.18*s,1.43,54.32,.74,.68,ink,navy)
   star(-60.9+2.18*s,1.43,54.28,.22,gold,honey)
   for(const h of [2.24,3.62])box(X+1.78*s,h,54.23,.14,.32,.22,gold)
 }
 // Scalloped rotating mechanical dawn clock dial behind the relief map.
 // cy=3.46 keeps max outer ray radius (3.46+1.62=5.08) cleanly below the y=5.19 ceiling!
 const cy=3.46
 oval(X,cy,54.29,1.56,1.52,navy,ink,32)
 oval(X,cy,54.27,1.44,1.42,honey,'#ff8a34',32)
 arc(X,cy,54.25,1.44,1.42,.058,white,gold,0,Math.PI,24)
 for(let i=0;i<=24;i++){
   const a=Math.PI*i/24
   const p=(r,t=0)=>[X+r*cos(a+t),cy+r*sin(a+t),54.22]
   quad(p(i%3?1.28:1.14,-.014),p(1.37,-.014),p(1.37,.014),p(i%3?1.28:1.14,.014),i%3?copper:ink)
   if(i%3===0){
     // Blunt scalloped gear-sun teeth & captive jewel orbs.
     quad(p(1.48,-.056),p(1.62,-.042),p(1.62,.042),p(1.48,.056),copper,gold,honey,gold)
     oval(...p(1.31),.048,.048,white,orchid,6)
   }
 }
 // Rotating copper-and-gold shift pointer with gleaming star tip.
 leaf([X,cy,54.19],[X+.74,cy+1.44,54.19],[.12,-.055,0],[0,0,-.08],copper,gold,white)
 star(X+.60,cy+1.16,54.11,.20,copper,honey)

 // Illuminated 3D relief park map: turquoise backlit base, terraced emerald hills,
 // cascading waterfall, glowing cyan railway loop & Crossing's landmarks.
 oval(X,2.92,54.21,1.92,1.12,sea,aqua,24)
 const bank=(x,y,w,h,z)=>{
   oval(x,y,z,w,h,sea,'#163b5a',14)
   oval(x,y+.06,z-.03,w*.97,h*.97,'#9fe67d','#1aa4a8',14)
 }
 bank(X,2.96,1.80,1.02,54.18)
 for(const [u,h,w] of [[-.56,3.44,.57],[.02,3.66,.74],[.64,3.42,.63]]){
   const a=[X+u-w,h-.22,54.14],b=[X+u+w,h-.22,54.14],p=[X+u,h+.52,54.15],m=[X+u-.15,h-.15,53.97]
   tri(a,m,p,navy,sea,'#77c6ce');tri(m,b,p,sea,'#128577',honey)
   tri(p,lerp(p,a,.28),lerp(p,m,.36),white,aqua,white)
 }
 for(const s of sides){bank(X+1.03*s,2.38,.79,.40,54.10);bank(X+1.19*s,3.12,.60,.29,54.13)}
 // Cascading turquoise waterfall & winding brook from upper mountain into lower lagoon.
 const stream=[[.06,3.66,.12],[-.14,3.10,.14],[.11,2.78,.17],[-.06,2.58,.14],[.12,2.28,.21],[-.07,1.96,.36]]
 for(let i=1;i<stream.length;i++){
   const p=(j,s)=>[X+stream[j][0]+s*stream[j][2],stream[j][1],54.02]
   quad(p(i-1,-1),p(i-1,1),p(i,1),p(i,-1),white,aqua,'#0099d6',aqua)
   if(i%2)oval(X+stream[i][0],stream[i][1],54.00,stream[i][2]*1.05,.046,white,aqua)
 }
 // Continuous luminous electric-cyan railway loop rising toward the 3-car golden train.
 const rail=(a,r=0)=>[X+(1.65+r)*cos(a),2.93+(.70+r)*sin(a)+.21*cos(a),53.96]
 for(let i=0;i<32;i++){
   const a=tau*i/32,b=tau*(i+1)/32
   quad(rail(a,-.075),rail(b,-.075),rail(b,.075),rail(a,.075),'#04a5dd',aqua,'#38f5ff',sea)
   rod(rail(a),rail(b),.026,white,aqua,.026,4)
 }
 function tram(x,y,z,w,col){
   front(x,y,z,w,w*.48,gold,honey)
   for(let i=-1;i<=1;i++)front(x+i*w*.29,y+.035*w,z-.009,w*.21,w*.24,navy,aqua)
   for(const s of sides)oval(x+s*.3*w,y-.24*w,z-.011,w*.095,w*.095,gold,ink,6)
   gem(x,y+w*.24,z,w*.5,w*.19,w*.24,copper,col,white,6)
 }
 for(let j=0;j<3;j++){
   const [x,y]=rail(1.58-j*.28)
   tram(x,y+.14,53.855,.42,[orchid,gold,aqua][j])
 }
 // Crossing's rainbow-striped 3-eyed Robot Arch (lower left), Carousel Pavilion (upper left),
 // Amber Tunnel + two miniature park buggies (lower right), and golden lattice footbridge (center).
 const rx=X-1.22
 for(let i=0;i<10;i++)arc(rx,2.16,53.84,.39,.52,.112,[gold,orchid,violet][i%3],navy,i*Math.PI/10,(i+1)*Math.PI/10,1)
 oval(rx,2.24,53.89,.26,.34,'#ff82d6',aqua,10)
 gem(rx,2.74,53.79,.27,.165,.11,copper,gold,honey)
 for(let j=-1;j<=1;j++)oval(rx+.14*j,2.77-.04*Math.abs(j),53.67,.056,.056,white,'#ba12c2',7)
 for(const u of [-1.15,1.14]){
   const x=X+u,y=u<0?3.30:2.32
   gem(x,y+.08,53.88,.40,.22,.15,copper,u<0?orchid:gold,honey)
   for(let i=-2;i<=2;i++){
     front(x+i*.14,y-.077,53.75,.115,.196,navy,'#189eb0')
     oval(x+i*.14,y-.12,53.735,.026,.026,white)
   }
   box(x,y-.19,53.82,.82,.046,.22,gold,true)
 }
 // Two tiny cobalt & tangerine park buggies emerging from the lower-right amber tunnel (02.png).
 for(const [bx,bc] of [[X+.92,'#2d74d6'],[X+1.34,'#ff7a2e']]){
   vBox(bx,2.06,53.76,.26,.13,.14,bc,navy,ink,bc)
   front(bx,2.11,53.685,.17,.065,aqua,white)
   for(const s of sides)oval(bx+s*.09,1.98,53.68,.042,.042,ink,gold,6)
 }
 // Golden lattice footbridge arching across the waterfall.
 for(const h of [2.60,2.78])arc(X,h,53.785,.67,.235,.04,copper,honey,.14,3,10)
 for(let j=0;j<10;j++){
   const t=.14+j*.286
   rod([X+.67*cos(t),2.60+.235*sin(t),53.785],[X+.67*cos(t+.286),2.78+.235*sin(t+.286),53.785],.024,gold,honey,.018,3)
 }
 // Sculpted micro jewel-leaf trees & glowing pink crystal tufts on the relief hills.
 for(const [u,y] of [[-1.65,2.22],[-.67,2.25],[-.76,3.09],[.57,2.15],[1.56,2.24],[1.28,3.04]]){
   for(const s of [-1,0,1])leaf([X+u,y,53.94],[X+u+.13*s,y+.27-.1*Math.abs(s),53.93],[.048,0,0],[0,0,-.044],sea,s?orchid:gold,white)
 }

 // ROTA board: dark indigo cabinet, bright gold ROTA header, 5 vivid crew->destination pairs,
 // and 1 empty glowing-gold bottom socket waiting for the shift lead's hand.
 vBox(-59.03,3.09,54.22,1.52,2.42,.24,indigo,navy,ink,ink)
 box(-59.03,4.287,54.17,1.16,.42,.15,copper)
 ctx.sign('Rota',-59.03,4.287,54.079,1.1,.38,gold,0,ink)
 const tokens=[orchid,'#69c5ff','#fc8244','#b0ef5f','#c886ff',aqua]
 for(const [i,col] of tokens.entries()){
   const y=3.925-i*.36,x=-59.54
   front(-59.04,y,54.09,1.38,.316,navy,i%2?sea:plum)
   front(x,y,54.074,.36,.32,i===5?honey:col)
   if(i===5){
     // Glowing vacant receiving socket at hand height.
     front(x,y,54.058,.29,.25,ink,gold)
     front(x,y,54.052,.22,.18,gold,white)
   }else{
     oval(x,y,54.055,.135,.132,white,col,8)
     for(const s of i===4?[0]:sides)oval(x+s*.056,y+.009,54.04,.043,.061,ink,ink,6)
   }
   tri([-59.24,y-.086,54.06],[-59.24,y+.086,54.06],[-59.09,y,54.06],gold,honey,gold)
   if(i===0)arc(-58.743,y-.056,54.04,.22,.126,.042,orchid,honey,0,Math.PI,7)
   else if(i===1)tram(-58.75,y,54.04,.44,gold)
   else if(i===2){
     arc(-58.75,y-.04,54.04,.21,.10,.032,gold,honey,.2,2.94,6)
     front(-58.75,y-.03,54.045,.12,.22,aqua,white)
   }else if(i===3){
     front(-58.75,y,54.048,.42,.22,sea,'#70d99e')
     front(-58.75,y,54.042,.14,.22,aqua,white)
   }else if(i===4)tram(-58.75,y,54.04,.42,gold)
   else star(-58.74,y,54.04,.14,gold,honey)
 }

 // ==========================================================================
 // 3. CREW HANDOVER & FOREGROUND PIN EXCHANGE (peopleBriefing0, 1 draw call!)
 // ==========================================================================
 ctx.group('peopleBriefing0')
 out=crew
 const pink=['#b52968','#f55598','#ffbbd0'],blue=['#3167c4','#68c6ff','#c5fcff'],
       mint=['#1e8a8a','#62ebb9','#eaffcf'],lilac=['#893c9c','#c072ed','#ffb9e8'],
       apricotSkin=['#d96430','#ffa242','#fff4a9']

 function handset(x,y,z){
   vBox(x,y,z,.108,.194,.068,navy,ink,ink,indigo)
   front(x,y+.036,z-.036,.082,.034,sea,aqua)
   front(x,y-.030,z-.036,.064,.054,copper,gold)
   oval(x-.028,y+.068,z-.037,.014,.014,honey,white,6)
   rod([x+.032,y+.080,z],[x+.062,y+.195,z],.012,navy,ink,.009,4)
   gem(x+.062,y+.198,z,.016,.016,.016,gold,honey,white,5)
 }

 function head(x,y,z,r,angle,skin,style){
   const [low,mid,high]=skin,c=cos(angle),s=sin(angle)
   const P=(u,v,d)=>[x+r*(u*c-d*s),y+r*v,z+r*(u*s+d*c)]
   const post=style==='post',pilot=style==='pilot',bud=style==='bud',lead=style==='lead'
   // Sculpted faceted alien head silhouette (tapered chin, expressive broad cheeks, bright brow).
   turn(x,y,z,[[-.82*r,0,low],[-.58*r,.63*r,low,.11*s*r,-.11*c*r],
     [-.14*r,post?1.02*r:.98*r,mid],[.34*r,.94*r,mid],[.69*r,.63*r,high],[.82*r,0,high]],10,.94)
   // Subtle cool cyan bounce under chin for hero close-up pair.
   if(post||bud)tri(P(-.32,-.64,-.52),P(.32,-.64,-.52),P(0,-.81,-.12),low,low,aqua,.72)
   // Raised expressive oval eyes, winged ink upper lids, offset pupils & twin pixel catchlights.
   for(const t of pilot?[0]:sides){
     const u=.515*t,d=t?-.785:-.975,scale=pilot?1.39:1
     const eye=(du,dv,w,h,depth,A,B=A,n=10)=>{
       const Q=(a,b)=>P(u+a*scale,.06+b*scale,d+a*t*.53*scale+depth)
       fan(Q(du,dv),a=>Q(du+w*cos(a),dv+h*sin(a)),n,A,B)
     }
     eye(0,.042,.260,.338,-.032,ink)
     eye(0,0,.248,.296,-.054,white,'#ffe4ca')
     const gaze=post?-.054:bud?.068:0
     eye(gaze,.011,.176,.264,-.077,ink,'#241129')
     eye(gaze-.056,.138,.066,.076,-.092,white,white,6)
     eye(gaze+.080,-.062,.030,.034,-.100,aqua,white,5)
     if(post)tri(P(u+.18*t,.16,d+.054),P(u+.195*t,.31,d+.05),P(u+.42*t,.42,d+.13),ink)
     // Translucent-look crystalline cheek fins (veteran), swept pointed crests (recruit & radio worker).
     if(post){
       for(let j=-1;j<=1;j++){
         const a=P(t*.70,-.18+j*.18,.09),b=P(t*1.52,-.08+j*.50,.66)
         const finCol=j===0?'#8deaff':j>0?'#ff9cd4':'#c8d8ff'
         leaf(a,b,[0,.23*r,0],[t*c*.19*r,0,t*s*.19*r],low,finCol,white)
         rod(P(t*.82,-.02+j*.17,.11),b,.009,white,aqua,.004,3)
       }
     }else if(bud){
       // Crisp dual pointed sky-blue cheek fins sweeping back behind the jaw (02.png).
       for(const [vy,ey,ed] of [[-.08,.04,.64],[-.36,-.34,.52]]){
         leaf(P(t*.68,vy,.12),P(t*1.32,ey,ed),[0,.17*r,0],[t*c*.16*r,0,t*s*.16*r],low,mid,high)
       }
     }else if(style==='radio'){
       for(let j=-1;j<=1;j++){
         leaf(P(t*.69,-.19+j*.16,.095),P(t*1.22,-.095+j*.49,.67),[0,.20*r,0],[t*c*.16*r,0,t*s*.16*r],low,mid,high)
       }
     }
   }
   // Joyful open smile & rosy tongue.
   const l=P(-.228,-.225,-.979),m=P(0,-.318,-.96),right=P(.228,-.218,-.979),b=P(0,-.548,-.81)
   tri(l,m,b,ink,ink,plum);tri(m,right,b,ink,ink,plum)
   tri(P(-.105,-.435,-.895),b,P(.105,-.435,-.895),orchid)
   if(bud||lead){
     for(const t of sides){
       const a=P(.34*t,.59,0)
       if(bud){
         // Swept gracefully outward & gently up, keeping tips cleanly BELOW the BRIEFING BOARD sign!
         const p=P(1.18*t,.68+.035*t,.26)
         line([a,P(.76*t,.44,.16),p],.017,navy,mid)
         gem(...p,.056,.052,.054,blue[1],aqua,white,6)
       }else{
         // Translucent mint forked head plumes for the tall shift lead.
         leaf(a,P(1.34*t,1.59+t*.1,.63),[.048,-.029*t,.044],[0,.035,-.086],low,mid,high)
         leaf(a,P(.74*t,1.82,.58),[.062,0,0],[0,.06,-.056],low,aqua,high)
       }
     }
     if(bud){
       // Tucked little recruit garrison cap between the antennae (02.png).
       const cp=P(0,.62,.24)
       turn(...cp,[[0,r*.58,navy],[r*.08,r*.61,gold],[r*.22,r*.55,indigo],[r*.26,0,navy]],8,.85,-.18)
     }
   }
   if(post||style==='radio'){
     // Tilted Star Post peaked officer cap with stepped gold band, brass buttons, curved brim & star crest.
     const p=P(0,.58,.13),tilt=post?-.26:.23
     turn(...p,[[0,r*.90,navy],[r*.10,r*.94,gold],[r*.16,r*.93,honey],[.50*r,r*1.06,navy],[.58*r,r*.93,violet],[.59*r,0,navy]],10,.86,tilt)
     gem(...P(0,.52,-.73),r*.66,r*.086,r*.47,ink,violet,orchid,9)
     // Gold piping along front brim edge & tiny brass side-buttons.
     for(const t of sides)gem(...P(t*.78,.63,-.18),.022,.022,.022,copper,gold,honey,5)
     star(...P(0,.94,-.83),.245*r,gold,honey)
   }else if(pilot){
     // Brass & aqua goggles parked up on the purple tram pilot's brow.
     for(const t of sides){
       gem(...P(t*.38,.685,-.462),.108,.086,.094,copper,gold,honey)
       gem(...P(t*.38,.704,-.684),.081,.065,.065,navy,sea,aqua)
     }
     rod(P(-.22,.69,-.54),P(.22,.69,-.54),.022,copper,gold,.022,4)
   }else if(style==='spore'){
     // Spotted tangerine spore cap with twin fresh sprout leaves.
     turn(x,y,z,[[.084,0,honey],[.06,.408,copper],[.11,.395,'#ff7444'],[.26,.22,mid],[.32,0,high]],10,.88,.22)
     for(let i=0;i<7;i++)gem(x+.26*sin(i*tau/7),y+.22+.056*sin(i*tau/7),z+.238*cos(i*tau/7),.046,.028,.042,honey,white,white,5)
     for(const t of sides)leaf([x,y+.246,z],[x+t*.145,y+.55,z+.131],[.074,0,0],[0,.01,-.04],sea,'#85bb2a',honey)
   }
   if(lead){
     // Chunky black-and-gold comms headset + boom mic.
     gem(...P(.864,.046,0),.085,.12,.085,ink,navy,gold)
     gem(...P(.92,.046,0),.042,.068,.042,gold,honey,white,6)
     line([P(.95,0,-.14),P(.82,-.49,-.66),P(.53,-.51,-.91)],.015,gold,copper)
   }
 }

 function uniform(x,y,z,w,h,skin,hero=false){
   // Crisp flared indigo work tunic with gold hem trim, sculpted V-lapels, tie tab, belt & star patch.
   turn(x,y,z,[[0,w*1.16,ink],[.075*h,w*1.14,gold],[h*.42,w*.80,navy],[h*.82,w*1.06,violet],[h,w*.59,navy],[h,0,gold]],8,.8)
   turn(x,y+h,z,[[-.018,.073,skin[0]],[.136,.084,skin[1]]],6)
   for(const s of sides){
     const p=[x+s*w*.76,y+h*.94,z-w*.46],b=[x,y+h*.48,z-w*.79]
     leaf(p,b,[hero?.048:.039,0,0],[0,.012,-.052],copper,gold,honey)
   }
   if(hero){
     // Crisp bright saffron necktie/collar insert & brass utility belt pouches.
     tri([x-.038,y+h*.88,z-w*.76],[x+.038,y+h*.88,z-w*.76],[x,y+h*.56,z-w*.82],honey,gold,copper)
     for(const s of sides)vBox(x+s*w*.62,y+h*.28,z-w*.68,.062,.078,.048,honey,gold,copper,gold)
   }
   turn(x,y+h*.27,z,[[0,w*.98,ink],[.058,w*.92,'#493448']],8,.82)
   front(x,y+h*.27+.028,z-w*.82,.088,.062,copper,honey)
   star(x+w*.52,y+h*.67,z-w*.78,.052,gold,honey)
 }
 function arm(a,b,c,skin,w=.071){
   rod(a,b,w,navy,violet,w*.87,6)
   rod(lerp(a,b,.77),b,w*.97,copper,honey,w*.94,6)
   rod(b,c,w*.78,skin[0],skin[1],w*.45,6)
   gem(...c,w*.82,w*.83,w*.72,skin[0],skin[1],skin[2],6)
 }
 function boot(x,z,y,h,w){
   rod([x,y,z],[x,h,z],w*.78,ink,violet,w)
   turn(x,y,z,[[0,w*1.32,ink,0,-w*.38],[.076,w*1.30,navy,0,-w*.38],[.139,w*.99,ink],[.187,w*1.10,gold],[.212,w*1.00,honey]],6,1.43)
 }

 // ---- Foreground Pin Exchange Pair on Right Bench (recruit & veteran) ----
 const recruit=-58.685,veteran=-57.63
 for(const [x,s,skin] of [[recruit,1,blue],[veteran,-1,pink]]){
   const w=s===1?.152:.192
   foot(x,.724,47.627,.30,.20,'#473552')
   for(const j of sides){
     const k=x+j*.104+s*.124
     rod([x+j*.087,.809,47.63],[k,.746,47.276],.102,navy,violet,.092,6)
     boot(k,47.273,.085,.77,.097)
     foot(k,.086,47.222,.148,.178)
   }
   uniform(x,.79,47.63,w,s===1?.352:.454,skin,true)
 }
 head(recruit+.027,1.318,47.579,.258,1.02,blue,'bud')
 head(veteran-.039,1.456,47.597,.294,-.793,pink,'post')
 for(const j of sides){
   // Recruit's joyful clasped hands & separated fingers.
   arm([recruit+.144*j,1.074,47.606],[recruit+.126*j,.902,47.406],[recruit+.196+.04*j,1.103+.015*j,47.365+.024*j],blue,.063)
   for(let k=0;k<3;k++)rod([recruit+.192+.04*j,1.1+.014*j,47.363+.024*j+k*.015],[recruit+.226+.04*j,1.165-k*.008+.014*j,47.394+.024*j+k*.015],.012,blue[1],blue[2],.009,4)
   // Veteran's presenting palms cradling the Calyx Orbit pin.
   const hand=[-58.059+j*.062,1.035+j*.017,47.29-.041*j]
   arm([veteran+.165*j,1.17,47.602],[veteran+.117*j,.937,47.37-.08*j],hand,pink,.076)
   for(let k=0;k<3;k++)rod(addScaled(hand,[0,.007,.024*k]),addScaled(hand,[-.104,.022+k*.009,.024*k]),.017,pink[1],pink[2],.011,4)
   rod(addScaled(hand,[-.022,.018,.04]),addScaled(hand,[-.047,.070,.080]),.021,pink[1],pink[2],.013,4)
 }

 // Gleaming Calyx Orbit pin: 3 sculpted white-cream lotus petals with rolled copper-gold rims,
 // 2 lower golden flare sepals, luminous cyan-opal teardrop gem & subtle radiant sparkle.
 const pin=[-58.121,1.073,47.278]
 for(const j of [-1,0,1]){
   const end=addScaled(pin,[.142*j,j?.044:.168,.021])
   const w=j?[.012,-.041*j,0]:[.044,0,0]
   leaf(pin,end,w,[0,.008,-.038],copper,gold,honey)
   leaf(addScaled(pin,[0,.003,-.010]),addScaled(lerp(pin,end,.93),[0,0,-.010]),w.map(v=>v*.86),[0,.010,-.042],'#ffd0c4',white,'#ffffff')
 }
 // Two golden-copper calyx flare sepals framing the lower rim of the flower pin.
 for(const s of sides){
   leaf(addScaled(pin,[0,-.006,.004]),addScaled(pin,[.092*s,-.018,.014]),[.008,.022*s,0],[0,.006,-.026],copper,gold,honey)
 }
 // Brass calyx cup, glowing cyan-opal center gem & crisp bright specular star glint.
 gem(pin[0],pin[1]+.052,pin[2]-.044,.046,.048,.024,copper,gold,honey,8)
 gem(pin[0],pin[1]+.056,pin[2]-.056,.038,.045,.028,'#4f44b8','#3cd6ff',white,8)
 star(pin[0]-.018,pin[1]+.084,pin[2]-.070,.028,white,aqua)

 // Open plum velvet pin box resting on the foreground bench between them,
 // complete with molded 3-petal velvet recess, golden clasp, hinged satin lid & warm bounce.
 const cx=-58.17
 foot(cx,.724,47.611,.235,.168,plum)
 turn(cx,.727,47.60,[[0,.156,ink],[.056,.168,plum],[.068,.172,gold],[.072,.156,'#e36da5'],[.058,0,plum]],12,.76)
 // Recessed velvet interior & carved 3-petal pin silhouette indent inside the open case!
 foot(cx,.796,47.60,.144,.110,'#6d275d')
 foot(cx,.798,47.60,.122,.092,'#4e1b46')
 for(const [dx,dz] of [[0,.032],[-.042,-.018],[.042,-.018]])foot(cx+dx,.801,47.60+dz,.032,.024,ink)
 // Open domed hinged lid lined with bright satin plum-magenta & golden bezel rim.
 gem(cx,.892,47.716,.165,.118,.036,ink,plum,violet,12)
 oval(cx,.892,47.678,.160,.110,plum,gold,12)
 oval(cx,.892,47.674,.148,.099,'#6a2359','#c86096',12)
 rod([cx-.076,.794,47.712],[cx+.076,.794,47.712],.014,gold,honey,.014,5)
 star(cx,.783,47.472,.028,gold,honey)
 handset(veteran+.195,.978,47.54)

 // ---- Four Standing Crew Members (Radio Wall, Route Huddle & Shift Lead at ROTA) ----
 for(const [x,z,h,w,a,skin,style] of [
   [-64.18,46.57,1.68,.156,1.19,blue,'radio'],
   [-62.98,51.046,1.48,.182,1.31,apricotSkin,'spore'],
   [-62.021,50.997,1.311,.233,1.417,lilac,'pilot'],
   [-58.007,53.77,1.921,.178,-.98,mint,'lead']]){
   const hip=h*.447
   foot(x,.085,z,.38,.224,'#453555')
   for(const s of sides)boot(x+s*w*.62,z+.041*s,.083,hip+.09,.096)
   uniform(x,hip,z,w,h-hip-.226,skin)
   head(x,h,z,style==='pilot'?.304:.237,a,skin,style)
   if(style==='lead'){
     // Reaching toward the empty bottom ROTA socket holding the glowing sky-blue portrait magnet tile.
     arm([x-w,h-.31,z],[x-.45,h-.24,z+.052],[x-.73,2.08,z+.165],skin)
     rod([x-.73,2.08,z+.166],[x-.86,2.13,z+.205],.039,mint[0],mint[2],.031)
     vBox(x-.88,2.13,z+.185,.25,.26,.028,honey,gold,copper,gold)
     oval(x-.88,2.13,z+.168,.098,.102,white,aqua,8)
     for(const s of sides)oval(x-.88+s*.038,2.148,z+.162,.022,.034,ink,ink,6)
     arm([x+w,h-.314,z],[x+.241,1.326,z],[x+.12,1.031,z-.11],skin)
     handset(x+.151,1.007,z-.132)
     // Bold diagonal saffron duty sash across her indigo tunic.
     leaf([x-.181,1.626,z-.126],[x+.17,1.074,z-.163],[.092,.042,0],[0,.016,-.095],copper,gold,honey)
   }else if(style==='radio'){
     arm([x-.11,h-.3,z],[x-.03,h-.49,z-.188],[x+.218,h-.148,z-.131],skin)
     handset(x+.234,h-.114,z-.163)
     // Two crisp golden radio chirp / transmission ticks beside the tested handset (02.png).
     rod([x+.33,h+.08,z-.18],[x+.43,h+.14,z-.18],.014,gold,honey,.008,4)
     rod([x+.35,h+.01,z-.18],[x+.46,h+.02,z-.18],.014,gold,honey,.008,4)
     arm([x+.104,h-.292,z],[x+.154,h-.5,z+.05],[x+.249,h-.267,z-.081],skin)
   }else if(style==='pilot'){
     for(const s of sides)arm([x+w*s,h-.317,z],[x+.383*s,h-.47,z],[x+.228*s,h-.517,z-.119],skin,.089)
     // Crisp golden tram emblem on the back of the tram pilot's jacket & belt pouches.
     tram(x,h-.406,z-.182,.22,honey)
     for(const s of sides)vBox(x+s*.19,hip+.14,z-.16,.07,.085,.06,honey,gold,copper,gold)
   }else{
     // Spore-crowned groundskeeper pointing at the map with olive-green leaf satchel & flower sprigs.
     arm([x+.14,h-.294,z],[x+.23,h-.427,z],[x+.42,h-.153,z],skin)
     arm([x-.14,h-.294,z],[x-.201,h-.536,z],[x-.22,h-.703,z-.099],skin)
     vBox(x-.161,.822,z-.177,.356,.32,.146,'#73a83b','#527d29','#325219','#5e9130')
     leaf([x-.162,.741,z-.255],[x-.051,.919,z-.255],[.064,-.025,0],[0,0,-.042],sea,gold,honey)
     // Tiny violet & orchid botanical sprigs peeking out the top of the green satchel!
     for(const [dx,col] of [[-.09,orchid],[0,'#a966ff'],[.08,'#85dd52']]){
       leaf([x-.16+dx,.97,z-.18],[x-.18+dx*1.6,1.18,z-.20],[.032,0,0],[0,.01,-.03],sea,col,white)
     }
   }
 }

 // ==========================================================================
 // 4. FLOOR, SIX TWO-TONE BENCHES, RADIOS CHARGING WALL, LECTERN & CUBBIES
 // ==========================================================================
 out=room
 ctx.group('shiftBriefing0')

 // Cool periwinkle floor with slanting warm peach-apricot dawn bands (leaving amber stripe clear).
 for(const [left,right] of [[-65.42,-61.3],[-60.2,-57.02]]){
   const p=(x,z)=>[x,.082,z]
   quad(p(left,46.34),p(right,46.34),p(right,53.13),p(left,53.13),'#867ca8','#b5aacc','#ffcbad','#b8aedc')
   for(let i=0;i<7;i++){
     const z=46.43+.942*i,a=(x,h)=>[x,.083,z+(x-left)*.2+h]
     quad(a(left,0),a(right,0),a(right,.20),a(left,.20),'#afa0c2','#ffd1b5','#ffe1c2','#d2accb')
   }
 }

 // Six chunky two-tone benches: quilted indigo/saffron cushions with stitched starbursts,
 // sunburst backrest inlays, glowing hex bench-end lamps, and cyan under-seat LED bars.
 for(const z of [47.4,49.6,51.8])for(const x of [-64.2,-59.7]){
   quad([x-.12,.086,z-.116],[x+2.33,.086,z-.116],[x+2.422,.086,z+.636],[x-.099,.086,z+.636],
     '#6e5890','#504279',navy,navy)
   box(x+1.2,.302,z+.31,2.31,.126,.51,navy)
   // Electric-cyan underseat LED bounce bar.
   front(x+1.2,.315,z+.046,2.28,.052,cyan,aqua)
   front(x+1.2,.529,z-.003,2.366,.294,navy,'#475383')
   front(x+1.2,.899,z+.476,2.36,.41,'#b75c24','#ffb63a')
   // Crisp beveled honey-gold top rail along each backrest.
   vBox(x+1.2,1.115,z+.525,2.38,.055,.13,honey,saffron,copper,gold)
   // Radiating rising-sun backrest relief on the center of each bench back (02.png).
   for(let k=0;k<7;k++){
     const a=.22+k*(Math.PI-.44)/6,r0=.06,r1=k%2?.36:.26
     quad([x+1.2+r0*cos(a),.728+r0*sin(a),z+.471],[x+1.2+r0*cos(a+.14),.728+r0*sin(a+.14),z+.471],
       [x+1.2+r1*cos(a+.14),.728+r1*sin(a+.14),z+.471],[x+1.2+r1*cos(a),.728+r1*sin(a),z+.471],
       honey,white,gold,saffron)
   }
   for(let i=0;i<3;i++){
     const u=x+.29+i*.714
     quad([u,.723,z+.061],[u+.126,.723,z+.061],[u+.307,.723,z+.471],[u+.186,.723,z+.471],
       i===0&&z===47.4?'#7e79b8':'#ffbd5b',i===0&&z===47.4?'#8d81b3':honey,gold,gold)
     quad([u+.185,.722,z+.473],[u+.305,.722,z+.473],[u+.506,1.104,z+.473],[u+.376,1.104,z+.473],
       '#be691f','#ce7423','#ffc15b','#f8a642')
   }
   for(const s of sides){
     const a=x+1.2+1.129*s
     box(a,.222,z+.31,.133,.276,.45,ink)
     box(a,.746,z+.504,.135,.698,.228,copper)
     // Gold-stitched 4-point starburst emblem on the bench cushions.
     const b=x+1.2+s*.867
     for(let i=0;i<8;i++){
       const edge=j=>[b+.12*cos(tau*j/8)*(j%2?.22:1),.726,z+.25+.118*sin(tau*j/8)*(j%2?.22:1)]
       tri([b,.726,z+.25],edge(i),edge(i+1),white,honey,copper)
     }
     // Softened hexagonal glowing bench-end lamps inset in brass bezels.
     for(const [r,c,col] of [[.124,.384,gold],[.098,.38,ink],[.082,.375,white]]){
       oval(a,.949,z+c,r*.68,r,col,col,6)
       fan([a+s*(.452-c),.947,z+.505],t=>[a+s*(.452-c),.947+r*sin(t),z+.505+r*.83*cos(t)],6,col)
     }
     wall(a+s*.072,.514,z+.5,.191,.065,sea,aqua)
     star(a,.668,z+.385,.062,gold,honey)
   }
 }

 // ---- Left RADIOS Charging Wall (2 tiers of 13 docks, under-shelf LEDs, brass headset hooks) ----
 // Stepped brass/copper enamel frame around crewfit.mjs's RADIOS plaque (x=-64.64, y=2.50, z=48.8).
 vBox(-64.66,2.50,48.80,.035,.49,1.72,honey,gold,copper,copper)
 for(let j=0;j<2;j++){
   const y=1.03+.7*j
   // Chamfered navy shelf rail + warm glowing under-shelf LED strip!
   box(-64.596,y-.223,48.65,.176,.078,6.40,navy)
   wall(-64.506,y-.224,48.65,6.36,.068,'#85658c','#d9b6b4')
   // Warm amber under-shelf LED glow bar tucked beneath each charging shelf.
   box(-64.54,y-.268,48.65,.05,.022,6.34,honey,true)
   for(let i=0;i<13;i++){
     const z=45.7+.49*i
     // Tactile pale-cream dock number plate on the shelf lip.
     wall(-64.502,y-.224,z,.14,.044,white,honey)
     wall(-64.499,y-.224,z,.07,.022,ink,navy)
     if((j?i===4||i===11:i===2||i===8)){
       // Conspicuously empty glowing-cyan U-shaped charging cradle!
       wall(-64.602,y-.053,z,.24,.26,sea,ink)
       vBox(-64.59,y-.15,z,.11,.05,.24,aqua,cyan,sea,aqua)
       for(const ds of sides)vBox(-64.57,y-.07,z+ds*.11,.09,.14,.025,cyan,sea,ink,aqua)
       continue
     }
     const tab=[gold,'#ff633a',orchid,'#ff9222'][i%4]
     box(-64.588,y-.024,z,.088,.348,.206,navy)
     wall(-64.542,y-.010,z,.166,.292,ink,violet)
     // Glowing amber/cyan LCD readout screen.
     wall(-64.537,y+.074,z,.130,.056,i%2?cyan:gold,i%2?aqua:honey)
     // Chunky colored push-to-talk button & brass dial knob.
     wall(-64.537,y-.022,z,.086,.076,copper,tab)
     for(let k=0;k<3;k++)wall(-64.537,y-.090-.026*k,z,.110,.013,ink)
     // Angled whip antenna with tiny brass tip & glowing charge indicator LED.
     rod([-64.592,y+.138,z-.063],[-64.558,y+.316,z-.095],.018,navy,ink,.013,4)
     gem(-64.558,y+.320,z-.095,.018,.018,.018,gold,honey,white,4)
     oval(-64.534,y+.126,z+.058,.016,.016,i%3?honey:'#6dff9b',white,6)
   }
 }
 // Crisp brass headset hook rail & hooks at the far end of the radio wall (z=51.85..52.05) + 2 hung headsets.
 rod([-64.64,1.98,45.50],[-64.64,1.98,52.02],.016,gold,honey,.016,5)
 for(const hz of [46.0,47.5,49.0,50.5,51.72,51.96]){
   line([[-64.64,1.98,hz],[-64.56,1.95,hz],[-64.54,2.02,hz]],.012,gold,honey,4)
 }
 for(const hz of [51.72,51.96]){
   line(Array.from({length:7},(_,k)=>[-64.55,1.89+.09*sin(k*Math.PI/6),hz+.075*cos(k*Math.PI/6)]),.014,gold,copper,4)
   for(const ds of sides)gem(-64.55,1.85,hz+ds*.075,.028,.052,.042,copper,gold,honey,6)
 }

 // Smiling 3-eyed radio mascot & jagged golden lightning bolts above the RADIOS plaque.
 vBox(-64.645,2.978,48.803,.055,.43,.90,honey,gold,copper,copper)
 wall(-64.614,2.978,48.803,.80,.34,ink,copper)
 for(const i of [-1,0,1]){
   const z=48.803+i*.23,y=3.03-.035*Math.abs(i)
   for(const [x,r,c] of [[-64.608,.098,honey],[-64.603,.070,ink],[-64.597,.025,white]])
     fan([x,y,z],t=>[x,y+sin(t)*r,z+cos(t)*r],8,c)
 }
 line([[-64.598,2.918,48.68],[-64.598,2.860,48.803],[-64.598,2.918,48.926]],.014,honey,white)
 rod([-64.645,3.18,48.803],[-64.626,3.36,48.69],.022,gold,honey)
 gem(-64.626,3.36,48.69,.060,.060,.060,copper,gold,honey,6)
 for(const s of sides){
   const p=(u,y)=>[-64.616,y,48.803+s*u]
   tri(p(.53,2.94),p(.80,3.31),p(.72,2.98),gold,honey,copper)
   tri(p(.66,3.02),p(.90,3.08),p(.60,2.74),copper,honey,gold)
 }

 // ---- Foreground Lectern: Enamel Tea Tumbler, Steam, Clipped Pass, Coiled Cord & Gold Star ----
 // Beveled honey-gold rim collar & bold 4-point gold star emblem on the lectern side/front (02.png).
 vBox(-60.70,1.315,45.60,.70,.055,.70,honey,saffron,copper,gold)
 star(-60.388,.94,45.74,.145,gold,honey,'x')
 // Lidded plum-and-gold tea tumbler with painted 4-point gold star & twin angular steam ribbons.
 turn(-60.612,1.340,45.826,[[0,.070,navy],[.022,.071,gold],[.206,.082,plum],[.218,.086,gold],[.252,.082,honey],[.262,0,gold]],8)
 star(-60.530,1.46,45.826,.042,gold,honey,'x')
 for(const j of sides){
   const a=(x,h)=>[-60.612+x,1.60+h,45.828+.019*j]
   quad(a(0,0),a(.033,0),a(-.012,.083),a(-.034,.088),'#efbf86',white,white,honey)
   tri(a(-.012,.083),a(-.034,.088),a(.07*j,.175),white,white,'#a1bdd6')
 }
 // Clipped route pass with tram icon & brass binder clip.
 wall(-60.391,1.132,45.744,.215,.252,'#ffc677',white)
 wall(-60.387,1.140,45.744,.178,.090,navy,violet)
 for(const s of [-1,0,1])wall(-60.382,1.146,45.744+s*.049,.036,.044,gold)
 wall(-60.386,1.052,45.744,.168,.024,orchid,gold)
 vBox(-60.370,1.268,45.744,.036,.116,.044,honey,gold,ink,gold)
 // Chunky coiled microphone cord feeding into the silver boom mic.
 const cord=Array.from({length:36},(_,i)=>{
   const t=tau*i/15
   return [-60.49+.080*cos(t),1.348+.014*i/12,45.562+.083*sin(t)]
 })
 line([...cord,[-60.498,1.360,45.686],[-60.495,1.416,45.701]],.012,ink,violet)

 // ---- Right-Edge Framed Storage Cubbies: Safety Tabard, Star Messenger Bag & Ear Protectors ----
 const locker=-57.009,lz=48.9
 // Bold honey-saffron cabinet frame rails & horizontal shelf lips surrounding the 3 dark cubbies.
 for(const sz of [lz-.51,lz+.51])vBox(locker-.046,1.39,sz,.072,2.60,.08,honey,saffron,copper,gold)
 for(const sy of [.12,.95,1.82,2.66])vBox(locker-.046,sy,lz,.072,.07,1.06,honey,saffron,copper,gold)
 for(const y of [.516,1.386,2.256])wall(locker,y,lz,.946,.72,ink,navy)
 // Brass hanging rail & bright orange high-vis safety tabard with double reflective stripes + star badge.
 rod([locker-.05,2.58,lz-.38],[locker-.05,2.58,lz+.38],.016,gold,honey,.016,5)
 for(const s of sides){
   const p=(u,y)=>[locker-.031,y,lz+s*u]
   quad(p(.03,1.99),p(.318,1.99),p(.206,2.58),p(.132,2.58),copper,'#ff822e',saffron,honey)
   for(const ry of [2.14,2.25])quad([locker-.039,ry,lz+s*.029],[locker-.039,ry,lz+s*.285],[locker-.039,ry+.052,lz+s*.274],[locker-.039,ry+.052,lz+s*.038],white)
   // Yellow ear protectors resting on the bottom shelf.
   gem(locker-.062,.392,lz+.192*s,.064,.162,.102,copper,gold,honey)
   gem(locker-.055,.392,lz+.142*s,.038,.120,.068,ink,navy,indigo,6)
 }
 line(Array.from({length:11},(_,i)=>[locker-.064,.43+.292*sin(i*Math.PI/10),lz+.190*cos(i*Math.PI/10)]),.028,gold,ink)
 // Middle cubby: indigo-violet dispatch bag with gold star clasp & dangling mini golden tram charm.
 vBox(locker-.038,1.312,lz,.10,.39,.54,violet,plum,ink,indigo)
 wall(locker-.090,1.434,lz,.54,.166,gold,violet)
 star(locker-.095,1.39,lz+.05,.075,gold,honey,'x')
 line([[locker-.042,1.468,lz-.212],[locker-.040,1.692,lz],[locker-.042,1.468,lz+.212]],.028,copper,gold)
 rod([locker-.086,1.366,lz-.221],[locker-.092,1.092,lz-.248],.011,gold,honey)
 wall(locker-.094,1.086,lz-.252,.170,.080,gold,honey)
 for(const j of [-1,0,1])wall(locker-.102,1.096,lz-.252+.044*j,.030,.032,navy)

 // Two double-sided, unlit vertex-color batches (room + crew) so the viewer culls
 // and toggles people cleanly with zero extra draw calls.
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 for(const [name,data] of [['shiftBriefing0',room],['peopleBriefing0',crew]]){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(data.c,3))
   ctx.group(name).add(new T.Mesh(g,mat))
 }
 ctx.group('shiftBriefing0')
}
