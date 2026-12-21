// Art Room (#45) seat: art-clock. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Decisions carried here (coordination/art-room/applied/clock.md): seat D of the Opus walkthrough, "One-Note Marble Run".
//   L3 Clock Garden (level 1, x -35.5..-26, z 39..52, ceiling 4.7 m): a brass chime post at the doorway strikes one note; a marble
//   corkscrews up the post, crosses overhead to the west wall, passes through four ORIGINAL wind-up toy stations (Tick-Top, Cog Strider,
//   Pendulum Moon, Gear Bloom), crosses the north opening on a hung bridge and drops down a glass chute into a child-height catch bowl.
//   Loopworks gearing (schedule row set-loop, "gearing into marble wall") fills the east gallery panel above the L3/W run.
// Groups: 'clock1' by day, 'night1' for lights shown with the Night button (the level cut keeps both).
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'

const FL=6.08                                   // level-1 floor finish
const PI=Math.PI
const BR='#e6b64a', BR2='#b98524', TIM='#8a5530', TIM2='#c48a52', PLUM='#2b1636', PLUM2='#55306a'
const TEAL='#4cd6c5', CORAL='#ff7583', CREAM='#fff1c4', AMB='#ffb845', GLASS='#8fe9dc'
const RAIL='#ffd878'
const Y=h=>FL+h
const add=(name,m)=>ctx.groups[name].add(m)
const vec=a=>new T.Vector3(a[0],a[1],a[2])

// Orientation from two plan-space axis directions (local X, local Y); local Z follows the right-hand rule in scene space.
function qOrient(X,Y){
 const x=V(...X).normalize(),y=V(...Y).normalize(),z=new T.Vector3().crossVectors(x,y).normalize()
 y.crossVectors(z,x)
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
}
// A flat disc of radius r and thickness t whose face looks along the plan-space normal n.
function disc(x,y,z,r,t,n,c,lit=false,kind='post'){
 const N=vec(n).normalize(),p=new T.Vector3().crossVectors(N,new T.Vector3(0,1,0))
 if(p.lengthSq()<1e-4)p.set(1,0,0)
 ctx.put(kind,x,y,z,r,t,r,c,qOrient(p.toArray(),N.toArray()),0,0,lit)
}
// A box running from a to b (plan [x,y,z]), w across (horizontal), t thick.
function plank(a,b,w,t,c,lit=false){
 const d=vec(b).sub(vec(a)),len=d.length();d.normalize()
 let l=new T.Vector3().crossVectors(d,new T.Vector3(0,1,0));if(l.lengthSq()<1e-6)l.set(1,0,0);l.normalize()
 const n=new T.Vector3().crossVectors(l,d).normalize()
 ctx.put('box',(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,t,len,c,qOrient(l.toArray(),n.toArray()),0,0,lit)
}
const blk=(x,h0,z,w,h,d,c,lit=false)=>ctx.put('box',x,Y(h0)+h/2,z,w,h,d,c,0,0,0,lit)
const marble=(x,h,z,c)=>{ctx.put('seed',x,Y(h),z,.095,.095,.095,c,0,0,0,true);ctx.put('seed',x+.025,Y(h)+.04,z-.04,.026,.026,.026,'#ffffff',0,0,0,true)}
const helix=(cx,cz,r,h0,h1,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const t=i/n,a=a0+(a1-a0)*t;return [cx+r*cos(a),Y(h0+(h1-h0)*t),cz+r*sin(a)]})

// Toothed gear in a vertical plane. ax 'x' faces east/west (plane z-y at x=cx), ax 'z' faces north/south (plane x-y at z=cz).
function gear(ax,cx,h,cz,r,teeth,thick,c,jewel=true,phase=0){
 const {put}=ctx,y=Y(h),tl=Math.max(.05,r*.16),tw=Math.max(.045,r*PI/teeth*.85)
 for(let i=0;i<teeth;i++){
   const a=phase+i/teeth*PI*2,rr=r+tl*.35
   if(ax==='z')put('box',cx+rr*cos(a),y+rr*sin(a),cz,tl,tw,thick,c,0,0,a)
   else put('box',cx,y+rr*sin(a),cz+rr*cos(a),thick,tw,tl,c,a+PI,0,0)
 }
 // rim, inner ring, spokes, hub
 const rim=(rad,tube)=>{ax==='z'?put('band',cx,y,cz,rad,rad,tube,c):put('band',cx,y,cz,rad,rad,tube,c,0,PI/2,0)}
 rim(r,thick/.068);rim(r*.46,thick/.068*.8)
 for(let i=0;i<5;i++){
   const a=phase+i/5*PI*2+.3,m=r*.73
   if(ax==='z')put('box',cx+m*cos(a),y+m*sin(a),cz,r*.56,thick*.9,thick,c,0,0,a)
   else put('box',cx,y+m*sin(a),cz+m*cos(a),thick,thick*.9,r*.56,c,a+PI+PI/2,0,0)
 }
 const hub=ax==='z'?[0,0,1]:[1,0,0]
 disc(cx,y,cz,r*.17,thick*1.5,hub,BR2)
 if(jewel)ctx.put('seed',cx+(ax==='x'?-.012:0),y,cz+(ax==='z'?-.012:0),r*.075,r*.075,r*.075,AMB,0,0,0,true)
}

