// The working park: what goes on behind the show. Tote tuggers in the Underway, freight coming down through the dock
// roof, totes and parcels on their way out, the waste capsule and the lifts.
import * as T from 'three'
import {ctx,V} from '../core/scene-context.mjs'
import {builder,solid,lit,mix,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
import {machine} from './land-machines.mjs'
import {TUBES} from '../crew/dock/pack-room.mjs'
import {REAL} from '../props/back-of-house.mjs'
import {clearance,LAMPS,LAMP_Y,HOLD,CLEAR} from '../building/freight-crossing.mjs'

const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const hash=n=>{const s=Math.sin(n*91.7+17.3)*4758.5453;return s-Math.floor(s)}
const KINDS=['star','tide','pipe','dig','yard','orchard','market','clock','collect','midway','paper','cloud']
const hue=i=>LANDS[KINDS[i%12]].wall[2]
const moving=o=>{o.traverse(m=>{m.userData.moving=true});return o}
const add=(level,o,name)=>{o.name=name;ctx.group('moves'+level).add(moving(o));return o}
const glowing=(color,o={})=>new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,...o})
// A moving model drawn with the kit: fn(b) in its own metres (x forward or right, y up, z north).
function model(fn){
 const b=builder();fn(b);const geo=b.done(false),g=new T.Group()
 if(geo.solid)g.add(new T.Mesh(geo.solid,solid));if(geo.glow)g.add(new T.Mesh(geo.glow,lit))
 return g
}
const at=(o,x,y,z)=>{o.position.set(x,y,-z);return o}

// A route on the floor, [x, north] points, corners rounded. at(s) gives the point and the heading s metres along.
export function route(points,closed=true,R=.7){
 const P=[],n=points.length
 points.forEach((b,i)=>{
   if(!closed&&(i===0||i===n-1)){P.push(b);return}
   const a=points[(i+n-1)%n],c=points[(i+1)%n],la=Math.hypot(a[0]-b[0],a[1]-b[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]),r=Math.min(R,la/2,lc/2)
   const p=[b[0]+(a[0]-b[0])*r/la,b[1]+(a[1]-b[1])*r/la],q=[b[0]+(c[0]-b[0])*r/lc,b[1]+(c[1]-b[1])*r/lc]
   for(let k=0;k<=6;k++){const t=k/6,u=1-t;P.push([u*u*p[0]+2*u*t*b[0]+t*t*q[0],u*u*p[1]+2*u*t*b[1]+t*t*q[1]])}
 })
 if(closed)P.push(P[0])
 const s=[0];for(let i=1;i<P.length;i++)s.push(s[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]))
 const L=s.at(-1),out={x:0,z:0,a:0}
 return {L,s,P,
   at(d){
     d=closed?((d%L)+L)%L:clamp(d,0,L)
     let lo=0,hi=s.length-1;while(hi-lo>1){const m=lo+hi>>1;s[m]>d?hi=m:lo=m}
     const f=(d-s[lo])/(s[hi]-s[lo]||1),a=P[lo],b=P[hi]
     out.x=a[0]+(b[0]-a[0])*f;out.z=a[1]+(b[1]-a[1])*f;out.a=Math.atan2(b[1]-a[1],b[0]-a[0]);return out
   },
   nearest(x,z){let best=0,bd=1e9;for(let d=0;d<L;d+=.25){const q=this.at(d),k=(q.x-x)**2+(q.z-z)**2;if(k<bd){bd=k;best=d}}return best}}
}

// ---------------------------------------------------------------- 1. tote trains in the Underway
// One loop: west along the south side of Tide Way, up Spine Street, round at the top, back down and east again.
export const TUG=[[33.6,9.97],[-39.3,9.97],[-40.6,11.4],[-43.2,11.5],[-43.8,12.4],[-43.8,36.6],[-45,37.8],[-47.1,38.2],[-47.1,53.3],[-46.35,54.1],[-45.6,53.3],
 [-45.6,39.9],[-44.8,39.2],[-43.2,39.2],[-42.4,38.3],[-42.4,13],[-41.6,12.4],[-40,11.4],[-38.6,11.1],[33.6,11.1],[34.3,10.55]]
