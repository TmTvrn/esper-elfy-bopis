// Back-of-house overhaul seat: dock. Called once from boh.mjs before ctx.finish().
// Air-freight DOCK interior, the Apron (Tanglefin landing pad), waste bay SWV and the Drive Up (DUG) yard and bays.
// Coordinates are x, height, north (plan metres). Guide: A shift worth working, Follow a carton, Follow an order;
// section 7 (60/30/10 and grayscale), 9 (props that tell stories), 11 (ground), 12 (night layers), 15 (screening).
import * as T from 'three'
import {V,ctx,cos,sin,tau,plant,C} from './model.mjs'
import {ANCHOR} from './boh.mjs'
import quantumCarton from './logos/quantum-carton.png?inline'

// One working palette. Dark violet ground is the 60, freight colours are the 30, hazard and quarantine are the 10.
const K={
 ink:'#221d3a',ink2:'#332c55',slate:'#575c7e',slateD:'#434766',conc:'#8b92a4',concL:'#b4b9c9',cream:'#fff1c4',paper:'#f4ead2',
 teal:'#2fc4b2',tealD:'#1b7f8a',tealX:'#145a66',sky:'#5aa9ff',skyD:'#2d63b8',amber:'#ffb845',amberD:'#c78417',orange:'#ff8a3d',
 mag:'#ff3d85',magD:'#b3185c',magX:'#6e1040',lime:'#a6e05b',limeD:'#5d9e3a',ice:'#8fdcff',frost:'#7b6cff',frostD:'#4a3fb8',
 brown:'#b9773f',brownD:'#6b4a2d',card:'#d9a468',wood:'#8a6a52',steel:'#9aa3b8',steelD:'#6a7390',red:'#ff5a4a',green:'#44d08a',coral:'#ff7583'
}
// Temperature classes carry one colour from the pallet tape to the Drive Up staging wall.
const CLS={amb:K.amber,chill:K.ice,froz:K.frost}
const SKIN=['#55babb','#b58cf0','#8fd36a','#f08aa8','#f2c35e']
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
// Layer tops. Spacing is at least 25 mm so the 24-bit depth buffer holds at yard distances.
const TOP={A:.04,Z1:.065,Z2:.09,Z3:.115, B1:.08,B2:.105,B3:.13, I1:.105,I2:.13,I3:.155}

export default function build(){
 const {put,box,pad,beam,tube,sign,group}=ctx
 const H=ANCHOR.hover
 let G
 const slab=(r,top,c,t=.025,lit=false)=>pad(r,top-t,t,c,lit)
 // Local frame: x forward, z left, plan angle a (counter clockwise in plan, same as put's ry).
 function frame(cx,cz,a=0){
   const c=cos(a),s=sin(a), P=(lx,lz)=>[cx+lx*c-lz*s,cz+lx*s+lz*c]
   const B=(lx,y,lz,w,h,d,col,lit=false)=>{const [x,z]=P(lx,lz);put('box',x,y,z,w,h,d,col,0,a,0,lit)}
   const Kd=(kind,lx,y,lz,w,h,d,col,lit=false,rx=0,rz=0)=>{const [x,z]=P(lx,lz);put(kind,x,y,z,w,h,d,col,rx,a,rz,lit)}
   const M=(p,q,r,col,lit=false)=>{const [x1,z1]=P(p[0],p[2]),[x2,z2]=P(q[0],q[2]);beam([x1,p[1],z1],[x2,q[1],z2],r,col,lit)}
   return {P,B,K:Kd,M,a}
 }
 // Flat shapes lie on the ground: arrows and chevrons point along dir (radians in plan, 0 = east, pi/2 = north).
 const qx=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0))
 function flat(kind,x,top,z,w,len,c,dir=0,lit=false,t=.02){
   const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),dir-Math.PI/2).multiply(qx)
   put(kind,x,top-t/2,z,w,len,t,c,q,0,0,lit)
 }
 const arrow=(x,top,z,dir,c,s=1,lit=false)=>flat('tri',x,top,z,.95*s,1.25*s,c,dir,lit)
 const chevron=(x,top,z,dir,c,s=1)=>{
   const L=1.0*s, tx=x+cos(dir)*L*.32, tz=z+sin(dir)*L*.32
   for(const k of [-1,1]){
     const ph=dir+Math.PI+k*.72
     box(tx+cos(ph)*L/2,top-.01,tz+sin(ph)*L/2,L,.02,.2*s,c,0,ph,0)
   }
 }
 // Diagonal hazard band along x (axis 0) or along z (axis 1).
 function hazard(x,z,w,d,top,a=K.amber,b=K.ink,axis=0){
   slab([x,z,w,d],top,b,.02)
   const run=axis?d:w, across=axis?w:d, n=Math.max(1,Math.floor(run/.5))
   for(let i=0;i<n;i+=2){
     const t=(i+.5)*run/n
     box(axis?x+w/2:x+t,top+.008,axis?z+t:z+d/2,.2,.016,across*1.2,a,0,Math.PI/4,0)
   }
 }
 const bollard=(x,z,c=K.amber,h=.95)=>{
   put('post',x,h/2,z,.16,h,.16,c);put('post',x,h*.72,z,.17,.12,.17,K.ink);put('seed',x,h+.02,z,.13,.09,.13,K.cream,0,0,0,true)
 }
 function rail(ax,az,bx,bz,{h=1.05,c=K.orange,step=1.9,r=.045,y0=0}={}){
   const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/step))
   for(let i=0;i<=n;i++){const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n;beam([x,y0,z],[x,y0+h,z],r,c)}
   beam([ax,y0+h,az],[bx,y0+h,bz],r*.8,c);beam([ax,y0+h*.55,az],[bx,y0+h*.55,bz],r*.6,c)
 }
 function lamp(x,z,h=7,{dir=0,col='#e8f6ff',arms=1,aim=null}={}){
   beam([x,0,z],[x,h,z],.1,K.ink);put('post',x,.18,z,.28,.36,.28,K.ink2)
   for(let i=0;i<arms;i++){
     const sx=cos(dir+i*Math.PI)*1.1,sz=sin(dir+i*Math.PI)*1.1
     beam([x,h,z],[x+sx,h+.12,z+sz],.07,K.ink)
     box(x+sx*1.1,h+.1,z+sz*1.1,.9,.16,.55,K.ink2,0,dir+i*Math.PI,0)
     box(x+sx*1.1,h+.02,z+sz*1.1,.78,.06,.44,col,0,dir+i*Math.PI,0,true)
   }
 }
 const tote=(x,y,z,col=K.teal,a=0,w=.6,d=.4)=>{box(x,y+.15,z,w,.3,d,col,0,a,0);box(x,y+.31,z,w*.92,.04,d*.92,K.ink2,0,a,0)}
 function pallet(cx,cz,a,{y=0,cls=K.amber,h=1.6,seed=1,wrap=true}={}){
   const f=frame(cx,cz,a)
   f.B(0,y+.08,0,1.2,.06,1,K.wood);for(const z of [-.4,0,.4])f.B(0,y+.025,z,1.2,.05,.1,'#6b5240')
   const n=Math.max(1,Math.round(h/.42)),pal=['#d9a468','#c98f55','#e6c08a','#9fc0d6','#d8b27c']
   for(let l=0;l<n;l++)for(const s of [-1,1]){
     f.B(s*.29,y+.1+.42*l+.21,0,.56,.4,.92,pal[(seed+l*2+(s>0?1:0))%pal.length])
   }
   f.B(0,y+.1+.42*n*.55,0,1.22,.07,1.02,cls)   // class tape
   if(wrap)f.B(0,y+.1+.42*n+.02,0,1.18,.03,.96,'#eaf7ff')
   f.B(.61,y+.1+.42*n*.55,0,.02,.22,.36,K.cream,true) // label
 }
 // Alien crew: no humans. Three-eyed, tall, wide-stance, with a hi-vis sash and two feeler stalks.
 function crew(x,z,a,sash=K.amber,{y=0,skin=0,tool=0}={}){
   const f=frame(x,z,a),sk=SKIN[skin%SKIN.length]
   for(const s of [-1,1]){f.K('post',0,y+.27,s*.11,.065,.54,.065,K.ink);f.B(.06,y+.04,s*.11,.2,.08,.12,K.ink)}
   f.K('flute',0,y+.92,0,.28,.78,.21,sash)
   f.K('post',0,y+.86,0,.29,.06,.22,K.cream)
   f.K('round',0,y+1.48,0,.21,.2,.2,sk)
   for(const s of [-1,0,1])f.K('seed',.17,y+1.52+(s===0?.07:0),s*.075,.05,.055,.05,K.cream,true)
   for(const s of [-1,1]){f.M([0,y+1.64,s*.07],[-.04,y+1.98,s*.19],.018,K.ink);f.K('seed',-.04,y+2.0,s*.19,.04,.04,.04,K.amber,true)}
   for(const s of [-1,1]){f.M([0,y+1.15,s*.26],[.22,y+.98,s*.33],.045,sk);f.M([.22,y+.98,s*.33],[.4,y+1.12,s*.27],.04,sk)}
   if(tool===1){f.M([.4,y+1.12,-.27],[.62,y+1.3,-.27],.03,K.amber,true);f.M([.4,y+1.12,.27],[.62,y+1.3,.27],.03,K.amber,true)}
   if(tool===2){f.B(.5,y+1.12,0,.04,.34,.26,K.cream);f.B(.5,y+1.2,0,.045,.1,.2,K.sky,true)}
 }
 function cart(x,z,a,{cls=K.amber,y=0,load=1}={}){ // pick or tote cart: three shelves, handle, four wheels
   const f=frame(x,z,a)
   f.B(0,y+.22,0,.8,.04,.55,K.steel)
   for(const px of [-.36,.36])for(const pz of [-.24,.24])f.M([px,y+.06,pz],[px,y+1.5,pz],.022,K.steelD)
   for(const l of [.6,1.0,1.4]){f.B(0,y+l,0,.78,.035,.54,K.steel)}
   for(const [l,q] of [[.22,0],[.62,1],[1.02,2]])if(load){f.B(-.12,y+l+.12,0,.34,.22,.46,[cls,K.teal,K.card][q%3]);f.B(.24,y+l+.1,0,.3,.18,.44,K.card)}
   f.M([-.4,y+1.4,-.26],[-.62,y+1.52,-.26],.022,K.ink);f.M([-.4,y+1.4,.26],[-.62,y+1.52,.26],.022,K.ink);f.M([-.62,y+1.52,-.26],[-.62,y+1.52,.26],.022,K.ink)
   f.B(0,y+1.53,0,.76,.07,.05,cls)
   for(const px of [-.34,.34])for(const pz of [-.24,.24])f.K('post',px,y+.08,pz,.06,.05,.06,K.ink,false,0,Math.PI/2)
 }
 function tugger(x,z,a,{body=K.amber,carts=0,cls=[K.amber,K.ice,K.frost],y=0}={}){
   const f=frame(x,z,a)
   f.B(0,y+.42,0,1.9,.46,.95,body);f.B(.55,y+.8,0,.7,.4,.88,K.ink2);f.K('half',.72,y+.78,0,.6,.5,.88,K.sky) // nose cowl and canopy
   f.B(-.25,y+.72,0,.7,.1,.8,K.ink)
   for(const px of [-.65,.7])for(const pz of [-.5,.5]){f.K('post',px,y+.2,pz,.2,.14,.2,K.ink,false,0,Math.PI/2)}
   for(const pz of [-.38,.38]){f.M([-.5,y+.8,pz],[-.5,y+1.75,pz],.035,K.steelD);f.M([.45,y+.8,pz],[.45,y+1.75,pz],.035,K.steelD)}
   f.B(0,y+1.78,0,1.1,.07,.92,K.ink2)
   f.K('seed',0,y+1.9,0,.11,.1,.11,K.amber,true)
   for(const pz of [-.3,.3])f.K('seed',.98,y+.48,pz,.1,.09,.09,K.cream,true)
   f.B(1.0,y+.28,0,.1,.2,.9,K.ink)
   let px=-1
   for(let i=0;i<carts;i++){
     f.M([px,y+.28,0],[px-.55,y+.28,0],.03,K.ink)
     const cx=px-1.3
     f.B(cx,y+.3,0,1.3,.07,.85,K.steel);f.B(cx,y+.58,-.42,1.3,.5,.04,K.steelD);f.B(cx,y+.58,.42,1.3,.5,.04,K.steelD)
     for(const wx of [-.45,.45])for(const wz of [-.4,.4])f.K('post',cx+wx,y+.12,wz,.1,.07,.1,K.ink,false,0,Math.PI/2)
     f.B(cx,y+.62,0,1.1,.4,.7,cls[i%cls.length]);f.B(cx,y+.84,0,1.12,.05,.72,K.cream)
     px=cx-.7
   }
 }
 function rollCage(cx,cz,a,{cls=K.teal,n=3}={}){
   const f=frame(cx,cz,a)
   f.B(0,.12,0,.84,.06,.72,K.steelD)
   for(const [px,pz] of [[-.4,-.34],[.4,-.34],[-.4,.34],[.4,.34]]){f.M([px,.12,pz],[px,1.7,pz],.022,K.steel);f.K('post',px,.07,pz,.05,.06,.05,K.ink)}
   for(const y of [.5,.95,1.4,1.7])f.B(0,y,-.34,.8,.02,.02,K.steel),f.B(0,y,.34,.8,.02,.02,K.steel),f.B(-.4,y,0,.02,.02,.68,K.steel),f.B(.4,y,0,.02,.02,.68,K.steel)
   for(let i=0;i<n;i++){f.B(-.12,.3+i*.38,-.1,.5,.3,.4,cls);f.B(-.12,.46+i*.38,-.1,.46,.03,.36,K.ink2);f.B(.2,.3+i*.38,.1,.4,.3,.36,i%2?K.card:cls)}
 }
 const tex=new Map()
 function flatLabel(str,x,top,z,w,h,bg,fg,yaw=0){
   const key=str+bg+fg+w+h
   if(!tex.has(key)){
     const cv=document.createElement('canvas');cv.width=512;cv.height=Math.max(64,Math.round(512*h/w))
     const a=cv.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,cv.width,cv.height);a.fillStyle=fg
     a.font=`bold ${Math.round(cv.height*.66)}px sans-serif`;a.textAlign='center';a.textBaseline='middle';a.fillText(str.toUpperCase(),256,cv.height/2+3,470)
     const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
     tex.set(key,new T.MeshBasicMaterial({map:t}))
   }
   const m=new T.Mesh(new T.PlaneGeometry(w,h),tex.get(key));m.rotation.order='YXZ';m.rotation.x=-Math.PI/2;m.rotation.y=yaw
   m.position.copy(V(x,top+.004,z));G.add(m);return m
 }
 // Additive work-light pool; the colour sets the mood (guide section 12: base, path, feature, accent, landmark).
 const pools=new Map(), disc=new T.CircleGeometry(1,28)
 function poolMat(rgb){
   if(!pools.has(rgb)){
     const cv=document.createElement('canvas');cv.width=cv.height=128
     const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
     g.addColorStop(0,`rgba(${rgb},0.7)`);g.addColorStop(.5,`rgba(${rgb},0.28)`);g.addColorStop(1,`rgba(${rgb},0)`)
     a.fillStyle=g;a.fillRect(0,0,128,128)
     const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
     pools.set(rgb,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2}))
   }
   return pools.get(rgb)
 }
 function pool(g,x,y,z,r,rgb='255,190,110',sx=1,sz=1){
   const m=new T.Mesh(disc,poolMat(rgb));m.rotation.x=-Math.PI/2;m.position.copy(V(x,y+.05,z));m.scale.set(r*sx,r*sz,1);m.name='pool';g.add(m)
 }
 const to=n=>{G=group(n);return G}
 const ctxk={put,box,pad,beam,tube,sign,group,H}
 const ctxh={K,CLS,SKIN,rnd,TOP,slab,frame,flat,arrow,chevron,hazard,bollard,rail,lamp,tote,pallet,crew,cart,tugger,rollCage,flatLabel,pool,poolMat}
 const env={...ctxk,...ctxh,to}
 apron(env)
 dockInterior(env)
 waste(env)
 dug(env)
 nightLayer(env)
}

