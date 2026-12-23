// The things people rely on. Part 1 keeps one ivory body in every land so guests know it at once; the crest on top and
// the trim change with the land. Part 2 is the crew's tools and the stock flow, one design each in crew and under colours.
import {define,place,mix,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
import {mapBack} from '../style/map-board-evenings.mjs'

// ---------- shared colours
const BODY='#e9e1d0', BODY2='#c9bfae', BASE='#342d44', DARK='#1c1826', STEEL='#b7bfc7', STEEL2='#77818e'
const WATER='#39d8e6', RED='#d2363c', RED2='#8f1f2b', GREEN='#2f9d5d', WHITE='#f7f5ee'
const CR=LANDS.crew, UN=LANDS.under
const ORANGE=CR.seat[0], ORANGE2=CR.seat[1], BLUE=CR.metal[1], NAVY=CR.wall[0], YELLOW=UN.floor[3], AMBER=UN.metal[0]
const TEAL=UN.seat[0], TEAL2=UN.seat[1], SLATE=UN.floor[0], SLATE2=UN.floor[2], PALE=CR.wall[2], PINK=UN.pop, VIOLET=UN.leaf[2]
const CARD='#c79a66', CARD2='#a87c4e', TAPE='#e8d3a6', WOOD='#c4935c', WOOD2='#8a6440'

// ---------- small builders (all in park coordinates)
// Box with all twelve edges chamfered, 44 triangles. top:[sx,sz] tapers the upper face.
// A chamfer on anything 8 cm thin cannot be seen from a few steps, so those stay 12-triangle boxes.
function C(b,w,h,d,x,y,z,c,o={}){
 if(!o.top&&Math.min(w,h,d)<=.08)return box(b,w,h,d,x,y,z,c,{rx:o.rx,ry:o.ry,rz:o.rz})
 b.chamfer(w,h,d,x,y,z,{...o,c})
}
const box=(b,w,h,d,x,y,z,c,o={})=>b.box(w,h,d,x,y,z,{c,...o})
const rod=(b,a,d,r,c,n=5)=>b.bar([a,d],r,{c,n,smooth:false,seg:1})
const run=(b,pts,r,c,n=5)=>{for(let i=1;i<pts.length;i++)rod(b,pts[i-1],pts[i],r,c,n)}
const disc=(b,r,t,x,y,z,c,o={})=>b.cyl(r,t,x,y,z,{c,rx:PI/2,n:o.n||12,...o})
// flat plate facing south: a quad just in front of a surface (2 triangles)
const face=(b,w,h,x,y,z,c,o={})=>b.tri([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],{c,...o})
const quad=(b,p,q,r,s,c,o={})=>b.tri(p,q,r,p,r,s,{c,...o})
// flat shape facing south from [x,y] points (convex or star about its centre)
const fan=(b,pts,x,y,z,c,o={})=>{const v=[],cx=pts.reduce((n,p)=>n+p[0],0)/pts.length,cy=pts.reduce((n,p)=>n+p[1],0)/pts.length
 pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];const a=[x+cx,y+cy,z],m=[x+p[0],y+p[1],z],n=[x+q[0],y+q[1],z]
  const ccw=(p[0]-cx)*(q[1]-cy)-(p[1]-cy)*(q[0]-cx)>0;v.push(a,...(ccw?[m,n]:[n,m]))});b.tri(...v,{c,...o})}
// the same plate facing north, for the backs
const rear=(b,w,h,x,y,z,c)=>b.tri([x-w/2,y-h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z],[x-w/2,y+h/2,z],[x+w/2,y+h/2,z],{c})
const ngon=(n,r,a0=0)=>Array.from({length:n},(_,i)=>[r*cos(a0+i*tau/n),r*sin(a0+i*tau/n)])
const star=(n,R,r)=>Array.from({length:n*2},(_,i)=>{const a=PI/2+i*PI/n,q=i&1?r:R;return[q*cos(a),q*sin(a)]})
const wheel=(b,x,z,r=.07,w=.05)=>{b.cyl(r,w,x,r,z,{c:DARK,rz:PI/2,n:8});b.cyl(r*.45,w+.012,x,r,z,{c:STEEL,rz:PI/2,n:6})}
// swivel caster: wheel, two fork cheeks and a top plate; top of plate at y=h
const caster=(b,x,z,r=.065,h=.17)=>{wheel(b,x,z,r,.045);for(const s of[-1,1])box(b,.012,h-r,.05,x+s*.032,(h+r)/2,z,STEEL2);box(b,.09,.025,.09,x,h-.012,z,STEEL2)}
// Open tub: tapered walls with real thickness, rim on top, floor inside.
function tub(b,x,y,z,w0,d0,w1,d1,h,c,inner,rim,t=.022){
 const R=(w,d,yy)=>[[x-w/2,yy,z-d/2],[x+w/2,yy,z-d/2],[x+w/2,yy,z+d/2],[x-w/2,yy,z+d/2]]
 const o0=R(w0,d0,y),o1=R(w1,d1,y+h),i0=R(w0-2*t,d0-2*t,y+t),i1=R(w1-2*t,d1-2*t,y+h)
 for(let i=0;i<4;i++){const j=(i+1)%4
  quad(b,o0[i],o0[j],o1[j],o1[i],c)
  quad(b,i0[j],i0[i],i1[i],i1[j],inner)
  quad(b,o1[i],o1[j],i1[j],i1[i],rim)}
 quad(b,i0[0],i0[1],i0[2],i0[3],inner);quad(b,o0[1],o0[0],o0[3],o0[2],c)
}
// rectangular rim of four bars
const rimRect=(b,w,d,x,y,z,r,c,n=4)=>run(b,[[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],[x-w/2,y,z-d/2]],r,c,n)
function carton(b,w,h,d,x,y,z,o={}){
 b.at(x,y,z,o.ry||0,()=>{C(b,w,h,d,0,h/2,0,o.c||CARD,{r:.012})
  // tape over the top and down the front, and a label
  box(b,w*.16,.006,d*1.005,0,h,0,TAPE);face(b,w*.16,h*.28,0,h*.86,-d/2-.003,TAPE)
  if(o.label!==false)face(b,w*.34,h*.24,-w*.2,h*.36,-d/2-.003,WHITE)})
}

