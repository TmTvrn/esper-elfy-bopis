// Ink Arcade: a press as tall as the room, its ribbon of folded paper, a mountain cut from paper and the spirit that paints it.
import {LANDS} from '../../style/lands.mjs'
import {mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {define,place} from '../../core/prop-kit.mjs'
import {hero} from '../../core/lean-builder-flat.mjs'
import {mover} from '../switchyard/turntable-court.mjs'
import {every} from '../../core/clock.mjs'
const PAPER='#f6e5c0',PAPER2='#d9ba86',RED='#d8362c',RED2='#7a1a26',[BRASS,BRASS2]=LANDS.paper.metal,WOOD='#2b2456',WOOD2='#4a3f8c',TEAL='#1f8f8c',TEAL2='#11575c',INK='#191426'
const h2=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)}
const star=(r,k=.46,n=5)=>Array.from({length:n*2},(_,i)=>{const t=PI/2+i*PI/n,q=i%2?r*k:r;return [q*cos(t),q*sin(t)]})
const two=(b,p,q,r,o)=>{b.tri(p,q,r,o);b.tri(p,r,q,o)}
// Outline star of brushed strokes, flat on a plane at depth z.
const inkStar=(b,x,y,z,r,c=RED,rz=0)=>b.bar(star(r).map(([u,v])=>[x+u*cos(rz)-v*sin(rz),y+u*sin(rz)+v*cos(rz),z]),r*.075,{c,closed:true,n:4,smooth:false})
function press(b){
 // Frame against the east wall; the drums lie north to south so the prints face the court.
 const X=22,Z0=57.75,Z1=62.1
 for(const z of [Z0,Z1]){
  b.slab([[-.55,0],[.6,0],[.6,6.5],[.2,6.9],[-.25,6.5],[-.5,5.2],[-.42,2.6],[-.6,1.2]],.26,X+.15,.08,z,{c:[mix(WOOD,'#000000',.2),WOOD2],bevel:.03})
  b.chamfer(1.4,.3,.5,X+.15,.23,z,{c:[BRASS2,BRASS]});b.chamfer(1.0,.2,.42,X+.1,6.9,z,{c:[BRASS2,BRASS]})
  for(const y of [3.15,4.62]){b.cyl(.3,.44,X-.1,y,z,{c:[BRASS2,BRASS],n:12,rx:PI/2});b.cyl(.16,.56,X-.1,y,z,{c:RED,n:10,rx:PI/2})}
  for(const y of [1.6,5.7])b.cyl(.06,.32,X+.1,y,z,{c:BRASS,n:8,rx:PI/2})
 }
 for(const y of [2.2,6.2])b.bar([[X+.35,y,Z0],[X+.35,y,Z1]],.09,{c:[BRASS2,BRASS],n:8,smooth:false})
 b.box(.1,5.2,4.1,22.82,3.2,59.92,{c:[INK,WOOD]});for(let i=0;i<5;i++)b.box(.14,5.2,.1,22.8,3.2,58.1+i*.92,{c:WOOD2});for(const y of [1.5,3.9,5.7])b.box(.14,.1,4.1,22.78,y,59.92,{c:WOOD2})
 // proofs pinned between the slats, as they came off the drums
 for(const [z,y,h,k] of [[58.56,2.75,1.7,0],[60.4,2.6,1.9,1],[61.32,2.9,1.45,2]])b.at(22.755,y,z,-PI/2,()=>{
  b.box(.7,h,.02,0,0,0,{c:[mix(PAPER,'#c98a4a',.25),PAPER],rz:(k-1)*.025});for(const s of [-1,1])b.ball(.03,s*.29,h/2-.07,-.02,{c:BRASS,detail:1})
  if(k===0){inkStar(b,0,.3,-.03,.27,RED,.1);for(let i=0;i<3;i++)b.bar([-.24,-.08,.08,.24].map(x=>[x,-.25-i*.14+.05*sin(x*14),-.025]),.02,{c:TEAL,n:4,smooth:false})}
  if(k===1){for(const [r,c] of [[.27,RED],[.17,TEAL]])b.ring(r,.022,0,.35,-.025,{c,n:20});b.bar([[-.27,-.35,-.025],[-.08,-.08,-.025],[.06,-.28,-.025],[.18,-.12,-.025],[.28,-.38,-.025]],.026,{c:WOOD,n:4,smooth:false});inkStar(b,.12,-.62,-.03,.13,RED,.3)}
  if(k===2)for(let i=0;i<4;i++)b.bar([-.24,-.08,.08,.24].map(x=>[x,.4-i*.26+.07*sin(x*12+i),-.025]),t=>.012+.03*sin(t*PI),{c:i%2?RED:WOOD,n:4})
 })
}
const drum=dir=>b=>{                                          // axis along z, 3.6 long
 b.cyl(.62,2.9,0,0,0,{c:PAPER,n:18,rx:PI/2});for(const s of [-1,1]){b.cyl(.645,.34,0,0,s*1.6,{c:[RED2,RED],n:18,rx:PI/2});b.cyl(.66,.06,0,0,s*1.42,{c:BRASS,n:18,rx:PI/2});b.cyl(.2,.14,0,0,s*1.82,{c:BRASS,n:10,rx:PI/2})}
 for(let i=0;i<4;i++){const t=i*tau/4+(dir>0?0:.6)
  const at=(u,v)=>[.64*cos(t+u/.63),.64*sin(t+u/.63),v],zc=i%2?.62:-.62
  if(i%2===0){const s=star(.42);for(let k=0;k<10;k++){const [a,c]=s[k],[d,e]=s[(k+1)%10];b.bar([at(a,zc+c),at((a+d)/2,zc+(c+e)/2),at(d,zc+e)],.028,{c:RED,n:4,smooth:false})}}
  else for(let k=0;k<4;k++)b.bar(Array.from({length:8},(_,j)=>at(-.42+j*.12,zc-.3+k*.13+.2*sin(j*.9))),.024,{c:TEAL,n:4,smooth:false})
  b.box(.02,.13,.13,.64*cos(t+.75),.64*sin(t+.75),-zc*.6,{c:BRASS,rz:t+.75})
 }
}
const gear=(R,n)=>b=>{b.ring(R*.82,R*.11,0,0,0,{c:[BRASS2,BRASS],n:24,ry:PI/2,m:5});for(let i=0;i<n;i++){const t=i*tau/n;b.box(.12,R*.16,R*.16,0,R*.96*sin(t),R*.96*cos(t),{c:BRASS,rx:t})}
 for(let i=0;i<5;i++){const t=i*tau/5;b.bar([[0,0,0],[0,R*.8*sin(t),R*.8*cos(t)]],R*.06,{c:BRASS2,n:5,smooth:false})}b.cyl(R*.2,.2,0,0,0,{c:[BRASS2,BRASS],n:10,rz:PI/2})}