const disc=(e,x,z,r,top,col,t=.025)=>e.put('post',x,top-t/2,z,r,t,r,col)
const outline=(e,x,z,w,d,top,col,th=.1)=>{
 const {slab}=e
 slab([x,z,w,th],top,col,.02);slab([x,z+d-th,w,th],top,col,.02);slab([x,z,th,d],top,col,.02);slab([x+w-th,z,th,d],top,col,.02)
}
// ======================================================================================================
// THE APRON. Left to right on the plan: quay and tote return, the pallet landing pad under the Tanglefin,
// the pallet road with its scan arch, then four numbered berths on the dock face.
// ======================================================================================================
function apron(e){
 const {put,box,pad,beam,sign,K,TOP,slab,frame,flat,arrow,chevron,hazard,bollard,rail,lamp,tote,pallet,crew,cart,tugger,rollCage,flatLabel,to,H,rnd}=e
 const G=to('Site')
 const [PX,,PZ]=H
 // ---- Ground: one slate work surface, expansion joints, then colour zones laid on top (guide section 11).
 slab([-112,56,27.8,28],TOP.A,'#5a5f82',.04)
 for(let x=-105;x<-84;x+=7)slab([x,56,.1,28],TOP.Z1,'#444868')
 for(let z=63;z<84;z+=7)slab([-112,z,27.8,.1],TOP.Z1,'#444868')
 // ---- Landing pad, centred on ANCHOR.hover. Target rings, a hazard collar, four pallet slots, eight beacons.
 disc(e,PX,PZ,6.7,TOP.Z1,K.ink2)
 for(let i=0;i<30;i++){
   const t=tau*i/30,r=5.65
   box(PX+r*cos(t),TOP.Z2-.0125,PZ+r*sin(t),1.2,.025,1.1,i%2?K.ink:K.amber,0,t+Math.PI/2,0)
 }
 disc(e,PX,PZ,5.0,TOP.Z2,'#25a9a5')
 disc(e,PX,PZ,4.15,TOP.Z3,K.cream,.025)
 disc(e,PX,PZ,4.0,TOP.Z3+.02,'#1d5f86',.02)
 for(const sx of [-1,1])for(const sz of [-1,1]){
   const cx=PX+sx*1.45,cz=PZ+sz*1.4
   slab([cx-1.2,cz-1.05,2.4,2.1],TOP.Z3+.04,'#2a3f70',.02)
   outline(e,cx-1.2,cz-1.05,2.4,2.1,TOP.Z3+.06,K.amber,.07)
 }
 for(let i=0;i<4;i++){const t=i*Math.PI/2+Math.PI/4;flat('tri',PX+3.3*cos(t),TOP.Z3+.08,PZ+3.3*sin(t),.7,.9,K.cream,t+Math.PI)}
 for(let i=0;i<8;i++){
   const t=tau*i/8+Math.PI/8,x=PX+7.15*cos(t),z=PZ+7.15*sin(t)
   put('post',x,.5,z,.14,1.0,.14,K.cream);put('post',x,.72,z,.15,.12,.15,K.ink)
   put('seed',x,1.07,z,.17,.13,.17,i%2?K.amber:K.teal,0,0,0,true)
 }
 flatLabel('Pallet drop',PX,TOP.Z1,PZ-8.25,6.2,1.0,K.tealX,K.cream)
 // Contact shadow of the hovering hull: a soft dark ellipse, so the height reads from every angle.
 {const cv=document.createElement('canvas');cv.width=cv.height=128
  const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,6,64,64,64)
  g.addColorStop(0,'rgba(12,8,30,.5)');g.addColorStop(.55,'rgba(12,8,30,.3)');g.addColorStop(1,'rgba(12,8,30,0)')
  a.fillStyle=g;a.fillRect(0,0,128,128)
  const t=new T.CanvasTexture(cv),m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}))
  m.rotation.x=-Math.PI/2;m.scale.set(e.H?30:30,17,1);m.position.copy(V(PX-3,TOP.Z3+.1,PZ+2));m.name='hullShadow';G.add(m)}
 // ---- Pallets just landed, one hanging on its straps, a crew of three guiding it down.
 {const py=TOP.Z3+.04
  pallet(PX-1.45,PZ-1.4,0,{y:py,cls:K.amber,h:1.5,seed:1});pallet(PX+1.45,PZ-1.4,.1,{y:py,cls:K.ice,h:1.8,seed:2});pallet(PX+1.45,PZ+1.4,-.08,{y:py,cls:K.frost,h:1.2,seed:3})}
 {const x=PX-1.45,z=PZ+1.4,y=2.6
  pallet(x,z,.2,{y,cls:K.amber,h:1.3,seed:4})
  for(const [sx,sz] of [[-.55,-.45],[.55,-.45],[-.55,.45],[.55,.45]])beam([x+sx,y+1.8,z+sz],[x+sx*.2,y+5.4,z+sz*.2],.03,K.coral)
  box(x,y+2.1,z,1.1,.07,.9,K.coral)}
 crew(PX-3.4,PZ+.4,0,K.amber,{skin:0,tool:1});crew(PX+.2,PZ+3.7,-1.8,K.amber,{skin:2,tool:1});crew(PX+3.7,PZ-.6,Math.PI,K.lime,{skin:1,tool:2})
 // ---- Pallet road: a teal stripe from the pad ring to the dock door, with the scan arch across it.
 const road=(x0,x1,z,top=TOP.Z2)=>{slab([x0,z-.55,x1-x0,1.1],top,K.teal);slab([x0,z-.78,x1-x0,.1],top,K.ink);slab([x0,z+.68,x1-x0,.1],top,K.ink)}
 road(-86,-66.5,77)
 slab([-86.9,74.4,.95,2.9],TOP.Z2,K.teal)
 box(-86.45,TOP.Z2-.0125,75.4,1.0,.025,3.2,K.teal,0,.4,0)
 for(let x=-84;x<-67;x+=3)chevron(x,TOP.Z2+.012,77,0,K.cream,.9)
 for(let x=-84;x<-70;x+=14)slab([x-1,76.82,2,.36],TOP.Z3,K.cream)
 // Quay path from the basin, ANCHOR.basinQuay at x -112, z 80-84: sandy pavers, two lanes, rails on the water side.
 slab([-112,80,26,4],TOP.Z1,'#d6a283')
 for(let x=-110;x<-86;x+=2.4)slab([x,80,.07,4],TOP.Z2,'#b7826a',.02)
 slab([-112,81.92,26,.16],TOP.Z2,K.ink2)
 slab([-112,80.45,25.6,.95],TOP.Z2,K.teal);slab([-112,82.6,25.6,.95],TOP.Z2,K.sky)
 for(let x=-110;x<-87;x+=3.6){chevron(x,TOP.Z2+.012,81,0,K.cream,.75);chevron(x+1.8,TOP.Z2+.012,83.1,Math.PI,K.cream,.75)}
 slab([-86.4,77.4,1.0,4.1],TOP.Z2,K.teal)
 rail(-111.9,84.15,-86.5,84.15,{c:K.orange})
 for(let x=-110.5;x<-88;x+=6){bollard(x,80.15,K.amber,.75)}
 flatLabel('Basin quay',-106,TOP.Z2,81.0,4.6,.85,K.tealX,K.cream)
 flatLabel('Totes home',-106,TOP.Z2,83.1,4.6,.85,K.skyD,K.cream)
 // Tote return: rolling cages and tote towers by the quay head, ready for the skiff.
 for(let i=0;i<5;i++)rollCage(-109.3+i*1.15,78.8,0,{cls:[K.sky,K.teal,K.amber,K.sky,K.lime][i],n:2+i%2})
 for(let i=0;i<4;i++)for(let j=0;j<5;j++)tote(-103.6+i*.75,j*.3,78.2,[K.sky,K.teal,K.skyD,K.lime][(i+j)%4],0,.66,.46)
 slab([-110.4,77.1,14,2.9],TOP.Z1,'#4d4a7a')
 for(const [x,z] of [[-110.4,77.1],[-96.4,77.1]])bollard(x,z,K.sky,.9)
 sign('Tote return',-103,3.3,78.0,3.4,.62,K.skyD,Math.PI,K.cream)
 beam([-104.7,0,78],[-104.7,3.4,78],.05,K.ink);beam([-101.3,0,78],[-101.3,3.4,78],.05,K.ink)
 crew(-106.5,79.7,0,K.sky,{skin:4,tool:2});crew(-100.8,79.6,Math.PI,K.sky,{skin:3})
 // Pedestrian route: green, separate from the tug road, crossing it at one marked point.
 slab([-112,56.2,28,1.5],TOP.Z1,'#3da476');slab([-112,56.2,28,.12],TOP.Z2,K.cream);slab([-112,57.58,28,.12],TOP.Z2,K.cream)
 slab([-101.5,57.7,1.5,22.2],TOP.Z1,'#3da476');slab([-101.5,57.7,.12,22.2],TOP.Z2,K.cream);slab([-100.12,57.7,.12,22.2],TOP.Z2,K.cream)
 for(let z=60;z<79;z+=4)arrow(-100.8,TOP.Z2+.01,z,Math.PI/2,K.cream,.6)
 // ---- Cargo pods: round freight capsules stacked in the south-west corner for colour and rhythm.
 const pods=[[-108.7,58.9,0,K.teal],[-103.6,58.9,0,K.coral],[-108.7,62.3,0,K.amber],[-103.6,62.3,0,K.sky],[-108.7,58.9,2.6,K.lime],[-103.6,62.3,2.6,K.frost]]
 pods.forEach(([x,z,y,c],i)=>{
   const ang=i%2?.04:-.03
   box(x,y+1.4,z,4.5,1.9,2.4,c,0,ang,0)
   put('seed',x-2.25,y+1.4,z,.95,.95,1.2,c);put('seed',x+2.25,y+1.4,z,.95,.95,1.2,c)
   for(let r=-1.8;r<=1.8;r+=.9)box(x+r,y+1.4,z,.12,2.0,2.5,K.ink2,0,ang,0)
   box(x,y+2.37,z,4.4,.12,2.1,K.ink2,0,ang,0)
   box(x+.2,y+1.0,z+1.22,1.1,1.4,.06,K.cream,0,ang,0);box(x+.2,y+1.0,z+1.26,.9,1.2,.04,K.ink,0,ang,0)
   put('seed',x-1.4,y+1.9,z+1.25,.16,.16,.1,K.amber,0,0,0,true)
 })
 for(let i=0;i<3;i++)beam([-107+i*.5,0,60.6],[-107+i*.5,2.6,60.6],.025,K.steel)
 sign('Pods',-106.1,.55,57.62,1.6,.45,K.ink2,0,K.cream)
 // Freight road gate at x -112: posts, boom, guard booth.
 for(const z of [64.4,75.6]){box(-111.6,1.7,z,.5,3.4,.5,K.slateD);slab([-111.85,z-.25,.5,.5],TOP.Z3,K.amber)}
 for(let i=0;i<8;i++){const t0=i/8,t1=(i+1)/8,p=t=>[-111.6,1.3+t*2.4,64.4+t*6]
   beam(p(t0),p(t1),.07,i%2?K.ink:K.amber)}
 box(-111.6,1.1,64.4,.3,.5,.3,K.ink2)
 box(-109.7,1.2,66.9,2.2,2.4,2.0,K.tealD);box(-109.7,2.5,66.9,2.5,.18,2.3,K.ink2);box(-109.7,1.7,65.88,1.3,.7,.04,'#ffd9a0',0,0,0,true)
 sign('Freight',-111.55,4.4,70,2.6,.55,K.ink2,Math.PI/2,K.cream)
 hazard(-112,64.8,.9,10.4,TOP.Z2,K.amber,K.ink,1)
 // ---- Berths: each is a colour of its own, a number, bumpers, door lights and a pylon.
 const berths=[[57,62,'1','Returns out',K.mag,'#6e1040'],[64,69,'2','Waste',K.brown,'#5a3d25'],[71,76,'3','Inbound',K.teal,'#16626d'],[78,83,'4','Inbound',K.teal,'#16626d']]
 for(const [z0,z1,n,role,col,deep] of berths){
   const zm=(z0+z1)/2, openDoor=n==='3'||n==='4'
   slab([-83.85,z0+.15,13.7,z1-z0-.3],TOP.B1,deep)
   for(const z of [z0+.08,z1-.28])slab([-83.9,z,13.8,.2],TOP.B2,K.cream)
   slab([-84,z0,.5,z1-z0],TOP.B2,col)
   hazard(-71.6,z0+.15,1.2,z1-z0-.3,TOP.B2,K.amber,K.ink,1)
   if(openDoor){
     // Open loader doors 3 & 4: mount jamb bumpers outside the 4.50 m clear opening and clear of door chevrons.
     for(const z of [z0-.16,z1+.16]){box(-66.2,.7,z,.24,.9,.26,K.ink);box(-66.33,.7,z,.04,.82,.2,K.amber)}
     // Illuminated exterior berth/door plate on the west dock header (clear of y 4.80 lintel, y 5.68 trim, and SWV z<=72).
     box(-66.29,5.24,zm,.08,.66,2.66,K.ink2)
     box(-66.3,5.59,zm,.1,.04,2.7,K.teal,0,0,0,true);box(-66.3,4.89,zm,.1,.04,2.7,K.teal,0,0,0,true)
     sign(`Berth ${n}  ·  Door ${n}`,-66.345,5.24,zm,2.48,.54,'#103e47',-Math.PI/2,K.cream)
   }else{
     for(const dz of [-1.6,1.6]){box(-70.35,TOP.B1+.18,zm+dz,.5,.36,.9,K.ink);box(-70.35,TOP.B1+.38,zm+dz,.5,.04,.9,K.amber)}
   }
   flatLabel(n,-79.5,TOP.B2,zm,2.8,2.8,deep,K.cream)
   flatLabel(role,-76,TOP.B2,zm-1.6,4.2,.8,deep,K.cream)
   // Raised berth head pylon (clear headroom 3.74 m above berth slab, 3.38 m span) with outward & inward plates proud of bezel.
   for(const dz of [-1.75,1.75])beam([-84.45,0,zm+dz],[-84.45,4.35,zm+dz],.06,K.ink)
   box(-84.45,4.25,zm,.08,.78,3.6,K.ink2)
   box(-84.45,4.65,zm,.1,.05,3.64,col,0,0,0,true);box(-84.45,3.85,zm,.1,.05,3.64,col,0,0,0,true)
   sign(`Berth ${n}  ·  ${role}`,-84.505,4.25,zm,3.3,.62,deep,-Math.PI/2,K.cream)
   sign(`Berth ${n}  ·  ${role}`,-84.395,4.25,zm,3.3,.62,deep,Math.PI/2,K.cream)
   // Door light pole placed clear of the z=77 pallet road & Door 4 turning pocket (Berth 4 pole sits north at z1+0.35).
   const lx=-71.2,lz=n==='4'?z1+.35:z0-.32
   beam([lx,0,lz],[lx,3.65,lz],.055,K.ink);box(lx,3.75,lz,.3,.5,.3,K.ink2);put('seed',lx-.17,3.87,lz,.04,.09,.09,K.green,0,0,0,true);put('seed',lx-.17,3.65,lz,.04,.09,.09,K.red,0,0,0,true)
   box(lx,4.1,lz,.9,.12,.2,K.cream,0,0,0,true)
 }
 // Berth 1: a hover-van, rear to the dock. Berth 2: waste skip on the berth (see waste()).
 {const f=frame(-77.4,59.6,0)
  f.B(0,1.55,0,7.2,2.3,2.4,K.paper);f.B(0,.62,0,7.2,.5,2.45,K.magD);f.B(0,1.62,1.23,6.6,.5,.04,K.mag)
  f.K('seed',-3.5,1.55,0,1.3,1.15,1.15,K.paper);f.B(-4.2,1.2,0,1.5,.8,2.0,K.ink2)
  f.K('seed',-4.55,1.1,0,.9,.55,.9,K.sky,true)
  f.B(3.62,1.5,0,.12,2.1,2.0,K.ink)
  for(const z of [-.6,.6])f.K('seed',-4.9,1.0,z,.12,.12,.12,K.cream,true)
  f.B(0,.28,0,7.0,.14,2.25,K.ink)
  for(let i=0;i<4;i++)f.B(-2.4+i*1.6,.13,0,.5,.22,2.6,K.teal,true)}
 crew(-73.3,59.4,Math.PI,K.mag,{skin:1,tool:2});pallet(-72.4,58.6,0,{y:TOP.B1,cls:K.mag,h:1.2,seed:7})
 // ---- Scan arch over the pallet road, sized for Stack Shift forklift clearance (3.61 m clear headroom, 2.56 m between posts).
 {const x=-77.2
  for(const z of [75.55,78.45]){box(x,2.025,z,.34,4.05,.34,K.tealD);slab([x-.32,z-.32,.64,.64],TOP.Z3,K.amber)}
  box(x,4.05,77,.45,.4,3.3,K.tealD);box(x,3.82,77,.2,.06,2.9,K.cream,0,0,0,true)
  box(x,4.46,77,.44,.54,2.48,K.ink2)
  sign('2 · Scan',x-.24,4.46,77,2.4,.5,K.tealX,-Math.PI/2,K.cream);sign('2 · Scan',x+.24,4.46,77,2.4,.5,K.tealX,Math.PI/2,K.cream)
  put('seed',x,3.76,77,.14,.06,.14,K.cream,0,0,0,true)}
 // Station signs along the line, one family: 1 Unload at the pad, 2 Scan, then 3 Unpack, 4 Inspect inside.
 {beam([-85.2,0,73],[-85.2,3.9,73],.05,K.ink);sign('1 · Unload',-85.2,4.2,73,2.3,.52,K.tealX,-Math.PI/2,K.cream);sign('1 · Unload',-85.15,4.2,73,2.3,.52,K.tealX,Math.PI/2,K.cream)}
 // Tuggers waiting at the pad, one hauling a train east on the road.
 tugger(-84.6,73.2,Math.PI/2,{carts:0,body:K.teal});tugger(-80.6,77,0,{carts:3,body:K.amber})
 crew(-86.2,75.4,0,K.lime,{skin:0,tool:1})
 // ---- Lights: eight masts, kept under 8 m so the rail envelope stays clear, and floor pools by night.
 for(const [x,z,d] of [[-84.3,63,0],[-84.3,70,0],[-84.3,78.5,0],[-97.5,60.4,Math.PI/2],[-98.8,70,Math.PI],[-91,79.2,-Math.PI/2],[-108,79.3,-Math.PI/2],[-104.5,60,Math.PI/2]])lamp(x,z,7,{dir:d,arms:2})
 // Safety rails and bollards at the south edge, dock face and the pad's south margin.
 rail(-111.9,55.9,-86,55.9,{c:K.orange})
 for(let x=-83;x<-70.5;x+=4.2)bollard(x,55.8,K.amber,.9)
 for(const z of [62.9,69.9,83.6])bollard(-70.5,z,K.amber,.95)
 // Screening and planting along the road edge (guide section 15): alien shrubs hide the car park behind the rail.
 for(let i=0;i<9;i++)plant(-110+i*3.3,0,54.8,1.0+.35*rnd(i),i%2?1:0)
 for(let i=0;i<8;i++)plant(-110+i*3.2,0,85.4,1.4+.4*rnd(i+9),i%3)
 // Props that tell stories: a spill kit, a safety eyewash, a shift board, wheel chocks and a squashed tote.
 box(-83.4,.6,60.4,.5,1.2,.4,K.red);box(-83.4,1.35,60.4,.56,.12,.46,K.cream)
 box(-86.6,.7,60.5,.1,1.4,.9,K.teal);sign('Shift board',-86.6,1.5,60.5,.9,.3,K.ink,-Math.PI/2,K.amber)
 for(let i=0;i<3;i++)put('tri',-74.6,TOP.B1,57.55+.4*i,.3,.2,.3,K.amberD)
 tote(-92.5,.0,79.2,K.coral,.4)
}

