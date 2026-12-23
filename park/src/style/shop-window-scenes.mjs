// What stands in the shop windows of park/walls.mjs. Every land tells its own short stories, cut from paper and built small:
// light papers at the back, darker ones towards the glass, one hero in the middle, and nobody sees the lamp.
//   scene(b,land,n,{hw,y0,top,move})   n counts the windows of a land; from the fourth on a story goes on or changes color
// hw is half the width inside the frame, y0 the stage, top the crown. Everything stays between z -.045 and -.28.
// move(x,y,z,build,step) is given to one window of a land: that piece moves, slowly. Without it the same piece stands still.
import {mix,PI,tau,sin,cos} from '../core/prop-kit.mjs'
const INK='#1d1230',CREAM='#fff0cf',rnd=i=>{const s=sin(i*127.1+9.2)*43758.5;return s-Math.floor(s)}

// ------------------------------------------------------------------ paper
// a cut shape round its own middle, one triangle to an edge; the moon is hollow and needs a slab
const flat=(b,pts,z,c,x=0,y=0,rz=0,glow=true)=>{const C=cos(rz),D=sin(rz),q=pts.map(([u,v])=>[x+u*C-v*D,y+u*D+v*C,z]);b.tri(...q.flatMap((p,i)=>[[x,y,z],p,q[(i+1)%q.length]]),{c,glow})}
const starP=(r,n=8,k=.42)=>Array.from({length:2*n},(_,i)=>{const a=PI/2+i*PI/n,q=i%2?r*k:r;return[q*cos(a),q*sin(a)]})
const disc=(r,n=18)=>Array.from({length:n},(_,i)=>[r*cos(i*tau/n),r*sin(i*tau/n)])
const gearP=(r,n)=>Array.from({length:4*n},(_,i)=>{const a=(i+.5)*tau/4/n,q=i%4<2?r:r*.8;return[q*cos(a),q*sin(a)]})
const moonP=(r,n=11,open=.5)=>{const o=[],u=[],c=r*open,q=Math.hypot(r*cos(PI*.3)-c,r*sin(PI*.3)),a0=Math.atan2(r*sin(PI*.3),r*cos(PI*.3)-c)
 for(let i=0;i<=n;i++){const a=PI*.3+i/n*PI*1.4;o.push([r*cos(a),r*sin(a)])}for(let i=1;i<n;i++){const a=tau-a0-(i/n)*(tau-2*a0);u.push([c+q*cos(a),q*sin(a)])}return[...o,...u]}
// a strip of paper across the window whose upper edge follows f(u), u from -1 to 1, with a pale cut edge
function hill(b,w,z,f,c,edge=mix(Array.isArray(c)?c[1]:c,'#ffffff',.3),n=16){
 const {hw,y0}=w,at=i=>-1+2*i/n,low=[],cut=[]
 for(let i=0;i<n;i++){const u=at(i),v=at(i+1),a=y0+f(u),d=y0+f(v)
  low.push([u*hw,y0,z],[v*hw,y0,z],[v*hw,d,z],[u*hw,y0,z],[v*hw,d,z],[u*hw,a,z]);cut.push([u*hw,a,z],[v*hw,d,z],[v*hw,d+.02,z],[u*hw,a,z],[v*hw,d+.02,z],[u*hw,a+.02,z])}
 b.tri(...low,{c,glow:true});b.tri(...cut,{c:edge,glow:true})
}
// the cut-out frame next to the glass: two sides and a top, one wavy edge
function frame(b,w,f,c,z=-.255){
 const {hw,y0,top}=w,n=9,e=mix(c,'#ffffff',.22),q=(a,p,r,s,k,g=true)=>{b.tri(a,p,r,{c:k,glow:g});b.tri(a,r,s,{c:k,glow:g})}
 for(const s of[-1,1])for(let i=0;i<n;i++){const y=y0+(top-y0)*i/n,Y=y0+(top-y0)*(i+1)/n,x=hw-f(i/n),X=hw-f((i+1)/n),L=(p,y,k)=>[s*p,y,z+k]
  const F=(p,P,r,R,k,c)=>s>0?q(L(p,y,k),L(r,y,k),L(R,Y,k),L(P,Y,k),c):q(L(r,y,k),L(p,y,k),L(P,Y,k),L(R,Y,k),c)
  F(x,X,hw,hw,0,c);F(x-.016,X-.016,x,X,.003,e)}
 for(let i=0;i<14;i++){const u=-1+i/7,v=u+1/7,h=y=>top-1.25*f(.5+.5*Math.abs(y));q([u*hw,h(u),z],[v*hw,h(v),z],[v*hw,top,z],[u*hw,top,z],c);q([u*hw,h(u)-.016,z+.003],[v*hw,h(v)-.016,z+.003],[v*hw,h(v),z+.003],[u*hw,h(u),z+.003],e)}
}
const sky=(b,w,lo,hi)=>b.box(2*w.hw,w.top-w.y0,.012,0,(w.y0+w.top)/2,-.05,{c:[lo,hi],glow:true})
// light behind the hero; the edge of the window cuts it off
let edge={hw:1,top:3}
const inside=([x,y])=>[Math.max(-edge.hw,Math.min(edge.hw,x)),Math.min(edge.top,y)]
const halo=(b,x,y,r,c,n=20)=>c.forEach((k,i)=>flat(b,disc(r*(1-i/c.length),n).map(([u,v])=>{const p=inside([x+u,y+v]);return[p[0]-x,p[1]-y]}),-.062-.008*i,k,x,y))
const rays=(b,x,y,r0,r1,n,c,z=-.06)=>{for(let i=0;i<n;i++){const a=(i+.5)*tau/n,d=PI/n*.5,far=(r,a)=>Math.min(r,(edge.hw-Math.sign(cos(a))*x)/Math.abs(cos(a)||1e-6),sin(a)>0?(edge.top-y)/sin(a):r),p=(r,a)=>{const q=far(r,a);return[x+q*cos(a),y+q*sin(a),z]};b.tri(p(r0,a-d*.5),p(r1,a-d),p(r1,a+d),{c,glow:true});b.tri(p(r0,a-d*.5),p(r1,a+d),p(r0,a+d*.5),{c,glow:true})}}
const stars=(b,w,n,c,k=0,y=.45)=>{for(let i=0;i<n;i++)flat(b,starP(.018+.02*rnd(i+k),4,.3),-.066,c,(rnd(i*3+k)*2-1)*w.hw*.9,w.y0+(w.top-w.y0)*(y+(.95-y)*rnd(i*5+k+1)))}

// ------------------------------------------------------------------ a small somebody: feet at (x,y), s metres tall
function pip(b,x,y,s,{a='#ff8f6a',d='#5ff0e0',eyes=2,crest='ears',hands=[[-.34,.3],[.34,.3]],z=-.17,ry=0,sit=false}={}){
 b.at(x,y,z,ry,()=>{
  b.lathe([[.1,0],[.23,.06],[.26,.2],[.19,.4],[.1,.5]],0,sit?0:.06,0,{n:7,c:[mix(a,INK,.3),a]});if(!sit)for(const k of[-1,1])b.ball(.085,k*.12,.05,-.05,{c:mix(a,INK,.35),detail:0,s:[1,.7,1.3]})
  b.ball(.25,0,.68,0,{c:[a,mix(a,'#ffffff',.25)],n:7,s:[1.15,.9,1]})
  const E=eyes===1?[[0,.11]]:eyes===3?[[-.15,.07],[.15,.07],[0,.085]]:[[-.11,.085],[.11,.085]]
  E.forEach(([u,r],i)=>{const v=.7+(eyes===3&&i===2?.12:0);b.cyl(r,.04,u,v,-.225,{c:'#ffffff',n:8,rx:PI/2});b.cyl(r*.55,.02,u+.012,v-.008,-.252,{c:INK,n:6,rx:PI/2});b.ball(r*.2,u-.012,v+.03,-.266,{c:'#ffffff',gem:true})})
  hands.forEach(([u,v],i)=>{const k=i?1:-1;b.bar([[k*.19,.4,0],[(k*.24+u)/2+k*.05,(.36+v)/2-.04,-.04],[u,v,-.07]],.045,{c:a,n:4,seg:3});b.ball(.065,u,v,-.07,{c:d,detail:0})})
  if(crest==='ears')for(const k of[-1,1])b.slab([[0,0],[k*.1,.02],[k*.2,.3]].sort((p,q)=>k*(p[0]-q[0])),.05,k*.1,.86,0,{c:d})
  if(crest==='fan')for(let i=-2;i<=2;i++)b.slab([[-.035,0],[.035,0],[.06,.2],[0,.27],[-.06,.2]],.04,.08*i,.86-.02*i*i,0,{c:i%2?a:d,rz:-.35*i})
  if(crest==='cap'){b.lathe([[.26,0],[.22,.1],[.06,.17]],0,.82,0,{n:8,c:[mix(d,INK,.3),d]});b.slab([[-.17,0],[.17,0],[.12,-.05],[-.12,-.05]],.12,0,.84,-.24,{c:d})}
  if(crest==='stalk')for(const k of[-1,1]){b.bar([[k*.08,.88,0],[k*.16,1.02,0],[k*.13,1.12,0]],.018,{c:a,n:3,seg:3});b.ball(.055,k*.13,1.14,0,{c:d,detail:0})}
  if(crest==='curl')b.bar([[0,.88,0],[.02,1.04,0],[.12,1.08,0],[.13,.99,0]],t=>.05*(1-t)+.012,{c:d,n:5,seg:6})
 },[s/1.1,s/1.1,s*.62])
}
const leafP=(l,r)=>[[0,0],[r,l*.4],[r*.6,l*.78],[0,l],[-r*.6,l*.78],[-r,l*.4]]
const parcel=(b,x,y,w,h,z,c,s,rz=0)=>b.at(x,y,z,0,()=>{b.box(w,h,.12,0,0,0,{c:[mix(c,INK,.2),c],rz});b.box(w*.13,h*1.02,.125,0,0,0,{c:s,rz});b.box(w*1.02,h*.13,.125,0,0,0,{c:s,rz})})
const stamp=(b,x,y,rz,c,z=-.2,k=1)=>{b.box(.1*k,.12*k,.006,x,y,z,{c:CREAM,rz});b.box(.072*k,.088*k,.006,x,y,z-.006,{c,rz});flat(b,starP(.026*k,4,.45),z-.012,CREAM,x,y,rz,false)}

