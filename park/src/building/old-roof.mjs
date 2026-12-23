// The old working roof, north of the Orchard station. Nobody walks here: it is a present for people on the train.
// Old Moss sleeps round a flower bed and breathes. The chimneys of the lands below have been lived in for a long time. The
// Wardrobe dries its costumes, the kitchen keeps a greenhouse, and the crew has a star deck. Everything stands clear of the
// track (z 57 to 63) and of the four skylights. Drawn from park/land-out.mjs after the mountain.
import * as T from 'three'
import {ctx,V} from '../core/scene-context.mjs'
import {place,mix,clamp,PI,tau,sin,cos,NORTH,SOUTH,WEST} from '../core/prop-kit.mjs'
import {crowd} from '../people/travellers.mjs'
import {since} from '../motion/turn-of-the-tide.mjs'
import {randomAt2} from '../core/random.mjs'
import {addStillModel,addMovingModel,addInstancedModel} from '../core/place-model.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
import {SKY} from './canyon-skylights.mjs'

const ROOF=10.42,Y=ROOF,G=OUT.gold,PLUM='#432a66',CREAM='#ffeecf',CORAL='#ff7a70',ICE='#8ff6fa',WARM='#ffd98a',MINT='#57e0c0',INK='#1b1236'

const ease=t=>{t=clamp(t);return t*t*(3-2*t)}
const two=(b,p,q,r,o)=>{b.tri(p,q,r,o);b.tri(r,q,p,o)}
const flat={rx:PI/2}
const P=(n,x,z,a=0,s=1,y=Y)=>place(n,'roof',x,y,z,a,s)

// A soft island of moss with an uneven edge: three rings and a crown.
function bed(b,x,z,rx,rz,h,seed,[lo,mid,hi]=['#2f7a5c','#58b070','#a8dc7c'],n=13,Y=ROOF){
 const R=(i,k,y)=>{const j=i%n,a=tau*j/n,r=(.82+.34*randomAt2(j,seed))*k;return[x+cos(a)*rx*r,Y+y*(.75+.5*randomAt2(j,seed+3)),z+sin(a)*rz*r]}
 for(let i=0;i<n;i++){
  const a0=R(i,1,0),a1=R(i+1,1,0),b0=R(i,.93,h*.5),b1=R(i+1,.93,h*.5),c0=R(i,.55,h),c1=R(i+1,.55,h),t=randomAt2(i,seed+9)
  b.tri(a0,a1,b1,{c:lo});b.tri(a0,b1,b0,{c:lo});b.tri(b0,b1,c1,{c:mix(lo,mid,.5+.5*t)});b.tri(b0,c1,c0,{c:mix(mid,hi,.35*t)});b.tri(c0,c1,[x,Y+h*1.12,z],{c:mix(mid,hi,.3+.7*t)})
 }
}
const blossom=(b,x,y,z,r,c,k=5)=>{for(let i=0;i<k;i++){const a=i*tau/k+x;two(b,[x,y,z],[x+cos(a-.45)*r*.6,y+r*.3,z+sin(a-.45)*r*.6],[x+cos(a)*r,y+r*.42,z+sin(a)*r],{c})}b.ball(r*.2,x,y+r*.16,z,{detail:0,c:WARM,glow:true})}