// ======================================================================================================
// THE DOCK, x -65..-44, z 60..84 (the freight lift tower holds z 56-60). West doors to the apron, the magenta quarantine cage in the south-west,
// the carton line along the south tables (Reject, Unpack, Inspect), clean-stock lanes in the east cage
// that run on to OPS through BACK, and a tugger rank on the north wall.
// ======================================================================================================
function dockInterior(e){
 const {put,box,pad,beam,tube,sign,K,TOP,slab,frame,flat,arrow,chevron,hazard,bollard,rail,tote,pallet,crew,cart,tugger,rollCage,flatLabel,to,rnd}=e
 const G=to('shell0')
 const {I1,I2,I3}=TOP
 // The room now starts at z 60; z 56-60 belongs to the freight lift tower, so nothing of mine stands there.
 // ---- Floor zoning: zones answer "where does this carton go next". Colour = state of the carton.
 slab([-64.6,60.3,20.2,23.4],TOP.B1,'#566d86')                     // dock field, a notch darker than the building field
 slab([-64.6,71.1,5.2,12.5],I1,'#1b6a74')                      // unload pads at the doors: teal
 slab([-59.3,64.6,1.9,19.2],I1,'#2d3a5e')                      // inbound aisle
 slab([-59.3,64.6,.1,19.2],I2,K.teal);slab([-57.5,64.6,.1,19.2],I2,K.teal)
 slab([-59.3,65.05,8.0,1.45],I1,'#2d3a5e')                     // carton lane: teal to the Unpack table
 slab([-51.3,65.05,5.6,1.45],I1,'#2a4c7c')                     // inspect lane: sky
 slab([-45.7,64.6,1.5,2.3],I1,'#3e6d3a')                       // release into clean stock: lime
 slab([-59.3,66.42,14.8,.08],I2,K.cream)
 for(let x=-58.4;x<-45;x+=2.6)chevron(x,I2+.012,65.78,0,x<-51.3?K.teal:x<-45.7?K.sky:K.lime,.8)
 // Reject stripe: the carton that fails Inspect rides west along the table fronts to Quarantine.
 slab([-62.2,64.5,16.2,.5],I2,K.mag)
 for(let x=-47.5;x>-62;x-=3)chevron(x,I2+.012,64.75,Math.PI,K.cream,.45)
 // Clean lanes in the east cage: one per temperature class, ready lamps at the heads.
 const lanes=[[-55.9,'C1','Ambient',K.amber],[-52.9,'C2','Chilled',K.ice],[-49.9,'C3','Frozen',K.frost],[-46.9,'C4','Free',K.lime]]
 // A single crossbar leaves the four lane centres open for pallet traffic (3.47 m clear headroom above I1).
 for(const x of [-57,-54.4,-51.4,-48.4,-45.4])beam([x,I1,66.85],[x,4.18,66.85],.045,K.steelD)
 box(-51.2,4.2,66.85,11.7,.13,.16,K.ink2)
 for(const [x,id,name,c] of lanes){
   slab([x-1.1,66.9,2.2,12.8],I1,'#195f43');slab([x-1.1,66.9,.1,12.8],I2,'#c3f343');slab([x+1,66.9,.1,12.8],I2,'#c3f343')
   slab([x-1.1,66.9,2.2,.4],I2,c)
   for(let z=68.6;z<79;z+=3.1)arrow(x,I2+.01,z,Math.PI/2,'#c3f343',.58)
   box(x,3.85,66.85,2.15,.55,.14,K.ink2)
   put('round',x+.9,3.85,66.77,.09,.09,.04,id==='C4'?K.green:K.amber,0,0,0,true)
   sign(`${id} · ${name}`,x-.14,3.85,66.77,1.78,.4,'#1f3a28',0,c)
 }
 // Bolted steel panel seam strips across the slate dividers between green lanes (I1 sits 25 mm above TOP.B1).
 for(const x of [-54.4,-51.4,-48.4])for(let z=68.0;z<79.5;z+=2.75)slab([x-.36,z,.72,.08],I1,'#3a4663',.02)
 receiving(e,G)
 // release aisle to BACK and the OPS lifts
 slab([-57,80,12.5,2],I1,'#35603a');slab([-57,80,12.5,.1],I2,K.lime);slab([-57,81.9,12.5,.1],I2,K.lime)
 for(let x=-55;x<-45;x+=2.8)chevron(x,I2+.012,81,0,K.cream,.9)
 sign('Clean stock  ▶  OPS lifts',-44.44,3.6,81,3.6,.62,'#1f3a28',-Math.PI/2,K.lime)
 hazard(-45,79.9,.7,2.2,I2,K.amber,K.ink,1)
 rail(-57,66.9,-57,79.7,{c:K.teal,step:2.3,h:1.1})
 // The freight lift tower sits on the south wall: a sign and a hazard apron on its north face.
 sign('Freight lifts  ▼  Underway',-48.2,3.6,60.15,3.8,.5,K.tealX,Math.PI,K.cream)
 hazard(-51.8,60.0,7.2,.35,I2,K.amber,K.ink,0)
 // ---- Quarantine cage: the one magenta thing in the building. Set apart, mesh on four sides, beacon, lit sign.
 {const x0=-64.4,z0=65.5,w=4.8,d=4.0,hh=2.6
  slab([x0,z0,w,d],I1,K.magX);hazard(x0,z0-.3,w,.3,I2,K.mag,K.ink)
  for(const [ax,az,bx,bz] of [[x0,z0,x0+w,z0],[x0,z0+d,x0+w,z0+d],[x0,z0,x0,z0+d],[x0+w,z0,x0+w,z0+d]]){
    const L=Math.hypot(bx-ax,bz-az),n=Math.round(L/.3)
    for(let i=0;i<=n;i++){
      const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n
      if(az===z0&&bz===z0&&x>-63.4&&x<-61.9)continue // gate opening on the south face
      box(x,hh/2+.04,z,.028,hh-.08,.028,'#f32982')
    }
    for(const y of [.35,1.3,hh])beam([ax,y,az],[bx,y,bz],.04,K.mag)
  }
  for(const [x,z] of [[x0,z0],[x0+w,z0],[x0,z0+d],[x0+w,z0+d],[x0+w/2,z0+d]])beam([x,0,z],[x,hh+.15,z],.07,K.mag)
  for(const x of [-63.4,-61.9])beam([x,0,z0],[x,hh+.1,z0],.08,K.mag)
  for(let i=0;i<=4;i++)beam([x0+i*w/4,hh,z0],[x0+i*w/4,hh,z0+d],.03,K.mag)
  beam([-63.4,.1,z0],[-64.1,.1,z0-.95],.05,K.mag);beam([-63.4,hh,z0],[-64.1,hh,z0-.95],.05,K.mag);beam([-64.1,.1,z0-.95],[-64.1,hh,z0-.95],.05,K.mag)
  put('post',x0+w/2,hh+.3,z0+d/2,.2,.3,.2,K.ink);put('round',x0+w/2,hh+.58,z0+d/2,.26,.3,.26,K.mag,0,0,0,true)
  box(x0+w/2,hh+.62,z0+d/2,1.0,.05,.05,K.amber,0,0,0,true)
  sign('Quarantine',-62.65,3.35,z0-.2,3.6,.75,K.magD,Math.PI,K.cream)
  sign('Damaged  ·  returns  ·  hold',-62.65,2.88,z0-.19,3.6,.3,K.ink,Math.PI,K.mag)
  pallet(-63.3,68.2,.3,{y:I1,cls:K.mag,h:1.2,seed:9,wrap:false})
  box(-61.0,.3,67.0,.9,.6,.8,'#c98f55',.2,.5,.15);box(-61.9,.25,68.6,.8,.5,.7,'#d9a468',-.2,1.1,.1);box(-60.5,.2,68.9,.7,.4,.7,'#e6c08a',.1,.2,-.3)
  box(-63.7,.12,66.4,1.2,.05,.2,K.wood,0,.5,.08);box(-62.9,.1,66.0,1.0,.04,.2,K.wood,0,-.4,0)
  put('post',-62.2,I2+.01,66.9,.9,.02,.7,'#9cf26e',0,0,0,true)
  tote(-61.4,I1,66.2,K.coral,.6,.6,.4)
  box(-64.1,1.1,68.9,.04,.6,.8,K.cream);box(-64.05,1.15,68.9,.04,.3,.5,K.red)
 }
 // ---- Receiving at the west doors (berths 3 and 4): levellers, flush lintel headers & plates above y 4.80 m, clear loader throats.
 for(const [z0,z1,n] of [[71.2,75.8,'3'],[78.2,82.8,'4']]){
   const zm=(z0+z1)/2
   slab([-64.7,z0,1.9,z1-z0],I2,K.steel);hazard(-64.7,z0,.5,z1-z0,I3,K.amber,K.ink,1)
   box(-64.94,4.92,zm,.12,.24,4.8,K.ink2);box(-64.875,4.83,zm,.02,.06,4.6,K.amber,0,0,0,true)
   box(-64.94,5.42,zm,.1,.6,2.3,K.ink2)
   box(-64.92,5.74,zm,.1,.04,2.34,K.teal,0,0,0,true);box(-64.92,5.1,zm,.1,.04,2.34,K.teal,0,0,0,true)
   sign(`Door ${n}`,-64.875,5.45,zm,1.5,.5,'#103e47',Math.PI/2,K.cream)
   sign(`Berth ${n}`,-64.875,4.99,zm,1.1,.17,'#145a66',Math.PI/2,K.cream)
   box(-64.9,6.04,zm,.2,.38,.86,K.ink2);put('round',-64.79,6.04,zm-.18,.04,.09,.09,K.green,0,0,0,true);put('round',-64.79,6.04,zm+.18,.04,.09,.09,K.red,0,0,0,true)
 }
 {const f=frame(-60.6,76.95,0);f.B(0,I1+.05,0,1.1,.06,.5,K.red);f.B(-.5,I1+.3,0,.06,.5,.4,K.red);f.M([-.5,I1+.45,0],[-.95,I1+.95,0],.03,K.ink)} // hand pallet jack
 for(const [x,z,a,s] of [[-60.3,71.55,Math.PI/2,1],[-60.2,77.95,Math.PI/2,0]])crew(x,z,a,K.lime,{y:I1,skin:s,tool:s?1:2})
 // ---- South intake tables. The three prep footprints end at z 64.4.
 // Keep the work at the staffed edge, with the hood supported from the rear.
 const top=1.05
 for(const [x,col,lab,hood,sc] of [[-64,K.mag,'Reject',K.mag,K.magD],[-57.4,K.teal,'3 · Unpack',K.amber,K.tealX],[-50.8,K.sky,'4 · Inspect','#cfeeff',K.skyD]]){
   const w=4.6, mid=x+w/2
   box(mid,(I1+.97)/2,62.6,4.35,.97-I1,3.02,K.slateD)
   box(mid,top-.04,62.7,w,.08,3.4,K.steel)
   box(mid,.88,64.13,4.35,.12,.05,col)
   for(const dx of [.1,w-.1]){
     beam([x+dx,top,61.2],[x+dx,3.24,61.2],.035,K.steelD)
     beam([x+dx,2.46,61.2],[x+dx,3.24,62.7],.035,K.steelD)
   }
   box(mid,3.3,62.7,w+.4,.12,3,K.ink2);box(mid,3.22,62.7,w+.1,.04,2.7,hood,0,0,0,true)
   box(mid,3.68,64.12,w-.32,.64,.1,sc)
   sign(lab,mid,3.68,64.18,w-.4,.6,sc,Math.PI,K.cream)
 }
 // A held carton on the reject stripe, an open carton at Unpack and a small
 // parcel under the inspection lens. Keep the unused work surface clear.
 box(-62.25,top+.27,63.7,1.05,.54,.78,K.card)
 box(-62.25,top+.27,63.7,.14,.55,.8,K.mag)
 tote(-60.6,top,63.7,K.mag)
 for(const side of [-1,1]){
   box(-54.4+side*.54,top+.21,63.6,.04,.42,.8,K.card)
   box(-54.4,top+.21,63.6+side*.38,1.04,.42,.04,K.card)
   put('box',-54.4+side*.71,top+.495,63.6,.36,.025,.8,K.card,0,0,side*.45)
 }
 box(-54.4,top+.06,63.6,1.04,.12,.72,K.brown)
 tote(-54.4,top+.12,63.6,K.teal)
 tote(-56.2,top,63.7,K.amber)
 box(-48.5,top+.025,63.4,2.7,.05,1.5,K.skyD)
 box(-48.5,top+.065,63.4,2.6,.03,1.4,'#e7f6ff',0,0,0,true)
 box(-48.5,top+.23,63.4,.84,.3,.6,K.card)
 box(-48.5,top+.385,63.4,.32,.01,.22,K.paper)
 beam([-48.5,3.2,63.4],[-48.5,2.6,63.4],.035,K.steelD)
 box(-48.5,2.5,63.4,.3,.2,.3,K.ink2)
 put('round',-48.5,2.38,63.4,.08,.04,.08,K.red,0,0,0,true)
 // Scan gate across the inbound aisle: sized for Stack Shift clearance (3.515 m clear headroom above I1, 2.24 m clear width).
 {const z=70.2
  for(const x of [-59.65,-57.15]){box(x,1.975,z,.26,3.95,.26,K.tealD);slab([x-.28,z-.28,.56,.56],I3,K.amber)}
  box(-58.4,3.95,z,2.86,.34,.4,K.tealD);box(-58.4,3.75,z,2.4,.06,.16,K.cream,0,0,0,true)
  box(-58.4,4.35,z,2.28,.54,.4,K.ink2)
  sign('2 · Scan',-58.4,4.35,z-.22,2.2,.5,K.tealX,0,K.cream);sign('2 · Scan',-58.4,4.35,z+.22,2.2,.5,K.tealX,Math.PI,K.cream)
  for(const x of [-59.0,-57.8])put('round',x,3.68,z,.1,.06,.1,K.cream,0,0,0,true)}
 // Totes that go home: roll cages at the east end beside the lift, cardboard going to the baler chute at the west wall.
 for(let i=0;i<3;i++)rollCage(-45.1,61.6+i*1.05,Math.PI/2,{cls:[K.sky,K.teal,K.lime][i],n:2})
 {const f=frame(-62.8,70.4,0)
  slab([-64.5,69.85,3.4,1.1],I2,K.brownD);for(let i=0;i<7;i++)f.K('post',-1.5+i*.5,.28,0,.09,1.0,.09,K.steel,false,Math.PI/2,0)
  f.B(0,.18,0,3.4,.1,1.0,K.brownD);f.B(-1.55,.5,0,.5,.7,1.0,K.brown)
  for(let i=0;i<4;i++)f.B(-.5+i*.42,.3+.03*i,0,.9,.06,.7,'#c18a54')
  sign('Cardboard  ▶  baler',-62.8,2.4,70.95,3.4,.4,K.brownD,Math.PI,K.cream)}
 // ---- Tugger rank on the north wall, charging, plus a train on the inbound aisle.
 tugger(-54.8,83.0,Math.PI,{carts:2,body:K.amber});tugger(-47.6,83.0,Math.PI,{carts:1,body:K.teal})
 for(const x of [-56,-52.5,-49,-45.4]){box(x,.55,83.75,.16,1.1,.16,K.ink2);box(x,.9,83.66,.1,.34,.04,K.sky,0,0,0,true)}
 tugger(-58.3,76,-Math.PI/2,{carts:2,body:K.teal})
 crew(-62.6,64.95,-Math.PI/2,K.mag,{skin:1,tool:2})
 crew(-46.6,65.9,0,K.lime,{skin:4,tool:1});crew(-50.4,79.2,-Math.PI/2,K.lime,{skin:0})
 cart(-45.3,68.2,0,{cls:K.lime});cart(-45.1,69.5,.2,{cls:K.amber})
 // ---- Overhead service: three colour-coded runs on the west wall, a cable tray over the carton lane.
 for(const [y,o,c] of [[7.15,0,K.orange],[6.85,.4,K.teal],[6.55,.8,K.lime]]){box(-64.7+o,y,72.3,.14,.14,22.6,c)
   for(let z=62;z<83;z+=4)beam([-64.7+o,y,z],[-64.7+o,y+.5,z],.02,K.steelD)}
 box(-52,6.1,65.8,16,.12,.7,K.ink2);box(-52,6.18,65.8,16,.02,.5,K.steel)
 for(let x=-59;x<-45;x+=4)beam([x,6.1,65.8],[x,7.9,65.8],.02,K.steelD)
 for(const [x,z] of [[-52,76],[-47,76]]){beam([x,7.9,z],[x,7.0,z],.03,K.ink);put('half',x,6.6,z,1.7,.55,1.7,K.ink2);put('post',x,6.58,z,.8,.04,.8,'#e8f6ff',0,0,0,true)}
}

