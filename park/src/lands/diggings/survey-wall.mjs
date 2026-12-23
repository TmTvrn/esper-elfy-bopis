// The dig crew's survey of the sleeping machine in Understone, drawn life size on six dark boards across from the real one.
// Same shapes and metres as mech() in north-under.mjs, 0.3 m lower so the back fits. Chalk is flat strips, no pictures.
// Color: found. Dots: still missing. Red: drawn wrong first.
import {LANDS} from '../../style/lands.mjs'
import {mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {hero} from '../../core/lean-builder-flat.mjs'
const [BRASS,BRASS2]=LANDS.dig.metal,BOARD='#231a33',CHALK='#f6ecd8',SOFT='#a99bb4',FAINT='#4a3d60',RED='#ff5f5a',JADE='#5cf0c0',GOLD='#ffc861',WOOD='#9a5f48',WOOD2='#63384a'
const MID=1.6,DROP=.3,LOW=.14          // machine x in the middle of the wall, how far it is sunk, lowest chalk
const rnd=i=>{const v=sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
let seed=1
/** One chalk line through [[x,y]...] in the machine's own metres. dots: broken into dots that long. */
function line(b,pts,w,c,o={}){
 const {z=-.022,dots=0,wob=.007,raw=false,glow=false}=o,P=pts.map(([x,y])=>[x-(raw?0:MID),y-(raw?0:DROP)]),out=[]
 const quad=(p,q,k=1)=>{const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*w*k/2,ny=dx/l*w*k/2,e=w*.3,ax=p[0]-dx/l*e,ay=p[1]-dy/l*e,bx=q[0]+dx/l*e,by=q[1]+dy/l*e
  if(Math.min(p[1],q[1])<LOW)return
  out.push([ax-nx,ay-ny,z],[bx-nx,by-ny,z],[bx+nx,by+ny,z],[ax-nx,ay-ny,z],[bx+nx,by+ny,z],[ax+nx,ay+ny,z])}
 let run=0
 for(let i=1;i<P.length;i++){
  const p=P[i-1],q=P[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=dots?Math.max(1,Math.round(l/(dots*2))):Math.max(1,Math.round(l/.55)),at=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
  let last=p
  for(let k=1;k<=n;k++){
   if(dots){quad(at((k-1)/n),at((k-.5)/n));continue}
   const s=seed+++run,e=k===n?q:at(k/n).map((v,j)=>v+(rnd(s*2+j)-.5)*wob*2);quad(last,e,.75+.5*rnd(s));last=e
  }
 }
 if(out.length)b.tri(...out,{c,glow})
}
const loop=p=>[...p,p[0]],ring=(x,y,r,n=14,k=1)=>Array.from({length:n+1},(_,i)=>[x+r*k*cos(i*tau/n),y+r*sin(i*tau/n)])
/** A drawn part: found parts are filled and outlined twice, missing ones only dotted. */
function part(b,p,state,c){
 if(state==='missing')return line(b,loop(p),.034,SOFT,{dots:.055})
 if(state==='found'){
  b.slab(p.map(([x,y])=>[x-MID,Math.max(LOW,y-DROP)]),.003,0,0,-.017,{c:mix(BOARD,c,.5)})
  const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys)
  const inside=(x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>y!==p[j][1]>y&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])r=!r;return r}
  for(let d=x0-(y1-y0);d<x1;d+=.16){let a=null,z=null;for(let t=0;t<=1;t+=.04){const x=d+(y1-y0)*t,y=y0+(y1-y0)*t;if(inside(x,y)){a??=[x,y];z=[x,y]}}if(a&&z[1]-a[1]>.08)line(b,[a,z],.02,mix(BOARD,c,.95),{z:-.02})}
 }
 line(b,loop(p),.038,CHALK);line(b,loop(p),.014,CHALK,{wob:.022})
}
const plate=(x,y,w,h)=>[[-w/2,-h*.42],[-w*.34,-h*.55],[w*.34,-h*.55],[w/2,-h*.42],[w*.46,h*.3],[w*.2,h*.5],[-w*.2,h*.5],[-w*.46,h*.3]].map(([a,c])=>[x+a,y+c])
const arch=(x,w,h,f)=>Array.from({length:9},(_,i)=>{const t=PI*i/8;return [x-w/2*f*cos(t),h*.42+h*.58*sin(t)*f]})
const bone=(p,q,r)=>{const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy),nx=-dy/l*r,ny=dx/l*r;return [[p[0]-nx,p[1]-ny],[q[0]-nx*.8,q[1]-ny*.8],[q[0]+nx*.8,q[1]+ny*.8],[p[0]+nx,p[1]+ny]]}
function hand(b,ox,oy,draw){
 draw(plate(ox+.1,oy+3.98,1.05,.52),0)
 ;[[[.5,3.8],[.95,3.72],.17],[[.95,3.72],[1.28,3.28],.17],[[1.28,3.28],[1.42,2.72],.15],[[.25,3.74],[.55,3.6],.15],[[.55,3.6],[.67,3.12],.14],[[-.25,3.74],[.05,3.5],.15],[[.05,3.5],[.17,3.0],.14],[[-.35,3.78],[-.5,3.3],.15]].forEach(([p,q,r],i)=>draw(bone([ox+p[0],oy+p[1]],[ox+q[0],oy+q[1]],r),i+1))
}
function drawing(b){
 // a chalk cross at every metre, so the parts can be measured off
 for(let i=-3;i<=6;i++)for(let j=1;j<=4;j++){const y=j+DROP;line(b,[[i-.05,y],[i+.05,y]],.014,FAINT,{z:-.017});line(b,[[i,y-.05],[i,y+.05]],.014,FAINT,{z:-.017})}
 // the back, then the three hoods the shelves stand in
 line(b,[[-2.6,.5],[-2.6,2.3],[-2.75,3.3],[-2.2,4.25],[-1,4.72],[1.2,4.86],[3.4,4.76],[4.5,4.42]],.06,CHALK);line(b,[[-2.62,2.3],[-2.77,3.3],[-2.2,4.27],[-1,4.74],[1.2,4.88],[3.4,4.78]],.016,CHALK,{wob:.03})
 for(const [x,w,h,s] of [[-1.05,2.5,3,'missing'],[1.45,2.55,3.25,'found'],[3.9,2.4,3,'seen']]){
  const A=arch(x,w,h,1),I=arch(x,w,h,.76),foot=k=>[x+k*w/2,.44],inn=k=>[x+k*w*.38,.44],O=[foot(-1),...A,foot(1),inn(1),...I.slice().reverse(),inn(-1)]
  part(b,O,s,'#e2603a');if(s!=='missing')for(let i=1;i<8;i++)line(b,[I[i],A[i]],.018,CHALK)
 }
 // plates of the back
 for(const [x,y,w,h,s,c] of [[-1.75,3.55,1.5,1.5,'seen'],[1.2,3.98,1.7,1.7,'found','#e2603a'],[2.85,3.9,1.75,1.6,'found','#f08a45'],[4.3,3.6,1.5,1.5,'missing']])part(b,plate(x,y,w,h),s,c)
 for(const [x,y] of [[1.2,3.6],[-1.75,3.0],[2.2,4.3]]){line(b,ring(x,y,.13,10),.022,GOLD);line(b,[[x-.07,y-.05],[x+.07,y+.05]],.02,GOLD);line(b,[[x-.05,y+.07],[x+.05,y-.07]],.02,GOLD)}
 // the window in the chest, with whoever has tea in there
 part(b,[[-.75,-.2],[-.5,-.4],[.5,-.4],[.75,-.2],[.75,.2],[.5,.4],[-.5,.4],[-.75,.2]].map(([a,c])=>[3+a,3.72+c]),'found','#ffc24a');line(b,ring(3.1,3.62,.16,12),.022,CHALK);for(const s of [-1,1]){line(b,[[3.1+s*.06,3.76],[3.1+s*.17,3.95]],.02,CHALK);line(b,ring(3.1+s*.055,3.66,.018,6),.018,CHALK)}line(b,[[2.64,3.5],[2.66,3.62],[2.78,3.62],[2.8,3.5],[2.64,3.5]],.018,CHALK)
 // the arm, folded over the room, and the hand: thumb side found, two fingers still in the rock
 part(b,bone([-1.75,4.15],[-.45,4.02],.36),'found','#d8b79a');line(b,ring(-1.75,4.1,.42,14),.036,CHALK);line(b,ring(-1.75,4.1,.2,10),.02,GOLD)
 hand(b,0,0,(p,i)=>part(b,p,i>5?'missing':'found',i?'#d8b79a':'#e2603a'));line(b,ring(1.42,2.62,.1,10),.024,JADE);for(let i=0;i<5;i++){const a=-PI*(.15+.175*i);line(b,[[1.42+.17*cos(a),2.6+.17*sin(a)],[1.42+.3*cos(a),2.6+.3*sin(a)]],.02,JADE)}
 // the head, asleep on the last hood
 const H=([x,y])=>{const X=x*1.22,Y=y*1.22,a=.12;return [5.2+X*cos(a)-Y*sin(a),3.2+X*sin(a)+Y*cos(a)]},half=P=>[...P,...P.slice().reverse().map(([x,y])=>[-x,y])].map(H)
 part(b,half([[.59,-.72],[.93,-.5],[1.06,-.05],[1.08,.05]]),'seen');part(b,half([[1.18,.0],[1.12,.42],[.67,.86],[.25,.98]]),'found','#e2603a');line(b,loop([[-.13,-.15],[.23,-.15],[.23,.85],[-.13,.85]].map(H)),.026,CHALK)
 for(const [x,y] of [[-.3,-.1],[.3,-.16],[.02,-.42]]){const D=r=>[[x-r,y],[x,y-r],[x+r,y],[x,y+r]].map(H);part(b,D(.19),'found',JADE);line(b,[[x-.11,y],[x+.11,y]].map(H),.026,CHALK)}
 line(b,[[-.17,-.6],[0,-.64],[.18,-.6]].map(H),.024,CHALK);for(const s of [-1,1])line(b,[[s*.42,.88],[s*.52,1.05],[s*.78,1.1],[s*.9,.96]].map(H),.03,CHALK)
 for(const [i,x] of [[0,3.92],[1,4.04],[2,4.16]])line(b,ring(x,3.2,.46-.03*i,12,.24),.024,CHALK)
 // drawn wrong first: the hand hung under the chin. Struck out, with an arrow to where it belongs
 const M=([x,y])=>[5.35+(x-.3)*.62,1.62+(y-3.5)*.62];hand(b,0,0,p=>line(b,loop(p.map(M)),.02,mix(BOARD,RED,.62)))
 line(b,[[4.72,1.12],[6.12,2.06]],.05,RED);line(b,[[4.76,2.04],[6.1,1.16]],.05,RED)
 const Q=t=>[(1-t)**2*4.66+2*t*(1-t)*3.3+t*t*1.74,(1-t)**2*2.0+2*t*(1-t)*2.3+t*t*2.42];line(b,Array.from({length:13},(_,i)=>Q(i/12)),.03,RED);line(b,[[1.98,2.27],[1.7,2.43],[2.0,2.52]],.034,RED)
 // somebody for scale: three eyes, two feelers, one long coat, arms up
 line(b,[[-3.5,.5],[-3.42,1.3],[-3.3,1.5],[-3.1,1.5],[-2.98,1.3],[-2.9,.5]],.026,JADE);line(b,ring(-3.2,1.72,.2,12,1.1),.026,JADE);for(const s of [-1,1]){line(b,[[-3.2+s*.08,1.92],[-3.2+s*.16,2.14]],.02,JADE);line(b,[[-3.2+s*.17,1.42],[-3.2+s*.36,1.62],[-3.2+s*.32,1.95]],.022,JADE)}for(let i=-1;i<2;i++)line(b,ring(-3.2+i*.1,1.74,.02,6),.018,JADE)
}
/** A measuring string from p to q, a hand's breadth off the board, with a pin at each end and tags that turn a little. */
function string(b,p,q,n,c=GOLD){
 const f=([x,y,z=-.08])=>[x-MID,y-DROP,z],A=f(p),B=f(q),at=(t,s=.05)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-s*4*t*(1-t),-.08]
 b.bar([0,.25,.5,.75,1].map(t=>at(t)),.008,{c,n:4,seg:8,smooth:true});for(const E of [A,B]){b.cyl(.012,.1,E[0],E[1],-.05,{c:BRASS2,n:5,rx:PI/2});b.ball(.035,E[0],E[1],-.1,{c:RED,detail:0})}
 for(let i=1;i<=n;i++){const [x,y]=at(i/(n+1)),r=(rnd(i*7+p[0]*3)-.5)*.5;b.bar([[x,y,-.08],[x+r*.05,y-.07,-.085]],.004,{c,n:3,smooth:false});b.at(x+r*.05,y-.15,-.085,r,()=>{b.slab([[-.06,-.08],[.06,-.08],[.06,.05],[.03,.085],[-.03,.085],[-.06,.05]],.008,0,0,0,{c:i%3?'#fff0d0':'#ffd1c0'});for(let k=0;k<1+i%4;k++)b.box(.01,.06,.004,-.036+k*.022,-.01,-.006,{c:WOOD2});b.box(.08,.008,.004,0,-.055,-.006,{c:i%2?'#c4472f':'#1f8f7a'})})}
}
/** A note pinned to the board: x,y in metres on the wall, tilt, and a small drawing. */
function note(b,x,y,w,h,rz,fn){
 const R=(u,v)=>[x+u*cos(rz)-v*sin(rz),y+u*sin(rz)+v*cos(rz)]
 b.box(w,h,.008,x,y,-.03,{c:'#f4e6c8',rz});b.cyl(.016,.02,...R(0,h*.43),-.045,{c:RED,n:7,rx:PI/2});fn((p,c=WOOD2,k=.012)=>line(b,p.map(([u,v])=>R(u,v)),k,c,{raw:true,z:-.037,wob:.002}))
}
function survey(b){
 // six boards on two rails, not quite level with each other: they were hung one at a time
 b.at(6.8,.08,63.6,-PI/2,()=>{
  for(const y of [.42,4.3])b.box(10.5,.09,.03,0,y,.028,{c:WOOD2})
  for(let i=0;i<6;i++){const x=-4.375+i*1.75,d=[0,.012,-.006,.01,0,.008][i];b.box(1.738,4.5,.03,x,2.34+d,0,{c:[mix(BOARD,'#000000',.12),mix(BOARD,'#5a3a5e',.12+.05*(i%3))]});for(const s of [-1,1])for(const y of [.42,4.3])b.cyl(.026,.02,x+s*.78,y+d,-.024,{c:BRASS,n:7,rx:PI/2})}
  drawing(b)
  string(b,[-2.8,2.72],[6.4,2.72],9);string(b,[6.68,4.5],[6.68,1.0],4);string(b,[-1.05,3.18],[1.42,2.45],2,'#8fe8ff')
  // days: a stroke for every morning, five to a bundle; the last bundle has only three
  for(let k=0;k<6;k++)for(let i=0;i<(k===5?3:5);i++){const x=4.0+(k%3)*.3,y=1.98-(k/3|0)*.2;line(b,i<4?[[x+i*.045,y-.06],[x+i*.045+.008,y+.06]]:[[x-.03,y-.05],[x+.17,y+.05]],.012,CHALK,{raw:true,wob:.003})}
  // notes at eye height by the table
  note(b,2.05,1.55,.34,.42,.07,l=>{for(const s of [-1,1]){l([[s*.07-.05,.05],[s*.07,.02],[s*.07+.05,.05]],WOOD2);}l([[-.05,-.03],[0,-.05],[.05,-.03]],WOOD2);l(ring(0,0,.13,14),'#c4472f');for(let i=0;i<3;i++)l([[.06+i*.035,.1+i*.03],[.09+i*.035,.1+i*.03],[.06+i*.035,.07+i*.03],[.09+i*.035,.07+i*.03]],'#1f8f7a',.008);l([[-.12,-.17],[.12,-.17]],SOFT)})
  note(b,2.55,1.34,.4,.3,-.05,l=>{for(let i=0;i<4;i++)l([[-.15,.08-i*.055],[.02+.03*((i*5)%4),.08-i*.055]],SOFT);l(ring(.1,-.02,.065,12),'#b07a4a',.014);l([[-.16,-.12],[-.13,-.14],[-.08,-.09]],'#1f8f7a',.016)})
  note(b,2.98,1.6,.26,.32,.1,l=>{l([[0,-.1],[0,.03]],'#1f8f7a');for(let i=0;i<5;i++){const a=PI/2+(i-2)*.6;l([[0,.02],[.09*cos(a),.02+.09*sin(a)]],['#e0588a','#ff8a5c'][i%2],.02)}l([[0,-.06],[.06,-.02]],'#1f8f7a')})
 })
 // the table at its foot
 b.at(6.42,.08,61,-PI/2,()=>{
  b.box(1.66,.045,.54,0,.8,0,{c:[WOOD2,WOOD],bevel:.012});for(const s of [-1,1]){for(const k of [-1,1])b.bar([[s*.62,.78,k*.05],[s*.68,.02,k*.23]],.028,{c:[WOOD2,WOOD],n:4,smooth:false});b.box(.05,.05,.36,s*.65,.32,0,{c:WOOD2});b.box(.09,.05,.46,s*.62,.755,0,{c:WOOD2})}
  b.box(1.22,.035,.05,0,.33,0,{c:WOOD2})
  // rolled drawings, three on the shelf bar and two on top, tied with string
  const roll=(x,y,z,l,ry,c)=>b.at(x,y,z,ry,()=>{b.cyl(.045,l,0,0,0,{c:'#efe0c0',n:9,rz:PI/2});for(const s of [-1,1])b.cyl(.026,.006,s*l/2,0,0,{c:WOOD2,n:7,rz:PI/2});b.cyl(.048,.02,.08,0,0,{c,n:9,rz:PI/2});b.cyl(.048,.02,-.1,0,0,{c,n:9,rz:PI/2})})
  roll(-.05,.395,-.05,1.0,.05,RED);roll(.04,.395,.05,.9,-.04,JADE);roll(0,.475,0,.96,.02,GOLD);roll(-.42,.868,.17,.7,.06,JADE);roll(-.36,.868,.07,.6,-.09,RED)
  // the sheet that is being worked on: one hood, half filled in, and a chip of the real shell on its corner
  b.box(.62,.006,.4,.12,.826,-.04,{c:'#f4e6c8',ry:-.08});const S=(p,c,w=.012)=>{const o=[];for(let i=1;i<p.length;i++){const [a,d]=[p[i-1],p[i]],dx=d[0]-a[0],dz=d[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2;o.push([a[0]-nx,.832,a[1]-nz],[d[0]-nx,.832,d[1]-nz],[d[0]+nx,.832,d[1]+nz],[a[0]-nx,.832,a[1]-nz],[d[0]+nx,.832,d[1]+nz],[a[0]+nx,.832,a[1]+nz])}b.tri(...o,{c})}
  for(const r of [.15,.11])S(Array.from({length:9},(_,i)=>[.1-r*cos(PI*i/8),-.1+r*1.1*sin(PI*i/8)]),WOOD2);for(let i=0;i<4;i++){const a=PI*(i+.6)/8;S([[.1-.115*cos(a),-.1+.125*sin(a)],[.1-.145*cos(a),-.1+.16*sin(a)]],'#c4472f',.02)}
  b.slab([[-.05,-.03],[.04,-.04],[.06,.02],[-.01,.05]],.03,.38,.845,-.17,{c:['#7c1f2c','#e2603a'],rx:PI/2})
  // lamp on a bent arm
  b.lathe([[.09,0],[.085,.03],[.02,.05],[.001,.05]],-.68,.823,.12,{c:[BRASS2,BRASS],n:10});b.bar([[-.68,.86,.12],[-.74,1.14,.12],[-.5,1.36,.0]],.013,{c:BRASS,n:5,smooth:false});b.ball(.024,-.74,1.14,.12,{c:BRASS2,detail:0})
  b.at(-.46,1.32,-.02,0,()=>{b.lathe([[.115,-.09],[.1,-.05],[.045,.03],[.001,.04]],0,0,0,{c:['#0f4f52','#2aa79a'],n:10,rz:.35});b.ball(.045,.028,-.075,0,{c:'#ffe0a0',glow:true,detail:1})})
  // cup, still half full, and the ring it left
  b.lathe([[.035,0],[.045,.02],[.048,.1],[.04,.1],[.036,.07],[.001,.07]],.75,.823,-.15,{c:['#7a3aa8','#c07af0'],n:10});b.cyl(.037,.004,.75,.896,-.15,{c:'#3a1c22',n:9});b.ring(.028,.008,.75,.875,-.205,{c:'#c07af0',n:8,m:4,ry:PI/2});b.ring(.04,.004,.66,.826,.08,{c:'#b07a4a',n:12,m:3,rx:PI/2})
  // the smallest of the crew, asleep on its pencil
  b.at(.43,.823,-.1,.35,()=>{
   b.bar([[-.26,.028,-.035],[.14,.028,-.035]],.022,{c:'#ffb52e',n:6,smooth:false});b.bar([[-.26,.028,-.035],[-.33,.028,-.035]],t=>.022*(1-t*.9),{c:'#f4e6c8',n:6,seg:2});b.cyl(.024,.03,.15,.028,-.035,{c:RED,n:6,rz:PI/2})
   b.ball(.105,.06,.075,.03,{c:['#1c8f8a','#6fe0cf'],detail:1,s:[1.25,.8,.95]});b.ball(.082,-.08,.1,-.005,{c:['#2aa79a','#8ff0dc'],detail:1,s:[1.05,.88,1]})
   for(const s of [-1,1]){b.bar([[-.1+s*.035,.095,-.078],[-.1+s*.035,.087,-.086],[-.075+s*.035,.095,-.082]],.005,{c:'#173a44',n:4,smooth:false});b.bar([[-.08+s*.03,.165,0],[-.11+s*.07,.21,.01],[-.16+s*.07,.2,-.01]],.007,{c:'#6fe0cf',n:4,smooth:false});b.ball(.016,-.16+s*.07,.198,-.01,{c:'#ffd27a',detail:0,glow:s>0})}
   b.bar([[-.03,.06,-.06],[-.08,.055,-.075],[-.14,.052,-.05]],.018,{c:'#6fe0cf',n:5});b.bar([[.16,.05,.05],[.24,.03,.02],[.22,.025,-.05]],t=>.024*(1-t*.6),{c:'#2aa79a',n:5});for(let i=0;i<3;i++)b.ball(.016,.03+i*.045,.158-.01*i*i,.03,{c:'#ff8fb0',detail:0})
  })
 })
}
export function surveyWall(){hero('Understone · survey of the sleeper','shell0',survey)}
