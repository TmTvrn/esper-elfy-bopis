// The gate between the lake walk and the doors is a geode cut in two. Coming in, guests pass through the crystal under a hanging
// seed of light; going home they see its polished face. A slow light climbs the crystals, and a hand on a singing stone sends a ring
// through all of them. Drawn in plan metres: x east, y up, z north. It ends short of the fire lane (z -9 to 0), whose crossing is flush.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {define,place,mix,clamp,PI,tau,sin,cos,NORTH,EAST,WEST} from '../core/prop-kit.mjs'
import {RIDGE,mass} from '../core/rock-geometry.mjs'
import {board} from '../style/signage.mjs'
import {time} from '../core/clock.mjs'
import {cross} from '../core/points.mjs'
import {addStillModel,addMovingModel} from '../core/place-model.mjs'
import {randomAt2Offset} from '../core/random.mjs'
import {ramp} from '../core/colors.mjs'
import {LANDS} from '../core/lands.mjs'
const Z0=-12.5,Z1=-9.2,FOOT=.45                                       // back of the lit arch, the cut face, where the curve springs
const BR='#e0a040',BR2='#8a5426',CREAM='#fff1d6',WARM='#ffe6a8',INK='#1d1038'
const AME=['#2a0f5a','#5a2aa6','#8f55e6','#c79bff','#f3e3ff'],ROSE=['#4d0f45','#b02a86','#ff6fb4','#ffc0dc','#fff2f6'],SEA=['#0b3350','#157a8c','#39cfd2','#a5f5ec','#effffb'],HONEY=['#6a2f18','#c9722e','#ffb347','#ffe09a','#fffbe6']
const SEED=[0,3.62,-10.85]                                            // the lamp every facet inside is painted by
const frac=v=>v-Math.floor(v),hexOf=c=>'#'+c.getHexString()
const unit=v=>{const r=Math.hypot(...v)||1;return v.map(q=>q/r)}

// ---- shapes: u runs from the lake (0) to the doors (1), a from east (0) over the top to west (PI)
const cave=(u,a,d=0)=>{const s=Math.pow(sin(PI*clamp(u)),.8);return [(6.36+.55*s+d)*cos(a),FOOT+(3.12+1.3*s+d)*sin(a),Z0+(Z1-Z0)*u]}
const wave=a=>.16*sin(5*a+1)+.09*sin(11*a+2)
const rind=(u,a,d=0)=>{const e=1-(1-Math.min(1,u/.45))**2,w=u>=1?wave(a):wave(a)*u+d;return [(7+2.3*e+w)*cos(a),FOOT+(4+1.2*e+w)*sin(a),Z0+(Z1-Z0)*u]}

