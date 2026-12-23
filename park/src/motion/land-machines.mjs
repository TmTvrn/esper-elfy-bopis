// The machines people came to see. Each takes its own parts out of the static park, or adds the one thing that was
// missing to make it go. A machine only runs while the camera is near its floor.
import * as T from 'three'
import {ctx,V} from '../core/scene-context.mjs'
import {every} from '../core/clock.mjs'
import {lift} from './detach-parts.mjs'
import {part} from '../core/relocation.mjs'
import {sway} from './spring-boats.mjs'
import {marbleRuns} from '../lands/clockwork-garden/clock-garden.mjs'
import {circuit} from '../lands/switchyard/skyway-racer-loop.mjs'
import {chime,CHIME} from './chime-post.mjs'
import {cueAt} from '../sound/index.mjs'

const TAU=Math.PI*2,X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1),UP=Y
const plain=(color,o={})=>new T.MeshBasicMaterial({color,...o})
const soft=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.45,flatShading:true,...o})
const mark=(o,name)=>{o.name=name;o.userData.moving=true;return o}
const add=(level,o)=>{ctx.group('moves'+level).add(o);o.traverse(m=>{m.userData.moving=true});return o}
let report
export function machine(name,level,build,spot){
 try{
   const update=build()
   if(!update){report.missing.push(name);return}
   const h=ctx.D.levels[level],below=level==='B'
   update(0);report.running.push(name);(report.update??={})[name]=update
   every((t,dt,view)=>{
     if(view?.cam&&(view.cut?view.deck!==level:below?view.cam.position.y>1:Math.abs(view.cam.position.y-h-3)>11))return
     if(spot&&view?.cam&&Math.hypot(view.cam.position.x-spot[0],-view.cam.position.z-spot[1])>spot[2])return
     update(t,view)
   })
 }catch(e){report.missing.push(name+': '+e.message);console.warn('moves',name,e)}
}
// Lift a box of one module's work and hang it on a pivot, given in plan metres.
function hung(spec){
 const g=lift({whole:true,...spec});if(!g.children.length)return null
 g.traverse(o=>{o.userData.moving=true});return g
}

export function machines(moves){
 report=moves.machines={running:[],missing:[]}
 clock();strike();midway();post();goo();skyway();choir();den();grin()
}

