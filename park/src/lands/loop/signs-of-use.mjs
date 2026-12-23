// Signs of use on the Loop: floors worn where people turn and queue, things left behind, a mender's bench, a lost-property
// rail, drawings pinned up by children, a height post with its marks, and a coat on a theatre seat.
import {mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {gatherStillModel,gatherMovingModel,BR,BR2,setLandMetal} from '../../motion/merged-models.mjs'
import {TABLE} from './small-rooms.mjs'
import {TOP} from '../../core/place-model.mjs'
const CREAM='#fff0cc',WARM='#ffdc98',WOOD='#a5693a',WOOD2='#5a3420'
const rnd=i=>{const s=sin(i*127.1+3.7)*43758.5;return s-Math.floor(s)}
// A worn strip: thin, uneven at both edges, and see-through so the pattern below stays.
function worn(b,pts,w,c,k=1,up=.007){
 if(k>=11&&k<24)up=.016 // over the dining room's own inlays
 const L=[],R=[];pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],q=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(q[0]-a[0],q[1]-a[1])||1,nx=-(q[1]-a[1])/l,nz=(q[0]-a[0])/l,e=(i===0||i===pts.length-1)?.03:1
  const u=w/2*e*(.8+.4*rnd(i*3+k)),v=w/2*e*(.8+.4*rnd(i*5+k+9));L.push([p[0]+nx*u,TOP+up,p[1]+nz*u]);R.push([p[0]-nx*v,TOP+up,p[1]-nz*v])})
 for(let i=1;i<pts.length;i++){b.tri(L[i-1],L[i],R[i],{c,glass:true});b.tri(L[i-1],R[i],R[i-1],{c,glass:true})}
}
const arc=(x,z,r,a0,a1,n=24)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [x+r*cos(a),z+r*sin(a)]})
const line=(a,c,n=12)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return [a[0]+(c[0]-a[0])*t+.12*sin(t*9),a[1]+(c[1]-a[1])*t+.1*sin(t*7+1)]})
const cup=(b,x,y,z,c)=>{b.lathe([[.035,0],[.045,.02],[.05,.1],[.042,.1]],x,y,z,{n:8,c});b.ring(.028,.008,x+.055,y+.055,z,{c,n:8,m:4})}
const scarf=(b,x,y,z,c,l=.7)=>{b.bar([[x-.14,y,z],[x,y+.05,z-.05],[x+.14,y,z]],.045,{c,n:6});for(const s of [-1,1])b.slab([[-.06,0],[.06,0],[.07,-l*(s>0?1:.7)],[-.07,-l*(s>0?1:.7)]],.03,x+s*.1,y,z-.02,{c:[mix(c,'#1a1030',.35),c]})}
export function buildSignsOfUse(){setLandMetal('clock');
 gatherStillModel('Loop · signs of use','props1',b=>{
  const [X,Z]=TABLE
  // floors
  worn(b,arc(X,Z,1.95,0,tau,40),.55,'#c79a6a',1);worn(b,line([-28.4,21.6],[-28.9,31]),.9,'#c79a6a',2)
  worn(b,line([-34,17.6],[-14.5,16.6],20),1.1,'#e0a27c',3);worn(b,line([-12.8,9.2],[-9,9.3],6),.8,'#e0a27c',4)
  for(const s of [-1,1])worn(b,line([-5.4+s*.24,86.6],[-5.4+s*.24,61],20),.07,'#1c1230',5+s)
  // Dining: the long lane between the tables, the gaps where chairs are pulled out, and the way to the counters
  worn(b,line([-15.6,3.9],[20,3.8],30),.9,'#5a2618',11);for(let i=0;i<9;i++)worn(b,line([-10+3.7*i,.9],[-9.95+3.7*i,6.9],8),.42,'#5a2618',12+i)
  worn(b,line([-16.8,2.2],[-16.7,10.2],10),.8,'#5a2618',22);worn(b,line([-13.4,9.2],[-16.6,8.4],5),.9,'#5a2618',23);worn(b,line([-18.8,12.75],[-16,12.75],5),.4,'#5a2430',24)
  worn(b,line([31.4,33.4],[31.4,37.2],6),.9,'#9a72b8',7);worn(b,arc(22.6,18.7,3.35,PI*.7,PI*1.3,12),.5,'#9a72b8',8);worn(b,line([31,19.7],[35.8,19.7],8),.55,'#9a72b8',9)
  // Market: today's pot on an easel, and a cup and a scarf on the bench by the portholes
  b.at(-13.15,TOP,12.75,PI,()=>{for(const s of [-1,1])b.bar([[s*.36,0,-.14],[s*.26,1.45,.06]],.03,{c:WOOD,n:5});b.bar([[0,0,.42],[0,1.35,.08]],.025,{c:WOOD2,n:5});b.box(.74,.92,.04,0,.92,-.03,{c:['#1c3530','#2b4f48'],rx:-.13});b.box(.82,.05,.08,0,.45,-.1,{c:WOOD})
   b.lathe([[.1,0],[.17,.05],[.18,.14],[.15,.17]],0,.72,-.09,{n:9,c:['#d2573a','#ffa35c'],s:[1,1,.3]});for(let i=0;i<3;i++)b.bar([[-.1+i*.1,.95,-.09],[-.13+i*.1,1.03,-.1],[-.08+i*.1,1.12,-.11]],.009,{c:CREAM,n:4});for(let i=0;i<2;i++)b.box(.4-.12*i,.025,.01,0,.62-.07*i,-.11,{c:CREAM});b.ball(.025,.3,.5,-.13,{c:CREAM,detail:0})})
  cup(b,-28.3,TOP+.5,24.25,'#56d6b4');scarf(b,-27.0,TOP+.96,24.52,'#f7a35c',.5)
  // Clockwork Row: the mender's bench. A toy with its back open, tags on the mended ones, spectacles, tea.
  b.at(-17.6,TOP,37.9,PI*.85,()=>{b.box(1.35,.07,.62,0,.82,0,{c:[WOOD2,WOOD],bevel:.02});for(const x of [-.58,.58])for(const z of [-.24,.24])b.lathe([[.05,0],[.035,.1],[.03,.7],[.05,.8]],x,0,z,{n:6,c:BR2});b.box(1.2,.2,.5,0,.68,0,{c:['#173f39','#2b6c5e']});for(const x of [-.36,0,.36]){b.box(.33,.14,.02,x,.68,-.255,{c:WOOD});b.ball(.02,x,.68,-.275,{c:BR,detail:0})}
   b.box(1.3,.34,.05,0,1.02,.28,{c:['#173f39','#2b6c5e']});for(let i=0;i<7;i++){b.bar([[-.52+i*.17,1.12,.24],[-.52+i*.17,.95-.02*(i%3),.23]],.012,{c:i%2?BR:'#c9d2dd',n:4});b.ball(.02,-.52+i*.17,1.13,.24,{c:['#d2573a','#7d6cf2','#f3b14a'][i%3],detail:0})}
   b.chamfer(.2,.22,.15,-.08,.97,-.05,{c:['#7d2a4a','#e0668a'],r:.03});b.box(.13,.13,.02,-.08,.98,-.135,{c:'#1a1030'});for(let i=0;i<3;i++)b.cyl(.03,.02,-.11+i*.035,.96+.03*(i%2),-.15,{c:BR,n:8,rx:PI/2});b.box(.13,.13,.012,.1,.865,-.17,{c:'#e0668a',ry:.4})
   for(let i=0;i<3;i++){const x=.28+i*.14;b.lathe([[.05,0],[.06,.05],[.035,.12],[.05,.17],[.01,.22]],x,.86,.06,{n:7,c:['#38b6c9','#f3b14a','#7fe08a'][i]});b.bar([[x,1.0,.0],[x+.03,.93,-.07]],.004,{c:CREAM,n:3});b.box(.05,.07,.006,x+.03,.9,-.08,{c:CREAM,rz:.2})}
   for(const s of [-1,1])b.ring(.034,.006,-.4+s*.04,.865,-.14,{c:BR,n:10,m:3,rx:PI/2});cup(b,-.54,.855,.02,'#f3b14a');b.bar([[-.6,.86,.2],[-.62,1.35,.18],[-.38,1.5,-.02]],.016,{c:BR,n:5});b.lathe([[.13,0],[.08,.09],[.03,.12]],-.36,1.38,-.04,{n:9,c:['#2b6c5e','#6fb39a']});b.ball(.055,-.36,1.39,-.04,{c:WARM,glow:true})
   b.lathe([[.19,0],[.17,.05],[.05,.09],[.045,.5],[.19,.55],[.2,.61]],.1,0,.75,{n:10,c:[BR2,'#2b6c5e']})})
  // Sky Gate: lost property on a rail by the wall, and the flag and lamp of whoever meets the train
  b.at(-9.1,TOP,80.42,PI,()=>{b.box(2.2,1.75,.05,0,1.42,.05,{c:['#241038','#4a2a62'],bevel:.02});for(const [w,h,x,y] of [[2.28,.07,0,2.3],[2.28,.07,0,.54],[.07,1.8,-1.1,1.42],[.07,1.8,1.1,1.42]])b.box(w,h,.09,x,y,.03,{c:[BR2,BR]});b.box(1.9,.16,.06,0,1.62,0,{c:[BR2,BR]});b.box(1.5,.3,.05,0,1.98,0,{c:'#4a1838'});for(let i=0;i<5;i++)b.slab([[0,-.07],[.05,0],[0,.07],[-.05,0]],.02,-.5+i*.25,1.98,-.04,{c:i%2?BR:'#8ff5e0'})
   for(let i=0;i<6;i++){const x=-.78+i*.31;b.bar([[x,1.6,-.03],[x,1.56,-.13],[x,1.62,-.16]],.014,{c:BR,n:4});b.bar([[x,1.56,-.13],[x+.02,1.46,-.12]],.005,{c:CREAM,n:3});b.box(.07,.09,.006,x+.02,1.42,-.13,{c:CREAM,rz:.15*(i%2?1:-1)})}
   scarf(b,-.78,1.5,-.15,'#ff7fae');b.lathe([[.17,0],[.16,.02],[.1,.03],[.09,.16],[.03,.2]],-.47,1.26,-.15,{n:9,c:['#1f6a4d','#62d8a0']});b.chamfer(.24,.22,.1,-.16,1.24,-.15,{c:['#8a3d12','#ffb04a'],r:.03});b.bar([[-.25,1.35,-.15],[-.16,1.55,-.15],[-.07,1.35,-.15]],.012,{c:BR2,n:4})
   b.bar([[.15,1.5,-.15],[.13,1.2,-.16],[.16,1.0,-.18],[.24,.97,-.26]],t=>.055+.02*t,{c:'#5bc6f2',n:6});b.ball(.1,.46,1.35,-.15,{c:'#a46bff'});for(const s of [-1,1]){b.bar([[.46+s*.05,1.42,-.15],[.46+s*.12,1.55,-.15]],.014,{c:'#a46bff',n:4});b.ball(.03,.46+s*.12,1.56,-.15,{c:'#ffd15a',detail:0});b.ball(.02,.46+s*.035,1.37,-.245,{c:CREAM,detail:0})};b.bar([[.77,1.55,-.15],[.77,.78,-.12]],.016,{c:WOOD,n:5});b.slab([[0,0],[.34,-.06],[.3,-.2],[0,-.26]],.015,.78,1.5,-.15,{c:'#8dff9a'})})
  // Figure Nook: children's drawings of the figures, pinned above the round seat
  b.at(5.2,TOP,58.1,PI/2,()=>{for(let i=0;i<9;i++){const x=-1.1+(i%5)*.52+(i>4?.24:0),y=1.35+(i>4?.5:0)+.05*sin(i*3),c=['#62d8c0','#ff9a5c','#a48bff','#ffd15a','#ff7fa8'][i%5],t=.09*sin(i*5.3);b.box(.4,.42,.008,x,y,-.02,{c:i%3?CREAM:'#ffe2ea',rz:t});b.ball(.022,x,y+.18,-.035,{c:'#d2573a',detail:0})
   b.cyl(.075,.008,x-.02,y-.02,-.03,{c,n:9,rx:PI/2,s:[1,1.25,1]});for(const s of [-1,1]){b.bar([[x-.02+s*.03,y+.07,-.033],[x-.02+s*.07,y+.14,-.033]],.006,{c,n:3});b.ball(.012,x-.02+s*.028,y+.01,-.04,{c:'#1a1030',detail:0})}b.bar([[x-.1,y-.13,-.03],[x-.02,y-.165,-.03],[x+.07,y-.13,-.03]],.008,{c:mix(c,'#1a1030',.3),n:3})}})
  // Showground: height post with old marks, sweets on the floor, a ring that missed, a balloon that got away
  setLandMetal('midway');b.at(19.15,TOP,17.0,-PI/2,()=>{b.lathe([[.2,0],[.17,.06],[.05,.1]],0,0,0,{n:9,c:BR2});b.box(.2,1.5,.05,0,.82,0,{c:['#1c6a8e','#5ff0e0']});for(let i=0;i<13;i++)b.box(i%4?.07:.14,.012,.012,-.04,.2+i*.1,-.032,{c:CREAM});b.slab([[-.3,0],[.3,0],[.4,.17],[.12,.12],[-.12,.12],[-.4,.17]],.07,0,1.12,-.02,{c:'#ff9a3d'});b.ball(.12,0,1.68,0,{c:'#7fe08a'});for(const s of [-1,1]){b.ball(.033,s*.05,1.71,-.1,{c:CREAM,detail:0});b.bar([[s*.05,1.78,0],[s*.1,1.9,0]],.012,{c:'#7fe08a',n:4})}
   for(let i=0;i<9;i++)b.box(.05,.008,.01,.06,.35+.075*i+.03*rnd(i),-.03,{c:['#ff5fa0','#ffd23f','#c9ff4a'][i%3],rz:.1*(rnd(i+4)-.5)})})
  for(let i=0;i<9;i++)b.ball(.032,27.1+.5*rnd(i),TOP+.03,30.2+.7*rnd(i+20),{c:['#ff5fa0','#ffd23f','#5ff0e0','#ff9a3d'][i%4],detail:0})
  b.ring(.1,.014,32.1,TOP+.015,19.3,{c:'#3fd8a4',rx:PI/2,n:12,m:4});b.ball(.21,29.7,11.35,34.2,{c:'#ff5fa0',s:[1,1.15,1]});b.bar([[29.7,11.1,34.2],[29.74,10.6,34.23],[29.68,10.1,34.18],[29.73,9.7,34.2]],.006,{c:CREAM,n:3})
 })
 // Market: a basket of fruit rides a rope from the ring to the kitchen corner, waits, and comes back
 const [x0,x1,zb,yb]=[-10.5,-32.5,15.3,TOP+4.1]
 setLandMetal('market')
 gatherStillModel('Canopy Market · basket line','props1',b=>{b.bar([[x0,yb,zb],[(x0+x1)/2,yb-.16,zb],[x1,yb,zb]],.018,{c:WOOD2,n:5,seg:16});for(const x of [x0,x1]){b.cyl(.16,.07,x,yb,zb,{c:[BR2,BR],n:12,rx:PI/2});b.ring(.16,.025,x,yb,zb,{c:BR,n:14,m:4});b.bar([[x,yb,zb],[x,yb+1.3,zb]],.03,{c:BR2,n:5})}})
 gatherMovingModel('Canopy Market · basket','props1',[x0,yb,zb],b=>{b.ring(.06,.016,0,0,0,{c:BR,n:10,m:4});b.bar([[-.22,-.62,0],[0,-.05,0],[.22,-.62,0]],.012,{c:WOOD2,n:4,smooth:false});b.lathe([[.17,-.92],[.25,-.62],[.23,-.62],[.14,-.86]],0,0,0,{n:10,c:[WOOD2,'#d99a52']});for(let i=0;i<9;i++)b.ball(.075,.14*cos(i*2.4)*(i%3)/2,-.6+.05*(i%2),.14*sin(i*2.4)*(i%3)/2,{c:['#ff6f4a','#ffd15a','#56d6b4'][i%3],detail:1});b.bar([[.02,-.55,.05],[.08,-.4,.08]],.02,{c:'#86c95d',n:4})},(o,t)=>{const u=((t+9)%50)/50,k=u<.4?u/.4:u<.5?1:u<.9?(.9-u)/.4:0,e=k*k*(3-2*k);o.position.set(x0+(x1-x0)*e,yb-.17*sin(e*PI)-.02,-zb);o.rotation.z=.07*sin(t*2.1)*(k>0&&k<1?1:.2)})
 setLandMetal('midway')
 gatherStillModel('Grin · left behind','propsG',b=>{const y=1.52
  // a coat over a seat, a programme on the floor, a tub of corn under the last row
  {const C='#2f9aa6',D='#125260',L='#f2b65a',cx=-32.7,zb=67.05,yb=y+1.085
   // the shoulders hang over the chair's back, the body falls behind it in four folds, open at the front with an orange lining
   const at=(u,v)=>{const f=.035*sin(u*13+.6)*v,w=.3+.1*v+.03*sin(v*5);return v<.16?[cx+u*.33,yb+.035*(1-u*u)-.05*u*u,zb+.2-1.25*v+.02*u]:[cx+u*w,yb-.02-(v-.16)*.98-.05*u*u-(v>.95?.05*Math.abs(sin(u*6)):0),zb-.045-.07*sin((v-.16)*2.6)-f]}
   const nu=9,nv=6;for(let i=0;i<nu;i++)for(let k=0;k<nv;k++){const V=q=>[0,.08,.16,.38,.62,.84,1][q],U=q=>-1+2*q/nu,a=at(U(i),V(k)),c=at(U(i+1),V(k)),d=at(U(i+1),V(k+1)),e=at(U(i),V(k+1)),p=i%2?C:mix(C,D,.45);b.tri(a,c,d,{c:L});b.tri(a,d,e,{c:L});b.tri(a,d,c,{c:p});b.tri(a,e,d,{c:p})}
   // the hood has fallen back: a soft pouch with its lining showing, and two drawstrings
   b.lathe([[.02,-.3],[.12,-.24],[.19,-.08],[.17,.03],[.15,.0]],cx,yb-.0,zb-.12,{n:10,c:[D,C],rx:.35,s:[1,1,.62]});b.ball(.145,cx,yb+.0,zb-.11,{c:'#d98a35',s:[1,.16,.6]});for(const s of [-1,1]){b.bar([[cx+s*.1,yb-.03,zb-.2],[cx+s*.12,yb-.17,zb-.23],[cx+s*.1,yb-.3,zb-.21]],.009,{c:'#fff0cc',n:3});b.ball(.02,cx+s*.1,yb-.31,zb-.21,{c:'#fff0cc',detail:0})}
   // one sleeve hangs down beside the seat, the other lies over the back with its cuff up
   b.bar([[cx+.3,yb-.04,zb-.05],[cx+.42,yb-.2,zb-.09],[cx+.45,yb-.5,zb-.1],[cx+.43,yb-.72,zb-.08]],t=>.075+.012*t,{c:[D,C],n:7,seg:8});b.lathe([[.09,-.05],[.1,.03],[.08,.04]],cx+.43,yb-.72,zb-.08,{n:8,c:L});b.bar([[cx-.28,yb+.0,zb+.05],[cx-.38,yb-.04,zb+.2],[cx-.36,yb-.22,zb+.29]],t=>.07+.01*t,{c:[D,C],n:7,seg:6})
   b.slab([[-.09,0],[.09,0],[.09,.15],[-.09,.15]],.012,cx-.16,yb-.62,zb-.18,{c:D});b.slab([[0,-.06],[.02,-.01],[.06,0],[.02,.02],[0,.07],[-.02,.02],[-.06,0],[-.02,-.01]],.012,cx-.16,yb-.54,zb-.19,{c:'#ffd15a'})}
  for(const [x,w] of [[-30,1.5],[-36.6,1.1]]){const n=10;for(let i=0;i<n;i++){const z0=63.2+i*1.02,q=(k,m)=>w/2*(.8+.35*rnd(k+m)),A=[x-q(i,1),y+.006,z0],B=[x+q(i,5),y+.006,z0],C=[x+q(i+1,5),y+.006,z0+1.02],D=[x-q(i+1,1),y+.006,z0+1.02];b.tri(A,C,B,{c:'#7a3350',glass:true});b.tri(A,D,C,{c:'#7a3350',glass:true})}}
  b.box(.2,.012,.28,-29.0,y+.012,67.9,{c:CREAM,ry:.5});b.box(.12,.006,.12,-29.0,y+.02,67.9,{c:'#b3203f',ry:.5});b.lathe([[.08,0],[.11,.22],[.1,.22]],-31.2,y,69.1,{n:8,c:['#b3203f',CREAM]});for(let i=0;i<9;i++)b.ball(.03,-31.2+.07*cos(i*2.4),y+.22+.015*(i%3),69.1+.07*sin(i*2.4),{c:'#ffe7a0',detail:0});for(let i=0;i<6;i++)b.ball(.025,-31.1+.35*rnd(i),y+.02,69.3+.3*rnd(i+8),{c:'#ffe7a0',detail:0})
 })
}