// ---- painted crystal: one mesh, three corner colours to a facet, shaded by the hanging seed
function cutter(){
 const p=[],c=[],n=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),L=new T.Vector3()
 const tri=(A,B,C,a,b=a,d=a,flat=0)=>{
  u.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);v.set(C[0]-A[0],C[1]-A[1],C[2]-A[2]);n.crossVectors(u,v).normalize()
  L.set(SEED[0]-(A[0]+B[0]+C[0])/3,SEED[1]-(A[1]+B[1]+C[1])/3,SEED[2]-(A[2]+B[2]+C[2])/3);const far=L.length();L.divideScalar(far||1)
  const lit=flat||(.46+.66*Math.abs(n.dot(L))/(1+far*far*.012)+(randomAt2Offset(p.length,2)-.5)*.12)
  for(const [q,k] of [[A,a],[B,b],[C,d]]){p.push(q[0],q[1],-q[2]);c.push(Math.min(1,k.r*lit),Math.min(1,k.g*lit),Math.min(1,k.b*lit))}
 }
 const quad=(A,B,C,D,a,b=a,c=a,d=a,flat=0)=>{tri(A,B,C,a,b,c,flat);tri(A,C,D,a,c,d,flat)}
 // A pointed prism from its root, foot sunk, dark at the root and pale at the tip.
 const crystal=(root,dir,len,w,pal,k,sides=5)=>{
  const d=unit(dir),a=unit(cross(d,Math.abs(d[1])<.9?[0,1,0]:[1,0,0])),b=cross(d,a),at=(t,x,y)=>[0,1,2].map(j=>root[j]+d[j]*len*t+a[j]*x+b[j]*y)
  const ring=(t,r)=>Array.from({length:sides},(_,i)=>{const q=tau*i/sides+k,e=r*(.8+.4*randomAt2Offset(k+i,4));return at(t,cos(q)*e,sin(q)*e)})
  const foot=ring(-.14,w*.84),top=ring(.62+.18*randomAt2Offset(k,1),w),tip=at(1,(randomAt2Offset(k,7)-.5)*w*.9,(randomAt2Offset(k,8)-.5)*w*.9),lo=ramp(pal,.1),mid=ramp(pal,.44+.22*randomAt2Offset(k,9)),hi=ramp(pal,.98)
  for(let i=0;i<sides;i++){const j=(i+1)%sides;quad(foot[i],foot[j],top[j],top[i],lo,lo,mid,mid);tri(top[i],top[j],tip,mid,mid,hi)}
 }
 return {p,c,tri,quad,crystal,mesh(mat,name){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();const m=new T.Mesh(g,mat);m.name=name;m.userData.plan=true;return m}}
}
const song={uFrom:{value:new T.Vector3(0,1,11)},uSung:{value:-100}}
/** A ring of light leaves this point (plan metres) and runs through the crystals. */
export function sing(x,y,z){song.uFrom.value.set(x,y,-z);song.uSung.value=time.value}
function crystalMaterial(){
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});m.name='geode'
 m.onBeforeCompile=s=>{
  s.uniforms.uTime=time;Object.assign(s.uniforms,song)
  s.vertexShader='varying vec3 vAt;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vAt=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader='uniform float uTime,uSung;uniform vec3 uFrom;varying vec3 vAt;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`#include <opaque_fragment>
  {float deep=smoothstep(9.25,9.6,vAt.z),k=vAt.y*.13+(12.6-vAt.z)*.12,w=fract(k-uTime*.11+.5)-.5,run=exp(-w*w*60.)*deep;
   vec3 cell=vAt*4.5,mid=fract(cell)-.5;float h=fract(sin(dot(floor(cell),vec3(12.9,78.2,37.7)))*43758.5),tw=step(.72,h)*exp(-dot(mid,mid)*90.)*pow(max(0.,sin(uTime*(.7+h)+h*90.)),6.)*deep;
   float ago=uTime-uSung,r=distance(vAt,uFrom)-ago*5.5,ring=exp(-r*r*2.2)*exp(-ago*.42)*step(0.,ago)*step(ago,9.),dusk=0.;
   #if defined(PARK_GLOW)
   dusk=clamp(1.-dot(uPkPaint,vec3(.3333)),0.,1.);
   #endif
   vec3 v=vColor.rgb;gl_FragColor.rgb+=v*v*(dusk*(.25+.75*deep)+run*.65+ring*2.4)+vec3(1.,.93,.85)*tw*1.2;}`)
 }
 m.customProgramCacheKey=()=>'geode'
 return m
}