// ---------- crests: about 0.38 wide and 0.36 tall, standing on y
const CREST={
 tide(b,L){b.lathe([[.03,0],[.09,.06],[.1,.12],[.07,.2],[.001,.33]],0,.02,0,{c:[WATER,mix(WATER,WHITE,.5)],n:8})
  for(const s of[-1,1]){fan(b,[[0,0],[s*.13,.02],[s*.2,.17],[s*.07,.11]],0,0,-.005,L.pop);fan(b,[[0,0],[s*.13,.02],[s*.2,.17],[s*.07,.11]],0,0,.005,L.pop,{ry:0});}
  b.cyl(.07,.035,0,.018,0,{c:L.metal[0],n:8})},
 star(b,L){rod(b,[0,0,0],[0,.09,0],.022,L.metal[1]);b.slab(star(8,.155,.066),.05,0,.22,0,{c:L.metal[0]});b.ball(.045,0,.22,-.03,{c:L.glow,gem:true,glow:true})
  for(const s of[-1,1])b.slab([[s*.04,.06],[s*.24,.13],[s*.19,.09],[s*.21,.07],[s*.15,.05],[s*.04,.03]],.035,0,.02,0,{c:L.seat[0]})},
 pipe(b,L){rod(b,[0,0,0],[0,.17,0],.038,L.metal[1],7);b.cyl(.065,.03,0,.03,0,{c:L.metal[0],n:8})
  b.ring(.135,.028,0,.21,0,{c:L.pop,m:5,n:12});for(const a of[0,PI/2]){rod(b,[-.13*cos(a),.21-.13*sin(a),0],[.13*cos(a),.21+.13*sin(a),0],.016,L.metal[0],4)}
  disc(b,.04,.08,0,.21,0,L.metal[0],{n:8})},
 dig(b,L){b.cyl(.1,.05,0,.025,0,{c:L.metal[0],n:7,r2:.08})
  const gem=(x,h,r,rz,c)=>b.at(x,.03,0,0,()=>b.lathe([[r*.7,0],[r,h*.68],[.001,h]],0,0,0,{c,n:5,rz}))
  gem(0,.34,.065,0,[L.wall[1],L.wall[2]]);gem(-.06,.23,.045,.5,[L.wall[1],L.pop]);gem(.065,.19,.042,-.62,[L.wall[2],'#f0dcff'])},
 yard(b,L){rod(b,[0,0,0],[0,.08,0],.026,L.metal[1]);disc(b,.125,.09,0,.19,0,L.metal[0],{n:12});disc(b,.078,.11,0,.19,0,L.glow,{n:10,glow:true})
  b.ring(.098,.018,0,.19,-.05,{c:DARK,m:4,n:12})
  for(const s of[-1,1]){b.tri([s*.12,.24,0],[s*.27,.3,0],[s*.12,.14,0],{c:L.pop});b.tri([s*.12,.14,.004],[s*.27,.3,.004],[s*.12,.24,.004],{c:L.pop})}},
 market(b,L){// scalloped parasol in alternating colours
  for(let i=0;i<10;i++){const a=i*tau/10,a2=a+tau/10,m=a+tau/20,P=(t,r,y)=>[r*sin(t),y,r*cos(t)],c=i&1?L.pop:L.wall[1]
   b.tri([0,.21,0],P(a2,.21,.08),P(a,.21,.08),{c});b.tri(P(a,.21,.08),P(a2,.21,.08),P(m,.2,.035),{c})
   b.tri([0,.09,0],P(a,.21,.08),P(a2,.21,.08),{c:L.seat[1]})}
  rod(b,[0,0,0],[0,.22,0],.022,L.metal[1]);b.ball(.055,0,.26,0,{c:L.metal[0],detail:0})},
 clock(b,L){rod(b,[0,0,0],[0,.08,0],.022,L.metal[1])
  b.at(0,.19,0,0,()=>{const n=9,v=[];for(let i=0;i<n;i++){const a=i*tau/n;v.push([.105*cos(a-.2),.105*sin(a-.2)],[.145*cos(a-.1),.145*sin(a-.1)],[.145*cos(a+.14),.145*sin(a+.14)],[.105*cos(a+.24),.105*sin(a+.24)])}
   b.slab(v,.05,0,0,0,{c:L.metal[0]});disc(b,.065,.06,0,0,0,L.seat[0],{n:10});disc(b,.022,.08,0,0,0,L.pop,{n:6})})},
 collect(b,L){// lobed lantern under a turned brass cap
  b.lathe([[.06,0],[.03,.04],[.04,.07]],0,0,0,{c:L.metal[0],n:8});b.lathe([[.04,.07],[.11,.11],[.12,.18],[.09,.24],[.04,.26]],0,0,0,{c:L.glow,n:6,glow:true})
  for(let i=0;i<6;i++){const a=i*tau/6,s=sin(a),k=cos(a);run(b,[[.04*s,.07,.04*k],[.123*s,.155,.123*k],[.04*s,.262,.04*k]],.009,L.metal[1],3)}
  b.lathe([[.085,.25],[.05,.28],[.015,.3],[.03,.33],[.001,.36]],0,0,0,{c:L.metal[0],n:8})},
 midway(b,L){b.cyl(.14,.09,0,.05,0,{c:L.seat[0],n:10});b.cyl(.15,.015,0,.102,0,{c:L.metal[0],n:10})
  b.lathe([[.155,.11],[.09,.19],[.02,.3]],0,0,0,{c:L.wall[2],n:10});b.ball(.035,0,.325,0,{c:L.glow,glow:true,gem:true})
  for(let i=0;i<8;i++){const a=i*tau/8+.2;b.ball(.026,.147*sin(a),.05,.147*cos(a),{c:L.glow,glow:true,gem:true})}},
 paper(b,L){rod(b,[0,0,0],[0,.09,0],.018,L.metal[1],4)
  // folded five-point star: ridges rise from the outline to the centre
  const P=star(5,.175,.075),y=.23,v=[]
  P.forEach((p,i)=>{const q=P[(i+1)%10],c=i&1?L.wall[2]:L.pop
   b.tri([0,y,-.05],[p[0],y+p[1],0],[q[0],y+q[1],0],{c});b.tri([0,y,.05],[q[0],y+q[1],0],[p[0],y+p[1],0],{c:i&1?L.pop:L.wall[2]})})},
 cloud(b,L){for(const [x,r,y]of[[0,.085,.06],[-.11,.062,.045],[.11,.062,.045]])b.ball(r,x,y,0,{c:L.seat[0],s:[1.05,.85,.8],detail:0})
  const v=[];for(let i=0;i<=9;i++){const a=.62+i*(tau-1.6)/9;v.push([.13*cos(a),.13*sin(a)])}
  for(let i=8;i>=1;i--){const a=.62+i*(tau-1.6)/9,k=1-.45*sin(PI*i/9);v.push([.13*cos(a)*k+.012*sin(PI*i/9),.13*sin(a)*k])}
  b.slab(v,.05,0,.25,0,{c:L.metal[0]})},
 orchard(b,L){b.lathe([[.025,0],[.09,.07],[.11,.15],[.075,.25],[.001,.34]],0,.015,0,{c:[L.leaf[2],mix(L.leaf[2],WHITE,.35)],n:7})
  b.cyl(.065,.03,0,.016,0,{c:L.metal[0],n:7})
  for(const s of[-1,1]){const p=[0,.03,0],q=[s*.13,.05,-.05],r=[s*.23,.21,0],t=[s*.1,.17,.04]
   quad(b,p,q,r,t,L.leaf[1]);quad(b,p,t,r,q,L.leaf[0])}},
 crew(b,L){C(b,.24,.07,.16,0,.035,0,L.metal[1]);C(b,.3,.17,.14,0,.155,0,L.seat[0],{r:.045});disc(b,.045,.16,0,.155,0,L.glow,{n:10,glow:true})
  C(b,.12,.05,.1,0,.265,0,L.pop,{r:.015})},
 under(b,L){// vault rib with a lamp hung in it
  const P=[];for(let i=0;i<=6;i++){const a=PI*i/6;P.push([-.17*cos(a),.1+.19*sin(a),0])}
  run(b,[[-.17,0,0],...P,[.17,0,0]],.028,L.metal[0],4);box(b,.4,.03,.09,0,.015,0,L.metal[1])
  b.lathe([[.001,.13],[.06,.15],[.07,.2],[.02,.24]],0,0,0,{c:L.glow,n:8,glow:true});rod(b,[0,.23,0],[0,.29,0],.012,L.metal[1],4)}
}
export const crest=(b,k,x,y,z,s=1,ry=0)=>b.at(x,y,z,ry,()=>CREST[k](b,LANDS[k]),s)

// ---------- part 1
function water(k){const L=LANDS[k];define('water_'+k,b=>{
 C(b,1.16,.1,.46,0,.05,0,BASE)
 // spine with the bottle filler, standing between the two bowls
 C(b,.34,1.26,.3,0,.73,.08,BODY,{r:.05,top:[.9,.92]});C(b,.4,.07,.36,0,1.39,.08,L.metal[0])
 face(b,.22,.34,0,1.14,-.076,DARK);b.lathe([[.001,1.005],[.055,1.02],[.055,1.15],[.022,1.215]],0,0,-.14,{c:'#bfeeff',n:6,glass:true});b.cyl(.052,.06,0,1.045,-.14,{c:WATER,n:6,open:true});C(b,.16,.05,.12,0,1.3,-.11,STEEL,{r:.012});b.cyl(.018,.05,0,1.255,-.14,{c:STEEL2,n:6})
 C(b,.24,.035,.12,0,.98,-.11,STEEL2,{r:.008});disc(b,.032,.02,0,.9,-.08,WATER,{n:8,glow:true})
 face(b,.3,.06,0,.78,-.085,L.seat[0]);face(b,.3,.018,0,.73,-.087,L.metal[0])
 for(const [s,h] of[[-1,.74],[1,.98]]){const x=s*.37
  b.cyl(.11,h-.21,x-s*.02,(h-.21)/2+.08,.07,{c:BODY2,n:6,r2:.085,open:true})
  b.lathe([[.07,h-.16],[.19,h-.08],[.215,h],[.19,h+.005],[.14,h-.045],[.02,h-.055]],x,0,-.02,{c:BODY,n:8})
  b.ring(.202,.014,x,h+.004,-.02,{c:L.metal[0],rx:PI/2,m:3,n:8});b.cyl(.135,.008,x,h-.042,-.02,{c:WATER,n:8})
  run(b,[[x,h-.02,.15],[x,h+.09,.14],[x,h+.09,.05]],.017,STEEL,5);b.ball(.03,x+s*.1,h+.02,.12,{c:L.seat[0],gem:true})
  box(b,.1,.08,.08,s*.19,h-.11,.02,L.metal[1])}
 crest(b,k,0,1.42,.08,1)})}

function wash(k){const L=LANDS[k];define('wash_'+k,b=>{
 C(b,1.56,.1,.4,0,.05,.06,BASE)
 C(b,1.6,.82,.1,0,1.02,.22,BODY,{r:.03})                                   // splashback
 face(b,1.5,.1,0,1.33,.167,L.seat[0]);face(b,1.5,.022,0,1.26,.166,L.metal[0])
 C(b,1.6,.05,.16,0,1.455,.2,L.metal[0])
 for(const x of[-.78,0,.78])C(b,.07,1.0,.14,x,.58,.2,x?L.metal[1]:BODY2)
 for(const [s,h] of[[-1,.68],[1,.9]]){const x=s*.4
  tub(b,x,h-.17,-.03,.52,.3,.7,.46,.17,BODY,mix(BODY2,WATER,.25),WHITE,.035)
  C(b,.1,h-.26,.1,x,(h-.26)/2+.09,.1,BODY2,{r:.03})
  run(b,[[x,h-.02,.17],[x,h+.19,.15],[x,h+.19,.02],[x,h+.14,0]],.019,STEEL,5)
  disc(b,.02,.02,x+s*.14,h+.1,.16,L.seat[0],{n:6})
  b.cyl(.03,.008,x,h-.132,-.03,{c:DARK,n:8})}
 // one soap pod between the basins, one drying hole above each
 C(b,.14,.2,.1,0,1.1,.12,L.seat[0],{r:.035});C(b,.06,.04,.08,0,.98,.11,STEEL,{r:.01});face(b,.05,.07,0,1.12,.067,L.pop)
 for(const s of[-1,1]){C(b,.24,.13,.14,s*.55,1.16,.11,STEEL,{r:.04,top:[.9,.75]});face(b,.17,.025,s*.55,1.115,.033,DARK);b.ball(.012,s*.55,1.185,.038,{c:WATER,glow:true,gem:true})}
 crest(b,k,0,1.48,.2,.9)})}

