// The east Underway: cart lane with workshop windows, the tide end, lagoon portholes and lift backs.
import {fit} from '../../style/walls.mjs'
import {CREAM,INK,E_,NAVY,BLUE,STEEL,STEEL2,ORANGE,POP,WARM,RED,WOOD2,WOOD,W_,rnd,RED2} from '../street-kit.mjs'
import {PI,sin,cos,geometry,solid,tau,mix,define} from '../../core/prop-kit.mjs'
import {LANDS} from '../../style/lands.mjs'
import {board} from '../../style/signage.mjs'
import {crest} from '../../props/guest-amenities.mjs'
import * as T from 'three'
import {V,ctx} from '../../core/scene-context.mjs'
import {every} from '../../core/clock.mjs'
import {since} from '../../motion/turn-of-the-tide.mjs'
import {liquid} from '../../render/water.mjs'

// ---- East street, x 34..40, z 18..42: cart lane and footpath, and three windows into the workshops behind the wall.
define('lid_pair',b=>{for(const s of[-1,1])b.lathe([[.37,0],[.345,.14],[.22,.31],[.001,.37]],s*.52,0,0,{c:['#6b3f9a','#8f5fc4'],n:12})},{ground:false})
const TOP=[['tide','Tide Court'],['midway','The Midway'],['orchard','Orchard Trail']]
// ---- Where the tide runs out: last wave, wet sand, a net with its catch, and a boat the orchard's roots have claimed.
const vy=z=>3+Math.pow(Math.max(0,1-Math.abs(z-13.5)/4.4),.7)
// ---- Lagoon plant: portholes. Behind the walls is the lagoon itself, and it is not empty.
const HOLES=[...[-36.2,-33.2,-30.2,-18.6,-15.6,-12.6,-9.8].map(x=>[x,27.72,0,.56,1.32]),...[19.9,22.4,24.9].map(z=>[-37.82,z,E_,.86,1.75]),...[19.9,22.4,24.9].map(z=>[-8.18,z,W_,.86,1.75])]
// Bobblers: a round body with a rolled cap, three eyes in a row, two mitten paddles and one curl of a tail.
define('swimmer',b=>{
 b.lathe([[0,-.3],[.17,-.25],[.27,-.08],[.28,.07],[.2,.2],[.09,.27]],0,0,0,{c:['#a8a8a8','#ffffff'],n:10,s:[1,1,.42]})
 b.ring(.19,.055,0,.17,0,{c:'#cfcfcf',rx:PI/2,n:10,m:4});b.bar([[0,.24,0],[-.06,.38,0],[.05,.46,0],[.13,.4,0]],.035,{c:'#e6e6e6',n:5});b.ball(.055,.14,.38,0,{c:'#fff3b0',gem:1})
 for(let i=0;i<3;i++){const u=-.02+i*.12;b.ball(.058,u,.03+.02*(i%2),-.115+.01*i,{c:'#fffaf0',detail:0});b.ball(.03,u+.015,.03+.02*(i%2),-.16+.01*i,{c:INK,detail:0})}
 b.slab([[-.05,-.07],[.09,-.11],[.2,-.07],[.09,-.13]],.02,.04,0,-.13,{c:INK})
 for(const u of[-.27,.26])b.slab([[0,.07],[u*.75,.02],[u*.95,-.1],[u*.6,-.17],[0,-.06]],.05,u,-.02,-.03,{c:'#d6d6d6',bevel:.015})
 for(let i=0;i<3;i++)b.box(.4-.07*i,.022,.03,0,-.15-.045*i,-.085+.022*i,{c:'#9a9a9a'})
},{ground:false})