// ---- the crystal inside
function crystals(c){
 const deep=['#22104a','#4a2392','#7a45cc'],N=46,M=9,at=[]
 for(let j=0;j<=M;j++)at.push(Array.from({length:N+1},(_,i)=>cave((j+(j%M?.62*(randomAt2Offset(i,j+19)-.5):0))/M,PI*(i+(i%N?.6*(randomAt2Offset(i,j+21)-.5):0))/N,(j%M?.2:0)*(randomAt2Offset(i,j+20)-.4))))
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){
  const q=[at[j][i],at[j][i+1],at[j+1][i+1],at[j+1][i]],mid=[0,1,2].map(n=>(q[0][n]+q[1][n]+q[2][n]+q[3][n])/4+(randomAt2Offset(i*7+j,n+24)-.5)*.16),in_=unit([-mid[0],.6-mid[1],0]),h=(.07+.3*randomAt2Offset(i,j+22)**2)*(j&&j<M-1?1:.5),tip=mid.map((v,n)=>v+in_[n]*h)
  const patch=.5+.5*sin(i*.55+j*.8)*sin(i*.21-j*.5+2),pal=patch>.8?ROSE:patch<.17?SEA:null,lo=ramp(pal||deep,.05),hi=ramp(pal||AME,pal?.42:.3+.42*randomAt2Offset(i,j+23))
  for(let k=0;k<4;k++)c.tri(q[k],q[(k+1)%4],tip,lo,lo,hi)
 }
 for(const s of [-1,1])for(let j=0;j<M;j++){const [a,b]=[at[j],at[j+1]].map(q=>q[s>0?0:N]);c.quad(a,b,[b[0],-.05,b[2]],[a[0],-.05,a[2]],ramp(deep,.3))}
 // Clusters over the whole vault. Nobody can touch one: over the walk every point ends 3 m up, at the sides behind the benches.
 let k=0
 for(let i=0;i<104;i++){
  const u=.07+.86*frac(i*.7548777+.2),a=.07+(PI-.14)*frac(i*.6180339),root=cave(u,a,.06),side=Math.abs(cos(a)),crown=1-side
  const inward=unit([-root[0]*.9,.9-root[1],-10.85-root[2]]),big=.4+1.05*randomAt2Offset(i,5)**2,r=randomAt2Offset(i,6),pal=r<.13+.12*crown?ROSE:r>.88-.1*side?SEA:r>.8&&crown>.4?HONEY:AME
  for(let q=0;q<5;q++){
   const j=q?.62:0,dir=unit(inward.map((v,n)=>v+(randomAt2Offset(i*5+q,n+10)-.5)*j*1.5)),from=root.map((v,n)=>v+(q?(randomAt2Offset(i*5+q,n+30)-.5)*.34:0));let len=big*(q?.4+.42*randomAt2Offset(i*5+q,14):1)
   if(dir[1]<0&&Math.abs(from[0]+dir[0]*len)<5.5)len=Math.min(len,(from[1]-3)/-dir[1])
   const reach=Math.abs(from[0])-5.5;if(from[1]<3&&dir[0]*from[0]<0)len=Math.min(len,reach/Math.max(.2,Math.abs(dir[0])))
   if(len>.12)c.crystal(from,dir,len,.04+len*.105,pal,++k)
  }
 }
 // A thicket behind each bench, taller than a guest, growing out of a low bed.
 const bed=['#2b1b45','#4a2f70']
 for(const s of [-1,1]){
  const top=(i,j)=>[s*(5.32+j*.45),j?.2+.2*randomAt2Offset(i,j+40):.05,Z0+.1+i*.394]
  for(let i=0;i<8;i++)for(let j=0;j<3;j++)c.quad(top(i,j),top(i+1,j),top(i+1,j+1),top(i,j+1),ramp(bed,randomAt2Offset(i,j+50)))
  for(let i=0;i<22;i++){const z=Z0+.25+2.8*frac(i*.618+.1),x=5.72+.75*randomAt2Offset(i,s+60),len=.45+1.15*randomAt2Offset(i,s+61),out=.1+.34*randomAt2Offset(i,s+62);c.crystal([s*x,.1,z],[s*out*(x<5.95?.3:1),1,(randomAt2Offset(i,s+63)-.5)*.6],len,.06+len*.1,i%4===1?SEA:i%7===3?ROSE:AME,++k,6)}
 }
}