// Clock Garden: the wall pendulum, the crescent moon pendulum, and marbles on the whole run.
function clock(){
 const F=6.08
 machine('clock pendulums','1',()=>{
   const wall=hung({name:'wall pendulum',src:'artClock',box:[-35.4,45.7,.11,.36],y:[F+1.22,F+1.9],pivot:[-35.356,F+1.94,45.88]})
   const moon=hung({name:'moon pendulum',src:'artClock',box:[-31.9,51.08,.64,.42],y:[F+2.62,F+3.8],pivot:[-31.53,F+3.98,51.48]})
   if(!wall||!moon)return null
   const a=wall.position.clone(),b=moon.position.clone()
   // Both groups already sit on their pivots, so turning them is enough.
   return t=>{wall.rotation.x=.5*sway(t,2.2);moon.rotation.z=.34*sway(t,3.6)}
 })
 machine('clock marbles','1',()=>{
   if(marbleRuns.length<6)return null
   // Three marbles wait at the foot of the chime post. The strike (chime.mjs) sends them off one after another. At each
   // wind-up toy the marble stops, gets a push and hops on, and the note is a step higher. They rest in the bowl at the end.
   const legs=[marbleRuns[0],marbleRuns[1],marbleRuns[2],marbleRuns[3],marbleRuns[5].concat([[-26.58,3.1,50.85],[-26.55,2.5,50.62],[-26.55,1.9,50.4],[-26.62,1.4,50.28],[-26.85,1.05,50.3],[-27.1,.86,50.45]])]
   const path=new T.CatmullRomCurve3(legs.flat().map(([x,h,z])=>V(x,F+h+.15,z)),false,'centripetal'),len=path.getLength(),SPEED=1.7,WAIT=.75
   const all=legs.flat().length-1,at=[];let k=0;for(const l of legs.slice(0,-1)){k+=l.length;at.push(k-.5)}
   // length along the run where each toy stands: the joint between two legs
   const N=400,marks=at.map(k=>{let best=0,q=1e9;const p=path.getPoint(k/all);for(let i=0;i<=N;i++){const d=path.getPointAt(i/N).distanceTo(p);if(d<q){q=d;best=i/N*len}}return best})
   const geo=new T.IcosahedronGeometry(.13,1),tint=['#ffc23a','#4fe3e6','#ff5f9a'],P=new T.Vector3()
   const balls=tint.map((c,i)=>add('1',mark(new T.Mesh(geo,soft(c,{emissive:c,emissiveIntensity:.35})),'marble '+i)))
   const halo=marks.map(d=>{const o=add('1',mark(new T.Mesh(new T.TorusGeometry(1,.05,5,24),plain('#ffe39a',{transparent:true,depthWrite:false,blending:T.AdditiveBlending})),'toy halo'));path.getPointAt(d/len,o.position);o.visible=false;return o})
   const foot=i=>P.set(CHIME[0]+.3*Math.cos(2.2+i*.8),F+.14,-CHIME[1]-.3*Math.sin(2.2+i*.8)),total=len/SPEED+WAIT*marks.length
   let told=new Set()
   return t=>{
     const s=t-chime.at;if(s<.1)told.clear();const lit=marks.map(()=>-1)
     balls.forEach((o,i)=>{
       const u=s-.5-i*1.5;o.scale.setScalar(1)
       if(u<0||u>total+4||chime.at<0){o.position.copy(foot(i));o.scale.setScalar(u<0&&chime.at>=0?1:Math.min(1,chime.at<0?1:(u-total-4)*2+.01));return}
       let d=u*SPEED,hop=0
       for(let j=0;j<marks.length;j++){const m=marks[j],over=(d-m)/SPEED;if(over<0)break
         if(over<WAIT){d=m;hop=.16*Math.sin(Math.min(1,over/WAIT)*Math.PI);lit[j]=over/WAIT;if(!told.has(i+'|'+j)){told.add(i+'|'+j);cueAt('step'+(j+1),marks[j]<0?0:halo[j].position.x,halo[j].position.y,-halo[j].position.z,16,.5)}break}
         d-=WAIT*SPEED}
       d=Math.min(d,len);path.getPointAt(d/len,o.position);o.position.y+=hop;if(d>=len){o.position.x+=(i-1)*.2;o.scale.setScalar(Math.min(1,Math.max(.01,(total+4-u)*2)))}
       o.rotation.set(0,0,-d/.13)
     })
     halo.forEach((o,j)=>{const u=lit[j];o.visible=u>=0;if(u>=0){o.scale.setScalar(.16+.4*u);o.material.opacity=1-u}})
   }
 })
}

// Rare: every other minute the flower clock strikes three, with a ring of light for each stroke.
function strike(){
 machine('clock strike','1',()=>{
   const centre=V(-32.99,ctx.D.levels['1']+2.42,51.25),geo=new T.TorusGeometry(1,.035,5,40)
   const rings=[0,1,2].map(()=>{const o=add('1',mark(new T.Mesh(geo,plain('#ffe39a',{transparent:true,depthWrite:false,blending:T.AdditiveBlending})),'clock strike'));o.position.copy(centre);o.visible=false;return o})
   return t=>rings.forEach((o,i)=>{const u=((t-20-i*1.1)%120)/1.8,on=t>=20&&u>=0&&u<1
     o.visible=on;if(on){o.scale.setScalar(.35+1.5*u);o.material.opacity=1-u}})
 })
}

