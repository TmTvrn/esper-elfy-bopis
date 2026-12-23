// What each Attic land and the Tidekeeper do when the Turn of the Tide passes. Every act starts and ends in the still pose.
import * as T from 'three'
import {ctx,V} from '../../core/scene-context.mjs'
import {solid,lit,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import {every,time} from '../../core/clock.mjs'
import {since} from '../../motion/turn-of-the-tide.mjs'
import {addTopFloorMeshes,WEAVER} from '../../building/top-floor-groups.mjs'
import {lift} from '../../motion/tidekeeper.mjs'
import {smoothstep} from '../../core/math.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {lerp} from '../../core/curves.mjs'
const F=12.08,GOLD='#e8ae48',GEM=['#ff9ad8','#8fe9ff','#ffe08a','#b79bff','#9ff5cf']
const NOTES=['#4fe3f2','#7a8cff','#c07bff','#ff7fc4','#ff8f5c','#ffd25a','#7ff0a8']
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),K=new T.Vector3(),C=new T.Color(),D=new T.Color()

const bell=(x,w)=>x<0?0:Math.min(1,x*6)*Math.exp(-Math.max(0,x-.17)/w)      // struck, then rings out
const many=(g,n,name,mat=new T.MeshBasicMaterial())=>{const m=new T.InstancedMesh(g,mat,n);m.name=name;m.frustumCulled=false;m.userData.moving=m.userData.plan=true;m.visible=false;ctx.group('trail2').add(m);return m}
// Between the big turns the small acts also come round by themselves: first after `from` seconds, then every `gap`.
const own=(x,z,from,gap,long)=>{const s=since(x,z);if(s>=0)return s;const u=time.value-from;return u<0||u%gap>long?-1:u%gap}
const free=(b,name,parent)=>{const g=b.done(false),G=new T.Group();G.name=name;G.userData.moving=true;for(const [k,m] of [['solid',solid],['glow',lit]])if(g[k])G.add(new T.Mesh(g[k],m));parent.add(G);return G}