// ---- the polished face: bands from the crystal (0) out to the rind (1)
const BANDS=[[0,.05,'#fff7ea','#f3dcff'],[.05,.2,'#dcb8ff','#b483e8'],[.2,.41,'#9560d6','#5f37a8'],[.41,.445,'#ffd68a','#ffc05a'],[.445,.62,'#35b9b4','#13737d'],[.62,.655,'#fff3d8','#ffe3b4'],[.655,.82,'#ea9f60','#a9552f'],[.82,.86,'#ffe7bc','#f3c98a'],[.86,1,'#5d3b78','#35214f']]
// from(a), to(a): the two outlines of a face at angle a. Bands are quads between them, a little wavy as agate is.
function agate(c,from,to,a0,a1,n){
 const at=(t,a)=>{const w=t<=0||t>=1?t:t+.016*sin(9*a+t*7)+.011*sin(23*a+t*17),p=from(a),q=to(a);return p.map((v,i)=>v+(q[i]-v)*w)}
 const col=BANDS.map(b=>[new T.Color(b[2]),new T.Color(b[3])])
 BANDS.forEach(([t0,t1],k)=>{for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n;c.quad(at(t0,a),at(t0,b),at(t1,b),at(t1,a),col[k][0],col[k][0],col[k][1],col[k][1],.8+.1*sin(a*3+k)+.05*(randomAt2Offset(i,k+70)-.5))}})
 return at
}
const HALF=[9.02,4.25,-9.34],HR=[1.06,1.62],TILT=.21                  // the smaller slices, one on the back of each standing rock
const half=(s,r,z=0)=>a=>{const x=HR[0]*r*cos(a)*(1+.07*sin(3*a+s)),y=HR[1]*r*sin(a)*(1+.05*sin(4*a));return [s*(HALF[0]+x*cos(TILT)+y*sin(TILT)),HALF[1]-x*sin(TILT)+y*cos(TILT),HALF[2]+z]}
function faces(c){
 const inner=a=>cave(1,a),outer=a=>rind(1,a),at=agate(c,inner,outer,0,PI,56),col=BANDS.map(b=>new T.Color(b[2]))
 // the bands run straight down to the plinth
 for(const a of [0,PI])BANDS.forEach(([t0,t1],k)=>{const p=at(t0,a),q=at(t1,a);c.quad(p,q,[q[0],0,q[2]],[p[0],0,p[2]],col[k],col[k],col[k],col[k],.78)})
 for(const s of [-1,1]){
  agate(c,half(s,.42,-.06),half(s,1),0,tau,30)
  const hole=half(s,.42,-.06),back=half(s,.3,-.3),dark=ramp(AME,.05);for(let i=0;i<14;i++){const a=tau*i/14,b=tau*(i+1)/14;c.quad(hole(a),hole(b),back(b),back(a),ramp(AME,.3),ramp(AME,.3),dark,dark,.8);c.tri(back(a),back(b),[s*HALF[0],HALF[1],HALF[2]-.34],dark,dark,dark,.7)}
  for(let i=0;i<13;i++){const a=i*2.4,r=.3*Math.sqrt(i/13),p=half(s,r,-.3)(a);c.crystal(p,[(randomAt2Offset(i,s+80)-.5)*.9,(randomAt2Offset(i,s+81)-.5)*.9,1],.2+.28*(1-r*2)+.1*randomAt2Offset(i,82),.075,i%5===2?ROSE:i%4===1?SEA:AME,200+i)}
 }
}