// ---------- Old Moss ----------
// It has slept round this flower bed since before there was a shop. One slow breath takes seven seconds. When the spring turns
// it opens its eyes, looks at whatever train is going by, and goes back to sleep.
const SLEEP=[-1.6,73.4],awake=()=>{const s=since(...SLEEP);return s<0?0:ease((s-1.2)/1.6)*(1-ease((s-13)/3))},breath=t=>.5-.5*cos(t*tau/7)
function sleeper(){
 const A='#24606e',B='#7ccf9f',BELLY='#ffd2a8',[X,Z]=SLEEP
 const C=[[-1.5,.3,-4.9],[-3.7,.5,-4.0],[-5.2,.8,-1.4],[-4.6,1.25,1.7],[-1.9,1.55,3.6],[1.6,1.6,3.5],[4.3,1.35,1.5],[4.7,1.15,-1.5],[3.3,1.0,-3.9],[1.5,.98,-4.9]]
 const rad=t=>t<.55?.12+1.95*Math.pow(t/.55,.8):2.07-1.05*Math.pow((t-.55)/.45,1.3)
 const curve=new T.CatmullRomCurve3(C.map(p=>new T.Vector3(...p))),on=t=>curve.getPointAt(clamp(t))
 // Sideways from the body at t, pointing away from the flower bed.
 const out=t=>{const p=on(t),q=on(t+.01),r=on(t-.01),a=Math.atan2(q.x-r.x,q.z-r.z),v=[cos(a),-sin(a)];return v[0]*p.x+v[1]*p.z>0?v:[-v[0],-v[1]]}
 addMovingModel('Old Moss','roof',[X,Y,Z],b=>{
  // Skin: a peach belly, teal flanks with pale spots, and gold and dark bands over the back.
  const N=16,M=46,ring=i=>{const t=i/M,p=on(t),r=rad(t),v=out(t);return Array.from({length:N+1},(_,j)=>{const a=j*tau/N;return[p.x+v[0]*cos(a)*r,Math.max(.02,p.y+sin(a)*r),p.z+v[1]*cos(a)*r]})}
  let a=ring(0);for(let i=0;i<M;i++){const c=ring(i+1),band=i%6;for(let j=0;j<N;j++){const h=sin((j+.5)*tau/N),k=randomAt2(i,j)
   let col=mix(A,B,clamp(.5+.5*h+.16*(k-.5)));if(h<-.3)col=mix(BELLY,'#f0a888',i%2*.35);else if(h>.05&&band===1)col=mix('#ffc864','#ff9a5c',k*.4);else if(h>.05&&band===2)col='#1d5063';else if(h<.4&&h>-.25&&k>.86)col='#c4f2cf'
   b.tri(a[j],a[j+1],c[j+1],{c:col});b.tri(a[j],c[j+1],c[j],{c:mix(col,'#0f3040',.06)})}a=c}
  // Soft fins between the bands, moss and small trees that have settled along the back.
  for(let i=0;i<12;i++){const t=.14+i*.066,p=on(t),r=rad(t),v=out(t),h=.34+.42*sin(PI*i/11),q=on(t+.03);two(b,[p.x,p.y+r*.96,p.z],[q.x,q.y+rad(t+.03)*.96,q.z],[p.x+(q.x-p.x)*.1+v[0]*.22,p.y+r+h,p.z+(q.z-p.z)*.1+v[1]*.22],{c:i%2?'#ffc864':'#ff9a7c'})}
  for(let i=0;i<11;i++){const t=.2+i*.063,p=on(t),r=rad(t),v=out(t),k=.75+.5*randomAt2(i,2),w=(randomAt2(i,12)-.5)*.9;b.ball(r*.5,p.x+v[0]*w*r,p.y+r*.7,p.z+v[1]*w*r,{detail:1,c:i%2?['#3f8f62','#b4e07c']:['#2f7a5c','#86d077'],s:[1.2*k,.66,1.0*k],ry:i})}
  for(let i=0;i<7;i++){const t=.27+i*.083,p=on(t),r=rad(t),y=p.y+r*.95,h=.7+.75*randomAt2(i,4)
   if(i%3===2){for(let k=0;k<4;k++)b.ball(.2+.22*randomAt2(i,k),p.x+(randomAt2(i,k+5)-.5)*1.1,y-.05,p.z+(randomAt2(i,k+9)-.5)*1.1,{detail:0,c:['#7c6a96','#c9b7dd']})}
   else{b.bar([[p.x,y-.4,p.z],[p.x+.1,y+h*.5,p.z],[p.x-.05,y+h,p.z]],.075,{c:'#8a5a5c',n:5,smooth:false});for(let k=0;k<3;k++)b.ball(.62-.14*k,p.x-.05+.08*k,y+h+.05+k*.42,p.z,{detail:1,c:i%2?['#d9578c','#ffb3c8']:['#e8883c','#ffd98a'],s:[1,.72,1]})}}
  // Freckles that glow a little.
  for(let i=0;i<13;i++){const t=.1+i*.064,p=on(t),r=rad(t),v=out(t);b.ball(.1+.07*randomAt2(i,6),p.x+v[0]*r*.93,p.y+r*.33,p.z+v[1]*r*.93,{detail:0,c:i%3?ICE:'#ffc2da',glow:true})}
  // Folded front paw.
  b.ball(.78,2.5,.42,-5.5,{detail:1,c:[A,B],s:[1.25,.72,1]});for(const k of [-1,0,1]){b.ball(.27,2.3+k*.46,.24,-6.2,{detail:1,c:'#a9e6bf',s:[1,.8,1.2]});b.lathe([[.09,0],[.06,.12],[0,.26]],2.3+k*.46,.2,-6.44,{n:5,c:CREAM,rx:PI/2})}
 },(o,t)=>{const k=breath(t);o.scale.set(1+.012*k,1+.05*k,1+.012*k)})
 // The head lies on the end of the tail, chin on the roof, facing the train.
 const head=addMovingModel('Old Moss · head','roof',[X+.35,Y,Z-5.7],b=>{
  b.ball(1.35,0,1.05,.35,{detail:2,c:[A,B],s:[1.22,.82,1.3]});b.ball(1.02,0,.66,-1.0,{detail:2,c:['#3c8f8a','#a9e6bf'],s:[1.28,.6,1.1]});b.ball(1.0,0,.36,-.75,{detail:1,c:['#e8a27c',BELLY],s:[1.2,.36,1.2]})
  b.bar([[-1.12,.62,-1.4],[-.75,.46,-1.93],[0,.5,-2.14],[.75,.46,-1.93],[1.12,.62,-1.4]],.045,{c:INK,n:5,seg:12})
  for(const s of [-1,1]){b.ball(.1,s*.33,.86,-2.0,{detail:0,c:INK});b.ball(.42,s*.72,1.36,-.8,{detail:2,c:'#fff3c4',glow:true});b.ball(.23,s*.71,1.44,-1.13,{detail:1,c:INK,s:[.85,1.1,.5],rx:-.2});b.ball(.075,s*.71-.08,1.55,-1.23,{detail:0,c:'#ffffff',glow:true});b.ball(.2,s*1.02,.78,-1.45,{detail:1,c:'#ff9a9a',s:[1,.6,.5]})
   b.bar([[s*.42,1.95,-.1],[s*.62,2.6,-.35],[s*.42,3.0,-.95],[s*.55,2.85,-1.4]],.05,{c:'#a9e6bf',n:5,seg:10});b.ball(.17,s*.55,2.8,-1.45,{detail:1,c:'#ffc2da',glow:true})}
  for(const [x,z,r] of [[0,.55,.55],[-.55,.95,.4],[.5,1.0,.42]])b.ball(r,x,2.0-.12*Math.abs(x),z,{detail:1,c:['#3f8f62','#a5da78'],s:[1.2,.4,1.1]});for(const [x,z,c] of [[0,.4,'#ffb3c8'],[-.5,.9,CREAM],[.45,.85,CORAL]])blossom(b,x,2.18,z,.24,c)
 },(o,t)=>{const w=awake();o.position.y=Y+.05*breath(t)+.3*w;o.rotation.set(-.15*w,.14*w*sin(t*.7),0)})
 const wear=(name,at,build,step)=>head.add(addMovingModel('Old Moss · '+name,'roof',at,build,step))      // lids, ears and bubble move with the head
 // Two big soft ears. Now and then one of them flicks at a dream.
 for(const s of [-1,1])wear('ear '+s,[s*1.2,1.62,.35],b=>{b.ball(1,s*.95,-.12,0,{detail:1,c:['#2f7f86','#8fdcae'],s:[1.05,.24,.56],rz:-s*.24});b.ball(.72,s*1.0,0,-.12,{detail:1,c:['#ff9a9a','#ffd2c0'],s:[1.0,.2,.5],rz:-s*.24})},
  (o,t)=>{const u=(t+(s>0?0:4.6))%9.3,f=u<.7?sin(u/.7*PI*3)*(1-u/.7):0,w=awake();o.rotation.z=s*(.34*f+.3*w)})
 // Heavy lids with long lashes: closed nearly all the time.
 wear('lids',[0,1.36,-.8],b=>{for(const s of [-1,1]){b.lathe([[.5,-.04],[.48,.14],[.4,.3],[.24,.44],[0,.5]],s*.72,0,0,{n:12,c:['#4fa58f','#a2e6bb'],rx:PI/2+.16})
   const q=(u,r)=>{const x=.42*u,y=.21-.2*(1-u*u);return[s*.72+x,y,-Math.sqrt(Math.max(.02,r*r-x*x-y*y))]};b.bar([-1,-.5,0,.5,1].map(u=>q(u,.54)),.042,{c:INK,n:5,seg:12});for(const u of [-1,-.5,0,.5,1]){const [x,y,z]=q(u,.54);b.bar([[x,y,z],[x+u*.12,y-.03+.07*Math.abs(u),z-.17]],t=>.03-.018*t,{c:INK,n:4,seg:2})}}},
  (o,t)=>{const w=awake(),blink=w>.9&&(t%2.9)<.14?1:0;o.rotation.x=-2.7*w*(1-blink)})
 // One bubble at the nose, big on the breath out, gone on the breath in.
 wear('bubble',[.42,.95,-2.1],b=>{b.ball(.46,.14,.24,-.36,{detail:2,c:'#d8f8ff',glass:true});b.ball(.06,0,.44,-.64,{detail:0,c:'#ffffff',glow:true})},(o,t)=>{const u=(t/7+.25)%1,k=u<.55?ease(u/.55):u<.6?1:Math.max(0,1-(u-.6)/.03);o.scale.setScalar(Math.max(.001,k*(1-awake())*(1+.03*sin(t*5))))})
 // What it sleeps round: flowers and soft ground.
 addStillModel('Old Moss · garden','roof',b=>{bed(b,X-.2,Z-.6,2.9,2.7,.5,41);for(let i=0;i<13;i++){const a=i*2.4,r=.5+1.75*Math.sqrt(randomAt2(i,7));blossom(b,X-.2+cos(a)*r,Y+.52+.18*randomAt2(i,8),Z-.6+sin(a)*r,.26+.16*randomAt2(i,9),['#ffb3c8',CREAM,CORAL,'#c8a4ff'][i%4])}
  bed(b,X-5.6,Z-5.4,1.5,1.1,.28,42);bed(b,X+6.2,Z-3.4,1.2,1.7,.3,43)})
}