function tuggers(){
 machine('tote tuggers','B',()=>{
   const path=route(TUG),Y=ctx.D.levels.B+.06,V0=1.7,DWELL=20
   // Stops by the lifts, in the order they are met.
   const stops=[[-45.6,47.2],[-33.4,11.1],[31,11.1]].map(p=>path.nearest(...p)).sort((a,b)=>a-b)
   const T1=path.L/V0+stops.length*DWELL
   const where=t=>{
     let u=((t%T1)+T1)%T1,s=0
     for(const k of [...stops,path.L]){const run=(k-s)/V0;if(u<run)return s+u*V0;u-=run;s=k;if(k<path.L){if(u<DWELL)return k;u-=DWELL}}
     return 0
   }
   const when=s=>s/V0+stops.filter(k=>k<s).length*DWELL
   const car=(k,first)=>model(b=>{
     for(const x of[-.3,.3])for(const z of[-.34,.34])b.cyl(.1,.07,x,.1,z,{c:'#1c1826',rx:PI/2,n:8})
     b.chamfer(.9,.14,.7,0,.24,0,{c:'#3e4757',r:.03});b.box(.34,.05,.06,.58,.24,0,{c:'#ffd23a'})
     for(let i=0;i<4;i++){const c=hue(first+i*5),x=i<2?-.2:.2,y=i%2?.72:.46
       b.chamfer(.38,.24,.56,x,y,0,{c:[mix(c,'#171522',.3),c],r:.025});b.box(.4,.035,.6,x,y+.13,0,{c:mix(c,'#ffffff',.35)});b.box(.16,.05,.02,x,y,-.29,{c:'#fff4da'});b.box(.16,.05,.02,x,y,.29,{c:'#fff4da'})}
     for(const x of[-.43,.43])for(const z of[-.33,.33])b.box(.04,.62,.04,x,.6,z,{c:'#c3ccd6'})
   })
   const head=()=>model(b=>{
     for(const x of[-.36,.38])for(const z of[-.37,.37])b.cyl(.14,.09,x,.14,z,{c:'#1c1826',rx:PI/2,n:10})
     b.chamfer(1.14,.42,.74,0,.42,0,{c:['#c79a1e','#ffd23a'],r:.1});b.box(1.16,.07,.76,0,.28,0,{c:'#1f2433'})
     b.chamfer(.5,.46,.66,.22,.84,0,{c:['#2a3350','#3f6a86'],r:.14});b.box(.04,.2,.5,.48,.9,0,{c:'#9eeee4',glow:true})
     for(const z of[-.14,.14]){b.ball(.075,.5,.91,z,{c:'#fff4da',glow:true,detail:1});b.ball(.035,.565,.91,z,{c:'#171522',glow:true,detail:1})}
     for(const z of[-.25,.25])b.ball(.07,.58,.45,z,{c:'#fff6c4',glow:true,detail:1})
     b.cyl(.04,.3,-.32,.77,0,{c:'#c3ccd6',n:6});b.ball(.085,-.32,.96,0,{c:'#ffb03a',glow:true,detail:1})
   })
   const beamGeo=new T.BufferGeometry(),p=[],c=[]
   for(const d of[1,-1]){p.push(0,0,0,d*1.5,.24,0,d*1.5,-.2,0);c.push(1,.7,.2, 0,0,0, 0,0,0)}
   beamGeo.setAttribute('position',new T.Float32BufferAttribute(p,3));beamGeo.setAttribute('color',new T.Float32BufferAttribute(c,3))
   const disc=new T.CircleGeometry(1,20),pool=new T.BufferGeometry().copy(disc)
   pool.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:pool.attributes.position.count},(_,i)=>i?[0,0,0]:[.95,.85,.55]).flat(),3))
   const beam=glowing('#ffffff',{vertexColors:true}),GAP=1.12
   const trains=[0,1].map(n=>{
     const h=head(),lamp=new T.Mesh(beamGeo,beam);lamp.position.set(-.32,.96,0);h.add(lamp)
     const light=new T.Mesh(pool,beam);light.rotation.x=-PI/2;light.position.set(1.75,.015,0);light.scale.set(1.25,.62,1);h.add(light)
     add('B',h,'tugger');const cars=[0,1,2].map(i=>add('B',car(i,n*4+i*3),'tote car'))
     return {h,lamp,cars,lag:0,phase:when(path.nearest(...[[-42.4,19],[6,11.1]][n]))}
   })
   let last=null
   const put=(o,d)=>{const q=path.at(d);o.position.set(q.x,Y,-q.z);o.rotation.y=q.a}
   moves.tuggers={path,stops,trains,where}
   return (t,view)=>{
     const dt=last==null?0:t-last;last=t
     for(const [n,tr] of trains.entries()){
       const s=where(tr.phase+t-tr.lag)
       // Give way: to the guest (the camera, when it is down here) and to the tugger in front.
       if(dt>0&&dt<.25){
         const q=path.at(s+1.7),cam=view?.cam?.position
         const other=trains[1-n],gap=((where(other.phase+t-other.lag)-s)%path.L+path.L)%path.L
         if((cam&&cam.y<1&&Math.hypot(cam.x-q.x,-cam.z-q.z)<1.6)||gap<6.5)tr.lag+=dt
       }
       put(tr.h,s);tr.cars.forEach((c,i)=>put(c,s-GAP*(i+1)));tr.lamp.rotation.y=t*5+n*2
     }
   }
 },[-6,30,75])
}