// ---- the rough rind, its brass, its green
function rock(b){
 const N=34,M=7,at=[];for(let j=0;j<=M;j++)at.push(Array.from({length:N+1},(_,i)=>rind(j/M,PI*i/N,j===M?0:.5*(randomAt2Offset(i,j+90)-.5))))
 const n=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3()
 const face=(A,B,C,h)=>{u.set(B[0]-A[0],B[1]-A[1],A[2]-B[2]);v.set(C[0]-A[0],C[1]-A[1],A[2]-C[2]);n.crossVectors(u,v).normalize()
  const y=(A[1]+B[1]+C[1])/3+.12*A[0],up=n.y;b.tri(A,B,C,{c:up>.66&&h>.2?mix('#2f7a55','#7cc774',h):hexOf(ramp(RIDGE,.3+.24*up+.24*(randomAt2Offset(Math.floor(y/.36),3)-.5)+(h-.5)*.16))})}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const A=at[j][i],B=at[j][i+1],C=at[j+1][i+1],D=at[j+1][i],h=randomAt2Offset(i,j+95);face(A,C,B,h);face(A,D,C,h*.9+.05)}
 for(const i of [0,N])for(let j=0;j<M;j++){const A=at[j][i],B=at[j+1][i],a=[A[0],-.05,A[2]],d=[B[0],-.05,B[2]];if(i){face(A,d,a,.4);face(A,B,d,.5)}else{face(A,a,d,.4);face(A,d,B,.5)}}
}
// Banded rock over the plain backs of the standing stones beside the gate, as on the hills round the lake.
function flanks(b){
 const n=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3();let k=0
 const g={tri(A,B,C,ink){u.set(B[0]-A[0],B[1]-A[1],A[2]-B[2]);v.set(C[0]-A[0],C[1]-A[1],A[2]-C[2]);n.crossVectors(u,v).normalize();const h=randomAt2Offset(k++,3),y=(A[1]+B[1]+C[1])/3;b.tri(A,B,C,{c:n.y>.7&&h>.35&&y>1?mix('#2f7a55','#7cc774',h):hexOf(ink(n,null,h))})}}
 for(const s of [-1,1]){
  mass(g,[s*10.5,1.5,-12.0],[1.5,3.55,2.4],{seed:11+s,pal:RIDGE,band:.42,detail:3,dip:.1*s,lean:s*.1})
  mass(g,[s*11.7,.5,-11.6],[1.1,1.75,1.7],{seed:17+s,pal:RIDGE,band:.36,detail:3,dip:-.12*s});mass(g,[s*10.7,.6,-15.4],[1.7,2.25,1.5],{seed:23+s,pal:RIDGE,band:.38,detail:3,dip:.16*s})
  mass(g,[s*9.95,.25,-9.95],[.6,.75,.5],{seed:29+s,pal:RIDGE,band:.24,detail:2});mass(g,[s*11.05,.15,-9.8],[.7,.5,.45],{seed:31+s,pal:RIDGE,band:.2,detail:2})
 }
}
// The ends of the two kiosks at the walk: a lit porthole under the day's programme (the board is a sign of the plan), a small awning.
function ends(b){
 for(const s of [-1,1])b.at(s*6.87,0,-17.86,s>0?WEST:EAST,()=>{
  b.box(1.8,3.3,.04,0,1.8,-.01,{c:['#3a1a44','#7a2f5a']});b.chamfer(1.96,.3,.12,0,.15,-.04,{c:[INK,'#4a2f70'],r:.03});b.box(1.96,.04,.06,0,.32,-.08,{c:BR})
  for(const x of [-.93,.93]){b.cyl(.05,3.1,x,1.85,-.05,{c:[BR2,BR],n:8});for(const y of [.42,1.86,3.34])b.lathe([[.05,-.05],[.085,0],[.05,.05]],x,y,-.05,{c:BR,n:8})}
  b.cyl(.44,.02,0,1.18,-.04,{c:'#ffcf7a',glow:true,rx:PI/2,n:20});b.ring(.45,.055,0,1.18,-.05,{c:[BR2,BR],n:20,m:6});for(let i=0;i<8;i++){const a=i*tau/8;b.ball(.036,.45*cos(a),1.18+.45*sin(a),-.1,{c:'#fff2cc',detail:0})}
  b.lathe([[.05,-.3],[.12,-.2],[.13,.02],[.07,.2],[0,.32]],0,1.18,-.1,{c:s>0?['#d43f6b','#ff9a8a']:['#157a80','#8ff5e4'],n:8});for(const x of [-1,1]){const q=[[x*.1,1.04,-.12],[x*.25,.84,-.12],[x*.1,.9,-.12]];b.tri(...q,{c:BR});b.tri(q[0],q[2],q[1],{c:BR})}b.ball(.05,0,1.22,-.2,{c:CREAM,detail:1})
  for(let i=0;i<7;i++){const a=(i-3.5)*.28,q=a+.28,c=i%2?'#ffdf9e':'#eb4d4b';b.tri([a,3.66,-.02],[q,3.66,-.02],[q,3.4,-.42],{c});b.tri([a,3.66,-.02],[q,3.4,-.42],[a,3.4,-.42],{c});b.tri([q,3.66,-.03],[a,3.66,-.03],[a,3.39,-.41],{c:mix(c,INK,.4)});b.tri([q,3.66,-.03],[a,3.39,-.41],[q,3.39,-.41],{c:mix(c,INK,.4)});b.tri([a,3.4,-.42],[q,3.4,-.42],[(a+q)/2,3.22,-.42],{c});b.tri([q,3.4,-.42],[a,3.4,-.42],[(a+q)/2,3.22,-.42],{c:mix(c,INK,.3)});b.ball(.035,(a+q)/2,3.2,-.42,{c:'#fff2cc',glow:true,detail:0})}
  b.bar([[-.99,3.4,-.42],[.99,3.4,-.42]],.03,{c:BR,n:6})
 })
}
function brass(b){
 const line=(t,r,o,n=40)=>{const p=[];for(let i=0;i<=n;i++){const a=PI*i/n,q=cave(1,a),w=rind(1,a);p.push([q[0]+(w[0]-q[0])*t,q[1]+(w[1]-q[1])*t,Z1+.05])}p.unshift([p[0][0],.2,Z1+.05]);p.push([p.at(-1)[0],.2,Z1+.05]);b.bar(p,r,{n:5,smooth:false,...o})}
 line(-.02,.075,{c:'#fff0bd',glow:true});line(.035,.045,{c:BR});line(1.0,.05,{c:[BR2,BR]})
 for(let i=1;i<18;i++){const a=PI*i/18,q=cave(1,a),w=rind(1,a),x=q[0]+(w[0]-q[0])*.31,y=q[1]+(w[1]-q[1])*.31;b.ball(.085,x,y,Z1+.05,{c:i%3?'#fff2cc':'#8ff5e4',glow:true,detail:0});b.ring(.115,.022,x,y,Z1+.03,{c:BR,n:10,m:4})}
 // plinths, with a lamp shell on each foot of the face
 for(const s of [-1,1]){
  b.chamfer(3.1,.2,.2,s*7.85,.1,Z1+.06,{c:[INK,'#4a2f70'],r:.03});b.box(3.1,.035,.05,s*7.85,.215,Z1+.13,{c:BR})
  b.at(s*7.72,1.95,Z1+.04,PI,()=>{b.chamfer(.3,.1,.08,0,-.3,0,{c:BR2,r:.02});for(let i=0;i<7;i++){const a=PI*(.12+.76*i/6);b.slab([[0,-.24],[.42*cos(a)-.06*sin(a),-.24+.62*sin(a)],[.42*cos(a)+.06*sin(a),-.24+.62*sin(a)]],.05,0,0,-.03-.05*sin(a),{c:i%2?WARM:'#fff6dc',glow:true});b.ball(.045,.43*cos(a),-.22+.64*sin(a),-.05,{c:BR,gem:true})}b.ball(.09,0,-.24,-.08,{c:BR,detail:1})})
  const o=half(s,1.03,.05),r=half(s,.42,.04);b.bar(Array.from({length:28},(_,i)=>o(tau*i/28)),.055,{c:[BR2,BR],closed:true,smooth:false,n:5});b.bar(Array.from({length:18},(_,i)=>r(tau*i/18)),.028,{c:'#fff0bd',glow:true,closed:true,smooth:false,n:4})
  for(let i=0;i<4;i++){const p=o(PI/4+i*PI/2);b.ball(.1,p[0],p[1],p[2],{c:BR,gem:true})}
 }
 // the board over the way home
 b.chamfer(5.16,.78,.09,0,4.66,Z1+.07,{c:['#1d1038','#38205e'],r:.03});for(const y of [-1,1])b.box(5.2,.045,.05,0,4.66+y*.36,Z1+.125,{c:BR});for(const x of [-1,1]){b.box(.045,.76,.05,x*2.57,4.66,Z1+.125,{c:BR});b.ball(.17,x*2.72,4.66,Z1+.1,{c:'#8ff5e4',glow:true,gem:true,s:[.8,1.3,.6]});b.ring(.2,.03,x*2.72,4.66,Z1+.08,{c:BR,n:8,m:4,s:[.9,1.4,1]})}
}
function vines(b){
 for(let i=0;i<34;i++){
  const a=.3+(PI-.6)*(i+.5)/34,p=rind(1,a);if(Math.abs(p[0])<3.1)continue
  const len=.35+.85*randomAt2Offset(i,110),n=Math.ceil(len/.13),sway=(randomAt2Offset(i,111)-.5)*.3,at=t=>[p[0]+sway*t*t,p[1]-.02-len*t,Z1+.12+.05*sin(i+t*5)]
  b.bar([at(0),at(.5),at(1)],.012,{c:'#2f7a55',n:3,seg:3})
  for(let j=0;j<n;j++){const q=at((j+.4)/n),s=j%2?1:-1,w=.15-.05*j/n,c=mix('#2f8f62','#9be07a',randomAt2Offset(i,j+112));b.tri([q[0],q[1]+.03,q[2]],[q[0]+s*w*.55,q[1]-.09,q[2]+.03],[q[0]+s*w,q[1]-.02,q[2]],{c});b.tri([q[0],q[1]+.03,q[2]],[q[0]+s*w,q[1]-.02,q[2]],[q[0]+s*w*.55,q[1]-.09,q[2]+.03],{c})}
  if(i%3===0){const q=at(1);b.ball(.065,...q,{c:['#ff8fc0','#ffd9ec'],detail:0});b.ball(.03,q[0],q[1]-.05,q[2],{c:'#fff1b0',glow:true,detail:0})}
 }
}
function seed(b){
 b.cyl(.03,.62,0,.62,0,{c:BR,n:6});b.lathe([[.03,.46],[.26,.4],[.4,.26],[.36,.2],[.12,.28]],0,0,0,{c:[BR2,BR],n:10})
 b.lathe([[0,-.8],[.17,-.66],[.35,-.36],[.36,-.08],[.2,.2],[.05,.28]],0,0,0,{c:['#ffab52','#fff6cf'],n:9,glow:true})
 for(let i=0;i<6;i++){const a=i*tau/6,p=(r,y)=>[r*cos(a),y,r*sin(a)];b.bar([p(.14,.28),p(.36,.12),p(.42,-.14),p(.39,-.42),p(.22,-.72)],.022,{c:BR,n:4,seg:8});b.ball(.045,.22*cos(a),-.73,.22*sin(a),{c:BR,gem:true})}
 b.ring(1.02,.034,0,.1,0,{c:BR,rx:PI/2,n:28,m:5});b.ring(1.02,.016,0,.16,0,{c:'#fff0bd',glow:true,rx:PI/2,n:28,m:4})
 for(let i=0;i<4;i++){const a=i*tau/4+.39;b.bar([[.3*cos(a),.24,.3*sin(a)],[.66*cos(a),.3,.66*sin(a)],[1.02*cos(a),.12,1.02*sin(a)]],.02,{c:BR2,n:5,seg:5})}
 for(let i=0;i<12;i++){const a=i*tau/12,l=[.22,.42,.3][i%3],pal=[AME,SEA,ROSE,HONEY][i%4],x=1.02*cos(a),z=1.02*sin(a);b.bar([[x,.08,z],[x,.08-l,z]],.007,{c:CREAM,n:3});b.lathe([[0,-.3],[.075,-.1],[.06,.05],[0,.1]],x,-l,z,{c:[pal[2],pal[4]],n:5,glow:true})}
}

