// The open spring, all three floors: Tidekeeper with a body of rising water, the gift boat in its palm, five boats that ride a
// ring of water, the pool with its seat rim, the ramp, the root columns and the gallery edges. Plan coordinates, metres.
// Named groups inside 'spring' carry everything that may move: tide-body, tide-arm, tide-fin, tide-boats, tide-pupils, tide-head, village.
// The rays of study.eyeTest() run from (x -6..6, y 1.03..1.62, z 13.65) to the two glints at (±1.62+.15, 8.9, 23.58). Keep solid work out of them.
import * as T from 'three'
import {ctx,V} from '../core/scene-context.mjs'
import {solid,lit,glass,mix,PI,tau,sin,cos,clamp} from '../core/prop-kit.mjs'
import {builder} from '../core/lean-builder.mjs'
import {time} from '../core/clock.mjs'
import {pave,stream} from '../style/floors-and-ceilings.mjs'
import {ring,fall} from '../render/water.mjs'
const CZ=28, rad=d=>d*PI/180
const at=(a,r,y)=>[r*cos(a),y,CZ+r*sin(a)]
export const hash=(a,b=0)=>{const v=Math.sin(a*127.1+b*311.7+74.7)*43758.5453;return v-Math.floor(v)}
const col=new Map(),rgb=c=>{if(!col.has(c))col.set(c,new T.Color(c));return col.get(c)}
const GOLD='#e8ae48',BRONZE='#8d5a2b',PLUM='#2f2350',VIOLET='#4f3a7d',LILAC='#7d62ad',SEA='#39d8e6'
const SEAT='spring'
// Rail glass is thinner than shop glass: guests look through four layers of it at once.
const clear=new T.MeshBasicMaterial({color:'#a9e4ec',transparent:true,opacity:.09,depthWrite:false,side:T.DoubleSide})
const nest=name=>{const g=new T.Group();g.name=name;g.userData.moving=true;ctx.group(SEAT).add(g);return g}
function put(parent,b,{ground=false,name='hub',mats={}}={}){
 const g=b.done?.(ground)??b,all={solid,glow:lit,glass,...mats},out=[]
 for(const k of ['solid','glow','glass'])if(g[k]){const m=new T.Mesh(g[k],all[k]);m.name=name;parent.add(m);out.push(m)}
 return out
}