function tray(k){const L=LANDS[k];define('tray_'+k,b=>{
 C(b,1.6,.1,.65,0,.05,0,BASE)
 // left: open rack of returned trays; right: closed waste cabinet with a slot
 for(const x of[-.76,.04])for(const z of[-.28,.28])box(b,.07,1.2,.07,x,.7,z,BODY)
 face(b,.74,1.18,-.36,.7,.31,DARK);box(b,.74,1.18,.02,-.36,.7,.32,BODY2)
 for(let i=0;i<5;i++){const y=.27+i*.215
  for(const x of[-.72,0])box(b,.045,.022,.56,x,y,0,STEEL2)
  if(i<4){const c=i%2?L.seat[0]:L.pop,dz=[-.03,.01,-.06,.02][i];C(b,.66,.028,.5,-.36,y+.028,dz,c,{r:.008});C(b,.66,.03,.024,-.36,y+.045,dz-.25,mix(c,WHITE,.3),{r:.007})
   if(i===1){b.cyl(.045,.1,-.5,y+.09,dz-.1,{c:WHITE,n:7,r2:.055});C(b,.2,.045,.16,-.22,y+.065,dz-.08,CARD,{r:.015})}}}
 C(b,.72,1.2,.62,.43,.7,0,BODY,{r:.045})
 C(b,.5,.2,.04,.43,1.02,-.31,L.metal[0],{r:.012});face(b,.42,.12,.43,1.02,-.332,DARK)
 C(b,.46,.05,.07,.43,1.13,-.32,L.metal[1],{r:.012,rx:.35})
 face(b,.5,.52,.43,.5,-.312,BODY2);C(b,.03,.16,.025,.62,.52,-.32,STEEL,{r:.008});face(b,.5,.05,.43,.82,-.313,L.seat[0])
 // shared top with a lip, then the land's header
 C(b,1.64,.08,.69,0,1.34,0,L.metal[0]);C(b,1.56,.05,.6,0,1.405,0,BODY)
 C(b,.7,.17,.1,0,1.51,.18,L.seat[0],{r:.04});face(b,.52,.03,0,1.51,.127,L.metal[0])
 crest(b,k,0,1.595,.18,.78)})}

function clock(k){const L=LANDS[k];define('clock_'+k,b=>{
 b.lathe([[.27,0],[.28,.08],[.17,.14],[.12,.34],[.085,.42]],0,0,0,{c:BASE,n:8})
 b.lathe([[.072,.4],[.055,1.9],[.072,2.04]],0,0,0,{c:BODY,n:8})
 b.cyl(.09,.06,0,.95,0,{c:L.metal[0],n:8});b.lathe([[.07,1.98],[.12,2.04],[.06,2.1]],0,0,0,{c:L.metal[0],n:8})
 const Y=2.52,R=.4
 rod(b,[0,2.06,0],[0,2.14,0],.045,L.metal[1],6)
 for(const s of[-1,1])run(b,[[0,2.08,0],[s*.24,2.13,0],[s*.33,2.24,0]],.022,L.metal[1],4)
 disc(b,R+.015,.17,0,Y,0,L.seat[0],{n:20,open:true})
 for(const a of[0,PI])b.at(0,Y,0,a,()=>{
  b.lathe([[R+.015,.085],[R-.01,.125],[R-.055,.105]],0,0,0,{c:L.metal[0],n:20,rx:PI/2})
  fan(b,ngon(20,R-.05),0,0,-.1,WHITE)
  for(let i=0;i<12;i++){const t=i*tau/12,big=i%3===0,w=big?.017:.008,r0=big?.245:.275,r1=.318,u=[sin(t),cos(t)],n=[cos(t),-sin(t)]
   const P=(r,s)=>[u[0]*r+n[0]*w*s,u[1]*r+n[1]*w*s,-.103];quad(b,P(r0,-1),P(r0,1),P(r1,1),P(r1,-1),DARK)}
  const hand=(t,len,w,z,c)=>{const u=[sin(t),cos(t)],n=[cos(t),-sin(t)],P=(r,s)=>[u[0]*r+n[0]*s,u[1]*r+n[1]*s,z];quad(b,P(-.05,-w),P(-.05,w),P(len,w*.45),P(len,-w*.45),c)}
  hand((10+8/60)*tau/12,.18,.027,-.107,DARK);hand(8*tau/60,.285,.018,-.111,DARK)
  disc(b,.03,.02,0,0,.115,L.seat[0],{n:8})})
 b.cyl(.09,.06,0,Y+R+.035,0,{c:L.metal[0],n:8,r2:.06})
 crest(b,k,0,2.98,0,.9)})}

export const MAP_PANEL={w:1.44,h:1.2,y:1.56,z:-.041}
// Posts, frames and backs of boards are the land's wall colour one step darker, so they never stand pale in a view.
export const shade=c=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.72).toString(16).padStart(2,'0')).join('')
function map(k){const L=LANDS[k],FRAME=shade(L.wall[1]),BACK=shade(L.wall[0]);define('map_'+k,b=>{
 for(const s of[-1,1]){const x=s*.8
  C(b,.16,.09,.62,x,.045,0,BASE,{r:.025});C(b,.1,2.18,.11,x,1.17,.01,FRAME,{r:.025});C(b,.12,.06,.13,x,2.29,.01,L.metal[0])}
 C(b,1.56,1.34,.07,0,1.56,0,FRAME,{r:.02})
 // frame around the empty picture area
 const {w,h,y}=MAP_PANEL
 face(b,w,h,0,y,-.037,'#2b2740')
 rear(b,1.34,1.12,0,1.56,.037,BACK)
 // the back is seen too: an evening in this land (map-backs.mjs), or its crest in a ring of its metal
 if(!mapBack(b,k,1.56,.037)){b.ring(.3,.018,0,1.46,.055,{c:L.metal[0],m:4,n:24});crest(b,k,0,1.31,.07,1.15,PI)}
 for(const s of[-1,1]){C(b,w+.07,.035,.04,0,y+s*(h/2+.018),-.045,L.metal[0],{r:.008});C(b,.035,h,.04,s*(w/2+.018),y,-.045,L.metal[0],{r:.008})}
 C(b,1.6,.15,.1,0,2.31,0,L.seat[0],{r:.035});face(b,1.3,.025,0,2.31,-.052,L.metal[0])
 // tactile rail: sloped desk with a raised plan on it and a braille strip
 const tilt=.55,at=(u,v,lift)=>[u,.8+v*sin(tilt)+lift*cos(tilt),-.22+v*cos(tilt)-lift*sin(tilt)]
 C(b,1.5,.055,.36,0,.8,-.22,FRAME,{rx:tilt,r:.018})
 const pad=(u,v,w2,d2,c,t=.022)=>{const p=at(u,v,.032);C(b,w2,t,d2,...p,c,{rx:tilt,r:.006})}
 pad(0,-.155,1.46,.03,L.metal[0],.035);pad(-.42,.03,.34,.2,L.seat[0]);pad(.02,.06,.3,.13,L.seat[1]);pad(.42,.02,.36,.22,L.seat[0]);pad(0,-.07,1.1,.028,DARK,.018)
 pad(.02,-.11,.07,.05,RED,.03)
 for(const s of[-1,1])run(b,[[s*.74,.66,.0],[s*.74,.76,-.2]],.02,STEEL2,5)
 crest(b,k,0,2.185,0,.9)})}

export const ARM_PANEL={w:.86,h:.17,x:.66,y:0,z:-.031}
function post(k){const L=LANDS[k];define('post_'+k,b=>{
 b.lathe([[.22,0],[.23,.07],[.13,.13],[.1,.3],[.07,.38]],0,0,0,{c:BASE,n:8})
 b.lathe([[.058,.36],[.048,2.98],[.06,3.02]],0,0,0,{c:BODY,n:8})
 b.cyl(.075,.07,0,1.1,0,{c:L.seat[0],n:8});b.cyl(.064,.03,0,1.19,0,{c:L.metal[0],n:8})
 b.lathe([[.06,2.98],[.095,3.03],[.095,3.07],[.04,3.1]],0,0,0,{c:L.metal[0],n:8})
 crest(b,k,0,3.09,0,.82)})
 define('arm_'+k,b=>{
  // clamp collar, then a pointed blade with a trim edge
  b.cyl(.078,.27,0,0,0,{c:L.metal[0],n:6,open:true})
  const out=[[.06,-.13],[1.13,-.13],[1.31,0],[1.13,.13],[.06,.13]]
  b.slab(out,.055,0,0,0,{c:BODY})
  face(b,.86,.17,.66,0,-.029,'#2b2740');rear(b,.86,.17,.66,0,.029,'#2b2740')
  b.tri([1.12,-.11,-.03],[1.285,0,-.03],[1.12,.11,-.03],{c:L.seat[0]});b.tri([1.12,-.11,.03],[1.12,.11,.03],[1.285,0,.03],{c:L.seat[0]})
  box(b,1.07,.018,.07,.6,.13,0,L.seat[0])
 },{ground:false})}