// ---- underfoot: the crossing of the fire lane, with one petal for every land round the drop
function floor(b){
 const flat=(P,y,c,glow=false)=>{for(let i=2;i<P.length;i++){const [A,B,C]=[P[0],P[i-1],P[i]].map(([x,z])=>[x,y,z]),up=(B[0]-A[0])*(C[2]-A[2])-(B[2]-A[2])*(C[0]-A[0]);up>0?b.tri(A,B,C,{c,glow}):b.tri(A,C,B,{c,glow})}}
 const cx=.1,cz=-4.7,at=(r,a)=>[cx+r*sin(a),cz+r*cos(a)],hoop=(r0,r1,y,c,n=42)=>{for(let i=0;i<n;i++){const a=tau*i/n,q=tau*(i+1)/n;flat([at(r0,a),at(r1,a),at(r1,q),at(r0,q)],y,typeof c==='function'?c(i):c)}}
 hoop(0,2.3,.006,'#241640');hoop(2.2,2.3,.012,BR);hoop(1.86,2.2,.012,i=>i%3?'#3d2a66':'#4b3580');hoop(1.8,1.86,.014,BR)
 Object.keys(LANDS).forEach((k,i,all)=>{const L=LANDS[k],a=tau*i/all.length,w=.19,[p,q,r,s,m]=[at(.62,a),at(1.25,a-w),at(1.76,a),at(1.25,a+w),at(1.2,a)];flat([p,q,m],.012,L.glow);flat([q,r,m],.012,mix(L.pop,'#ffffff',.12));flat([r,s,m],.012,mix(L.pop,INK,.18));flat([s,p,m],.012,mix(L.glow,L.metal[0],.7));flat(Array.from({length:6},(_,j)=>{const t=at(2.03,a);return [t[0]+.07*cos(j*PI/3),t[1]+.07*sin(j*PI/3)]}),.016,CREAM)})
 hoop(.5,.6,.014,BR,28);hoop(0,.5,.012,'#157a80',28);flat([[cx,cz+.4],[cx-.13,cz+.08],[cx-.2,cz-.1],[cx-.13,cz-.27],[cx,cz-.33],[cx+.13,cz-.27],[cx+.2,cz-.1],[cx+.13,cz+.08]],.017,'#a5f5ec',true)
 // the edges of the crossing, and a brass step line where the lane begins and ends
 for(const s of [-1,1]){flat([[s*7.7,-9.15],[s*7.8,-9.15],[s*7.8,-.5],[s*7.7,-.5]],.01,BR);flat([[s*7.52,-9.15],[s*7.62,-9.15],[s*7.62,-.5],[s*7.52,-.5]],.01,'#1f8f98')}
 for(const z of [-9.05,-.62])for(let i=0;i<24;i++){const x=-7.3+i*.635;if(Math.abs(x+3)<.75)continue;flat([[x-.07,z],[x,z-.07],[x+.07,z],[x,z+.07]],.012,i%2?BR:'#8ff5e4')}
}

