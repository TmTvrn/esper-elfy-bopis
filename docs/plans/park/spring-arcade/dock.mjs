// Back-of-house overhaul seat: dock. Called once from boh.mjs before ctx.finish().
// Air-freight DOCK interior, the Apron (Tanglefin landing pad), waste bay SWV and the Drive Up (DUG) yard and bays.
// Coordinates are x, height, north (plan metres). Guide: A shift worth working, Follow a carton, Follow an order;
// section 7 (60/30/10 and grayscale), 9 (props that tell stories), 11 (ground), 12 (night layers), 15 (screening).
import * as T from 'three'
import {V,ctx,cos,sin,tau,plant,C} from './model.mjs'
import {ANCHOR} from './boh.mjs'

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
   slab([x-1.1,66.9,2.2,12.8],I1,'#35603a');slab([x-1.1,66.9,.1,12.8],I2,K.lime);slab([x+1,66.9,.1,12.8],I2,K.lime)
   slab([x-1.1,66.9,2.2,.4],I2,c)
   for(let z=71.5;z<79;z+=3.2)arrow(x,I2+.01,z,Math.PI/2,K.lime,.55)
   box(x,3.85,66.85,2.15,.55,.14,K.ink2)
   put('seed',x+.9,3.85,66.77,.09,.09,.04,id==='C4'?K.green:K.amber,0,0,0,true)
   sign(`${id} · ${name}`,x-.14,3.85,66.77,1.78,.4,'#1f3a28',0,c)
 }
 // Clean-lane pallets grounded flush on I1 (0.105 m); C1 north slot carries a flush 2-tier stack (0.105..2.895 m).
 for(const [x,z,cl,h,s] of [[-55.9,73.6,K.amber,1.3,1],[-55.9,76.6,K.amber,1.26,2],[-52.9,73.6,K.ice,1.35,3],[-52.9,76.6,K.ice,1.3,6],[-49.9,73.6,K.frost,1.6,4],[-49.9,76.6,K.frost,1.26,7]])pallet(x,z,0,{y:I1,cls:cl,h,seed:s+5})
 pallet(-55.9,76.6,.02,{y:I1+1.395,cls:K.amber,h:1.26,seed:14})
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
      beam([x,.08,z],[x,hh,z],.014,K.magD)
    }
    for(const y of [.35,1.3,hh])beam([ax,y,az],[bx,y,bz],.04,K.mag)
  }
  for(const [x,z] of [[x0,z0],[x0+w,z0],[x0,z0+d],[x0+w,z0+d],[x0+w/2,z0+d]])beam([x,0,z],[x,hh+.15,z],.07,K.mag)
  for(const x of [-63.4,-61.9])beam([x,0,z0],[x,hh+.1,z0],.08,K.mag)
  for(let i=0;i<=4;i++)beam([x0+i*w/4,hh,z0],[x0+i*w/4,hh,z0+d],.03,K.mag)
  beam([-63.4,.1,z0],[-64.1,.1,z0-.95],.05,K.mag);beam([-63.4,hh,z0],[-64.1,hh,z0-.95],.05,K.mag);beam([-64.1,.1,z0-.95],[-64.1,hh,z0-.95],.05,K.mag)
  put('post',x0+w/2,hh+.3,z0+d/2,.2,.3,.2,K.ink);put('seed',x0+w/2,hh+.58,z0+d/2,.26,.3,.26,K.mag,0,0,0,true)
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
   sign(`Door ${n}  ·  Berth ${n}`,-64.875,5.42,zm,2.12,.48,'#103e47',Math.PI/2,K.cream)
   box(-64.9,6.04,zm,.2,.38,.86,K.ink2);put('seed',-64.79,6.04,zm-.18,.04,.09,.09,K.green,0,0,0,true);put('seed',-64.79,6.04,zm+.18,.04,.09,.09,K.red,0,0,0,true)
 }
 // Stage landed receiving pallets on the pier island between Doors 3 & 4 (grounded on I1, clear of both open door lanes & turning radii).
 for(const [x,z,cl,h,s] of [[-63.7,76.95,K.amber,1.3,11],[-62.2,76.95,K.ice,1.6,12]])pallet(x,z,0,{y:I1,cls:cl,h,seed:s})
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
 put('seed',-48.5,2.38,63.4,.08,.04,.08,K.red,0,0,0,true)
 // Scan gate across the inbound aisle: sized for Stack Shift clearance (3.515 m clear headroom above I1, 2.24 m clear width).
 {const z=70.2
  for(const x of [-59.65,-57.15]){box(x,1.975,z,.26,3.95,.26,K.tealD);slab([x-.28,z-.28,.56,.56],I3,K.amber)}
  box(-58.4,3.95,z,2.86,.34,.4,K.tealD);box(-58.4,3.75,z,2.4,.06,.16,K.cream,0,0,0,true)
  box(-58.4,4.35,z,2.28,.54,.4,K.ink2)
  sign('2 · Scan',-58.4,4.35,z-.22,2.2,.5,K.tealX,0,K.cream);sign('2 · Scan',-58.4,4.35,z+.22,2.2,.5,K.tealX,Math.PI,K.cream)
  for(const x of [-59.0,-57.8])put('seed',x,3.68,z,.1,.06,.1,K.cream,0,0,0,true)}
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
 crew(-57.0,72.4,Math.PI/2,K.amber,{skin:2,tool:2});crew(-53.5,65.5,-Math.PI/2,K.teal,{skin:0,tool:1});crew(-48.9,65.5,-Math.PI/2,K.sky,{skin:3});crew(-62.6,64.95,-Math.PI/2,K.mag,{skin:1,tool:2})
 crew(-46.6,65.9,0,K.lime,{skin:4,tool:1});crew(-50.4,79.2,-Math.PI/2,K.lime,{skin:0})
 cart(-45.3,68.2,0,{cls:K.lime});cart(-45.1,69.5,.2,{cls:K.amber})
 // ---- Overhead service: three colour-coded runs on the west wall, a cable tray over the carton lane.
 for(const [y,o,c] of [[7.15,0,K.orange],[6.85,.4,K.teal],[6.55,.8,K.lime]]){tube([[-64.7+o,y,61],[-64.7+o,y,83.6]],.07,c)
   for(let z=62;z<83;z+=4)beam([-64.7+o,y,z],[-64.7+o,y+.5,z],.02,K.steelD)}
 box(-52,6.1,65.8,16,.12,.7,K.ink2);box(-52,6.18,65.8,16,.02,.5,K.steel)
 for(let x=-59;x<-45;x+=4)beam([x,6.1,65.8],[x,7.9,65.8],.02,K.steelD)
 for(const [x,z] of [[-62,74],[-62,81],[-52,76],[-47,76]]){beam([x,7.9,z],[x,7.0,z],.03,K.ink);put('half',x,6.6,z,1.7,.55,1.7,K.ink2);put('post',x,6.62,z,.8,.04,.8,'#e8f6ff',0,0,0,true)}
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