// ---------- Chimney Row ----------
// One stack for each land below. Sootlings moved in when the boilers were changed: doors, steps, a bell, a bridge or two.
const POTS=[ // x, z, height of the rim, radius of the rim, kind, colours
 [6.6,66.2,2.1,.34,'brick','#a8505a','#e58a6c'],[8.3,68.4,3.0,.3,'twist','#6d4bb0','#b98af0'],[10.6,66.0,1.7,.42,'pot','#c67a50','#f2b47a'],[12.6,67.6,2.6,.32,'brick','#5b4a9c','#8f7ad0'],
 [7.2,71.4,2.4,.36,'tooth','#e8d9c0','#fff6e4'],[9.9,71.0,3.5,.3,'twist','#c9458a','#ff9fc4'],[12.8,71.4,2.0,.4,'pot','#2f8a86','#7fdcc0'],[14.3,65.5,2.3,.3,'goo','#4a4458','#7f7894'],
 [6.4,75.4,2.8,.34,'brick','#8a5a3c','#d8965c'],[9.0,75.0,1.9,.42,'pot','#8a3f7c','#d884c0'],[11.6,75.8,3.1,.32,'crystal','#5f7fe0','#a4f0ff'],[14.0,73.6,2.5,.32,'tooth','#d98a6c','#ffd0b0']]
function chimneys(){
 addStillModel('Chimney Row','roof',b=>{
  bed(b,10.2,70.6,5.7,7.6,.16,51,['#6a4c84','#7d5b96','#93709f'],17)
  POTS.forEach(([x,z,h,r,kind,lo,hi],i)=>b.at(x,Y,z,0,()=>{
   const c=[lo,hi],dk=mix(lo,INK,.45)
   if(kind==='brick'){b.chamfer(1.05,h-.35,1.05,0,(h-.35)/2,0,{c,r:.07});for(let y=.35;y<h-.6;y+=.36)for(const s of [-1,1]){b.box(.3,.13,.05,s*.24*(y*3%2<1?1:.5),y,-.535,{c:mix(hi,CREAM,.3)});b.box(.05,.13,.3,s*.535,y+.1,.12,{c:mix(lo,INK,.2)})}
    b.chamfer(1.26,.16,1.26,0,h-.36,0,{c:G,r:.05});b.lathe([[r+.1,h-.3],[r+.02,h-.1],[r+.08,h]],0,0,0,{n:9,c:dk})}
   else if(kind==='twist'){b.chamfer(.95,.7,.95,0,.35,0,{c:dk,r:.07});for(let k=0;k<4;k++)b.bar(Array.from({length:9},(_,j)=>{const a=k*tau/4+j*.62,y=.65+j*(h-.95)/8;return[cos(a)*.2,y,sin(a)*.2]}),.17,{c:k%2?lo:hi,n:6,seg:18});b.lathe([[r+.12,h-.36],[r+.14,h-.2],[r,h-.1],[r+.07,h]],0,0,0,{n:10,c:[G,hi]})}
   else if(kind==='pot'){b.lathe([[.6,0],[.72,.3],[.7,.8],[.5,h-.5],[.44,h-.28],[r+.12,h-.2],[r+.1,h-.05],[r+.02,h]],0,0,0,{n:11,c});b.bar([[.62,.55,0],[1.05,.75,0],[1.0,1.25,0]],.11,{c:hi,n:7,seg:7});b.ring(.66,.05,0,.62,0,{...flat,n:14,m:4,c:G})}
   else if(kind==='tooth'){b.lathe([[.62,0],[.66,.5],[.52,1.0],[.56,h-.7],[r+.2,h-.25],[r+.05,h]],0,0,0,{n:9,c});for(let k=0;k<5;k++){const a=k*tau/5+.3;b.lathe([[.13,0],[.09,.2],[0,.36]],cos(a)*(r+.12),h-.12,sin(a)*(r+.12),{n:5,c:hi})}}
   else if(kind==='goo'){b.cyl(.36,h-.4,0,(h-.4)/2,0,{n:9,c});for(const y of [.4,1.1,1.8])b.ring(.39,.06,0,y,0,{...flat,n:12,m:4,c:G});b.lathe([[r+.16,h-.45],[r+.16,h-.1],[r+.04,h]],0,0,0,{n:9,c:dk});for(const [a,l] of [[-1.2,.9],[-.4,.5],[2.2,.7],[-2.2,.35]]){const q=r+.17;b.bar([[cos(a)*q,h-.03,sin(a)*q],[cos(a)*(q+.03),h-.2-l*.5,sin(a)*(q+.03)],[cos(a)*q,h-.2-l,sin(a)*q]],t=>.05+.05*t,{c:'#a6f03c',glow:true,n:5,seg:5})}}
   else{b.chamfer(.9,.5,.9,0,.25,0,{c:dk,r:.06});for(let k=0;k<6;k++){const a=k*tau/6;b.lathe([[.2,0],[.24,(h-.6)*(.65+.3*randomAt2(k,i))],[0,(h-.5)*(.85+.3*randomAt2(k,i))]],cos(a)*.3,.42,sin(a)*.3,{n:5,c,rz:-cos(a)*.13,rx:-sin(a)*.13})}b.lathe([[r+.06,h-.5],[r+.12,h-.08],[r+.02,h]],0,0,0,{n:8,c:[lo,'#d9fbff']})}
   b.cyl(r-.02,.03,0,h-.07,0,{n:9,c:INK})                                              // the dark inside of the pot
   // A front door with a step and a light, and a window that is always lit.
   const f=kind==='brick'||kind==='twist'||kind==='crystal'?-.55:kind==='goo'?-.42:-.7
   b.chamfer(.36,.56,.08,-.1,.3,f+.02,{c:['#3a2560','#6d4bb0'],r:.03});b.ring(.18,.03,-.1,.5,f-.03,{n:10,m:4,arc:PI,c:G});b.ball(.03,.02,.28,f-.06,{detail:0,c:G});b.box(.5,.07,.26,-.1,.035,f-.14,{c:CREAM,bevel:.02});b.ball(.07,.26,.64,f-.05,{detail:0,c:WARM,glow:true})
   b.box(.17,.2,.05,-.02,h*.52,f*(kind==='brick'?1:.62)-.02,{c:'#ffe3a0',glow:true})
   if(i%3===0){for(let k=0;k<6;k++)b.box(.3,.03,.035,.42,.3+k*.26,f-.03,{c:'#c99a62'});for(const s of [-1,1])b.bar([[.42+s*.15,.05,f-.04],[.42+s*.15,1.8,f-.04]],.02,{c:'#a5784a',n:4,smooth:false})}
  }))
  // Plank bridges and a string of bulbs from pot to pot.
  const rim=i=>[POTS[i][0],Y+POTS[i][2]*.62,POTS[i][1]],hang=(p,q,sag,n,c)=>{const at=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-sag*4*t*(1-t),p[2]+(q[2]-p[2])*t];b.bar([0,.25,.5,.75,1].map(at),.018,{c:INK,n:4,seg:10});for(let k=1;k<n;k++){const [x,y,z]=at(k/n);b.ball(.07,x,y-.08,z,{detail:0,c:c[k%c.length],glow:true})}}
  for(const [i,j] of [[0,1],[1,4],[5,6],[8,9]]){const p=rim(i),q=rim(j),L=Math.hypot(q[0]-p[0],q[2]-p[2]),n=Math.round(L/.22),ry=Math.atan2(q[2]-p[2],q[0]-p[0]);for(let k=2;k<n-1;k++){const t=k/n;b.box(.15,.035,.42,p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-.9*t*(1-t),p[2]+(q[2]-p[2])*t,{ry,c:k%2?'#c99a62':'#a5784a'})}}
  const top=i=>[POTS[i][0],Y+POTS[i][2]-.2,POTS[i][1]];for(const [i,j] of [[0,2],[2,3],[1,5],[5,10],[4,8],[6,11],[3,6],[9,10]])hang(top(i),top(j),.5,8,[WARM,'#ff9fc4',ICE,WARM])
 })
 // They look out one after another, and all at once when the spring turns.
 addInstancedModel('Sootlings','roof',12,b=>{b.at(0,0,0,0,()=>{b.ball(.24,0,.1,0,{detail:1,c:['#2a1c3e','#6a4f8c']});for(let i=0;i<7;i++){const a=i*tau/7;b.lathe([[.06,0],[0,.16]],cos(a)*.17,.2,sin(a)*.17,{n:4,c:'#6a4f8c',rz:-cos(a)*.8,rx:-sin(a)*.8})}
  for(const s of [-1,1]){b.ball(.075,s*.095,.15,-.2,{detail:1,c:'#fff3a8',glow:true});b.ball(.036,s*.095,.15,-.265,{detail:0,c:INK});b.bar([[s*.2,.08,-.05],[s*.34,.2,-.12]],.026,{c:'#6a4f8c',n:4,smooth:false});b.ball(.045,s*.35,.22,-.13,{detail:0,c:'#8f74b4'})}
  two(b,[0,.32,0],[.1,.5,.03],[-.04,.55,-.02],{c:'#a5dc62'})})},
  (i,t)=>{const [x,z,h]=POTS[i],T0=11+randomAt2(i,20)*9,u=((t+randomAt2(i,21)*T0)%T0)/T0,s=since(x,z),all=s<0?0:ease((s-randomAt2(i,22)*1.4)/.4)*(1-ease((s-10)/1)),up=Math.max(i%4===0?1:ease(u*9)*(1-ease((u-.45)*9)),all)
   return[x,Y+h-.55+.58*up+.05*all*Math.abs(sin(t*7+i)),z,.5*sin(t*.6+i*2)*(1-all),(.05+.2*all)*sin(t*(1.6+6*all)+i),1.15]})
 addInstancedModel('Chimney smoke','roof',18,b=>b.ball(.26,0,0,0,{detail:1,c:['#b9a3e0','#f4ecff']}),(i,t)=>{const [x,z,h]=POTS[[1,3,5,8,10,2][i%6]],u=((t*.13+randomAt2(i,30))%1+1)%1;return[x+u*1.5+.2*sin(t*.7+i),Y+h+.15+u*3.4,z+.7*u,t*.2+i,0,Math.max(.001,ease(u*4)*(1-ease((u-.45)/.55))*(.5+1.1*u))]})
}