// ---- things to use: a bench cut from the same stone, and the singing stones (front faces south, as every prop does)
const point=(b,x,y,z,h,r,c,o={})=>b.lathe([[r*.8,0],[r,h*.6],[0,h]],x,y,z,{n:6,c,...o})
define('bench_geode',b=>{
 b.chamfer(2.1,.1,.56,0,.43,-.02,{c:['#6a4596','#a884d6'],r:.035});b.box(2.02,.03,.03,0,.385,-.285,{c:BR})
 for(const x of [-.82,0,.82]){b.chamfer(.34,.38,.42,x,.19,0,{c:[INK,'#4a2f70'],r:.05});b.cyl(.12,.02,x,.2,-.215,{c:x?'#b483e8':'#39cfd2',rx:PI/2,n:10});b.ring(.125,.016,x,.2,-.225,{c:BR,n:12,m:4})}
 for(let i=0;i<11;i++){const x=-.95+i*.19;point(b,x,.4,.24,.36+.34*sin(PI*(i+.5)/11)+.1*(i%2),.085,i%4===2?['#157a8c','#c8fff2']:['#4a2392','#dcb8ff'],{rx:-.16})}
 for(const s of [-1,1])b.bar([[s*1.0,.46,.16],[s*1.02,.68,.08],[s*1.02,.68,-.2],[s*1.0,.46,-.26]],.026,{c:BR,n:6,seg:9})
})
define('songstone',b=>{
 b.lathe([[.26,0],[.27,.08],[.2,.14],[.17,.42],[.24,.5],[.22,.56],[0,.56]],0,0,0,{n:8,c:[INK,'#5a3a86']});b.ring(.235,.022,0,.5,0,{c:BR,rx:PI/2,n:14,m:5})
 point(b,0,.52,0,.78,.15,['#157a8c','#eafffa'],{glow:true});for(let i=0;i<5;i++){const a=i*tau/5;point(b,.15*cos(a),.52,.15*sin(a),.26+.1*(i%2),.06,['#5a2aa6','#e6ccff'],{rz:-.22*cos(a),rx:.22*sin(a)});b.bar([[.21*cos(a+.6),.54,.21*sin(a+.6)],[.24*cos(a+.6),.68,.24*sin(a+.6)],[.17*cos(a+.6),.8,.17*sin(a+.6)]],.016,{c:BR,n:4,seg:4})}
})