// Midway: the ring of keys over the bandstand turns, and the bulbs chase.
function midway(){
 machine('midway wheel','1',()=>{
   let mesh=null
   for(const g of Object.values(ctx.groups))g.traverse(o=>{if(o.name==='Quintet • wind-up bandstand'&&!(mesh?.geometry.attributes.position.count>o.geometry.attributes.position.count))mesh=o})
   if(!mesh)return null
   const p=mesh.geometry.attributes.position,ix=mesh.geometry.index,n=(ix?ix.count:p.count)/3,take=[],rest=[],v=new T.Vector3(),c=new T.Vector3()
   // The ring lies flat in the module's own frame: centre (.25, 5.369), 2.5 to 3.45 m out, 3.9 to 4.5 up.
   for(let f=0;f<n;f++){
     c.set(0,0,0);for(let k=0;k<3;k++)c.add(v.fromBufferAttribute(p,ix?ix.getX(3*f+k):3*f+k));c.divideScalar(3)
     const r=Math.hypot(c.x-.25,Math.abs(c.z)-5.369)
     ;(r>2.45&&r<3.47&&c.y>3.85&&c.y<4.55?take:rest).push(f)
   }
   if(take.length<300)return null
   const ring=part(mesh,take);mesh.geometry=part(mesh,rest).geometry
   ring.geometry.computeBoundingBox();const cz=ring.geometry.boundingBox.getCenter(v).z
   const centre=new T.Vector3(.25,0,Math.sign(cz)*5.369),hub=new T.Group()
   hub.name='midway wheel';hub.position.copy(mesh.position).add(centre);ring.position.copy(centre).negate()
   mark(ring,'key ring');hub.add(ring);mesh.parent.add(hub)
   return t=>{hub.rotation.y=t*.09}
 })
 machine('midway bulbs','1',()=>{
   const at=[],M=new T.Matrix4(),s=new T.Vector3(),p=new T.Vector3(),q=new T.Quaternion()
   for(const g of Object.values(ctx.groups))g.traverse(o=>{
     if(!o.isInstancedMesh||o.name!=='seed'||!o.material.isMeshBasicMaterial)return
     for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.premultiply(o.matrixWorld).decompose(p,q,s)
       if(s.x>0&&s.x<.07&&p.x>25.7&&p.x<40.4&&-p.z>24&&-p.z<43&&p.y>8&&p.y<10.6)at.push(p.clone())}
   })
   if(at.length<12)return null
   const lamps=new T.InstancedMesh(new T.IcosahedronGeometry(.075,0),plain('#ffffff',{transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending}),at.length)
   const c=new T.Color();at.forEach((p,i)=>{lamps.setMatrixAt(i,M.makeTranslation(p));lamps.setColorAt(i,c.set('#000'))})
   add('1',mark(lamps,'chasing bulbs'))
   const warm=new T.Color('#ffe7a0')
   return t=>{const step=Math.floor(t*6);at.forEach((p,i)=>lamps.setColorAt(i,c.copy(warm).multiplyScalar(t>0&&(i+step)%3===0?.9:0)));lamps.instanceColor.needsUpdate=true}
 })
}

// Star Post: moons ride the orrery's rings, and a parcel shoots up the send-home tube.
function post(){
 machine('post orrery','0',()=>{
   const cx=-26.65,cz=7.21,R=[1,.89,.64,.42],H=[a=>4.291,a=>3.99+.11*Math.cos(a),a=>3.88-.19*Math.cos(a+.35),a=>4.08+.17*Math.sin(a)]
   const moons=[[1,'#ff5f9a',.14,.32,1.1],[2,'#7ff0e4',.12,-.48,3.9],[3,'#ffc23a',.17,.7,5.4],[0,'#b88aff',.11,.19,2.4]].map(([k,c,r,w,a0])=>{
     const o=add('0',mark(new T.Mesh(new T.IcosahedronGeometry(r,1),soft(c,{emissive:c,emissiveIntensity:.45})),'orrery moon'))
     return {o,k,w,a0,drop:k?.14:-.02}
   })
   return t=>{for(const m of moons){const a=m.a0+t*m.w,r=R[m.k];m.o.position.copy(V(cx+3.56*r*Math.cos(a),H[m.k](a)-m.drop,cz+2.17*r*Math.sin(a)));m.o.rotation.y=t}}
 })
 machine('post tube','0',()=>{
   const o=new T.Group(),box=new T.Mesh(new T.BoxGeometry(.3,.26,.3),soft('#c98b56')),band=new T.Mesh(new T.BoxGeometry(.31,.07,.31),plain('#7bffd0'))
   o.add(box,band);add('0',mark(o,'tube parcel'))
   return t=>{const u=(t%7)/1.5,e=Math.min(1,u*u)
     o.visible=u<1;o.position.copy(V(-13.55,1.3+3.1*e,14.47));o.rotation.y=u*4}
 })
}