// Crystal Choir: the hanging crystals strike one after another round the dome, and the organ pipes answer.
function choir(){
 const tips=many(new T.OctahedronGeometry(.19,0),27,'pipes answer'),shape=new T.LatheGeometry([[.001,-.06],[1.22,.28],[1.22,.97]].map(p=>new T.Vector2(...p)),6),bars=many(shape,40,'chimes ring');let home
 const find=()=>{const src=ctx.group('details2').getObjectByName('crystals')??[...ctx.group('details2').children].find(o=>o.name==='crystals');home=[];if(!src?.isInstancedMesh)return
  src.updateWorldMatrix(true,false);for(let i=0;i<src.count;i++){src.getMatrixAt(i,M);M.premultiply(src.matrixWorld);const [x,y,z]=[M.elements[12],M.elements[13],-M.elements[14]];if(y>16&&x>-36&&x<-25&&z>36&&z<52)home.push([Math.atan2(z-44,x+30.6),M.clone(),NOTES[home.length%7]])}
  home.sort((a,b)=>b[0]-a[0]);home.length=Math.min(40,home.length);bars.count=home.length}
 every(()=>{if(!home)find();const s=own(-31,43,90,120,13),on=s>=0&&s<13;tips.visible=on;bars.visible=on;if(!on)return
  home.forEach(([,m,c],i)=>{const k=bell(s-i*9/home.length,.9);bars.setMatrixAt(i,M.copy(m).scale(K.setScalar(k>.02?1.03+.16*k:.001)));bars.setColorAt(i,C.set(c).lerp(D.set('#ffffff'),.55*k).multiplyScalar(.5+.7*k))})
  bars.instanceMatrix.needsUpdate=true;if(bars.instanceColor)bars.instanceColor.needsUpdate=true
  for(let i=0;i<27;i++){const u=i/26,x=lerp(-39.2,-34.1,u),h=1+1.45*Math.pow(Math.abs(2*u-1),1.3)+.14*cos(u*tau*2.5),k=bell(s-1.5-Math.abs(i-13)*.32,.7)+bell(s-8.6,1.2)
   tips.setMatrixAt(i,M.compose(V(x,F+4.68-h-.35*k,36.3),Q.identity(),K.set(k+.001,1.7*k+.001,k+.001)));tips.setColorAt(i,C.set(NOTES[i%7]).lerp(D.set('#ffffff'),.4))}
  tips.instanceMatrix.needsUpdate=true;tips.instanceColor.needsUpdate=true})
}
// Paper Lane: eleven folded things on one thread rise from the folding table, fly the lane and back, and lie down flat again.
// Kites hold steady, seed pods spin on their fins, and gliders with two eye stalks beat slowly.
function folded(){
 const n=11,INK=['#e8583c','#f7ead0','#3f74c8','#f2c867','#ffb7c4','#8fd6d0'],sheet=(...f)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(f.flat(2),3));g.computeVertexNormals();return g}
 const nose=[0,0,-.4],L0=[-.31,.07,-.08],R0=[.31,.07,-.08],tail=[0,0,.4],keel=[0,-.09,-.08],crown=[0,.03,-.08]
 const kite=sheet([nose,L0,crown],[nose,crown,R0],[L0,tail,crown],[crown,tail,R0],[nose,keel,tail],...[.5,.66,.82].flatMap((z,i)=>{const w=.1-.02*i,y=.03*(i%2?-1:1);return [[[-w,y,z-.05],[-w,y,z+.05],[0,0,z]],[[w,y,z-.05],[0,0,z],[w,y,z+.05]]]}))
 const pod=[];for(let i=0;i<5;i++){const at=(k,r,z)=>[r*cos(tau*k/5),r*sin(tau*k/5),z],m=i+.5;pod.push([[0,0,-.3],at(i,.12,-.06),at(i+1,.12,-.06)],[at(i,.12,-.06),[0,0,.2],at(i+1,.12,-.06)],[at(m,.1,-.02),at(m+.35,.36,.2),at(m,.05,.16)],[at(m,.05,.16),at(m+.35,.36,.2),at(m+.2,.2,.38)])}
 const wing=s=>sheet([[0,.01,-.2],[s*.27,.05,-.12],[0,0,.02]],[[s*.27,.05,-.12],[s*.56,.02,.12],[s*.25,.02,.04]],[[s*.27,.05,-.12],[s*.25,.02,.04],[0,0,.02]],[[0,0,.02],[s*.25,.02,.04],[s*.19,.01,.2]],[[0,0,.02],[s*.19,.01,.2],[0,0,.14]])
 const hull=sheet([[0,.04,-.3],[0,-.09,-.05],[0,.03,.16]],[[0,.03,.12],[-.07,.06,.44],[0,.01,.3]],[[0,.03,.12],[0,.01,.3],[.07,.06,.44]],...[-1,1].flatMap(s=>[[[s*.02,.03,-.26],[s*.045,.03,-.21],[s*.09,.17,-.3]],[[s*.05,.15,-.3],[s*.13,.15,-.3],[s*.09,.23,-.3]]]))
 const mat=new T.MeshStandardMaterial({roughness:.8,side:T.DoubleSide,flatShading:true}),ids=k=>Array.from({length:n},(_,i)=>i).filter(i=>i%3===k),[K0,P0,G0]=[0,1,2].map(ids)
 const kites=many(kite,K0.length,'folded kites',mat),pods=many(sheet(...pod),P0.length,'folded pods',mat),L=many(wing(-1),G0.length,'folded gliders',mat),R=many(wing(1),G0.length,'folded gliders',mat),B=many(hull,G0.length,'folded gliders',mat),S=many(new T.BoxGeometry(.012,.012,1),n-1,'thread',new T.MeshBasicMaterial({color:'#ffe3a6'})),all=[[kites,K0],[pods,P0],[L,G0],[R,G0],[B,G0]]
 for(const [m,q] of all)q.forEach((i,j)=>m.setColorAt(j,C.set(INK[(i*5+(i>5))%6])))
 const way=new T.CatmullRomCurve3([[-4.7,12.93,5.15],[-4.4,14.1,6.6],[-2.6,14.75,9],[3,14.55,10.6],[10,14.95,9.6],[17.4,14.6,10.4],[19.2,14.9,9.1],[15,15.2,8.3],[7,14.7,8.9],[0,15.05,8],[-4,14.2,6.9],[-4.7,12.93,5.15]].map(p=>V(...p))),LEN=way.getLength()
 const P=Array.from({length:n},()=>new T.Vector3()),N=new T.Vector3(),O=new T.Object3D(),turned=(x,y,z)=>new T.Matrix4().makeRotationFromEuler(E.set(x,y,z))
 every(()=>{const s=own(3,10,25,120,14.6),on=s>=0&&s<14.6;for(const [m] of all)m.visible=on;S.visible=on;if(!on)return
  const pose=[]
  for(let i=0;i<n;i++){const u=Math.min(1,Math.max(0,(s*4.25-i*.95)/(LEN+.2))),e=u*u*(3-2*u)*.35+u*.65,open=smoothstep(0,.05,u)*(1-smoothstep(.95,1,u));way.getPointAt(e,P[i]);P[i].y+=.1*sin(s*2.2+i*.8)*open+.012*i*(1-open)
   way.getPointAt(Math.min(1,e+.006),N);if(e>.99){way.getPointAt(.985,N);N.sub(P[i]).negate().add(P[i])}
   O.position.copy(P[i]);O.lookAt(N);O.rotateY(PI);O.updateMatrix();pose.push([O.matrix.clone(),.55+.95*open,.06+.94*open,open])}
  K0.forEach((i,j)=>{const [m,k,flat,o]=pose[i];kites.setMatrixAt(j,m.multiply(turned(.25*o,0,.3*o*sin(s*1.7+i))).scale(K.set(k,k*flat,k)))})
  P0.forEach((i,j)=>{const [m,k,flat,o]=pose[i];pods.setMatrixAt(j,m.multiply(turned(0,0,o*s*3.2)).scale(K.set(k,k*(o>.5?1:flat),k)))})
  G0.forEach((i,j)=>{const [m,k,flat,o]=pose[i];B.setMatrixAt(j,M.copy(m).scale(K.set(k,k*flat,k)));for(const [w,g] of [[L,-1],[R,1]])w.setMatrixAt(j,M.copy(m).multiply(turned(0,0,g*(.12+.42*sin(s*3.4+i*1.1))*o)).scale(K.set(k,k,k)))})
  for(let i=0;i<n-1;i++){O.position.copy(P[i]).lerp(P[i+1],.5);O.lookAt(P[i+1]);O.scale.set(1,1,Math.max(.001,P[i].distanceTo(P[i+1])));O.updateMatrix();S.setMatrixAt(i,O.matrix);O.scale.setScalar(1)}
  for(const [m] of all)m.instanceMatrix.needsUpdate=true;S.instanceMatrix.needsUpdate=true})
}
// Opal Atelier: the wheel behind the weaver turns all day; now it stops and its gems light in turn, then the drops along the front.
function atelier(){
 const [X,Z,a]=WEAVER,n=12,r=.62,h=3.02,b=builder(),w=builder()
 b.at(X,F,Z,a,()=>{for(const s of [-1,1])b.bar([[s*.5,.3,.5],[s*.34,1.5,.62],[0,h,.6]],.032,{c:['#8d5a2b',GOLD],n:6,seg:10});b.ball(.08,0,h,.62,{c:GOLD})});addTopFloorMeshes(b,'opal wheel stand')
 w.ring(r,.03,0,0,0,{c:GOLD,n:36});w.ring(r*.48,.018,0,0,0,{c:'#ffe3a6',n:24});w.ball(.11,0,0,-.03,{c:'#efe6d2',gem:true,s:[1,1,.6]})
 for(let i=0;i<n;i++){const q=tau*i/n;w.bar([[.1*cos(q),.1*sin(q),0],[r*cos(q),r*sin(q),0]],.012,{c:GOLD,n:4,seg:1});const m=q+PI/n;w.tri([r*.48*cos(m),r*.48*sin(m),-.01],[r*cos(q),r*sin(q),0],[r*cos(q+tau/n),r*sin(q+tau/n),0],{c:GEM[i%5]});w.tri([r*.48*cos(m),r*.48*sin(m),-.01],[r*cos(q+tau/n),r*sin(q+tau/n),0],[r*cos(q),r*sin(q),0],{c:GEM[i%5]})}
 const G=new T.Group();G.userData.moving=true;G.position.copy(V(X,F,Z));G.rotation.y=a;ctx.group('trail2').add(G)
 const W=free(w,'opal wheel',G);W.position.set(0,h,-.6)
 const gems=new T.InstancedMesh(new T.OctahedronGeometry(.1,0),new T.MeshBasicMaterial(),n);gems.name='wheel gems';gems.userData.moving=true;W.add(gems)
 const x0=-23,x1=-9.6,fan=[];for(let i=1;i<40;i++){const t=i/40,big=1-Math.abs(((i%8)-4)/4),l=.12+.5*big;fan.push([lerp(x0,x1,t),F+4+.75*sin(PI*t)-l,12.05,.06+.09*big,GEM[i%5]])}
 const drops=many(new T.OctahedronGeometry(1,0),fan.length,'front drops light')
 const dress=s=>{for(let i=0;i<n;i++){const q=tau*i/n,k=s<0?0:bell(s-2-i*.42,3.2)*(1-smoothstep(10.5,12,s));gems.setMatrixAt(i,M.compose(K.set(r*cos(q),r*sin(q),.02),Q.identity(),new T.Vector3(1+.35*k,1+.35*k,.8+.4*k)));gems.setColorAt(i,C.set(GEM[i%5]).multiplyScalar(.5+.6*k).lerp(D.set('#ffffff'),.45*k))}gems.instanceMatrix.needsUpdate=gems.instanceColor.needsUpdate=true}
 dress(-1);let turn=0,was=false
 every((t,dt=0)=>{const s=since(X,Z),on=s>=0&&s<13;turn+=Math.min(dt||0,.1)*.5*(on?1-smoothstep(0,1.6,s)+smoothstep(11.4,13,s):1);if(t===0)turn=0;W.rotation.z=-turn
  drops.visible=on&&s>5;if(on||was)dress(on?s:-1);was=on;if(!drops.visible)return
  fan.forEach(([x,y,z,r0,c],i)=>{const k=bell(s-6-Math.abs(i-19)*.2,.8);drops.setMatrixAt(i,M.compose(V(x,y,z),Q.identity(),K.set(r0*(.8+.7*k),r0*(1.5+.9*k),r0*(.6+.7*k)).multiplyScalar(k>.02?1:.001)));drops.setColorAt(i,C.set(c).lerp(D.set('#ffffff'),.6*k))});drops.instanceMatrix.needsUpdate=drops.instanceColor.needsUpdate=true})
}
// Ember Peak: two slow breaths. The river of heat swells, and embers climb out of the crater to the leaves.
function ember(){
 const n=34,X=30.4,Z=20.1,sparks=many(new T.OctahedronGeometry(.12,0),n,'embers rise'),halo=ctx.group('volcano2').children.find(o=>/heat halo/.test(o.name));let was=false
 every(()=>{const s=since(X,Z),on=s>=0&&s<13,k=on?Math.pow(sin(PI*Math.min(1,s/6.5)),2)+.8*Math.pow(sin(PI*Math.min(1,Math.max(0,(s-6.5)/6.5))),2):0;sparks.visible=on;if(halo&&(on||was))halo.material.color.setScalar(1+2.6*k);was=on;if(!on)return
  for(let i=0;i<n;i++){const u=(s*.2+randomAt2Offset(i,1))%1,a=tau*randomAt2Offset(i,2)+u*3+s*.2,r=.25+u*(.5+.9*randomAt2Offset(i,3)),q=k*sin(PI*u)*(.6+.8*randomAt2Offset(i,4));sparks.setMatrixAt(i,M.compose(V(X+r*cos(a),15.1+u*3.5,Z+r*sin(a)),Q.setFromEuler(E.set(s*2+i,s*1.4+i,0)),K.setScalar(Math.max(.001,q))));sparks.setColorAt(i,C.set(u<.4?'#fff0a0':u<.7?'#ffb03a':'#ff5a2a'))}
  sparks.instanceMatrix.needsUpdate=sparks.instanceColor.needsUpdate=true})
}
// The Tidekeeper raises the arm that carries the gift boat; a lantern climbs out of it and opens.
function lantern(){
 let boat=null;ctx.group('spring').traverse(o=>{if(o.isGroup&&o.name==='gift-boat')boat=o});if(!boat)return
 const b=builder();b.lathe([[.05,-.42],[.2,-.3],[.24,-.24]],0,0,0,{n:8,c:['#8d5a2b',GOLD]});b.lathe([[.25,.24],[.2,.32],[.06,.44],[.02,.56]],0,0,0,{n:8,c:[GOLD,'#ffe3a6']});for(let i=0;i<4;i++){const a=tau*i/4;b.bar([[.23*cos(a),-.26,.23*sin(a)],[.33*cos(a),0,.33*sin(a)],[.23*cos(a),.26,.23*sin(a)]],.016,{c:GOLD,n:4,seg:4})}b.ball(.21,0,0,0,{c:'#fff1b8',glow:true,gem:true,s:[1,1.25,1]})
 for(let i=0;i<8;i++){const a=tau*i/8;b.ball(.05,.52*cos(a),.12*sin(a*2),.52*sin(a),{c:i%2?'#8ff3ee':'#ffd98c',gem:true,glow:true})}
 const G=free(b,'raised lantern',boat);G.visible=false
 every(()=>{const s=since(6.35,22.35),on=s>=0&&s<13,k=on?smoothstep(0,2.6,s)*(1-smoothstep(10,12.8,s)):0;lift.arm=k;G.visible=on&&k>.01;if(!G.visible)return;G.position.set(0,.55+1.25*k,0);G.scale.setScalar(.3+1.35*k);G.rotation.y=s*.7})
}
export function buildAtticTideActs(){choir();folded();atelier();ember();lantern()}