// ---------- the Wardrobe's washing lines ----------
function washing(){
 const LINES=[[-38.2,-29.4,66.2,3.0],[-37.6,-29.0,69.6,3.1],[-38.4,-29.8,73.0,3.0]],COL=[['#ff7a70','#ffd98a'],['#57e0c0','#fff6e0'],['#c8a4ff','#ff9fc4'],['#5f9fe8','#c4f0ff'],['#ffb24a','#fff0c0'],['#e85a8c','#ffd0e0']]
 const wear=[ // each hangs from (0,0,0), front to the south
  (b,[c,d])=>{b.chamfer(.72,.95,.07,0,-.56,0,{c,r:.05,top:[.82,1]});for(const s of [-1,1])b.chamfer(.26,.78,.07,s*.5,-.5,0,{c,r:.05,rz:s*.32});b.box(.1,.9,.09,0,-.56,0,{c:d});for(const y of [-.35,-.6,-.85])b.ball(.045,0,y,-.06,{detail:0,c:G})},                         // a coat
  (b,[c,d])=>{for(let k=0;k<5;k++)b.chamfer(.24,.2,.08,-.12*(k===4?-0.0:0),-.12-k*.18,0,{c:k%2?d:c,r:.03});b.chamfer(.42,.2,.09,-.1,-.98,0,{c,r:.05})},                                                                                                                                // a long sock
  (b,[c,d])=>{two(b,[-.18,0,0],[.18,0,0],[-.75,-1.35,.05],{c});two(b,[.18,0,0],[.75,-1.35,.05],[-.75,-1.35,.05],{c:mix(c,d,.35)});for(let k=0;k<6;k++)b.ball(.055,-.45+randomAt2(k,60)*.9,-.6-randomAt2(k,61)*.65,-.02,{detail:0,c:d,glow:k%3===0})},                                       // a star cape
  (b,[c,d])=>{b.chamfer(.95,.36,.09,0,-.2,0,{c,r:.05});for(const s of [-1,1]){b.chamfer(.46,.55,.1,s*.25,-.58,0,{c,r:.06});b.chamfer(.5,.1,.12,s*.25,-.88,0,{c:d,r:.03})}for(let k=0;k<4;k++)b.ball(.06,-.33+k*.22,-.25,-.06,{detail:0,c:d})}]                                          // spotted bloomers
 addStillModel('Washing posts','roof',b=>{
  for(const [x0,x1,z,h] of LINES)for(const x of [x0,x1]){b.lathe([[.26,0],[.22,.12],[.1,.22],[.075,h],[.12,h+.06],[0,h+.24]],x,Y,z,{n:8,c:[PLUM,'#c98a5a']});b.box(.08,.08,.9,x,Y+h-.12,z,{c:G})}
  // A basket nobody has carried in yet, pegs, and boards to walk on.
  b.at(-33.8,Y,67.7,.3,()=>{b.lathe([[.4,0],[.52,.42],[.56,.46]],0,0,0,{n:11,c:['#a5784a','#e0b878']});for(let k=0;k<5;k++)b.ball(.24,(randomAt2(k,70)-.5)*.5,.46+.08*k%.2,(randomAt2(k,71)-.5)*.5,{detail:1,c:COL[k][0],s:[1.2,.55,1]});for(const s of [-1,1])b.ring(.13,.025,s*.55,.46,0,{n:9,m:4,c:G,ry:PI/2})})
  for(const z of [67.9,71.3])for(let k=0;k<14;k++)if(Math.abs(-38+k*.66+33.8)>.5||z>70)b.box(.56,.05,.62,-38+k*.66,Y+.03,z,{c:k%2?'#b98a62':'#9c6f4c',ry:(randomAt2(k,z)-.5)*.08,bevel:.01})
  bed(b,-36,75.6,2.3,1.0,.3,61);bed(b,-27.4,67.6,1.1,2.1,.26,62)
  // The hatch they come up through, with its lamp left on.
  b.at(-27.6,Y,74.6,-PI/2,()=>{b.chamfer(1.5,1.9,1.5,0,.95,0,{c:['#4a3a78','#7a5cae'],r:.08});b.chamfer(1.8,.18,1.8,0,1.98,0,{c:G,r:.05});b.lathe([[1.05,0],[.8,.35],[0,.62]],0,2.05,0,{n:4,c:['#e8655c','#ffa07c'],ry:PI/4});b.chamfer(.8,1.5,.08,0,.78,-.76,{c:['#e88a4c','#ffc47c'],r:.04});b.ball(.05,.28,.75,-.83,{detail:0,c:G});b.ball(.13,0,1.72,-.86,{detail:1,c:WARM,glow:true})})
 })
 // Each line swings as one, so the washing breathes with the wind.
 LINES.forEach(([x0,x1,z,h],r)=>addMovingModel('Washing '+r,'roof',[(x0+x1)/2,Y+h-.02,z],b=>{
  const L=(x1-x0)/2,n=7;b.bar([[-L,0,0],[0,-.14,0],[L,0,0]],.016,{c:CREAM,n:4,seg:8})
  for(let k=0;k<n;k++){const x=-L+.95+k*(2*L-1.9)/(n-1),y=-.14*(1-(x/L)**2);b.at(x,y,0,(randomAt2(k,r+80)-.5)*.24,()=>wear[(k*3+r)%4](b,COL[(k+r*2)%6]),1.12);for(const s of [-.2,.2])b.box(.035,.12,.05,x+s,y,0,{c:k%2?CORAL:ICE})}
 },(o,t)=>{o.rotation.x=.12*sin(t*1.1+r*1.7)+.07*sin(t*2.3+r)+.05}))
}