// Goo Sluice: drops fall from the spouts, and the hand wheel over the return turns to and fro.
function goo(){
 const at=(x,y,z)=>[x-34,y,z+18]
 machine('goo drips','0',()=>{
   const drops=[[2.5,3.7,4.31,.55],[-2.56,3.4,6.21,1.65],[-2.95,2.45,11.5,1.35],[-2.95,2.45,13.9,1.35],[-2.95,2.45,16.3,1.35],[3.05,3.1,5.2,.3],[2.52,4.6,4.62,.6]]
   const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(.06,1),soft('#a8ff20',{emissive:'#5fae10',emissiveIntensity:.7}),drops.length*2)
   mesh.frustumCulled=false;add('0',mark(mesh,'goo drops'))
   const M=new T.Matrix4(),q=new T.Quaternion(),s=new T.Vector3()
   return t=>{drops.forEach(([x,y,z,low],i)=>{for(let k=0;k<2;k++){
     const u=((t+i*.37+k*.8)%1.6)/1.6,fall=Math.max(0,(u-.35)/.65)
     const grow=u<.35?u/.35:1,yy=y-(y-low)*fall*fall
     s.set(grow*.9,grow*(1+fall*1.1),grow*.9);if(k&&u<.35)s.setScalar(0)
     mesh.setMatrixAt(i*2+k,M.compose(V(...at(x,yy,z)),q,s))
   }});mesh.instanceMatrix.needsUpdate=true}
 })
 machine('goo valve','0',()=>{
   const [x,y,z]=at(2.54,6.04,7)
   const g=hung({name:'hand wheel',src:undefined,instanced:true,box:[x-.45,z-.45,.9,.9],y:[y-.045,y+.05],pivot:[x,y,z]})
   return g&&(t=>{g.rotation.y=4.4*sway(t,6)})
 })
}

// Skyway: three racers on the lap, over the loop and round the hall.
function skyway(){
 machine('skyway racers','0',()=>{
   const {P,U}=circuit(),pts=P.map(p=>V(...p)),s=[0]
   for(let i=1;i<pts.length;i++)s.push(s[i-1]+pts[i].distanceTo(pts[i-1]))
   const L=s.at(-1)
   const racer=(body,trim)=>{
     const g=new T.Group(),b=(w,h,d,x,y,z,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o}
     const paint=plain(body),dark=plain('#1d1636'),lit=plain(trim)
     b(.34,.075,.17,0,.085,0,paint);b(.12,.05,.13,.215,.075,0,paint);b(.14,.07,.12,-.02,.15,0,lit);b(.05,.11,.2,-.17,.16,0,paint)
     b(.02,.03,.12,.28,.075,0,plain('#fff6c4'))
     const wheel=new T.CylinderGeometry(.052,.052,.04,8).rotateX(Math.PI/2)
     for(const x of [-.12,.14])for(const z of [-.11,.11]){const o=new T.Mesh(wheel,dark);o.position.set(x,.052,z);g.add(o)}
     g.scale.setScalar(1.25);return add('0',mark(g,'skyway racer'))
   }
   const cars=[racer('#ff5f2e','#7ff0e4'),racer('#2a6bff','#ffd43a'),racer('#ff3898','#b6ff1f')]
   const F=new T.Vector3(),N=new T.Vector3(),R=new T.Vector3(),M=new T.Matrix4()
   const seg=d=>{let lo=0,hi=s.length-1;while(hi-lo>1){const m=lo+hi>>1;s[m]>d?hi=m:lo=m}return lo}
   const up=i=>U[i]?N.set(U[i][0],U[i][1],-U[i][2]):N.copy(UP)
   return t=>cars.forEach((o,k)=>{
     const d=(1.4+t*3.2+k*L/3)%L,i=seg(d),f=(d-s[i])/(s[i+1]-s[i]||1)
     o.position.lerpVectors(pts[i],pts[i+1],f)
     F.subVectors(pts[i+1],pts[i]).normalize();up(i)
     // The dive runs straight down the west wall: the racer keeps its wheels to the wall.
     if(Math.abs(F.y)>.95&&!U[i])N.set(1,0,0)
     R.crossVectors(F,N).normalize();N.crossVectors(R,F)
     o.quaternion.setFromRotationMatrix(M.makeBasis(F,N,R))
   })
 })
}