// Orientation aligning a torus ('band', hole along local +Z) perpendicular to a plan-space tangent.
function qAxisZ(tan){
 const z=V(...tan).normalize()
 const x=new T.Vector3().crossVectors(new T.Vector3(0,1,0),z)
 if(x.lengthSq()<1e-4)x.set(1,0,0)
 x.normalize()
 const y=new T.Vector3().crossVectors(z,x).normalize()
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
}
// Wall bracket: horizontal brass arm plus downward diagonal knee brace from under the rail to a wall plane.
function wallBracket(p,ax,val,drop=.28){
 const {beam,put}=ctx,pp=[p[0],p[1]-.02,p[2]]
 const q=ax==='x'?[val,p[1]-.02,p[2]]:[p[0],p[1]-.02,val]
 beam(pp,q,.014,BR2)
 beam(pp,[q[0],q[1]-drop,q[2]],.012,BR2)
 put('seed',pp[0],pp[1],pp[2],.024,.018,.024,BR2)
}
// Overhead stirrup-yoke hanger for the arc across the west aisle: clears rails and marble, anchors to ceiling soffit.
function arcHanger(P,i,w,topH=4.62){
 const {beam,put}=ctx,p=P[i]
 const t=P[Math.min(P.length-1,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize()
 const lat=new T.Vector3().crossVectors(t,new T.Vector3(0,1,0)).normalize(),s=w/2+.045
 const L0=[p.x+lat.x*s,p.y-.025,p.z+lat.z*s],R0=[p.x-lat.x*s,p.y-.025,p.z-lat.z*s]
 const L1=[L0[0],p.y+.17,L0[2]],R1=[R0[0],p.y+.17,R0[2]],top=[p.x,p.y+.27,p.z]
 beam(L0,R0,.012,BR2);put('seed',L0[0],L0[1],L0[2],.022,.022,.022,BR2);put('seed',R0[0],R0[1],R0[2],.022,.022,.022,BR2)
 beam(L0,L1,.009,BR);beam(R0,R1,.009,BR);beam(L1,top,.009,BR);beam(R1,top,.009,BR)
 put('post',top[0],top[1],top[2],.024,.045,.024,BR2)
 beam(top,[p.x,Y(topH+.04),p.z],.012,BR)
 put('post',p.x,Y(topH),p.z,.055,.035,.055,BR2)
}
// Twin-rod saddle hanger for the hung north-opening bridge: sits flush under the timber bed, clears rails and marble.
function bridgeHanger(P,i,w,topH=4.64){
 const {beam,put}=ctx,p=P[i]
 const t=P[Math.min(P.length-1,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize()
 const lat=new T.Vector3().crossVectors(t,new T.Vector3(0,1,0)).normalize(),s=w/2+.045,c=s+.025
 const L0=[p.x+lat.x*s,p.y-.025,p.z+lat.z*s],R0=[p.x-lat.x*s,p.y-.025,p.z-lat.z*s]
 beam(L0,R0,.013,BR2);put('seed',L0[0],L0[1],L0[2],.024,.024,.024,BR2);put('seed',R0[0],R0[1],R0[2],.024,.024,.024,BR2)
 beam(L0,[L0[0],Y(topH+.03),L0[2]],.011,BR);beam(R0,[R0[0],Y(topH+.03),R0[2]],.011,BR)
 plank([p.x+lat.x*c,Y(4.615),p.z+lat.z*c],[p.x-lat.x*c,Y(4.615),p.z-lat.z*c],.055,.035,BR2)
}

// Rail: two brass rails over a timber bed, following a smooth path of [x, h, z]; optional brackets to a wall plane.
function track(pts,{w=.17,rail=.02,wall=null,gap=.9,bed=TIM2}={}){
 const {tube}=ctx
 const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],Y(p[1]),p[2])),false,'centripetal')
 const n=Math.max(6,Math.ceil(cv.getLength()/.28)),P=cv.getPoints(n)
 const L=[],R=[]
 P.forEach((p,i)=>{
   const t=cv.getTangentAt(i/n),lat=new T.Vector3().crossVectors(t,new T.Vector3(0,1,0)).normalize()
   L.push([p.x+lat.x*w/2,p.y+.05,p.z+lat.z*w/2]);R.push([p.x-lat.x*w/2,p.y+.05,p.z-lat.z*w/2])
 })
 tube(L,rail,RAIL,true,true);tube(R,rail,RAIL,true,true)
 for(let i=0;i<n;i++)plank([P[i].x,P[i].y,P[i].z],[P[i+1].x,P[i+1].y,P[i+1].z],w+.02,.03,bed)
 if(wall){
   let acc=gap*.5
   for(let i=1;i<n;i++){
     acc+=P[i].distanceTo(P[i-1]);if(acc<gap)continue;acc=0
     const p=P[i],[ax,val]=wall
     if(Math.abs((ax==='x'?p.x:p.z)-val)>.7)continue
     wallBracket([p.x,p.y,p.z],ax,val)
   }
 }
 return P
}
// Soft gear-shaped light, additive: the "gear shadow" thrown by the Loopworks wheels at night.
let gearMat
function gearLight(){
 if(gearMat)return gearMat
 const cv=document.createElement('canvas');cv.width=cv.height=256
 const a=cv.getContext('2d');a.translate(128,128);a.fillStyle='rgba(255,196,110,.62)'
 const N=14;a.beginPath()
 for(let i=0;i<N*4;i++){const ang=i/(N*4)*PI*2,r=(i%4<2)?122:98;i?a.lineTo(r*cos(ang),r*sin(ang)):a.moveTo(r*cos(ang),r*sin(ang))}
 a.closePath();a.fill()
 a.globalCompositeOperation='destination-out'
 for(let i=0;i<5;i++){const a0=i/5*PI*2+.2,a1=a0+PI*2/5-.42;a.beginPath();a.arc(0,0,82,a0,a1);a.arc(0,0,34,a1,a0,true);a.closePath();a.fill()}
 a.beginPath();a.arc(0,0,14,0,PI*2);a.fill()
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
 return gearMat=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2})
}
const plane=new T.PlaneGeometry(1,1)
function shadow(x,y,z,r,spin,kind){      // kind 'floor' | 'west' | 'north'
 const m=new T.Mesh(plane,gearLight());m.position.copy(V(x,y,z));m.scale.setScalar(r*2)
 if(kind==='floor')m.rotation.set(-PI/2,0,spin)
 else if(kind==='west')m.rotation.set(0,PI/2,spin)
 else m.rotation.set(0,0,spin)
 add('night1',m)
}