// The receiving crew and crane share a baked mesh. Coordinates stay in plan metres until upload.
// Dark lower rings give the small objects reflected violet from the floor, even at night.
function receiving(e,G){
 const {sign,TOP:{I1}}=e
 const ink='#201833',navy='#25225a',plum='#7c3264',rose='#fa3974',gold='#ffaf19',sun='#ffe66c',orange='#ef6624',cream='#fff5cc',mint='#96ffdf',aqua='#1dcabb',ocean='#106084',steel='#939ddd',paper='#fff1da',cobalt='#2464cc',sky='#6fd6ff',lime='#b8f542'
 const both=[-1,1],verts=[],colors=[],wash=[],tints=[],palette=new Map()
 function rgb(c){
   if(typeof c!=='string')return c
   if(!palette.has(c))palette.set(c,new T.Color(c).toArray())
   return palette.get(c)
 }
 const tone=(c,k)=>rgb(c).map(v=>Math.min(1,v*k))
 const plus=(a,b,t=1)=>a.map((q,i)=>q+b[i]*t)
 const mix=(a,b,t)=>plus(a,plus(b,a,-1),t)
 const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
 const cross=([i,j,k],[x,y,z])=>[j*z-k*y,k*x-i*z,i*y-j*x]
 function tri(a,b,c,A,B=A,C=A){
   verts.push(...a,...b,...c);colors.push(...rgb(A),...rgb(B),...rgb(C))
 }
 function quad(a,b,c,d,A,B=A,C=A,D=A){tri(a,b,c,A,B,C);tri(a,c,d,A,C,D)}
 // First axis is the axis of extrusion. A front facing east uses the other two in z,y order.
 const axes=[(x,y,z,u,v,h)=>[x+h,y+v,z+u],(x,y,z,u,v,h)=>[x+u,y+h,z+v],(x,y,z,u,v,h)=>[x+u,y+v,z+h]]
 function ring(x,y,z,u,v,axis=1,n=8){
   return Array.from({length:n},(_,i)=>axes[axis](x,y,z,u*cos(i*tau/n),v*sin(i*tau/n),0))
 }
 function cap(p,c){
   for(let i=2;i<p.length;i++)tri(p[0],p[i-1],p[i],c)
 }
 function join(a,b,lo,hi){
   for(let i=0;i<a.length;i++){
     const j=(i+1)%a.length,k=.77+.23*cos(tau*(i+.5)/a.length-1.04),c=tone(lo,k),d=tone(hi,k)
     quad(a[i],a[j],b[j],b[i],c,c,d,d)
   }
 }
 function drum(x,y,z,r,h,c,axis=1,n=10,v=r){
   const a=ring(x,y,z,r,v,axis,n),b=a.map(p=>p.slice())
   for(let i=0;i<n;i++){a[i][axis]-=h/2;b[i][axis]+=h/2}
   cap(a,tone(c,.6));join(a,b,tone(c,.65),c);cap(b,c)
 }
 function orb(x,y,z,w,h,d,c,hi=tone(c,1.4),n=7){
   const a=ring(x,y-h*.32,z,w,d,1,n),b=ring(x,y+h*.48,z,w*.91,d*.91,1,n)
   join(a,b,tone(c,.62),c)
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     tri(a[i],a[j],[x,y-h,z],tone(c,.64),tone(c,.55),tone(c,.26))
     tri(b[i],b[j],[x,y+h,z],c,tone(c,.89),hi)
   }
 }
 function bar(a,b,r,c,d=r){
   const n=norm(plus(b,a,-1)),u=norm(cross(n,Math.abs(n[1])>.97?[1,0,0]:[0,1,0])),v=cross(u,n)
   const corners=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>plus(plus(p,u,s*d),v,t*r))
   const l=corners(a),h=corners(b)
   for(let i=0;i<4;i++){const j=(i+1)%4;quad(l[i],l[j],h[j],h[i],tone(c,[.39,.82,1.32,.64][i]))}
   cap(l,tone(c,.5));cap(h,c)
 }
 function pipe(path,r,c){for(let i=1;i<path.length;i++)bar(path[i-1],path[i],r,c)}
 // Faceted chain of alternating flat/edge oval links along a->b for crane hoists.
 function chain(a,b,n,r,c,hi=steel){
   for(let i=0;i<n;i++){
     const p=mix(a,b,i/n),q=mix(a,b,(i+1)/n),m=mix(p,q,.5),odd=i%2
     block(m[0],m[1],m[2],odd?r*1.9:r*.95,Math.hypot(...plus(q,p,-1))*.92,odd?r*.95:r*1.9,odd?c:tone(c,.8),odd?hi:c,r*.28)
   }
 }
 function block(x,y,z,w,h,d,c,hi=tone(c,1.2),bevel=0){
   const X=w/2,Z=d/2,b=bevel
   const pts=b?[[-X+b,-Z],[X-b,-Z],[X,-Z+b],[X,Z-b],[X-b,Z],[-X+b,Z],[-X,Z-b],[-X,-Z+b]]:[[-X,-Z],[X,-Z],[X,Z],[-X,Z]]
   const p=pts.map(([u,v])=>[x+u,y-h/2,z+v]),q=p.map(v=>plus(v,[0,h,0]))
   join(p,q,c,hi);cap(p,tone(c,.4));cap(q,hi)
 }
 // Winged diamond freight emblem facing east (+x) or south/north (dir on z).
 function badge(x,y,z,s){
   const gem=(dx,r,c)=>quad([x+dx,y+r*s,z],[x+dx,y,z+s*r],[x+dx,y-r*s,z],[x+dx,y,z-s*r],c,c,tone(c,.57),c)
   gem(0,.95,ink);gem(.004,.81,gold);gem(.008,.69,navy);gem(.012,.52,mint)
   for(const side of both)for(let i=0;i<3;i++){
     const a=y+(.35-i*.32)*s
     bar([x+.004,a,z+side*s*(.68+.1*(1-i))],[x+.004,a+s*.09,z+side*s*(2.05-.25*i)],s*.115,mint,.009)
   }
 }
 function badgeZ(x,y,z,s,dir=-1){
   const gem=(dz,r,c)=>quad([x,y+r*s,z+dz],[x+s*r,y,z+dz],[x,y-r*s,z+dz],[x-s*r,y,z+dz],c,c,tone(c,.57),c)
   gem(0,.95,ink);gem(dir*.004,.81,gold);gem(dir*.008,.69,navy);gem(dir*.012,.52,mint)
   for(const side of both)for(let i=0;i<3;i++){
     const a=y+(.35-i*.32)*s
     bar([x+side*s*(.68+.1*(1-i)),a,z+dir*.005],[x+side*s*(2.05-.25*i),a+s*.09,z+dir*.005],s*.115,mint,.009)
   }
 }
 function overlay(pts,c,alpha){
   for(let i=2;i<pts.length;i++)for(const j of [0,i-1,i]){
     wash.push(...pts[j]);tints.push(...rgb(c),Array.isArray(alpha)?alpha[j]:alpha)
   }
 }
 function shade(x,z,w,d,y=I1+.006,c='#170b31',a=.78){
   const p=ring(x,y,z,w,d,1,12)
   for(let i=0;i<p.length;i++)overlay([[x,y,z],p[i],p[(i+1)%p.length]],c,[a,0,0])
 }
 function glowDisc(x,y,z,u,v,axis,c,a=.42){
   const p=ring(x,y,z,u,v,axis,10)
   for(let i=0;i<p.length;i++)overlay([[x,y,z],p[i],p[(i+1)%p.length]],c,[a,0,0])
 }
 function lightCone(x,y,z,r0,r1,h,c,a=.15){
   const top=ring(x,y,z,r0,r0,1,8),bot=ring(x,y-h,z,r1,r1,1,8)
   for(let i=0;i<8;i++){
     const j=(i+1)%8
     overlay([top[i],top[j],bot[j],bot[i]],c,[a,a,0,0])
   }
 }
 function flush(){
   for(const [p,c,fade] of [[verts,colors,false],[wash,tints,true]]){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     g.setAttribute('color',new T.Float32BufferAttribute(c,fade?4:3))
     const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:fade,depthWrite:!fade,forceSinglePass:true}))
     mesh.scale.z=-1;mesh.name=fade?'Receiving · window light and contact':'Receiving · weighbridge and crew';G.add(mesh)
   }
 }

 // ======================================================================================================
 // 1. HERO OVERHEAD GANTRY CRANE, CEILING LIGHT BARS & UPPER-LEFT MEZZANINE
 //    Bridge crane parks outside the rectangular roof opening (east limit x -60.5).
 //    Both tackle points and the light cans stay well above the open berth lintels.
 // ======================================================================================================
 const X=-62.04,Z=74.85
 block(-63.55,10.75,73.6,.7,.56,19.6,ink,'#485088')
 block(-63.28,10.46,73.6,.3,.09,19.65,plum,steel)
 block(-62.95,10.3,Z,1.46,1.15,3.4,ocean,aqua,.22)
 for(const s of both){
   block(-63.05,11.05,Z+s*1.25,.54,.72,.58,plum,orange)
   drum(-62.71,11.06,Z+s*1.25,.32,.22,navy,0)
   drum(-62.58,11.06,Z+s*1.25,.17,.07,sun,0)
 }
 // Warm industrial ceiling light bars: continuous west hatch-edge bar & runway soffit bars + portal rib strips.
 block(-60.62,12.02,73.5,.34,.18,19.4,navy,'#4c5690')
 block(-60.62,11.89,73.5,.2,.08,19.1,gold,cream)
 for(let z=65.2;z<=81.8;z+=4.15)glowDisc(-60.56,11.83,z,.65,1.8,1,'#ffe98c',.22)
 for(const z of [67.8,73.6,79.4]){
   block(-62.52,11.34,z,.24,.14,4.4,ink,navy)
   block(-62.52,11.24,z,.14,.06,4.15,gold,cream)
 }
 // Runway supports: wall-braced balcony stanchions carry the runway girder, roof hanger rods tie it up, and trolley pylons join the crane to its carriage.
 for(const z of [64.4,67.6,70.8,74.0,77.2,80.4,83.0]){
   block(-63.55,10.25,z,.3,.44,.34,navy,steel,.04)                     // stanchion from the balcony deck to the girder soffit
   block(-63.55,10.07,z,.62,.08,.5,plum,orange,.03)                    // base plate
   bar([-64.7,9.55,z],[-63.7,10.2,z],.07,navy)                          // knee brace back to the wall
   for(const s of both)drum(-63.2,10.1,z+s*.17,.045,.04,gold,1,6)       // anchor bolts
 }
 for(const z of [64.5,73.6,82.5]){
   for(const s of both)bar([-63.55+s*.2,12.1,z],[-63.55+s*.2,11.06,z],.045,steel)
   block(-63.55,11.06,z,.62,.07,.26,plum,orange)
 }
 for(const s of both){
   block(X-.5,9.24,Z+s*1.22,.5,1.02,.5,plum,orange,.08)                // trolley pylon between crane housing and carriage
   block(X-.5,9.74,Z+s*1.22,.62,.1,.62,navy,gold,.04)
   block(X-.5,8.76,Z+s*1.22,.62,.1,.62,navy,gold,.04)
   bar([X-.1,8.8,Z+s*.7],[X-.45,9.7,Z+s*1.1],.06,gold)
 }
 for(const z of [63.8,83.4]){                                          // runway end stops with bumpers
   block(-63.55,10.9,z,.5,.8,.22,orange,gold,.05)
   drum(-63.55,10.9,z+(z<70?.17:-.17),.14,.14,rose,2,8)
 }
 for(const [z,xa,xb] of [[64.5,-64.4,-51.2],[82.5,-64.4,-54.6]]){
   const xm=(xa+xb)/2,w=xb-xa
   block(xm,12.14,z,w,.16,.28,ink,navy)
   block(xm,12.02,z,w-.4,.06,.16,gold,cream)
 }
 // Upper-left stepped indigo mezzanine girder, warm under-beam light bars, amber-railed catwalk & skylight struts.
 block(-55.2,5.42,63.76,18.6,.68,.56,ink,'#434b86')
 block(-55.2,5.82,63.78,18.6,.12,.68,'#3a3e78',steel)
 block(-55.2,5.04,63.78,18.6,.1,.62,'#282252','#575c96')
 for(const x of [-46.3,-51.4,-58.0,-64.2]){
   block(x,4.45,63.58,.32,2.45,.34,ink,'#484f86')
   bar([x,4.18,63.65],[x+.55,5.02,63.82],.06,navy)
   bar([x,5.78,63.65],[x,7.78,63.58],.11,'#3b427a')
 }
 for(const x of [-48.5,-55.1,-61.7]){
   block(x,4.93,63.94,3.5,.11,.24,ink,navy)
   block(x,4.85,63.95,3.26,.055,.15,gold,cream)
   glowDisc(x,4.8,63.98,1.5,.45,1,'#ffe480',.24)
 }
 block(-56.8,6.12,63.36,14.8,.16,1.12,ink,'#473c7a')
 for(let x=-64.0;x<=-49.6;x+=1.44)block(x,6.65,63.88,.055,1.02,.055,orange,gold)
 for(const y of [6.65,7.14])block(-56.8,y,63.88,14.6,.055,.065,gold,sun)
 block(-56.8,7.78,63.58,15.0,.46,.42,ink,'#4c5492')
 for(let x=-63.5;x<=-50.5;x+=2.6){
   bar([x,7.95,63.52],[x+1.3,9.65,63.48],.075,'#355078')
   bar([x+1.3,9.65,63.48],[x+2.6,7.95,63.52],.075,'#4776a8')
 }
 // Soft honey-gold diagonal daylight shafts slanting from the upper-left clerestory across the hall.
 for(const [x0,z0,w] of [[-58.6,64.2,1.9],[-53.6,64.2,2.2]]){
   overlay([[x0,10.2,z0],[x0+w,10.2,z0],[x0+w+3.2,.18,z0+5.8],[x0+3.2,.18,z0+5.8]],'#ffe685',[.11,.08,0,0])
 }
 // Gradient west-wall panels, high service balcony, three supply risers and clerestory lights.
 for(let i=0;i<9;i++){
   const z=64.75+2.25*i
   block(-64.96,9.16,z,.06,6.73,2.235,i%2?'#135160':'#104355','#21204c')
   block(-64.83,9.2,z-1.09,.23,6.72,.1,'#284b69',navy)
   block(-64.8,11.54,z,.15,.67,1.95,'#4a83cd','#93f4ff')
   bar([-64.67,11.92,z-.96],[-64.67,11.16,z-.46],.055,navy)
   if(i<8)bar([-64.72,9.2,z],[-63.76,9.94,z],.08,navy)
 }
 block(-64.32,9.98,73.6,1.25,.19,19.78,ink,plum)
 for(let i=0;i<=16;i++)block(-63.76,10.45,63.8+1.22*i,.055,1,.055,orange,gold)
 for(const y of [10.49,10.94])block(-63.76,y,73.56,.07,.055,19.57,gold)
 for(let i=0;i<3;i++){
   const z=69.1+i*.46
   pipe([[-64.55,2.7,z],[-64.55,7.4,z],[-64.55,8.15,z+.48],[-64.55,9.96,z+.48]],.15,[plum,'#9d3883','#5b4c92'][i])
   for(const y of [4.34,5.12,7.21])drum(-64.55,y,z,.235,.14,y===5.12?gold:plum)
 }
 // Two parallel tapered yellow steel trusses, bolted gussets, twin winches, chains & spotlight cones.
 for(const s of both){
   const end=s<0?65.46:81.69,H=s<0?8.88:9.25
   const point=(t,top,dx)=>[X+dx,(top?8.42:7.18)*(1-t)+(H+(top?.2:-.26))*t,Z+s*1.93+(end-Z-s*1.93)*t]
   for(const dx of [-.38,.38]){
     for(const top of [0,1]){
       bar(point(0,top,dx),point(1,top,dx),.12,top?gold:orange,.135)
       if(dx>0)bar(point(0,top,dx+.136),point(1,top,dx+.136),.062,top?sun:gold,.016)
     }
     for(let i=0;i<7;i++)bar(point(i/7,i%2,dx),point((i+1)/7,1-i%2,dx),.108,dx>0?gold:plum,.092)
   }
   for(let i=0;i<7;i++){
     const a=point(i/7,i%2,-.45),b=point(i/7,i%2,.45),m=point(i/7,i%2,.48)
     bar(a,b,.055,navy)
     // Bolted steel gusset plate + sun-gold rivet head at every outer truss node.
     block(m[0]+.02,m[1],m[2],.055,.26,.28,navy,plum,.04)
     drum(m[0]+.075,m[1],m[2],.07,.065,gold,0,6)
     if(i===3||i===5){
       const [,h,z]=point(i/7,0,0)
       drum(X,h-.27,z,.38,.3,navy);drum(X,h-.45,z,.33,.075,sun)
       glowDisc(X+.04,h-.49,z,.52,.52,1,sun,.36)
       lightCone(X,h-.49,z,.32,1.15,2.45,'#ffe894',.13)
     }
   }
   // Hydraulic pivot knuckle & angled rose-gold damper bracing boom shoulder to armor collar.
   const z=Z+2.03*s
   drum(X,7.94,z,.71,1.38,plum,0);drum(X+.72,7.94,z,.5,.17,rose,0)
   drum(X+.85,7.94,z,.26,.15,gold,0);drum(X+.94,7.94,z,.115,.065,sun,0,6)
   bar([X+.56,8.56,Z+s*1.82],[X+.48,8.12,Z+s*2.95],.075,rose)
   bar([X+.58,8.58,Z+s*1.76],[X+.52,8.32,Z+s*2.42],.095,gold)
   // End capstan winch drum with layered crimson-rose webbing coils & warm warning lamp.
   drum(X,H,end,.57,1.98,ink,2)
   for(let i=-5;i<=5;i++)drum(X,H,end+i*.14,.66,.118,i%2?rose:plum,2)
   for(const side of both){
     drum(X,H,end+.84*side,.81,.26,navy,2)
     drum(X,H,end+1.05*side,.73,.2,gold,2)
     drum(X,H,end+1.16*side,.42,.095,orange,2)
     drum(X,H,end+1.25*side,.19,.11,ink,2,6)
   }
   orb(X+.56,H+.58,end,.11,.13,.11,gold,cream,6)
   glowDisc(X+.62,H+.58,end,.24,.24,0,sun,.4)
   block(X,H-.72,end,1.02,.46,1.18,orange,gold,.1)
   drum(X,H-.93,end,.25,1.1,plum,0);drum(X+.6,H-.93,end,.14,.14,sun,0)
   // Left hoist: twin-sheave hook block, twin cables + segmented steel chain lifting 5 ribbed brass counterweight discs.
   if(s<0){
     block(X,8.02,end,.66,.44,.74,navy,gold,.08)
     for(const dz of [-.2,.2]){
       bar([X,H-.85,end+dz],[X,7.95,end+dz],.034,steel)
       drum(X,8.0,end+dz,.21,.12,gold,0,8)
     }
     chain([X,7.8,end],[X,7.1,end],5,.062,steel,cream)
     drum(X,7.06,end,.3,.22,navy,0,8)
     for(const y of [7.62,7.14,6.74,6.12,5.50]){
       drum(X,y,end,y>7?.26:.88,.36,'#b45422')
       drum(X,y+.12,end,y>7?.28:.91,.16,gold)
       if(y<7)drum(X,y-.15,end,.82,.06,sun)
     }
     drum(X,6.05,end,.44,1.62,orange)
   }
 }
 // Central enamel housing, scalloped teal shoulder pauldrons, armored backlit RECEIVING nameplate & winged crest.
 block(X,7.82,Z,1.44,1.62,3.95,orange,gold,.24)
 block(X,8.49,Z,1.6,.54,4.96,ocean,aqua,.26)
 for(const s of both){
   block(X+.22,8.62,Z+s*1.86,1.2,.44,1.06,ocean,mint,.16)
   drum(X+.84,8.62,Z+s*1.82,.14,.1,gold,0,6)
 }
 block(X,7.04,Z,1.6,.94,4.66,'#c24a24',gold,.26)
 // Armored gold frame + corner hex bolts + glowing cyan backlit rim around RECEIVING nameplate.
 block(X+.78,7.05,Z,.16,.84,4.34,orange,gold,.06)
 block(X+.835,7.05,Z,.06,.78,4.2,'#46f4f0',mint)
 block(X+.845,7.05,Z,.06,.73,4.12,navy,ocean)
 for(const sy of both)for(const sz of both)drum(X+.895,7.05+sy*.35,Z+sz*2.08,.065,.07,gold,0,6)
 sign('Receiving',X+.892,7.05,Z,4.04,.68,'#09546c',Math.PI/2,cream)
 glowDisc(X+.908,7.05,Z,2.25,.55,0,'#54f4ff',.16)
 for(const s of [-1,0,1]){
   drum(X,6.5,Z+s*1.81,.32,.32,navy);drum(X,6.32,Z+s*1.81,.28,.07,sun)
   glowDisc(X+.05,6.28,Z+s*1.81,.52,.52,1,sun,.4)
   lightCone(X,6.28,Z+s*1.81,.3,1.25,2.7,'#ffe892',.15)
 }
 block(X+.82,7.97,Z,.22,.92,2.45,orange,gold,.1)
 badge(X+.955,7.97,Z,.57)
 // Charming smiling navy-and-gold robot trolley face with rotary ear-pods, gold crown crest & glowing expression.
 const head=(u,v,t=0)=>[X+.87+.32*v+.09*u+t,9.19+v,Z+u]
 const bezel=(w,h,t)=>Array.from({length:16},(_,i)=>head(w*cos(i*tau/16),h*sin(i*tau/16),t))
 const a=bezel(1.58,.89,-1.43),b=bezel(1.82,1.01,-.16),d=bezel(1.66,.88,.04),g=bezel(1.49,.76,.085)
 cap(a,navy);join(a,b,plum,orange);join(b,d,gold,sun);join(d,g,orange,gold)
 for(let i=0;i<16;i++)tri(head(0,0,.087),g[i],g[(i+1)%16],'#0b122a','#1e1c4e','#1d2666')
 // Crown fin & glowing mint brow jewel on top of robot head.
 block(X+.98,10.24,Z,.44,.22,.94,orange,gold,.06)
 orb(X+1.22,10.28,Z,.08,.11,.14,mint,cream,6)
 // Rotary temple ear-pods, glowing oval eyes + halos, rosy cheek pips & luminous curved mint smile.
 for(const s of both){
   drum(...head(s*1.85,0,-.45),.38,.28,plum,2,8)
   drum(...head(s*1.99,0,-.45),.26,.14,gold,2,8)
   drum(...head(s*2.07,0,-.45),.13,.08,aqua,2,6)
   const ep=head(s*.68,.04,.12)
   orb(...ep,.12,.26,.23,cream,'#ffffff',9)
   glowDisc(ep[0]+.04,ep[1],ep[2],.38,.36,0,'#fff8c4',.35)
   orb(...head(s*1.02,-.2,.105),.04,.08,.11,rose,'#ff9ec2',6)
   for(const t of [-1,1])drum(...head(s*1.32,t*.57,.02),.065,.07,plum,0,6)
 }
 for(let i=-4;i<4;i++)bar(head(i*.12,-.42+i*i*.012,.145),head((i+1)*.12,-.42+(i+1)**2*.012,.145),.058,mint,.058)
 glowDisc(...head(0,-.34,.15),.62,.24,0,mint,.28)
 quad(head(0,.68,.115),head(.24,.44,.115),head(0,.19,.115),head(-.24,.44,.115),cream,mint,aqua,mint)

 // Right hoist: twin-sheave pulley block, twin cables + segmented center chain, spreader bar & banded teal freight crate.
 const Q=81.69
 block(X,8.32,Q,.68,.46,.92,navy,gold,.09)
 for(const dz of [-.28,.28]){
   bar([X,9.25-.85,Q+dz],[X,8.35,Q+dz],.034,steel)
   drum(X,8.32,Q+dz,.21,.12,gold,0,8)
 }
 chain([X,8.12,Q],[X,7.52,Q],5,.06,steel,cream)
 block(X,7.48,Q,.34,.18,1.94,orange,gold,.04)
 for(const s of both)drum(X,7.48,Q+s*.88,.14,.22,navy,0,6)
 for(let i=-3;i<=3;i++)block(X,5.09,Q+.429*i,1.98,.13,.35,navy,steel)
 for(const side of both){
   block(X+.96*side,5.11,Q,.13,.28,3.18,orange,gold)
   block(X,5.11,Q+1.49*side,2,.28,.16,orange,sun)
   for(const s of both){
     const stud=[X+.91*side,5.25,Q+1.38*s],corner=[X+.76*side,6.44,Q+1.22*s],sp=[X+side*.14,7.45,Q+s*.86]
     bar(stud,corner,.056,rose);bar(corner,sp,.054,rose)
     orb(...corner,.125,.12,.12,rose,cream)
     // Chamfered gold corner bumper on the hoisted freight crate.
     block(X+.84*side,6.32,Q+1.32*s,.22,.26,.22,orange,sun,.04)
     drum(X+.6*side,4.97,Q+.91*s,.21,.06,sun)
     glowDisc(X+.6*side,4.92,Q+.91*s,.38,.38,1,sun,.28)
   }
 }
 block(X,5.8,Q,1.78,1.1,2.8,ocean,'#20e4cf',.25)
 block(X,6.4,Q,1.59,.21,2.62,aqua,mint,.24)
 block(X,6.55,Q,1.14,.16,2.23,orange,gold,.18)
 for(const s of both){
   block(X+s*.91,5.56,Q,.07,.09,2.7,rose)
   block(X+s*.91,6.08,Q,.06,.075,2.7,gold)
   for(const z of [-.96,-.51,.51,.96])bar([X+s*.935,5.22,Q+z*1.15],[X+s*.935,6.42,Q+z],.046,rose)
   bar([X+s*.935,5.28,Q-.98],[X+s*.935,6.34,Q-.05],.032,rose)
   bar([X+s*.935,5.28,Q+.98],[X+s*.935,6.34,Q+.05],.032,rose)
   block(X,5.56,Q+1.41*s,1.46,.09,.05,rose)
 }
 badge(X+.962,5.96,Q,.38)
 badgeZ(X,5.96,Q-1.425,.32,-1)

 // ======================================================================================================
 // 2. RIGHT FOREGROUND STACKED PALLETS, QUANTUM COOKIES MASTER CASE & TINY YELLOW AUTONOMOUS PALLET/FORK-BOT
 // ======================================================================================================
 const cv=document.createElement('canvas');cv.width=512;cv.height=340
 const a2=cv.getContext('2d'),bg=a2.createLinearGradient(0,0,512,340)
 bg.addColorStop(0,'#141a5c');bg.addColorStop(.6,'#1c2060');bg.addColorStop(1,'#0e1240')
 a2.fillStyle=bg;a2.fillRect(0,0,512,340)
 function spot(u,v,r,c){a2.fillStyle=c;a2.beginPath();a2.arc(u,v,r,0,tau);a2.fill()}
 for(let i=0;i<46;i++)spot(e.rnd(i)*512,e.rnd(i+71)*340,1.2+(i%4)*1,i%5?sun:'#9cfaff')
 // C2-r3 Quantum Cookies: the approved navy carton art, its three clear windows backed here by painted cookies (turquoise, raspberry, tangerine).
 const QW=[[.52,.164,.299,.287,'#1fb0a0','#8ff0df'],[.258,.53,.289,.261,'#c4175f','#ff7aa8'],[.783,.53,.275,.253,'#f39a2b','#ffcf6a']],qs=340/347,qw=384*qs,qx=(512-qw)/2
 function qWindows(){
   for(const [fx,fy,fw,fh,c,l] of QW){
     const u=qx+fx*qw,v=fy*340,rx=fw*qw/2,ry=fh*340/2
     a2.fillStyle='#14184a';a2.beginPath();a2.ellipse(u,v,rx,ry,0,0,tau);a2.fill()
     a2.fillStyle=c;a2.beginPath();a2.ellipse(u,v,rx*.92,ry*.92,0,0,tau);a2.fill()
     a2.strokeStyle=l;a2.lineWidth=5;a2.beginPath()
     for(let j=0;j<70;j++){const r=j/70;a2.lineTo(u+rx*.8*r*cos(j*.32),v+ry*.8*r*sin(j*.32))}a2.stroke()
     for(let k=0;k<5;k++)spot(u+rx*.55*cos(k*1.3+fx*9),v+ry*.55*sin(k*1.3+fx*9),3.2,'#fff06a')
   }
 }
 qWindows()
 const qimg=new Image();qimg.onload=()=>{a2.drawImage(qimg,qx,0,qw,340);tex.needsUpdate=true;globalThis.study?.draw?.()};qimg.src=quantumCarton
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const packets=[],packetUV=[]
 function wrapper(x,y,z,w,h){
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
     packets.push(x,y+h*(v-.5),-z-w*(u-.5));packetUV.push(u,v)
   }
 }
 function ticket(x,y,z,w=.32,h=.23){
   quad([x,y-h/2,z-w/2],[x,y+h/2,z-w/2],[x,y+h/2,z+w/2],[x,y-h/2,z+w/2],paper)
   for(let j=0;j<14;j++){
     const u=z+w*(j-7)*.057,d=w*(j%3?.016:.042)
     quad([x+.003,y-.07*h,u],[x+.003,y+.34*h,u],[x+.003,y+.34*h,u+d],[x+.003,y-.07*h,u+d],ink)
   }
   for(let i=0;i<2;i++)block(x+.003,y-h*(.22+.12*i),z-.05*w,.005,h*.055,(.67-i*.22)*w,navy)
 }
 function ticketZ(x,y,z,w=.34,h=.24,dir=-1){
   quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],paper)
   for(let j=0;j<13;j++){
     const u=x+w*(j-6.5)*.06,d=w*(j%3?.018:.04)
     quad([u,y-.06*h,z+dir*.003],[u+d,y-.06*h,z+dir*.003],[u+d,y+.34*h,z+dir*.003],[u,y+.34*h,z+dir*.003],ink)
   }
   for(let i=0;i<2;i++)block(x-.04*w,y-h*(.22+.12*i),z+dir*.004,(.65-i*.22)*w,h*.055,.005,navy)
 }
 // Three framed handling pictograms (up-arrows, fragile chalice, umbrella) on carton front (+x).
 function pictograms(x,y,z){
   for(let idx=0;idx<3;idx++){
     const cz=z+idx*.155
     block(x,y,cz,.008,.16,.132,ink)
     block(x+.003,y,cz,.008,.138,.11,'#e2a366')
     if(idx===0){
       for(const s of [-.024,.024]){
         block(x+.007,y-.012,cz+s,.008,.07,.014,ink)
         tri([x+.012,y+.052,cz+s],[x+.012,y+.014,cz+s-.022],[x+.012,y+.014,cz+s+.022],ink)
       }
       block(x+.007,y-.052,cz,.008,.012,.082,ink)
     }else if(idx===1){
       block(x+.007,y+.026,cz,.008,.044,.054,ink)
       block(x+.007,y-.018,cz,.008,.046,.014,ink)
       block(x+.007,y-.048,cz,.008,.012,.058,ink)
     }else{
       tri([x+.012,y+.052,cz],[x+.012,y+.006,cz-.046],[x+.012,y+.006,cz+.046],ink)
       block(x+.007,y-.02,cz,.008,.052,.014,ink)
       block(x+.007,y-.046,cz+.012,.008,.012,.026,ink)
     }
   }
 }
 function shipment(x,z,y,type,strap){
   const top=y+1.395
   if(y<1)shade(x,z,.99,.79,y+.006)
   // Full depth slatted timber pallet leaving two clean fork-entry channels.
   for(const k of [-1,0,1])block(x,y+.058,z+k*.43,1.17,.116,.11,'#633143','#cd7b40')
   for(let i=-2;i<=2;i++){
     block(x+.236*i,y+.137,z,.22,.042,1,'#9d5734','#ffbe68')
     for(const sz of [-.42,.42])block(x+.236*i,y+.159,z+sz,.024,.006,.024,ink)
   }
   if(type==='frost'){
     block(x,y+.562,z,1.14,.812,.95,'#14386d','#11b8bc',.071)
     block(x,y+.97,z,1.17,.153,.98,'#7ed4e2','#f3ffff',.084)
     for(const s of both){
       block(x,y+.55,z+s*.382,1.174,.76,.056,ocean,aqua)
       block(x,y+.881,z+s*.306,1.215,.186,.084,navy,steel)
       block(x+.614,y+.873,z+s*.306,.038,.075,.064,gold,sun)
       for(const t of both)block(x+t*.54,y+.56,z+s*.45,.12,.82,.12,navy,steel,.03)
     }
     for(let i=0;i<6;i++){
       const t=i*tau/6,p=[x+.585,y+.562,z],q=plus(p,[0,.24*sin(t),.24*cos(t)])
       bar(p,q,.018,paper)
       for(const s of both)bar(mix(p,q,.63),plus(q,[0,.064*cos(t)*s,-.064*sin(t)*s]),.012,paper)
     }
     badgeZ(x,y+.56,z-.48,.11,-1)
     for(const a of [-1,0,1])for(const b of both){
       drum(x+a*.31,y+1.178,z+b*.182,.148,.265,a===1?gold:'#ff8833',1,6)
       drum(x+a*.31,y+1.33,z+b*.182,.094,.076,rose,1,6)
     }
     glowDisc(x+.52,y+1.22,z,.46,.22,0,sun,.2)
     for(const s of both){
       block(x,y+1.194,z+s*.35,1.036,.05,.048,gold,sun)
       block(x+s*.489,y+1.194,z,.052,.05,.74,gold,sun)
       for(const t of both)block(x+s*.49,y+1.22,z+t*.35,.048,.355,.048,sun)
     }
     return
   }
   const cookie=type==='cookies',split=y+(cookie?.928:.756)
   block(x,(y+.158+split)/2,z,1.14,split-y-.158,.939,'#b46b44','#ffbd72',.028)
   block(x,split,z,1.185,.084,.982,strap,tone(strap,1.58))
   for(const s of both)for(const t of both)block(x+s*.556,split,z+t*.442,.11,.134,.136,'#db6c1a',sun,.028)
   if(cookie){
     block(x,split+.335,z,1.11,.59,.934,'#5f156f','#b72ac2')
     block(x,split+.61,z,1.04,.06,.86,ink,'#2b0d42') // dark carton interior recess around foil packets
     wrapper(x+.562,split+.335,z,.918,.583)
     for(const s of both){
       block(x,split+.321,z+s*.472,1.13,.559,.022,'#d88448','#ffc375')
       bar([x,split+.6,z+s*.467],[x,split+.842,z+s*.582],.013,'#ffba76',.535)
       bar([x+s*.553,split+.61,z],[x+s*.632,split+.712,z],.014,'#ea965c',.468)
     }
     ticketZ(x+.18,split+.34,z-.486,.42,.26,-1)
     badgeZ(x+.04,y+.66,z-.475,.105,-1)
     for(let j=0;j<3;j++)for(let k=-1;k<=1;k++){
       const u=x+.351-j*.339,v=split+.675+j*.05,w=z+k*.286
       block(u,v,w,.144,.23,.258,plum,'#ef5cf4',.026)
       wrapper(u+.075,v,w,.244,.204)
       block(u,v+.132,w,.058,.038,.256,rose,'#ff9efe')
     }
     badge(x+.58,y+.725,z+.075,.1)
     ticket(x+.58,y+.56,z-.238,.256,.278)
     pictograms(x+.574,y+.345,z+.06)
     // Cute tiny yellow autonomous pallet/fork-bot rolling cleanly beside the pallet margin!
     const m=x+.383,n=z-.789
     shade(m,n,.48,.4)
     // Four chunky violet-indigo wheels with bright silver rims & axle caps + compact fenders.
     for(const u of both)for(const v of both){
       drum(m+.145*u,y+.103,n+.135*v,.103,.104,ink,0,8)
       drum(m+.21*u,y+.103,n+.135*v,.064,.034,steel,0,8)
       drum(m+.228*u,y+.103,n+.135*v,.028,.018,sun,0,6)
       block(m+.145*u,y+.21,n+.135*v,.11,.035,.18,navy,plum)
     }
     // Twin compact steel pallet fork-tines tucked along the lower front chassis facing the skid.
     block(m,y+.13,n+.19,.34,.06,.06,navy,steel)
     for(const u of [-.105,.105])block(m+u,y+.056,n+.28,.046,.024,.28,steel,paper)
     // Sunny yellow chamfered body with glowing cyan charge bar, winged badge & corner rivets.
     block(m,y+.286,n,.405,.218,.355,orange,gold,.052)
     block(m+.205,y+.22,n,.022,.034,.22,aqua,mint)
     badge(m+.212,y+.292,n,.072)
     badgeZ(m,y+.292,n-.184,.064,-1)
     // Swivel neck & chunky beveled screen head with glowing cream eyes, mint smile & beacon antenna.
     drum(m,y+.418,n,.1,.092,navy)
     block(m,y+.515,n+.058,.29,.182,.31,orange,sun,.042)
     block(m+.138,y+.52,n+.058,.052,.14,.276,navy,ink,.025)
     for(const k of both){
       const ex=m+.172,ey=y+.54,ez=n+.058+.076*k
       orb(ex,ey,ez,.016,.029,.025,cream,'#ffffff',6)
       glowDisc(ex+.008,ey,ez,.05,.05,0,'#fff8c0',.45)
     }
     pipe([[m+.174,y+.506,n+.012],[m+.174,y+.486,n+.058],[m+.174,y+.506,n+.104]],.011,mint)
     drum(m,y+.525,n-.128,.021,.3,ink)
     orb(m,y+.695,n-.128,.056,.068,.056,gold,'#ffffff',7)
     glowDisc(m+.01,y+.695,n-.128,.14,.14,0,sun,.48)
     // Two-segment articulated navy/steel arm with round elbow & gripper pressing curled barcode ticket.
     const sh=[m+.115,y+.362,n+.13],el=[m+.275,y+.402,n+.275],wr=[x+.642,y+.528,z-.268]
     bar(sh,el,.034,navy);drum(...el,.048,.055,gold,0,6);bar(el,wr,.03,steel)
     block(x+.626,y+.534,z-.263,.086,.09,.152,plum,steel,.018)
     bar([x+.582,y+.429,z-.239],[x+.634,y+.358,z-.239],.008,paper,.12)
     return
   }
   const icy=type==='ice'||type==='cold',c=icy?'#5884ac':'#cf7244',hi=icy?'#e7ffff':'#ffcf86'
   block(x,(split+.042+top)/2,z,1.145,top-split-.042,.945,c,hi,.032)
   block(x,top-.052,z,1.158,.1,.964,icy?ocean:'#de9956',hi,.045)
   for(const s of both){
     block(x,(top+y+.158)/2,z+s*.315,1.188,top-y-.158,.062,icy?steel:orange,icy?paper:gold)
     block(x+.598,split+.136,z+s*.315,.042,.078,.088,navy,steel)
     block(x+s*.36,(top+y+.158)/2,z,.056,top-y-.158,.976,icy?aqua:rose,icy?mint:orange)
   }
   block(x,top-.0265,z,.145,.055,.976,strap)
   ticket(x+.584,top-.305,z)
   ticketZ(x-.14,top-.3,z-.48,.3,.2,-1)
   badge(x+.583,y+.472,z,.126)
   badgeZ(x+.18,y+.472,z-.478,.11,-1)
   for(let k=0;k<6;k++)block(x+.06*k-.28,top-.279,z-.48,.025,.164,.009,ink)
 }
 shipment(-49.9,73.6,I1,'cookies','#783fd1')
 shipment(-52.9,73.6,I1,'frost','#67dfff')
 shipment(-55.9,73.6,I1,'ice',gold)
 shipment(-55.9,76.6,I1,'tall',gold)
 shipment(-55.9,76.6,I1+1.395,'ice',gold)
 shipment(-52.9,76.6,I1,'cold','#74e4ff')
 shipment(-49.9,76.6,I1,'cargo','#7151e3')
 shipment(-63.7,76.95,I1,'cargo',gold)
 shipment(-62.2,76.95,I1,'ice','#69dcff')

 // Individual carton character: every load gets its own colour code, hand-holes, stencils and stickers (all inside the pallet footprint).
 const stick=[mint,rose,sky,lime,orange,sun,aqua,'#c9a2ff']
 const loads=[[-52.9,73.6,I1,'frost'],[-55.9,73.6,I1,'ice'],[-55.9,76.6,I1,'tall'],[-55.9,76.6,I1+1.395,'ice'],[-52.9,76.6,I1,'cold'],[-49.9,76.6,I1,'cargo'],[-63.7,76.95,I1,'cargo'],[-62.2,76.95,I1,'ice']]
 loads.forEach(([x,z,y,type],i)=>{
   const c=stick[i%stick.length],c2=stick[(i*3+2)%stick.length]
   if(type==='frost'){
     for(const t of both)block(x+.6,y+.56,z+t*.2,.02,.1,.12,c2,tone(c2,1.3),.02)      // latch tags
     block(x+.6,y+.38,z,.02,.07,.7,ink,navy)                                           // stencilled temperature rail
     for(let k=0;k<5;k++)block(x+.612,y+.38,z-.26+k*.13,.008,.05,.05,k%2?sun:mint)
     return
   }
   const top=y+1.395,mid=y+(type==='tall'?.62:.7)
   // hand-holes with a lip on the north/south faces, and a hazard-coloured edge guard
   for(const s of both)for(const q of [-.2,.2]){
     block(x+q,mid+.22,z+s*.486,.2,.07,.012,ink,navy,.02)
     block(x+q,mid+.185,z+s*.49,.22,.014,.012,tone(c,.9),c)
   }
   // stencil arrow and tape cross on the east face, a coloured corner sticker and a stamp
   const sx=x+.592
   tri([sx,mid-.05,z-.3],[sx,mid-.22,z-.36],[sx,mid-.22,z-.24],c2)
   block(sx,mid-.3,z-.3,.01,.1,.045,c2)
   for(const t of [-1,1])bar([sx,mid+.34,z+.12*t+.05],[sx,mid+.12,z+.12*t+.05+t*.0],.018,tone(paper,.95),.003)
   drum(sx+.004,mid+.34,z+.34,.09,.012,c,0,6);drum(sx+.012,mid+.34,z+.34,.052,.012,ink,0,6)
   drum(sx+.02,mid+.34,z+.34,.026,.008,c2,0,6)
   if(i%2)for(let k=0;k<4;k++)block(sx+.003,mid-.46+k*.06,z+.28,.008,.032,.22-.03*k,k%2?c:ink)  // hazard ladder
   // top flap: a coloured label and a handling arrow strip
   block(x-.2,top+.006,z+(i%2?.22:-.22),.28,.014,.2,c,tone(c,1.25),.01)
   for(let k=0;k<3;k++)block(x-.2,top+.016,z+(i%2?.22:-.22)-.06+k*.06,.2,.006,.025,ink)
   if(type==='cargo'&&i===5){                                                          // one stamped-open flap with a loose foil pack
     block(x+.45,top+.16,z-.2,.34,.012,.4,'#c98a56',paper,.01)
     block(x+.2,top+.05,z+.3,.2,.035,.16,'#5f156f',tone('#5f156f',1.6),.01)
   }
 })
 const labels=new T.BufferGeometry()
 labels.setAttribute('position',new T.Float32BufferAttribute(packets,3))
 labels.setAttribute('uv',new T.Float32BufferAttribute(packetUV,2))
 const print=new T.Mesh(labels,new T.MeshBasicMaterial({map:tex}))
 print.name='Quantum Cookies · master case and packets'
 G.add(print)

 // ======================================================================================================
 // 3. TWO DISTINCT UNIFORMED ALIEN DOCK WORKERS + DISTANT MARSHALING SPOTTER
 //    Coral inspector (petal crest, cobalt coveralls, yellow X-harness, scanner pistol);
 //    Lanky jade unpacker (glowing mint antennae, teal vest, elbow gloves lifting toy locomotive);
 //    Lime spotter (saffron vest, twin glowing marshaling wands).
 // ======================================================================================================
 function handler(x,z,inspect,spotter=false){
   const skin=inspect?'#f05177':spotter?'#7ccc51':'#25bfae',shine=inspect?'#ffb989':mint,coat=inspect?cobalt:spotter?orange:'#0a8396'
   const h=inspect?1.69:spotter?1.76:1.85
   shade(x,z,.54,.46,.145)
   // Chunky boots with yellow trim & knee guards on coveralls.
   for(const s of both){
     const u=x+s*.128
     block(u,.216,z-.049,.2,.215,.325,ink,navy,.038)
     block(u,.12,z-.049,.212,.042,.335,'#35305a',steel)
     bar([u,.285,z],[u+s*.012,.784,z],.095,inspect?'#2554b5':'#3b467a')
     drum(u,.355,z,.118,.062,gold,1,6)
     if(inspect)block(u,.58,z-.082,.12,.14,.065,navy,steel,.02)
   }
   // Torso & hi-vis reflective belt + crisp X-pattern harness straps (front & back).
   const lo=ring(x,.687,z,inspect?.305:.275,.215,1,8),hi=ring(x-.045,1.335,z-.066,inspect?.248:.22,inspect?.184:.165,1,8)
   join(lo,hi,navy,coat);cap(hi,coat)
   drum(x,.875,z-.01,.305,.072,sun,1,8,.238)
   if(inspect){
     for(const s of both)block(x+s*.23,.85,z+.06,.11,.13,.09,navy,gold,.02) // yellow-trimmed tool pouches
   }
   for(const s of both){
     bar([x+s*.165,.9,z+.164],[x-.058-s*.165,1.335,z+.082],.03,gold,.042)
     bar([x+s*.15,.9,z-.16],[x-.05-s*.15,1.32,z-.17],.028,sun,.038)
     const goal=spotter?[x+.54*s,1.58+s*.125,z-.14]:inspect?(s<0?[-49.31,1.35,64.93]:[-49.18,1.35,64.86]):[-53.72+s*.19,1.67,64.48]
     const joint=spotter?[x+s*.35,1.12,z-.18]:inspect?[x-.08+s*.24,1.08,z-.28]:[x+s*.27,1.25,z-.52]
     bar([x-.046+s*.19,1.275,z-.046],joint,.104,coat)
     if(inspect)drum(...mix([x-.046+s*.19,1.275,z-.046],joint,.62),.116,.07,sun,1,6) // short sleeve cuff trim
     bar(joint,goal,.078,inspect?skin:navy) // coral bare forearms vs jade dark elbow gloves
     orb(...goal,.095,.085,.092,inspect?skin:navy,inspect?shine:steel)
     if(spotter){
       const tip=plus(goal,[s*.095,.36,0])
       bar(goal,tip,.032,gold)
       orb(...tip,.05,.065,.05,sun,cream,6)
       glowDisc(tip[0]+.04,tip[1],tip[2],.24,.24,0,sun,.45)
     }
   }
   // Hip radio with glowing green LED & whip antenna.
   block(x+.186,.815,z+.172,.112,.242,.098,ink,plum,.02)
   orb(x+.196,.905,z+.224,.02,.02,.02,lime,cream,5)
   block(x+.198,.97,z+.165,.017,.135,.022,ink)
   drum(x-.05,1.395,z-.104,.132,.255,skin)
   const cx=x-.148,cz=z-.166
   orb(cx,h,cz,inspect?.306:.278,inspect?.268:.292,inspect?.286:.268,skin,shine,9)
   if(inspect){
     // Lush 3-fin swept-back coral petal crest with sunlit peach tips.
     for(let j=-1;j<=1;j++){
       const p=[cx+.02,h+.155,cz+j*.102],q=[cx+.275,h+.44-.045*j*j,cz+j*.18]
       const m=mix(p,q,.48)
       for(const s of both){
         const r=plus(m,[s*.115,-s*.065,0]),v=plus(m,[0,0,.078*s])
         tri(p,r,v,rose,skin,shine);tri(q,r,v,shine,skin,shine)
         tri(p,r,plus(m,[0,0,-s*.078]),rose,skin,skin);tri(q,r,plus(m,[0,0,-s*.078]),shine,skin,skin)
       }
     }
   }else if(spotter){
     for(const s of both){
       bar([cx+.18*s,h+.08,cz],[cx+.32*s,h+.22,cz+.05],.038,skin)
       orb(cx+.32*s,h+.22,cz+.05,.055,.055,.055,lime,cream,6)
     }
   }else for(const s of both){
     const mid=[cx+.135*s,h+.33,cz-.02],t=[cx+.185*s,h+.485,cz-.062]
     bar([cx+.105*s,h+.18,cz],mid,.022,skin);bar(mid,t,.02,skin)
     orb(...t,.068,.076,.068,mint,'#ffffff',7)
     glowDisc(t[0]+.02,t[1],t[2],.16,.16,0,mint,.42)
   }
   // Three expressive glossy alien eyes with crisp white catchlights.
   for(const j of [-1,0,1]){
     const t=-2.64+j*.76,p=[cx+.264*cos(t),h+.04-.056*j*j,cz+.264*sin(t)]
     orb(...p,.102,.118,.09,paper,cream)
     orb(...plus(p,[-.066,-.01,-.014]),.052,.068,.069,ink)
     orb(...plus(p,[-.083,.02,.036]),.025,.024,.025,'#ffffff')
   }
 }
 handler(-48.9,65.5,true)
 handler(-53.5,65.5,false)
 handler(-57,72.4,false,true)

 // ======================================================================================================
 // 4. LEFT WORK-STATION LINE: GLOWING HEADER LIGHTBOXES, ORGANIZED PEGBOARDS & BENCHTOP STORIES
 // ======================================================================================================
 const stations=[
   [-48.5,'#355ad6','#6fd6ff','#ffe08a','inspect'],
   [-55.1,'#147a87','#5affdc','#ffd980','unpack'],
   [-61.7,'#b51458','#ff5aa8','#ff5ca8','reject']
 ]
 for(const [x,hue,glow,lamp,role] of stations){
   // Recessed drawer bays with chunky amber handles & dark toe-kick plinth.
   block(x,.13,64.12,4.34,.08,.12,ink,navy)
   for(let i=-2;i<=2;i++)for(const y of [.362,.726]){
     block(x+i*.837,y,64.181,.796,.324,.078,navy,hue,.028)
     block(x+i*.837,y+.068,64.25,.35,.07,.07,orange,gold,.014)
   }
   // Glowing beveled header lightbox frame, LED edge bars & angled hazard end-tab on far/right end (x-2.18).
   block(x,3.68,64.08,4.52,.72,.14,ink,navy,.03)
   block(x,4.03,64.15,4.48,.055,.16,glow,cream)
   block(x,3.33,64.15,4.48,.055,.16,glow,cream)
   for(const s of both)block(x+2.21*s,3.68,64.15,.08,.68,.16,orange,gold)
   if(role!=='reject'){
     const hx=x-2.18
     block(hx,3.68,64.185,.34,.64,.05,ink,navy)
     for(let k=-2;k<=2;k++)bar([hx-.11,3.46+k*.11,64.215],[hx+.11,3.62+k*.11,64.215],.034,role==='inspect'?gold:rose,.016)
   }
   // Sculpted hooded under-header warm task-light canopy & soft warm light pool on the bench.
   block(x,3.16,63.84,4.46,.16,.58,ink,hue,.04)
   block(x,3.05,63.86,4.12,.06,.42,lamp,cream)
   glowDisc(x,3.0,63.88,1.9,.55,1,lamp,.26)
   // Organized perforated pegboard with station-specific faceted tools, clipboards, tape rolls & shelves.
   block(x,1.982,62.65,4.34,1.87,.105,navy,'#5f5288',.02)
   for(const py of [1.48,1.96,2.44])block(x,py,62.71,4.1,.025,.02,ink) // pegboard rail tracks
   block(x,2.962,62.679,4.48,.145,.351,ink,hue)
   block(x,2.88,62.724,4.06,.052,.277,lamp,cream)
   if(role==='inspect'){
     // Assorted wrenches & calipers (left half), yellow tape roll, hanging manifest clipboard & spare scanner holster.
     for(let j=0;j<4;j++){
       const u=x-1.65+j*.46,k=[sky,gold,rose,steel][j],len=.42+(j%2)*.14
       block(u,2.18,62.75,.075,len,.065,ink,k)
       for(const s of both)bar([u,2.18+len*.46,62.76],[u+s*.088,2.18+len*.68,62.76],.03,k)
       drum(u,2.18-len*.52,62.76,.075,.055,k,2,6)
     }
     drum(x+.25,2.24,62.77,.17,.08,gold,2,10);drum(x+.25,2.24,62.82,.085,.04,ink,2,8) // inspection tape roll
     block(x+.88,2.15,62.75,.38,.52,.04,cobalt,sky,.02) // hanging manifest clipboard
     block(x+.88,2.13,62.78,.31,.42,.02,paper,cream)
     block(x+.88,2.39,62.79,.16,.065,.04,gold,sun)
     for(let l=0;l<4;l++)block(x+.88,2.26-l*.07,62.8,.22,.018,.012,navy)
     block(x+1.52,2.16,62.76,.22,.34,.14,ocean,aqua,.03) // spare scanner holster
     block(x+1.52,2.32,62.78,.14,.12,.16,navy,sky)
     block(x+1.15,1.52,62.82,1.15,.055,.22,navy,steel) // wall parts tray
     for(let p=0;p<3;p++)drum(x+.82+p*.32,1.62,62.82,.085,.14,[gold,rose,aqua][p],1,6)
   }else if(role==='unpack'){
     for(let j=0;j<4;j++){
       const u=x-1.6+j*.45,k=[aqua,gold,orange,steel][j],len=.38+((j+1)%2)*.14
       block(u,2.2,62.75,.072,len,.062,ink,k)
       for(const s of both)bar([u,2.2+len*.44,62.76],[u+s*.08,2.2+len*.64,62.76],.028,k)
     }
     for(const [dx,c] of [[.26,gold],[.66,'#9e42e8']]){
       drum(x+dx,2.24,62.77,.15,.075,c,2,10);drum(x+dx,2.24,62.815,.075,.04,ink,2,8)
     }
     block(x+1.22,2.16,62.75,.36,.48,.04,ocean,mint,.02) // unpacking checklist clipboard
     block(x+1.22,2.14,62.78,.28,.38,.02,paper,cream)
     block(x+1.22,2.37,62.79,.14,.06,.04,gold,sun)
     block(x+.7,1.52,62.82,1.3,.055,.24,navy,aqua) // small wall shelf with spare toy parts
     orb(x+.36,1.65,62.82,.09,.09,.09,rose,cream,6)
     block(x+.74,1.64,62.82,.22,.16,.14,gold,sun,.02)
     drum(x+1.12,1.64,62.82,.095,.07,cobalt,2,8)
   }else{
     for(let j=-2;j<=2;j++){
       const u=x+j*.62,k=j%2?rose:gold
       block(u,2.18,62.75,.12,.38,.05,ink,k,.015)
       drum(u,2.42,62.76,.05,.04,steel,2,6)
     }
     block(x+1.2,1.8,62.76,.36,.46,.04,plum,rose,.02)
     block(x+1.2,1.78,62.79,.28,.36,.02,paper)
   }
   for(const s of both){
     bar([x+s*2.063,2.82,62.66],[x+s*2.063,3.236,64.05],.044,gold)
   }
   shade(x,63.65,2.36,1.25,1.063,lamp,.48)
 }
 // 4 • INSPECT benchtop: taped parcel, twin-strut brass pantograph magnifier with warm ring-light,
 // cyan barcode fan, battered thermos with crane sticker, digital scale & mini toy starfighter tray.
 const parcel=-49.774
 block(parcel,1.278,64.007,.7,.45,.53,'#c97444','#ffc974',.036)
 block(parcel,1.506,64.007,.71,.014,.095,'#8744d6','#b97aff') // purple seam tape across carton top
 ticket(parcel+.356,1.298,64.08,.28,.198)
 for(const dz of [-.045,.045]){
   pipe([[-50.446,1.05,63.878+dz],[-50.446,2.12,63.878+dz],[-50.12,2.42,63.91+dz],[-49.82,2.02,63.97+dz]],.026,gold)
 }
 drum(-50.446,1.09,63.878,.15,.08,navy,1,8)
 for(const [x,y] of [[-50.446,2.12],[-50.12,2.42]])drum(x,y,63.92,.1,.2,navy,2,8),drum(x,y,64.03,.055,.04,gold,2,6)
 const lens=ring(-49.775,1.946,64.005,.365,.29,1,14).map(([x,y,z])=>[x,y+.53*(x+49.775),z])
 pipe([...lens,lens[0]],.045,steel)
 pipe([...lens.map(p=>plus(p,[0,-.038,0])),plus(lens[0],[0,-.038,0])],.022,sun) // glowing ring-light underside
 overlay(lens,'#40f2ff',.3)
 // Chunky teal-and-navy barcode pistol scanner + layered cyan laser scan fan hitting the barcode!
 bar([-49.308,1.325,64.943],[-49.308,1.438,64.848],.046,ink)
 bar([-49.308,1.438,64.956],[-49.332,1.404,64.685],.065,ocean)
 block(-49.334,1.401,64.676,.098,.05,.03,mint)
 glowDisc(-49.334,1.401,64.655,.09,.07,2,'#66ffff',.65)
 overlay([[-49.33,1.407,64.67],[parcel+.364,1.21,64.02],[parcel+.364,1.385,64.17]],'#4cffff',[.88,.22,.46])
 overlay([[-49.33,1.407,64.67],[parcel+.366,1.28,64.04],[parcel+.366,1.32,64.15]],'#c8ffff',[.92,.55,.65])
 // Battered teal flask with tiny smiling crane emblem sticker.
 drum(-50.151,1.298,64.222,.098,.5,ocean)
 drum(-50.151,1.568,64.222,.075,.076,ink)
 drum(-50.151,1.34,64.315,.055,.018,gold,2,8);drum(-50.151,1.34,64.326,.04,.012,navy,2,8)
 // Compact digital bench scale & tiny faceted teal/gold toy starfighter being inspected on the right side of the bench.
 block(-47.55,1.11,63.76,.56,.11,.48,navy,steel,.03)
 block(-47.55,1.175,63.76,.46,.024,.38,steel,paper)
 block(-47.55,1.12,64.01,.28,.065,.025,ink);block(-47.55,1.12,64.026,.22,.04,.012,mint)
 block(-48.5,1.50,63.4,.36,.12,.22,ocean,aqua,.03)
 for(const s of both)bar([-48.5,1.51,63.4+s*.1],[-48.62,1.48,63.4+s*.28],.032,gold)
 orb(-48.36,1.56,63.4,.08,.065,.07,sun,cream,6)

 // 3 • UNPACK benchtop: label printer on steel pedestal with cyan LCD & cascading barcode ticket roll,
 // open carton filler, and jewel-colored toy locomotive with cowcatcher, headlamp & brass bands!
 block(-55.66,.58,64.22,.56,.94,.48,navy,'#4b4e84',.03) // steel pedestal stand beside bench drawers
 block(-55.66,1.28,63.974,.64,.455,.62,navy,steel,.072)
 block(-55.66,1.41,64.292,.28,.12,.03,ink);block(-55.66,1.41,64.31,.23,.085,.014,sky)
 orb(-55.44,1.41,64.305,.026,.026,.02,lime,cream,5)
 block(-55.66,1.325,64.29,.465,.055,.04,ink)
 const roll=[[-55.66,1.34,64.298],[-55.66,1.31,64.51],[-55.66,1.12,64.535],[-55.66,.96,64.47]]
 for(let i=1;i<roll.length;i++){
   const a=roll[i-1],b=roll[i]
   quad(plus(a,[.13,0,0]),plus(a,[-.13,0,0]),plus(b,[-.13,0,0]),plus(b,[.13,0,0]),paper,tone(paper,.86),paper,paper)
 }
 for(const y of [1.26,1.21,1.16,1.08])block(-55.66,y,64.544,.2,.015,.015,ink)
 // Jewel-colored toy train engine lifted clear of the open carton.
 block(-53.751,1.706,64.351,.77,.128,.296,plum,rose,.02)
 drum(-53.845,1.86,64.353,.154,.505,aqua,0)
 for(const bx of [-53.98,-53.72])drum(bx,1.86,64.353,.162,.042,gold,0,10) // brass boiler bands
 drum(-53.78,2.04,64.353,.072,.09,gold,1,8) // brass steam dome
 drum(-54.105,1.87,64.353,.088,.045,gold,0,8);orb(-54.135,1.87,64.353,.022,.06,.06,cream,'#ffffff',6) // headlamp
 // Faceted golden cowcatcher at the locomotive nose.
 tri([-54.24,1.64,64.353],[-54.12,1.64,64.21],[-54.12,1.77,64.353],orange,gold,sun)
 tri([-54.24,1.64,64.353],[-54.12,1.77,64.353],[-54.12,1.64,64.495],orange,sun,gold)
 block(-53.52,1.926,64.352,.242,.4,.332,plum,rose,.034)
 block(-53.52,2.148,64.352,.286,.06,.386,gold,sun,.02)
 block(-53.53,1.995,64.528,.145,.13,.022,navy);block(-53.53,1.995,64.542,.11,.095,.012,mint)
 drum(-53.955,2.065,64.35,.058,.185,navy);drum(-53.955,2.145,64.35,.104,.065,gold)
 for(const s of both){
   for(const u of [-.25,0,.25]){
     drum(-53.751+u,1.633,64.351+s*.169,.096,.07,navy,2,8)
     drum(-53.751+u,1.633,64.351+s*.21,.054,.024,sun,2,8)
   }
   bar([-54.0,1.633,64.351+s*.22],[-53.5,1.633,64.351+s*.22],.016,gold) // wheel connecting rod
 }

 // Quarantine cage: east-facing sign, glowing rooftop warning beacon, cracked leaking crate & alien ooze glow.
 block(-59.62,2.929,67.51,.102,.637,3.61,plum,rose)
 sign('Quarantine',-59.559,2.94,67.51,3.48,.578,'#b71057',Math.PI/2,cream)
 for(const z of [66.05,68.99])drum(-59.6,3.309,z,.132,.2,rose),glowDisc(-59.55,3.35,z,.24,.24,0,rose,.45)
 glowDisc(-62.0,3.22,67.5,.88,.88,0,'#ff4a7e',.42)
 for(let i=0;i<4;i++)orb(-60.212,.288+i*.249,67.968,.098,.215,.115,'#a6eb28',sun)
 block(-60.27,1.272,67.951,.768,.485,.868,'#c16032',gold,.062)
 bar([-60.62,1.53,67.95],[-59.9,1.64,67.95],.038,'#d68348',.42) // cracked ajar crate lid
 for(const z of [67.633,68.257])block(-60.27,1.274,z,.785,.515,.078,plum,rose)
 tri([-59.87,1.39,67.95],[-59.87,1.18,67.82],[-59.87,1.18,68.08],gold,orange,orange) // hazard warning triangle
 drum(-60.26,.147,67.88,.58,.035,'#a8e743',1,9,.74)
 shade(-60.26,67.88,.85,.95,.152,'#a8f542',.38)
 shade(-60.03,66.3,2.52,3.21,.159,rose,.35)

 // ======================================================================================================
 // 5. WEST WALL DOORS 3 & 4: JAMB BUFFERS, ROLL-UP SHUTTERS, PIER CONTROL KIOSK & FLOOR SUNBEAMS
 // ======================================================================================================
 // Wall-mounted dock control kiosk on the solid pier between Door 3 (<=75.8) and Door 4 (>=78.2).
 block(-64.78,1.02,77.0,.14,1.82,.16,navy,steel)
 block(-64.72,1.76,77.0,.24,.66,.58,ink,navy,.04)
 block(-64.59,1.83,77.0,.03,.34,.42,ocean,'#6bf7ff')
 glowDisc(-64.56,1.83,77.0,.3,.25,0,'#6bf7ff',.32)
 orb(-64.58,1.58,76.88,.035,.045,.045,rose,cream,6)
 orb(-64.58,1.58,77.12,.035,.045,.045,lime,cream,6)
 for(const z of [73.5,80.5]){
   for(const s of both){
     const u=z+s*2.675
     block(-64.888,2.451,u,.212,4.88,.333,ink,navy)
     for(let i=0;i<8;i++)bar([-64.762,.25+.573*i,u-.116],[-64.762,.533+.573*i,u+.116],.097,gold,.029)
     drum(-64.756,5.42,z+s*1.52,.218,.16,navy,0)
     const lc=s>0?'#ff366b':'#4effa1'
     drum(-64.662,5.42,z+s*1.52,.138,.076,lc,0)
     glowDisc(-64.61,5.42,z+s*1.52,.36,.36,0,lc,.42)
   }
   for(let i=0;i<5;i++)block(-65.51,3.383+i*.28,z,.061,.256,4.768,'#514070','#949bd2')
   block(-65.498,3.293,z,.102,.071,4.8,navy,orange)
   for(let i=-4;i<=4;i++)block(-63.564,.133,z+.496*i,1.417,.008,.032,navy)
 }

 // Daylight through the open doors: a cool turquoise throat tint, floor spill and the Tanglefin tendril setting a pallet down outside Door 3.
 for(const z of [73.5,80.5]){
   overlay([[-64.84,.3,z-2.3],[-64.84,.3,z+2.3],[-64.84,4.6,z+2.3],[-64.84,4.6,z-2.3]],'#8aeaff',[.04,.04,.32,.32])
   overlay([[-64.84,3.4,z-2.3],[-64.84,3.4,z+2.3],[-64.84,4.6,z+2.3],[-64.84,4.6,z-2.3]],'#ffb0c8',[.0,.0,.16,.16])
   overlay([[-64.8,.172,z-2.2],[-64.8,.172,z+2.2],[-60.6,.172,z+3.3],[-60.6,.172,z-3.3]],'#c8f8ff',[.34,.34,0,0])
   for(const s of both)overlay([[-64.8,.178,z+s*2.2],[-64.8,.178,z+s*1.6],[-61.6,.178,z+s*2.4],[-61.6,.178,z+s*3.2]],ink,[.3,.3,0,0])
 }
 {
   const tp=[]
   for(let i=0;i<=12;i++){const t=i/12;tp.push([-66.4-.5*sin(t*4.2)*(1-t*.4),.3+1.9*t-.25*sin(t*6),72.7+.55*cos(t*4.2)*(1-t*.6)])}
   for(let i=1;i<tp.length;i++)bar(tp[i-1],tp[i],.17*(1-i/15),i%2?rose:'#ff9ec2')
   orb(...tp[12],.1,.1,.1,sun,cream,6)
 }
 // Window light falls diagonally across the cage. Open triangular truss shadow between chords.
 const sunP=(x,u)=>[x,.148,68.84+(x+56)*.295+u]
 for(const [a,b,l,r] of [[-2,-1,0,.35],[-1,1.48,.35,.29],[1.48,2,.29,0]]){
   overlay([sunP(-56,a),sunP(-56,b),sunP(-47,b),sunP(-47,a)],'#ffdd62',[l,r,r,l])
 }
 for(const u of [-.61,.57])overlay([sunP(-56,u-.077),sunP(-47,u-.077),sunP(-47,u+.077),sunP(-56,u+.077)],ink,.44)
 for(let i=0;i<9;i++){
   const x=-56+i,u=i%2?.555:-.555
   overlay([sunP(x-.103,u),sunP(x+.103,u),sunP(x+1.1,-u),sunP(x+.9,-u)],ink,.43)
 }
 shade(X,Q,1.74,1.88,.166)
 shade(-57,72.44,1.03,.48,.148)
 flush()
}