// Crystal Choir: the forty chimes swing in turn and light as they pass the note along.
function choir(){
 machine('choir chimes','2',()=>{
   let m=null
   for(const g of Object.values(ctx.groups))g.traverse(o=>{if(o.isInstancedMesh&&o.count===40&&o.material.emissive?.getHexString()==='1c1c2a')m=o})
   if(!m)return null
   m.userData.moving=true;m.frustumCulled=false
   const M=new T.Matrix4(),c=new T.Color(),white=new T.Color('#ffffff')
   const rest=Array.from({length:40},(_,i)=>{
     m.getMatrixAt(i,M);const p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();M.decompose(p,q,s)
     m.getColorAt(i,c);return {p,q,s,top:p.clone().setY(p.y+s.y),colour:c.clone()}
   })
   const tip=new T.Quaternion(),q=new T.Quaternion(),p=new T.Vector3(),axis=new T.Vector3()
   return t=>{rest.forEach((r,i)=>{
     // A note runs round the rail: each chime is struck as it goes by, then rings down.
     const since=((t-i*.16)%8+8)%8,struck=t>=i*.16,amp=struck?Math.exp(-since*.9):0
     axis.set(Math.cos(i*2.4),0,Math.sin(i*2.4))
     tip.setFromAxisAngle(axis,.11*amp*Math.sin(since*7))
     p.copy(r.p).sub(r.top).applyQuaternion(tip).add(r.top)
     m.setMatrixAt(i,M.compose(p,q.copy(tip).multiply(r.q),r.s))
     m.setColorAt(i,c.copy(r.colour).lerp(white,.55*Math.exp(-since*3)*(struck?1:0)))
   });m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
 })
}

// Pellune Den: the three moon lanterns sway on their cords.
function den(){
 machine('moon lanterns','2',()=>{
   const F=ctx.D.levels['2']
   const pit=[-30.9,23.95]
   const hangs=[[-2.12,-2.1],[1.36,-2.1],[-.04,-.95]].map(([dx,dz],i)=>{
     const x=pit[0]+dx,z=pit[1]+dz
     const g=hung({name:'moon lantern '+i,src:'artCloud',box:[x-.42,z-.42,.84,.84],y:[F+1.95,F+4.1],pivot:[x,F+4.08,z]})
     return g&&{g,p:g.position.clone(),i}
   }).filter(Boolean)
   return hangs.length?t=>{for(const h of hangs)h.g.rotation[h.i%2?'x':'z']=.045*sway(t,4.6+h.i*.7,h.i*2)}:null
 })
}

// Grin: the eyes on the dress and the two guardians blink.
function grin(){
 machine('grin eyes','0',()=>{
   const halls=ctx.groups.audienceG;if(!halls)return null
   halls.updateMatrixWorld(true)
   const eyes=[]
   for(const s of [-1,1])for(const [x,y] of [[3.67,5.02],[4.97,3.79],[5.6,2.34]])eyes.push([-28.55+s*x,1.5+y,.6,.36])
   for(const s of [-1,1])eyes.push([-36.89+s*.58,7.08,.27,.27])
   const ray=new T.Raycaster(),dir=new T.Vector3(0,0,-1)
   const hit=(x,y)=>{ray.set(V(x,y,68),dir);return ray.intersectObject(halls,true).find(h=>h.object.visible)}
   const disc=new T.CircleGeometry(1,20),lids=[]
   eyes.forEach(([x,y,w,h],i)=>{
     const front=hit(x,y)
     if(!front)return
     const o=new T.Mesh(disc,new T.MeshBasicMaterial({color:i>5?'#2a2140':'#4a1426'}))
     o.position.set(x,y,front.point.z+.05);o.visible=false
     add('G',mark(o,'grin lid'));lids.push({o,x,y,w,h,i})
   })
   if(!lids.length)return null
   return t=>{for(const l of lids){
     // Never all together: each pair keeps its own time.
     const every_=5.3+(l.i>5?0:l.i%3)*1.7,u=(t+every_-2-(l.i>5?3:0))%every_,k=u<.3?Math.sin(u/.3*Math.PI):0
     l.o.visible=k>.05;l.o.scale.set(l.w,l.h*k,1);l.o.position.y=l.y+l.h*(1-k)
   }}
 })
}