function safety(k,aed){const L=LANDS[k];define((aed?'aed_':'safety_')+k,b=>{
 C(b,.95,.1,.32,0,.05,0,BASE)
 C(b,.91,1.64,.22,0,.92,.045,BODY,{r:.03})
 for(const x of[-.455,.455,.02])C(b,.045,1.62,.1,x,.92,-.1,BODY,{r:.012})
 C(b,.95,.08,.32,0,1.78,0,L.metal[0]);C(b,.91,.11,.27,0,1.875,.01,BODY2,{r:.035})
 face(b,.8,.045,0,1.875,-.127,L.seat[0])
 // The back says what the front holds: a panel in the land's colour, a red extinguisher badge over a green aid badge.
 b.at(0,0,0,PI,()=>{const z=-.162
  face(b,.8,1.46,0,.92,z+.004,L.metal[0]);face(b,.75,1.41,0,.92,z,L.wall[0]);face(b,.75,.3,0,.36,z-.002,L.seat[0]);for(let i=0;i<4;i++)face(b,.5,.018,0,.29+i*.05,z-.004,DARK)
  disc(b,.235,.03,0,1.3,z-.012,WHITE,{n:20});disc(b,.21,.034,0,1.3,z-.014,RED,{n:20})
  fan(b,[[-.055,-.13],[.055,-.13],[.055,.04],[.035,.075],[-.035,.075],[-.055,.04]],0,1.3,z-.034,WHITE);face(b,.04,.035,0,1.39,z-.034,WHITE);fan(b,[[-.03,.1],[.09,.115],[.09,.135],[-.03,.125]],0,1.3,z-.034,WHITE);face(b,.022,.12,.088,1.335,z-.034,WHITE);face(b,.115,.028,0,1.25,z-.036,RED)
  disc(b,.165,.03,0,.76,z-.012,WHITE,{n:18});disc(b,.145,.034,0,.76,z-.014,GREEN,{n:18})
  if(aed){fan(b,[[0,-.085],[-.085,.0],[-.08,.05],[-.045,.07],[0,.035],[.045,.07],[.08,.05],[.085,.0]],0,.76,z-.034,WHITE);fan(b,[[.014,.045],[-.03,-.012],[.002,-.012],[-.012,-.06],[.034,.006],[.002,.006]],0,.76,z-.036,GREEN)}
  else for(const[dx,dy]of[[0,1],[0,-1],[1,0],[-1,0]])fan(b,[[dx*.016,dy*.016],[dx*.046+dy*.027,dy*.046+dx*.027],[dx*.084,dy*.084],[dx*.046-dy*.027,dy*.046-dx*.027]],0,.76,z-.034,WHITE)})
 // left bay: extinguisher behind glass
 face(b,.4,1.2,-.215,.89,-.067,RED2)
 C(b,.44,.06,.1,-.215,1.52,-.1,RED,{r:.015});C(b,.44,.12,.1,-.215,.24,-.1,RED,{r:.02})
 b.lathe([[.001,.32],[.1,.33],[.105,.4],[.105,.98],[.085,1.07],[.035,1.11],[.032,1.17]],-.215,0,-.09,{c:RED,n:10})
 b.cyl(.108,.14,-.215,.72,-.09,{c:WHITE,n:10,open:true});C(b,.07,.07,.07,-.215,1.2,-.09,DARK);C(b,.14,.025,.035,-.17,1.255,-.09,STEEL,{r:.006})
 run(b,[[-.245,1.19,-.11],[-.34,1.08,-.14],[-.345,.82,-.15],[-.3,.66,-.18]],.016,DARK,4)
 b.box(.39,1.19,.012,-.215,.89,-.145,{c:'#bfe8ff',glass:true})
 b.tri([-.38,1.1,-.153],[-.37,1.24,-.153],[-.27,1.43,-.153],{c:WHITE,glass:true})
 C(b,.028,.2,.035,-.05,.9,-.165,STEEL,{r:.008})
 // right bay: green aid box (or heart-restarter) over a call point
 if(aed){C(b,.34,.36,.12,.235,1.3,-.11,GREEN,{r:.05});C(b,.2,.055,.06,.235,1.5,-.11,DARK,{r:.015})
  fan(b,ngon(4,.11),.235,1.3,-.173,WHITE);const P=[[-.085,0],[-.035,0],[-.012,.06],[.018,-.055],[.038,0],[.085,0]]
  for(let i=1;i<P.length;i++){const[a,c]=P[i-1],[d,e]=P[i];quad(b,[.235+a,1.29+c,-.176],[.235+d,1.29+e,-.176],[.235+d,1.312+e,-.176],[.235+a,1.312+c,-.176],RED)}
  disc(b,.018,.02,.36,1.44,-.17,'#8dffb0',{n:6,glow:true})}
 else{C(b,.34,.34,.11,.235,1.3,-.105,GREEN,{r:.035});C(b,.18,.05,.06,.235,1.49,-.11,DARK,{r:.015})
  // four-petal aid mark, our own
  for(const[dx,dy]of[[0,1],[0,-1],[1,0],[-1,0]])fan(b,[[dx*.02,dy*.02],[dx*.06+dy*.035,dy*.06+dx*.035],[dx*.11,dy*.11],[dx*.06-dy*.035,dy*.06-dx*.035]],.235,1.3,-.163,WHITE)}
 C(b,.3,.42,.06,.235,.74,-.085,YELLOW,{r:.025})
 disc(b,.085,.04,.235,.8,-.13,DARK,{n:10});disc(b,.062,.05,.235,.8,-.145,RED,{n:10})
 for(let i=0;i<3;i++)face(b,.19,.016,.235,.66-i*.033,-.118,DARK)
 face(b,.34,.04,.235,.3,-.067,GREEN)
 b.ball(.032,.235,.99,-.085,{c:'#ff8a5c',glow:true,gem:true})
 crest(b,k,0,1.93,.02,.75)})}

// Indoors a bay is as deep as the plan says, 1.8 m. The long one is for the car park (star).
function cartbay(k){const L=LANDS[k],D=k==='star'?2.2:.85,ends=k==='star'?[-D,0,D-.02]:[-D,D-.02];define('cartbay_'+k,b=>{
 for(const s of[-1,1]){const x=s*1.14
  for(const z of ends){C(b,.14,.05,.18,x,.025,z,BASE,{r:.015});C(b,.075,.93,.075,x,.5,z,BODY,{r:.018});C(b,.095,.05,.095,x,.985,z,L.metal[0],{r:.012})}
  rod(b,[x,.9,-D],[x,.9,D-.02],.034,L.metal[0],6);rod(b,[x,.45,-D],[x,.45,D-.02],.028,STEEL,5)
  C(b,.09,.07,2*D+.05,s*1.04,.035,-.01,YELLOW,{r:.02})
  // tall rear posts carry the header
  C(b,.11,2.3,.11,x,1.15,D+.04,BODY,{r:.028})}
 C(b,2.45,.3,.1,0,2.17,D+.04,L.seat[0],{r:.045});C(b,2.5,.06,.15,0,2.35,D+.04,L.metal[0]);face(b,1.9,.028,0,2.07,D-.013,L.metal[0])
 // cart pictogram: no words
 fan(b,[[-.14,.06],[-.09,-.05],[.1,-.05],[.14,.06]],-.02,2.19,D-.014,WHITE);for(const x of[-.09,.06])fan(b,ngon(6,.025),x,2.11,D-.015,WHITE)
 rod(b,[-1.14,.55,D],[1.14,.55,D],.05,DARK,6)
 crest(b,k,0,2.38,D+.04,1.1)})}

function bell(k){const L=LANDS[k];define('bell_'+k,b=>{
 b.lathe([[.19,0],[.2,.05],[.08,.1],[.055,.2]],0,0,0,{c:BASE,n:8})
 b.lathe([[.045,.18],[.036,.96],[.05,1.0]],0,0,0,{c:BODY,n:8})
 b.cyl(.055,.05,0,.62,0,{c:L.seat[0],n:8})
 b.lathe([[.06,.98],[.17,1.02],[.175,1.055],[.001,1.055]],0,0,0,{c:L.metal[1],n:10})
 b.lathe([[.145,1.055],[.14,1.1],[.11,1.165],[.05,1.205],[.001,1.21]],0,0,0,{c:[L.metal[0],mix(L.metal[0],WHITE,.35)],n:12})
 b.ring(.142,.01,0,1.062,0,{c:L.seat[0],rx:PI/2,m:3,n:12})
 b.cyl(.018,.04,0,1.225,0,{c:STEEL,n:6});b.ball(.032,0,1.255,0,{c:L.seat[0],detail:0})
 // little hanging tag with the land's crest
 C(b,.2,.2,.035,0,.8,-.055,BODY,{r:.02});b.at(0,.725,-.085,0,()=>CREST[k](b,L),.42)})}

// The land's light switch, on the wall by a staff door: one big lever, a row of lamps that say what is awake.
function lightSwitch(k){const L=LANDS[k];define('switch_'+k,b=>{
 for(const x of[-.17,.17]){rod(b,[x,0,-.045],[x,2.55,-.045],.022,STEEL2,6);for(const y of[.35,2.2])C(b,.09,.04,.07,x,y,-.035,DARK,{r:.01})}
 C(b,.66,1.02,.05,0,1.34,-.03,BASE,{r:.02});C(b,.58,.94,.15,0,1.34,-.115,BODY,{r:.045})
 C(b,.62,.07,.2,0,1.85,-.11,L.metal[0],{r:.02});C(b,.5,.07,.03,0,1.745,-.195,L.seat[0],{r:.01})
 for(let i=0;i<5;i++)disc(b,.026,.03,-.18+i*.09,1.745,-.215,L.glow,{n:8,glow:true})
 // the quadrant the lever runs in, with a sun at the top and a moon at the bottom
 C(b,.4,.6,.03,0,1.35,-.195,L.wall[0],{r:.012})
 for(let i=0;i<9;i++){const a=-1.05+i*.2625;quad(b,[.07+.15*cos(a)-.02,1.35+.2*sin(a)-.008,-.212],[.07+.15*cos(a)+.02,1.35+.2*sin(a)-.008,-.212],[.07+.15*cos(a)+.02,1.35+.2*sin(a)+.008,-.212],[.07+.15*cos(a)-.02,1.35+.2*sin(a)+.008,-.212],i>5?L.glow:STEEL,{glow:i>5})}
 fan(b,star(8,.055,.032),-.1,1.57,-.212,L.glow,{glow:true});fan(b,ngon(10,.045),-.1,1.14,-.212,PALE);fan(b,ngon(10,.038),-.082,1.152,-.2125,L.wall[0])
 disc(b,.07,.06,-.02,1.35,-.22,L.metal[1],{n:10});disc(b,.035,.08,-.02,1.35,-.235,L.metal[0],{n:8})
 rod(b,[-.02,1.35,-.25],[.13,1.56,-.31],.02,STEEL,6);b.ball(.05,.15,1.585,-.318,{c:L.pop})
 for(let i=0;i<5;i++)quad(b,[-.27+i*.115,.905,-.193],[-.22+i*.115,.905,-.193],[-.19+i*.115,.955,-.193],[-.24+i*.115,.955,-.193],YELLOW)
 crest(b,k,0,1.885,-.09,.62)})}

export const USE_LANDS=['water','wash','tray','clock','map','post','arm','safety','aed','cartbay','bell','switch']
for(const k of Object.keys(LANDS)){water(k);wash(k);tray(k);clock(k);map(k);post(k);safety(k);safety(k,true);cartbay(k);bell(k);lightSwitch(k)}