function ribbon(b){
 // Folded paper from the upper drum, up over the room and out towards the balcony.
 const way=[[21.4,4.9,60],[20.6,6.3,59.9],[19.4,7.2,59.5],[18,7.3,58.8],[16.9,6.7,58.2]],at=t=>{const s=t*(way.length-1),i=Math.min(way.length-2,s|0),f=s-i;return way[i].map((v,k)=>v+(way[i+1][k]-v)*f)}
 const N=9,W=1.25,E=[];for(let i=0;i<=N;i++){const p=at(i/N),up=(i%2?.34:-.34);E.push([[p[0]+up*.4,p[1]+up,p[2]-W],[p[0]+up*.4,p[1]+up,p[2]+W]])}
 for(let i=0;i<N;i++){const [a,c]=E[i],[d,e]=E[i+1],k=i%2?PAPER:mix(PAPER,'#c98a4a',.35);two(b,a,c,e,{c:k});two(b,a,e,d,{c:k})
  const m=(s,t)=>[0,1,2].map(q=>(a[q]*(1-t)+c[q]*t)*(1-s)+(d[q]*(1-t)+e[q]*t)*s)
  if(i%2===1){const S=star(.4).map(([u,v])=>{const p=m(.5+u*.95,.3+v*.36);return [p[0],p[1]-.02,p[2]]});b.bar(S,.026,{c:RED,closed:true,n:4,smooth:false})}
  if(i%2===0)for(let j=0;j<4;j++)b.bar([.1,.35,.6,.9].map(s=>{const p=m(s,.55+j*.1+.06*sin(s*7));return [p[0],p[1]-.02,p[2]]}),.022,{c:TEAL,n:4,smooth:false})
  if(i%3===0){const p=m(.5,.85);b.box(.14,.03,.14,p[0],p[1]-.03,p[2],{c:BRASS,rz:i%2?.5:-.5})}}
 // Lower sheet: down from the lower drum to the counter end.
 const low=[[21.42,3.0,59.9],[21.1,2.2,60.1],[20.5,1.55,60.8],[19.9,1.2,61.5]],L=low.map(([x,y,z])=>[[x,y,z-.95],[x,y,z+.8]])
 for(let i=0;i<3;i++){const [a,c]=L[i],[d,e]=L[i+1];two(b,a,c,e,{c:PAPER});two(b,a,e,d,{c:mix(PAPER,PAPER2,.3)})}
}
function mountain(b){
 // North wall. Back light, three cut layers, a teal river and clouds with rolled ends.
 b.box(7.6,7.6,.1,19,4,65.94,{c:['#8a4a92','#241f5c']})
 const range=(z,pts,c)=>{for(let i=0;i<pts.length-1;i++){const [x0,y0]=pts[i],[x1,y1]=pts[i+1],m=(x0+x1)/2,k=i%2?.0:.2
   b.tri([x0,.1,z],[x1,y1,z],[x0,y0,z],{c:[mix(c[0],'#8a5a3c',k*.4),mix(c[1],PAPER2,k)]});b.tri([x0,.1,z],[x1,.1,z],[x1,y1,z],{c:[mix(c[0],'#8a5a3c',k*.4),mix(c[1],PAPER2,k)]})
   if(i%3===1){const j=y1>y0?i+1:i,[px,py]=pts[j],l=pts[j-1]||pts[j],r=pts[j+1]||pts[j],q=(v,k)=>[px+(v[0]-px)*k,py+(v[1]-py)*k,z-.02];two(b,[px,py,z-.02],q(l,.75),[px-.1,py*.62,z-.02],{c:[TEAL2,TEAL]});two(b,[px,py,z-.02],q(r,.75),[px-.1,py*.62,z-.02],{c:[TEAL2,mix(TEAL,'#000000',.2)]})}
   b.bar([[x0,y0,z-.01],[x1,y1,z-.01]],.018,{c:BRASS,n:4,smooth:false})}}
 const r=(n,base,amp,seed,peak)=>Array.from({length:n+1},(_,i)=>{const u=i/n;return [15.25+7.55*u,base+amp*h2(i,seed)*(i%2?1:.35)+3.1*Math.exp(-(((u-peak)*3.6)**2))]})
 range(65.8,r(13,3.2,1.5,3,.45),['#4a3a8c','#8a78c8']);range(65.62,r(11,2.5,1.2,8,.62),['#5a3f8a','#a88ad0']);range(65.44,r(10,1.4,.9,5,.2),['#7a3f78','#d88aa8'])
 for(let k=0;k<4;k++)b.bar([[19.3+k*.09,5.2,65.52],[19.8+k*.1,4.6,65.5],[18.9+k*.11,4.05,65.47],[19.2+k*.13,3.5,65.4],[17.9+k*.13,3.0,65.36],[16.7+k*.14,2.75,65.34]],.035,{c:TEAL,n:4,seg:22})
 inkStar(b,19.9,5.7,65.55,.55,RED,.1);inkStar(b,17.1,3.5,65.36,.4,RED,-.12);inkStar(b,21.7,4.2,65.4,.34,RED,.2)
 for(const [x,y,s] of [[16.4,6.6,1],[21.6,6.9,.85],[21.9,3.1,.7],[15.9,1.6,.9]]){const puff=[[-.95,0],[-.85,.16],[-.6,.18],[-.5,.4],[-.2,.46],[0,.34],[.12,.6],[.45,.62],[.6,.36],[.8,.3],[.95,.08],[.9,0]].map(([u,v])=>[u*s,v*s]);b.slab(puff,.08,x,y,65.3,{c:['#ffd08a',PAPER]});b.bar(puff.map(([u,v])=>[x+u,y+v,65.25]),.018,{c:BRASS,n:4,closed:true,smooth:false});b.bar(Array.from({length:11},(_,i)=>{const t=2.6-i*.55,q=.2*s*(1-i/13);return [x+.3*s+q*cos(t),y+.36*s+q*sin(t),65.24]}),.022*s,{c:BRASS,n:4,smooth:false})}
 b.box(7.7,.3,.35,19,.23,65.7,{c:[BRASS2,WOOD2]});b.box(7.7,.05,.4,19,.4,65.68,{c:BRASS})
}
function frame(b){
 // Dark timber: posts at the open corners, beams, brackets and paper lanterns.
 for(const [x,z] of [[15.2,56.2],[22.8,56.2],[15.2,65.75]]){b.chamfer(.34,7.9,.34,x,4,z,{c:[WOOD,WOOD2],r:.05});b.chamfer(.5,.4,.5,x,.28,z,{c:[BRASS2,BRASS]});b.box(.4,.1,.4,x,5.5,z,{c:BRASS})}
 for(const y of [5.35,7.85]){b.chamfer(7.7,.3,.26,19,y,56.2,{c:[WOOD,WOOD2],r:.04});b.chamfer(.26,.3,9.6,15.2,y,61,{c:[WOOD,WOOD2],r:.04})}
 for(let i=0;i<9;i++){b.box(.06,2.2,.06,15.9+i*.78,6.6,56.2,{c:WOOD2})};b.box(7.4,.06,.08,19,6.6,56.2,{c:BRASS})
 for(const [x,z,dx,dz] of [[15.2,56.2,1,0],[22.8,56.2,-1,0],[15.2,56.2,0,1],[15.2,65.75,0,-1]])b.bar([[x+dx*.1,4.2,z+dz*.1],[x+dx*.35,4.9,z+dz*.35],[x+dx*1.1,5.25,z+dz*1.1]],.1,{c:[WOOD,WOOD2],n:6})
 for(const [x,y,z,s] of [[16.6,4.1,57.6,1],[18.8,4.7,57.2,.8],[16.4,4.6,61.4,.85],[16.3,4.3,58.9,.7],[20.2,3.9,63.4,.75]]){
  b.bar([[x,y+.5*s,z],[x,8.2,z]],.012,{c:BRASS,n:4,smooth:false})
  b.lathe([[.12,-.42],[.42,-.02],[.3,.34],[.1,.44]],x,y,z,{c:['#ffb861','#fff0cf'],n:6,s,glow:true});b.lathe([[.14,-.46],[.13,-.4]],x,y,z,{c:BRASS,n:6,s})
  for(let i=0;i<6;i++){const t=i*tau/6,R=(r,h)=>[x+s*r*sin(t),y+s*h,z-s*r*cos(t)];b.bar([R(.12,-.42),R(.43,-.02),R(.31,.34),R(.1,.44)],.016,{c:BRASS,n:4,smooth:false})}
  b.bar([[x,y-.45*s,z],[x,y-.8*s,z]],t=>.02+.035*t,{c:RED,n:6})}
}
function counter(b){
 // Curved counter: open cubbies with boxed stock below, demonstration on top. South face is the front.
 const C=[18.4,62.1]
 b.at(C[0],.08,C[1],0,()=>{
  const out=[];for(let i=0;i<=8;i++){const t=PI/2+PI/2*i/8;out.push([-1.35+.55*cos(t),.0+.55*sin(t)*1])}
  b.chamfer(3.3,.1,1.05,0,.06,0,{c:BRASS2});b.chamfer(3.2,.8,.5,0,.5,.22,{c:[TEAL2,'#1b6a72']});for(const x of [-1.55,-.55,.5,1.55])b.box(.09,.82,.92,x,.5,-.02,{c:['#0d3f49','#1b6a72']})
  b.box(3.15,.05,.5,0,.2,-.25,{c:BRASS});b.chamfer(3.5,.12,1.15,0,.95,0,{c:['#4a1f36','#8a3a50'],r:.05});b.box(3.52,.05,1.17,0,.9,0,{c:BRASS})
  const kinds=[['#2b2456',BRASS],[PAPER,TEAL],['#6c3a9c',RED]]
  for(let k=0;k<3;k++)for(let i=0;i<3;i++)for(let j=0;j<2;j++){const x=-1.05+k*1.04+(i-1)*.27;b.box(.24,.27,.28,x,.36+j*.28,-.24-j*.02,{c:kinds[k][0]});if(k===2)b.slab(star(.08),.02,x,.36+j*.28,-.4,{c:'#ffc23a'});else b.box(.12,.12,.02,x,.36+j*.28,-.39,{c:kinds[k][1],rz:k?0:PI/4})}
  // three show boards
  for(const [x,c] of [[-1.4,'#2b2456'],[-1.0,PAPER],[-.6,PAPER]])b.box(.36,.5,.05,x,1.27,-.22,{c,rx:.22})
  for(let i=0;i<3;i++)b.box(.05,.3,.03,-1.5+i*.1,1.27,-.27,{c:BRASS,rx:.22});b.ring(.06,.02,-1.0,1.42,-.27,{c:TEAL,n:10});b.bar([[-1,1.36,-.27],[-1.06,1.25,-.28],[-.95,1.12,-.3]],.025,{c:TEAL,n:5});b.slab(star(.16,.55),.05,-.6,1.28,-.27,{c:'#e63e78',rx:.22});b.slab(star(.1,.55),.08,-.6,1.28,-.28,{c:'#ffc23a',rx:.22})
  // folded map with three pawns
  for(let i=0;i<4;i++){const x=-.2+i*.24,u=i%2?.05:0,v=i%2?0:.05;two(b,[x,1.02+u,-.42],[x+.24,1.02+v,-.42],[x+.24,1.02+v,.02],{c:i%2?PAPER2:PAPER});two(b,[x,1.02+u,-.42],[x+.24,1.02+v,.02],[x,1.02+u,.02],{c:i%2?PAPER2:PAPER})}
  for(const [x,z,c] of [[-.05,-.2,RED],[.3,-.3,'#ffc23a'],[.55,-.1,TEAL]])b.lathe([[.05,0],[.03,.05],[.02,.1],[.04,.13],[.001,.17]],x,1.07,z,{c,n:8})
  // tin with the ink sprite
  b.cyl(.23,.2,1.35,1.11,-.1,{c:[RED2,RED],n:14});b.ring(.23,.015,1.35,1.2,-.1,{c:BRASS,n:16,rx:PI/2});b.cyl(.24,.05,1.62,1.2,.2,{c:RED,n:14,rx:1.1,rz:-.3});b.lathe([[.17,0],[.19,.1],[.1,.24],[.05,.36],[.001,.44]],1.35,1.2,-.1,{c:['#5a5480','#c9c2e8'],n:7});for(const s of [-1,1])b.box(.06,.03,.02,1.35+s*.06,1.33,-.28,{c:'#ff5fc4',glow:true,rz:s*.4})
 })
}
// The drawing table by the press shows its back to the street: a sheet that everybody adds something to, and crayons to do it with.
function doodles(b){
 b.at(17.6,.08,59.08,PI,()=>{                                // local x runs west, -z is the street
  b.chamfer(1.42,.66,.05,0,.33,0,{c:[TEAL2,TEAL],r:.03});b.box(1.28,.5,.012,0,.33,-.032,{c:[PAPER2,PAPER]})
  const line=(pts,c,r=.012)=>b.bar(pts.map(([u,v])=>[u,.33+v,-.044]),r,{c,n:4,smooth:false})
  line(Array.from({length:22},(_,i)=>{const a=i*.62,q=.012+i*.0056;return [-.46+q*cos(a),.07+q*sin(a)]}),RED);inkStar(b,-.14,.44,-.044,.1,'#e8a21c',.2)
  line([[-.58,-.16],[-.5,-.08],[-.42,-.17],[-.34,-.08],[-.26,-.17],[-.18,-.08],[-.1,-.16]],'#7a48d8')
  // somebody's best friend: three eyes, one hat
  line(Array.from({length:13},(_,i)=>[.22+.15*cos(i*tau/12),-.02+.17*sin(i*tau/12)]),TEAL2);for(const u of [-.07,0,.07])b.cyl(.02,.012,.22+u,.36+.01*(u?0:3),-.044,{c:INK,n:8,rx:PI/2});line([[.15,-.09],[.19,-.12],[.25,-.12],[.29,-.09]],INK,.009);line([[.12,.15],[.22,.23],[.32,.15]],RED)
  line([[.44,-.2],[.44,.0],[.5,.12],[.56,.0],[.56,-.2],[.44,-.2]],'#2f7fd0');line([[.5,.12],[.5,.2],[.58,.17],[.5,.15]],RED,.009)
  // on top: a new sheet, a tin of crayons, three left lying about
  b.box(1.2,.012,.3,-.04,.675,.2,{c:PAPER,ry:.03});for(const [x,z,a,c] of [[-.42,.16,.5,RED],[-.3,.24,-.3,'#e8a21c'],[.1,.14,1.2,'#7a48d8']])b.cyl(.016,.16,x,.697,z,{c,n:6,rz:PI/2,ry:a})
  b.cyl(.06,.15,.5,.75,.2,{c:[RED2,RED],n:12});for(let i=0;i<6;i++)b.bar([[.5+.025*cos(i*1.05),.72,.2+.025*sin(i*1.05)],[.5+.06*cos(i*1.05),.92+.02*(i%3),.2+.06*sin(i*1.05)]],.012,{c:[RED,TEAL,'#e8a21c','#7a48d8','#2f7fd0',PAPER][i],n:5})
 })
}
// The paper imp behind the counter: a creased kite for a head, an ink-blot eye, a quiver of brushes.
function imp(b){
 b.lathe([[.36,0],[.3,.3],[.2,.62],[.1,.74]],0,.1,0,{c:['#a8a0a0','#e6dccb'],n:7});b.ring(.23,.03,0,.45,0,{c:RED,n:10,rx:PI/2})
 b.slab([[0,-.34],[.38,.02],[.05,.44],[-.36,.06]],.14,0,1.05,-.08,{c:[PAPER2,PAPER],bevel:.02});b.bar([[.05,1.48,-.05],[.0,1.6,0],[.14,1.74,.02],[.36,1.72,.05]],.025,{c:INK,n:5})
 b.ball(.1,-.15,1.1,-.19,{c:INK,detail:0,s:[1,1,.25]});for(let i=0;i<7;i++){const t=i*tau/7;b.bar([[-.15+.06*cos(t),1.1+.06*sin(t),-.18],[-.15+.16*cos(t),1.1+.16*sin(t),-.17]],.01,{c:INK,n:4,smooth:false})};b.ball(.04,.16,1.12,-.19,{c:INK,detail:0,s:[1,1,.3]})
 b.bar([[-.04,.92,-.18],[.08,.89,-.18],[.2,.97,-.17]],.013,{c:INK,n:4});b.bar([[-.2,.66,-.08],[-.46,.86,-.3],[-.6,1.02,-.5],[-.6,.9,-.56]],.05,{c:PAPER,n:6});b.bar([[.2,.62,-.08],[.42,.5,-.35],[.4,.42,-.55]],.05,{c:PAPER,n:6})
 b.cyl(.08,.36,.2,.8,.18,{c:BRASS,n:8,rz:-.4});for(let i=0;i<3;i++)b.bar([[.24+.03*i,.95,.18],[.38+.06*i,1.25,.2-.04*i]],.018,{c:i%2?RED:PAPER2,n:4,smooth:false})
 b.ball(.035,-.6,.78,-.56,{c:INK,s:[1,1.7,1],detail:1})
}
// The brush spirit floats before its mountain, white mask cut by one stroke, robe thinning into ink.
function spirit(b){
 const G='#9a93a8',G2='#4c4660',G3='#cbc4d4'
 b.bar([[.55,-1.75,.1],[.2,-1.45,.05],[-.12,-1.05,0],[-.1,-.5,0],[0,.1,0]],t=>.04+.36*t*(1.25-.35*t),{c:[INK,G],n:9,seg:14})
 b.lathe([[.4,-.3],[.34,.1],[.42,.42],[.26,.66],[.12,.74]],0,0,0,{c:[G2,G],n:9,s:[1,1,.72]});b.ring(.36,.045,0,-.02,0,{c:G3,n:14,rx:PI/2,s:[1,.72,1]});b.box(.24,.3,.12,-.32,-.16,-.12,{c:INK,bevel:.03})
 b.bar([[.24,.62,-.24],[-.02,.3,-.33],[-.2,.02,-.3]],.05,{c:G3,n:5});b.bar([[-.24,.62,-.24],[.02,.3,-.32]],.05,{c:G3,n:5})
 b.ball(.27,0,1.02,0,{c:INK,detail:1,s:[.92,1.15,1]});b.ball(.24,0,1.02,-.09,{c:'#fbf7ee',detail:2,s:[.86,1.15,.86]});b.bar([[-.17,1.12,-.27],[0,1.0,-.31],[.18,.96,-.26]],t=>.012+.03*sin(t*PI),{c:INK,n:5})
 // raised arm and lower arm, wide sleeves
 b.bar([[-.32,.56,0],[-.66,.72,-.12],[-.6,1.12,-.3]],t=>.17-.1*t,{c:[G2,G],n:7});b.bar([[.32,.54,0],[.7,.3,-.16],[.58,.06,-.36]],t=>.17-.09*t,{c:[G2,G],n:7})
 for(const [x,y,z,s] of [[-.66,.62,-.1,1],[.68,.22,-.14,-1]]){two(b,[x-.2,y+.12,z],[x+.2,y+.06,z],[x-.12*s,y-.72,z+.12],{c:G});two(b,[x-.2,y+.12,z],[x-.12*s,y-.72,z+.12],[x-.34*s,y-.5,z+.16],{c:G2})}
 b.bar([[-.95,1.62,-.34],[.95,-.5,-.42]],.062,{c:[PAPER2,PAPER],n:8,smooth:false});for(const t of [.2,.45,.7])b.ring(.07,.014,-.95+1.9*t,1.62-2.12*t,-.34-.08*t,{c:PAPER2,n:8,rx:PI/2-.7,ry:0})
 b.bar([[.95,-.5,-.42],[1.06,-.62,-.42]],.11,{c:BRASS,n:8,smooth:false});b.bar([[1.06,-.62,-.42],[1.3,-.92,-.44],[1.62,-1.12,-.46]],t=>.14*(1-t*.92),{c:'#e9e2da',n:9,seg:5});b.bar([[1.32,-.93,-.45],[1.64,-1.13,-.47]],t=>.13*(1-t*.9),{c:INK,n:8,seg:3})
 for(const [x,y,z] of [[-.6,1.2,-.36],[.56,-.05,-.42]]){b.ball(.085,x,y,z,{c:INK,detail:1})}
}
// The east wall behind the gears: a proof drying in folds, ink in glass over a drip tray, and rollers hung to dry above the
// flat-file cabinet. The Doodlevolt case stands on the cabinet (moved there in plan_north.py).
function inkwall(b){
 b.at(22.86,0,63.75,-PI/2,()=>{                              // local x runs south, -z is the room
  b.box(2.95,6.9,.04,0,3.53,.0,{c:['#4a2f6a','#7a4a92']});for(const y of [1.42,3.9,5.7])b.box(2.95,.1,.09,0,y,-.03,{c:WOOD2});for(const x of [-1.42,-.42,1.42])b.box(.1,6.9,.09,x,3.53,-.03,{c:WOOD2})
  // cabinet: flat drawers under the case, one not quite shut, and a lower press for blotting paper beside it
  b.chamfer(1.4,.45,.82,.32,.315,-.42,{c:[WOOD,WOOD2],r:.03});b.chamfer(.62,.56,.36,-.72,.37,-.2,{c:[WOOD,WOOD2],r:.03});b.box(.66,.045,.4,-.72,.67,-.2,{c:['#4a1f36','#8a3a50']})
  for(let j=0;j<3;j++){const o=j===2?.06:0;b.box(1.28,.12,.03,.32,.17+j*.14,-.84-o,{c:[TEAL2,TEAL]});for(const s of [-.4,.4])b.box(.2,.04,.03,.32+s,.18+j*.14,-.865-o,{c:PAPER});if(o)b.box(1.18,.012,.1,.32,.5,-.83,{c:PAPER})}
  for(let j=0;j<5;j++)b.box(.5,.05,.03,-.72,.2+j*.09,-.385,{c:j%2?PAPER2:PAPER});b.box(.52,.1,.3,-.72,.74,-.2,{c:PAPER});b.slab(star(.12),.02,-.72,.74,-.36,{c:RED})
  // rollers, still wet
  for(const s of [-.36,.98])b.chamfer(.08,.98,.1,s,1.86,-.09,{c:[WOOD,WOOD2],r:.02})
  ;[[RED2,RED],[TEAL2,TEAL],['#c9822a','#ffc23a']].forEach((c,i)=>{const y=1.55+i*.3;b.cyl(.1,.98,.31,y,-.24,{c,n:12,rz:PI/2});for(const s of [-1,1]){b.cyl(.035,.16,.31+s*.56,y,-.24,{c:PAPER2,n:8,rz:PI/2});b.bar([[.31+s*.62,y,-.24],[.31+s*.67,y+.05,-.14]],.022,{c:BRASS,n:5,smooth:false})}
   for(let k=0;k<3;k++){const x=.0+k*.27+.09*i;b.bar([[x,y-.09,-.27],[x+.01,y-.13-.03*((k+i)%3),-.28]],t=>.016+.012*t,{c:c[1],n:5,seg:2})}})
  // three jars, a tap under each, one pipe that feeds them all
  b.bar([[-1.3,4.05,-.12],[-1.3,3.1,-.12],[-1.2,2.92,-.16],[-.55,2.92,-.16]],.045,{c:[BRASS2,BRASS],n:7})
  ;[RED,TEAL,'#7a48d8'].forEach((c,i)=>{const x=-1.2+i*.3,y=1.95
   b.bar([[x,2.92,-.16],[x,2.5,-.2]],.026,{c:BRASS,n:6,smooth:false});b.cyl(.12,.05,x,2.48,-.2,{c:[BRASS2,BRASS],n:12});b.cyl(.115,.38-.09*i,x,2.05+(.38-.09*i)/2,-.2,{c,n:12,glow:true});b.cyl(.118,.09*i+.03,x,2.43-(.09*i)/2,-.2,{c:'#e8dcf0',n:12});b.cyl(.13,.06,x,2.02,-.2,{c:[BRASS2,BRASS],n:12})
   b.bar([[x,2.0,-.2],[x,1.8,-.2],[x,1.74,-.28]],.024,{c:BRASS,n:6});b.box(.12,.025,.025,x,1.88,-.25,{c:RED});b.ball(.022,x,1.66,-.285,{c,detail:1,s:[1,1.6,1]})})
  b.chamfer(.98,.08,.3,-.9,1.44,-.24,{c:[BRASS2,BRASS],r:.02});b.box(.88,.02,.22,-.9,1.482,-.24,{c:INK})
  // the proof: folds of paper under the roof beam, one print to a fold
  const N=9,W=.42,X=-.88,at=i=>[-.1-(i%2?.3:.04),6.75-i*.4];b.bar([[X-W-.1,6.78,-.14],[X+W+.1,6.78,-.14]],.04,{c:[BRASS2,BRASS],n:7,smooth:false})
  for(let i=0;i<N;i++){const [z0,y0]=at(i),[z1,y1]=at(i+1),c=i%2?mix(PAPER,'#c98a4a',.3):PAPER,q=(u,v)=>[X+u*W,y0+(y1-y0)*v,z0+(z1-z0)*v-.012]
   two(b,[X-W,y0,z0],[X+W,y0,z0],[X+W,y1,z1],{c});two(b,[X-W,y0,z0],[X+W,y1,z1],[X-W,y1,z1],{c})
   if(i%2===0){const S=star(.42).map(([u,v])=>q(u*1.0,.5-v));b.bar(S,.02,{c:RED,closed:true,n:4,smooth:false})}
   else for(let k=0;k<3;k++)b.bar([-.7,-.3,.15,.6].map(s=>q(s,.28+k*.2+.09*sin(s*6))),.018,{c:TEAL,n:4,smooth:false})}
 })
}
export function ink(){
 hero('Ink Arcade · drawing table','shell0',doodles)
 hero('Ink Arcade · ink wall','shell0',inkwall)
 hero('Ink Arcade · press','shell0',press);hero('Ink Arcade · ribbon','lid0',ribbon);hero('Ink Arcade · paper mountain','shell0',mountain);hero('Ink Arcade · timber','lid0',frame);hero('Ink Arcade · counter','shell0',counter)
 const A=mover('Ink Arcade · upper drum','shell0',21.92,4.62,59.92,0,drum(1)),B=mover('Ink Arcade · lower drum','shell0',21.92,3.15,59.92,0,drum(-1)),g1=mover('Ink Arcade · gear','shell0',22.35,4.4,62.75,0,gear(.95,16)),g2=mover('Ink Arcade · pinion','shell0',22.35,2.95,63.2,0,gear(.55,9))
 const K=mover('Ink Arcade · brush spirit','shell0',20.9,5.0,63.6,.5,spirit),I=mover('Ink Arcade · paper imp','shell0',18.9,.5,62.95,0,imp)
 every(t=>{A.rotation.z=t*.16;B.rotation.z=-t*.16;g1.rotation.x=t*.2;g2.rotation.x=.17-t*.2*16/9;K.position.y=5.0+.12*Math.sin(t*.9);K.rotation.z=.05*Math.sin(t*.7);I.rotation.z=.04*Math.sin(t*1.9)})
}