// ---------------------------------------------------------------- 2. freight through the dock roof
export const BED={x0:-60,x1:-46.4,z:77.3,y:.5}
function freight(){
 const track=moves.freight=clearance(moves.trains)
 // The two lamps: one bar each, seen from both sides, lying for hold and standing for lower.
 machine('drop lamps','0',()=>{
   if(!track)return null
   const paint=new T.MeshBasicMaterial({color:HOLD}),hold=new T.Color(HOLD),clear=new T.Color(CLEAR),geo=new T.BoxGeometry(.5,.095,.236)
   const bars=LAMPS.map(([x,lz,ang])=>{const g=new T.Group(),bar=new T.Mesh(geo,paint);g.rotation.y=ang;g.add(bar);at(add('0',g,'drop lamp'),x,ctx.P.levels['0']+.03+LAMP_Y,lz);return bar})
   return t=>{const k=track.at(t).lamp;paint.color.lerpColors(hold,clear,k);for(const b of bars)b.rotation.z=k*PI/2}
 },[-72,74,75])
 machine('freight hatch','0',()=>{
   const {x0,x1,z,y}=BED,TOP=13.4,PERIOD=90
   // The roller bed the pallet lands on, running east to the racks.
   const bed=model(b=>{
     const L=x1-x0+1.8,cx=(x0+x1)/2
     for(const s of[-.66,.66]){b.box(L,.12,.08,cx,y-.04,z+s,{c:'#ff9a52',bevel:.02});for(let x=x0-.6;x<x1+.8;x+=2.1)b.box(.1,y-.1,.1,x,(y-.1)/2,z+s,{c:'#2c4560'})}
     for(let x=x0-.75;x<x1+.8;x+=.34)b.cyl(.055,1.24,x,y-.04,z,{c:'#b7bfc7',rx:PI/2,n:7})
     b.box(.12,.34,1.44,x1+.92,y+.05,z,{c:'#ffd54a',bevel:.03})
   });add('0',bed,'roller bed')
   const load=model(b=>{
     b.box(1.3,.12,1.1,0,.06,0,{c:'#a8703f'});for(const s of[-.45,0,.45])b.box(.14,.07,1.12,s,.03,0,{c:'#6d4a2d'})
     for(const [x,yy,zz,c] of[[-.33,.36,-.27,0],[.33,.36,-.27,4],[-.33,.36,.27,6],[.33,.36,.27,9],[-.16,.8,0,1],[.34,.76,.02,3]]){const k=hue(c),h=yy>.5?.36:.46
       b.chamfer(.6,h,.5,x,yy,zz,{c:[mix(k,'#171522',.25),k],r:.04});b.box(.62,.05,.52,x,yy+.06,zz,{c:'#fff4da'});b.box(.16,.1,.01,x,yy-.08,zz-.26,{c:'#fff4da'})}
     b.box(1.34,.03,.08,0,1.02,0,{c:'#ffd54a'})
   });add('0',load,'freight pallet')
   // The Tanglefin's line: a tendril tip with four coral straps, on a cable from the roof.
   const hook=model(b=>{
     b.ball(.2,0,0,0,{c:['#b94a86','#ff7fb4'],detail:1});b.ring(.2,.075,0,-.14,0,{c:'#ff8fc0',rx:.5,n:12,m:5});b.ring(.11,.045,.07,-.3,0,{c:'#ffb0d0',rx:PI/2,n:10,m:5})
     for(const s of[-1,1])for(const v of[-1,1])b.bar([[0,-.2,0],[s*.56,-.98,v*.44]],.022,{c:'#ff6a5c',n:4,smooth:false})
   });add('0',hook,'tanglefin hook')
   const cable=add('0',new T.Mesh(new T.CylinderGeometry(.035,.05,1,6).translate(0,.5,0),new T.MeshStandardMaterial({color:'#d86a9e',roughness:.5})),'tanglefin line')
   const HANG=1.2 // hook above the pallet's foot when the straps are tight
   return t=>{
     // The drop starts when the track has been clear for three seconds, and never while a coach is near (clearance.mjs).
     const now=track?.at(t),u=now?now.u:(t+7)%PERIOD,wait=u>=60&&!!now
     // 0-14 down, 14-17 let go, 17-32 the empty line goes up; 18-44 the rollers take the pallet to the racks.
     // From 60 on the next pallet hangs in the hatch and waits for the lamp.
     let hy=y+HANG,py=y,px=x0,scale=1
     if(u<14){const k=ease(u/14);hy=TOP+(y+HANG-TOP)*k;py=hy-HANG}
     else if(u<17){hy=y+HANG}
     else if(u<32){hy=y+HANG+(TOP-y-HANG)*ease((u-17)/15)}
     else hy=TOP
     if(u>=18){px=x0+(x1-x0)*ease((u-18)/26)}
     if(u>=46){const k=ease((u-46)/5);px=x1+1.3*k;py=y+.9*k;scale=1-.94*ease((u-49)/3)}
     if(wait){hy=TOP+2.6*(1-ease((u-60)/6));py=hy-HANG;px=x0;scale=1}
     const sway=u<14?.09*sin(u*1.4)*(1-u/14):wait?.05*sin(t*.9)*ease(now.next/3):0
     load.visible=u<52||wait;load.position.set(px+sway,py,-z);load.scale.setScalar(scale)
     hook.position.set(x0+sway,hy,-z);hook.visible=cable.visible=u<33||wait
     cable.position.set(x0+sway,hy,-z);cable.scale.y=Math.max(.01,TOP-hy)
   }
 },[-54,75,45])
}