// ---------- the kitchen's greenhouse ----------
function greenhouse(){
 const X=-20.6,Z=72.4,W=8.4,D=4.6,H=2.0,R=3.4
 addStillModel('Roof greenhouse','roof',b=>b.at(X,Y,Z,0,()=>{
  const w=W/2,d=D/2,F={c:['#c98a3c',G],n:5,smooth:false}
  b.box(W+.3,.5,.22,0,.25,-d,{c:['#7a5cae','#a98ad8'],bevel:.04});b.box(W+.3,.5,.22,0,.25,d,{c:['#7a5cae','#a98ad8'],bevel:.04});for(const s of [-1,1])b.box(.22,.5,D,s*w,.25,0,{c:['#7a5cae','#a98ad8'],bevel:.04})
  for(let i=0;i<=6;i++){const x=-w+W*i/6;b.bar([[x,.5,-d],[x,H,-d],[x,R,0],[x,H,d],[x,.5,d]],.045,F)}
  for(const [y,z] of [[H,-d],[H,d],[R,0],[(H+R)/2,-d/2],[(H+R)/2,d/2]])b.bar([[-w,y,z],[w,y,z]],y===R?.07:.045,F)
  for(let i=0;i<6;i++){const x=-w+W*(i+.5)/6,p=W/6-.1,tint=i%3===1?'#ffd9b0':i%3?'#bff4ff':'#d9ffe4',L=Math.hypot(R-H,d),a=Math.atan2(R-H,d);for(const s of [-1,1]){b.box(p,H-.55,.03,x,(H+.5)/2,s*d,{c:tint,glass:true});b.box(p,.03,L-.1,x,(H+R)/2,s*d/2,{c:tint,glass:true,rx:s*a})}}
  // Beds inside with crystal fruit, warm lamps over them, and one gourd that has got out through the roof.
  for(const s of [-1,1]){b.box(W-1,.55,1.1,0,.28,s*1.25,{c:['#8d5a3a','#d09a62'],bevel:.04});for(let k=0;k<9;k++){const x=-w+1+k*(W-2)/8,h=.5+.7*randomAt2(k,s+90);b.bar([[x,.5,s*1.25],[x+.1,.5+h*.6,s*1.2],[x,.55+h,s*1.25]],.03,{c:'#3f8f62',n:4,seg:4});for(let q=0;q<3;q++)two(b,[x,.6+h*.3*q,s*1.25],[x+cos(q*2+k)*.42,.85+h*.3*q,s*1.25+sin(q*2+k)*.42],[x+cos(q*2+k+.7)*.3,.66+h*.3*q,s*1.25+sin(q*2+k+.7)*.3],{c:q%2?'#7cc774':'#a8dc7c'});b.ball(.13+.06*randomAt2(k,91),x,.62+h,s*1.25,{gem:k%2===0,detail:1,c:['#ff9fc4','#ffd24a','#8ff6fa'][k%3],glow:k%2===0})}}
  for(let k=0;k<4;k++){const x=-w+1.2+k*(W-2.4)/3;b.bar([[x,R-.06,0],[x,R-.6,0]],.015,{c:INK,n:4,smooth:false});b.lathe([[.26,0],[.1,.2],[.03,.26]],x,R-.86,0,{n:8,c:G});b.ball(.13,x,R-.86,0,{detail:1,c:WARM,glow:true})}
  b.bar([[2.6,.6,.4],[3.0,2.0,.2],[2.7,3.3,-.6],[2.9,3.9,-1.0]],.07,{c:'#3f8f62',n:6,seg:12});b.lathe([[0,-.62],[.42,-.45],[.5,-.05],[.34,.32],[.18,.5],[.06,.62]],2.95,4.35,-1.1,{n:10,c:['#ff8a4c','#ffd98a'],rz:.25});for(const [x,y,z] of [[2.95,2.2,.1],[2.7,3.1,-.5],[3.1,3.75,-.9]])two(b,[x,y,z],[x+.5,y+.25,z-.2],[x+.15,y+.4,z-.45],{c:'#a8dc7c'})
  b.chamfer(.95,1.75,.07,w-1.9,.95,-d-.06,{c:['#e8655c','#ffa07c'],r:.03});b.ball(.05,w-1.58,.95,-d-.13,{detail:0,c:G})
 }))
 addStillModel('Kitchen beds','roof',b=>{
  for(const [x,z,k] of [[-23.6,67.4,0],[-20.6,67.4,1],[-17.6,67.4,2]]){b.box(2.5,.5,1.4,x,Y+.25,z,{c:['#8d5a3a','#d09a62'],bevel:.05});b.box(2.3,.06,1.2,x,Y+.5,z,{c:'#4a3040'})
   for(let i=0;i<10;i++){const px=x-1+(i%5)*.5,pz=z-.3+(i/5|0)*.6;if(k===0){for(let q=0;q<5;q++){const a=q*tau/5+i;two(b,[px,Y+.52,pz],[px+cos(a)*.24,Y+.72,pz+sin(a)*.24],[px+cos(a+.6)*.18,Y+.6,pz+sin(a+.6)*.18],{c:q%2?'#7fe0a0':'#c4f09c'})}}
    else if(k===1){b.lathe([[.16,0],[.2,.14],[.1,.28],[0,.32]],px,Y+.5,pz,{n:8,c:['#c94a8c','#ff9fc4']});two(b,[px,Y+.8,pz],[px+.16,Y+1.05,pz],[px-.05,Y+1.1,pz+.1],{c:'#a8dc7c'})}
    else{b.bar([[px,Y+.5,pz],[px,Y+1.15+.2*randomAt2(i,95),pz]],.018,{c:'#58b070',n:4,smooth:false});b.ball(.1,px,Y+1.2+.2*randomAt2(i,95),pz,{detail:0,c:i%2?'#ffd24a':'#ffb24a'})}}}
  // A rain barrel, a can, a barrow left where the shift ended.
  b.lathe([[.42,0],[.5,.4],[.42,.95]],-15.4,Y,71.0,{n:11,c:['#5d3b86','#9a74c8']});for(const y of [.2,.72])b.ring(.47,.035,-15.4,Y+y,71.0,{...flat,n:14,m:4,c:G});b.cyl(.4,.03,-15.4,Y+.9,71.0,{n:11,c:'#5fd0e8',glow:true})
  b.at(-15.2,Y,69.3,.6,()=>{b.lathe([[.2,0],[.2,.34],[.08,.4]],0,0,0,{n:9,c:['#2f8a86','#7fdcc0']});b.bar([[.18,.1,0],[.5,.42,0]],.035,{c:'#7fdcc0',n:5,smooth:false});b.ring(.15,.022,-.16,.24,0,{n:9,m:4,c:G})})
  b.at(-25.6,Y,69.6,1.1,()=>{b.chamfer(.8,.36,.55,0,.5,0,{c:['#c94a5c','#ff8f7c'],r:.05,top:[1.25,1.2]});b.cyl(.2,.08,.55,.2,0,{n:9,rx:PI/2,c:INK});for(const s of [-1,1])b.bar([[.5,.25,s*.12],[-.3,.36,s*.24],[-1.05,.62,s*.26]],.03,{c:'#c99a62',n:4,smooth:false});for(let k=0;k<4;k++)b.ball(.17,(randomAt2(k,97)-.5)*.6,.74,(randomAt2(k,98)-.5)*.4,{detail:1,c:['#ffb24a','#ff9fc4','#c8a4ff','#ffd98a'][k]})})
  bed(b,-13.8,74.6,1.5,1.7,.3,71);bed(b,-25.8,75.8,1.6,1.0,.3,72)
 })
}