// ======================================================================================================
// WASTE BAY. SWV holds the compactor (a plan fixture); Berth 2 in front of it carries the stream bins,
// the cardboard baler, bales on pallets, dirty-tray racks and the roll-off skip, all under the apron canopy.
// ======================================================================================================
function waste(e){
 const {put,box,pad,beam,sign,K,TOP,slab,frame,flat,arrow,hazard,bollard,tote,pallet,crew,rollCage,flatLabel,to}=e
 to('Site')
 const zb=66.5
 // slot drain along the berth and a wash-down pad at the compactor mouth
 slab([-83.8,63.65,13.2,.22],TOP.B2,K.ink);slab([-83.8,63.75,13.2,.04],TOP.B3,'#3a7f8c',.02)
 slab([-76,64.2,5.4,4.6],TOP.B1,'#43301f');
 // Roll-off skip, west end: ribbed, hazard top edge, lit amber hooks and a bale load showing.
 {const f=frame(-81.0,zb,0)
  f.B(0,.95,0,4.6,1.5,2.3,K.brown);for(let i=-2;i<=2;i++)f.B(i*.9,.95,0,.1,1.55,2.4,K.brownD)
  f.B(0,.18,0,4.8,.2,2.4,K.ink);f.B(0,1.72,1.18,4.6,.08,.06,K.amber);f.B(0,1.72,-1.18,4.6,.08,.06,K.amber)
  for(let i=0;i<3;i++)f.B(-1.2+i*1.2,1.72,0,.9,.4,.9,i%2?'#c18a54':'#d9a468')
  f.K('seed',2.35,.9,0,.2,.2,.2,K.amber,true);f.B(-2.35,1.45,0,.1,.2,.4,K.steelD)
  for(const x of [-1.8,1.8])f.K('post',x,.1,1.3,.13,.15,.13,K.ink,false,0,Math.PI/2)}
 hazard(-84,64.1,.6,4.8,TOP.B3,K.amber,K.ink,1)
 // Baler: body, hopper, ram, control box with a lit panel, strapped bales out of the end.
 {const f=frame(-76.1,66.4,0)
  f.B(0,1.0,0,3.6,1.9,1.9,K.brown);f.B(0,2.05,0,3.7,.15,2.0,K.brownD)
  f.K('tri',-.8,1.95,0,1.7,1.1,1.8,K.amberD,false,0,0)
  f.B(1.95,.8,0,.5,1.1,1.4,K.steelD);f.K('post',2.4,.8,0,.2,1.0,.2,K.steel,false,0,Math.PI/2)
  f.B(-.9,.9,-1.0,.6,.9,.12,K.ink2);f.B(-.9,1.12,-1.07,.4,.28,.02,K.green,true)
  for(let i=0;i<3;i++)f.B(-1.4+i*.3,.4,-.96,.1,.5,.04,K.cream)
  put('seed',-1.9,2.3,0,.12,.1,.12,K.amber,0,0,0,true)}
 sign('Baler',-76.1,2.9,67.45,1.4,.34,K.brownD,Math.PI,K.cream)
 // Three strapped cardboard bales stacked flush on one wooden pallet grounded on TOP.B1 (0.08..2.46 m), clear of model.mjs pallet at (-72.6, 67.5).
 {const bx=-72.8,bz=65.1,y0=TOP.B1
  box(bx,y0+.075,bz,1.24,.05,1.14,K.wood);for(const dz of [-.42,0,.42])box(bx,y0+.025,bz+dz,1.24,.05,.1,'#6b5240')
  for(let i=0;i<3;i++){const by=y0+.1+i*.76;box(bx,by+.38,bz,1.2,.76,1.1,'#caa06a');box(bx,by+.54,bz,1.22,.05,1.12,K.ink);box(bx,by+.22,bz,1.22,.05,1.12,K.ink)}}
 // Stream bins by colour, wheeled, with lids: cardboard, plastics, organics, general, trays.
 ;[[K.brown,0],[K.sky,1],[K.lime,2],[K.slateD,3],[K.frost,4]].forEach(([c,i])=>{
   const x=-83.3+i*1.0,z=65.35
   box(x,.5,z,.8,.95,.7,c);box(x,1.02,z,.88,.1,.76,K.ink2);box(x,.9,z+.36,.5,.14,.02,K.cream)
   put('post',x,.08,z+.2,.06,.06,.06,K.ink,0,0,Math.PI/2)
 })
 sign('Sort  ·  five streams',-81.0,2.45,64.4,3.8,.4,K.brownD,Math.PI,K.cream);beam([-82.7,0,64.4],[-82.7,2.45,64.4],.04,K.ink);beam([-79.3,0,64.4],[-79.3,2.45,64.4],.04,K.ink)
 // Dirty trays go home on racks, not in the skip.
 for(let i=0;i<3;i++)rollCage(-73.8+i*1.0,68.1,0,{cls:[K.frostD,K.frost,K.frostD][i],n:3})
 // Compactor power pack and stack, so the machine reads from the apron: a squared box with a grated vent and warning light.
 box(-67.3,3.4,64.8,1.4,.9,1.0,K.slateD);box(-67.3,3.9,64.8,1.5,.08,1.1,K.amber);put('post',-67.3,4.55,64.8,.14,1.2,.14,K.steelD);put('seed',-67.3,5.2,64.8,.17,.12,.17,K.amber,0,0,0,true)
 for(let i=0;i<5;i++)box(-67.3,3.1+.12*i,64.27,1.0,.04,.04,K.ink)
 // Go Away Green: a planted screen where the building meets the berth, so the waste bay is dressed rather than hidden behind a blank wall.
 hazard(-70.9,62.6,.9,9.2,TOP.B3,K.amber,K.ink,1)
 bollard(-71.4,63.3);bollard(-71.4,71.2)
 crew(-79.0,64.9,0,K.brown,{skin:2,tool:2});crew(-74.9,69.5,-Math.PI/2,K.brown,{skin:1})
}