// ---------------------------------------------------------------- crystal and water
// Facets are painted by the way they face, then a shader adds a pale rim and, on water, light that climbs.
export function gemMaterial({flow=false,opacity=1,rim=.5}={}){
 const m=new T.MeshBasicMaterial({vertexColors:true,transparent:opacity<1,opacity,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
   s.uniforms.uTime=time
   s.vertexShader=(flow?'attribute vec2 aFlow; varying vec2 vFlow;\n':'')+'varying vec3 vEye;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vEye=mvPosition.xyz;'+(flow?' vFlow=aFlow;':''))
   s.fragmentShader='uniform float uTime; varying vec3 vEye;\n'+(flow?'varying vec2 vFlow;\n':'')+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 nn=normalize(cross(dFdx(vEye),dFdy(vEye))), vv=normalize(-vEye);
    float ed=1.-abs(dot(nn,vv));
    diffuseColor.rgb+=vec3(.16,.62,.78)*pow(ed,2.4)*${rim.toFixed(2)};
    ${flow?`float a=vFlow.y*9.42+.9*sin(vFlow.x*1.9-uTime*.7), up=vFlow.x*2.2-uTime*1.5;
    float st=smoothstep(.72,1.,sin(a+sin(up*.6)*1.3))*(.55+.45*sin(up+vFlow.y*4.));
    float bub=smoothstep(.93,1.,sin(vFlow.x*7.-uTime*3.+vFlow.y*11.)*sin(vFlow.y*23.));
    diffuseColor.rgb+=vec3(.22,.46,.5)*max(st,0.)+vec3(.5,.62,.6)*bub;`:''}`)
 }
 m.customProgramCacheKey=()=>'gem'+flow+rim
 return m
}
const LIGHT=new T.Vector3(-.45,.72,.55).normalize()
// Triangles with painted facets. ink(n, centre, hash) gives a colour; flow is one [along,across] per corner.
export class Gem{
 constructor(){this.p=[];this.c=[];this.f=[];this.k=0;this.M=null}
 // Points inside fn are given about (x,y,z) and turned by ang, as in the kit builder.
 at(x,y,z,ang,fn,s=1){const was=this.M,m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ang,0)),new T.Vector3(s,s,s));this.M=was?was.clone().multiply(m):m;fn(this);this.M=was;return this}
 tri(a,b,c,ink,fa,fb,fc){
   const A=V(...a),B=V(...b),C=V(...c);if(this.M)for(const v of [A,B,C])v.applyMatrix4(this.M)
   const n=new T.Vector3().subVectors(B,A).cross(new T.Vector3().subVectors(C,A)).normalize(),mid=A.clone().add(B).add(C).divideScalar(3)
   const k=ink(n,mid,hash(this.k++,3))
   for(const v of [A,B,C]){this.p.push(v.x,v.y,v.z);this.c.push(k.r,k.g,k.b)}
   if(fa)this.f.push(...fa,...fb,...fc)
   return this
 }
 quad(a,b,c,d,ink,fa,fb,fc,fd){this.tri(a,b,c,ink,fa,fb,fc);return this.tri(a,c,d,ink,fa,fc,fd)}
 mesh(mat,name){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));if(this.f.length)g.setAttribute('aFlow',new T.Float32BufferAttribute(this.f,2));g.computeVertexNormals();const m=new T.Mesh(g,mat);m.name=name;return m}
}
export const ramp=(list,t)=>{t=clamp(t,0,.9999)*(list.length-1);const i=Math.floor(t);return rgb(list[i]).clone().lerp(rgb(list[i+1]),t-i)}
const COBALT=['#1a0f5c','#1d1f9a','#2436cf','#2f5cf0','#4f8dff','#9fd6ff']
const WATER=['#0f2f9e','#1450cf','#1c84e6','#2fbdf0','#74ecee','#d2fff4']
const body=(up=0)=>(n,p,h)=>ramp(COBALT,.34+.36*Math.abs(n.dot(LIGHT))*(n.dot(LIGHT)>0?1:.35)+(h-.5)*.2+up)
// A broad ribbon of water along pts (each {p:[x,y,z], w, side:[x,y,z] unit, th}). Lens section, bright lips.
export function ribbon(gem,pts,{tone=t=>.5,seed=0}={}){
 const S=[[-1,0],[-.55,.8],[0,1],[.55,.8],[1,0],[.55,-.8],[0,-1],[-.55,-.8]],rows=[]
 let along=0
 pts.forEach((q,i)=>{
   const a=pts[Math.max(0,i-1)].p,b=pts[Math.min(pts.length-1,i+1)].p,tan=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
   const sd=new T.Vector3(...q.side).addScaledVector(tan,-tan.dot(new T.Vector3(...q.side))).normalize(),nn=new T.Vector3().crossVectors(sd,tan).normalize()
   if(i)along+=Math.hypot(...q.p.map((v,k)=>v-pts[i-1].p[k]))
   rows.push({a:along,v:S.map(([u,v],j)=>{const jt=1+(hash(i*8+j,seed)-.5)*.16;return [0,1,2].map(k=>q.p[k]+sd.getComponent(k)*u*q.w/2*jt+nn.getComponent(k)*v*q.th/2*jt)})})
 })
 const L=along||1
 for(let i=0;i<rows.length-1;i++)for(let j=0;j<8;j++){
   const k=(j+1)%8,A=rows[i],B=rows[i+1],t=(A.a+B.a)/2/L,lip=j===0||j===3||j===4||j===7
   const ink=(n,p,h)=>ramp(WATER,tone(t)+(lip?.2:-.05)+(h-.5)*.3+.27*n.dot(LIGHT))
   const f=(R,m)=>[R.a,S[m][0]]
   if((i+j)%2)gem.quad(A.v[j],A.v[k],B.v[k],B.v[j],ink,f(A,j),f(A,k),f(B,k),f(B,j))
   else gem.quad(A.v[k],B.v[k],B.v[j],A.v[j],ink,f(A,k),f(B,k),f(B,j),f(A,j))
 }
 for(const [R,d] of [[rows[0],0],[rows.at(-1),1]])for(let j=1;j<7;j++)gem.tri(R.v[0],R.v[j],R.v[j+1],(n,p,h)=>ramp(WATER,tone(d)+(h-.5)*.2),[R.a,0],[R.a,0],[R.a,0])
 return rows
}
export const smooth=(ps,n)=>{const c=new T.CatmullRomCurve3(ps.map(p=>new T.Vector3(...p)),false,'centripetal');return Array.from({length:n+1},(_,i)=>{const v=c.getPoint(i/n);return [v.x,v.y,v.z]})}
export const lerp=(a,b,t)=>a+(b-a)*t, key=(ks,t)=>{for(let i=1;i<ks.length;i++)if(t<=ks[i][0]){const u=(t-ks[i-1][0])/(ks[i][0]-ks[i-1][0]);return lerp(ks[i-1][1],ks[i][1],u*u*(3-2*u))}return ks.at(-1)[1]}

// ---------------------------------------------------------------- boats
const petal=[['#ff5fa8','#c4287c','#ffd1e4'],['#ff8a5c','#c44a34','#ffe0bd'],['#b06cf0','#6d38b8','#ecd4ff'],['#ffc14d','#c47a1c','#fff0c0'],['#39cdb6','#14807f','#c9fff0']]
const riders=[['#ff9d3c','#ffd27a'],['#7fe0c4','#d5fff0'],['#ffd24f','#fff2b8'],['#8fb8ff','#dbe9ff'],['#ff8fb0','#ffdbe6']]
// A folded petal hull 2.6 m long with a curled gold prow and stern, and a seed child looking out over the side (-z).
function boat(b,k=0,hero=false){
 const [c,dk,lt]=petal[k%5],[skin,glow]=riders[k%5],n=10
 const hull=t=>{const x=lerp(-1.3,1.3,t),s=sin(PI*t);return {x,w:.62*Math.pow(s,.62),y:.62-.62*Math.pow(s,.75),r:.66-.18*s}}
 for(let i=0;i<n;i++){
   const A=hull(i/n),B=hull((i+1)/n)
   for(const s of [-1,1]){
     const rim=q=>[q.x,q.r+.02,s*q.w],mid=q=>[q.x,(q.r+q.y)/2-.04,s*q.w*.86],keel=q=>[q.x,q.y,0]
     const f=(p,q,r,u,cc)=>{b.tri(p,q,r,{c:cc});b.tri(p,r,q,{c:cc});b.tri(p,r,u,{c:cc});b.tri(p,u,r,{c:cc})}
     f(rim(A),rim(B),mid(B),mid(A),mix(c,lt,.25+.35*hash(i,s+4)));f(mid(A),mid(B),keel(B),keel(A),mix(dk,c,.25+.5*hash(i,s+9)))
   }
 }
 for(const s of [-1,1])b.bar(Array.from({length:9},(_,i)=>{const q=hull(i/8);return [q.x,q.r+.04,s*q.w]}),.028,{c:GOLD,n:5,seg:16})
 for(const s of [-1,1]){b.bar([[s*1.27,.66,0],[s*1.52,.84,0],[s*1.58,1.12,0],[s*1.4,1.26,0],[s*1.27,1.12,0],[s*1.37,1.04,0]],t=>.05-.028*t,{c:GOLD,n:5,seg:16});b.ball(.06,s*1.36,1.05,0,{c:'#ffe7a0',glow:true})}
 for(let i=0;i<7;i++){const q=hull((i+1)/8);b.ball(.075,q.x,q.r-.13,-q.w-.02,{c:i%2?GOLD:lt,gem:true,s:[1,1.35,.5]})}
 // seat of folded petals, then the child
 for(let i=0;i<6;i++){const a=tau*i/6;b.ball(.24,.3*cos(a),.5,.26*sin(a),{c:mix(c,'#ffe9f2',.5),s:[1.1,.7,.7],ry:-a,detail:0})}
 const z=-.04;b.ball(.36,0,.78,z,{c:[mix(skin,'#c2552e',.35),skin],detail:2,s:[1,.95,.95]})
 for(let i=0;i<6;i++){const a=tau*i/6+.3;b.ball(.2,.2*cos(a),1,z+.2*sin(a),{c:i%2?skin:glow,s:[.55,1.25,.55],rx:sin(a)*.5,rz:-cos(a)*.5,detail:0})}
 b.bar([[0,1.1,z],[.03,1.3,z],[.14,1.38,z]],.022,{c:'#6fcf7a',n:5});b.ball(.075,.17,1.39,z,{c:'#fff3b0',glow:true})
 for(const s of [-1,1]){b.ball(.075,s*.13,.82,z-.31,{c:'#23123c',n:8,s:[1,1.25,.6]});b.ball(.026,s*.13+.025,.855,z-.355,{c:'#ffffff',glow:true});b.ball(.045,s*.22,.72,z-.27,{c:'#ff7d8c',s:[1.2,.7,.5]})}
 b.bar([[-.055,.715,z-.335],[0,.69,z-.35],[.055,.715,z-.335]],.014,{c:'#5a1a34',n:4})
 for(const s of [-1,1])b.ball(.085,s*.31,.74,z-.2,{c:skin})
 b.ball(.12,0,-.08,0,{c:'#ffe9a8',glow:true,gem:true,s:[1,1.7,1]});b.cyl(.07,.08,0,.03,0,{c:GOLD})
}

// ---------------------------------------------------------------- Tidekeeper
function tidekeeper(){
 const water=gemMaterial({flow:true,opacity:.93,rim:.75}),thin=gemMaterial({flow:true,opacity:.62,rim:.9}),crystal=gemMaterial({rim:.42})
 // Two ribbons climb and cross under the chin. An opal seed floats between them.
 const G=nest('tide-body'),bodyGem=new Gem()
 for(const s of [0,1]){
   const n=34,pts=[]
   for(let i=0;i<=n;i++){
     const t=i/n,y=lerp(.72,7.15,t),a=PI*s+rad(200)+t*tau*1.02
     const r=key([[0,3.1],[.18,2.1],[.42,1.55],[.62,1.18],[.8,1.5],[1,1.9]],t),w=key([[0,1.9],[.2,2.05],[.5,1.75],[.8,1.7],[1,2.3]],t),th=key([[0,.5],[.3,.62],[1,.7]],t)
     // the face of the ribbon looks out from the axis; its width leans with the climb
     const out=[cos(a),0,sin(a)],tan=[-sin(a)*r*1.0,6.43/6.4*1,cos(a)*r*1.0]
     const side=new T.Vector3(...out).cross(new T.Vector3(...tan)).normalize()
     pts.push({p:[r*cos(a),y,27.55+r*sin(a)*.86],w,th,side:[side.x,side.y,side.z]})
   }
   const rows=ribbon(bodyGem,pts,{seed:s+1,tone:t=>key([[0,.78],[.15,.6],[.5,.46],[.8,.3],[1,.14]],t)})
   const b=builder();for(const e of [0,4])b.bar(rows.filter((_,i)=>i%2===0).map(r=>r.v[e]),.028,{c:'#d8fbff',glow:true,n:4,seg:34});put(G,b,{name:'water-lip'})
 }
 G.add(bodyGem.mesh(water,'water'))
 {const b=builder(),c=[0,3.85,27.5]
  b.lathe([[0,0],[.42,.62],[.5,.95],[.3,1.4],[0,1.75]],c[0],c[1]-.9,c[2],{n:7,c:['#4fe3e6','#f2fffb'],glow:true});b.ring(.78,.035,c[0],c[1],c[2],{c:GOLD,n:24,rx:PI/2});b.ring(.95,.022,c[0],c[1],c[2],{c:'#fff0b8',glow:true,n:24,rx:.5,ry:.4})
  // drops that rise off the climb
  for(let i=0;i<26;i++){const a=hash(i)*tau,r=1.9+hash(i,2)*2.1,y=1.3+hash(i,3)*5;if(sin(a)<-.2&&y>4.6)continue;const q=.05+.13*hash(i,4)**2;b.ball(q,r*cos(a),y,27.6+r*sin(a),{c:hash(i,5)>.6?'#eaffff':'#6fe6f4',glow:true,s:[1,1.35,1],detail:1})}
  // foam where the water leaves the pool
  for(let i=0;i<34;i++){const a=tau*i/34,k=i%2?0:PI,r=.45+.7*hash(i,6),base=k+rad(200);b.ball(.14+.16*hash(i,7),3.1*cos(base)+r*cos(a),.82,27.55+2.66*sin(base)+r*sin(a),{c:i%3?'#c8fbff':'#ffffff',glow:true,s:[1.3,.55,1.3],detail:0})}
  put(G,b,{name:'opal'})}
 // The giving arm: one long sheet from under the chin to an open hand. Three fingers curl up behind the boat.
 const A=nest('tide-arm'),armGem=new Gem(),up=[0,1,0]
 const armPts=smooth([[1.1,6.2,26.4],[2.3,5.6,25.3],[3.5,5.3,24],[4.7,5.55,22.9],[5.6,5.85,22.35]],16)
 ribbon(armGem,armPts.map((p,i)=>{const t=i/16;return {p,w:key([[0,1.2],[.4,1.35],[.75,1.1],[1,1.7]],t),th:.36,side:[lerp(-.35,.45,t),lerp(.9,.12,t),lerp(-.1,.85,t)]}}),{seed:5,tone:t=>key([[0,.26],[.5,.5],[1,.68]],t)})
 for(const [i,tip] of [[[5.3,5.85,22.9],[6.4,6.0,23.6],[7.3,6.6,23.9],[7.5,7.35,23.75]],[[5.6,5.85,22.4],[6.9,5.85,22.5],[8.05,6.4,22.5],[8.5,7.2,22.35]],[[5.3,5.85,21.95],[6.3,5.8,21.35],[7.3,6.15,20.95],[7.9,6.75,20.7]]].entries()){
   const P=smooth(tip,10);ribbon(armGem,P.map((p,j)=>({p,w:key([[0,.95],[.5,.72],[.85,.42],[1,.06]],j/10),th:lerp(.3,.08,j/10),side:[i===0?-.5:i===2?.5:0,.1,1]})),{seed:8+i,tone:t=>.62+.25*t})
   const b=builder();b.bar(P.map(([x,y,z])=>[x,y+.17*(1-P.indexOf(P[0])),z]).slice(1),t=>.03*(1-t*.6),{c:GOLD,n:4,seg:14});put(A,b,{name:'finger-line'})
 }
 A.add(armGem.mesh(water,'water'))
 {const b=builder();b.bar(armPts.map(([x,y,z],i)=>[x,y+lerp(.62,.2,i/16),z-lerp(.1,.75,i/16)]),.03,{c:GOLD,n:5,seg:24});put(A,b,{name:'arm-line'})
  const boatG=new T.Group();boatG.name='gift-boat';boatG.userData.moving=true;boatG.position.copy(V(6.35,6.12,22.35));boatG.rotation.y=.18;A.add(boatG);const h=builder();boat(h,0,true);h.ring(1.1,.02,0,.35,0,{c:'#fff2c0',glow:true,rx:PI/2,n:28});put(boatG,h,{name:'gift-boat'})}
 // The other arm trails like a fin and ends in a curl.
 const F=nest('tide-fin'),finGem=new Gem()
 const fp=smooth([[-1.1,6.1,26.4],[-2.6,5.4,25.6],[-3.9,4.6,24.9],[-5.2,4.5,24.3],[-6.3,5.2,24.1],[-6.8,6,24.3]],20)
 ribbon(finGem,fp.map((p,i)=>{const t=i/20;return {p,w:key([[0,1.2],[.35,1.5],[.7,1.05],[1,.08]],t),th:lerp(.34,.08,t),side:[-.2,.95,-.25+.4*t]}}),{seed:15,tone:t=>.28+.5*t})
 F.add(finGem.mesh(water,'water'));{const b=builder();b.bar(fp.map(([x,y,z],i)=>[x,y+key([[0,.58],[.35,.72],[.7,.5],[1,.04]],i/20),z]),.028,{c:GOLD,n:5,seg:26});put(F,b,{name:'fin-line'})}

 // Head: one cut sapphire, wider than tall, drawn to a point at each cheek.
 const H=nest('tide-head'),hg=new Gem(),ico=new T.IcosahedronGeometry(1,3),P=ico.attributes.position,vv=[]
 for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const ax=Math.abs(x),h=hash(Math.round(x*50)+91*Math.round(y*50),Math.round(z*50))-.5
   const pinch=1-.5*Math.pow(ax,2.6);vv.push([4.45*Math.sign(x)*Math.pow(ax,.94)*(1+h*.03),8.62+(y>0?2.75:2.5)*y*pinch*(1+h*.06)+.35*ax*ax,27.75-(z>0?2.98:3.2)*z*(1-.32*ax*ax)*(1+h*.05)])}
 for(let i=0;i<vv.length;i+=3)hg.tri(vv[i],vv[i+1],vv[i+2],(n,p,h)=>ramp(COBALT,.2+.34*Math.max(0,n.dot(LIGHT))+.12*Math.max(0,n.y)+(h-.5)*.24+(p.y<7.4?-.1:0)))
 H.add(hg.mesh(crystal,'crystal'))
 const b=builder()
 for(const s of [-1,1]){
   const x=s*1.62
   // amber eyes set in a dark socket: rings of cut gold round a deep pupil
   b.ball(1.42,x,8.67,24.98,{c:'#160c3a',n:24,s:[1,1.04,.5]})
   b.ring(1.36,.03,x,8.67,24.5,{c:GOLD,n:32,m:5,s:[1,1.04,1]})
   const dome=(r,z0,dz,n,inks,k)=>{const R=[1,.8,.58,.3,0],pt=(q,a)=>[x+r*q*cos(a),8.67+r*1.04*q*sin(a),z0-dz*Math.sqrt(1-q*q*.98)]
     for(let i=0;i<4;i++)for(let j=0;j<n;j++){const a0=tau*(j+i*.5)/n,a1=tau*(j+1+i*.5)/n,m=(a0+a1)/2,cc=inks[Math.min(3,Math.floor(hash(i*31+j,k)*1.6)+i)]
       const shade=mix(cc,'#8a3a08',clamp(.42*Math.max(0,sin(m))+(i===0?.1:0)))
       b.tri(pt(R[i],a0),pt(R[i],a1),pt(R[i+1],m),{c:shade,glow:true});b.tri(pt(R[i+1],m-tau/n),pt(R[i],a0),pt(R[i+1],m),{c:mix(shade,'#fff0a0',.12),glow:true})}}
   dome(1.27,24.56,.42,22,['#f08a1c','#ffa826','#ffc23a','#ffdc68'],s+2)
   // heavy upper lid and brow facets, a cheek blush and coral feelers
   for(let i=0;i<6;i++){const a0=rad(28+i*20.6),a1=rad(48.6+i*20.6),q=(r,a,z)=>[x+r*cos(a),8.67+r*1.04*sin(a),z];const c1=rgb(COBALT[2+i%2]);b.tri(q(1.6,a0,24.72),q(1.6,a1,24.72),q(1.2,(a0+a1)/2,24.1),{c:'#'+c1.getHexString()});b.tri(q(1.2,a0-rad(10.3),24.1),q(1.6,a0,24.72),q(1.2,(a0+a1)/2,24.1),{c:'#1d1f9a'})}
   b.ball(.24,s*3.12,7.72,25.42,{c:'#8f7dff',glow:true,s:[1.5,.8,.4]})
   // gold and water crescents that float beside the cheeks
   for(const [i,R,w,c,dz] of [[0,2.05,.46,GOLD,0],[1,1.72,.4,'#49b8f5',.25]]){
     const K=9,arc=j=>rad(-58+j*116/K),mid=[s*(3.95+i*.05),9.05-i*.35,27.35+dz],o=(j,q)=>[mid[0]+s*(R*q*cos(arc(j))),mid[1]+R*1.15*q*sin(arc(j)),mid[2]+.3*sin(arc(j))]
     for(let j=0;j<K;j++){const wq=u=>1-w/R*sin(PI*clamp(u/K,.02,.98)),t=(a,q,z)=>{const p=o(a,q);return [p[0],p[1],p[2]+z]}
       const c0=mix(c,'#fff2c8',hash(j,i)*.45),c1=mix(c,i?'#1b2f9e':BRONZE,.35+hash(j,i+5)*.3)
       for(const [p0,p1,p2,cc] of [[t(j,1,0),t(j+1,1,0),t(j+1,wq(j+1),0),c0],[t(j,1,0),t(j+1,wq(j+1),0),t(j,wq(j),0),mix(c0,c1,.4)],[t(j,1,0),t(j+1,1,0),t((2*j+1)/2,(1+wq(j+.5))/2,-.22),c1]]){b.tri(p0,p1,p2,{c:cc,glow:true});b.tri(p0,p2,p1,{c:cc,glow:true})}}
   }
   for(let i=0;i<3;i++){const X=s*(2.9+i*.62),y=10.35-i*.5;b.bar([[X,y,27.6],[X+s*.35,y+.75,27.5],[X+s*.3,y+1.25,27.45]],t=>.1-.06*t,{c:'#ff6a5c',n:5,seg:6});b.bar([[X+s*.3,y+.55,27.5],[X+s*.75,y+.85,27.45]],t=>.07-.04*t,{c:'#ff8a70',n:5,seg:4});b.ball(.09,X+s*.3,y+1.3,27.45,{c:'#ffd9b0',glow:true})}
 }
 // open smile
 {const m=(x,y,z)=>[x,y,z],top=[[-.78,6.98],[-.4,6.82],[0,6.76],[.4,6.82],[.78,6.98]],bot=[[-.78,6.98],[-.5,6.5],[0,6.26],[.5,6.5],[.78,6.98]]
  const zf=x=>25.02+.16*x*x
  for(let i=0;i<4;i++){for(const f of [[m(...top[i],zf(top[i][0])),m(...top[i+1],zf(top[i+1][0])),m(...bot[i+1],zf(bot[i+1][0])+.16)],[m(...top[i],zf(top[i][0])),m(...bot[i+1],zf(bot[i+1][0])+.16),m(...bot[i],zf(bot[i][0])+.16)]]){b.tri(...f,{c:'#35104a',glow:true});b.tri(f[0],f[2],f[1],{c:'#35104a',glow:true})}}
  b.ball(.34,0,6.5,25.1,{c:'#ff6f8d',glow:true,s:[1.2,.62,.35]});b.bar(top.map(([x,y])=>[x,y+.02,zf(x)-.02]),.035,{c:'#8fd6ff',glow:true,n:5,seg:10})}
 // brow gem and a small crown of water flames
 b.ball(.36,0,10.05,25.35,{c:'#fff0b0',gem:true,glow:true,s:[1,1.4,.6]});b.ring(.5,.05,0,10.05,25.5,{c:GOLD,n:8,s:[1,1.35,1]})
 for(const [x,h,z,c] of [[0,2.3,27.2,'#5fd8f8'],[-.75,1.8,27.3,'#3a86f4'],[.75,1.8,27.3,'#3a86f4'],[-1.5,1.35,27.5,'#7ff0e4'],[1.5,1.35,27.5,'#7ff0e4']])b.lathe([[.34,0],[.42,h*.25],[.2,h*.7],[0,h]],x,10.7-Math.abs(x)*.16,z,{n:5,c:[mix(c,'#1d1f9a',.5),c],glow:true,rz:-x*.28})
 // From the north balconies the back of the head shows a whirlpool: three arms of light turning into a pearl.
 {const on=(x,y,o=.05)=>[x,y,27.75+3.2*Math.sqrt(Math.max(.02,1-(x/4.25)**2-((y-8.62)/2.6)**2))+o]
  for(let k=0;k<3;k++){const P=Array.from({length:16},(_,i)=>{const t=i/15,r=.42+1.75*t,a=k*tau/3+t*4.4;return on(r*1.3*cos(a),8.72+r*.92*sin(a))});b.bar(P,t=>.13-.09*t,{c:['#7ff0ea','#e9b85c','#58b4ff'][k],n:5,seg:30,glow:k!==1});for(const i of [5,8,11,14])b.ball(.1,...on(P[i][0]*1.12,8.72+(P[i][1]-8.72)*1.12),{c:'#ffe9a8',gem:true,glow:true})}
  b.ball(.34,...on(0,8.72,-.02),{c:'#eafffb',glow:true,gem:true});b.bar(Array.from({length:17},(_,i)=>on(.48*cos(i*PI/8),8.72+.46*sin(i*PI/8))),.05,{c:GOLD,n:5,seg:24})
  for(const s of [-1,1])for(let i=0;i<5;i++){const x=s*(1.5+i*.45),p=on(x,10.2-i*.42),q=on(x+s*.5,9.35-i*.36,.42);b.bar([p,[(p[0]+q[0])/2,(p[1]+q[1])/2+.12,(p[2]+q[2])/2+.25],q],t=>.13-.1*t,{c:i%2?'#49b8f5':'#2f7be0',n:5,seg:6})}}
 put(H,b,{name:'face'})
 const E=nest('tide-pupils'),e=builder()
 for(const s of [-1,1]){const x=s*1.62
   e.ball(.8,x+.14,8.6,24.16,{c:'#120824',n:18,s:[.86,1.12,.24]});e.ball(.24,x+.15,8.9,23.74,{c:'#fffbf0',n:12,s:[1,1.25,.6],glow:true});e.ball(.1,x-.28,8.2,23.9,{c:'#ffe3a0',n:8,glow:true})}
 put(E,e,{name:'pupils'})
 // Fronds of sheer water sweep back from the crown.
 const fr=new Gem()
 for(const s of [-1,1])for(let i=0;i<4;i++){
   const p0=[s*(1.6+i*.55),10.7-i*.55,28.6],l=3.4-i*.35,a=rad(62-i*24),p=smooth([p0,[p0[0]+s*cos(a)*l*.4,p0[1]+sin(a)*l*.42,29.3+i*.1],[p0[0]+s*cos(a-.3)*l*.95,p0[1]+sin(a-.3)*l*.86,29.7],[p0[0]+s*cos(a-.7)*l*1.35,p0[1]+sin(a-.75)*l*1.05-.1,29.6]],9)
   ribbon(fr,p.map((q,j)=>({p:q,w:key([[0,.3],[.45,1.25-i*.1],[.8,.8],[1,.05]],j/9),th:.1,side:[-sin(a)*s,cos(a),.15]})),{seed:30+i+s,tone:t=>.4+.4*t+(i%2)*.06})
   const l1=builder();l1.bar(p.map(([x,y,z])=>[x,y,z-.07]),t=>.045-.03*t,{c:GOLD,n:4,seg:12});put(H,l1,{name:'frond-rib'})
 }
 H.add(fr.mesh(thin,'frond'))
 // The halo behind it carries six pips. Five are lit; the sixth waits.
 {const h=builder();h.ring(5.55,.13,0,8.7,29.9,{c:['#a86a1f','#ffd06a'],n:64,m:6});h.ring(5.28,.04,0,8.7,29.8,{c:'#ffe9a0',glow:true,n:64,m:5})
  for(let i=0;i<24;i++){const a=tau*i/24;if(i%4)h.ball(.1,5.55*cos(a),8.7+5.55*sin(a),29.72,{c:'#ffe184',glow:true,gem:true})}
  for(let i=0;i<6;i++){const a=PI/2-tau*i/6+rad(30);h.ball(.32,5.55*cos(a),8.7+5.55*sin(a),29.7,{c:i===1?'#4a3a68':'#ffe9a8',glow:i!==1,gem:true,s:[1,1.4,.6]});h.ring(.42,.05,5.55*cos(a),8.7+5.55*sin(a),29.7,{c:GOLD,n:8})}
  put(ctx.group(SEAT),h,{name:'halo'})}
 // Five boats ride a ring of water. The sixth place, under the open hand, stays empty.
 const O=nest('tide-boats');O.position.copy(V(0,0,CZ))
 const rg=new Gem(),N=72,R=7.6,Y=a=>3.2+.16*sin(3*a)
 {const pts=[];for(let i=0;i<=N;i++){const a=tau*i/N;pts.push({p:[R*cos(a),Y(a),R*sin(a)],w:1.25,th:.2,side:[cos(a),0,sin(a)]})}ribbon(rg,pts,{seed:50,tone:()=>.62})}
 O.add(rg.mesh(thin,'orbit-water'))
 {const o=builder();for(const q of [-.66,.66])o.bar(Array.from({length:48},(_,i)=>{const a=tau*i/48;return [(R+q)*cos(a),Y(a)+.04,(R+q)*sin(a)]}),.032,{c:GOLD,n:5,seg:96,closed:true})
  for(let i=0;i<48;i++){const a=tau*(i+.5)/48;o.ball(.05,(R+.66)*cos(a),Y(a)-.1,(R+.66)*sin(a),{c:'#fff0b8',glow:true})}
  for(let i=0;i<6;i++){const a=rad(312)-tau*i/6;if(i===0){o.ring(.9,.05,R*cos(a),Y(a)+.2,R*sin(a),{c:'#fff3c4',glow:true,rx:PI/2,n:28,s:[1.35,1,1]});for(let j=0;j<8;j++){const q=tau*j/8;o.ball(.07,R*cos(a)+1.1*cos(q),Y(a)+.2,R*sin(a)+.85*sin(q),{c:'#ffe49a',glow:true,gem:true})}continue}
   // each boat its own group, hung at its waterline, so park/moves.mjs can bob it
      const q=builder(),p=V(R*cos(a),Y(a),R*sin(a)),ride=new T.Group(),hull=new T.Group();ride.name='orbit-boat';ride.position.copy(p);hull.position.copy(p).negate();ride.add(hull);O.add(ride)
      q.at(R*cos(a),Y(a)+.06,R*sin(a),-(a+PI/2)+PI,()=>boat(q,i),.86);put(hull,q,{name:'boats'})}
  put(O,o,{name:'boats'})}
}

// ---------------------------------------------------------------- pool, stream, ring floor
function basin(){
 const b=builder(),n=48
 const wall=(r,y0,y1,c,o={})=>b.lathe([[r,y0],[r+(o.lean||0),y1]],0,0,CZ,{n,c})
 b.lathe([[10.62,.08],[10.62,.16],[10.42,.2]],0,0,CZ,{n,c:GOLD})
 b.lathe([[10.36,.08],[10.36,.4],[10.42,.46],[10.42,.52],[9.42,.52],[9.42,.3],[8.72,.3]],0,0,CZ,{n,c:VIOLET})     // seat rim, then the runnel
 b.lathe([[10.44,.45],[10.47,.5],[10.44,.54]],0,0,CZ,{n,c:GOLD});b.lathe([[9.44,.54],[9.4,.5]],0,0,CZ,{n,c:GOLD})
 b.lathe([[8.72,.3],[8.72,.92],[8.8,1],[8.62,1.06],[8.44,1],[8.44,.7]],0,0,CZ,{n,c:[PLUM,LILAC]});b.lathe([[8.84,.98],[8.84,1.06],[8.6,1.1]],0,0,CZ,{n,c:GOLD})
 // arches of gold and small lit gems round the seat, cushions on top
 for(let i=0;i<48;i++){const a=tau*(i+.5)/48,[x,,z]=at(a,10.4,0);b.at(x,.1,z,PI/2+a,()=>{b.bar([[-.5,0,-.02],[-.42,.2,-.02],[0,.32,-.02],[.42,.2,-.02],[.5,0,-.02]],.022,{c:GOLD,n:4,seg:10});b.ball(.055,0,.13,-.02,{c:i%2?'#ffd27a':SEA,gem:true,glow:true,s:[1,1.4,.6]})})}
 for(let i=0;i<24;i++){if([5,11,17,18].includes(i))continue;const a=tau*(i+.5)/24;for(const k of [-1,0,1]){const [x,,z]=at(a+k*.078,9.93,0);b.chamfer(.72,.09,.66,x,.565,z,{c:k?'#2a8f97':'#3aa9ab',r:.04,ry:PI/2+a+k*.078})}}
 // scalloped lip where the pool spills
 for(let i=0;i<40;i++){const a=tau*i/40,[x,,z]=at(a,8.78,0);b.at(x,.74,z,PI/2+a,()=>{b.slab([[-.5,.2],[.5,.2],[.42,.02],[0,-.16],[-.42,.02]],.06,0,0,-.02,{c:i%2?VIOLET:LILAC});b.ball(.05,0,.02,-.08,{c:GOLD})})}
 // pads and flowers on the water, and six little listeners on the rim
 for(let i=0;i<9;i++){const a=hash(i,40)*tau,r=5.2+hash(i,41)*2.4,[x,,z]=at(a,r,0),q=.42+.3*hash(i,42);b.cyl(q,.05,x,.82,z,{c:i%2?'#c9546f':'#2f9a86',n:9});b.ring(q,.03,x,.845,z,{c:i%2?'#ff9ab6':'#7fdcb0',n:9,rx:PI/2});if(i%2===0)for(let j=0;j<7;j++){const w=tau*j/7;b.ball(.14,x+.12*cos(w),.95,z+.12*sin(w),{c:j%2?'#ffb8d2':'#ff7fae',s:[.6,1.3,.6],rz:-cos(w)*.6,rx:-sin(w)*.6,detail:0})}}
 put(ctx.group(SEAT),b,{ground:false,name:'pool'})
 // Real water: the pool, the runnel it spills into, the spill itself, and four falls from the ring the boats ride.
 const tone='spring',W={group:SEAT,tone}
 ring({...W,y:.8,at:[0,CZ],r0:0,r1:8.46,speed:.3,foam:.5});ring({...W,y:.37,at:[0,CZ],r0:8.74,r1:9.42,speed:.6,foam:.12})
 for(let i=0;i<36;i++){const a=tau*(i+.5)/36,A=at(a,8.84,1.07),B=at(a,9.02,.38);fall({...W,from:A,to:B,w:1.64,speed:1.6,bow:.2})}
 for(const d of [48,132]){const a=rad(d);fall({...W,from:at(a,6.98,3.2),to:at(a,6.5,.82),w:1.2,speed:3})}
}

// ---------------------------------------------------------------- the ramp
// A flat gold strap through points on a rail: it lies in the rail's own plane, seen from both sides.
function strap(b,P,w){const N=P.length-1,q=(i,s)=>{const A=P[Math.max(0,i-1)],B=P[Math.min(N,i+1)],h=Math.hypot(B[0]-A[0],B[2]-A[2]),l=Math.hypot(h,B[1]-A[1]),k=s*w*(B[1]-A[1])/l/(h||1);return [P[i][0]-(B[0]-A[0])*k,P[i][1]+s*w*h/l,P[i][2]-(B[2]-A[2])*k]}
 for(let i=0;i<N;i++)for(const f of [[q(i,-1),q(i+1,-1),q(i+1,1)],[q(i,-1),q(i+1,1),q(i,1)]]){b.tri(...f,{c:GOLD});b.tri(f[0],f[2],f[1],{c:GOLD})}}
// s runs along a radius of 11.2 m; the turn starts at -70 degrees. Every 9.2 m climbs .6 with a flat length at each end.
export const angleOf=s=>rad(-70)+s/11.2, slope=s=>{s=Math.min(s,184);const n=Math.min(19,Math.floor(s/9.2+1e-9)),u=s-9.2*n;return .6*(n+clamp((u-.925)/7.35))}
const END=185.1, GAPS=[[91.075,92.925],[183.075,END]]      // the two landings, where the outer rail stands open
const open=s=>GAPS.some(([a,b])=>s>a+.02&&s<b-.02)
function helix(){
 const b=builder(),g=builder(),path=[],S=[]
 for(let n=0;n<20;n++)for(const [a,z,k] of [[0,.925,2],[.925,8.275,8],[8.275,9.2,2]])for(let i=n||a?1:0;i<=k;i++)S.push(9.2*n+a+(z-a)*i/k)
 S.push(END)
 for(const s of S)path.push([s,...at(angleOf(s),12.5,slope(s))])
 ctx.helix=path
 const q=(p,r,s,u,o)=>{b.tri(p,r,s,o);b.tri(p,s,u,o)}
 for(let i=1;i<S.length;i++){
   const s0=S[i-1],s1=S[i],a0=angleOf(s0),a1=angleOf(s1),y0=slope(s0),y1=slope(s1),am=(a0+a1)/2,clear=sin(am)<-.7&&y0>1.5,flat=Math.abs(y1-y0)<1e-6
   const P=(r,dy)=>[at(a0,r,y0+dy),at(a1,r,y1+dy)]
   const band=(r0,r1,dy,c,B=b,o={})=>{const [A,D]=P(r0,dy),[E,F]=P(r1,dy);B.tri(A,F,D,{c,...o});B.tri(A,E,F,{c,...o})}
   const face=(r,d0,d1,c,out,B=b,o={})=>{const [A,D]=P(r,d0),[E,F]=P(r,d1);if(out){B.tri(A,D,F,{c,...o});B.tri(A,F,E,{c,...o})}else{B.tri(A,F,D,{c,...o});B.tri(A,E,F,{c,...o})}}
   if(clear){ // glass over the arrival view
     for(const B of [g])B.tri(...P(11.1,0),at(a1,13.9,y1),{c:'#8fe9f2',glass:true}),B.tri(at(a0,11.1,y0),at(a1,13.9,y1),at(a0,13.9,y0),{c:'#8fe9f2',glass:true})
     band(13.62,13.9,.01,GOLD);face(13.9,0,-.26,VIOLET,true);face(13.92,-.2,-.26,GOLD,true)
   }else{
     band(11.1,11.34,.012,GOLD);band(11.34,13.66,0,flat?'#8a6fb8':i%2?'#5b4588':'#64509a');band(13.66,13.9,.012,GOLD)
     if(flat)band(11.5,11.62,.016,'#ffe0a0');if(flat)band(13.38,13.5,.016,'#ffe0a0')
     face(13.9,.012,-.34,VIOLET,true);face(13.92,-.27,-.34,GOLD,true);face(11.1,.012,-.34,VIOLET,false);face(11.08,-.27,-.34,GOLD,false);face(11.085,-.1,-.17,'#7ff2ee',false,b,{glow:true})
     // Painted underside: a harlequin of land colours between brass ribs, a star in each length and small lights down both edges.
     const U=(a,r,y)=>at(a,r,y-.34),ym=(y0+y1)/2,low=y0<1.7,hue=[['#45b9b0','#86ecd9'],['#d76a96','#ffa9c0'],['#e39350','#ffd596'],['#8a76d2','#c4b2f4']][Math.floor(i/6)%4]
     const top=U(am,11.62,ym),bot=U(am,13.38,ym),l=U(a0,12.5,y0),r=U(a1,12.5,y1),mid=U(am,12.5,ym-.07)
     if(low){const [A,D]=P(11.1,-.34),[E,F]=P(13.9,-.34);q(A,D,F,E,{c:'#4a3a86'})}else{
       const [A,D]=P(11.1,-.34),[E,F]=P(13.9,-.34),v=i%2?'#6b58b8':'#7c68c4'
       b.tri(A,D,top,{c:'#9a82d8'});b.tri(F,E,bot,{c:'#9a82d8'});for(const t of [[A,top,l],[D,r,top],[F,bot,r],[E,l,bot]])b.tri(...t,{c:v})
       b.tri(l,top,mid,{c:hue[1]});b.tri(top,r,mid,{c:hue[0]});b.tri(r,bot,mid,{c:hue[1]});b.tri(bot,l,mid,{c:hue[0]})
       if(i%2)b.bar([U(a0,11.12,y0-.03),U(a0,11.7,y0-.1),U(a0,13.3,y0-.1),U(a0,13.88,y0-.03)],.05,{c:i%2?GOLD:LILAC,n:4,smooth:false})
       b.ball(.12,...U(am,12.5,ym-.09),{c:'#ffd98c',glow:true,gem:true,s:[1,.7,1]})
       for(const R of [11.28,13.72])b.ball(.05,...U(am,R,ym-.03),{c:'#ffe6a8',glow:true,gem:true})}
   }
   if(y0<1.0&&!clear)for(const [r,o] of [[13.88,true],[11.12,false]]){const A=at(a0,r,y0-.3),D=at(a1,r,y1-.3),E=at(a0,r,.08),F=at(a1,r,.08);o?q(A,D,F,E,{c:VIOLET}):q(A,E,F,D,{c:VIOLET})}
 }
 // rails: a hand rail each side with an arched gold panel in every length
 const rails=(r,out)=>{
   const list=[];let run=[]
   for(const s of S){const cut=out&&open(s);if(cut&&run.length){list.push(run);run=[]}else if(!cut)run.push(s)}
   if(run.length>1)list.push(run)
   for(const R of list){
     const p=(s,h)=>at(angleOf(s),r,slope(s)+h)
     b.bar(R.map(s=>p(s,1.06)),.05,{c:'#c98a3c',n:6,smooth:false});b.bar(R.map(s=>p(s,1.1)),.03,{c:'#ffe3a6',n:4,smooth:false});b.bar(R.map(s=>p(s,.14)),.024,{c:BRONZE,n:3,smooth:false})
     const from=R[0],len=R.at(-1)-R[0],n=Math.max(1,Math.round(len/1.55));
     for(let i=0;i<=n;i++){const s=from+len*i/n,clear=sin(angleOf(s))<-.7&&slope(s)>1.5&&!out,[x,y,z]=p(s,0)
       b.cyl(.036,1.06,x,y+.53,z,{c:clear?'#9adfe6':GOLD,n:6});b.ball(.075,x,y+1.17,z,{c:'#ffe9b0',glow:i%3===0,gem:true})
       if(i<n){const e=from+len*(i+1)/n,sm=u=>lerp(s,e,u),c=(u,h)=>p(sm(u),h)
         if(!clear){b.bar([c(.05,.16),c(.2,.62),c(.5,.92),c(.8,.62),c(.95,.16)],.017,{c:GOLD,n:4,seg:8});strap(b,[c(.22,.16),c(.4,.4),c(.5,.62)],.016);strap(b,[c(.78,.16),c(.6,.4),c(.5,.62)],.016);b.ball(.045,...c(.5,.7),{c:i%2?'#ff8fb0':SEA,gem:true,glow:true})}
         const A=c(0,.16),B=c(1,.16),C=c(1,1.02),D=c(0,1.02);g.tri(A,B,C,{c:'#9fe9f0',glass:true});g.tri(A,C,D,{c:'#9fe9f0',glass:true})}
     }
   }
 }
 rails(11.17,false);rails(13.83,true)
 // The top end is closed by a gate across the ramp; each landing has a brass sill.
 {const a=angleOf(END),y=12;for(const h of [.14,.6,1.06])b.bar([at(a,11.17,y+h),at(a,13.83,y+h)],h>1?.05:.024,{c:h>1?'#c98a3c':BRONZE,n:5,smooth:false});for(let i=0;i<=5;i++){const [x,,z]=at(a,lerp(11.17,13.83,i/5),0);b.cyl(.036,1.06,x,y+.53,z,{c:GOLD,n:6})}b.ball(.16,...at(a,12.5,y+.82),{c:'#ff8fb0',gem:true,glow:true})}
 for(const [s0,s1] of GAPS){const n=6,y=slope(s0+.5);for(let i=0;i<n;i++){const a0=angleOf(lerp(s0,s1,i/n)),a1=angleOf(lerp(s0,s1,(i+1)/n));q(at(a0,13.6,y+.02),at(a0,14.75,y+.082),at(a1,14.75,y+.082),at(a1,13.6,y+.02),{c:i%2?'#e9b85c':'#f3cd7c'});q(at(a0,13.9,y-.34),at(a1,13.9,y-.34),at(a1,14.4,y-.3),at(a0,14.4,y-.3),{c:PLUM})}
   for(const s of [s0,s1]){const a=angleOf(s);b.bar([at(a,13.83,y+1.06),at(a,14.34,y+1.12)],.045,{c:'#c98a3c',n:6});b.bar([at(a,13.83,y+.5),at(a,14.34,y+.55)],.02,{c:BRONZE,n:4});const [x,,z]=at(a,14.34,0);b.cyl(.06,1.3,x,y+.7,z,{c:GOLD,n:8});b.ball(.13,x,y+1.46,z,{c:'#ffe7a0',glow:true,gem:true,s:[1,1.4,1]})}}
 // Station mouth: two shell posts and a first sill
 {const a=angleOf(0);for(const r of [11.1,13.9]){const [x,,z]=at(a-.02,r,0);b.lathe([[.3,.08],[.24,.3],[.12,.6],[.14,1.15],[.24,1.3],[0,1.36]],x,0,z,{n:8,c:[PLUM,LILAC]});b.ball(.2,x,1.55,z,{c:'#ffe9b0',glow:true,gem:true,s:[1,1.5,1]});b.ring(.24,.03,x,1.3,z,{c:GOLD,rx:PI/2,n:10})}}
 put(ctx.group(SEAT),b,{name:'ramp'});put(ctx.group(SEAT),g,{name:'ramp-glass',mats:{glass:clear}})
}

// ---------------------------------------------------------------- planting under the low end of the ramp
export const blades=[] // park/moves-small.mjs rocks these in the air
export function leafBlade(b,p,dir,l,w,c,bend=.5){blades.push({p,l,c,tint:mix(c,'#eafff0',.14)});const dx=cos(dir),dz=sin(dir),q=(t,s)=>[p[0]+dx*l*t+dz*s*w*sin(PI*Math.min(1,t*.95+.05)),p[1]+l*(bend*sin(t*2.2)+.25*t),p[2]+dz*l*t-dx*s*w*sin(PI*Math.min(1,t*.95+.05))]
 const T3=l<.6?[0,.5,1]:[0,.35,.7,1];for(let i=0;i<T3.length-1;i++)for(const s of [-1,1]){const A=q(T3[i],0),B=q(T3[i],s),C=q(T3[i+1],s),D=q(T3[i+1],0),k=s<0?c:mix(c,'#eafff0',.14);for(const f of [[A,B,C],[A,C,D],[A,C,B],[A,D,C]])b.tri(...f,{c:k})}}
export function bell(b,x,y,z,s,c='#ff7fb4'){b.lathe([[0,0],[.1,.05],[.13,.18],[.06,.3],[0,.34]],x,y-.34*s,z,{n:6,c:['#ffd0e2',c],s,glow:true})}
function bed(){
 const b=builder()
 for(let i=0;i<34;i++){
   const s=9.6+i*.66,a=angleOf(s),a1=angleOf(s+.67),top=Math.min(.6,slope(s)-.02-.36+.0)
   if(top<.2)continue
   for(const [r,o] of [[10.98,1],[14.02,0]]){const A=at(a,r,.08),B=at(a1,r,.08),C=at(a1,r,top),D=at(a,r,top);const f=o?[[A,C,B],[A,D,C]]:[[A,B,C],[A,C,D]];for(const t of f)b.tri(...t,{c:i%2?VIOLET:'#574294'})}
   b.tri(at(a,10.98,top),at(a1,14.02,top),at(a1,10.98,top),{c:'#1f5a57'});b.tri(at(a,10.98,top),at(a,14.02,top),at(a1,14.02,top),{c:'#267066'})
   for(const r of [10.98,14.02])b.bar([at(a,r,top),at(a1,r,top)],.035,{c:GOLD,n:4,smooth:false})
   const room=slope(s)-.45-top;if(room<.35)continue
   for(let k=0;k<3;k++){const p=at(a+hash(i,k)*.05,11.35+hash(i,k+5)*2.3,top);leafBlade(b,p,hash(i,k+9)*tau,Math.min(.75,room*.8),.13,['#1f7f83','#3fb7a6','#2a8f74'][k],.6)}
   if(i%2){const p=at(a,11.3+hash(i,20)*2.4,top),h=Math.min(.8,room*.8);b.bar([p,[p[0]+.06,p[1]+h,p[2]]],.015,{c:'#2f8f6a',n:4});bell(b,p[0]+.06,p[1]+h,p[2],.8)}
 }
 put(ctx.group(SEAT),b,{ground:true,name:'under-ramp bed'})
}

// ---------------------------------------------------------------- root columns, vaults, gallery edges
const ROOTS=[7,33,67,97,127,162,187,217,244,307,337]
const LEVEL={0:[.08,5.62],1:[6.08,11.62],2:[12.08,19.55]}
function galleries(){
 for(const [l,[y,top]] of Object.entries(LEVEL)){
   const b=builder(),G=ctx.group(SEAT)
   // Columns: two stems twist up and open into three ribs under the vault.
   ROOTS.forEach((d,i)=>{
     const a=rad(d),[x,,z]=at(a,14.62,0),H=top-y,cap=H-(l==='2'?2.2:1.5)
     b.at(x,y,z,PI/2+a,()=>{
       b.lathe([[.3,0],[.3,.1],[.22,.2],[.17,.42]],0,0,0,{n:8,c:[PLUM,VIOLET]});b.ring(.23,.03,0,.2,0,{c:GOLD,rx:PI/2,n:10})
       for(const s of [0,PI]){const n=9;b.bar(Array.from({length:n},(_,j)=>{const t=j/(n-1),q=s+t*PI*1.5;return [.085*cos(q),.3+t*(cap-.3),.085*sin(q)]}),t=>.115-.035*sin(PI*t),{c:s?'#6b4f9c':'#4c3a78',n:6,seg:14})}
       b.ring(.17,.035,0,cap,0,{c:GOLD,rx:PI/2,n:10});b.ring(.15,.026,0,cap*.5,0,{c:GOLD,rx:PI/2,n:10});b.ball(.13,0,cap+.12,-.05,{c:'#ffdf9a',glow:true,gem:true,s:[1,1.5,1]})
       for(const [dx,dz] of [[-2.6,.5],[2.6,.5],[0,2.7],[-1.7,2.3],[1.7,2.3]])b.bar([[0,cap-.1,0],[dx*.22,cap+(H-cap)*.55,dz*.22],[dx*.6,H-.28,dz*.6],[dx,H-.1,dz]],t=>.12-.06*t,{c:'#4c3a78',n:5,seg:8})
     })
   })
   if(l!=='0'){
     // Fascia with scallops and lamps, balustrade, flower boxes. The landings stay open.
     const fy=y-.08,seg=66,gaps=l==='1'?GAPS[0]:GAPS[1],g0=((angleOf(gaps[0])%tau)+tau)%tau,g1=((angleOf(gaps[1])%tau)+tau)%tau,within=(a,m=0)=>a>g0-m&&a<g1+m
     const gl=builder()
     for(let i=0;i<seg;i++){
       const a0=tau*i/seg,a1=tau*(i+1)/seg,am=(a0+a1)/2
       const strip=(r0,h0,r1,h1,c,o={})=>{const A=at(a0,r0,fy+h0),B=at(a1,r0,fy+h0),C=at(a1,r1,fy+h1),D=at(a0,r1,fy+h1);for(const f of [[A,C,B],[A,D,C]])b.tri(...f,{c,...o}),b.tri(f[0],f[2],f[1],{c,...o})}
       strip(14.18,.085,14.18,-.5,i%2?VIOLET:'#5a4490');strip(14.15,.09,14.15,-.02,GOLD);strip(14.15,-.42,14.15,-.5,GOLD);strip(14.18,-.5,14.75,-.36,PLUM);strip(14.17,-.14,14.17,-.18,'#8ff3ee',{glow:true});strip(14.17,.084,14.24,.086,GOLD);strip(14.24,.084,14.6,.086,i%2?'#4a3872':'#584389');strip(14.52,.088,14.6,.088,GOLD)
       const [x,,z]=at(am,14.12,0);if(!within(am,.03))b.at(x,fy-.5,z,PI/2+am+PI,()=>{for(const [P,Q,R] of [[[-.66,.1],[.66,.1],[.5,-.08]],[[-.66,.1],[.5,-.08],[-.5,-.08]],[[-.5,-.08],[.5,-.08],[0,-.24]]]){const f=[P,Q,R].map(q=>[...q,0]),c={c:i%2?LILAC:'#5a4490'};b.tri(...f,c);b.tri(f[0],f[2],f[1],c)};b.ball(.06,0,-.27,0,{c:'#ffe2a0',glow:true,gem:true})})
       // balustrade, in lengths that end at the landing posts
       const m=.012;if(within(am,m))continue
       const r=14.34,p=(a,h)=>at(a,r,y+h),c=(u,h)=>p(lerp(a0,a1,u),h)
       b.bar([p(a0,1.12),p(a1,1.12)],.052,{c:'#c98a3c',n:6,smooth:false});b.bar([p(a0,1.165),p(a1,1.165)],.03,{c:'#ffe3a6',n:4,smooth:false});b.bar([p(a0,.12),p(a1,.12)],.024,{c:BRONZE,n:4,smooth:false})
       b.cyl(.04,1.12,...p(a0,.56),{c:GOLD,n:6});b.ball(.075,...p(a0,1.25),{c:'#ffe9b0',glow:i%2===0,gem:true})
       b.bar([c(.04,.14),c(.18,.66),c(.5,.98),c(.82,.66),c(.96,.14)],.019,{c:GOLD,n:4,seg:8});strap(b,[c(.25,.14),c(.42,.4),c(.5,.66)],.016);strap(b,[c(.75,.14),c(.58,.4),c(.5,.66)],.016);b.ball(.055,...c(.5,.75),{c:i%3?SEA:'#ff8fb0',gem:true,glow:true})
       const A=c(0,.14),B=c(1,.14),C=c(1,1.08),D=c(0,1.08);gl.tri(A,B,C,{c:'#a9ecf4',glass:true});gl.tri(A,C,D,{c:'#a9ecf4',glass:true})
       // hanging gardens in groups of three, never over the arrival rays or a landing
       const near=d=>Math.abs(((am*180/PI-d+540)%360)-180)
       if(i%6<3&&sin(am)>-.93&&!within(am,.16)){
         const base=at(am,14.02,fy-.02);b.box(1.1,.2,.26,base[0],base[1],base[2],{c:['#573a82','#7a58ad'],r:.04,ry:PI/2+am})
         for(let k=0;k<5;k++){const q=lerp(a0,a1,.12+k*.19),pr=at(q,13.98+.1*hash(i,k),fy+.1);b.ball(.13+.06*hash(k,i),pr[0],pr[1]+.02,pr[2],{c:['#2a8f74','#1f7f83','#47a868'][k%3],s:[1.2,.8,1.1],detail:0});b.ball(.075,pr[0],pr[1]+.12,pr[2],{c:['#ff9ac2','#ffd0e6','#ff6f9f'][k%3],gem:true,s:1.2,glow:k%2===0})
           const L=.5+.9*hash(i,k+30),ro=13.93;for(let v=0;v<Math.ceil(L/.22);v++){const pv=at(q+.004*sin(v*1.7),ro,fy-.05-v*.22);b.ball(.085-.006*v,...pv,{c:v%3===2?'#ff8fbe':v%2?'#2a8f74':'#3fb07c',s:[1.05,1.45,.6],gem:true})}}
       }
     }
     put(G,gl,{name:'gallery-glass',mats:{glass:clear}})
   }
   put(G,b,{name:'gallery'+l})
 }
}
// ---------------------------------------------------------------- the village in the eye of the dome
function village(){
 const G=nest('village'),b=builder(),R=6
 const roofs=['#42a8b2','#f2748f','#8a6bd0','#ffb23c','#66c8c9','#ff8a6b']
 const isle=(x,y,z,r,k)=>{
   b.lathe([[0,-r*1.15],[r*.28,-r*.8],[r*.62,-r*.42],[r*.95,-r*.12],[r,0],[r*.94,.1]],x,y,z,{n:9,c:['#2a1745','#6d4896']});b.lathe([[r*.97,.02],[r*.9,.2],[0,.28]],x,y,z,{n:9,c:['#2f8f6a','#8fd46c']})
   for(let i=0;i<3;i++){const a=hash(k,i)*tau;b.ball(r*.13,x+cos(a)*r*.6,y-r*.45,z+sin(a)*r*.6,{c:['#c98bff','#6ff0ff'][i%2],gem:true,glow:true,s:[.8,1.7,.8]})}
 }
 const house=(x,y,z,s,ry,k)=>b.at(x,y,z,ry,()=>{b.chamfer(.9,.95,.8,0,.47,0,{c:['#e3bd8a','#fbe6bd'],r:.06});b.lathe([[.78,0],[.6,.22],[.26,.85],[.1,1.25],[0,1.5]],0,.92,0,{n:8,c:[mix(roofs[k%6],'#2a1745',.3),roofs[k%6]]});b.ring(.76,.03,0,.95,0,{c:GOLD,rx:PI/2,n:8});for(const sx of [-.23,.23])b.slab([[-.1,0],[.1,0],[.1,.24],[0,.36],[-.1,.24]],.04,sx,.38,-.41,{c:'#ffdf7a',glow:true});b.slab([[-.1,0],[.1,0],[.1,.24],[0,.36],[-.1,.24]],.04,0,.38,.41,{c:'#ffdf7a',glow:true});b.ball(.07,0,2.48,0,{c:'#fff0b0',glow:true})},s)
 const tree=(x,y,z,s,k)=>{b.bar([[x,y,z],[x+.06*s,y+.5*s,z],[x-.04*s,y+.9*s,z]],t=>.07*s*(1-.5*t),{c:'#6a4058',n:5,seg:4});for(let i=0;i<4;i++){const a=tau*i/4+k;b.ball(.34*s,x+cos(a)*.24*s,y+(1.05+.16*(i%2))*s,z+sin(a)*.24*s,{c:k%2?['#ff7fb4','#ffb4d2'][i%2]:['#3bb7b0','#8fe8d2'][i%2],s:[1,.75,1],detail:0})}}
 const isles=[]
 for(let i=0;i<9;i++){const a=tau*(i+.25)/9,y=15.2+.6*sin(3*a+1),r=1.5+.45*hash(i,60),x=R*cos(a),z=CZ+R*sin(a);isles.push([x,y,z,r]);isle(x,y,z,r,i);house(x+.35*cos(a),y+.24,z+.35*sin(a),.78+.2*hash(i,61),PI/2+a+PI,i);if(i%2)house(x-sin(a)*.95,y+.2,z+cos(a)*.95,.52,a,i+2);tree(x+sin(a)*.95,y+.22,z-cos(a)*.95,.95,i);tree(x-sin(a)*.4-cos(a)*.7,y+.24,z+cos(a)*.4-sin(a)*.7,.6,i+1)
   b.bar([[x,y-r*1.1,z],[x,y-r*1.1-.7,z]],.012,{c:GOLD,n:4});b.ball(.13,x,y-r*1.1-.85,z,{c:'#ffe58c',glow:true,s:[1,1.3,1]})}
 // rope bridges with lamps; one gap where the sixth boat would land
 isles.forEach(([x,y,z,r],i)=>{if(i===6)return;const [u,v,w,q]=isles[(i+1)%9],d=Math.hypot(u-x,w-z),A=[lerp(x,u,r/d*.9),y+.3,lerp(z,w,r/d*.9)],B=[lerp(u,x,q/d*.9),v+.3,lerp(w,z,q/d*.9)];for(const h of [0,.32]){const M=[(A[0]+B[0])/2,(A[1]+B[1])/2-.3+h,(A[2]+B[2])/2];b.bar([[A[0],A[1]+h,A[2]],M,[B[0],B[1]+h,B[2]]],h?.014:.05,{c:h?GOLD:'#8a5a3a',n:4,seg:8});if(h)b.ball(.06,...M,{c:'#ffe58c',glow:true})}})
 put(G,b,{name:'village'})
 // thin falls drop from three islands
 for(const i of [1,4,7]){const [x,y,z,r]=isles[i],a=Math.atan2(z-CZ,x);fall({group:SEAT,tone:'spring',from:[x-cos(a)*r*.9,y+.16,z-sin(a)*r*.9],to:[x-cos(a)*(r+.25),y-2.7,z-sin(a)*(r+.25)],w:.45,speed:3.4})}
 const m=builder();for(let i=0;i<46;i++){const t=tau*i/46,r=7.6+2.4*hash(i,80);const p=at(t,r,10.6+4*hash(i,81));if(sin(t)<-.4&&p[1]<11.5)continue;m.ball(.07,...p,{c:hash(i,82)>.7?'#9ff4ff':'#fff2c6',glow:true,s:[.8,1.5,.8]})}
 put(nest('motes'),m,{name:'motes'})
}
export function hub(){
 const was=ctx.plan;ctx.plan=true
 const circle=(r,n=64)=>Array.from({length:n},(_,i)=>{const [x,,z]=at(tau*i/n,r,0);return [x,z]})
 pave({land:'tide',level:'0',y:.078,outline:circle(14.25),holes:[circle(10.2)]})
 stream({level:'0',y:.085,path:[[-2.9,13.4],[-2.95,15.2],[-2.5,17.3],[-2.3,18.1]],w:.44})
 basin();helix();bed();galleries();tidekeeper();village()
 ctx.plan=was
}
