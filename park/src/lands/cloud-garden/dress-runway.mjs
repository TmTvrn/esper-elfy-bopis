// The Atelier runway: eight dresses come out of a curtained gate, ride a slow belt round a folding mirror and go back in.
// It stands on the street before the opal front, low enough for the smallest guest. Floor at 12.08.
import * as T from 'three'
import {ctx,V} from '../../core/scene-context.mjs'
import {solid,mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import {every} from '../../core/clock.mjs'
import {since} from '../../motion/turn-of-the-tide.mjs'
import {addTopFloorMeshes} from '../../building/top-floor-groups.mjs'
import {lerp} from '../../core/curves.mjs'
import {leafBlade} from '../../building/spring/plants.mjs'
import {LANDS} from '../../core/lands.mjs'
const F=12.08,X=-14.9,Z=14.1,A=1.5,R=.58,TOP=.36,ROUND=4*A+tau*R,GEM=['#ff9ad8','#8fe9ff','#ffe08a','#b79bff','#9ff5cf']
// Point u metres along the belt, and the way it heads. It starts in the gate at the east end.
const on=u=>{u=((u%ROUND)+ROUND)%ROUND;const h=PI*R/2
 if(u<h){const a=u/R;return [A+R*cos(a),R*sin(a),a+PI/2]}u-=h;if(u<2*A)return [A-u,R,PI];u-=2*A
 if(u<2*h){const a=PI/2+u/R;return [-A+R*cos(a),R*sin(a),a+PI/2]}u-=2*h;if(u<2*A)return [-A+u,-R,0];u-=2*A
 const a=-PI/2+u/R;return [A+R*cos(a),R*sin(a),a+PI/2]}
const oval=(r,n=9)=>{const p=[];for(const [x,a0] of [[A,-PI/2],[-A,PI/2]])for(let i=0;i<=n;i++){const a=a0+PI*i/n;p.push([x+r*cos(a),r*sin(a)])}return p}
const DRESS=[
 // three bells of petticoat under a star collar
 b=>{for(const [y,r,h,c] of [[.12,.3,.24,'#e6488f'],[.3,.24,.22,'#ff86ba'],[.46,.17,.2,'#ffc0da']])b.lathe([[r,y],[r*.86,y+h*.35],[r*.45,y+h]],0,0,0,{n:7,c:[c,mix(c,'#ffffff',.25)]});b.lathe([[.08,.62],[.125,.82],[.06,.96]],0,0,0,{n:6,c:['#b02a6c','#ff86ba']});for(let i=0;i<7;i++){const a=tau*i/7,w=.26,l=[.09*cos(a-.4),.95,.09*sin(a-.4)],r=[.09*cos(a+.4),.95,.09*sin(a+.4)],t=[w*cos(a),1.1,w*sin(a)];b.tri(l,t,r,{c:'#ffe08a'});b.tri(l,r,t,{c:'#d9a23c'})}},
 // a gown of leaves with a tall moon behind the neck
 b=>{for(let k=0;k<3;k++)for(let i=0;i<5;i++){const a=tau*(i+k*.5)/5;leafBlade(b,[.07*cos(a),.7-.13*k,.07*sin(a)],a,.5-.06*k,.21,['#1f8f8a','#39bfae','#9ff0d8'][k],-1.25+.1*k)}b.lathe([[.075,.6],[.12,.82],[.055,.98]],0,0,0,{n:6,c:['#14625f','#39bfae']});b.ring(.17,.026,0,1.12,.05,{c:'#f3fffb',n:9,m:4})},
 // a comet: tight and dark, with a long tail of light behind it
 b=>{b.lathe([[.2,.1],[.13,.35],[.085,.62],[.125,.84],[.055,1]],0,0,0,{n:6,c:['#241a5e','#4a3fb8']});for(let i=0;i<5;i++){const s=(i-2)*.09;b.bar([[s*.4,.78,.09],[s,.4,.2],[s*1.7,.12,.36+.05*(i%2)]],t=>.045*(1-.6*t),{c:['#ffe08a','#ffb45a','#ff7f9e','#ffb45a','#ffe08a'][i],n:4,seg:3})}for(let i=0;i<7;i++)b.ball(.02,.13*cos(i*2.4),.2+i*.075,.13*sin(i*2.4)-.01,{c:'#fff4cf',gem:true,detail:0});for(const s of [-1,1])b.bar([[s*.1,.86,0],[s*.26,1.02,.02],[s*.2,1.16,.02]],t=>.03*(1-.7*t),{c:'#8f7cff',n:4,seg:3})},
 // four lantern sleeves and a skirt like a stack of clouds
 b=>{for(const [y,r,c] of [[.2,.27,'#7f8fe0'],[.4,.21,'#a9b4f2'],[.56,.15,'#d5dbff']])b.ball(r,0,y,0,{c,detail:1,s:[1,.55,1]});b.lathe([[.08,.6],[.12,.82],[.055,.97]],0,0,0,{n:6,c:['#5a63b8','#a9b4f2']});for(const [s,y] of [[-1,.86],[1,.86],[-1,.7],[1,.7]]){b.bar([[s*.09,y,0],[s*.2,y-.03,0]],.02,{c:'#d5dbff',n:4,seg:1});b.ball(.075,s*.25,y-.05,0,{c:'#ffd9a0',detail:0,s:[1,1.2,1]})}},
]
export function buildDressRunway(){
 const M=LANDS.cloud.metal,b=builder(),deep='#3d1f5e'
 b.at(X,F,Z,0,()=>{
  const O=oval(.96),I=oval(.9),n=O.length,flat=(p,q,y,c)=>{for(let i=0;i<n;i++){const j=(i+1)%n;b.tri([p[i][0],y,p[i][1]],[p[j][0],y,p[j][1]],[q[j][0],y,q[j][1]],{c});b.tri([p[i][0],y,p[i][1]],[q[j][0],y,q[j][1]],[q[i][0],y,q[i][1]],{c})}}
  // skirt of cut opal: long facets, every second one tipped out
  const at=(p,y)=>[p[0],y,p[1]];for(let i=0;i<n;i++){const j=(i+1)%n,steps=Math.max(1,Math.round(Math.hypot(O[j][0]-O[i][0],O[j][1]-O[i][1])/.34));for(let k=0;k<steps;k++){const P=t=>[lerp(O[i][0],O[j][0],t/steps),lerp(O[i][1],O[j][1],t/steps)],p=P(k),q=P(k+1),m=P(k+.5),r=Math.hypot(m[0]-Math.sign(m[0])*Math.min(A,Math.abs(m[0])),m[1]),o=[m[0]+(m[0]-Math.sign(m[0])*Math.min(A,Math.abs(m[0])))/r*.05,m[1]+m[1]/r*.05],c=GEM[(i*3+k)%5]
    b.tri(at(p,.06),at(q,.06),at(o,.2),{c:mix(c,deep,.45)});b.tri(at(q,.06),at(q,TOP-.03),at(o,.2),{c:mix(c,deep,.2)});b.tri(at(q,TOP-.03),at(p,TOP-.03),at(o,.2),{c:mix(c,'#ffffff',.2)});b.tri(at(p,TOP-.03),at(p,.06),at(o,.2),{c:mix(c,deep,.1)})}}
  const loop=(r,y,t,c)=>b.bar([...oval(r),oval(r)[0]].map(p=>at(p,y)),t,{c,n:5,seg:40,smooth:false});loop(.97,.045,.045,deep);loop(.95,TOP,.035,M[0])
  flat(I,oval(.8),TOP+.012,'#fff0f6');flat(oval(.8),oval(.36),TOP-.02,'#241534');loop(.8,TOP+.015,.012,M[0]);loop(.36,TOP+.015,.012,M[0])
  {const q=oval(.36);for(let i=1;i<q.length-1;i++)b.tri(at(q[0],TOP+.012),at(q[i],TOP+.012),at(q[i+1],TOP+.012),{c:'#ff9cc6'})}
  // the folding mirror along the middle, tipped so guests of any height find themselves in it
  for(let i=0;i<4;i++){const x0=-1.28+i*.58,z0=(i%2?.1:-.1),z1=-z0,h=1.12+.22*sin(PI*(i+.5)/4),L=Math.hypot(.58,.2),a=Math.atan2(z1-z0,.58)
   b.at(x0+.29,TOP,0,a,()=>{b.box(L,h+.08,.05,0,h/2+.04,0,{c:deep});for(const s of [-1,1]){b.box(L-.1,h-.06,.012,0,h/2+.04,s*.032,{c:'#bfe6f2'});b.tri([-L/2+.08,h*.5,s*.041],[L/2-.08,h*.95,s*.041],[L/2-.08,h*.62,s*.041],{c:'#effcff'});b.tri([-L/2+.08,h*.5,s*.041],[L/2-.08,h*.62,s*.041],[L/2-.08,h*.95,s*.041],{c:'#effcff'})}b.ball(.055,-L/2,h+.12,0,{c:GEM[i],gem:true,detail:0,s:[1,1.4,1]})})}
  // the gate at the east end: two stems, a scalloped hood and curtains tied back
  for(const s of [-1,1]){b.bar([[A+.02,0,s*.88],[A+.02,1.75,s*.88],[A+.02,2.12,s*.6],[A+.02,2.26,0]],.045,{c:M[0],n:6,seg:10});b.ball(.09,A+.02,1.78,s*.88,{c:GEM[s+1],gem:true,detail:0,s:[1,1.5,1]})
   for(let i=0;i<5;i++){const z=s*(.84-.07*i),c=i%2?'#d9437f':'#f06aa0';b.bar([[A+.02,2.1-.0*i+.03*i,s*(.8-.13*i)],[A+.02,1.55,s*(.82-.09*i)],[A+.02,1.02,s*(.85-.02*i)],[A+.02,TOP+.03,s*(.86-.055*i)]],t=>.05+.02*Math.abs(t-.62),{c,n:5,seg:7})}b.ring(.075,.022,A+.02,1.03,s*.82,{c:M[0],n:10,rx:PI/2})}
  for(let i=0;i<9;i++){const t=(i+.5)/9,z=lerp(-.78,.78,t),y=2.24-.42*Math.abs(2*t-1)**2.2;for(const s of [-1,1])b.tri([A+.02+s*.03,y+.04,z-s*.1],[A+.02+s*.03,y+.04,z+s*.1],[A+.02+s*.05,y-.22,z],{c:i%2?'#8f3fb0':'#ffc0da'})}
  for(let i=0;i<5;i++){const a=PI*(i+.5)/5;for(const s of [-1,1])b.tri([A+.02,2.3,s*.09*sin(a)],[A+.02,2.3+.34*sin(a),.42*cos(a)*s],[A+.02,2.3+.34*sin(a+.5),.42*cos(a+.5)*s],{c:GEM[i]})}
  // foot lamps on the stage edge, small and shaded, and a stool with a ribbon roll at the end
  for(const s of [-1,1])for(let i=0;i<6;i++){b.at(-1.4+i*.56,TOP,s*.87,s<0?PI:0,()=>{b.ball(.035,0,.03,0,{c:'#fff0c0',glow:true,detail:0});b.lathe([[.06,0],[.055,.06],[.0,.075]],0,.0,.025,{n:5,c:M[0]})})}
 })
 addTopFloorMeshes(b,'dress runway')
 ctx.sign?.('Next out: comet silk',X+A+1.03,F+.2,Z,.9,.11,'#3d1f5e',PI/2,'#ffe8b0')
 // slats and stands ride together
 const G=ctx.group('trail2'),make=(g,n,name,mat)=>{const m=new T.InstancedMesh(g,mat,n);m.name=name;m.frustumCulled=false;m.userData.moving=m.userData.plan=true;G.add(m);return m}
 const NS=46,slats=make(new T.BoxGeometry(.03,.012,.4),NS,'runway belt',new T.MeshStandardMaterial({color:'#7d5aa8',roughness:.6}))
 const robes=DRESS.map((fn,i)=>{const b=builder();b.lathe([[.13,0],[.12,.03],[.02,.05],[.018,.14]],0,0,0,{n:6,c:M[0]});b.bar([[0,.1,0],[0,1.03,0]],.018,{c:M[0],n:4,seg:1});fn(b);b.ball(.035,0,1.03,0,{c:M[0],detail:0});return make(b.done(false).solid,2,'runway dress',solid)})
 const O=new T.Object3D();let u=0
 const show=()=>{for(let i=0;i<NS;i++){const [x,z,a]=on(u+i*ROUND/NS);O.position.copy(V(X+x,F+TOP-.008,Z+z));O.rotation.set(0,a,0);O.scale.setScalar(1);O.updateMatrix();slats.setMatrixAt(i,O.matrix)}slats.instanceMatrix.needsUpdate=true
  for(let i=0;i<8;i++){const w=u+i*ROUND/8,[x,z,a]=on(w);O.position.copy(V(X+x,F+TOP,Z+z));O.rotation.set(0,a+PI/2+w*1.1,0);O.scale.setScalar(i>3?.86:1);O.updateMatrix();robes[i%4].setMatrixAt(i>3?1:0,O.matrix)}for(const m of robes)m.instanceMatrix.needsUpdate=true}
 show()
 every((t,dt=0,view)=>{const c=view?.cam?.position;if(c&&(Math.abs(c.y-F-3)>9||Math.hypot(c.x-X,-c.z-Z)>45))return
  if(t===0)u=0;const s=since(X,Z),fast=s>=0&&s<13?1+2.4*sin(PI*s/13):1;u+=Math.min(dt||0,.1)*.16*fast;show()})
}