export function buildGeodeGate(){
 const c=cutter();crystals(c);faces(c);const m=c.mesh(crystalMaterial(),'Gate · crystal');ctx.group('Site').add(m)
 addStillModel('Gate · rind','Site',b=>{rock(b);flanks(b);ends(b)});addStillModel('Gate · brass','Site',brass);addStillModel('Gate · vines','Site',vines);addStillModel('Gate · crossing','Site',floor)
 addMovingModel('Gate · seed','Site',SEED,seed,(o,t)=>{o.rotation.y=.2+t*.1})
 board({key:'gate-home',level:'0',x:0,y:4.66,z:Z1+.07,ang:NORTH,p:{x:0,y:0,w:4.96,h:.62,z:-.05},bg:'#2a1746',px:200,draw:(g,W,H,L)=>{g.fillStyle='#2a1746';g.fillRect(0,0,W,H);L(g,'COME BACK WITH THE TIDE',W/2,H*.53,H*.62,W*.93,'#ffe9b4','#2a1746','#2a1746')}})
 for(const s of [-1,1]){place('shrub_a','0',s*10.6,-.02,-9.75,s,.8);place('tuft','0',s*9.75,-.02,-9.55,2+s,1.1);place('shrub_c','0',s*12.3,-.02,-10.1,s*2,.7);place('tuft','0',s*11.6,-.02,-9.6,s*3,1.3)}
 for(const [n,x,z,s] of [['shrub_b',-4.6,-10.9,.7],['tuft',-2.2,-10.4,1],['shrub_a',1.8,-11,.6],['tuft',3.6,-10.1,1.1],['shrub_b',5.3,-11.1,.75],['tuft',-6.2,-10.2,1]]){const a=Math.acos(clamp(x/9.3,-1,1));place(n,'0',x,rind(.6,a)[1]-.18,z,x*2,s)}
}