// ---------------------------------------------------------------- 3. totes, parcels, pick lamps, order screens
function totes(){
 machine('hall totes','0',()=>{
   const list=[0,1,2,3,4,5].map(i=>{const c=hue(i*5+2),L=LANDS[KINDS[(i*5+2)%12]]
     return add('0',model(b=>{b.chamfer(.62,.36,.8,0,.18,0,{c:[mix(c,'#1c1826',.25),c],r:.05});b.box(.66,.06,.84,0,.36,0,{c:L.metal[0]});b.box(.01,.1,.3,-.32,.2,0,{c:'#fff4da',glow:true})}),'belt tote')})
   return t=>list.forEach((o,i)=>{const u=(t*.75+i*1.65+.4)%9.9;o.position.set(-45.6,5.55,-(71.6-u));o.scale.setScalar(Math.min(1,u*2.5,(9.9-u)*2.5))})
 },[-45.6,67,40])
 machine('parcel tubes','0',()=>{
   const lines=TUBES.map(path=>{const s=[0];for(let i=1;i<path.length;i++)s.push(s[i-1]+Math.hypot(...path[i].map((v,k)=>v-path[i-1][k])));return {path,s,L:s.at(-1)}})
   const parcel=i=>add('0',model(b=>{b.chamfer(.3,.24,.26,0,0,0,{c:['#c98f55','#e6bd86'],r:.03});b.box(.31,.07,.27,0,0,0,{c:hue(i*4+1),glow:true})}),'tube parcel')
   const list=lines.flatMap((l,i)=>[0,1].map(k=>({l,o:parcel(i*2+k),off:i*1.3+k*2.9})))
   return t=>{for(const q of list){
     const d=((t+q.off)%5.8)*6.5,{path,s,L}=q.l;q.o.visible=d<L;if(d>=L)continue
     let i=1;while(s[i]<d)i++
     const f=(d-s[i-1])/(s[i]-s[i-1]),a=path[i-1],b=path[i]
     q.o.position.copy(V(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f));q.o.rotation.set(d*1.3,d*.7,0)
   }}
 },[-63,15,35])
 machine('pick lamps','0',()=>{
   const spots=[],floor=ctx.D.levels['0']+.05
   for(const [name,l,x,z,ang=0,dy=0] of ctx.P.props){
     if(l!=='0'||!REAL[name])continue
     for(const [u,h] of REAL[name]){const v=-.45;spots.push({rack:x*31+z,p:V(x+u*cos(ang)-v*sin(ang),floor+dy+h-.05,z+u*sin(ang)+v*cos(ang)),ang})}
   }
   if(!spots.length)return null
   const lamps=add('0',new T.InstancedMesh(new T.BoxGeometry(.16,.07,.05),new T.MeshBasicMaterial(),spots.length),'pick lamps')
   const M=new T.Matrix4(),q=new T.Quaternion(),s=new T.Vector3(),c=new T.Color(),up=new T.Vector3(0,1,0)
   const racks=[...new Set(spots.map(p=>p.rack))].map(k=>spots.map((p,i)=>p.rack===k?i:-1).filter(i=>i>=0))
   let step=-1
   return t=>{
     const now=Math.floor(t/1.1);if(now===step)return;step=now
     const on=new Set(racks.map((r,n)=>r[Math.floor(hash(n*13.1+Math.floor((now+n)/2))*r.length)]))
     spots.forEach((p,i)=>{const k=on.has(i);lamps.setMatrixAt(i,M.compose(p.p,q.setFromAxisAngle(up,p.ang),s.setScalar(k?1.7:1)));lamps.setColorAt(i,c.set(k?((now+i)%3?'#7dff9a':'#ffd54a'):'#2b3a4c'))})
     lamps.instanceMatrix.needsUpdate=lamps.instanceColor.needsUpdate=true
   }
 })
 machine('order screens','0',()=>{
   // Two big ones over the ready shelves: a row per order, its boxes filling until it is ready and leaves.
   const frames=model(b=>{for(const z of[15.7,18.55]){b.chamfer(.08,.98,2.1,-65.1,2.98,z,{c:['#1c1826','#2c4560'],r:.02});b.box(.03,.84,1.94,-65.05,2.98,z,{c:'#0f1a2c',glow:true});b.box(.1,.08,2.16,-65.1,3.5,z,{c:'#ff9a52'})}})
   add('0',frames,'order screen frames')
   const cells=add('0',new T.InstancedMesh(new T.BoxGeometry(.02,.12,.17),new T.MeshBasicMaterial(),2*4*9),'order screens')
   const M=new T.Matrix4(),c=new T.Color();let i=0
   for(const z of[15.7,18.55])for(let r=0;r<4;r++)for(let k=0;k<9;k++){cells.setMatrixAt(i,M.makeTranslation(-65.02,3.28-r*.2,-(z-.8+k*.2)));cells.setColorAt(i++,c.set('#22344a'))}
   let step=-1
   return t=>{
     const now=Math.floor(t/1.5);if(now===step)return;step=now;let i=0
     for(let s=0;s<2;s++)for(let r=0;r<4;r++){const u=(now+s*5+r*3)%11,fill=Math.min(7,u+1),ready=u>=7
       for(let k=0;k<9;k++)cells.setColorAt(i++,c.set(k===0?hue(s*4+r+Math.floor((now+s*5+r*3)/11)):k===1?'#0f1a2c':k-2<fill?(ready?'#7dff9a':'#5fe0ff'):'#22344a'))}
     cells.instanceColor.needsUpdate=true
   }
 })
}