// ======================================================================================================
// DRIVE UP & GO. The yard (x -94..-70, z 0..32) and the team's room (x -65.5..-49.5, z 0..26).
// Follow an order: stage by temperature, pack, verify the bay number, hand off, bring the cart back under cover.
// ======================================================================================================
function dug(e){
 const {put,box,pad,beam,tube,sign,K,CLS,TOP,slab,frame,flat,arrow,chevron,hazard,bollard,rail,lamp,tote,pallet,crew,cart,tugger,rollCage,flatLabel,to,rnd}=e
 to('Site')
 const bayCol=[K.teal,K.amber,K.coral,K.sky]
 // One chilled order follows the runner to bay 3. Its bay number carries through
 // on a dark ticket, independent of both the stall colour and the tote colour.
 const bay=3, ticket='Bay '+bay, bayZ=4*bay-2
 // ---- Yard ground. A darker drive lane, bays in four paired colours, hold stalls in amber.
 slab([-94,0,24,32],TOP.A,'#575c82',.04)
 slab([-88.4,0,8.6,32],TOP.Z1,'#3d4164')
 slab([-88.4,0,.12,32],TOP.Z2,K.cream);slab([-79.9,0,.12,32],TOP.Z2,K.cream)
 for(let z=1;z<31;z+=3)slab([-84.15,z,.18,1.6],TOP.Z2,K.cream)
 for(let z=29;z>3;z-=4.5)chevron(z>20||z<20?-86.3:-86.3,TOP.Z2+.012,z,-Math.PI/2,K.amber,1.1)
 for(let z=27;z>3;z-=4.5)chevron(-82.2,TOP.Z2+.012,z,-Math.PI/2,K.amber,1.1)
 // entry from the Pickup road (z 23-30) and exit to the Return road (z 1-8)
 slab([-94,23.4,6,6.2],TOP.Z1,'#3d4164');slab([-94,1.4,6,6.2],TOP.Z1,'#3d4164')
 for(let x=-93;x<-88;x+=2.2){chevron(x,TOP.Z2+.012,26.5,0,K.cream,1);chevron(x+.8,TOP.Z2+.012,4.5,Math.PI,K.teal,1)}
 flatLabel('Enter',-91.2,TOP.Z2,24.4,2.6,.6,K.ink,K.cream);flatLabel('Exit',-91.2,TOP.Z2,2.4,2.6,.6,K.ink,K.teal)
 // Bays: numbers, stall lines, hand-off posts, wheel stops. Bay pads are plan fixtures (top .055).
 for(let i=0;i<8;i++){
   const z0=i*4,zm=z0+2,c=bayCol[Math.floor(i/2)]
   slab([-79,z0,6,.2],TOP.B2,K.cream)
   flatLabel(String(i+1),-77.1,TOP.B2,zm,2.2,2.2,'#2b2a47',c)
   slab([-75.4,z0+.25,1.7,3.5],TOP.B1,c)
   box(-73.4,.14,zm,.3,.28,2.2,K.ink);box(-73.4,.29,zm,.3,.04,2.2,K.amber)
   // hand-off post: lit number, ready lamp
   box(-72.5,.75,zm,.28,1.5,.5,c);box(-72.34,1.1,zm,.04,.5,.4,K.ink);put('seed',-72.31,1.1,zm,.04,.14,.14,i%3?K.green:K.amber,0,0,0,true)
   for(const side of [-1,1])sign(String(i+1),-72.5+side*.147,.64,zm,.42,.46,K.ink,side*Math.PI/2,K.cream)
   put('seed',-72.5,1.62,zm,.17,.13,.17,K.cream,0,0,0,true)
 }
 slab([-79,32-.2,6,.2],TOP.B2,K.cream)
 // Canopies: four paired lean-to roofs in stepped heights (the works land is square and stepped).
 for(let k=0;k<4;k++){
   const z0=k*8+.1,y=3.7-(k%2)*.35,c=bayCol[k]
   box(-75.9,y,z0+3.9,10.6,.24,7.8,K.ink2)
   put('saw',-75.9,y+.12,z0+3.9,10.6,.7,7.8,'#6b7096')
   box(-81.28,y,z0+3.9,.1,.5,7.8,c);box(-81.3,y,z0+3.9,.06,.3,7.5,c,0,0,0,true)
   for(const j of [0,1]){
     const zm=z0+1.9+j*4, sy=y-.54
     for(const dz of [-.92,.92])beam([-81.3,sy+.3,zm+dz],[-81.3,y-.24,zm+dz],.022,K.steelD)
     box(-81.3,sy,zm,.08,.6,2.24,K.ink2)
     box(-81.3,sy+.31,zm,.1,.04,2.28,c,0,0,0,true);box(-81.3,sy-.31,zm,.1,.04,2.28,c,0,0,0,true)
     sign(`Bay ${k*2+j+1}`,-81.355,sy,zm,2.1,.5,'#1a1533',-Math.PI/2,c)
     sign(`Bay ${k*2+j+1}`,-81.245,sy,zm,2.1,.5,'#1a1533',Math.PI/2,c)
   }
   for(const z of [z0-.1,z0+7.9])for(const x of [-71.3,-80.6])beam([x,0,z],[x,y-.12,z],.09,K.steelD)
   for(let x=-79.4;x<-71.5;x+=2.6)box(x,y-.14,z0+3.9,.5,.05,7.0,'#ffe9bb',0,0,0,true)
 }
 // Hold stalls (late arrivals): amber, outlined, with a waiting sign; the cars are plan fixtures.
 for(let z=9;z<21;z+=3){slab([-93.9,z+.12,5.9,2.76],TOP.Z2,K.amber);outline(e,-93.9,z+.12,5.9,2.76,TOP.Z3,K.cream,.08)}
 flatLabel('Hold',-91,TOP.Z3,15,2.0,.7,K.ink,K.amber,Math.PI/2)
 for(let z=9;z<=21;z+=3)bollard(-87.8,z,K.amber,.7)
 beam([-88.1,0,14],[-88.1,3.2,14],.05,K.ink);sign('Late arrivals · wait here',-88.1,3.35,14,3.0,.52,K.amberD,-Math.PI/2,K.ink)
 // Swaps and returns booth: out of the dispatch lane, with its own shelf window and sign.
 {box(-91.2,1.25,32.3,3.2,2.5,2.4,K.tealD);box(-91.2,2.6,32.3,3.5,.16,2.7,K.ink2)
  box(-91.2,1.55,31.08,2.0,.8,.04,'#ffd9a0',0,0,0,true);box(-91.2,1.1,30.9,2.2,.1,.5,K.cream)
  for(let i=0;i<3;i++)tote(-92+i*.8,1.15,30.85,[K.coral,K.teal,K.sky][i],0,.5,.34)
  sign('Swaps · returns',-91.2,3.1,30.96,3.0,.5,K.tealX,Math.PI,K.cream)}
 // Entry gantry over the drive lane
 for(const x of [-88.3,-80]){box(x,2.3,29.2,.34,4.6,.34,K.tealD);slab([x-.4,28.8,.8,.8],TOP.Z3,K.amber)}
 box(-84.15,4.5,29.2,8.6,.5,.4,K.tealD);box(-84.15,4.27,29.2,8.3,.06,.3,K.cream,0,0,0,true)
 sign('Drive up  ·  take the lane to your bay',-84.15,4.75,29.0,6.6,.7,K.tealX,0,K.cream)
 sign('Order ready  ▶  your bay number',-84.15,4.75,29.4,6.6,.7,K.tealX,Math.PI,K.cream)
 // Cart return under cover at the north end, plus a corral rail.
 slab([-73.2,28.2,2.6,3.5],TOP.Z1,'#4d4a7a')
 rail(-73.2,28.1,-70.6,28.1,{c:K.teal,h:.9,step:1.3});rail(-73.2,31.8,-70.6,31.8,{c:K.teal,h:.9,step:1.3})
 // Five empty carts in two ranks, leaving the east entry slot and bay 8 post clear.
 for(const [row,z] of [[0,29.06],[1,30.89]])for(let i=0;i<2+row;i++){
   cart(-72.67+i*.77,z,row?-Math.PI/2:Math.PI/2,{y:TOP.Z1-.02,cls:[CLS.amb,CLS.chill,CLS.froz][i],load:0})
 }
 sign('Cart return',-71.9,2.5,28.1,2.0,.4,K.tealX,Math.PI,K.cream)
 // A runner pushes a cart to bay 3; a pod-car waits in bay 5, a guest beside it.
 cart(-74.3,bayZ+.2,Math.PI/2,{cls:CLS.chill,load:1,y:TOP.B1-.02})
 for(const side of [-1,1])sign(ticket,-74.3+side*.28,1.45,bayZ+.2,.62,.18,K.ink,side*Math.PI/2,CLS.chill)
 crew(-74.4,bayZ-1,Math.PI/2,K.coral,{skin:2,tool:2})
 for(const [bz,c,s] of [[10,K.coral,1],[18,K.sky,2],[30,K.lime,3]]){
   const f=frame(-76.2,bz,0)
   f.K('seed',0,.8,0,1.15,.36,.62,c);f.K('seed',.1,1.05,0,.65,.32,.52,'#223856');f.K('seed',1.0,.65,-.35,.1,.1,.1,K.cream,true);f.K('seed',1.0,.65,.35,.1,.1,.1,K.cream,true)
   f.B(0,.46,0,1.9,.16,1.1,K.ink)
 }
 crew(-74.4,18.0,Math.PI,K.coral,{skin:3})
 // ---- Lights and edges: posts on the lane, bollards on the building, rails on the exit.
 for(const [x,z] of [[-87.5,4],[-87.5,14.5],[-87.5,25],[-81,0.4]])lamp(x,z,6.6,{dir:Math.PI,arms:1})
 lamp(-70.2,16,5.6,{dir:Math.PI,arms:1})
 for(let z=1;z<32;z+=4)bollard(-69.9,z,K.amber,.9)
 for(let i=0;i<6;i++)plant(-93.2+i*2.6,0,33.2,1.0+.3*rnd(i+3),i%2)
 // ---- The team's room (shell0): flow 1 stage, 2 pack, 3 verify, 4 hand off.
 to('shell0')
 const {I1,I2,I3}=TOP
 slab([-65.1,.6,15.4,24.8],TOP.B1,'#586f86')
 slab([-64.8,1.2,8.2,7.0],I1,'#1d6a73')                                        // pick cart park
 slab([-64.8,9.6,7.6,9.2],I1,'#2a4c7c')                                        // packing
 slab([-64.8,20.4,6.8,5.0],I1,'#4a3f78')                                       // team base
 for(const [z,c,d] of [[1,CLS.amb,7],[9,CLS.chill,7],[17,CLS.froz,7]]){slab([-57.7,z,2.3,d],I1,c);slab([-57.7,z,2.3,.1],I2,K.ink);flatLabel(c===CLS.amb?'Ambient':c===CLS.chill?'Chilled':'Frozen',-56.5,I2,z+d/2,5.2,.8,K.ink,c,Math.PI/2)}
 slab([-65,12.0,15,1.1],I1,'#33406b')
 for(let x=-57;x>-64.5;x-=2.4)chevron(x,I1+.012,12.55,Math.PI,K.cream,.9)
 // Pick carts on the plan's 12 cart slots, colour by temperature class; the last two are loaded.
 for(let r=0;r<2;r++)for(let i=0;i<6;i++){
   const x=-64.8+1.3*i+.6,z=(r?5:2)+.9,cl=[K.amber,K.ice,K.frost][(i+r)%3]
   cart(x,z,Math.PI/2,{cls:cl,load:(i*3+r)%4!==0})
 }
 sign('Pick carts',-61.7,2.7,.45,3.0,.48,K.tealX,0,K.cream)
 // Packing benches: three runs of bench, bagging rack above, lit task light, tote queue.
 for(const z of [10.2,15.0,17.2]){
   box(-61,.9,z,5.6,.07,1.1,K.steel);box(-61,.45,z,5.4,.86,.9,K.skyD)
   for(let i=0;i<4;i++){tote(-63.2+i*1.3,.94,z,[CLS.amb,CLS.chill,CLS.froz,K.teal][i],0,.6,.4);box(-63.2+i*1.3,1.55,z-.5,.5,.4,.04,K.cream)}
   beam([-63.7,1.76,z-.5],[-58.4,1.76,z-.5],.022,K.steelD)
   box(-61,2.35,z-.4,5.6,.12,.3,K.ink2);box(-61,2.27,z-.4,5.4,.04,.22,'#f4fbff',0,0,0,true)
   for(const x of [-63.7,-58.4])beam([x,.9,z-.5],[x,2.3,z-.5],.03,K.steelD)
 }
 sign(ticket,-61.9,1.09,10.405,.48,.135,K.ink,Math.PI,CLS.chill)
 sign('2 · Pack',-61,3.4,12.56,2.6,.55,K.skyD,0,K.cream);sign('3 · Verify bay',-61,3.4,12.64,2.6,.55,K.skyD,Math.PI,K.cream)
 // Suspend the two-sided sign clear of the cart route.
 box(-61,3.4,12.6,2.66,.59,.06,K.ink)
 for(const x of [-62.15,-59.85])beam([x,3.69,12.6],[x,5.2,12.6],.025,K.ink)
 // Verify: scan stand on the aisle with a lit bay-number screen.
 box(-59.0,1.0,12.55,.5,2.0,.5,K.ink2);box(-59.0,1.5,12.28,.4,.5,.04,'#cfeeff',0,0,0,true);box(-59.0,2.05,12.55,.6,.1,.6,K.amber)
 sign(ticket,-59,1.57,12.25,.37,.15,K.ink,0,CLS.chill)
 box(-59,1.37,12.245,.26,.025,.018,K.green,0,0,0,true)
 // Staging at the temperature blocks: cubby racks on their west faces, class-colour totes, strip curtains and icicles.
 for(const [z,cl,label,deep,t] of [[1,CLS.amb,'Ambient','#6b4a1a',null],[9,CLS.chill,'Chilled','#2d63b8','4°'],[17,CLS.froz,'Frozen','#4a3fb8','-18°']]){
   box(-55.45,1.0,z+3.5,.5,2.0,6.6,'#3a3e5e')
   for(let j=0;j<3;j++)for(let i=0;i<6;i++){
     box(-55.7,.4+j*.6,z+.55+i*1.1,.18,.4,.9,i%2?cl:deep)
   }
   for(let i=0;i<6;i++)put('seed',-55.76,2.05,z+.55+i*1.1,.05,.05,.12,K.cream,0,0,0,true)
   // Read the class and setpoint from the west aisle, above the cubbies.
   box(-55.45,2.4,z+3.5,.5,.45,2.6,K.ink)
   sign(t?label+'  '+t:label,-55.712,2.4,z+3.5,2.48,.4,K.ink,-Math.PI/2,cl)
   box(-55.45,2.1,z+3.5,.18,.2,2.4,cl)
   if(t){
     for(let i=0;i<14;i++)box(-55.1,1.0,z+.6+i*.45,.04,1.9,.38,i%2?'#cdeeff':'#a9dcff')
     box(-55.45,2.14,z+3.5,.5,.12,6.4,cl)
     for(let i=0;i<9;i++)put('spire',-55.35,2.28-(i%3)*.08,z+.7+i*.7,.07,.28+.1*(i%3),.07,'#dff6ff',Math.PI)
   }
 }
 sign('1 · Stage by temperature',-56.2,3.3,12.6,4.2,.5,K.ink2,-Math.PI/2,K.cream)
 // Team base: briefing board, desk run, radio charging rack, exception shelves (substitutions, cancellations, returns).
 box(-61.5,.45,23.6,5.4,.9,.95,K.frostD);box(-61.5,.93,23.6,5.5,.07,1.0,K.steel)
 for(let i=0;i<3;i++){box(-63.2+i*1.7,1.3,23.8,.7,.45,.05,'#d6efff',0,0,0,true);box(-63.2+i*1.7,1.05,23.7,.8,.04,.4,K.ink)}
 box(-61.4,3.0,25.5,6.2,1.2,.1,K.ink2);sign('Team base',-61.4,3.25,25.43,5.0,.8,K.frostD,Math.PI,K.cream)
 for(let i=0;i<10;i++){box(-64.3+i*.36,1.9,25.48,.22,.5,.08,K.steelD);put('seed',-64.3+i*.36,2.12,25.42,.04,.04,.03,i%4?K.green:K.amber,0,0,0,true)}
 sign('Radio charge',-62.6,2.45,25.4,1.6,.3,K.ink,Math.PI,K.green)
 slab([-58.6,22.8,7.2,2.6],I1,'#58406e')
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){box(-58+i*1.7,.35+j*.6,25.3,1.5,.5,.5,[K.coral,K.teal,K.amber,K.sky][(i+j)%4]);box(-58+i*1.7,.35+j*.6,25.04,.5,.14,.02,K.cream)}
 sign('Subs · cancels · returns',-56.6,2.4,25.45,3.6,.4,K.coral,Math.PI,K.ink)
 // Handoff gate to the yard: a lit arch, numbered, with floor hazard edges. Orders leave here and the cart returns under the canopy.
 for(const z of [9.7,13.8]){box(-65.1,1.8,z,.3,3.6,.3,K.tealD);slab([-65.4,z-.4,.8,.8],I3,K.amber)}
 box(-65.1,3.6,11.75,.4,.36,4.4,K.tealD);box(-65.0,3.38,11.75,.16,.06,4.1,K.cream,0,0,0,true)
 sign('4 · Hand off  ▶  your bay',-64.88,4.2,11.75,3.8,.55,K.tealX,Math.PI/2,K.cream)
 hazard(-65.2,9.9,.6,3.8,I2,K.amber,K.ink,1)
 // Crew
 crew(-60.9,11.6,0,K.sky,{skin:1,tool:2});crew(-62.5,16.0,Math.PI,K.sky,{skin:0});crew(-62.0,22.3,0,K.frost,{skin:2,tool:2});crew(-52.0,12.0,Math.PI,K.ice,{skin:4})
 crew(-60,5.8,-Math.PI/2,K.teal,{skin:3,tool:1});crew(-64.0,11.9,0,K.coral,{skin:1,tool:1})
 // Overhead service: chilled air duct, a cable tray, task lights already on the room fascia.
 tube([[-56,4.6,1],[-56,4.6,24]],.16,'#8fdcff');tube([[-56,4.2,4],[-56,4.6,4]],.04,K.steelD)
 for(let z=3;z<24;z+=5)beam([-56,4.6,z],[-56,5.1,z],.02,K.steelD)
 box(-60,4.7,13,9,.1,.6,K.ink2)
}