// ---------- the crew's star deck ----------
function deck(){
 const X=-10.4,Z=68.4
 addStillModel('Star deck','roof',b=>b.at(X,Y,Z,0,()=>{
  const n=16,R=3.0;for(let i=0;i<n;i++){const a=i*tau/n,c=tau*(i+1)/n,k=i%2?'#d9a26c':'#b97f52';b.tri([0,.3,0],[cos(a)*R,.3,sin(a)*R],[cos(c)*R,.3,sin(c)*R],{c:k});b.tri([cos(a)*R,.3,sin(a)*R],[cos(a)*R,0,sin(a)*R],[cos(c)*R,0,sin(c)*R],{c:'#6d4a3c'});b.tri([cos(a)*R,.3,sin(a)*R],[cos(c)*R,0,sin(c)*R],[cos(c)*R,.3,sin(c)*R],{c:'#6d4a3c'})}
  b.ring(R,.07,0,.3,0,{...flat,n:16,m:4,c:G});for(let k=0;k<5;k++){const a=k*tau/5+PI/2,c=a+tau/10,e=a-tau/10;b.tri([0,.312,0],[cos(e)*.75,.312,sin(e)*.75],[cos(a)*1.9,.312,sin(a)*1.9],{c:'#ffe3a0'});b.tri([0,.312,0],[cos(a)*1.9,.312,sin(a)*1.9],[cos(c)*.75,.312,sin(c)*.75],{c:'#ffc46a'})}
  // Four poles and two crossing strings of bulbs.
  const Q=[[-2.5,2.0],[2.5,2.0],[2.7,-1.9],[-2.7,-1.9]];for(const [x,z] of Q){b.lathe([[.14,.3],[.06,.42],[.045,3.1],[.1,3.16],[0,3.34]],x,0,z,{n:7,c:[PLUM,G]})}
  for(const [i,j] of [[0,2],[1,3],[0,1],[2,3]]){const p=Q[i],q=Q[j],at=t=>[p[0]+(q[0]-p[0])*t,3.12-1.9*t*(1-t),p[1]+(q[1]-p[1])*t];b.bar([0,.25,.5,.75,1].map(at),.014,{c:INK,n:4,seg:10});for(let k=1;k<9;k++){const [x,y,z]=at(k/9);b.ball(.075,x,y-.08,z,{detail:0,c:[WARM,'#ff9fc4',ICE][k%3],glow:true})}}
  b.lathe([[.3,.3],[.1,.36],[.07,.78],[.42,.84],[.42,.89],[0,.9]],.2,0,.9,{n:10,c:[PLUM,'#d9a26c']});b.lathe([[.08,0],[.11,.16],[.1,.24]],.05,.9,.85,{n:8,c:[CORAL,CREAM]});b.lathe([[.08,0],[.11,.16],[.1,.24]],.35,.9,1.02,{n:8,c:[MINT,CREAM]})
  for(let i=0;i<3;i++)b.box(1.1,.1,.32,0,.24-.09*i,-R-.12-.3*i,{c:'#b97f52',bevel:.02})
 }))
 P('scope_out',X+1.7,Z-1.5,SOUTH+.5,1,Y+.3);P('lounger_out',X-1.35,Z-.55,SOUTH+.25,1,Y+.3);P('lounger_out',X-.1,Z-.7,SOUTH-.1,1,Y+.3);P('parasol_out',X-1.9,Z+.95,0,.85,Y+.3)
 crowd('roof',Y+.3,[{x:X+1.15,z:Z-1.9,ang:SOUTH+.2,pose:'wave',species:'plume'},{x:X+1.1,z:Z+1.1,ang:WEST-.4,pose:'carry',species:'frill'}],41)
 crowd('roof',Y,[{x:-18.9,z:69.0,ang:SOUTH+.4,pose:'look',species:'pod'},{x:-32.6,z:68.5,ang:NORTH+.4,pose:'carry',species:'shell'}],42)
}