// ---------------------------------------------------------------- 4. the waste line
// A glass pipe under the vault of Works Walk and up through it, then out of the yard's east wall into the chutes.
function waste(){
 const glassM=new T.MeshStandardMaterial({color:'#bfefff',emissive:'#1d4a5c',transparent:true,opacity:.36,roughness:.1,side:T.DoubleSide,depthWrite:false})
 const run=(level,name,pts,every_,speed,drop)=>machine(name,level,()=>{
   const s=[0];for(let i=1;i<pts.length;i++)s.push(s[i-1]+Math.hypot(...pts[i].map((v,k)=>v-pts[i-1][k])))
   const L=s.at(-1),pipe=new T.Group(),up=new T.Vector3(0,1,0),rings=model(b=>{
     for(let d=0;d<=L+.01;d+=L/Math.ceil(L/2.4)){let i=1;while(s[i]<d-.001)i++;const a=pts[i-1],c=pts[i],f=(d-s[i-1])/(s[i]-s[i-1]),p=a.map((v,k)=>v+(c[k]-v)*f),vert=Math.abs(c[1]-a[1])>.1
       b.ring(.25,.035,p[0],p[1],p[2],{c:'#e2b45c',n:14,m:5,...(vert?{rx:PI/2}:{ry:Math.atan2(c[2]-a[2],c[0]-a[0])+PI/2})})}
   })
   pipe.add(rings)
   for(let i=1;i<pts.length;i++){const a=V(...pts[i-1]),b=V(...pts[i]),m=new T.Mesh(new T.CylinderGeometry(.23,.23,a.distanceTo(b),12,1,true),glassM)
     m.position.lerpVectors(a,b,.5);m.quaternion.setFromUnitVectors(up,b.sub(a).normalize());pipe.add(m)}
   add(level,pipe,name+' pipe')
   const capsule=add(level,model(b=>{b.cyl(.19,.5,0,0,0,{c:['#7dff9a','#c9ffd8'],glow:true,n:10});for(const v of[-.29,.29])b.cyl(.205,.09,0,v,0,{c:'#ffd54a',glow:true,n:10});b.cyl(.195,.06,0,0,0,{c:'#1f6b46',n:10})}),'bin capsule')
   capsule.add(new T.Mesh(new T.IcosahedronGeometry(.46,1),new T.MeshBasicMaterial({color:'#2f8f5c',transparent:true,opacity:.45,depthWrite:false,blending:T.AdditiveBlending})));capsule.traverse(o=>{o.userData.moving=true})
   return t=>{
     const d=((t+every_-2)%every_)*speed;capsule.visible=d<L+(drop?1:0)
     if(!capsule.visible)return
     let i=1;while(i<s.length-1&&s[i]<d)i++
     const a=V(...pts[i-1]),b=V(...pts[i]),f=clamp((d-s[i-1])/(s[i]-s[i-1]))
     capsule.position.lerpVectors(a,b,f);capsule.quaternion.setFromUnitVectors(up,b.sub(a).normalize())
   }
 })
 const B=ctx.D.levels.B
 run('B','waste line',[[24,B+3.3,55.7],[-42,B+3.3,55.7],[-42,B+4.45,55.7]],17,7)
 run('0','waste drop',[[-57.2,3.2,89.95],[-61.06,3.2,89.95],[-61.06,2.05,89.95]],17,3.4,true)
}

