// The small emblem that stands on top of a land's signs, posts and boards, and the size of the map panels.
import {PI,cos,sin,mix,tau} from '../core/prop-kit.mjs'
import {LANDS} from '../core/lands.mjs'

// ---------- shared colours
const DARK='#1c1826'
const WATER='#39d8e6', WHITE='#f7f5ee'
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
const quad=(b,p,q,r,s,c,o={})=>b.tri(p,q,r,p,r,s,{c,...o})
// flat shape facing south from [x,y] points (convex or star about its centre)
const fan=(b,pts,x,y,z,c,o={})=>{const v=[],cx=pts.reduce((n,p)=>n+p[0],0)/pts.length,cy=pts.reduce((n,p)=>n+p[1],0)/pts.length
 pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];const a=[x+cx,y+cy,z],m=[x+p[0],y+p[1],z],n=[x+q[0],y+q[1],z]
  const ccw=(p[0]-cx)*(q[1]-cy)-(p[1]-cy)*(q[0]-cx)>0;v.push(a,...(ccw?[m,n]:[n,m]))});b.tri(...v,{c,...o})}
const star=(n,R,r)=>Array.from({length:n*2},(_,i)=>{const a=PI/2+i*PI/n,q=i&1?r:R;return[q*cos(a),q*sin(a)]})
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
export const MAP_PANEL={w:1.44,h:1.2,y:1.56,z:-.041}
// Posts, frames and backs of boards are the land's wall colour one step darker, so they never stand pale in a view.
export {frameShade as shade} from '../core/colors.mjs'