// ------------------------------------------------------------------ the stories
const S={}
const deco=n=>(u,h=.12)=>h*(1+Math.floor((1-Math.abs(((u*n)%1+1)%1-.5)*2)*3)/2)
S.star=[
 // the parcel balloon is losing its stamps; next time it hangs lower and the clerk clings on below
 (b,w,k)=>{const {hw,y0,move}=w,[A,B]=[['#ff6f4f','#fff0cf'],['#8a5ae0','#ffd24a']][k%2],cx=-.06
  sky(b,w,'#3fc4b4','#0d4a54');halo(b,cx,y0+1.22,.92,['#1f7f83','#49b9a8','#ffe39a']);rays(b,cx,y0+1.22,.62,1.5,12,'#3aa79c');stars(b,w,7,CREAM,3,.6)
  hill(b,w,-.085,u=>.34+.1*Math.abs(sin(u*5+1)),['#157a80','#2f9b98']);hill(b,w,-.115,u=>.1+deco(5)(u,.13),['#0c4650','#157a80']);hill(b,w,-.245,u=>.07+.03*Math.abs(sin(u*9)),'#08333c');frame(b,w,t=>.05+.035*Math.floor(3*Math.abs(((t*3)%1)-.5)*2),'#08333c')
  const balloon=q=>{q.at(0,0,0,k?.0:0,()=>{for(let i=0;i<12;i++)q.lathe([[.06,-.5],[.2,-.4],[.42,-.05],[.44,.16],[.32,.38],[.05,.48]],0,0,0,{n:1,arc:tau/12*1.03,ry:i*tau/12,c:i%2?[mix(A,INK,.25),A]:[mix(B,'#c98a4a',.35),B]})
    q.slab(starP(.17),.03,0,.1,-.44,{c:['#ff9a2e','#ffe07a']});q.ring(.21,.03,0,-.42,0,{c:'#ccd5e8',rx:PI/2,n:14,m:5})
    for(const s of[-1,1])for(const z of[-.12,.1])q.bar([[s*.18,-.42,z],[s*.15,-.8,z]],.012,{c:CREAM,n:3,seg:1})
    q.box(.4,.27,.34,0,-.93,0,{c:['#9a5a2c','#e0a05a'],bevel:.02});q.box(.05,.28,.35,0,-.93,0,{c:'#ff5f7a'});q.box(.41,.04,.35,0,-.95,0,{c:'#ff5f7a'})},[1,1,.42])
   if(k%2)pip(q,.02,-1.4,.4,{a:'#ffb53f',d:'#ff6f8f',crest:'cap',z:0,hands:[[-.16,1.0],[.2,1.02]]});else pip(q,.0,-.84,.36,{a:'#a878ff',d:'#ffd24a',crest:'cap',z:.02,sit:true,hands:[[-.32,.5],[.5,.12]]})}
  const yy=y0+(k%2?1.46:1.32);move?move(cx,yy,-.165,balloon,(o,t)=>{o.position.y+=.025*sin(t*.6);o.rotation.z=.03*sin(t*.43)}):b.at(cx,yy,-.165,0,()=>balloon(b))
  const C=['#ff5f7a','#4cb6ff','#ffb53f','#5fd38a','#b46bff'];for(let i=0;i<9;i++){const t=i/8;stamp(b,.3+.32*t+.1*sin(i*2.3),y0+1.0-.8*t+.08*rnd(i),1.4*sin(i*1.9),C[i%5],-.2-.02*(i%3),1+.25*(i%2))}
  for(let i=0;i<(k%2?9:5);i++)stamp(b,hw*.5+.13*(i%4)-.12,y0+.13+.045*(i>>2),rnd(i+4)*3,C[(i+2)%5],-.225)
  parcel(b,-hw*.66,y0+.17,.26,.22,-.18,'#e8b06a','#4cb6ff');parcel(b,-hw*.6,y0+.35,.17,.14,-.18,'#ff9fb4','#fff0cf',.1)},
 // one letter, much too big, and three who carry it up the stairs
 (b,w)=>{const {y0,hw}=w,Y=y0+1.2;sky(b,w,'#ffb978','#8a2f6a');halo(b,0,Y,.95,['#a8447a','#e2707a','#ffc07a','#ffe39a']);rays(b,0,Y,.95,1.7,14,'#c0567c');stars(b,w,6,CREAM,11,.6)
  hill(b,w,-.1,u=>.2+deco(3)(u,.2),['#5a2a66','#8a3f7c']);frame(b,w,t=>.05+.03*(Math.floor(t*9)%3),'#3a1a4a')
  for(let i=0;i<4;i++)b.box(2*hw*(1-.0*i),.09,.17-.035*i,0,y0+.045+.08*i,-.18+.018*i,{c:i%2?'#157a80':'#4db3b0'})
  b.at(0,Y,-.18,0,()=>{for(const s of[-1,1])for(let i=0;i<5;i++)b.slab([[0,-.05],[.5-.07*i,.02],[.56-.08*i,.09],[.44-.06*i,.1],[0,.07]].map(([x,y])=>[s*x,y]),.02,s*.5,.2-.1*i,.05-.012*i,{c:i%2?'#4db3b0':'#ccfff0',rz:s*(.62-.24*i)})
   b.box(1.12,.74,.07,0,0,0,{c:['#f0c890','#fff4dc'],bevel:.015});b.tri([-.55,.36,-.04],[0,-.06,-.055],[.55,.36,-.04],{c:'#ff8f6a'})
   for(const s of[-1,1])b.bar([[s*.54,-.35,-.04],[s*.12,.02,-.042]],.01,{c:'#c98a5a',n:3,seg:1});b.slab(starP(.16),.04,0,-.04,-.075,{c:['#c9304a','#ff6f7a']});b.ball(.05,0,-.04,-.1,{c:'#ffd24a',gem:true})
   stamp(b,.42,.2,.08,'#5f6fe0',-.05,1.7);for(let i=0;i<3;i++)b.box(.3-.06*i,.022,.006,-.3+.03*i*-1,-.12-.06*i,-.04,{c:'#8a5a7a'})})
  pip(b,-.44,y0+.3,.57,{a:'#5fd38a',d:'#ffd24a',crest:'stalk',hands:[[-.2,.98],[.24,.98]]});pip(b,0,y0+.3,.51,{a:'#ff8a5a',d:'#5ff0e0',eyes:1,crest:'cap',hands:[[-.3,1.09],[.3,1.09]]});pip(b,.44,y0+.3,.555,{a:'#8f7af0',d:'#ff8fc0',crest:'fan',eyes:3,hands:[[-.24,1],[.2,1]]})},
 // the night sorter has eight arms and still not enough
 (b,w)=>{const {y0,hw}=w,Y=y0+1.0;sky(b,w,'#4a3aa8','#1a1650');stars(b,w,8,'#ffe39a',21,.7)
  halo(b,0,Y,.98,['#2f2a7a','#5f56c8','#ffd98a']);frame(b,w,t=>.05+.035*Math.abs(sin(t*14)),'#120f3a');hill(b,w,-.245,u=>.09,'#120f3a')
  const C=['#ff7a5a','#ffd24a','#5fd3a0','#4cb6ff','#ff8fc0'];
  for(let i=0;i<8;i++){const a=(i+.5)*tau/8,x=.78*cos(a),y=Y+.02+.78*sin(a);b.box(.3,.26,.05,x,y,-.1,{c:['#0c4d56','#1f8a8c'],rz:0});b.box(.23,.19,.02,x,y,-.13,{c:'#0a2230'});for(let j=0;j<2;j++)b.box(.17,.02,.02,x,y-.06+.05*j,-.145,{c:j?CREAM:C[(i+j)%5]})
   const A=a+.05*sin(i*3),ex=.58*cos(A),ey=.58*sin(A);b.bar([[.2*cos(a),Y-.05+.16*sin(a),-.17],[.42*cos(a+.35),Y+.42*sin(a+.35),-.2],[ex,Y+ey,-.215]],t=>.05*(1-t)+.024,{c:['#d0508f','#ff9fc8'],n:5,seg:6});b.ball(.045,ex,Y+ey,-.215,{c:'#5ff0e0',detail:0})
   if(i%2)parcel(b,ex*1.12,Y+ey*1.14,.15,.12,-.215,C[i%5],CREAM,.3*sin(i));else{b.box(.2,.13,.012,ex*1.1,Y+ey*1.16,-.235,{c:'#fff4dc',rz:.3*cos(i*2)});b.ball(.022,ex*1.1,Y+ey*1.16,-.245,{c:C[(i>>1)%5],gem:true})}}
  b.at(0,Y-.14,-.17,0,()=>{b.lathe([[.14,-.3],[.3,-.18],[.3,.08],[.2,.26],[.03,.36]],0,0,0,{n:10,c:['#a02f78','#ff8fc0'],s:[1,1,.45]});for(const [x,y,r] of[[-.14,.1,.075],[.14,.1,.075],[0,.18,.095]]){b.cyl(r,.03,x,y,-.13,{c:'#ffffff',n:9,rx:PI/2});b.cyl(r*.5,.02,x+.012,y-.01,-.15,{c:INK,n:7,rx:PI/2})}
   b.bar([[-.09,-.05,-.135],[0,-.09,-.142],[.09,-.05,-.135]],.014,{c:INK,n:3,seg:3});b.slab([[-.22,0],[.22,0],[.18,.1],[-.18,.1]],.12,0,.3,-.04,{c:['#0c4d56','#2fa5a5']});b.slab(starP(.07),.03,0,.36,-.12,{c:'#ffd24a'})})
  parcel(b,-hw*.62,y0+.16,.3,.2,-.2,'#e8b06a','#ff5f7a');parcel(b,hw*.62,y0+.18,.24,.24,-.2,'#5fb8d8','#ffd24a');parcel(b,hw*.35,y0+.14,.18,.14,-.21,'#ff9f6a','#fff0cf')},
]
S.tide=[
 // a wave stands up and a very small boat rides it; next time the boat has left the water
 (b,w,k)=>{const {y0,hw,move}=w,m=k%2?-1:1;sky(b,w,k%2?'#ffc27a':'#7fe0e0',k%2?'#c04a8a':'#3a4fb0');halo(b,m*.42,y0+.6,.34,k%2?['#e8688a','#ffd98a']:['#8fd8e8','#fff0cf']);
  hill(b,w,-.085,u=>.24+.05*sin(u*8),['#2a6fa8','#4aa0c8']);frame(b,w,t=>.04+.025*sin(t*16)**2,'#2f2350')
  b.at(0,y0,-.15,0,()=>{const W=[[-.8,-.02],[-.42,.12],[-.14,.38],[.08,.66],[.32,.78],[.56,.68],[.6,.48],[.46,.36],[.32,.44],[.38,.55]];for(let j=0;j<4;j++){const q=1-.17*j
   b.bar(W.slice(0,j>2?8:10).map(([x,y])=>[m*(.4+(x-.4)*q),.52+(y-.52)*q-.05*j*(x<0?1:0),-.024*j]),t=>(.13-.02*j)*(1-t*.72),{c:[['#14607a','#1f98a8'],['#1f98a8','#4fd0c8'],['#4fd0c8','#a8f4e4'],['#d8fff4','#ffffff']][j],n:5,seg:14})}},[1,1,.8])
  for(let i=0;i<9;i++)b.ball(.024+.02*rnd(i),m*(.3+.42*rnd(i+3)),y0+.2+.18*rnd(i+8),-.2,{c:'#ffffff',detail:0})
  const boat=q=>{q.at(0,0,0,0,()=>{q.slab([[-.24,.1],[.24,.1],[.15,-.05],[-.13,-.05]],.13,0,0,0,{c:['#c9442f','#ff8a5a']});q.box(.02,.42,.02,.02,.3,0,{c:'#e0a34a'});q.slab([[0,0],[.22,.05],[0,.36]],.014,.035,.14,0,{c:['#ffd27a','#fff4dc']});q.slab([[0,0],[0,.26],[-.14,.03]],.014,.005,.16,0,{c:'#ff8fb0'})});pip(q,-.12,.04,.2,{a:'#b46bff',d:'#ffd24a',crest:'curl',z:-.05,sit:true})}
  const bx=-m*(k%2?.3:.46),by=y0+(k%2?.6:.36);move?move(bx,by,-.18,boat,(o,t)=>{o.rotation.z=.1+.09*sin(t*.7);o.position.y+=.015*sin(t*.9)}):b.at(bx,by,-.18,0,()=>b.at(0,0,0,0,()=>boat(b)))
  hill(b,w,-.235,u=>.13+.035*sin(u*11+(k?2:0)),['#14506e','#1f7f9a'],'#a8f4e4');if(k%2)for(let i=0;i<5;i++)b.ball(.02,bx-.18+.09*i,by-.12-.03*(i%2),-.2,{c:'#d8fff4',gem:true})},
 // the moon sits in a boat and has a star on the line
 (b,w)=>{const {y0,hw}=w;sky(b,w,'#8a6ae0','#231a55');stars(b,w,10,'#ffe8b0',5,.45);halo(b,-.2,y0+.5,.44,['#5a45b0','#8f78e0','#ffcf9a']);frame(b,w,t=>.04+.025*Math.abs(sin(t*11)),'#1c1440')
  hill(b,w,-.09,u=>.2+.03*sin(u*9),['#2f4fa8','#5a80d8'])
  b.at(-.24,y0+.24,-.16,0,()=>{b.slab([[-.42,.1],[.42,.16],[.26,-.08],[-.26,-.08]],.15,0,0,0,{c:['#1c6a70','#4fd0b8']});b.box(.75,.025,.16,0,.1,0,{c:'#e0a34a',rz:.07})
   b.slab(moonP(.31,12),.07,.02,.32,0,{c:['#ffb45a','#fff0b8'],rz:.18,bevel:.015});b.bar([[-.2,.36,-.06],[-.16,.33,-.065],[-.11,.35,-.06]],.012,{c:'#8a3f2f',n:3,seg:3});b.ball(.045,-.12,.25,-.05,{c:'#ff8a6a',detail:0,s:[1,1,.3]})
   b.bar([[.0,.2,-.05],[.24,.42,-.06],[.62,.62,-.04]],t=>.016*(1-t)+.007,{c:'#e0a34a',n:4,seg:5});b.bar([[.0,.18,-.05],[.12,.25,-.06],[.2,.36,-.06]],.028,{c:'#ffd27a',n:4,seg:3});b.bar([[.62,.62,-.04],[.67,.3,-.04],[.68,.1,-.04]],.005,{c:CREAM,n:3,seg:2})})
  b.slab(starP(.16,5,.48),.06,.45,y0+.3,-.18,{c:['#ff9a2e','#fff0a0'],glow:true,rz:.25});for(const s of[-1,1])b.ball(.018,.43+s*.04,y0+.32,-.216,{c:INK,gem:true});for(let i=0;i<3;i++)b.ring(.16+.09*i,.012,.46,y0+.19,-.17,{c:i?'#7fa8f0':'#fff0cf',rx:PI/2-.35,n:14,m:3,s:[1,1,1]})
  hill(b,w,-.235,u=>.12+.03*sin(u*12+1),['#1c2f80','#3558b8'],'#b8ccff');for(const x of[-hw*.78,hw*.8])for(let i=0;i<3;i++)b.slab(leafP(.3+.08*i,.05),.02,x+(i-1)*.05,y0+.05,-.25,{c:i%2?'#3fb7a6':'#7fe0a8',rz:(i-1)*.35})},
 // the spring caught one drop with a garden in it
 (b,w)=>{const {y0,hw}=w,Y=y0+.52;sky(b,w,'#ffd9a0','#e2708a');halo(b,0,Y,.52,['#f0909a','#ffc0a0','#fff0cf']);rays(b,0,Y,.5,1.1,16,'#f7a89a');frame(b,w,t=>.04+.028*Math.abs(sin(t*9)),'#4b2a6a');hill(b,w,-.1,u=>.13+.05*cos(u*6),['#8a4a9a','#b46ab0'])
  b.lathe([[.0,-.3],[.16,-.27],[.28,-.13],[.3,.02],[.22,.18],[.09,.32],[0,.44]],0,Y,-.165,{n:14,c:['#4fc8e8','#d8fbff'],glass:true,s:[1,1,.42]});b.bar([[-.2,.12,-.29],[-.24,0,-.292],[-.2,-.12,-.29]].map(([x,y,z])=>[x,Y+y,z+.02]),.014,{c:'#ffffff',n:3,seg:4,glow:true})
  b.slab([[-.22,0],[.22,0],[.14,-.1],[0,-.14],[-.14,-.1]],.12,0,Y-.1,-.14,{c:['#7a5340','#5fb87a']});b.box(.13,.12,.08,-.05,Y-.04,-.15,{c:'#fff0cf'});b.slab([[-.1,0],[.1,0],[0,.12]],.1,-.05,Y+.02,-.15,{c:'#ff6f5a'});b.box(.035,.06,.01,-.05,Y-.065,-.195,{c:'#ffb53f',glow:true})
  b.bar([[.1,Y-.1,-.15],[.11,Y+.03,-.15]],.012,{c:'#8a5a3a',n:3,seg:1});for(const [x,y,r]of[[.1,.08,.065],[.15,.04,.045],[.06,.05,.04]])b.ball(r,x,Y+y,-.15,{c:['#2f9b7a','#9be88a'],detail:0})
  for(const s of[-1,1]){b.bar([[s*.1,y0+.04,-.17],[s*.34,y0+.14,-.17],[s*.44,y0+.36,-.17],[s*.34,y0+.52,-.17],[s*.27,y0+.42,-.18],[s*.33,y0+.36,-.18]],t=>.03*(1-t)+.012,{c:['#8d5a2b','#f0b65a'],n:5,seg:12});b.ball(.03,s*.33,y0+.37,-.19,{c:'#ff8fb0',gem:true})}
  b.lathe([[.3,0],[.26,.05],[.12,.09],[.1,.18],[.17,.22]],0,y0,-.17,{n:12,c:['#8d5a2b','#ffd27a'],s:[1,1,.45]})
  pip(b,-hw*.74,y0+.04,.36,{a:'#4fc8b8',d:'#ff8fb0',crest:'fan',hands:[[-.2,.9],[.42,.75]]});pip(b,hw*.74,y0+.04,.31,{a:'#ffb05a',d:'#b46bff',eyes:1,crest:'curl',hands:[[-.4,.8],[.3,.25]]})
  hill(b,w,-.25,u=>.05+.02*sin(u*14),'#3a2058')},
]
S.collect=[
 // the greatest eye in the quarter looks at the smallest thing in it
 (b,w,k)=>{const {y0,hw}=w,[I,J,K]=[['#1f9a7a','#a8f0b0','#5a2a7a'],['#d8622f','#ffd27a','#1f5a6a'],['#6a5ae0','#c8c0ff','#8a2f4a']][k%3],x=-.12,Y=y0+.86
  sky(b,w,'#e8f0a8','#3b7d57');rays(b,x,Y,.3,1.8,16,'#6aa86a');frame(b,w,t=>.05+.03*sin(t*13)**2,'#143528');hill(b,w,-.08,u=>.34+.14*cos(u*3),['#2f6b52','#4f8f68'])
  b.lathe([[.62,0],[.6,.4],[.46,.8],[.3,1.12],[.05,1.26]],x-.06,y0,-.11,{n:10,c:[mix(K,INK,.3),mix(K,'#ffffff',.15)],s:[1,1,.12]})
  flat(b,disc(.36,18),-.18,'#fffbe8',x,Y,0,false);flat(b,disc(.24,16),-.19,[I,J],x+.03,Y-.05,0,false);flat(b,disc(.11,12),-.2,INK,x+.04,Y-.07,0,false);flat(b,disc(.045,8),-.21,'#ffffff',x-.04,Y+.03,0,false)
  flat(b,Array.from({length:10},(_,i)=>{const a=PI*(.1+.8*i/9);return[.37*cos(a),.37*sin(a)]}).map(([u,v],i)=>[u,v-.24]),-.212,mix(K,'#ffffff',.3),x,Y+.24,0,false);b.ring(.39,.042,x,Y,-.225,{c:['#8a7a3a','#fff0b8'],n:22,m:5});b.bar([[x-.27,Y-.28,-.225],[x-.56,Y-.62,-.225]],.04,{c:['#5a1a31','#a83a56'],n:6,seg:1})
  b.bar([[x-.8,y0+.1,-.17],[x-.78,y0+.28,-.2],[x-.52,Y-.58,-.23]],.075,{c:mix(K,'#ffffff',.18),n:5,seg:4});for(let i=0;i<5;i++)b.slab(leafP(.2,.05),.03,x-.24+.12*i,Y+.38-.03*(i-2)**2,-.12,{c:i%2?I:J,rz:.35-.17*i})
  const px=hw*.62;b.tri([px-.13,y0+.36,-.1],[px+.13,y0+.36,-.1],[px+.03,y0+1.3,-.1],{c:mix('#fff0b8','#9fce62',.35),glow:true})
  b.lathe([[.2,0],[.19,.04],[.1,.08],[.08,.22],[.17,.28],[.17,.31]],px,y0,-.18,{n:10,c:['#667060','#eef0e0'],s:[1,1,.55]});b.ball(.13,px,y0+.34,-.18,{c:'#c93a5a',n:8,s:[1,.4,.6]})
  pip(b,px,y0+.37,.17,{a:J,d:'#ff7a9a',crest:['curl','stalk','ears'][k%3],eyes:1,hands:k%3===1?[[-.2,.95],[.3,.95]]:[[-.34,.25],[.34,.25]],z:-.19})
  if(k%3===2){b.ring(.05,.009,px-.1,y0+.5,-.23,{c:'#fff0b8',n:9,m:3})}hill(b,w,-.25,u=>.05,'#143528')},
 // a key grew into a tree; the locks are ripe
 (b,w,k)=>{const {y0,hw}=w,m=k%2?-1:1;sky(b,w,k%2?'#a8d8f0':'#ffd9a0',k%2?'#3a4a9a':'#b04a5a');halo(b,0,y0+.86,.72,k%2?['#5a78c0','#90b8e0','#e8fbff']:['#cf6a68','#f0a07a','#fff0c0']);frame(b,w,t=>.05+.035*Math.abs(sin(t*8)),k%2?'#1c2250':'#4a1428')
  hill(b,w,-.09,u=>.16+.07*cos(u*4+1),k%2?['#2a3a80','#4a62b0']:['#7a2a44','#a84a58'])
  const G=['#9a7420','#ffe38a'];b.bar([[0,y0+.05,-.16],[.02,y0+.3,-.16],[0,y0+.68,-.16]],t=>.07-.02*t,{c:G,n:7,seg:4});for(const [y,l]of[[.16,.2],[.28,.14]])b.box(l,.075,.07,m*(.05+l/2),y0+y,-.16,{c:'#e8c050'})
  b.ring(.055,.03,0,y0+.6,-.16,{c:'#fff0b8',rx:PI/2,n:10,m:4});for(let i=0;i<3;i++){const a=PI/2+(i-1)*1.75;b.ring(.17,.042,.21*cos(a),y0+.9+.2*sin(a),-.16,{c:G,n:12,m:4})}
  for(let i=0;i<7;i++){const a=PI*(-.12+i/6*1.24);b.slab(leafP(.21,.06),.02,.4*cos(a),y0+.9+.36*sin(a),-.14,{c:i%2?'#3f9a5a':'#a8dc62',rz:a-PI/2})}
  const L=['#4cb6d8','#ff7a5a','#b46bff','#5fd38a','#ffb53f'];[[-.55,.88],[.55,.86],[-.34,.62],[.36,.6],[0,.88]].forEach(([x,y],i)=>{const X=x,z=-.2,c=L[(i+k*2)%5];b.bar([[X*.72,y0+y+.2,-.17],[X,y0+y+.12,z]],.008,{c:'#7a5a2a',n:3,seg:1});b.ring(.05,.013,X,y0+y+.07,z,{c:'#eef0e0',n:7,m:3,arc:PI});b.lathe([[.0,-.1],[.07,-.07],[.09,.0],[.07,.06],[0,.07]],X,y0+y,z,{n:8,c:[mix(c,INK,.3),c],s:[1,1,.5]});b.cyl(.02,.01,X,y0+y,z-.045,{c:INK,n:6,rx:PI/2});b.slab([[-.012,0],[.012,0],[.018,-.045],[-.018,-.045]],.008,X,y0+y,z-.046,{c:INK})})
  const x=m*-hw*.5;for(const s of[-1,1])b.bar([[x-m*.06+s*.05,y0+.03,-.21],[x+m*.14+s*.05,y0+.5,-.2]],.012,{c:'#c98a4a',n:3,seg:1});for(let i=0;i<4;i++)b.box(.1,.014,.014,x-m*.03+m*.042*i,y0+.1+.1*i,-.205,{c:'#e8b06a'})
  pip(b,x+m*.08,y0+.34,.3,{a:k%2?'#ffb05a':'#5fc8c0',d:'#ff6f9a',crest:k%2?'stalk':'cap',hands:m>0?[[-.1,.2],[.36,.92]]:[[-.36,.92],[.1,.2]],z:-.22})
  const u=m*hw*.6;b.lathe([[.13,0],[.17,.12],[.16,.13],[.1,.02]],u,y0+.02,-.2,{n:9,c:['#8a5a2a','#e8b06a'],s:[1,1,.6]});for(let i=0;i<3;i++)b.ball(.05,u-.06+.06*i,y0+.17+.02*(i%2),-.2,{c:L[i+1],detail:0});hill(b,w,-.25,u=>.05,k%2?'#1c2250':'#4a1428')},
 // one inside the other inside the other, and the last one looks out
 (b,w,k)=>{const {y0,hw}=w,P=k%2?['#2f7fc0','#ffd24a','#ff6f8f','#7be0b0','#b46bff']:['#c93a5a','#ffb53f','#5fc8a0','#8f7af0','#ff8f6a'];sky(b,w,k%2?'#ffd0b0':'#b8ecd8',k%2?'#a8487a':'#2a6a6a')
  halo(b,-.3,y0+.66,.72,k%2?['#c06a88','#f0a090','#fff0cf']:['#3f8a80','#80c8a8','#f0ffd8']);frame(b,w,t=>.05+.03*(Math.floor(t*12)%2),k%2?'#3a1440':'#12363a');hill(b,w,-.09,u=>.13+deco(2.5)(u,.09),k%2?['#7a2f66','#a04a78']:['#1f5a5a','#3a8078'])
  // the biggest stands open: its upper half floats above, and a smaller one rises out of it
  const shell=(x,y,r,c,d,lid,z=-.165)=>{b.lathe([[r*.62,0],[r*.98,r*.28],[r,r*.8],[r*.97,r*.86]],x,y,z,{n:10,c:[mix(c,INK,.35),c],s:[1,1,.45]});b.ring(r*.98,r*.05,x,y+r*.86,z,{c:'#fff0b8',rx:PI/2,n:10,m:3,s:[1,.45,1]})
   for(let i=-1;i<=1;i++)flat(b,starP(r*.16,4,.4),z-r*.43+Math.abs(i)*r*.09-.012,d,x+i*r*.55,y+r*.45,0,false);if(lid!=null)b.at(x,y+r*.9+lid,z,0,()=>{b.lathe([[r*.97,0],[r*.95,r*.35],[r*.7,r*.78],[r*.22,r*1.0],[0,r*1.02]],0,0,0,{n:10,c:[c,mix(c,'#ffffff',.25)],s:[1,1,.45]});b.ring(r*.98,r*.05,0,0,0,{c:'#fff0b8',rx:PI/2,n:10,m:3,s:[1,.45,1]})
    for(const s of[-1,1]){b.cyl(r*.17,.02,s*r*.34,r*.42,-r*.42,{c:'#ffffff',n:8,rx:PI/2});b.cyl(r*.09,.02,s*r*.34+.01,r*.4,-r*.42-.012,{c:INK,n:6,rx:PI/2})}b.ball(r*.14,0,r*1.08,0,{c:d,detail:0})})}
  shell(-.34,y0+.04,.33,P[0],P[1],.36);b.bar([[-.62,y0+.34,-.17],[-.7,y0+.5,-.17],[-.6,y0+.68,-.17]],.014,{c:'#fff0b8',n:3,seg:3});b.bar([[-.06,y0+.34,-.17],[.02,y0+.5,-.17],[-.08,y0+.68,-.17]],.014,{c:'#fff0b8',n:3,seg:3})
  pip(b,-.34,y0+.3,.4,{a:P[2],d:P[3],crest:'ears',hands:[[-.5,.85],[.5,.85]],sit:true})
  shell(.24,y0+.04,.2,P[1],P[0],0,-.18);shell(.54,y0+.04,.13,P[3],P[1],0,-.2);shell(.74,y0+.04,.085,P[4],P[1],.05,-.215);pip(b,.74,y0+.1,.09,{a:P[1],d:P[0],eyes:1,crest:'curl',sit:true,z:-.215})
  for(let i=0;i<4;i++)flat(b,starP(.03+.012*(i%2),4,.35),-.1,'#fff8d8',-.34+.42*cos(i*1.1+.2),y0+.95+.2*sin(i*1.9),0);hill(b,w,-.25,u=>.045,k%2?'#3a1440':'#12363a')},
]
const cogs=(b,L)=>{for(const [x,y,r,n,c,z=-.09]of L){flat(b,gearP(r,n),z,c,x,y,rnd(x*9)*.4,true);flat(b,disc(r*.42,10),z-.008,mix(c,INK,.45),x,y)}}
S.clock=[
 // breakfast: the clock opens its door and its own winged key feeds it a cog; next time the key has overdone it
 (b,w,k)=>{const {y0,hw}=w,Y=y0+1.12;sky(b,w,k%2?'#ffd0a0':'#c8f0c0',k%2?'#7a3a6a':'#1f6a5a');cogs(b,[[-hw*.72,y0+1.5,.3,10,k%2?'#a85a74':'#4c9d88'],[hw*.76,y0+1.0,.34,12,k%2?'#a85a74':'#4c9d88'],[-hw*.7,y0+.7,.22,8,k%2?'#c87a7a':'#7cc0a0']]);halo(b,0,Y+.12,.62,k%2?['#e09a80','#ffe0b0']:['#9ad8a8','#fff4c8'])
  frame(b,w,t=>.045+.03*Math.abs(sin(t*10)),'#12332d');hill(b,w,-.1,u=>.16+.06*cos(u*5),k%2?['#4a2450','#6a3a6a']:['#1f5a4c','#327566'])
  const W=['#6a2f1c','#c9693f'];b.box(.6,.98,.2,0,y0+.6,-.15,{c:W,bevel:.03});b.box(.72,.08,.22,0,y0+.09,-.155,{c:'#7d4429',bevel:.02});for(const s of[-1,1])b.ball(.06,s*.25,y0+.05,-.2,{c:'#e39468',detail:0})
  b.cyl(.45,.13,0,Y+.12,-.165,{c:['#7d4429','#ffb878'],n:18,rx:PI/2});b.cyl(.375,.02,0,Y+.12,-.24,{c:'#fff4d8',n:18,rx:PI/2})
  for(let i=0;i<12;i++){const a=i*tau/12;b.box(.02,i%3?.04:.075,.012,.32*sin(a),Y+.12+.32*cos(a),-.252,{c:'#7d4429',rz:-a})}
  for(const s of[-1,1]){b.cyl(.085,.015,s*.13,Y+.2,-.252,{c:'#ffffff',n:9,rx:PI/2});b.cyl(.042,.015,s*.13+(k%2?0:.025),Y+.18,-.262,{c:INK,n:7,rx:PI/2});b.slab([[-.1,0],[.1,0],[.08,.05],[-.08,.05]],.02,s*.13,Y+(k%2?.23:.3),-.262,{c:'#e39468',rz:s*(k%2?-.1:-.25)});b.slab(leafP(.27,.09),.04,s*.3,Y+.46,-.16,{c:['#1f6a56','#5fb88c'],rz:-s*.6})}
  b.cyl(.15,.02,0,Y-.06,-.252,{c:INK,n:12,rx:PI/2,s:[1,1,k%2?.55:1.0]});b.cyl(.09,.02,0,Y-.1,-.262,{c:'#ff7a8a',n:9,rx:PI/2,s:[1,1,.5]})
  b.box(.36,.5,.02,0,y0+.42,-.252,{c:'#2a1418'});for(let i=0;i<(k%2?9:4);i++)flat(b,gearP(.05+.02*(i%3),7),-.27,['#ffd27a','#e39468','#9ad8bf'][i%3],-.11+.11*(i%3),y0+.25+.12*Math.floor(i/3),i,false)
  const kx=k%2?.4:.42,ky=k%2?y0+.3:Y+.1;b.at(kx,ky,-.2,0,()=>{const G=['#c98a2f','#ffe9a0'];b.bar([[.0,0,0],[.24,.05,0]],.022,{c:G,n:5,seg:1});b.ring(.075,.022,.31,.1,0,{c:G,n:12,m:4});b.ring(.075,.022,.31,-.02,0,{c:G,n:12,m:4});b.box(.05,.11,.03,.04,-.05,0,{c:'#ffd27a'});for(let i=0;i<3;i++)b.slab(leafP(.34-.06*i,.06),.014,.14,.04,.02-.012*i,{c:i%2?'#f2d6ff':'#b68ae0',rz:(k%2?-1.2:.55)-.42*i});b.ball(.03,.1,.05,-.03,{c:INK,gem:true})},k%2?.8:.95)
  if(!(k%2))b.slab(gearP(.085,8),.03,.36,Y-.01,-.24,{c:['#d8622f','#ffc07a']});pip(b,-hw*.7,y0+.06,.38,{a:k%2?'#ff9f5a':'#b68ae0',d:'#ffe07a',crest:'cap',hands:k%2?[[-.3,.95],[.3,.95]]:[[-.3,.3],[.34,.5]]});b.lathe([[.1,0],[.17,.1],[.18,.11],[.1,.02]],-hw*.7+.2,y0+(k%2?.05:.2),-.23,{n:8,c:'#9ad8bf',s:[1,1,.6]});hill(b,w,-.25,u=>.055+.02*sin(u*10),'#12332d')},
 // day and night on one seesaw
 (b,w)=>{const {y0,hw,move}=w,Y=y0+.92,n=9;sky(b,w,'#ffe0a0','#e8806a')
  b.box(hw,w.top-y0,.012,hw/2,(y0+w.top)/2,-.056,{c:['#7a62c8','#251c5a'],glow:true});rays(b,-hw*.5,Y+.4,.3,.85,12,'#ffd08a',-.064);for(let i=0;i<9;i++)flat(b,starP(.02+.016*rnd(i),4,.3),-.066,'#fff0c0',hw*(.12+.8*rnd(i+3)),y0+.7+1.1*rnd(i+7));frame(b,w,t=>.045+.028*Math.abs(sin(t*12)),'#1c2f3a')
  hill(b,w,-.09,u=>.2+.06*cos(u*7),['#327566','#4c9d88']);
  for(const s of[-1,1])b.lathe(s<0?[[.24,0],[.22,.1],[.05,.34]]:[[.05,0],[.22,.24],[.24,.34]],0,y0+(s<0?.12:.46),-.17,{n:10,c:s<0?['#ffd27a','#ffe9a0']:['#bfeee0','#e8fffa'],glass:s>0,s:[1,1,.45]});for(const y of[.09,.81])b.lathe([[.3,0],[.3,.04],[.24,.07]],0,y0+y-.03,-.17,{n:10,c:['#7d4429','#f0a070'],s:[1,1,.45]});for(const s of[-1,1])b.bar([[s*.26,y0+.1,-.17],[s*.29,y0+.45,-.17],[s*.26,y0+.8,-.17]],.018,{c:'#e39468',n:4,seg:3});b.lathe([[.17,0],[.02,.12]],0,y0+.5,-.17,{n:8,c:'#ffc04a',rx:0,s:[1,1,.4]})
  const beam=q=>{const L=hw*.62;q.box(2*L+.1,.05,.09,0,0,0,{c:['#a0582f','#ffb878']});q.slab(gearP(.11,9),.05,0,0,-.07,{c:['#7d4429','#ffe0a0']});q.ball(.035,0,0,-.1,{c:'#f2d6ff',gem:true})
   q.cyl(.2,.09,-L,.27,0,{c:['#ff8a2e','#ffe07a'],n:14,rx:PI/2});for(let i=0;i<12;i++){const a=i*tau/12;q.slab([[-.045,0],[.045,0],[0,i%2?.12:.08]],.03,-L+.21*cos(a),.27+.21*sin(a),0,{c:i%2?'#ffb53f':'#ff7a4a',rz:a-PI/2})}
   for(const s of[-1,1]){q.cyl(.04,.015,-L+s*.075,.3,-.052,{c:'#ffffff',n:7,rx:PI/2});q.ball(.022,-L+s*.075+.008,.295,-.062,{c:INK,gem:true})}q.bar([[-L-.06,.2,-.052],[-L,.17,-.056],[-L+.06,.2,-.052]],.01,{c:'#8a2f1c',n:3,seg:3})
   q.slab(moonP(.27,12),.08,L+.02,.3,0,{c:['#8f8ae0','#f4f0ff'],bevel:.012});q.bar([[L-.18,.33,-.06],[L-.14,.3,-.062],[L-.09,.32,-.06]],.01,{c:INK,n:3,seg:3});q.lathe([[.12,0],[.09,.08],[.02,.2]],L+.0,.56,0,{n:7,c:['#4a3aa8','#b68ae0'],s:[1,1,.5],rz:-.4});q.ball(.03,L+.1,.73,0,{c:'#ffe07a',detail:0})}
  move?move(0,Y,-.175,beam,(o,t)=>{o.rotation.z=.11*sin(t*.35)}):b.at(0,Y,-.175,0,()=>beam(b));
  pip(b,-hw*.66,y0+.05,.36,{a:'#5fb88c',d:'#ffcf7a',crest:'fan',hands:[[-.32,.9],[.3,.95]]});pip(b,hw*.68,y0+.05,.34,{a:'#e39468',d:'#f2d6ff',crest:'stalk',eyes:1,hands:[[-.3,.2],[.3,.2]]});hill(b,w,-.25,u=>.055+.02*cos(u*12),'#1c2f3a')},
 // springs in bloom, and the one that jumped out of its pot
 (b,w)=>{const {y0,hw}=w;sky(b,w,'#f8e0ff','#8a5ab0');halo(b,.02,y0+1.38,.64,['#a878c8','#d0a8e0','#fff4d8']);cogs(b,[[-hw*.75,y0+1.62,.26,9,'#a070c0']]);frame(b,w,t=>.045+.03*sin(t*11)**2,'#2a1c44');hill(b,w,-.09,u=>.25+.07*sin(u*6),['#3a7a6a','#5fa88c']);hill(b,w,-.115,u=>.15+.05*cos(u*8),['#1f5a4c','#327566'])
  const spring=(x,y,h,r,n,c,lean=0,z=-.17)=>{const p=[];for(let i=0;i<=n*6;i++){const t=i/n/6,a=t*n*tau;p.push([x+lean*t*t+r*(1-.25*t)*cos(a),y+h*t,z+r*.45*sin(a)])}b.bar(p,.017,{c,n:3,seg:n*5,smooth:true})}
  const bloom=(x,y,r,a,d,n=8,z=-.19)=>{for(let i=0;i<n;i++)b.slab(leafP(r,r*.3),.02,x,y,z+.008*(i%2),{c:i%2?[mix(a,INK,.2),a]:[a,mix(a,'#ffffff',.35)],rz:i*tau/n});flat(b,gearP(r*.42,8),z-.034,['#c98a2f','#ffe9a0'],x,y,0,false);for(const s of[-1,1]){b.cyl(r*.11,.012,x+s*r*.15,y+.02,z-.045,{c:'#ffffff',n:7,rx:PI/2});b.ball(r*.06,x+s*r*.15,y+.015,z-.055,{c:INK,gem:true})}}
  const pot=(x,y,r,c,rz=0,z=-.18)=>b.at(x,y,z,0,()=>{b.lathe([[r*.7,0],[r,r*1.2],[r*1.12,r*1.25],[r*1.12,r*1.5],[r*.9,r*1.5]],0,0,0,{n:8,c:[mix(c,INK,.3),c],s:[1,1,.55],rz})})
  pot(.0,y0+.05,.2,'#e39468');spring(.0,y0+.34,.82,.1,6,['#7d4429','#ffcf9a'],.04);bloom(.04,y0+1.36,.36,'#ff7a6a','#ffe07a',9);for(const s of[-1,1])b.slab(leafP(.36,.09),.03,s*.03,y0+.36,-.2,{c:['#1f6a56','#7fd8a0'],rz:-s*1.05})
  pot(-hw*.62,y0+.05,.14,'#9ad8bf');spring(-hw*.62,y0+.25,.42,.07,5,['#2b6c5e','#9af0c8'],-.05);bloom(-hw*.62-.05,y0+.8,.2,'#ffc04a','#ff7a6a',7)
  // the jumper: pot and all in the air, dotted line behind it
  spring(hw*.58,y0+.42,.28,.09,3,['#6a4aa8','#e0c0ff'],0);pot(hw*.52,y0+.68,.13,'#ffb04a',.25);b.slab(leafP(.18,.05),.02,hw*.55,y0+.88,-.19,{c:'#7fd8a0',rz:.4});bloom(hw*.6,y0+1.06,.15,'#5fd0e0','#ffe07a',6);for(let i=0;i<4;i++)b.ball(.014,hw*(.2+.1*i),y0+.14+.09*Math.sqrt(i)*1.4,-.23,{c:'#fff4d8',gem:true})
  pip(b,hw*.3,y0+.05,.34,{a:'#4c9d88',d:'#ffcf7a',crest:'cap',hands:[[-.35,.3],[.45,.85]]});b.lathe([[.06,0],[.08,.12],[.05,.13]],-hw*.3,y0+.05,-.23,{n:8,c:['#a0582f','#ffb878']});b.bar([[-hw*.3+.06,y0+.08,-.23],[-hw*.3+.16,y0+.18,-.23]],.014,{c:'#ffb878',n:4,seg:1});hill(b,w,-.25,u=>.05+.02*sin(u*13),'#2a1c44')},
]
const puffs=(b,L,c,z=-.17,d=1)=>{for(const [x,y,r]of L)b.ball(r,x,y,z,{c,detail:d,s:[1,.88,.4]})}
S.cloud=[
 // somebody knits a cloud; every time it is another weather
 (b,w,k)=>{const {y0,hw,move}=w,[A,B,Y1]=[['#fff4f8','#e0c8ff','#ffb8d0'],['#8f98d8','#c8d0ff','#ffd27a'],['#ffc89a','#ffeec8','#8fe0d0']][k%3],Y=y0+1.12
  sky(b,w,['#ffc8d8','#5a68b0','#ff9f8a'][k%3],['#8a5ab8','#231c55','#7a3a88'][k%3]);halo(b,0,Y,.86,[['#a878c8','#d8a0d0','#ffe8c8'],['#3a3f88','#6a78c0','#e8f0ff'],['#b05a90','#e88a8a','#fff0c0']][k%3]);stars(b,w,7,'#ffe8b5',31+k,.6);frame(b,w,t=>.05+.035*Math.abs(sin(t*9.4)),'#33204a');hill(b,w,-.09,u=>.14+.08*Math.abs(sin(u*5)),['#7a4f86','#a878b0'])
  puffs(b,[[-.3,Y,.24],[0,Y+.14,.32],[.3,Y+.02,.25]],[B,A],-.16);puffs(b,[[-.12,Y-.12,.22],[.16,Y-.12,.22]],[B,A],-.17)
  // the open edge: rows of loops, still on the needle
  for(let r=0;r<2;r++)for(let i=0;i<7-r;i++)b.ring(.044,.014,-.27+.045*r+.09*i,Y-.28-.07*r,-.235,{c:r%2?B:A,n:5,m:3,arc:PI*1.25,rz:PI*.87})
  const needles=q=>{for(const s of[-1,1]){q.bar([[s*.62,.26,-.01*s],[-s*.3,-.16,-.01*s]],t=>.022-.012*t,{c:['#c98a4a','#ffe0a0'],n:5,seg:1});q.ball(.05,s*.64,.275,-.01*s,{c:Y1,detail:0})}}
  move?move(0,Y-.34,-.25,needles,(o,t)=>{o.rotation.z=.05*sin(t*1.1);o.position.y+=.008*sin(t*2.2)}):b.at(0,Y-.34,-.25,0,()=>needles(b))
  b.bar([[.18,Y-.42,-.24],[.36,Y-.62,-.23],[.2,y0+.3,-.23],[.42,y0+.1,-.23],[hw*.62,y0+.2,-.2]],.011,{c:B,n:3,seg:16})
  b.ball(.17,hw*.62,y0+.22,-.17,{c:[mix(Y1,INK,.15),Y1],detail:1,s:[1,1,.6]});for(let i=0;i<3;i++)b.ring(.172,.012,hw*.62,y0+.22,-.17,{c:mix(Y1,'#ffffff',.4),n:14,m:3,rz:i,ry:.5*i,s:[1,1,.62]})
  // a tall stool of cushions with the knitter on it
  for(let i=0;i<3;i++)b.ball(.24-.02*i,-hw*.55,y0+.12+.13*i,-.17,{c:[['#a8567a','#ff9fb8'],['#5a68c0','#a8b8ff'],['#c98a3f','#ffe0a0']][i],n:8,s:[1,.36,.5]});pip(b,-hw*.55,y0+.42,.44,{a:['#8f7af0','#ff9a6a','#5fc0b8'][k%3],d:Y1,crest:['curl','ears','stalk'][k%3],sit:true,hands:[[-.1,.42],[.52,.72]]})
  if(k%3===1)for(let i=0;i<5;i++)b.ball(.02,-.24+.12*i,Y-.62-.07*(i%2),-.2,{c:'#a8e8ff',gem:true,s:[1,1.8,1]});if(k%3===2)b.slab(moonP(.12,8),.01,hw*.6,Y+.5,-.1,{c:'#fff4c8',rz:.4,glow:true});hill(b,w,-.25,u=>.05+.025*Math.abs(sin(u*8)),'#33204a')},
 // bedtime for the moon; one night later it will not lie down
 (b,w,k)=>{const {y0,hw}=w,up=k%2;sky(b,w,up?'#ffb8a0':'#8a8ae8',up?'#6a2f78':'#201a50');stars(b,w,10,'#ffe8b5',41,.45);halo(b,-.1,y0+(up?1.3:.98),.8,up?['#8f4a88','#d0708a','#ffe0b0']:['#38307a','#5f58b8','#ffe8b5']);frame(b,w,t=>.05+.03*sin(t*9)**2,'#1c1440')
  b.box(1.5,.2,.2,0,y0+.24,-.16,{c:['#a3708a','#f3cdc6'],bevel:.02});for(const s of[-1,1]){b.bar([[s*.76,y0+.03,-.17],[s*.77,y0+(s<0?.8:.45),-.17],[s*.84,y0+(s<0?.96:.56),-.17],[s*.9,y0+(s<0?.88:.5),-.17]],.035,{c:['#a3708a','#ffe8dc'],n:5,seg:6});b.ball(.055,s*.76,y0+.05,-.17,{c:'#f3cdc6',detail:0})}
  b.slab([[-.02,0],[.02,0],[.02,.5],[-.02,.5]],.16,-.74,y0+.3,-.15,{c:'#c79ad0'});b.ball(.3,-.46,y0+.46,-.16,{c:['#e0c8ff','#ffffff'],n:9,s:[1,.5,.42]})
  b.slab(moonP(.44,14,.52),.09,up?-.05:-.2,y0+(up?1.18:.72),-.17,{c:['#ffb45a','#fff4c0'],rz:up?-.15:.85,bevel:.015});const [mx,my]=up?[-.36,y0+1.24]:[-.46,y0+.6]
  if(up){for(const s of[0,1]){b.cyl(.05,.015,mx+.02+s*.13,my+.03,-.232,{c:'#ffffff',n:8,rx:PI/2});b.ball(.028,mx+.03+s*.13,my+.03,-.245,{c:INK,gem:true})}b.cyl(.045,.012,mx+.1,my-.12,-.232,{c:'#8a2f3a',n:8,rx:PI/2})}else{for(const s of[0,1])b.bar([[mx+s*.13,my+.12-s*.05,-.235],[mx+.04+s*.13,my+.085-s*.05,-.238],[mx+.085+s*.13,my+.1-s*.05,-.235]],.011,{c:'#8a3f2f',n:3,seg:3});b.ball(.04,mx+.12,my-.04,-.225,{c:'#ff8a6a',detail:0,s:[1,1,.3]})}
  b.at(up?-.02:-.62,y0+(up?1.58:.92),-.18,0,()=>{b.bar([[0,0,0],[up?.16:-.08,.18,0],[up?.32:.04,.24,0],[up?.4:.16,.1,0]],t=>.14*(1-t)+.02,{c:['#3f6ac0','#8fc8ff'],n:7,seg:8});b.ball(.045,up?.41:.17,.07,0,{c:'#ffe07a',detail:0})})
  // the quilt: puffed squares over the foot of the bed
  const Q=['#ff9fb8','#8fc8ff','#ffe0a0','#b8a0f0','#a0e8d0'];const at=(u,v,z=0)=>[-.06+.86*u-.03*sin(v*5),y0+.62-.03*u-.42*v+(up?.05*sin(u*7)-.12:.09*sin(PI*Math.min(1,u*1.5+.2))),-.25-.028*v-z*.6];for(let j=0;j<3;j++)for(let i=0;i<5;i++){const p=(a,d)=>at((i+a)/5,(j+d)/3),m=at((i+.5)/5,(j+.5)/3,.03),c=Q[(i+j*2)%5],q=[p(0,1),p(1,1),p(1,0),p(0,0)];q.forEach((a,k)=>b.tri(a,q[(k+1)%4],m,{c:mix(c,k===0?INK:'#ffffff',[.2,.05,.25,.05][k])}))}
  b.box(.16,.3,.12,hw*.82,y0+.18,-.19,{c:'#a3708a'});b.lathe([[.05,0],[.02,.03],[.02,.12]],hw*.82,y0+.33,-.19,{n:6,c:'#f3cdc6'});b.lathe([[.13,0],[.06,.12]],hw*.82,y0+.44,-.19,{n:8,c:['#ffd98a','#fff4d0'],glow:true,s:[1,1,.6]})
  pip(b,.52,y0+(up?.33:.62),.34,{a:'#74d4e8',d:'#ff9ac0',crest:'ears',sit:!up,hands:up?[[-.36,1.0],[.36,1.0]]:[[-.42,.4],[.32,.3]],z:up?-.19:-.24});hill(b,w,-.255,u=>.05+.02*Math.abs(sin(u*9)),'#1c1440')},
 // the pillow ship under a quilt sail
 (b,w,k)=>{const {y0,hw}=w,m=k%2?-1:1;sky(b,w,k%2?'#a8e0f0':'#ffe0b8',k%2?'#4a5ab8':'#d8709a');halo(b,m*.1,y0+1.2,.74,k%2?['#7098d8','#a8d0f0','#fff8e0']:['#e890a8','#ffbca8','#fff4d0']);frame(b,w,t=>.05+.04*Math.abs(sin(t*7.8)),'#4a2f6a')
  const wave=(a,h,f)=>u=>h+.09*Math.abs(sin(u*f+a));hill(b,w,-.085,wave(1,.42,4),k%2?['#7a90d8','#c8dcff']:['#d88ab8','#ffd0e0']);hill(b,w,-.115,wave(2,.24,5),k%2?['#5a70c0','#a0b8f8']:['#b06aa8','#f0a8c8'])
  b.at(0,y0+.42,-.17,0,()=>{b.ball(.62,0,.02,0,{c:['#7a62c8','#d8c8ff'],n:12,s:[1.12,.36,.24]});for(let i=-3;i<=3;i++)b.ball(.026,i*.17,.03-.012*i*i,-.145+.006*i*i,{c:'#ffe0a0',gem:true});for(const s of[-1,1])for(const t of[-1,1])b.lathe([[.0,0],[.06,.1],[.07,.12]],s*.67,.04,0,{n:6,c:'#ffb8d0',rz:s*(-PI/2-.5*t),s:[1,1,.5]})
   b.bar([[0,.18,0],[m*.02,1.22,0]],.022,{c:['#a3708a','#ffe8dc'],n:5,seg:1});b.bar([[-.38,1.08,-.01],[.4,1.1,-.01]],.016,{c:'#ffe8dc',n:4,seg:1})
   // sail of patches, bellied by the wind
   const Q=['#ff8fa8','#ffe0a0','#74d4e8','#b8a0f0','#ffffff','#ffb878'],P=(u,v)=>[m*(.04+.09*sin(v*PI))+(u-.5)*(.72+.1*v),.28+.8*(1-v),-.02-.075*sin(v*PI)*sin(u*PI)];for(let j=0;j<4;j++)for(let i=0;i<4;i++){const q=(a,d)=>P((i+a)/4,(j+d)/4),c=Q[(i*2+j*3+k)%6];b.tri(q(0,1),q(1,1),q(1,0),{c});b.tri(q(0,1),q(1,0),q(0,0),{c:mix(c,'#ffffff',.18)})}
   b.slab([[0,0],[m*-.26,.05],[0,.12]].sort((p,q)=>p[0]-q[0]||p[1]-q[1]),.012,m*.02,1.2,0,{c:'#ff6f8f'})})
  pip(b,m*.4,y0+.55,.36,{a:'#ffb05a',d:'#4cb6ff',crest:'cap',hands:m>0?[[-.3,.4],[.42,.8]]:[[-.42,.8],[.3,.4]],sit:true});b.bar([[m*.52,y0+.8,-.23],[m*.74,y0+.87,-.23]],t=>.02+.018*t,{c:['#a3708a','#ffe0a0'],n:6,seg:1});pip(b,-m*.36,y0+.56,.27,{a:'#8fe0c0',d:'#ff8fc0',eyes:1,crest:'curl',sit:true})
  b.bar([[-m*.62,y0+.5,-.2],[-m*.76,y0+.3,-.21],[-m*.72,y0+.12,-.22]],.009,{c:'#fff0cf',n:3,seg:4});b.slab(moonP(.1,8),.04,-m*.72,y0+.12,-.225,{c:'#ffe07a',rz:PI/2})
  hill(b,w,-.245,wave(0,.1,6),k%2?['#4a5ab0','#88a0e8']:['#8a4a90','#d888b8'],'#ffffff')},
]
S.dig=[
 // the geode opens like a stage: the band has been waiting for a very long time; next time the encore
 (b,w,k)=>{const {y0,hw}=w,D=k%2?-.36:0,[A,B]=k%2?['#1f8a8c','#a8fff0']:['#8a3fc0','#f0b8ff'],Y=y0+.86;b.box(2*hw,w.top-y0,.012,0,(y0+w.top)/2,-.05,{c:['#5a3a2a','#2c1d47'],glow:true})
  for(let i=0;i<5;i++)hill(b,w,-.056-.004*i,u=>1.95-.4*i+.07*sin(u*4+i*1.7),['#3a2550','#6a3a4a','#8a5438','#b07a48','#d8a868'][i],undefined,10);frame(b,w,t=>.05+.05*rnd(Math.round(t*9)),'#241538')
  b.at(D,0,0,0,()=>{   // the second window has a map board before its right half
  // bands of agate, outside in, each a rough ring
  const rough=(r,q,s=1)=>Array.from({length:16},(_,i)=>{const a=i*tau/16,g=r*(1+q*(rnd(i+Math.round(r*50))-.5));return[g*cos(a)*s,g*sin(a)]});[[.86,'#7a5a4a'],[.79,'#f7ecd2'],[.74,mix(A,INK,.25)],[.68,mix(B,'#ffffff',.2)],[.63,A],[.57,mix(A,INK,.55)]].forEach(([r,c],i)=>flat(b,rough(r,.09),-.1-.01*i,c,0,Y,0,i>2))
  rays(b,0,Y-.2,.08,.52,9,mix(B,A,.45),-.168);for(let i=0;i<11;i++){const a=-.15+i*(PI+.3)/10,l=.13+.1*rnd(i+3+k);b.at(.58*cos(a),Y+.58*sin(a),-.18,0,()=>b.cyl(.036,l,0,0,0,{c:[B,i%3?A:'#ffffff'],n:5,r2:.004,rz:a+PI/2,glow:i%4===0}))}
  for(const s of[-1,1])for(let i=0;i<4;i++)b.box(.075,.62-.09*i,.03,s*(.5-.075*i),Y+.08+.05*i,-.19+.006*(i%2),{c:i%2?'#c93a5a':'#ff7a7a'})
  b.box(1.12,.09,.16,0,Y-.42,-.18,{c:['#a3653a','#ffcf8a']});for(let i=0;i<5;i++)b.ball(.03,-.42+.21*i,Y-.39,-.262,{c:'#fff0b8',glow:true,gem:true})
  const C=k%2?['#ff8f5a','#ffd24a','#ff8fc0']:['#5ff0d8','#ffb04a','#ff7a9a'];pip(b,0,Y-.38,.46,{a:C[0],d:C[1],crest:'fan',hands:k%2?[[-.42,.98],[.42,.98]]:[[-.3,.55],[.28,.62]]});if(!(k%2)){b.bar([[.06,Y-.36,-.24],[.05,Y-.1,-.24]],.009,{c:'#e9d8b0',n:3,seg:1});b.ball(.035,.05,Y-.08,-.245,{c:'#ffd24a',detail:0})}
  pip(b,-.33,Y-.38,.33,{a:C[1],d:C[2],eyes:1,crest:'stalk',hands:[[-.3,.5],[.34,.45]]});b.cyl(.09,.1,-.3,Y-.3,-.24,{c:['#6d4226','#ff9e6b'],n:8});pip(b,.33,Y-.38,.33,{a:C[2],d:C[0],eyes:3,crest:'ears',hands:[[-.36,.4],[.4,.8]]});b.bar([[.2,Y-.3,-.24],[.32,Y-.2,-.25],[.48,Y-.08,-.24]],t=>.012+.05*t*t,{c:['#86704c','#ffe9a0'],n:6,seg:4})
  if(k%2)for(let i=0;i<8;i++)flat(b,starP(.03,4,.5),-.225,C[i%3],-.45+.13*i,Y-.12+.3*rnd(i),i*2);})
  for(let i=0;i<4;i++)b.ball(.075,(i-1.5)*hw*.46,y0+.1,-.235,{c:['#3d2768','#6b43a5'],detail:0,s:[1.1,1,.6]});hill(b,w,-.258,u=>.05+.03*rnd(Math.round(u*8+9)),'#241538')},
 // the borer comes out where nobody asked for it
 (b,w)=>{const {y0,hw,move}=w,Y=y0+.86;sky(b,w,'#d8a868','#3a2550');for(let i=0;i<5;i++)hill(b,w,-.056-.005*i,u=>1.86-.38*i+.08*sin(u*3.4+i*2)+.06*u,['#4a2a68','#6b43a5','#a05a5a','#c97f4a','#e8b878'][i],undefined,12);frame(b,w,t=>.05+.05*rnd(Math.round(t*9)+4),'#2a1838')
  flat(b,Array.from({length:18},(_,i)=>{const a=i*tau/18,r=i%2?.72:.86;return[r*cos(a),r*sin(a)]}),-.1,'#2a1838',.08,Y);flat(b,disc(.6,14),-.108,'#120a20',.08,Y);for(let i=0;i<11;i++){const a=i*2.4;b.ball(.05+.04*rnd(i),.08+(.7+.18*rnd(i+5))*cos(a),Y+(.68+.15*rnd(i+2))*sin(a),-.18-.03*rnd(i),{c:[['#6b43a5','#b078e6'],['#a3653a','#e8b878'],['#1f8a8c','#7ff0e0']][i%3],detail:0,s:[1,1,.6]})}
  b.at(.1,Y,-.16,0,()=>{b.cyl(.33,.52,.2,0,0,{c:['#a8442a','#ff9a5a'],n:12,rz:PI/2,s:[1,1,.38]});for(const x of[-.05,.44])b.ring(.335,.03,x,0,0,{c:'#e9d8b0',ry:PI/2,n:14,m:4,s:[.38,1,1]})
   b.cyl(.17,.03,.2,.05,-.125,{c:'#e9d8b0',n:12,rx:PI/2});b.cyl(.135,.02,.2,.05,-.142,{c:'#ffe0a0',n:12,rx:PI/2,glow:true});for(let i=0;i<5;i++)b.ball(.02,-.0+.1*i,-.2,-.115,{c:'#55e0d2',gem:true});b.box(.6,.09,.13,.2,-.33,0,{c:'#4a342b'});for(let i=0;i<4;i++)b.cyl(.075,.05,-.03+.155*i,-.36,-.06,{c:'#86704c',n:8,rx:PI/2})
   b.bar([[.3,.3,0],[.34,.52,0],[.48,.56,0]],.035,{c:'#86704c',n:5,seg:4});for(const [x,y,r]of[[.56,.6,.07],[.67,.68,.09],[.6,.77,.06]])b.ball(r,x,y,0,{c:'#e8d8f0',detail:0,s:[1,1,.5]})})
  const cone=q=>{q.cyl(.31,.52,0,0,0,{c:['#7a6a9a','#fff4dc'],n:10,r2:.012,rz:PI/2});for(let j=0;j<2;j++){const p=[];for(let i=0;i<=16;i++){const t=i/16,a=t*tau*1.8+j*PI,r=.325*(1-t);p.push([.25-.5*t,r*cos(a),r*sin(a)])}q.bar(p,.024,{c:['#a8442a','#ffb84a'],n:3,seg:22})}}
  b.at(-.2,Y,-.16,0,()=>b.cyl(.34,.05,-.0,0,0,{c:'#e9d8b0',n:12,rz:PI/2,s:[1,1,.38]}));move?move(-.46,Y,-.155,q=>q.at(0,0,0,0,()=>cone(q)),(o,t)=>{o.scale.z=.34;o.rotation.z=.012*sin(t*3)}):b.at(-.46,Y,-.155,0,()=>cone(b),[1,1,.34])
  pip(b,.3,Y-.12,.3,{a:'#8fdc6a',d:'#ffb04a',crest:'cap',sit:true,z:-.262,hands:[[-.3,.75],[.25,.3]]});b.bar([[hw*.7,y0+.05,-.2],[hw*.7,y0+.5,-.2]],.018,{c:'#a3653a',n:4,seg:1});b.box(.3,.18,.02,hw*.7,y0+.55,-.21,{c:['#c9a05a','#ffe9c0'],rz:-.12});for(const s of[-1,1])b.box(.13,.03,.01,hw*.7,y0+.555,-.225,{c:'#c93a2f',rz:s*.75-.12})
  pip(b,-hw*.74,y0+.05,.36,{a:'#b078e6',d:'#55e0d2',crest:'stalk',hands:[[-.36,.98],[.36,.98]]});for(let i=0;i<4;i++)b.ball(.08,-.3+.24*i,y0+.09,-.23,{c:['#6d4226','#c98a52'],detail:0,s:[1.2,.9,.6]});hill(b,w,-.258,u=>.05+.03*rnd(Math.round(u*8+4)),'#2a1838')},
 // nobody knows how the old bones went together, so everybody helps
 (b,w)=>{const {y0,hw}=w;sky(b,w,'#ffcf8a','#a8484a');halo(b,0,y0+1.05,.88,['#c06050','#e8905a','#fff0b8']);frame(b,w,t=>.05+.05*rnd(Math.round(t*9)+8),'#3a1c30');hill(b,w,-.085,u=>.46+.1*sin(u*5+1),['#7a3a5a','#a8586a']);hill(b,w,-.11,u=>.24+.05*sin(u*7),['#5a2a50','#8a4a68'])
  const N=['#c9a878','#fff8e0'],bone=(p,r=.03)=>{b.bar(p,r,{c:N,n:4,seg:p.length>2?4:1});for(const q of[p[0],p.at(-1)])b.ball(r*1.7,...q,{c:'#fff4d8',detail:0})}
  bone([[-.5,y0+.62,-.16],[-.15,y0+.82,-.16],[.22,y0+.86,-.16],[.44,y0+1.08,-.16]],.035);for(let i=0;i<5;i++){const x=-.36+.14*i,y=y0+.74+.03*i;b.bar([[x,y,-.16],[x-.09,y-.16,-.21],[x+.02,y-.34,-.22]],t=>.024*(1-t)+.008,{c:N,n:4,seg:4})}
  for(let i=0;i<4;i++)b.slab([[-.05,0],[.05,0],[.02,.15]],.03,-.32+.16*i,y0+.8+.035*i,-.16,{c:i%2?'#55e0d2':'#fff4d8',rz:.15})
  for(const [x,y,l]of[[-.32,.64,-.06],[.18,.76,.07]]){bone([[x,y0+y,-.18],[x+l,y0+y-.28,-.2],[x+l*.3,y0+.13,-.19]]);b.ball(.075,x+l*.3-.03,y0+.09,-.2,{c:N,detail:0,s:[1.5,.5,1]})}
  // the skull: three sockets, horns that curl the wrong way
  b.at(.52,y0+1.22,-.175,0,()=>{b.ball(.27,0,0,0,{c:N,n:10,s:[1.12,.92,.42]});b.slab([[-.24,0],[.2,0],[.28,-.08],[.1,-.2],[-.14,-.18]],.12,.02,-.16,0,{c:N});for(let i=0;i<5;i++)b.slab([[-.025,0],[.0,-.07],[.025,0]],.03,-.13+.08*i,-.3,-.06,{c:'#ffffff'});for(const [x,y,r]of[[-.13,.03,.08],[.13,.03,.08],[0,.15,.055]]){b.cyl(r,.02,x,y,-.115,{c:'#3a1c30',n:9,rx:PI/2});b.ball(r*.3,x,y,-.128,{c:'#ffb04a',glow:true,gem:true})}
   for(const s of[-1,1])b.bar([[s*.2,.14,0],[s*.36,.3,0],[s*.26,.46,0],[s*.13,.38,0]],t=>.06*(1-t)+.012,{c:['#a3653a','#ffd8a0'],n:6,seg:7})})
  bone([[-.5,y0+.62,-.16],[-.72,y0+.82,-.16],[-.78,y0+1.04,-.17]],.024);flat(b,gearP(.11,8),-.21,['#1f8a8c','#7ff0e0'],-.79,y0+1.08,0,false)
  const lx=-.12;for(const s of[-1,1])b.bar([[lx+s*.06-.05,y0+.05,-.235],[lx+s*.06+.05,y0+.9,-.2]],.013,{c:'#a3653a',n:3,seg:1});for(let i=0;i<6;i++)b.box(.12,.016,.016,lx-.04+.016*i,y0+.15+.13*i,-.232+.005*i,{c:'#e8b06a'});pip(b,lx+.03,y0+.86,.36,{a:'#5fc8b8',d:'#ff9a4a',crest:'cap',hands:[[-.34,.2],[.5,.9]],z:-.235});bone([[lx+.16,y0+1.16,-.25],[lx+.34,y0+1.3,-.25]],.018)
  pip(b,-hw*.72,y0+.05,.4,{a:'#ff8f6a',d:'#ffe07a',eyes:3,crest:'ears',hands:[[-.3,.4],[.36,.4]]});b.box(.27,.2,.012,-hw*.72+.02,y0+.21,-.255,{c:'#fff4dc',rz:.1});for(let i=0;i<3;i++)b.box(.17-.04*i,.014,.006,-hw*.72+.02,y0+.26-.045*i,-.264,{c:'#5a78c0',rz:.1});bone([[hw*.5,y0+.09,-.22],[hw*.72,y0+.12,-.22]],.026);hill(b,w,-.258,u=>.05+.025*rnd(Math.round(u*8+1)),'#3a1c30')},
]
S.market=[
 // the pie with a volcano: today's crust is still active
 (b,w)=>{const {y0,hw,move}=w,Y=y0+.42;sky(b,w,'#ffd98a','#d8503c');rays(b,0,Y+.7,.2,1.7,14,'#f08a4a');halo(b,0,Y+.78,.62,['#ff9a5a','#ffc87a','#fff4c8']);frame(b,w,t=>.05+.04*Math.abs(sin(t*9.4)),'#5a1c34');hill(b,w,-.09,u=>.3+.09*Math.abs(sin(u*4+1)),['#1f6a64','#3fa08a']);hill(b,w,-.115,u=>.16+.07*Math.abs(cos(u*5)),['#14504e','#23786a'])
  b.lathe([[.34,0],[.32,.04],[.1,.09],[.1,.22],[.5,.3],[.66,.38],[.7,.38]],0,y0+.02,-.17,{n:14,c:['#ab7048','#fff0cf'],s:[1,1,.34]});b.lathe([[.5,0],[.66,.2],[.72,.22],[.7,.28],[.5,.3]],0,Y-.06,-.17,{n:16,c:['#b0622c','#ffc87a'],s:[1,1,.33]});for(let i=0;i<9;i++)b.ball(.07,-.6+.15*i,Y+.2,-.25+.0014*(i-4)**2*6,{c:i%2?'#ffb45a':'#ffd99a',detail:0,s:[1.1,.8,.6]})
  b.lathe([[.5,0],[.36,.2],[.24,.48],[.2,.62],[.15,.6],[.1,.5]],0,Y+.18,-.17,{n:11,c:['#8a3f24','#e89a4a'],s:[1,1,.36]});flat(b,disc(.17,12).map(([x,y])=>[x,y*.35]),-.2,'#fff0a0',0,Y+.79)
  for(const [x,l,r]of[[-.12,.42,.045],[.02,.56,.055],[.14,.34,.04]]){b.bar([[x*.9,Y+.8,-.2],[x*1.6,Y+.8-l*.5,-.245],[x*2.3,Y+.8-l,-.262]],t=>r*(1-.2*t),{c:['#c9205a','#ff6f8f'],n:5,seg:4});b.ball(r*1.25,x*2.3,Y+.8-l,-.262,{c:'#e8386a',detail:0})}
  const spout=q=>{q.bar([[0,0,0],[.02,.22,0],[-.02,.42,0]],t=>.1*(1-t*.6),{c:['#ff5f7a','#ffd24a'],n:6,seg:4,glow:true});[[-.32,.5,.075,'#ff4f7a'],[.3,.56,.085,'#8a4fe0'],[-.1,.66,.07,'#ffb53f'],[.14,.76,.055,'#5fd38a'],[-.46,.24,.06,'#8a4fe0'],[.48,.28,.065,'#ff4f7a']].forEach(([x,y,r,c])=>{q.ball(r,x,y,0,{c:[mix(c,INK,.3),mix(c,'#ffffff',.2)],detail:1,s:[1,1,.6]});q.slab([[-.02,0],[.03,.02],[.05,.09]],.012,x,y+r*.8,0,{c:'#86c95d'})})}
  move?move(0,Y+.8,-.17,spout,(o,t)=>{o.position.y+=.03*Math.abs(sin(t*.8));o.rotation.z=.025*sin(t*.5)}):b.at(0,Y+.8,-.17,0,()=>spout(b))
  pip(b,-hw*.72,y0+.05,.5,{a:'#5fc8a0',d:'#fff4e0',crest:'cap',hands:[[-.3,.3],[.42,.75]]});b.cyl(.15,.03,-hw*.72+.21,y0+.41,-.255,{c:['#a8b0c0','#fff8e8'],n:12,rx:PI/2,ry:.2});b.ball(.03,-hw*.72+.21,y0+.41,-.275,{c:'#ab7048',gem:true})
  pip(b,hw*.72,y0+.05,.42,{a:'#ff9a5a',d:'#56d6b4',eyes:3,crest:'fan',hands:[[-.45,.95],[.3,.3]]});b.bar([[hw*.72-.17,y0+.42,-.24],[hw*.72-.28,y0+.6,-.24]],.012,{c:'#fff0cf',n:4,seg:1});b.ball(.045,hw*.72-.29,y0+.62,-.24,{c:'#fff0cf',n:6,s:[.8,1.2,.4]});hill(b,w,-.258,u=>.05+.025*Math.abs(sin(u*10)),'#5a1c34')},
 // nine bowls, one waiter at the side (the safety cabinet stands before the middle), and a guest who sees it coming
 (b,w)=>{const {y0,hw}=w;sky(b,w,'#a8f0dc','#1f6a7a');rays(b,-.05,y0+1.1,.3,1.8,14,'#4aa8a0');halo(b,-.05,y0+1.15,.7,['#4fb0a0','#90dcc0','#fff8dc']);frame(b,w,t=>.05+.04*Math.abs(sin(t*9.4)),'#0f3f48');hill(b,w,-.09,u=>.2+.08*Math.abs(sin(u*5)),['#c9543c','#f08a5a']);hill(b,w,-.115,u=>.1+.05*Math.abs(cos(u*6)),['#8a2f3c','#c9543c'])
  const C=['#ff6f7a','#ffd24a','#5fc8d8','#ff9a4a','#b48af0','#7fd87a'],X=t=>.64-.6*t*t+.09*sin(t*6);for(let i=0;i<9;i++){const t=i/8,x=X(t),y=y0+.62+.135*i,q=.21-.045*((i*5)%3)*.8;b.lathe([[q*.35,0],[q*.8,.05],[q,.13],[q*.9,.13]],x,y,-.17,{n:9,c:[mix(C[i%6],INK,.25),C[i%6]],s:[1,1,.5],rz:.16*cos(t*5.2+.4)*(.4+t)});if(i%3===1)b.ring(q*.93,.01,x,y+.08,-.17,{c:CREAM,n:9,m:3,rx:PI/2,s:[1,.5,1]})}
  const tx=X(1),ty=y0+1.84;for(const [x,y,q,c]of[[-.08,.06,.06,'#ff5f8a'],[.06,.05,.065,'#ffb53f'],[-.01,.11,.055,'#86d95d']])b.ball(q,tx+x,ty+y,-.17,{c,detail:0,s:[1,1,.6]})
  pip(b,.66,y0+.03,.6,{a:'#ff8a5a',d:'#fff4e0',crest:'none',hands:[[-.34,.93],[.34,.93]]});b.box(.44,.03,.2,.66,y0+.6,-.18,{c:['#ab7048','#fff0cf']});b.slab([[-.1,0],[.1,0],[.13,-.17],[-.13,-.17]],.02,.66,y0+.25,-.265,{c:'#fff4e0'})
  pip(b,-hw*.7,y0+.05,.4,{a:'#5fc8b8',d:'#ff8fb0',eyes:1,crest:'stalk',hands:[[-.35,.95],[.35,.9]]});
  hill(b,w,-.265,u=>.045+.02*Math.abs(sin(u*10)),'#0f3f48')},
 // the melon is rented out, floor by floor
 (b,w)=>{const {y0,hw}=w,Y=y0+.86,R=.74;sky(b,w,'#ffe6a0','#5a4fb0');halo(b,0,Y+.2,.95,['#7a6ac8','#c08ac0','#ffc890']);stars(b,w,4,CREAM,61,.7);frame(b,w,t=>.05+.04*Math.abs(sin(t*9.4)),'#3a1f4a');hill(b,w,-.09,u=>.24+.08*Math.abs(sin(u*4+2)),['#1f6a64','#3fa08a'])
  const half=(r,z,c)=>flat(b,disc(r,22),z,c,0,Y,.1,false);b.cyl(R,.14,0,Y,-.13,{c:['#1f6f4a','#7fd06a'],n:22,rx:PI/2});half(R*.94,-.203,'#e8f8b8');half(R*.86,-.206,['#ff4f6a','#ff9a8a']);b.box(R*1.66,.03,.05,0,Y-.12,-.225,{c:'#fff0cf'});b.box(R*1.4,.03,.05,0,Y+.28,-.225,{c:'#fff0cf'})
  const room=(x,y,q,h,p)=>{const o=[[-q,0],[q,0],[q,h*.65],[q*.6,h*.93],[0,h],[-q*.6,h*.93],[-q,h*.65]].map(([u,v])=>[u,v-h/2]);flat(b,o.map(([u,v])=>[u*1.16,v*1.12]),-.209,'#a82f4f',x,y+h/2,0,false);flat(b,o,-.212,['#ffb85a','#fff0b0'],x,y+h/2);if(p)pip(b,x,y,h*.86,{sit:true,z:-.235,...p})}
  room(-.34,Y-.1,.13,.34,{a:'#5fc8b8',d:'#ff8fb0',crest:'curl',hands:[[-.35,.9],[.3,.3]]});room(0,Y-.1,.13,.34);room(.34,Y-.1,.13,.34,{a:'#b48af0',d:'#ffd24a',crest:'ears',eyes:1});room(-.17,Y+.3,.12,.3,{a:'#ff9a4a',d:'#5fd8c8',crest:'stalk'});room(.17,Y+.3,.12,.3)
  b.lathe([[.08,.0],[.03,.04],[.02,.12]],0,Y+.14,-.225,{n:6,c:'#1f6f8a'});b.bar([[.17,Y+.32,-.23],[.17,Y+.42,-.23]],.01,{c:'#1f6f4a',n:3,seg:1});for(let i=0;i<3;i++)b.slab(leafP(.13,.035),.01,.17,Y+.4,-.235,{c:'#3fa85a',rz:(i-1)*.8})
  room(0,Y-.6,.14,.42);b.box(.2,.36,.02,0,Y-.42,-.226,{c:['#14605e','#2fa59a']});b.ball(.02,.06,Y-.42,-.245,{c:'#ffd27a',gem:true});for(let i=0;i<5;i++)b.slab([[-.045,0],[.045,0],[.045,-.09],[0,-.13],[-.045,-.09]],.02,-.18+.09*i,Y-.17,-.25,{c:i%2?'#fff4e0':'#ff7a4a',rx:0})
  for(let i=0;i<7;i++)b.slab([[-.02,0],[0,.035],[.02,0],[0,-.035]],.008,(i%2?1:-1)*(.27+.09*(i%4)),Y-.24-.07*(i%5),-.21,{c:'#3a1428',rz:.3*i})
  b.bar([[.3,Y+.62,-.13],[.36,Y+.8,-.13],[.32,Y+.92,-.13]],.045,{c:['#2f7f4a','#9bd86a'],n:6,seg:4});for(const [x,y,q]of[[.36,1.0,.05],[.45,1.08,.065]])b.ball(q,x,Y+y,-.13,{c:'#fff4e8',detail:0,s:[1,1,.5]})
  for(const s of[-1,1]){b.bar([[hw*.62+s*.05,y0+.04,-.24],[.47+s*.05,Y-.12,-.235]],.012,{c:'#e8b06a',n:3,seg:1})}for(let i=0;i<5;i++)b.box(.1,.014,.014,hw*.62+(.47-hw*.62)*(i+.6)/5.6,y0+.04+(Y-.16-y0)*(i+.6)/5.6,-.24,{c:'#ffd9a0'})
  pip(b,-hw*.68,y0+.05,.42,{a:'#ff7a8a',d:'#fff0cf',crest:'cap',eyes:3,hands:[[-.3,.3],[.4,.85]]});b.box(.22,.17,.1,-hw*.68+.27,y0+.13,-.22,{c:['#7a4a2a','#d08a4a']});hill(b,w,-.265,u=>.045+.02*Math.abs(sin(u*10)),'#3a1f4a')},
]
// which story, and which time it is told. Where a post or a board stands before a window, the plan of that wall decides.
const ORDER={star:[[2,0],[0,1],[1,0],[0,0]],market:[[1,0],[0,0],[2,0]]}
const pick=(land,n)=>ORDER[land]?ORDER[land][n%ORDER[land].length]:[n%S[land].length,Math.floor(n/S[land].length)]
export const STORIES=Object.fromEntries(Object.entries(S).map(([k,v])=>[k,v.length]))
// a coin seen from the front needs only its face
const faces=b=>{const {cyl}=b;b.cyl=(r,h,x,y,z,o={})=>o.rx===PI/2&&h<=.05&&!o.ry&&!o.r2&&!o.glass?flat(b,disc(r,o.n||10).map(([u,v])=>[u,v*(o.s?.[2]??1)]),z-h/2,o.c,x,y,0,!!o.glow):cyl(r,h,x,y,z,o);return b}
/** Draws window n of a land; n counts on through all its windows, so neighbours differ. */
export function scene(b,land,n,w){const [i,k]=pick(land,n);edge=w;S[land][i](faces(b),{...w,move:k?null:w.move},k)}