// ---------- part 2: crew tools and stock flow
// guest hover cart: nose south, handle north. lite leaves off the small parts for the nested row.
function hoverCart(b,lite){
 // skirted hover pods under a Y-shaped spine, no wheels
 for(const [x,z] of[[-.23,-.3],[.23,-.3],[-.25,.34],[.25,.34]]){
  b.lathe(lite?[[.07,.075],[.11,.095],[.03,.165]]:[[.07,.075],[.11,.095],[.085,.14],[.03,.165]],x,0,z,{c:BLUE,n:lite?6:10})
  b.cyl(.068,.012,x,.07,z,{c:'#7ef3ff',glow:true,n:lite?6:10,open:lite})
  rod(b,[x,.15,z],[x*.79,.26,z*.77],.025,STEEL2,4)}
 for(const s of[-1,1]){run(b,[[s*.17,.25,-.26],[s*.2,.25,.27],[s*.29,.98,.47]],.024,STEEL,lite?4:6)
  if(!lite)rod(b,[s*.17,.25,-.26],[s*.2,.52,-.3],.018,STEEL,4)}
 if(!lite){rod(b,[-.17,.25,-.26],[.17,.25,-.26],.02,STEEL2,4);rod(b,[-.2,.25,.27],[.2,.25,.27],.02,STEEL2,4)}
 // basket
 tub(b,0,.5,.0,.44,.56,.62,.82,.36,TEAL,TEAL2,PALE,.028)
 if(!lite){for(const x of[-.15,0,.15])quad(b,[x-.035,.57,-.308],[x+.035,.57,-.308],[x+.045,.78,-.382],[x-.045,.78,-.382],DARK)
  for(const s of[-1,1])for(const z of[-.18,.03,.24])quad(b,[s*.234,.57,z-s*.06],[s*.234,.57,z+s*.06],[s*.3,.79,z+s*.07],[s*.3,.79,z-s*.07],DARK)
  rimRect(b,.63,.83,0,.865,0,.022,PALE,5)
  C(b,.5,.035,.18,0,.9,.31,ORANGE,{rx:-.25,r:.012})
  C(b,.46,.03,.5,0,.29,0,SLATE,{r:.01})}
 rod(b,[-.31,.99,.48],[.31,.99,.48],.022,STEEL,lite?4:6);rod(b,[-.19,.99,.48],[.19,.99,.48],.034,ORANGE,lite?4:7)
 if(!lite)for(const s of[-1,1])C(b,.06,.075,.075,s*.3,.99,.48,ORANGE,{r:.018})
}
const TOOLS={
 cart:b=>hoverCart(b),
 cartrow:b=>{for(let i=0;i<6;i++)b.at(0,0,-.75+i*.3,0,()=>hoverCart(b,true))},
 basketstack:b=>{
  C(b,.56,.06,.42,0,.1,0,SLATE,{r:.02});for(const x of[-.23,.23])for(const z of[-.16,.16])wheel(b,x,z,.035,.03)
  for(let i=0;i<6;i++){const y=.14+i*.085;tub(b,0,y,0,.34,.24,.48,.34,.19,i%2?TEAL:ORANGE,i%2?TEAL2:ORANGE2,PALE,.016)}
  for(const s of[-1,1])run(b,[[-.17,.74,s*.168],[-.12,.9,s*.03],[.12,.9,s*.03],[.17,.74,s*.168]],.015,DARK,5)
 },
 pickcart:b=>{
  for(const x of[-.3,.3])for(const z of[-.42,.42])caster(b,x,z,.065,.17)
  for(const y of[.2,.68]){C(b,.68,.04,.98,0,y,0,SLATE,{r:.012})}
  for(const x of[-.33,.33])for(const z of[-.47,.47])box(b,.04,.99,.04,x,.66,z,ORANGE)
  for(const x of[-.33,.33]){rod(b,[x,1.14,-.47],[x,1.14,.47],.022,ORANGE,5);rod(b,[x,.45,-.47],[x,.95,.47],.012,STEEL2,4)}
  const cols=[TEAL,AMBER,PINK,VIOLET]
  let i=0;for(const y of[.225,.705])for(const z of[-.23,.23]){const c=cols[i++]
   tub(b,0,y,z,.5,.37,.6,.43,.28,c,mix(c,DARK,.45),mix(c,WHITE,.35),.022)
   // order light on a tab at the open side
   C(b,.035,.07,.09,.335,y+.3,z,DARK,{r:.01});b.ball(.028,.358,y+.3,z,{c:i%2?'#7dff9a':'#ffd24a',glow:true,gem:true})
   face(b,.2,.09,0,y+.13,z-.212,WHITE)
   if(i===1||i===4)carton(b,.2,.12,.16,-.1,y+.03,z,{label:false})}
  run(b,[[-.33,1.14,.47],[-.31,1.18,.55],[.31,1.18,.55],[.33,1.14,.47]],.022,STEEL,6);rod(b,[-.2,1.18,.55],[.2,1.18,.55],.032,DARK,6)
  rod(b,[.14,1.18,.55],[.14,1.3,.53],.016,STEEL2,5);C(b,.13,.2,.045,.14,1.38,.52,NAVY,{rx:-.3,r:.014});C(b,.1,.13,.01,.14,1.392,.551,'#8fe9ff',{rx:-.3,r:.002})
  C(b,.1,.13,.008,.14,1.372,.49,DARK,{rx:-.3,r:.002})
 },
 tote:b=>{
  tub(b,0,0,0,.48,.34,.6,.42,.3,ORANGE,ORANGE2,PALE,.025);rimRect(b,.615,.435,0,.3,0,.018,mix(ORANGE,WHITE,.3),4)
  for(const x of[-.17,.17])quad(b,[x-.022,.03,-.177],[x+.022,.03,-.177],[x+.022,.26,-.212],[x-.022,.26,-.212],ORANGE2)
  C(b,.2,.11,.02,0,.15,-.2,WHITE,{rx:-.13,r:.006});for(let i=0;i<5;i++)face(b,.012,.04,-.05+i*.025,.14,-.214,DARK)
  for(const s of[-1,1])C(b,.02,.06,.16,s*.295,.23,0,DARK,{r:.008})
 },
 totestack:b=>{
  [TEAL,TEAL,ORANGE,TEAL,AMBER].forEach((c,i)=>b.at(i%2*.02-.01,i*.245,0,[0,.03,-.04,.02,.09][i],()=>{
   tub(b,0,0,0,.5,.34,.58,.41,.23,c,mix(c,DARK,.4),mix(c,WHITE,.3),.022)
   C(b,.61,.035,.44,0,.235,0,i===4?SLATE:mix(c,DARK,.25),{r:.012});face(b,.16,.08,0,.12,-.2,WHITE)
   for(const s of[-1,1])face(b,.09,.03,s*.17,.17,-.205,DARK)}))
 },
 restock:b=>{
  for(const x of[-.64,.64])for(const z of[-.22,.22])caster(b,x,z,.08,.21)
  C(b,1.6,.08,.62,0,.25,0,BLUE,{r:.025});C(b,1.52,.012,.54,0,.295,0,SLATE,{r:.004})
  for(const z of[-.31,.31])C(b,1.62,.05,.05,0,.25,z,DARK,{r:.016})
  run(b,[[-.78,.27,-.27],[-.83,1.05,-.27],[-.83,1.05,.27],[-.78,.27,.27]],.028,ORANGE,6);rod(b,[-.815,.68,-.27],[-.815,.68,.27],.018,ORANGE,5);rod(b,[-.83,1.05,-.17],[-.83,1.05,.17],.042,DARK,6)
  rod(b,[.76,.27,-.27],[.78,.55,-.27],.022,ORANGE,5);rod(b,[.76,.27,.27],[.78,.55,.27],.022,ORANGE,5);rod(b,[.78,.55,-.27],[.78,.55,.27],.022,ORANGE,5)
  carton(b,.56,.38,.5,-.4,.3,0);carton(b,.42,.3,.46,.12,.3,.02,{ry:.05,c:CARD2});carton(b,.36,.24,.4,.54,.3,-.04,{ry:-.1})
  carton(b,.4,.28,.38,-.44,.68,.03,{ry:.12,c:CARD2});carton(b,.34,.2,.34,.1,.6,0,{ry:-.15})
 },
 rollcage:b=>{
  for(const x of[-.35,.35])for(const z of[-.29,.29])caster(b,x,z,.06,.16)
  C(b,.82,.06,.7,0,.19,0,SLATE,{r:.018})
  for(const x of[-.385,.385]){for(const z of[-.32,.32])rod(b,[x,.2,z],[x,1.7,z],.022,STEEL,6)
   for(const y of[.62,1.14,1.69])rod(b,[x,y,-.32],[x,y,.32],.016,STEEL,4)
   for(const z of[-.11,.11])rod(b,[x,.2,z],[x,1.69,z],.009,STEEL2,4)}
  for(const y of[.62,1.14,1.69])rod(b,[-.385,y,.32],[.385,y,.32],.016,STEEL,4)
  for(const x of[-.2,0,.2])rod(b,[x,.2,.32],[x,1.69,.32],.009,STEEL2,4)
  rod(b,[-.385,1.14,-.32],[.385,.62,-.32],.012,ORANGE,4)
  carton(b,.38,.34,.5,-.18,.22,0);carton(b,.34,.42,.48,.19,.22,.02,{c:CARD2});carton(b,.44,.3,.46,-.12,.56,.02,{ry:.06,c:CARD2});carton(b,.3,.26,.4,.2,.64,.03,{ry:-.12});carton(b,.4,.3,.42,.05,.9,.04,{ry:.09})
  C(b,.22,.14,.02,.2,1.5,-.34,YELLOW,{r:.01})
 },
 palletempty:b=>pallet(b),
 pallet_a:b=>{pallet(b)
  // tall neat cube, fully wrapped
  for(let j=0;j<3;j++)for(const x of[-.285,.285])carton(b,.55,.4,.9,x,.15+j*.403,0,{c:(j+(x>0))%2?CARD2:CARD,label:j<2})
  wrap(b,1.17,.96,.16,1.33);for(const x of[-.3,.3]){box(b,.05,1.22,.01,x,.76,-.482,BLUE);box(b,.05,.01,.97,x,1.366,0,BLUE);box(b,.05,1.22,.01,x,.76,.482,BLUE)}
  C(b,.22,.16,.012,.32,1.05,-.49,YELLOW,{r:.004})},
 pallet_b:b=>{pallet(b)
  // two tiers of round drums with a board between
  for(let j=0;j<2;j++){const y=.15+j*.47
   for(const x of[-.37,0,.37])for(const z of[-.23,.23]){if(j&&x===.37)continue
    b.lathe([[.155,0],[.175,.05],[.175,.37],[.15,.42],[.001,.42]],x,y,z,{c:j?TEAL:BLUE,n:8});b.cyl(.182,.035,x,y+.21,z,{c:PALE,n:8,open:true})}
   C(b,1.16,.03,.94,0,y+.443,0,CARD2,{r:.008})}
  for(const x of[-.555,.555])for(const z of[-.425,.425])C(b,.05,.95,.05,x,.625,z,PALE,{r:.01})
  for(const y of[.4,.9])run(b,[[-.575,y,-.45],[.575,y,-.45],[.575,y,.45],[-.575,y,.45],[-.575,y,-.45]],.016,YELLOW,4)},
 pallet_c:b=>{pallet(b)
  // stepped mixed load: cartons low at one side, sacks on top
  carton(b,.6,.42,.92,-.27,.15,0);carton(b,.52,.3,.45,.31,.15,-.23,{c:CARD2});carton(b,.52,.3,.45,.31,.15,.23)
  carton(b,.5,.34,.44,.3,.45,.2,{ry:.04,c:CARD2});carton(b,.54,.32,.5,-.28,.57,.06,{ry:-.05,c:CARD2})
  for(const[x,y,z,r]of[[-.3,.99,.02,.15],[.0,.52,-.22,1.5]]){b.at(x,y,z,r,()=>{C(b,.46,.17,.32,0,0,0,PALE,{r:.07});face(b,.14,.08,0,0,-.162,TEAL)})}
  // two ratchet straps over the top of the load
  for(const x of[-.34,.34]){const h=x<0?1.085:.8;run(b,[[x,.14,-.49],[x,.58,-.475],[x,h,-.24],[x,h,.27],[x,.58,.475],[x,.14,.49]],.018,BLUE,4);C(b,.08,.1,.035,x,.36,-.49,YELLOW,{r:.01})}},
 pallettruck:b=>{
  // forks run south from the pump head
  for(const x of[-.22,.22]){C(b,.17,.065,1.15,x,.11,-.2,ORANGE,{r:.022});C(b,.15,.035,.12,x,.09,-.81,ORANGE2,{r:.012})
   b.cyl(.04,.12,x,.04,-.66,{c:DARK,rz:PI/2,n:8})}
  C(b,.62,.22,.12,0,.2,.42,ORANGE,{r:.035});C(b,.62,.05,.14,0,.33,.42,DARK,{r:.015})
  b.cyl(.085,.32,0,.42,.53,{c:ORANGE,n:10});b.cyl(.045,.14,0,.64,.53,{c:STEEL,n:8})
  for(const x of[-.075,.075])b.cyl(.095,.05,x,.095,.56,{c:DARK,rz:PI/2,n:10});b.cyl(.045,.22,0,.095,.56,{c:STEEL2,rz:PI/2,n:8})
  C(b,.1,.14,.08,0,.2,.54,STEEL2,{r:.02})
  rod(b,[0,.68,.53],[0,1.16,.73],.028,SLATE,8)
  run(b,[[0,1.14,.72],[-.19,1.17,.73],[-.19,1.33,.8],[.19,1.33,.8],[.19,1.17,.73],[0,1.14,.72]],.024,DARK,6)
  rod(b,[-.07,1.22,.755],[.07,1.22,.755],.014,YELLOW,5)},
 cartonstack:b=>{
  carton(b,.6,.4,.46,-.2,0,0,{ry:.04});carton(b,.48,.34,.44,.36,0,.03,{ry:-.08,c:CARD2});carton(b,.5,.34,.42,-.18,.4,.01,{ry:-.1,c:CARD2})
  carton(b,.36,.28,.36,.33,.34,0,{ry:.16});carton(b,.32,.24,.3,-.14,.74,.02,{ry:.22});carton(b,.28,.18,.26,.5,0,-.36,{ry:-.4})},
 bale:b=>{
  for(const x of[-.34,.34])C(b,.14,.08,.72,x,.04,0,WOOD2,{r:.012})
  // squashed layers, each a little out of line
  for(let i=0;i<6;i++)C(b,1.02+[.0,.04,-.02,.03,-.01,.01][i],.118,.74+[.02,-.01,.03,0,.02,-.02][i],[0,.015,-.012,.01,-.008,.005][i],.14+i*.117,0,i%2?CARD2:CARD,{r:.03})
  for(const x of[-.28,0,.28])run(b,[[x,.09,-.385],[x,.79,-.385],[x,.79,.385],[x,.09,.385]],.011,DARK,4)
  for(const[x,y]of[[-.4,.3],[.16,.55],[.38,.24]])face(b,.14,.022,x,y,-.392,TAPE)},
 baler:b=>{
  C(b,1.36,.12,.9,0,.06,0,SLATE2,{r:.03})
  for(const x of[-.6,.6]){C(b,.16,2.0,.8,x,1.1,.02,BLUE,{r:.035});for(const y of[.35,.9,1.55])face(b,.11,.035,x,y,-.384,PALE)}
  C(b,1.06,.86,.06,0,1.14-.57,.38,BLUE,{r:.015});C(b,1.06,.72,.06,0,1.36,.38,SLATE2,{r:.015})
  // lower door with slots over the bale, open mouth above
  C(b,1.04,.82,.09,0,.55,-.34,ORANGE,{r:.03});for(const x of[-.3,0,.3])face(b,.09,.52,x,.55,-.387,DARK)
  for(const x of[-.3,0,.3])face(b,.07,.14,x,.55,-.39,CARD2)
  C(b,1.08,.09,.14,0,1.01,-.33,YELLOW,{r:.025});for(let i=0;i<5;i++)quad(b,[-.45+i*.2,.97,-.402],[-.37+i*.2,.97,-.402],[-.31+i*.2,1.05,-.402],[-.39+i*.2,1.05,-.402],DARK)
  C(b,.7,.05,.5,0,1.18,.0,STEEL2,{r:.012});carton(b,.34,.16,.3,-.12,1.2,-.04,{ry:.3});C(b,.5,.02,.34,.16,1.23,.08,CARD2,{rz:.14,r:.006})
  C(b,1.0,.1,.62,0,1.64,.04,STEEL,{r:.025});b.cyl(.075,.34,0,1.86,.04,{c:STEEL2,n:10})
  C(b,1.42,.2,.88,0,2.14,.02,BLUE,{r:.05});b.cyl(.14,.2,0,2.33,.04,{c:ORANGE,n:10});b.cyl(.09,.05,0,2.45,.04,{c:DARK,n:8})
  run(b,[[.14,2.34,.04],[.44,2.4,.04],[.5,2.22,.1]],.022,DARK,5)
  C(b,.22,.38,.14,.6,1.35,-.42,YELLOW,{r:.03});disc(b,.045,.04,.6,1.43,-.5,RED,{n:8});b.ball(.025,.56,1.28,-.49,{c:'#7dff9a',glow:true,gem:true});b.ball(.025,.64,1.28,-.49,{c:'#ffd24a',glow:true,gem:true})
  run(b,[[-.52,1.05,-.4],[-.52,1.55,-.4],[.42,1.55,-.4],[.45,1.3,-.4]],.02,STEEL,5)},
 mopset:b=>{
  for(const x of[-.2,.2])for(const z of[-.14,.14])wheel(b,x,z,.035,.03)
  tub(b,0,.075,0,.4,.3,.5,.36,.28,YELLOW,SLATE,mix(YELLOW,WHITE,.3),.025)
  b.tri([-.21,.29,-.14],[.21,.29,-.14],[.21,.29,.14],[-.21,.29,-.14],[.21,.29,.14],[-.21,.29,.14],{c:'#6fc6d8'})
  // wringer on one end
  C(b,.22,.17,.3,.14,.42,0,SLATE,{r:.03});for(let i=0;i<3;i++)face(b,.14,.018,.14,.38+i*.045,-.152,DARK);run(b,[[.22,.48,.1],[.34,.74,.1]],.016,STEEL,5);rod(b,[.34,.74,.05],[.34,.74,.15],.024,DARK,6)
  const mop=(x0,x1,z,c)=>{rod(b,[x0,.2,z],[x1,1.45,z+.06],.017,WOOD,6);rod(b,[x1*.99,1.38,z+.057],[x1,1.47,z+.062],.024,c,6)
   for(let i=0;i<5;i++)rod(b,[x0,.36,z],[x0-.07+i*.035,.2,z+(i%2?.05:-.05)],.022,PALE,4)
   b.cyl(.04,.07,x0+(x1-x0)*.13,.36,z,{c,n:8})}
  mop(-.1,-.27,-.02,TEAL);mop(.0,-.06,.08,PINK)},
 wetsign:b=>{
  const h=.66,d=.2
  for(const s of[1,-1])b.at(0,0,0,s>0?0:PI,()=>{
   // one leaf: two legs and a panel, leaning in to the hinge
   const P=(x,t,o=0)=>[x,h*t,-d*(1-t)-o]
   const lf=(a,c2,d2,e,col,o=0)=>quad(b,P(a[0],a[1],o),P(c2[0],c2[1],o),P(d2[0],d2[1],o),P(e[0],e[1],o),col)
   lf([-.17,.2],[.17,.2],[.13,.93],[-.13,.93],YELLOW);lf([-.13,.93],[.13,.93],[.17,.2],[-.17,.2],mix(YELLOW,DARK,.35),-.012)
   for(const x of[-1,1]){rod(b,P(x*.2,0),P(x*.13,.97),.024,YELLOW,5);C(b,.07,.025,.07,x*.198,.013,-d+.008,DARK,{r:.008})}
   // warning triangle with a slipping wave
   b.tri(P(-.11,.45,.004),P(.11,.45,.004),P(0,.82,.004),{c:DARK})
   for(let i=0;i<3;i++){const x=-.055+i*.037,u=i%2?.035:0;lf([x,.51+u],[x+.037,.545-u],[x+.037,.575-u],[x,.54+u],YELLOW,.008)}
   lf([-.11,.29],[.11,.29],[.11,.35],[-.11,.35],DARK,.004)})
  rod(b,[-.13,h*.965,0],[.13,h*.965,0],.022,DARK,6)},
 cleancart:b=>{
  for(const x of[-.34,.34])for(const z of[-.22,.22])caster(b,x,z,.06,.15)
  for(const y of[.17,.55,.93])C(b,.6,.045,.54,-.1,y,0,SLATE,{r:.014})
  for(const x of[-.38,.18])for(const z of[-.25,.25])box(b,.035,.82,.035,x,.56,z,STEEL)
  C(b,.22,.06,.56,.36,.17,0,SLATE,{r:.014})
  // refuse sack in a hoop on one side
  b.lathe([[.001,.2],[.12,.22],[.17,.45],[.15,.75],[.19,.9]],.39,0,0,{c:[NAVY,BLUE],n:8});b.ring(.19,.018,.39,.9,0,{c:ORANGE,rx:PI/2,m:4,n:12});rod(b,[.18,.9,0],[.21,.9,0],.018,STEEL,4)
  for(const[x,c,h]of[[-.3,TEAL,.22],[-.17,PINK,.18],[-.05,AMBER,.25]]){b.lathe([[.045,0],[.05,h*.7],[.018,h*.88],[.018,h]],x,.955,-.1,{c,n:7});C(b,.075,.035,.035,x+.02,.955+h+.01,-.1,DARK,{r:.008})}
  tub(b,-.1,.955,.12,.42,.18,.46,.22,.1,ORANGE,ORANGE2,PALE,.015)
  for(const[x,y,c]of[[-.22,.575,TAPE],[.02,.575,PALE]]){C(b,.2,.1,.36,x,y+.05,0,c,{r:.03});C(b,.18,.07,.34,x,y+.135,0,c,{r:.028})}
  C(b,.26,.26,.36,-.2,.32,0,YELLOW,{r:.04});C(b,.2,.2,.3,.07,.29,0,TEAL,{r:.04})
  run(b,[[-.38,.93,-.25],[-.48,1.02,-.25],[-.48,1.02,.25],[-.38,.93,.25]],.022,ORANGE,6)
  rod(b,[.16,.2,.29],[.1,1.5,.3],.015,WOOD,5);C(b,.2,.1,.05,.165,.2,.3,PALE,{r:.025});C(b,.05,.05,.07,.12,.93,.28,DARK)},
 stepladder:b=>{
  const top=1.0,zf=-.34,zb=.34
  for(const s of[-1,1]){rod(b,[s*.27,.02,zf],[s*.19,top,-.06],.028,ORANGE,6);rod(b,[s*.27,.02,zb],[s*.19,top,.06],.022,STEEL,6)
   C(b,.085,.045,.1,s*.27,.022,zf,DARK,{r:.012});C(b,.075,.04,.09,s*.27,.02,zb,DARK,{r:.012})
   run(b,[[s*.19,top,-.06],[s*.17,1.42,.02],[s*.17,1.42,.07]],.022,ORANGE,6)
   rod(b,[s*.232,.5,-.205],[s*.232,.5,.205],.011,STEEL2,4)}
  for(let i=1;i<4;i++){const t=i*.25,y=.02+(top-.02)*t,w=.54-.16*t,z=zf+(-.06-zf)*t;C(b,w-.01,.038,.15,0,y,z,STEEL,{r:.01});face(b,w-.09,.018,0,y,z-.077,DARK)}
  C(b,.46,.055,.24,0,top+.02,0,SLATE,{r:.018});rod(b,[-.17,1.42,.07],[.17,1.42,.07],.03,DARK,6)
  for(const y of[.35,.7]){const k=y/top;rod(b,[-.27+.08*k,y,zb-.28*k],[.27-.08*k,y,zb-.28*k],.015,STEEL,4)}},
 scanner:b=>{
  C(b,.46,.05,.36,0,.025,0,BASE,{r:.015});b.lathe([[.07,.04],[.045,.12],[.04,.9],[.08,.98]],0,0,0,{c:SLATE,n:8})
  C(b,.62,.05,.3,0,1.0,0,SLATE2,{r:.016})
  // two cradles, a handheld seated in each
  for(const x of[-.15,.15]){C(b,.17,.09,.18,x,1.065,.01,DARK,{r:.03});b.ball(.017,x,1.065,-.087,{c:x<0?'#7dff9a':'#ffd24a',glow:true,gem:true})
   b.at(x,0,0,0,()=>{C(b,.065,.15,.045,0,1.16,.03,NAVY,{rx:-.22,r:.014})
    C(b,.135,.19,.06,0,1.31,0,ORANGE,{rx:-.22,r:.028});C(b,.1,.11,.012,0,1.318,-.034,'#8fe9ff',{rx:-.22,r:.003})
    C(b,.11,.055,.075,0,1.425,.026,DARK,{rx:-.22,r:.018});face(b,.07,.018,0,1.235,-.022,DARK)})}
  run(b,[[.2,1.0,.14],[.24,.7,.14],[.05,.3,.05]],.01,DARK,4)},
 radiorack:b=>{
  C(b,.8,.06,.38,0,.03,0,BASE,{r:.018})
  for(const x of[-.36,.36])C(b,.06,1.5,.08,x,.8,.08,BLUE,{r:.018})
  C(b,.78,.95,.04,0,1.04,.1,SLATE,{r:.012});C(b,.84,.09,.2,0,1.58,.06,ORANGE,{r:.03})
  for(let j=0;j<3;j++){const y=.66+j*.29;C(b,.72,.07,.15,0,y,0,SLATE2,{r:.018})
   for(let i=0;i<4;i++){const x=-.255+i*.17,gone=(j===1&&i===2)||(j===0&&i===3);b.ball(.014,x,y,-.078,{c:gone?'#ff6a5c':'#7dff9a',glow:true,gem:true})
    if(gone){face(b,.09,.02,x,y+.036,-.02,DARK);continue}
    C(b,.09,.15,.06,x,y+.11,-.01,DARK,{r:.014});rod(b,[x-.025,y+.18,-.01],[x-.025,y+.25,-.01],.01,DARK,4);face(b,.055,.035,x,y+.14,-.042,j===2?TEAL:PALE)}}
  rear(b,.64,.8,0,1.04,.123,SLATE2);for(const x of[-.18,.18])box(b,.05,.86,.02,x,1.04,.128,DARK)
  C(b,.6,.3,.2,0,.3,.06,BLUE,{r:.03});for(let i=0;i<3;i++)face(b,.34,.022,0,.24+i*.06,-.042,DARK)},
 noticeboard:b=>{
  for(const x of[-.62,.62]){C(b,.1,.06,.5,x,.03,0,BASE,{r:.018});C(b,.07,1.75,.07,x,.92,0,BLUE,{r:.018})}
  C(b,1.34,1.0,.07,0,1.27,0,ORANGE,{r:.022});face(b,1.24,.9,0,1.27,-.037,'#3d4f63');rear(b,1.22,.88,0,1.27,.037,SLATE);for(const y of[.98,1.56])box(b,1.2,.05,.025,0,y,.045,BLUE)
  C(b,1.4,.09,.16,0,1.82,-.02,BLUE,{r:.028})
  const sheet=(x,y,w,h,c,a,pin)=>{const P=(u,v)=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),-.042];quad(b,P(-w/2,-h/2),P(w/2,-h/2),P(w/2,h/2),P(-w/2,h/2),c)
   for(let i=0;i<3;i++){const v=h*.18-i*h*.2,u=w*.34;const Q=(u2,v2)=>{const p=P(u2,v2);p[2]=-.044;return p};quad(b,Q(-u,v),Q(u-(i%2)*w*.2,v),Q(u-(i%2)*w*.2,v+.014),Q(-u,v+.014),'#6c6a78')}
   b.ball(.022,...[P(0,h/2-.03)[0],P(0,h/2-.03)[1],-.05],{c:pin,gem:true})}
  sheet(-.4,1.47,.32,.4,WHITE,.04,RED);sheet(-.02,1.5,.3,.3,TAPE,-.06,TEAL2);sheet(.38,1.4,.34,.44,WHITE,.03,RED);sheet(-.3,1.04,.36,.28,'#bfe6dc',-.03,AMBER);sheet(.08,1.1,.24,.32,'#ffc7cd',.08,TEAL2)
  // rota grid
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)face(b,.06,.05,.28+i*.078,.9+j*.068,-.042,[TEAL,AMBER,PALE,PINK][(i+j*3)%4])
  rod(b,[-.62,.35,0],[.62,.35,0],.022,STEEL2,5)},
 packbench:b=>{
  for(const x of[-1.14,0,1.14])for(const z of[-.34,.34])box(b,.07,.86,.07,x,.43,z,BLUE)
  for(const x of[-1.14,1.14]){C(b,.12,.03,.82,x,.015,0,DARK,{r:.008});rod(b,[x,.2,-.34],[x,.2,.34],.02,BLUE,5)}
  C(b,2.4,.07,.84,0,.89,0,WOOD,{r:.02});C(b,2.3,.08,.04,0,.82,-.37,ORANGE,{r:.012});C(b,2.3,.03,.66,0,.32,.02,SLATE,{r:.01})
  for(const[x,c]of[[-.8,CARD],[-.35,CARD2],[.12,CARD]]){C(b,.4,.22,.56,x,.45,0,c,{r:.012});face(b,.18,.06,x,.45,-.285,WHITE)}
  // back uprights, shelf and cushioning roll
  for(const x of[-1.16,1.16])C(b,.06,.8,.06,x,1.3,.37,BLUE,{r:.015})
  C(b,2.38,.04,.24,0,1.62,.3,SLATE,{r:.012});for(const[x,w]of[[-.85,.36],[-.45,.28],[.9,.34]])C(b,w,.07,.2,x,1.675,.3,CARD2,{r:.008})
  rod(b,[-1.16,1.38,.34],[-.34,1.38,.34],.016,STEEL,5);b.cyl(.14,.66,-.75,1.38,.34,{c:'#d8eef2',rz:PI/2,n:12});b.cyl(.045,.7,-.75,1.38,.34,{c:CARD2,rz:PI/2,n:8})
  quad(b,[-1.06,1.3,.23],[-.44,1.3,.23],[-.44,.935,.02],[-1.06,.935,.02],'#eaf8fb');quad(b,[-1.06,.935,.02],[-.44,.935,.02],[-.44,1.3,.23],[-1.06,1.3,.23],'#eaf8fb')
  // carton being packed
  tub(b,-.28,.925,-.08,.42,.34,.42,.34,.22,CARD,CARD2,TAPE,.012);quad(b,[-.49,1.145,-.25],[-.07,1.145,-.25],[-.07,1.1,-.37],[-.49,1.1,-.37],CARD2);quad(b,[-.49,1.1,-.37],[-.07,1.1,-.37],[-.07,1.145,-.25],[-.49,1.145,-.25],CARD)
  // tape dispenser
  C(b,.24,.05,.1,.16,.95,-.2,DARK,{r:.014});b.cyl(.075,.055,.14,1.05,-.2,{c:TAPE,rx:PI/2,n:12});b.cyl(.03,.065,.14,1.05,-.2,{c:ORANGE,rx:PI/2,n:8});C(b,.04,.1,.07,.27,1.0,-.2,ORANGE,{r:.012})
  // label printer with a label coming out
  C(b,.28,.2,.3,.54,1.025,.08,SLATE,{r:.045});face(b,.2,.025,.54,1.04,-.072,DARK);quad(b,[.47,1.035,-.073],[.61,1.035,-.073],[.61,.94,-.13],[.47,.94,-.13],WHITE);b.ball(.016,.63,1.1,-.07,{c:'#7dff9a',glow:true,gem:true})
  // screen on an arm
  C(b,.18,.025,.16,.95,.937,.14,DARK,{r:.008});rod(b,[.95,.94,.18],[.95,1.2,.2],.024,STEEL2,6)
  C(b,.46,.32,.05,.95,1.32,.16,DARK,{r:.015});face(b,.41,.27,.95,1.32,.132,'#24566a');for(let i=0;i<3;i++){face(b,.22,.028,.9,1.39-i*.07,.129,'#8fe9ff',{glow:true});face(b,.035,.028,1.08,1.39-i*.07,.129,i<2?'#7dff9a':'#ffd24a',{glow:true})}
  C(b,.3,.02,.12,.9,.935,-.22,SLATE2,{r:.006})},
 stagerack:b=>{
  for(const x of[-.98,0,.98])for(const z of[-.27,.27]){box(b,.05,1.84,.05,x,.96,z,BLUE);C(b,.09,.04,.09,x,.02,z,DARK,{r:.01})}
  for(const x of[-.98,.98])for(const y of[.6,1.3])rod(b,[x,y,-.27],[x,y,.27],.016,BLUE,4)
  // room (amber), chilled (teal), frozen (pale violet): bottom to top, band on each shelf lip
  const Z=[[.2,AMBER],[.78,TEAL],[1.36,'#cdd6ff']]
  Z.forEach(([y,c],j)=>{C(b,2.02,.04,.6,0,y,0,SLATE,{r:.012});C(b,2.02,.085,.035,0,y-.005,-.315,c,{r:.01})
   // one, two or three notches, so the band reads without colour
   for(let i=0;i<=j;i++)face(b,.03,.05,-.9+i*.06,y-.005,-.335,DARK)
   const xs=[-.74,-.4,.24,.6]
   xs.forEach((x,i)=>{if((i+j)%5===3)return;const h=[.3,.26,.34,.28][(i+j)%4],w=.26,p=j===0?CARD:j===1?PALE:'#dfe4f2'
    C(b,w,h,.22,x,y+.02+h/2,0,p,{top:[.86,.45],r:.025});face(b,.09,.07,x,y+.02+h*.42,-.114,c)
    run(b,[[x-.06,y+h,0],[x-.035,y+h+.07,0],[x+.035,y+h+.07,0],[x+.06,y+h,0]],.009,j===0?CARD2:STEEL2,3)})})
  C(b,2.08,.05,.62,0,1.88,0,ORANGE,{r:.016})},
 ticket:b=>{
  b.lathe([[.22,0],[.23,.05],[.09,.1],[.06,.18]],0,0,0,{c:BASE,n:10});b.lathe([[.048,.16],[.042,.98]],0,0,0,{c:STEEL,n:8});b.cyl(.065,.05,0,.6,0,{c:ORANGE,n:8})
  C(b,.3,.36,.22,0,1.14,0,ORANGE,{r:.07,top:[.9,.85]});C(b,.22,.2,.02,0,1.19,-.108,SLATE2,{r:.006})
  disc(b,.05,.03,0,1.215,-.125,PALE,{n:10});disc(b,.035,.04,0,1.215,-.13,'#ffd24a',{n:10,glow:true})
  face(b,.14,.022,0,1.06,-.115,DARK);quad(b,[-.05,1.058,-.116],[.05,1.058,-.116],[.05,.955,-.15],[-.05,.955,-.15],WHITE);quad(b,[-.05,.955,-.15],[.05,.955,-.15],[.05,1.058,-.116],[-.05,1.058,-.116],WHITE)
  rod(b,[0,1.3,.02],[0,1.46,.02],.018,STEEL2,6);C(b,.32,.18,.07,0,1.54,.02,NAVY,{r:.025});face(b,.26,.12,0,1.54,-.017,DARK)
  for(const x of[-.06,.06]){fan(b,[[-.035,-.04],[.035,-.04],[.035,.04],[-.035,.04]],x,1.54,-.02,'#3a3050');for(const y of[-.035,0,.035])face(b,.05,.012,x,1.54+y,-.022,'#ffd24a',{glow:true})}}
}
// wrapped film shell and its top edge
function wrap(b,w,d,y0,h){b.box(w,h,d,0,y0+h/2,0,{c:'#cfeaff',glass:true});rimRect(b,w,d,0,y0+h,0,.009,'#dff3ff',3)
 for(const s of[-1,1])b.tri([s*w*.42,y0+h*.1,-d/2-.003],[s*w*.34,y0+h*.1,-d/2-.003],[s*w*.2,y0+h*.92,-d/2-.003],{c:WHITE,glass:true})}