// ---------------------------------------------------------------- 5. lifts
// Each door is found by looking at the wall in front of it, and gets two glazed leaves. Behind the glass the car runs
// up and down the shaft; when it stops here the leaves slide apart on a lit car with its riders or its load.
export const DOORS=[
 // [level, x, north, way the door looks (0 south, 1 east, 2 north, 3 west), width, height, kind]
 ...['0','1','2'].flatMap(l=>[[l,-20.6,28,1,1.66,2.55,'guest'],[l,20.6,28,3,1.66,2.55,'guest'],[l,0,48.6,0,1.66,2.55,'guest']]),
 ['0',-50.1,59.8,2,2.2,2.6,'freight'],['0',-46.3,59.8,2,2.2,2.6,'freight'],
 ['B',-36.6,13,0,1.8,2.35,'freight'],['B',-33.4,13,0,1.8,2.35,'freight'],['B',33.4,12,0,1.8,2.35,'freight'],['B',-42.25,40.3,0,1.8,2.35,'guest'],
 ['B',-12.1,48,0,1.8,2.35,'guest'],['B',18.1,48,0,1.8,2.35,'guest'],
]
function lifts(){
 const ray=new T.Raycaster(),meshes=g=>{const out=[];g.traverse(o=>o.isMesh&&out.push(o));return out},N=[[0,-1],[1,0],[0,1],[-1,0]],pane=new T.MeshStandardMaterial({color:'#bfefff',transparent:true,opacity:.16,roughness:.05,depthWrite:false})
 const flat=c=>new T.MeshBasicMaterial({color:c}),plane=new T.PlaneGeometry(1,1),done=new Map()
 DOORS.forEach(([level,x,z,way,w,h,kind],n)=>machine('lift '+level+' '+x+' '+z,level,()=>{
   const [nx,nz]=N[way],floor=ctx.D.levels[level]+.05
   // What is seen looking back at the door from 1.3 m out, above the heads of anyone waiting.
   ray.set(V(x+nx*1.3,floor+2.1,z+nz*1.3),new T.Vector3(-nx,0,nz));ray.far=2.2
   const seen=[];for(const [k,g] of Object.entries(ctx.groups))if(k.endsWith(level)&&!k.startsWith('moves')&&!/^(lid|roof|doors|props)/.test(k))seen.push(...meshes(g))
   const hit=ray.intersectObjects(seen,false)[0];if(!hit||hit.distance<.7)return null
   const gap=1.3-hit.distance+.02,G=new T.Group()
   G.position.copy(V(x+nx*gap,floor,z+nz*gap));G.rotation.y=way*PI/2
   const quad=(color,qw,qh,px,py,pz)=>{const m=new T.Mesh(plane,flat(color));m.scale.set(qw,qh,1);m.position.set(px,py,pz);G.add(m);return m}
   quad('#141222',w,h,0,h/2,.01)
   for(const u of[-.3,.3])quad('#3b4a5c',.035,h,u,h/2,.015)
   // the car as seen going past: cut to the doorway so it never shows above or below it
   const bits=[['#4c5f86',w-.2,h-.25,(h-.25)/2+.08,.02],['#fff0c8',w-.45,.14,h-.3,.024],['#ffd23a',w-.2,.1,.13,.024],
     ['#2b3252',.55,.8,.62,.026],['#2b3252',.4,.5,.45,.028]].map(([c,qw,qh,y,pz],i)=>({m:quad(c,qw,qh,i>2?(i===3?-.2:.24):0,y,pz),qh,y}))
   const load=model(b=>{
     if(kind==='freight'){for(const [u,v,s,c] of[[-.42,.14,.56,0],[.16,.14,.46,4],[-.36,.72,.4,7],[.5,.14,.34,2]]){const k=hue(c+n);b.chamfer(s,s*.85,.08,u,v+s*.43,0,{c:[mix(k,'#171522',.25),k],r:.025});b.box(s,.05,.012,u,v+s*.55,-.045,{c:'#fff4da'});b.box(s*.3,s*.22,.012,u,v+s*.28,-.045,{c:'#fff4da'})}
       b.box(w-.3,.1,.1,0,.14,0,{c:'#a8703f'})}
     else for(const [u,y,s,i] of[[-.34,0,1,0],[.32,0,.82,5]]){const k=hue(n+i),skin=['#c9f0d0','#ffd9a8','#d8c4ff'][(n+i)%3]
       b.at(u,y,0,0,()=>{b.chamfer(.44,.7,.08,0,.6,0,{c:[mix(k,'#171522',.2),k],r:.035});for(const x of[-.11,.11])b.box(.12,.22,.07,x,.16,0,{c:'#2a2440'})
         b.ball(.27,0,1.2,0,{c:[mix(skin,'#4c5f86',.35),skin],detail:1,s:[1,.92,.2]})
         for(const x of[-.1,.1]){b.ball(.075,x,1.23,-.06,{c:'#ffffff',glow:true,detail:1,s:[1,1,.3]});b.ball(.035,x,1.23,-.085,{c:'#171522',glow:true,detail:1,s:[1,1,.3]});b.bar([[x*.7,1.42,0],[x*1.9,1.66,0]],.016,{c:skin,n:4});b.ball(.045,x*1.9,1.67,0,{c:'#ffd54a',glow:true,detail:0})}},s)}
   });load.position.z=.03;G.add(load)
   const leaf=side=>{const g=model(b=>{const q=w/2
     for(const u of[-q/2+.04,q/2-.04])b.box(.08,h,.035,u,h/2,0,{c:kind==='freight'?'#98a3b4':'#e2b45c'})
     for(const [v,t] of[[.3,.6],[h-.08,.16],[1.05,.07]])b.box(q,t,.035,0,v,0,{c:kind==='freight'?'#aab4c2':'#8d5a2b'})
     b.box(.035,.3,.02,-side*(q/2-.08),1.2,-.03,{c:'#1f2433'})})
     const glass=new T.Mesh(plane,pane);glass.scale.set(w/2-.1,h-.75,1);glass.position.set(0,.6+(h-.75)/2,0);g.add(glass);g.position.set(side*w/4,0,.06);G.add(g);return g}
   const leaves=[leaf(-1),leaf(1)]
   const arrows=[0,1].map(i=>{const m=new T.Mesh(new T.CircleGeometry(.1,3),new T.MeshBasicMaterial({color:'#3b4a5c',side:T.DoubleSide}));m.position.set(i?.15:-.15,h+.16,.06);m.rotation.z=i?-PI/2:PI/2;G.add(m);return m})
   add(level,G,'lift car')
   const PERIOD=20+(n%4)*4,phase=n*7.3,OPEN=10
   return t=>{
     const T0=t+phase,u=((T0%PERIOD)+PERIOD)%PERIOD,up=Math.floor(T0/PERIOD)&1?1:-1
     const open=ease((u-.6)/1.3)*(1-ease((u-OPEN+1.3)/1.3))
     // here until the doors have closed, then away along the shaft and back again
     const away=clamp((u-OPEN)/2.2),back=clamp((u-PERIOD+2.2)/2.2),off=u<OPEN?0:u<PERIOD-2.2?away*away*h:-(1-back)*(1-back)*h
     for(const q of bits){const y=q.y+off*up,lo=Math.max(.02,y-q.qh/2),hi=Math.min(h-.02,y+q.qh/2);q.m.visible=hi>lo;q.m.position.y=(lo+hi)/2;q.m.scale.y=Math.max(.001,hi-lo)}
     load.visible=off===0;if(load.visible)bits[3].m.visible=bits[4].m.visible=false
     leaves[0].position.x=-w/4-open*w*.46;leaves[1].position.x=w/4+open*w*.46
     for(const l of leaves)l.scale.x=1-.82*open
     arrows.forEach((m,i)=>m.material.color.set((i===0)===(up>0)?(u<OPEN?'#7dff9a':Math.floor(t*3)%2?'#ffb03a':'#3b4a5c'):'#3b4a5c'))
   }
 }))
}

let moves
export function work(m){moves=m;tuggers();freight();totes();waste();lifts()}