export function buildEastStreet({level='B',y=0,names=TOP}){
 fit('east|street',b=>{
   b.box(2.5,.012,23.6,35.95,.012,30,{c:'#3d4666'});b.box(1.95,.014,23.6,38.3,.014,30,{c:'#a99a96'});for(let i=0;i<12;i++)b.box(.09,.006,1.0,35.95,.022,19.2+i*2,{c:CREAM});for(const x of[34.74,37.16])b.box(.09,.006,23.6,x,.022,30,{c:'#ffc93f'});for(let i=0;i<30;i++)b.box(.16,.07,.76,37.28,.04,18.6+i*.79,{c:i%2?'#ffc93f':INK})
   for(let i=0;i<6;i++){const z=20.4+i*4;for(const s of[-1,1]){b.cyl(.085,.006,38.3+s*.14,.024,z+s*.16,{c:'#7a6a72',n:7,s:[.8,1,1.6]});for(let k=-1;k<2;k++)b.cyl(.03,.006,38.3+s*.14+k*.05,.024,z+s*.16+.17,{c:'#7a6a72',n:5})}}
   for(const [z,s] of[[23,1],[31,1],[37,1]])for(const q of[0])b.slab([[0,.5],[.24,.05],[.08,.05],[.08,-.5],[-.08,-.5],[-.08,.05],[-.24,.05]],.006,35.35+q,.024,z,{c:CREAM,rx:-PI/2})
   // lines of pennants under the pipes
   for(let i=0;i<7;i++){const z=19.8+i*3.4,ks=Object.values(LANDS);b.bar([[34.1,3.42,z],[37,3.12,z+.15],[39.9,3.42,z]],.012,{c:INK,n:3,seg:6});for(let k=1;k<12;k++){const t=k/12,x=34.1+5.8*t,h=3.42-.3*4*t*(1-t);for(const s of[1,-1])b.tri([x-s*.17,h,z+.15*4*t*(1-t)],[x+s*.17,h,z+.15*4*t*(1-t)],[x,h-.34,z+.15*4*t*(1-t)],{c:ks[(i*5+k)%12].wall[2]})}}
   const bay=(z,w,name,back,fn)=>b.at(34.24,0,z,E_,()=>{b.box(w,2.75,.04,0,1.5,0,{c:back});for(const s of[-1,1])b.box(.2,3.0,.62,s*(w/2+.1),1.5,-.28,{c:[INK,NAVY],bevel:.04});b.box(w+.5,.34,.74,0,3.02,-.32,{c:[NAVY,BLUE],bevel:.05});b.box(w+.5,.06,.78,0,2.83,-.33,{c:'#ffc93f'});b.box(w-.2,.035,.1,0,2.79,-.2,{c:'#fff0c8',glow:true});fn(w)})
   const sill=(w,c)=>{b.box(w,.62,.56,0,.31,-.28,{c});b.box(w+.06,.07,.68,0,.65,-.32,{c:'#ffc93f'})}
   // float garage: the shutter is half up because something inside sleeps with its nose out
   bay(24,4.8,'float',['#170f24','#3a2350'],w=>{for(let i=0;i<5;i++)b.box(w,.17,.1,0,2.66-i*.18,-.5,{c:i%2?STEEL:STEEL2});b.box(w,.1,.14,0,1.8,-.52,{c:'#ffc93f'})
     b.ball(1.15,0,.62,-.02,{c:['#5a2f8a','#a878dc'],detail:2,s:[1.35,.82,.5]});b.ball(.62,0,.38,-.52,{c:['#7a4ab0','#c49af0'],detail:2,s:[1.35,.62,.55]});for(const s of[-1,1]){b.ball(.075,s*.22,.52,-.84,{c:INK,detail:1});b.ball(.31,s*.52,1.06,-.46,{c:'#ffe27a',detail:1});b.box(.07,.36,.03,s*.52,1.06,-.76,{c:INK});b.slab([[0,0],[.42,.5],[.16,.62],[-.1,.2]],.12,s*1.1,1.16,-.2,{c:ORANGE,...(s<0?{ry:PI}:{})})}
     for(let k=0;k<5;k++)b.slab([[-.13,0],[.13,0],[0,.42-.05*Math.abs(k-2)]],.08,(k-2)*.3,1.42-.05*Math.abs(k-2),-.3,{c:[POP,ORANGE,'#ff7583',ORANGE,POP][k]});for(let k=0;k<9;k++)b.ball(.055,-.8+k*.2,.17+.05*Math.abs(k-4)*.5,-.78+.02*Math.abs(k-4),{c:WARM,glow:true,gem:1})
     b.box(1.0,.1,.4,-1.85,.06,-.3,{c:INK});b.cyl(.3,.16,-1.85,.36,-.3,{c:INK,rx:PI/2,n:14});b.cyl(.17,.18,-1.85,.36,-.3,{c:POP,rx:PI/2,n:8});for(const [u,c] of[[1.75,RED],[2.1,'#4cb6b0']])b.lathe([[.16,0],[.17,.42],[.05,.5]],u,.02,-.34,{c,n:9})})
   // scenery paint shop
   bay(30,4.0,'paint',['#2a3f66','#ff9a7a'],w=>{sill(w,[WOOD2,WOOD]);b.cyl(.42,.04,-1.1,1.95,-.05,{c:'#ffe3a0',rx:PI/2,n:18});b.slab([[-2,0],[-1.6,.5],[-1.1,.25],[-.5,.8],[.1,.35],[.7,.6],[1.2,.2],[2,.5],[2,-.6],[-2,-.6]],.05,0,1.3,-.06,{c:['#4a3f86','#8b5aa8']});b.slab([[-2,.1],[-1,.35],[.2,.05],[1.3,.3],[2,.1],[2,-.5],[-2,-.5]],.05,0,1.1,-.1,{c:['#1f6a6f','#4cb6b0']})
     for(let i=0;i<9;i++){const u=-1.75+i*.43,c=['#ff7583',POP,'#4cb6b0','#8b6fd6',ORANGE,'#86c95d'][i%6],h=.18+.07*(i%3);b.cyl(.14,h,u,.69+h/2,-.38,{c:STEEL,n:10});b.cyl(.145,.04,u,.69+h,-.38,{c,n:10});b.box(.05,.12,.02,u+.05,.62+h,-.53,{c})}for(const [u,a] of[[-.4,.3],[1.1,-.35]]){b.box(.05,1.0,.05,u,1.35,-.42,{c:WOOD,rz:a});b.box(.2,.16,.07,u-sin(a)*.55,1.35+cos(a)*.55,-.42,{c:STEEL2,rz:a});b.box(.2,.18,.06,u-sin(a)*.7,1.35+cos(a)*.7,-.42,{c:u<0?'#ff7583':POP,rz:a})}})
   // seed store
   bay(36,2.9,'seed',['#3a2a22','#6b4a34'],w=>{sill(w,[WOOD2,WOOD]);for(let r=0;r<5;r++)for(let k=0;k<6;k++){const u=-1.18+k*.47,h=.92+r*.37;b.box(.43,.33,.12,u,h,-.05,{c:[WOOD2,(r+k)%2?WOOD:'#d6a068']});const c=['#ff9ac0','#86c95d',POP,'#8b6fd6','#7ef3ff'][(r*2+k)%5];b.ball(.085,u,h+.01,-.13,{c,gem:1,s:[.6,1,.4]})}for(let k=0;k<4;k++){b.lathe([[.13,0],[.14,.3],[.09,.38]],-.95+k*.62,.69,-.4,{c:'#c9f0e4',n:9});b.ball(.09,-.95+k*.62,.84,-.4,{c:['#ffb845','#a6f58a','#ff9ac0','#7ef3ff'][k],glow:true,detail:0})}})
 },'under',level,0,y,0,0,false)
 for(const [z,w,t] of[[24,3.6,'Float parking · asleep'],[30,3.2,'Scenery paint'],[36,2.4,'Seed store']])board({key:'bay'+t[0]+t[1],level,x:34.24,y,z,ang:E_,p:{x:z===24?.5:0,y:3.02,w,h:.25,z:-.76},bg:'#26364e',px:200,draw:(g,W,H,L)=>L(g,t,W/2,H/2,H*.72,W*.96,'#fff4da','#26364e','#26364e')})
 // what is upstairs, on the wall by the benches
 names.forEach(([k,t],i)=>{const z=28.15+i*1.85;fit('east|up'+k,b=>{b.box(1.72,1.5,.06,0,1.85,0,{c:[LANDS[k].wall[0],LANDS[k].wall[1]],bevel:.02});b.box(1.78,.07,.1,0,2.62,-.01,{c:LANDS[k].metal[0]});b.box(1.78,.07,.1,0,1.08,-.01,{c:LANDS[k].metal[0]});b.cyl(.42,.05,0,2.08,-.05,{c:LANDS[k].wall[2],rx:PI/2,n:18});b.ring(.43,.035,0,2.08,-.07,{c:LANDS[k].metal[0],n:18});b.at(0,2.0,-.09,0,()=>crest(b,k,0,0,0,1.25))},'under',level,39.74,y,z,W_,false)
  board({key:'up'+k,level,x:39.74,y,z,ang:W_,p:{x:0,y:1.33,w:1.6,h:.36,z:-.04},bg:LANDS[k].wall[0],px:260,draw:(g,W,H,L)=>{L(g,t,W/2,H*.32,H*.46,W*.94,'#fff4da',LANDS[k].wall[0],LANDS[k].wall[0]);L(g,['ground floor','one up','two up'][i],W/2,H*.78,H*.3,W*.9,LANDS[k].glow,LANDS[k].wall[0],LANDS[k].wall[0])}})})
 // the sleeper opens one eye when nobody expects it
 const g=geometry('lid_pair'),m=new T.Mesh(g.solid,solid);m.name='sleeper';m.userData.plan=true;m.position.copy(V(34.24+.44,y+1.06,24));m.rotation.y=E_;ctx.group('walls'+level).add(m);every(t=>{const q=t%19,s=since(34,24),wake=s<0||s>13?0:Math.min(1,s*1.4,(13-s)*.8),o=Math.max(q<1.6?.72*sin(q/1.6*PI):0,wake*(s>5&&s<5.35?.2:.98));m.rotation.x=0;m.scale.set(1,1-o,1);m.position.y=y+1.06+.17*o})(3)
}
export function buildTideEnd({level='B',y=0}){
 // everything up here hangs from the inside of the pointed vault, so each strip follows its slope
 const N=22,zs=Array.from({length:N+1},(_,j)=>9.5+j*8/N),wav=(x,a)=>z=>x+.7*sin(z*1.3+a)+.3*sin(z*3.1+a)
 {const e=wav(8.2,.4),p=[],q=[],ed=[],sp=[],at=(x,z,k)=>{const o=V(x,y+vy(z)-.1,z);p.push(o.x,o.y,o.z);q.push(x,z);ed.push(k);sp.push(.3)}
  for(let j=0;j<N;j++)for(let i=0;i<6;i++){const X=(z,k)=>2+(e(z)-2)*k/6,a=zs[j],c=zs[j+1],E=k=>k/6;for(const [z,k] of[[a,i],[a,i+1],[c,i+1],[a,i],[c,i+1],[c,i]])at(X(z,k),z,E(k)>.9?1:.1)}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('uv',new T.Float32BufferAttribute(q,2));G.setAttribute('edge',new T.Float32BufferAttribute(ed,1));G.setAttribute('speed',new T.Float32BufferAttribute(sp,1));G.computeVertexNormals();const m=new T.Mesh(G,liquid('tide'));m.name='water';m.userData.plan=true;ctx.group('water'+level).add(m)}
 fit('tide|end',b=>{
   const S=['#a87a55','#d6a874','#f0cd98'],quad=(x0,x1,z0,z1,h,c)=>{const P=[[x0(z0),vy(z0)-h,z0],[x1(z0),vy(z0)-h,z0],[x1(z1),vy(z1)-h,z1],[x0(z1),vy(z1)-h,z1]];b.tri(P[0],P[1],P[2],{c});b.tri(P[0],P[2],P[3],{c});b.tri(P[2],P[1],P[0],{c});b.tri(P[3],P[2],P[0],{c})}
   const L=[[wav(8.0,.4),wav(8.5,.4),.13,CREAM],[wav(8.4,.4),wav(10.6,1.4),.09,S[0]],[wav(10.4,1.4),wav(12.9,2.7),.075,S[1]],[wav(12.7,2.7),wav(15.2,4),.06,S[2]]]
   for(const [a,c,h,k] of L)for(let j=0;j<N;j++)quad(a,c,zs[j],zs[j+1],h,k)
   for(let i=0;i<34;i++){const x=9+5.4*rnd(i),z=10+7*rnd(i*3+1),H=vy(z)-.12,k=i%4;if(k===0)b.slab(Array.from({length:10},(_,j)=>{const r=j%2?.08:.24;return[r*cos(j*PI/5+i),r*sin(j*PI/5+i)]}),.05,x,H,z,{c:[ORANGE,'#ff7f9f',POP][i%3],rx:PI/2});else if(k===1)b.lathe([[.001,-.14],[.15,.02],[.13,.06]],x,H,z,{c:['#ffe0d0','#f2b8c8'][i%2],n:9});else if(k===2)b.ball(.12+.08*rnd(i+2),x,H,z,{c:['#7a6a72','#a59aa0'][i%2],detail:0,s:[1,.5,1]});else for(let j=0;j<4;j++)b.bar([[x+.05*j,H+.05,z],[x+.06*j+.03,H-.16,z+.03],[x+.08*j,H-.34-.05*j,z]],.02,{c:'#2f7a5c',n:4})}
   // ripple marks along the slope
   for(let i=0;i<9;i++){const x=9.6+i*.55;b.bar(Array.from({length:12},(_,j)=>{const z=10+j*.62;return[x+.16*sin(j*1.7+i),vy(z)-.1,z]}),.02,{c:S[0],n:3,seg:14})}
   // the net
   const nx=i=>16+i*.62,nz=j=>10.6+j*1.05,nh=(i,j)=>vy(nz(j))-.16-.3*sin(PI*i/8)*sin(PI*j/5);for(let j=0;j<6;j++)b.bar(Array.from({length:9},(_,i)=>[nx(i),nh(i,j),nz(j)]),.02,{c:'#e8d9b8',n:3,smooth:false});for(let i=0;i<9;i++)b.bar(Array.from({length:6},(_,j)=>[nx(i),nh(i,j),nz(j)]),.02,{c:'#e8d9b8',n:3,smooth:false});for(let i=0;i<9;i+=2)for(const j of[0,5])b.ball(.14,nx(i),nh(i,j)-.06,nz(j),{c:i%4?ORANGE:CREAM,detail:1})
   for(const [u,v,c] of[[18,11.6,'#7ef3ff'],[19.2,14.9,'#ff9ac0'],[17.4,15.2,POP],[18.6,12.6,'#a6f58a']]){const h=vy(v)-.5;b.ball(.16,u,h,v,{c,glow:true,detail:1,s:[1.3,.8,.8]});for(const f of[0,1]){const P=[[u-.16,h,v],[u-.38,h+.13,v],[u-.38,h-.13,v]];b.tri(...(f?P:P.reverse()),{c})}}
   // the island's red box holds a hose and a bell
   b.at(18,.26,15.2,0,()=>{b.box(1.26,.08,.7,0,1.28,.34,{c:[RED2,RED],bevel:.02});b.box(1.0,.9,.05,0,.68,-.02,{c:RED2,bevel:.02});for(let k=0;k<3;k++)b.ring(.34-k*.09,.045,-.12,.68,-.09,{c:k%2?'#e8d9b8':'#d9c49a',n:16,m:4});b.cyl(.08,.1,-.12,.68,-.09,{c:'#e0a040',rx:PI/2,n:9});b.box(.09,.34,.06,.38,.66,-.08,{c:STEEL});b.ball(.13,0,1.42,.34,{c:'#ff8a5a',glow:true,detail:1})})
   // the boat, seen from underneath
   b.at(26.2,3.3,11.7,.12,()=>{b.ball(1,0,0,0,{c:['#c4433f','#fff0dc'],detail:2,s:[2.4,.56,.82]});b.box(3.6,.16,.09,0,-.52,0,{c:[WOOD2,WOOD]});for(const q of[-.34,-.12,.12])b.ring(1,.018,0,q,0,{c:'#7a2a28',rx:PI/2,n:26,m:3,s:[2.4*Math.sqrt(1-(q/.56)**2),.82*Math.sqrt(1-(q/.56)**2),1]});b.slab([[0,0],[.42,.04],[.36,-.5],[.06,-.42]],.06,-2.42,.1,0,{c:WOOD});for(const s of[-1,1]){b.bar([[-.4,.1,s*.7],[.7,-.28,s*1.15]],.03,{c:WOOD,n:5});b.box(.5,.05,.2,.95,-.36,s*1.24,{c:POP,ry:s*-.38,rz:-.32})}b.ball(.1,1.7,-.3,.2,{c:'#a59aa0',detail:0});b.ball(.13,1.45,-.38,.12,{c:'#8d8088',detail:0})})
   b.bar([[27.4,3.7,12.6],[27.5,3.2,12.7],[27.45,2.98,12.7]],.02,{c:'#e8d9b8',n:4});b.at(27.45,2.75,12.7,.3,()=>{b.box(.06,.5,.06,0,.0,0,{c:STEEL2});b.bar([[-.22,-.08,0],[-.12,-.25,0],[0,-.29,0],[.12,-.25,0],[.22,-.08,0]],.035,{c:STEEL2,n:5});b.box(.3,.05,.05,0,.17,0,{c:STEEL2})})
 },'under',level,0,y,0,0,false)
}
export function buildLagoonPortholes({level='B',y=0}){
 const p=[],q=[],e=[],s=[]
 fit('pg|ports',b=>HOLES.forEach(([x,z,a,r,h],i)=>b.at(x,h,z,a,()=>{
   b.cyl(r+.2,.1,0,0,-.02,{c:[INK,'#4a6478'],rx:PI/2,n:20});b.ring(r+.06,.085,0,0,-.09,{c:'#ffb845',n:20,m:4});b.ring(r-.05,.02,0,0,-.12,{c:'#a6fff2',glow:true,n:20,m:3});for(let k=0;k<8;k++){const t=k*PI/4;b.ball(.045,(r+.14)*cos(t),(r+.14)*sin(t),-.08,{c:STEEL,gem:true})}
   if(r>.7){b.cyl(.05,1.5,r+.42,-.1,-.12,{c:'#1fd6c4',glow:true,n:8});for(const w of[-.86,.66])b.box(.22,.1,.2,r+.42,w,-.1,{c:'#ffb845'});for(let k=0;k<6;k++)b.box(.1,.02,.02,r+.56,-.7+k*.24,-.12,{c:CREAM})}
 })),'under',level,0,y,0,0,false)
 for(const [x,z,a,r,h] of HOLES){const n=20,c=cos(a),d=sin(a),at=(u,w)=>{ // same turn as the kit: front is local -z
    const lx=u*r,ly=w*r,lz=-.075,o=V(x,y+h,z);p.push(o.x+lx*c-lz*d*1,o.y+ly,o.z-lx*d-lz*c);q.push(lx+x,ly+z);e.push(Math.hypot(u,w)>.9?.5:.2);s.push(.12)}
  for(let k=0;k<n;k++){at(0,0);at(cos(k*tau/n),sin(k*tau/n));at(cos((k+1)*tau/n),sin((k+1)*tau/n))}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('uv',new T.Float32BufferAttribute(q,2));G.setAttribute('edge',new T.Float32BufferAttribute(e,1));G.setAttribute('speed',new T.Float32BufferAttribute(s,1));G.computeVertexNormals()
 const m=new T.Mesh(G,liquid('lagoon'));m.name='water';m.userData.plan=true;ctx.group('water'+level).add(m)
 const im=new T.InstancedMesh(geometry('swimmer').solid,solid,HOLES.length),o=new T.Object3D(),col=new T.Color();im.name='swimmers';im.userData.plan=true;im.frustumCulled=false;ctx.group('walls'+level).add(im);HOLES.forEach((_,i)=>im.setColorAt(i,col.set(['#ff9a52','#ffd54a','#ff7f9f','#b48cff','#fff0c8'][i%5])))
 every(t=>{HOLES.forEach(([x,z,a,r,h],i)=>{const T0=9+i%4*2.3,k=((t+i*3.7)%T0)/T0*2,dir=k<1?1:-1,u=(k<1?k:2-k)*2-1,g=Math.sqrt(Math.max(0,1-u*u)),sz=r*.78*Math.min(1,g*1.25),lx=u*r*.8,ly=r*.24*sin(t*.5+i);const f=V(x,y+h,z);o.position.set(f.x+lx*cos(a)+.16*sin(a),f.y+ly,f.z-lx*sin(a)+.16*cos(a));o.rotation.set(0,a,.12*sin(t*1.3+i));o.scale.set(dir*sz+1e-4,sz+1e-4,Math.max(.2,sz));o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.instanceMatrix.needsUpdate=true})(0)
}
// ---- Backs of the dock lifts on the lower floor, and the end of the Seed Spur.
export function buildLiftBacks({level='B',y=0}){
 const face=(x,z,a,w,k)=>fit('lb|'+k,b=>{b.box(w,3.3,.08,0,1.68,0,{c:[['#26364e','#3f6a86'],['#3a2a22','#8a5b3a'],['#1f4a4f','#2f8a86'],['#4a2347','#a8446a']][k]});for(const s of[-1,1])b.box(.2,3.4,.24,s*(w/2-.1),1.7,-.06,{c:[INK,NAVY],bevel:.03});b.box(w,.2,.3,0,3.36,-.08,{c:'#ffc93f',bevel:.04});b.box(w-.5,.04,.06,0,3.18,-.12,{c:WARM,glow:true})
   if(k===0){for(let r=0;r<3;r++){b.box(w-.5,.07,.44,0,.42+r*.62,-.2,{c:STEEL2});for(let i=0;i<4;i++){const u=-w/2+.68+i*.68;b.box(.5,.42,.36,u,.68+r*.62,-.22,{c:[INK,['#ffb52e','#4cb6b0'][(i+r)%2]],bevel:.03});b.box(.3,.06,.02,u,.76+r*.62,-.41,{c:(i*3+r)%4?'#7dff9a':'#ff9a52',glow:true});for(const s of[-1,1])b.cyl(.03,.06,u+s*.12,.92+r*.62,-.22,{c:STEEL,n:6})}}b.bar([[-1.2,2.3,-.12],[-.5,2.7,-.14],[.4,2.45,-.12],[1.2,2.75,-.12]],.035,{c:RED,n:5});b.slab([[.1,.4],[-.18,-.05],[0,-.05],[-.1,-.4],[.2,.08],[.02,.08]],.05,0,2.72,-.1,{c:POP})}
   else if(k===1){for(let i=0;i<6;i++){const u=-w/2+.6+i*.45,c=[ORANGE,POP,'#4cb6b0'][i%3];b.box(.36,.9,.02,u,2.25,-.05,{c:'#c79a66'});if(i%3===0){b.box(.07,.6,.05,u,2.15,-.1,{c:WOOD});b.box(.28,.14,.1,u,2.5,-.1,{c:STEEL})}else if(i%3===1){b.box(.06,.75,.04,u,2.22,-.1,{c:STEEL});b.ring(.1,.03,u,2.58,-.1,{c:STEEL,n:9,m:4})}else{b.cyl(.13,.1,u,2.4,-.12,{c,rx:PI/2,n:12});b.box(.09,.5,.05,u,2.1,-.1,{c})}}
     b.box(w-.5,.08,.62,0,.95,-.3,{c:[WOOD2,WOOD]});for(const s of[-1,1])b.box(.1,.9,.5,s*(w/2-.4),.46,-.28,{c:NAVY});for(let i=0;i<5;i++)b.box(.42,.3,.4,-1.0+i*.5,1.14,-.28,{c:[INK,[ORANGE,'#4cb6b0',POP,'#8b6fd6','#86c95d'][i]],bevel:.03})}
   else{for(let i=0;i<5;i++)b.slab([[-w/2+.3,0],[w/2-.3,0],[w/2-.3,.16],[-w/2+.3,.16]],.03,0,.5+i*.5,-.05,{c:mix(k===2?'#1f6a6f':'#6e2544',CREAM,i*.12)});b.slab([[-.42,-.5],[.42,-.5],[.42,.1],[.75,.1],[0,.95],[-.75,.1],[-.42,.1]],.07,0,1.6,-.08,{c:POP});b.slab([[-.3,-.4],[.3,-.4],[.3,.2],[.48,.2],[0,.72],[-.48,.2],[-.3,.2]],.08,0,1.6,-.1,{c:ORANGE})}
 },'under',level,x,y,z,a,false)
 face(-50.1,59.92,PI,3.3,0);face(-46.3,59.92,PI,3.3,1);face(-44.5,58,E_,3.4,2);face(-51.9,58,W_,3.4,3);face(-38.28,14.5,W_,2.8,3);face(35.28,13.5,E_,2.8,2)
}