// ---------- what a working roof has: turning vents, sun flowers, lamps, a painted hello ----------
function works(){
 const V0=[[-26.2,65.0],[-16.4,64.8],[-5.6,65.4],[3.2,65.2],[15.4,70.4],[16.0,72.8],[-12.6,78.0],[2.6,79.6],[-7.6,79.0],[25.8,70.6],[31.5,71.4],[37.4,71.0],[15.6,63.4],[-29.2,77.4]]
 addStillModel('Vent stems','roof',b=>{for(const [x,z] of V0){b.cyl(.34,.5,x,Y+.25,z,{n:10,c:['#4a3a78','#8f7ab8']});b.ring(.37,.05,x,Y+.5,z,{...flat,n:12,m:4,c:G})}
  // The edge of the roof: a low coping with a lamp every few metres, open where the Sky Gate's wheel stands.
  for(const [x0,x1] of [[-15.4,-6.2],[6.2,13.6]]){const L=x1-x0;b.box(L,.55,.34,(x0+x1)/2,Y+.27,81.7,{c:['#5b3f7c','#8a68b4'],bevel:.05});b.box(L+.1,.1,.46,(x0+x1)/2,Y+.58,81.7,{c:G,bevel:.03});for(let x=x0+.8;x<x1;x+=2.8)b.ball(.15,x,Y+.78,81.7,{detail:1,c:WARM,glow:true})}
  // Gravel strips, boards between the skylights and a chalk line that says how far the train reaches.
  for(let x=-39;x<39;x+=1.5)if(!(x>16.4&&x<38.6))b.box(.8,.02,.1,x,Y+.012,63.75,{c:'#ffd98a'})
  for(const [x,z,n,dx,dz] of [[16.2,64.4,12,0,.72],[25.9,61.4,17,0,.72],[17.2,72.0,31,.72,0]])for(let i=0;i<n;i++)b.box(dx?.6:1.15,.05,dx?1.15:.6,x+dx*i,Y+.03,z+dz*i,{c:i%2?'#b98a62':'#9c6f4c',ry:(randomAt2(i,x)-.5)*.07,bevel:.01})
  // Beds and stepping stones tie the places together.
  for(const [x,z,rx,rz,h,s] of [[-4.6,65.6,1.7,.9,.2,11],[3.4,68.2,1.5,2.0,.3,12],[-14.6,65.4,1.3,.8,.2,13],[4.2,78.6,2.0,1.4,.34,14],[-10.6,75.6,2.1,1.6,.34,15],[20.6,70.9,2.6,.9,.26,16],[30.0,73.2,3.6,.8,.26,17],[37.6,69.6,1.3,2.2,.3,18],[-6.4,80.0,2.4,.9,.26,19],[12.0,79.4,2.4,1.3,.34,20],[-21.4,77.0,3.4,1.1,.34,21]])bed(b,x,z,rx,rz,h,s)
  for(let i=0;i<30;i++){const t=i/29,x=-24.4+t*29.6,z=65.9+.5*sin(t*9)+(i%2?.22:-.22);if(Math.hypot(x+10.4,z-68.4)<3.5)continue;b.cyl(.3+.12*randomAt2(i,33),.05,x,Y+.025,z,{n:7,c:i%3?'#cbb8dc':'#e6d6ea',ry:i})}
 })
 addInstancedModel('Turning vents','roof',V0.length,b=>{for(let k=0;k<9;k++){const a=k*tau/9;two(b,[cos(a)*.16,0,sin(a)*.16],[cos(a+.5)*.42,.2,sin(a+.5)*.42],[cos(a+.95)*.14,.5,sin(a+.95)*.14],{c:k%3?'#d9c4f0':'#ffb24a'})}b.lathe([[.17,.48],[.12,.56],[0,.62]],0,0,0,{n:9,c:G});b.cyl(.15,.5,0,.25,0,{n:8,c:'#5b3f7c'})},(i,t)=>[V0[i][0],Y+.52,V0[i][1],t*(1.2+randomAt2(i,34))*(i%2?1:-1),0,1.1])
 // Sun flowers feed the lamps. They all look the same way and turn together, a little at a time.
 const F=[[19.4,70.6],[22.0,71.2],[28.2,73.0],[31.0,73.4],[33.2,72.8],[37.4,68.4],[37.8,71.0],[3.0,67.4],[4.0,69.2],[11.4,79.6],[13.2,79.0]]
 addInstancedModel('Sun flowers','roof',F.length,b=>{b.bar([[0,0,0],[.06,.8,.05],[0,1.7,0]],.055,{c:'#3f8f62',n:5,seg:6});two(b,[0,.6,0],[.6,.85,.1],[.35,1.05,-.1],{c:'#7cc774'});two(b,[0,.9,0],[-.55,1.2,.1],[-.3,1.35,-.1],{c:'#a8dc7c'})
  b.at(0,1.8,-.05,0,()=>{for(let k=0;k<12;k++){const a=k*tau/12,q=(r,w,z)=>[cos(a+w)*r,sin(a+w)*r*.82+z*.35,-z-.1];two(b,q(.28,-.2,0),q(.28,.2,0),q(.82,0,.14),{c:k%2?'#ffd24a':'#ff9a3c'})}b.cyl(.36,.08,0,0,-.1,{n:12,rx:PI/2-.5,c:'#2b3f8c'});for(let k=0;k<6;k++){const a=k*tau/6;b.ball(.06,cos(a)*.2,.02+sin(a)*.17,-.17-.1*sin(a),{detail:0,c:ICE,glow:true})}})},
  (i,t)=>[F[i][0],Y+.15,F[i][1],SOUTH+.9*sin(t*.045)+.06*sin(t*.8+i),.03*sin(t*1.1+i),.95+.35*randomAt2(i,35)])
 for(const [n,x,z,a,s] of [['otree_c',-13.9,74.7,1,.5],['otree_e',4.4,78.8,2,.5],['otree_a',-10.9,75.7,0,.42],['otree_b',12.2,79.4,1,.42],['otree_c',37.6,69.3,2,.42],['otree_d',-22.0,77.2,0,.45],['otree_a',-36.4,75.8,1,.42],
  ['shrub_a',3.6,68.9,0,1],['shrub_c',-4.8,65.6,1,.8],['shrub_b',20.2,70.9,2,.8],['shrub_a',29.4,73.2,0,.9],['shrub_c',-6.8,79.9,1,1],['shrub_b',-14.4,65.4,0,.7],['shrub_c',-27.4,67.2,1,1],['shrub_b',-26.0,75.8,2,.9],['boulder_c',-9.4,76.4,1,.7],['boulder_c',11.0,80.0,2,.7]])P(n,x,z,a,s)
 for(let i=0;i<70;i++){const x=-39+randomAt2(i,36)*53,z=64.6+randomAt2(i,37)*12;if(Math.hypot(x+1.6,z-72.6)<7.6||Math.hypot(x+10.4,z-68.4)<3.4||x>5.4&&x<15.6||x>-26&&x<-15.8&&z>66||x<-28&&z>65.4&&z<73.8)continue;P('tuft',x,z,i,.7+randomAt2(i,38)*.6)}
 for(const [x,z] of [[-28.6,65.2],[-20.6,65.2],[-6.8,67.2],[5.0,65.0],[16.2,74.4],[24.9,72.2]])P('bollard_out',x,z)
 hello()
}
// Roof sheets laid in rows, some of them replaced over the years, with raised seams between the rows. Every skylight gets a
// planted collar, which also closes the corners between its round well and the square cut in the roof.
function sheets(){
 const cut=SKY.map(([x,z,a,d])=>[x-a-.35,z-d-.35,x+a+.35,z+d+.35]),CB=['#5d4382','#6a4b90','#72539a','#594a8a','#7a5796','#64478a']
 addStillModel('Roof sheets','roof',b=>{
  const quad=(x0,x1,z0,z1,c)=>{b.tri([x0,Y+.006,z0],[x1,Y+.006,z0],[x1,Y+.006,z1],{c});b.tri([x0,Y+.006,z0],[x1,Y+.006,z1],[x0,Y+.006,z1],{c})}
  for(let j=0;j<10;j++){const z0=56.1+j*2.58,z1=z0+2.58;let runs=[[-43.9,39.9]];for(const [a,c,d,e] of cut)if(e>z0&&c<z1)runs=runs.flatMap(([p,q])=>d<=p||a>=q?[[p,q]]:[[p,a],[d,q]].filter(([u,v])=>v-u>.1))
   for(let i=-1;i<21;i++){const x0=-43.9+(i+(j%2)*.5)*4,k=randomAt2(i+30,j+20),c=k>.965?'#b56f5c':k>.93?'#4f8f90':CB[Math.floor(k*37)%6];for(const [p,q] of runs){const u=Math.max(p,x0),v=Math.min(q,x0+4);if(v-u>.12)quad(u+.03,v-.03,z0+.03,z1-.03,c)}}
   for(const [p,q] of runs)b.box(q-p,.06,.09,(p+q)/2,Y+.03,z0,{c:'#8a68b0'})}
  for(const [x,z,a,d] of SKY){const hw=a+.75,hd=d+.75,k0=Math.atan2(hd,hw),A=[...Array.from({length:28},(_,k)=>k*tau/28),k0,PI-k0,PI+k0,tau-k0].sort((p,q)=>p-q),R=t=>{const c=cos(t),s=sin(t),m=Math.min(hw/Math.max(1e-6,Math.abs(c)),hd/Math.max(1e-6,Math.abs(s)));return[c*m,s*m]}
   A.forEach((t,i)=>{const u=A[(i+1)%A.length],P=t=>{const [e,f]=R(t),c=cos(t),s=sin(t),h=.16+.2*randomAt2(Math.round(t*50),x);return[[x+a*1.015*c,10.56,z+d*1.015*s],[x+(a*c*1.015+e)/2,Y+h,z+(d*s*1.015+f)/2],[x+e,Y+.01,z+f]]},p=P(t),q=P(u),m=randomAt2(i,x+9)
    for(let k=0;k<2;k++){const c=k?mix('#2f7a5c','#58b070',m):mix('#58b070','#b4e07c',m);b.tri(p[k],p[k+1],q[k+1],{c});b.tri(p[k],q[k+1],q[k],{c})}
    if(i%4===1)blossom(b,p[1][0],p[1][1],p[1][2],.2,['#ffb3c8',CREAM,CORAL][i%3])})
   b.bar(Array.from({length:26},(_,k)=>[x+a*cos(k*tau/26),10.6,z+d*sin(k*tau/26)]),.09,{c:['#c98a3c',G],closed:true,n:6,smooth:false})}
 })
}
// On top of the station canopy: a hanging garden with a gilded edge, bulbs along the eaves and a star that turns with the wind.
function canopy(){
 const C=17.98,W=16.5
 addStillModel('Canopy garden','roof',b=>{
  b.box(2*W+.3,.46,.16,0,17.78,63.98,{c:['#c98a3c',G],bevel:.04});b.box(2*W+.3,.09,.3,0,18.04,63.94,{c:CREAM,bevel:.02})
  for(let i=0;i<30;i++){const x=-W+.55+i*(2*W-1.1)/29,c=[CORAL,CREAM,MINT,'#ffd24a'][i%4];two(b,[x-.5,17.58,64.02],[x+.5,17.58,64.02],[x,16.98,64.02],{c});b.ball(.1,x,16.9,64.02,{detail:0,c:WARM,glow:true})}
  for(const [x,z,rx,rz,h,s] of [[-11.5,60.6,3.4,2.2,.4,81],[-4.2,58.2,3.6,1.7,.34,82],[3.6,61.4,4.2,1.9,.42,83],[11.2,58.8,3.4,2.4,.4,84],[-7.6,62.6,2.2,.9,.26,85]])bed(b,x,z,rx,rz,h,s,undefined,13,C)
  // The two old rocks that hold the canopy: gold seams, moss on every ledge, and a lamp on top.
  for(const s of [-1,1])b.at(s*17,0,60,0,()=>{
   for(let j=0;j<3;j++)b.ball(1,0,17.62+j*.6,0,{detail:0,c:j%2?'#ff9a5c':['#c98a3c',G],s:[4.9-j*.6,.07,3.9-j*.48]})
   for(let i=0;i<14;i++){const a=i*tau/14+.2*randomAt2(i,s+90),j=i%3,k=.9-.05*j;b.ball(.62+.4*randomAt2(i,91),cos(a)*(4.6-j*.65)*k*.86,17.75+j*.62,sin(a)*(3.7-j*.5)*k*.86,{detail:1,c:i%2?['#3f8f62','#b4e07c']:['#2f7a5c','#86d077'],s:[1.25,.34,1],ry:a})}
   for(let i=0;i<6;i++){const a=i*tau/6+.4,x=cos(a)*3.9,z=sin(a)*3.1,L=.7+.9*randomAt2(i,s+92);b.bar([[x*.9,17.7,z*.9],[x*1.03,17.5,z*1.03],[x*1.05,17.3-L,z*1.05]],.03,{c:'#3f8f62',n:4,seg:6});b.ball(.12,x*1.05,17.2-L,z*1.05,{gem:true,c:i%2?'#ffb3c8':WARM,glow:true})}
   b.lathe([[.3,0],[.1,.12],[.07,.9],[.16,1.0]],0,20.2,0,{n:8,c:[PLUM,G]});b.ball(.24,0,21.36,0,{detail:1,c:WARM,glow:true});b.ring(.3,.03,0,21.36,0,{...flat,n:12,m:4,c:G})
  })
  for(const s of [-1,1])bed(b,s*17,60,2.3,1.7,.5,86+s,undefined,11,19.86)
  // Vines that have found their way over the edge.
  for(let i=0;i<9;i++){const x=-14.8+i*3.7+randomAt2(i,87),L=.9+1.5*randomAt2(i,88);b.bar([[x,18.12,63.4],[x+.06,18.14,64.1],[x,17.6,64.2],[x+.1,17.4-L,64.18]],.035,{c:'#3f8f62',n:4,seg:8});for(let k=0;k<5;k++){const y=17.5-L*k/4.4,a=k*2.2+i;two(b,[x+.05,y,64.2],[x+.05+cos(a)*.34,y-.08,64.26+.1*sin(a)],[x+.1+cos(a+.8)*.22,y-.3,64.3],{c:k%2?'#7cc774':'#a8dc7c'})}if(i%2)b.ball(.13,x+.1,17.3-L,64.18,{gem:true,c:'#ffb3c8',glow:true})}
  b.lathe([[.3,0],[.12,.14],[.06,.3],[.05,1.7]],0,C,60.2,{n:8,c:[PLUM,G]})
 })
 addMovingModel('Wind star','roof',[0,C+1.95,60.2],b=>{for(let k=0;k<8;k++){const a=k*tau/8,r=k%2?.34:.72;for(const z of [-.05,.05])b.tri([0,0,z*2],[cos(a-.39)*.2,sin(a-.39)*.2,0],[cos(a)*r,sin(a)*r,0],{c:'#ffd24a'}),b.tri([0,0,z*2],[cos(a)*r,sin(a)*r,0],[cos(a-.39)*.2,sin(a-.39)*.2,0],{c:'#ffd24a'}),b.tri([0,0,z*2],[cos(a)*r,sin(a)*r,0],[cos(a+.39)*.2,sin(a+.39)*.2,0],{c:'#ff9a5c'}),b.tri([0,0,z*2],[cos(a+.39)*.2,sin(a+.39)*.2,0],[cos(a)*r,sin(a)*r,0],{c:'#ff9a5c'})}b.ball(.13,0,0,0,{detail:1,c:ICE,glow:true})},(o,t)=>{o.rotation.y=t*.8+.6*sin(t*.5)})
 for(const [n,x,z,a,s] of [['otree_e',-16.2,60.4,1,.36],['otree_d',17.8,59.8,2,.36]])place(n,'roof',x,20.1,z,a,s)
 for(const [n,x,z,a,s] of [['otree_c',-11.9,60.8,0,.45],['otree_a',-3.4,58.4,1,.4],['otree_e',4.4,61.3,2,.45],['otree_b',11.0,58.8,0,.42]])place(n,'roof',x,C+.3,z,a,s)
 for(const [n,x,z,a,s] of [['shrub_a',-9.6,60.0,0,.9],['shrub_c',-5.8,58.0,1,1],['shrub_b',1.4,61.8,0,.8],['shrub_c',13.2,59.6,2,1],['shrub_a',-7.4,62.6,1,.7]])place(n,'roof',x,C+.25,z,a,s)
}
// The crew painted it one evening for the people upstairs. The sun has been at it since.
function hello(){
 const w=13.6,h=1.5,c=document.createElement('canvas');c.width=1024;c.height=113
 const g=c.getContext('2d');g.font='900 104px "Arial Rounded MT Bold","Trebuchet MS","DejaVu Sans",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
 const text='HELLO UP THERE',W=g.measureText(text).width;g.save();g.translate(512,60);g.scale(Math.min(1,980/W),1);g.fillStyle='#ffe9c4';g.fillText(text,0,0);g.restore()
 g.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){g.globalAlpha=.25+.5*randomAt2(i,40);g.fillRect(randomAt2(i,41)*1024,randomAt2(i,42)*113,2+randomAt2(i,43)*9,1+randomAt2(i,44)*3)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,transparent:true,roughness:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))
 m.name='Painted hello';m.rotation.x=-PI/2;m.position.copy(V(-1.4,Y+.03,64.75));m.userData.plan=m.userData.settled=true;ctx.group('roof').add(m)
}

export function buildRoofs(){sheets();sleeper();chimneys();washing();greenhouse();deck();works();canopy()}