export default function build(){
 const {put,box,beam,tube,sign,group}=ctx
 group('clock1')

 // ====================================================================================================================
 // MARBLE WALL: three timber and plum gallery panels (the stair block gives the west face; the north return gives the north
 // face; the east face floats above the L3/W run). The panels carry the run, the Loopworks gearing and the toy ledges.
 // ====================================================================================================================
 const TOP=4.34
 function panel(kind,a,b,c0,c1){    // kind 'x' (west/east face, a..b along z) or 'z' (north face, a..b along x)
   const len=b-a,mid=(a+b)/2,h0=c0,hh=c1-c0
   if(kind==='W')box(-35.45,Y(h0+hh/2),mid,.08,hh,len,PLUM)
   if(kind==='N')box(mid,Y(h0+hh/2),51.78,len,hh,.08,PLUM)
   if(kind==='E')box(-26.26,Y(h0+hh/2),mid,.08,hh,len,PLUM)
 }
 panel('W',43.05,51.78,.05,TOP);panel('N',-35.41,-31.25,.05,TOP);panel('E',42.0,51.78,2.15,TOP)
 // timber wainscot, brass cap rails and vertical ribs
 box(-35.41,Y(.5),47.42,.04,.9,8.7,TIM);box(-35.395,Y(.97),47.42,.06,.05,8.7,BR)
 box(-33.33,Y(.5),51.76,4.16,.9,.04,TIM);box(-33.33,Y(.97),51.74,4.16,.05,.06,BR)
 for(const z of [43.1,44.6,46.1,47.6,49.1,50.6,51.75])box(-35.395,Y(2.66),z,.04,3.4,.1,TIM)
 for(const x of [-35.38,-34.0,-32.6,-31.28])box(x,Y(2.66),51.745,.1,3.4,.04,TIM)
 box(-35.39,Y(TOP),47.42,.08,.07,8.75,BR);box(-33.33,Y(TOP),51.77,4.2,.07,.1,BR)
 box(-26.255,Y(TOP),46.9,.09,.07,9.84,BR);box(-26.255,Y(2.15),46.9,.1,.09,9.84,BR2)
 for(const z of [42.05,44.0,46.0,48.0,50.0,51.7])box(-26.28,Y(3.25),z,.05,2.1,.1,TIM)
 // floor-to-ceiling timber posts behind the east gallery panel and at its ends
 for(const z of [42.0,49.35,51.72])box(-26.1,Y(2.35),z,.14,4.7,.14,TIM)
 box(-26.1,Y(4.55),46.9,.14,.1,9.86,BR2)

 // ====================================================================================================================
 // LOOPWORKS GEARING (set-loop): a six-wheel train on the east gallery panel above the L3/W run, with a smaller train on the
 // north and west panels. All wheels are brass with a lit amber jewel; none touches the run, which keeps to the corners.
 // ====================================================================================================================
 {
   const gx=-26.335
   gear('x',gx,3.3,43.4,1.0,20,.06,BR);gear('x',gx-.02,3.3,45.1,.7,14,.06,BR2,true,PI/14)
   gear('x',gx,3.95,46.15,.5,10,.06,BR);gear('x',gx-.02,2.65,46.1,.45,9,.06,BR,true,.2)
   gear('x',gx-.02,3.8,47.2,.6,12,.06,BR2,true,.1);gear('x',gx,3.1,48.4,.75,15,.06,BR)
   // north panel: a dial and a two-wheel train, below the run
   gear('z',-34.3,2.3,51.7,.62,12,.06,BR,true);gear('z',-32.75,1.9,51.7,.78,16,.06,BR2,true,.18)
   gear('z',-33.55,3.15,51.7,.3,8,.05,BR)
   // west panel: wheels above and below the climbing run
   gear('x',-35.37,3.85,44.6,.45,10,.05,BR2);gear('x',-35.37,3.55,45.7,.3,8,.05,BR,true,.2)
   gear('x',-35.37,1.95,49.8,.75,15,.06,BR);gear('x',-35.38,1.35,51.15,.5,10,.06,BR2,true,.15)
   // a lit dial among the north wheels: the garden's clock face
   disc(-35.0,Y(1.75),51.72,.42,.05,[0,0,-1],CREAM,true)
   disc(-35.0,Y(1.75),51.70,.34,.02,[0,0,-1],PLUM2)
   for(let i=0;i<12;i++){const a=i/12*PI*2;box(-35.0+.29*cos(a),Y(1.75)+.29*sin(a),51.69,.03,.03,.02,CREAM,0,0,0,true)}
   put('box',-35.0,Y(1.75)+.1,51.685,.025,.2,.015,CREAM,0,0,0,true);put('box',-34.93,Y(1.75)+.0,51.685,.17,.025,.015,CORAL,0,0,0,true)
 }

 // ====================================================================================================================
 // CHIME POST at the doorway (-33.6, 40.5): chime bars at 0.9 m, a mast with a corkscrew rail, the first marble in its cup.
 // ====================================================================================================================
 const CX=-33.6,CZ=40.5
 put('post',CX,Y(.04),CZ,.38,.08,.38,BR2);put('post',CX,Y(.35),CZ,.2,.55,.2,TIM)      // plinth drum
 box(CX,Y(.05),CZ,.5,.1,.5,PLUM2)
 put('post',CX,Y(1.5),CZ,.035,2.1,.035,BR);put('seed',CX,Y(2.6),CZ,.07,.07,.07,AMB,0,0,0,true)   // mast and finial
 // chime rack: an arm 0.4 m in front of the mast carrying five hanging tubes
 box(CX,Y(.98),CZ-.4,1.3,.05,.05,TIM)
 beam([CX,Y(.98),CZ],[CX-.62,Y(.98),CZ-.4],.016,BR2);beam([CX,Y(.98),CZ],[CX+.62,Y(.98),CZ-.4],.016,BR2)
 ;[-.54,-.27,0,.27,.54].forEach((dx,i)=>{
   const len=[.55,.48,.42,.36,.3][i]
   beam([CX+dx,Y(.98),CZ-.4],[CX+dx,Y(.98-len),CZ-.4],.03,i===3?CORAL:BR)
   put('seed',CX+dx,Y(.99),CZ-.4,.045,.04,.045,BR2)
 })
 // mallet frozen mid-strike on the fourth tube, with three one-note ripples
 beam([CX+.61,Y(.98),CZ-.4],[CX+.31,Y(.65),CZ-.48],.018,TIM)
 put('seed',CX+.31,Y(.65),CZ-.48,.06,.06,.06,CORAL)
 ;[.1,.17,.24].forEach((r,i)=>put('band',CX+.27,Y(.65),CZ-.47,r,r,.5,i===1?CREAM:TEAL,0,PI/2*0,0,true))
 box(CX,Y(.22),CZ-.21,.65,.17,.07,PLUM2)
 sign('One note',CX,Y(.22),CZ-.25,.62,.14,'#2a1c3c',0,'#ffdf94')
 // corkscrew: the struck note spins the first marble up the mast, then the rail leaves over the west aisle at 2.4 m
 const hx=helix(CX,CZ,.3,1.0,2.4,0,PI*3,26)
 tube(hx,.03,BR,false,true);tube(helix(CX,CZ,.3,1.0,2.4,0,PI*3,26).map(p=>[CX+(p[0]-CX)*.78,p[1]+.05,CZ+(p[2]-CZ)*.78]),.012,BR,false,true)
 for(let i=1;i<hx.length;i+=3)beam([CX,hx[i][1],CZ],hx[i],.008,BR2)
 // Launch cup arm and braced takeoff bracket anchoring the corkscrew-to-arc junction to the chime mast.
 beam([CX,Y(.98),CZ],[CX+.3,Y(.98),CZ],.012,BR2);put('post',CX,Y(.98),CZ,.05,.035,.05,BR2)
 put('post',CX,Y(2.38),CZ,.058,.05,.058,BR2);put('post',CX,Y(2.12),CZ,.052,.04,.052,BR2)
 beam([CX,Y(2.38),CZ],[CX-.3,Y(2.38),CZ],.016,BR2);beam([CX,Y(2.12),CZ],[CX-.3,Y(2.38),CZ],.013,BR2)
 put('seed',CX-.3,Y(2.38),CZ,.036,.028,.036,BR2)
 put('seed',CX+.3,Y(.98),CZ,.1,.045,.1,BR2)
 marble(CX+.3,1.09,CZ,'#74ffec')                                   // marble 1: launch
 const arcEnd=[-35.2,2.62,43.3]
 const arc=track([[CX-.3,2.4,CZ],[-34.3,2.42,41.4],[-34.9,2.5,42.4],arcEnd],{w:.17})
 for(const i of [4,8])arcHanger(arc,i,.17)

 // ====================================================================================================================
 // WEST RUN along the stair wall (x -35.2, within 0.3 m of the panel), through two wind-up toy stations.
 // ====================================================================================================================
 const WX=-35.2
 track([arcEnd,[WX,2.35,43.85],[WX,2.04,44.3]],{w:.16,wall:['x',-35.41]})
 wallBracket([arcEnd[0],Y(arcEnd[1]),arcEnd[2]],'x',-35.41)
 wallBracket([WX,Y(2.04),44.28],'x',-35.41)
 // ---- Station 1 "Tick-Top": a spring-legged top that bounces each marble up to the next rail
 {
   const cx=-35.17,cz=44.65,h0=1.0
   box(cx,Y(h0),cz,.48,.06,1.4,TIM2);box(-34.925,Y(h0+.03),cz,.03,.09,1.4,BR)
   for(const z of [44.15,45.15])beam([-35.41,Y(.55),z],[-34.97,Y(h0-.02),z],.02,BR2)
   put('post',cx,Y(h0+.09),cz,.24,.06,.24,BR2)
   tube(helix(cx,cz,.09,h0+.1,h0+.55,0,PI*12,48),.013,BR,false,true)
   put('flute',cx,Y(h0+.64),cz,.27,.12,.27,TEAL);put('flute',cx,Y(h0+.75),cz,.19,.11,.19,CORAL);put('flute',cx,Y(h0+.85),cz,.12,.1,.12,CREAM)
   put('dome',cx,Y(h0+.88),cz,.11,.1,.11,BR,PI,0,0)               // catch cup (marble enters from the south rail at 2.0 m)
   // Freeze the rebound. The spring collar pulls the short end up, driving the
   // long arm down onto the bell. A winding key faces the aisle on the pivot.
   const face=-35.0,pivot=45.06,bell=45.91
   put('post',cx,Y(1.51),cz,.12,.07,.12,BR2)
   beam([cx,Y(1.51),cz],[face,Y(1.51),cz],.04,BR)
   beam([face,Y(1.04),pivot],[face,Y(1.43),pivot],.055,TIM)
   plank([face,Y(1.51),cz],[face,Y(1.33),45.57],.055,.078,TEAL)
   disc(face,Y(1.51),cz,.052,.07,[1,0,0],CORAL)
   disc(face,Y(1.43),pivot,.12,.09,[1,0,0],PLUM2)
   disc(face+.05,Y(1.43),pivot,.07,.05,[1,0,0],BR)
   for(const side of [-1,1]){
     const loop=pivot+side*.125
     for(let j=0;j<8;j++){
       const point=a=>[face+.06,Y(1.43+.108*sin(a)),loop+.108*cos(a)]
       beam(point(j*PI/4),point((j+1)*PI/4),.023,RAIL,true)
     }
   }
   // Offset the hammer back into the plane of the flared lip.
   beam([face,Y(1.33),45.57],[cx,Y(1.33),45.57],.04,BR)
   put('round',cx,Y(1.33),45.57,.11,.11,.11,CORAL)
   box(cx,Y(2.03),bell,.48,.08,.14,TIM)
   put('post',cx,Y(1.94),bell,.045,.18,.045,BR2)
   put('dome',cx,Y(1.74),bell,.145,.16,.145,BR)
   put('flute',cx,Y(1.54),bell,.23,.4,.23,BR)
   put('post',cx,Y(1.35),bell,.235,.055,.235,RAIL,0,0,0,true)
   put('post',cx,Y(1.31),bell,.21,.035,.21,PLUM)
   put('round',cx,Y(1.26),bell,.082,.09,.082,CORAL)
   for(const angle of [-.55,0,.55]){
     const ray=r=>[cx,Y(1.35+r*sin(angle)),bell+r*cos(angle)]
     beam(ray(.28),ray(.42),.019,CREAM,true)
   }
 }
 track([[WX,2.04,44.9],[WX,2.35,45.4],[WX,2.55,46.2],[WX,2.3,46.65]],{w:.16,wall:['x',-35.41]})
 wallBracket([WX,Y(2.07),44.95],'x',-35.41);wallBracket([WX,Y(2.31),46.62],'x',-35.41)
 // ---- Station 2 "Cog Strider": three legs, a cog torso, a lantern head and a basket arm that lifts the marble
 {
   const cx=-35.17,cz=47.35,h0=1.4
   box(cx,Y(h0),cz,.48,.06,1.4,TIM2);box(-34.925,Y(h0+.03),cz,.03,.09,1.4,BR)
   for(const z of [46.85,47.85])beam([-35.41,Y(.95),z],[-34.97,Y(h0-.02),z],.02,BR2)
   const feet=[[-34.98,cz],[-35.28,cz+.3],[-35.28,cz-.3]],body=[cx,Y(h0+.85),cz]
   feet.forEach(([x,z])=>{beam([x,Y(h0+.04),z],body,.03,BR2);put('post',x,Y(h0+.04),z,.07,.04,.07,CORAL)})
   gear('x',cx+.02,h0+.85,cz,.22,11,.07,CORAL,true)
   put('seed',cx,Y(h0+1.18),cz,.11,.11,.11,AMB,0,0,0,true);put('dome',cx,Y(h0+1.2),cz,.14,.09,.14,PLUM2)   // lantern head and cap
   // marble basket on a lifting arm
   beam([cx,Y(h0+.95),cz],[WX,Y(h0+.7),cz-.3],.018,BR2);put('dome',WX,Y(h0+.7),cz-.3,.11,.09,.11,BR,PI,0,0)
   marble(WX,2.17,cz-.3,'#ff9a3c')                               // marble 2: carried by the Strider
   put('post',cx,Y(h0+.98),cz+.3,.06,.02,.06,AMB,qOrient([1,0,0],[0,0,1]),0,0,true)   // wind key
 }
 track([[WX,2.1,47.0],[WX,2.55,47.8],[WX,3.05,48.7],[WX,3.35,49.9],[WX,3.55,50.9],[-35.0,3.68,51.4],[-34.6,3.72,51.5]],{w:.16,wall:['x',-35.41]})
 wallBracket([WX,Y(2.1),47.0],'x',-35.41,.26)

 // ---- Optional companion: a small Turning Tree mechanism sample for the L3/I stock ("beside the marble clock")
 {
   const cx=-35.17,cz=50.35,h0=1.15
   box(cx,Y(h0),cz,.48,.06,1.2,TIM2);box(-34.925,Y(h0+.03),cz,.03,.09,1.2,BR)
   for(const z of [49.9,50.8])beam([-35.41,Y(.75),z],[-34.97,Y(h0-.02),z],.02,BR2)
   put('flute',cx,Y(h0+.12),cz,.12,.14,.12,'#c0622f')                // clay planter
   put('post',cx,Y(h0+.38),cz,.025,.4,.025,TIM)                       // trunk
   ;[[.18,0,.25],[.3,.12,-.2],[.42,.1,.15]].forEach(([dh,dz,dx],i)=>{
     const ba=[cx+dx*.6,Y(h0+.22+dh*1.15),cz+dz*1.5],bb=[cx+dx*2,Y(h0+.3+dh*1.3),cz+dz*3]
     beam([cx,ba[1],cz],bb,.011,TIM);put('post',cx,ba[1],cz,.04,.025,.04,BR)           // bough with a brass collar
     put('band',bb[0],bb[1]+.05,bb[2],.07,.07,.5,AMB,0,PI/2,0,true)                     // open amber ribbon loop
   })
   sign('Turning Tree',cx+.0,Y(h0+.04),cz-.6+.0,.4,.1,'#1b3a2f',-PI/2*0,'#bff5c0')
 }

 // ====================================================================================================================
 // NORTH RUN: Station 3 "Pendulum Moon" and the peak at 4.2 m, then the hung bridge over the north opening.
 // ====================================================================================================================
 const NZ=51.5
 track([[-34.6,3.72,NZ],[-34.0,3.76,NZ],[-33.3,3.86,NZ],[-32.5,4.0,NZ],[-31.4,4.2,NZ]],{w:.16,wall:['z',51.81]})
 wallBracket([-34.6,Y(3.72),NZ],'z',51.81);wallBracket([-31.4,Y(4.2),NZ],'z',51.81)
 {
   // a brass crescent bob swings from a pivot on the panel and nudges the rail's tipping lever
   const pv=[-32.95,Y(4.12),51.69],L=1.0,an=.44,bob=[pv[0]+L*sin(an),pv[1]-L*cos(an),51.69]
   beam(pv,bob,.014,BR);put('seed',pv[0],pv[1],51.7,.06,.06,.06,AMB,0,0,0,true)
   disc(bob[0],bob[1],51.7,.34,.04,[0,0,-1],BR)
   disc(bob[0]+.17,bob[1]+.1,51.68,.29,.03,[0,0,-1],PLUM)            // the bite that makes the crescent
   beam([bob[0]-.05,bob[1]+.28,51.62],[-32.5,Y(3.97),NZ],.012,BR2)   // trip rod up to the rail lever
   put('seed',-32.5,Y(4.02),NZ,.045,.045,.045,CORAL)
 }
 // bridge across the north opening, hung from the ceiling on twin brass rods cradling the timber bed
 const bridge=track([[-31.4,4.2,NZ],[-30.2,4.17,NZ],[-29.0,4.08,NZ],[-27.8,3.94,NZ],[-26.65,3.74,51.45]],{w:.24,rail:.024})
 for(const i of [4,9,14])bridgeHanger(bridge,i,.24)
 box(-29.0,Y(4.64),NZ,4.8,.06,.14,TIM);box(-29.0,Y(4.64),NZ,4.8,.02,.2,BR2)           // ceiling batten the rods hang from
 marble(-29.0,4.17,NZ,CREAM)                                      // marble 3: crossing

 // ====================================================================================================================
 // EAST / NE CORNER: Station 4 "Gear Bloom", the glass chute and the catch bowl.
 // ====================================================================================================================
 {
   const bx=-26.52,bz=51.15,bh=3.45
   box(-26.46,Y(3.1),51.2,.32,.04,.9,TIM2);box(-26.3,Y(3.1),51.2,.04,.46,.9,BR2)
   beam([-26.3,Y(2.8),51.0],[-26.46,Y(3.1),51.0],.014,BR2);beam([-26.3,Y(2.8),51.4],[-26.46,Y(3.1),51.4],.014,BR2)
   put('post',bx,Y(3.28),bz,.03,.3,.03,BR)
   put('dome',bx,Y(bh),bz,.17,.11,.17,BR,PI,0,0)
   for(let i=0;i<8;i++){                                           // eight open petals, alternating coral and gold
     const a=i/8*PI*2,out=[cos(a)*sin(.62),cos(.62),sin(a)*sin(.62)]
     put('spire',bx+cos(a)*.17,Y(bh+.08)+.07,bz+sin(a)*.17,.055,.26,.055,i%2?CORAL:BR,qOrient([-out[2],0,out[0]].map(v=>v||0),out))
   }
   put('seed',bx,Y(bh+.02),bz,.05,.05,.05,AMB,0,0,0,true)
   disc(-26.335,Y(3.45),bz+.25,.1,.03,[1,0,0],BR2);put('seed',-26.35,Y(3.45),bz+.25,.03,.03,.03,AMB,0,0,0,true)   // wind key plate
   // glass chute from the bloom, hugging the east post and falling to the bowl
   const chute=[[-26.6,3.38,51.05],[-26.58,3.1,50.85],[-26.55,2.5,50.62],[-26.55,1.9,50.4],[-26.62,1.4,50.28],[-26.85,1.05,50.3],[-27.1,.96,50.45]]
   const chuteCv=new T.CatmullRomCurve3(chute.map(p=>new T.Vector3(p[0],Y(p[1]),p[2])))
   tube(chute.map(p=>[p[0],Y(p[1]),p[2]]),.045,GLASS,false,true)
   box(-26.25,Y(1.32),50.45,.07,2.64,.45,TIM)
   // Bloom exit ferrule and shelf pass-through grommet with back-plate bracket.
   put('band',-26.6,Y(3.38),51.05,.056,.056,.28,BR,qAxisZ(chuteCv.getTangent(0).toArray()))
   put('band',-26.58,Y(3.1),50.85,.058,.058,.32,BR,PI/2,0,0)
   beam([-26.3,Y(3.1),50.85],[-26.525,Y(3.1),50.85],.016,BR2)
   for(const [x,h,z] of chute.slice(2,5)){
     beam([-26.25,Y(h),z],[x+.056,Y(h),z],.018,BR2)
     put('band',x,Y(h),z,.061,.061,.26,BR,PI/2,0,0)
   }
   // Catch-bowl rim cradle supporting the lower chute bend and brass nozzle lip at the mouth.
   const rimP=chuteCv.getPoint(.924),rimT=chuteCv.getTangent(.924)
   put('band',rimP.x,rimP.y,rimP.z,.056,.056,.28,BR,qAxisZ(rimT.toArray()))
   beam([rimP.x,Y(.82),rimP.z],[rimP.x,rimP.y-.052,rimP.z],.014,BR2)
   put('seed',rimP.x,Y(.82),rimP.z,.03,.024,.03,BR2)
   put('band',-27.1,Y(.96),50.45,.05,.05,.26,BR,qAxisZ(chuteCv.getTangent(1).toArray()))
   marble(-26.55,2.05,50.45,'#c9a0ff')                              // marble 4: in the chute
   // bridge's last rail runs into the bloom, anchored at the east gallery panel clear of the wind key plate
   track([[-26.65,3.74,51.45],[-26.56,3.55,51.25],[bx,bh+.08,bz]],{w:.15})
   beam([-26.65,Y(3.72),51.45],[-26.28,Y(3.72),51.45],.014,BR2)
   beam([-26.65,Y(3.72),51.45],[-26.28,Y(3.44),51.62],.012,BR2)
   put('seed',-26.65,Y(3.72),51.45,.024,.018,.024,BR2)
 }
 // catch bowl at child height (rim 0.82 m) on a pedestal, with a lit pearl at its heart
 {
   const bx=-27.25,bz=50.7
   put('post',bx,Y(.04),bz,.3,.08,.3,BR2);put('post',bx,Y(.295),bz,.09,.49,.09,TIM)
   // The open hemisphere meets the collar below and exposes the pearl from above.
   put('post',bx,Y(.54),bz,.15,.06,.15,TIM2)
   put('dome',bx,Y(.82),bz,.42,.25,.42,BR,PI,0,0)
   put('band',bx,Y(.82),bz,.42,.42,.58,BR2,PI/2,0,0)
   marble(bx,.67,bz,'#fff6cd')
   box(bx,Y(.27),bz-.11,.6,.16,.08,PLUM2)
   sign('Catch bowl',bx,Y(.27),bz-.155,.56,.12,'#2a1c3c',0,'#ffdf94')
 }

 // ====================================================================================================================
 // NIGHT: gear-shadow light across the aisle floor and the west panel, warm cove strips, glowing marbles
 // ====================================================================================================================
 group('night1')
 shadow(-29.1,FL+.02,45.4,1.55,.2,'floor');shadow(-28.2,FL+.02,47.9,.95,.5,'floor');shadow(-29.9,FL+.02,43.2,1.05,.9,'floor')
 shadow(-30.2,FL+.02,50.2,.8,.1,'floor')
 shadow(-35.38,Y(2.2),46.6,.9,.2,'west')
 for(const [x,z,w,d] of [[-35.36,47.42,.04,8.6],[-26.2,46.9,.04,9.4]])box(x,Y(TOP-.12),z,w,.03,d,AMB,0,0,0,true)
 box(-33.33,Y(TOP-.12),51.74,4.1,.03,.04,AMB,0,0,0,true)
 const spot=new T.SpotLight('#ffc98a',34,11,.62,.6,2);spot.position.copy(V(-29.2,FL+4.6,46.6));spot.target.position.copy(V(-26.4,FL+3.2,45.6));add('night1',spot);add('night1',spot.target)
 for(const [x,h,z,c,p] of [[-33.3,1.2,CZ,'#74ffec',2.2],[-35.2,2.3,47.0,'#ff9a3c',1.6],[-27.0,1.0,50.6,'#ffb845',2.2]]){
   const l=new T.PointLight(c,p,3.8,2);l.position.copy(V(x,FL+h,z));add('night1',l)
 }
 group('clock1')
}