// ======================================================================================================
// NIGHT. Designed, not floodlit (guide section 12): cool work light on the working floors, warm pools on
// the paths between stations, a teal landing ring as the landmark, and colour accents on the cage and bays.
// ======================================================================================================
function nightLayer(e){
 const {to,box,pool,K,H}=e
 let g=to('nightSite')
 const [PX,,PZ]=H
 // Landmark: the pad ring glows teal; beacons throw amber halos.
 pool(g,PX,0,PZ,10.5,'60,230,215');pool(g,PX,0,PZ,6.4,'255,200,110')
 for(let i=0;i<8;i++){const t=Math.PI*2*i/8+Math.PI/8;pool(g,PX+7.15*Math.cos(t),.3,PZ+7.15*Math.sin(t),2.2,i%2?'255,184,69':'60,230,215')}
 // Base: cool white under the masts on the apron; path: warm along the pallet road and quay.
 for(const [x,z] of [[-84.3,63],[-84.3,70],[-84.3,78.5],[-97.5,60.4],[-98.8,70],[-91,79.2],[-108,79.3],[-104.5,60]])pool(g,x,0,z,6.5,'225,240,255')
 for(let x=-82;x<-68;x+=4.5)pool(g,x,.0,77,2.0,'255,190,110')
 for(let x=-108;x<-90;x+=4.4)pool(g,x,0,82,2.0,'255,190,110')
 // Accent: berth colours on the dock face, door lights, and crisp lit night bezels on berth & exterior door plates.
 for(const [z,rgb,col] of [[59.5,'255,61,133',K.mag],[66.5,'200,130,70',K.amber],[73.5,'47,196,178',K.teal],[80.5,'47,196,178',K.teal]]){
   pool(g,-72,0,z,3.6,rgb,1.5,1)
   for(const dz of [-1.83,1.83])box(-84.45,4.25,z+dz,.12,.84,.05,col,0,0,0,true)
   box(-84.515,4.69,z,.04,.04,3.72,K.cream,0,0,0,true)
 }
 for(const zm of [73.5,80.5]){
   for(const dz of [-1.36,1.36])box(-66.31,5.24,zm+dz,.1,.74,.05,K.cream,0,0,0,true)
   box(-66.35,5.635,zm,.04,.04,2.78,K.cream,0,0,0,true)
 }
 // Drive Up: warm pools under each canopy pair, lit bay-plate & post bezels, amber on the hold stalls.
 const dugCol=[K.teal,K.amber,K.coral,K.sky]
 for(let k=0;k<4;k++){
   const y=3.7-(k%2)*.35, sy=y-.54, c=dugCol[k]
   pool(g,-75.8,0,k*8+4,5.6,['47,196,178','255,184,69','255,117,131','90,169,255'][k],1.4,1.4)
   for(const j of [0,1]){
     const zm=k*8+2+j*4
     for(const dz of [-1.15,1.15])box(-81.3,sy,zm+dz,.12,.66,.05,c,0,0,0,true)
     box(-81.36,sy+.35,zm,.04,.035,2.34,K.cream,0,0,0,true)
   }
 }
 for(let i=0;i<8;i++){
   const zm=i*4+2
   pool(g,-72.5,1.2,zm,1.3,'255,230,170')
   for(const dy of [-.255,.255])box(-72.5,.64+dy,zm,.32,.035,.48,K.cream,0,0,0,true)
 }
 for(let z=10.5;z<21;z+=3)pool(g,-91,0,z,1.8,'255,184,69')
 pool(g,-84.2,0,25,5,'225,240,255');pool(g,-84.2,0,10,5,'225,240,255');pool(g,-91.2,0,30.5,2.5,'255,190,110')
 g=to('night0')
 // Dock interior: cool white at the pads and lane, lit night bezels on interior Door 3 & 4 plates, magenta on quarantine, lime on clean lanes.
 for(const zm of [73.5,80.5]){
   for(const dz of [-1.18,1.18])box(-64.92,5.42,zm+dz,.1,.68,.05,K.cream,0,0,0,true)
   box(-64.87,5.785,zm,.04,.04,2.42,K.cream,0,0,0,true)
 }
 for(const [x,z] of [[-62,74],[-62,81],[-54,65.8],[-47,65.8],[-55.9,74],[-49.9,74]])pool(g,x,0,z,4.6,'225,240,255')
 pool(g,-62,0,67.5,4.0,'255,61,133',1.2,1.1)
 for(const x of [-55.9,-52.9,-49.9,-46.9])pool(g,x,0,72,2.2,'166,224,91',1,2.6)
 for(const [x,z,r,c] of [[-61.7,5,5,'47,196,178'],[-61,13.5,5,'90,169,255'],[-61.5,23,4,'123,108,255'],[-56.5,4.5,2.6,'255,184,69'],[-56.5,12.5,2.6,'143,220,255'],[-56.5,20.5,2.6,'123,108,255']])pool(g,x,0,z,r,c)
}