function pallet(b){
 for(const x of[-.53,0,.53])for(const z of[-.43,0,.43])C(b,.13,.075,.12,x,.062,z,WOOD2,{r:.01})
 for(const z of[-.43,0,.43])C(b,1.2,.025,.12,0,.0125,z,WOOD,{r:.006})
 for(const x of[-.53,0,.53])box(b,.13,.022,1.0,x,.11,0,WOOD2)
 for(const z of[-.44,-.22,0,.22,.44])C(b,1.2,.028,.13,0,.135,z,WOOD,{r:.007})
}
export const CREW_TOOLS=Object.keys(TOOLS)
for(const [n,f] of Object.entries(TOOLS))define(n,f)

// ---------- review sheet: part 1 in four lands (rows from z=0), part 2 in rows from x=40
export function sheet(){
 define('use_person',b=>{b.lathe([[.001,0],[.17,0],[.19,.9],[.23,1.25],[.08,1.45]],0,0,0,{c:'#8a86a0',n:8});b.ball(.14,0,1.57,0,{c:'#a8a4bc'})})
 const row=[['water',-7.4],['wash',-5.4],['tray',-3.2],['clock',-1.4],['map',.4],['post',2.2],['safety',4.3],['aed',5.6],['bell',6.7],['cartbay',8.6],['switch',10.8]]
 ;['tide','pipe','market','cloud'].forEach((k,j)=>{const z=j*7
  for(const [n,x] of row){place(n+'_'+k,'0',x,0,z,0)
   if(n==='post'){place('arm_'+k,'0',x,2.7,z,0);place('arm_'+k,'0',x,2.4,z,PI)}}
  place('use_person','0',-8.9,0,z,0)})
 Object.keys(LANDS).forEach((k,i)=>{place('water_'+k,'0',20+(i%7)*1.7,0,Math.floor(i/7)*2.4-30,0);place('post_'+k,'0',20+(i%7)*1.7,0,Math.floor(i/7)*2.4-29,0)})
 const R=[['cart','cartrow','basketstack','pickcart','tote','totestack','ticket'],
  ['restock','rollcage','palletempty','pallet_a','pallet_b','pallet_c','pallettruck'],
  ['cartonstack','bale','baler','mopset','wetsign','cleancart','stepladder'],
  ['scanner','radiorack','noticeboard','packbench','stagerack']]
 const X=[[0,1.3,2.8,4.3,5.6,6.7,7.9],[0,1.6,3.2,4.8,6.4,8,9.4],[0,1.5,3.2,4.7,5.8,7,8.4],[0,1.2,2.8,5.1,7.8]]
 R.forEach((r,j)=>{r.forEach((n,i)=>place(n,'0',40+X[j][i],0,j*3.2,0));place('use_person','0',38.7,0,j*3.2,0)})
}
