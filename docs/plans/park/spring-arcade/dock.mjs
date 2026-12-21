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
   slab([x-1.1,66.9,2.2,12.8],I1,'#195f43');slab([x-1.1,66.9,.1,12.8],I2,'#c3f343');slab([x+1,66.9,.1,12.8],I2,'#c3f343')
   slab([x-1.1,66.9,2.2,.4],I2,c)
   for(let z=71.5;z<79;z+=3.2)arrow(x,I2+.01,z,Math.PI/2,'#c3f343',.55)
   box(x,3.85,66.85,2.15,.55,.14,K.ink2)
   put('round',x+.9,3.85,66.77,.09,.09,.04,id==='C4'?K.green:K.amber,0,0,0,true)
   sign(`${id} · ${name}`,x-.14,3.85,66.77,1.78,.4,'#1f3a28',0,c)
 }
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
   sign(`Door ${n}  ·  Berth ${n}`,-64.875,5.42,zm,2.12,.48,'#103e47',Math.PI/2,K.cream)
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
 const ink='#201833',navy='#25225a',plum='#7c3264',rose='#fa3974',gold='#ffaf19',sun='#ffe66c',orange='#ef6624',cream='#fff5cc',mint='#96ffdf',aqua='#1dcabb',ocean='#106084',steel='#939ddd',paper='#fff1da'
 const both=[-1,1],verts=[],colors=[],wash=[],tints=[],palette=new Map()
 function rgb(c){
   if(typeof c!=='string')return c
   if(!palette.has(c))palette.set(c,new T.Color(c).toArray())
   return palette.get(c)
 }
 const tone=(c,k)=>rgb(c).map(v=>v*k)
 const plus=(a,b,t=1)=>a.map((q,i)=>q+b[i]*t)
 const mix=(a,b,t)=>plus(a,plus(b,a,-1),t)
 const norm=a=>a.map(v=>v/Math.hypot(...a))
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
 function block(x,y,z,w,h,d,c,hi=tone(c,1.2),bevel=0){
   const X=w/2,Z=d/2,b=bevel
   const pts=b?[[-X+b,-Z],[X-b,-Z],[X,-Z+b],[X,Z-b],[X-b,Z],[-X+b,Z],[-X,Z-b],[-X,-Z+b]]:[[-X,-Z],[X,-Z],[X,Z],[-X,Z]]
   const p=pts.map(([u,v])=>[x+u,y-h/2,z+v]),q=p.map(v=>plus(v,[0,h,0]))
   join(p,q,c,hi);cap(p,tone(c,.4));cap(q,hi)
 }
 function badge(x,y,z,s){
   const gem=(dx,r,c)=>quad([x+dx,y+r*s,z],[x+dx,y,z+s*r],[x+dx,y-r*s,z],[x+dx,y,z-s*r],c,c,tone(c,.57),c)
   gem(0,.95,ink);gem(.003,.81,gold);gem(.006,.69,navy);gem(.009,.52,mint)
   for(const side of both)for(let i=0;i<3;i++){
     const a=y+(.35-i*.32)*s
     bar([x,a,z+side*s*(.68+.1*(1-i))],[x,a+s*.09,z+side*s*(2.05-.25*i)],s*.115,mint,.009)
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
 function flush(){
   for(const [p,c,fade] of [[verts,colors,false],[wash,tints,true]]){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     g.setAttribute('color',new T.Float32BufferAttribute(c,fade?4:3))
     const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:fade,depthWrite:!fade,forceSinglePass:true}))
     mesh.scale.z=-1;mesh.name=fade?'Receiving · window light and contact':'Receiving · weighbridge and crew';G.add(mesh)
   }
 }

 // Bridge crane parks outside the rectangular roof opening (east limit x -60.5).
 // Both tackle points and the light cans stay above the open berth lintels.
 const X=-62.04,Z=74.85
 block(-63.55,10.75,73.6,.7,.56,19.6,ink,'#485088')
 block(-63.28,10.46,73.6,.3,.09,19.65,plum,steel)
 block(-62.95,10.3,Z,1.46,1.15,3.4,ocean,aqua,.22)
 for(const s of both){
   block(-63.05,11.05,Z+s*1.25,.54,.72,.58,plum,orange)
   drum(-62.71,11.06,Z+s*1.25,.32,.22,navy,0)
   drum(-62.58,11.06,Z+s*1.25,.17,.07,sun,0)
 }
 // Gradient panels, a narrow service balcony, three supply risers and clerestory lights.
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
 // Two parallel tapered trusses, offset chords and full-depth triangular ties.
 for(const s of both){
   const end=s<0?65.46:81.69,H=s<0?8.88:9.25
   const point=(t,top,dx)=>[X+dx,(top?8.42:7.18)*(1-t)+(H+(top?.2:-.26))*t,Z+s*1.93+(end-Z-s*1.93)*t]
   for(const dx of [-.38,.38]){
     for(const top of [0,1]){
       bar(point(0,top,dx),point(1,top,dx),.115,top?gold:orange,.13)
       if(dx>0)bar(point(0,top,dx+.132),point(1,top,dx+.132),.057,top?sun:gold,.014)
     }
     for(let i=0;i<7;i++)bar(point(i/7,i%2,dx),point((i+1)/7,1-i%2,dx),.102,dx>0?gold:plum,.09)
   }
   for(let i=0;i<7;i++){
     const a=point(i/7,i%2,-.45),b=point(i/7,i%2,.45)
     bar(a,b,.055,navy);drum(b[0]+.09,b[1],b[2],.063,.07,plum,0,6)
     if(i===3||i===5){
       const [,h,z]=point(i/7,0,0)
       drum(X,h-.27,z,.36,.29,navy);drum(X,h-.445,z,.32,.07,sun)
     }
   }
   const z=Z+2.03*s
   drum(X,7.94,z,.69,1.35,plum,0);drum(X+.71,7.94,z,.48,.16,rose,0)
   drum(X+.84,7.94,z,.24,.14,gold,0);drum(X+.92,7.94,z,.108,.06,sun,0,6)
   // Capstan and the layered spool of red webbing.
   drum(X,H,end,.57,1.95,ink,2)
   for(let i=-5;i<=5;i++)drum(X,H,end+i*.14,.645,.115,i%2?rose:plum,2)
   for(const side of both){
     drum(X,H,end+.83*side,.78,.25,navy,2)
     drum(X,H,end+1.04*side,.71,.19,gold,2)
     drum(X,H,end+1.15*side,.4,.09,orange,2)
     drum(X,H,end+1.24*side,.18,.11,ink,2,6)
   }
   block(X,H-.7,end,.97,.44,1.12,orange,gold,.09)
   drum(X,H-.91,end,.24,1.07,plum,0)
   drum(X+.59,H-.91,end,.13,.14,sun,0)
   if(s<0){
     drum(X,7.42,end,.13,1.34,orange)
     for(const y of [7.64,7.18,6.79,6.17,5.55]){
       drum(X,y,end,y>7?.23:.86,.36,'#b45422')
       drum(X,y+.12,end,y>7?.25:.88,.16,gold)
       if(y<7)drum(X,y-.15,end,.8,.055,sun)
     }
     drum(X,6.1,end,.42,1.61,orange)
   }
 }
 // Enamel housing with a tilted faceted bezel and a glass smile.
 block(X,7.82,Z,1.41,1.59,3.91,orange,gold,.24)
 block(X,8.47,Z,1.56,.51,4.89,ocean,aqua,.25)
 block(X,7.04,Z,1.57,.91,4.61,'#c24a24',gold,.26)
 block(X+.78,7.05,Z,.14,.75,4.14,navy,ocean)
 sign('Receiving',X+.863,7.05,Z,4.04,.7,'#09546c',Math.PI/2,cream)
 for(const s of [-1,0,1]){
   drum(X,6.51,Z+s*1.81,.3,.3,navy);drum(X,6.335,Z+s*1.81,.265,.065,sun)
 }
 badge(X+.944,7.97,Z,.55)
 const head=(u,v,t=0)=>[X+.87+.32*v+.09*u+t,9.19+v,Z+u]
 const bezel=(w,h,t)=>Array.from({length:16},(_,i)=>head(w*cos(i*tau/16),h*sin(i*tau/16),t))
 const a=bezel(1.55,.87,-1.43),b=bezel(1.78,.98,-.16),d=bezel(1.62,.86,.04),g=bezel(1.46,.742,.08)
 cap(a,navy);join(a,b,plum,orange);join(b,d,gold,sun);join(d,g,orange,gold)
 for(let i=0;i<16;i++)tri(head(0,0,.082),g[i],g[(i+1)%16],'#0b122a','#221e52','#212666')
 for(const s of both){
   orb(...head(s*.68,.035,.115),.11,.24,.21,cream,'#ffffff',9)
   for(const t of [-1,1])drum(...head(s*1.29,t*.56,.02),.058,.065,plum,0,6)
 }
 for(let i=-4;i<4;i++)bar(head(i*.11,-.41+i*i*.01,.14),head((i+1)*.11,-.41+(i+1)**2*.01,.14),.052,mint,.053)
 quad(head(0,.66,.112),head(.22,.44,.112),head(0,.19,.112),head(-.22,.44,.112),cream,mint,aqua,mint)

 // A sealed cold pod, rigged to all four corners of a slatted tray.
 const Q=81.69
 for(let i=-3;i<=3;i++)block(X,5.09,Q+.429*i,1.98,.13,.35,navy,steel)
 for(const side of both){
   block(X+.96*side,5.11,Q,.13,.28,3.18,orange,gold)
   block(X,5.11,Q+1.49*side,2,.28,.16,orange,sun)
   for(const s of both){
     const stud=[X+.91*side,5.25,Q+1.38*s],corner=[X+.74*side,6.41,Q+1.21*s]
     bar(stud,corner,.055,rose);bar(corner,[X+side*.12,8.31,Q],.053,rose)
     orb(...corner,.118,.115,.115,rose,cream)
     drum(X+.6*side,4.97,Q+.91*s,.2,.055,sun)
   }
 }
 block(X,5.8,Q,1.78,1.1,2.8,ocean,'#20e4cf',.25)
 block(X,6.4,Q,1.59,.21,2.62,aqua,mint,.24)
 block(X,6.54,Q,1.14,.15,2.23,orange,gold,.18)
 for(const s of both){
   block(X+s*.91,5.56,Q,.065,.087,2.69,rose)
   for(const z of [-.96,-.51,.51,.96])bar([X+s*.932,5.22,Q+z*1.15],[X+s*.932,6.41,Q+z],.045,rose)
   block(X,5.56,Q+1.41*s,1.46,.09,.046,rose)
 }
 badge(X+.958,5.98,Q,.36)

 // The same printed artwork wraps the case and its individual crimped packets.
 const cv=document.createElement('canvas');cv.width=384;cv.height=256
 const a2=cv.getContext('2d'),bg=a2.createLinearGradient(0,0,120,256)
 bg.addColorStop(0,'#461673');bg.addColorStop(.72,'#a022ac');bg.addColorStop(1,'#341162')
 a2.fillStyle=bg;a2.fillRect(0,0,384,256)
 function spot(u,v,r,c){a2.fillStyle=c;a2.beginPath();a2.arc(u,v,r,0,tau);a2.fill()}
 for(let i=0;i<35;i++)spot(e.rnd(i)*384,e.rnd(i+71)*256,1+(i%4),sun)
 a2.fillStyle=rose;a2.beginPath();a2.moveTo(0,256);a2.quadraticCurveTo(106,133,344,174);a2.quadraticCurveTo(158,168,65,256);a2.fill()
 a2.save();a2.rotate(-.13);a2.font='italic 900 55px sans-serif';a2.fillStyle=cream
 a2.shadowColor=ink;a2.shadowOffsetY=6;a2.fillText('QUANTUM',5,83,254);a2.fillText('COOKIES',16,142,209);a2.restore()
 spot(292,189,71,ink);spot(292,189,65,gold)
 a2.lineWidth=10;a2.strokeStyle='#c34e22';a2.beginPath()
 for(let j=0;j<90;j++){const r=j*.68;a2.lineTo(292+r*cos(j*.2),189+r*sin(j*.2))}a2.stroke()
 for(const [u,v] of [[262,124],[312,96],[356,133]]){
   spot(u,v,26,gold);spot(u,v,21,cream);spot(u-3,v+2,14,aqua);spot(u-5,v+3,10,ink);spot(u-10,v-2,5,cream)
 }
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
 function shipment(x,z,y,type,strap){
   const top=y+1.395
   if(y<1)shade(x,z,.99,.79,y+.006)
   // Full depth runners leave two slots for forks entering from the east.
   for(const k of [-1,0,1])block(x,y+.058,z+k*.43,1.17,.116,.11,'#633143','#cd7b40')
   for(let i=-2;i<=2;i++)block(x+.236*i,y+.137,z,.22,.042,1,'#9d5734','#ffbe68')
   if(type==='frost'){
     block(x,y+.562,z,1.14,.812,.95,'#14386d','#11b8bc',.071)
     block(x,y+.97,z,1.17,.153,.98,'#7ed4e2','#f3ffff',.084)
     for(const s of both){
       block(x,y+.55,z+s*.382,1.174,.76,.054,ocean,aqua)
       block(x,y+.881,z+s*.306,1.21,.186,.081,navy,steel)
       block(x+.61,y+.873,z+s*.306,.034,.071,.06,gold)
     }
     for(let i=0;i<6;i++){
       const t=i*tau/6,p=[x+.58,y+.562,z],q=plus(p,[0,.228*sin(t),.228*cos(t)])
       bar(p,q,.016,paper)
       for(const s of both)bar(mix(p,q,.63),plus(q,[0,.06*cos(t)*s,-.06*sin(t)*s]),.011,paper)
     }
     for(const a of [-1,0,1])for(const b of both){
       drum(x+a*.31,y+1.178,z+b*.182,.145,.26,a===1?gold:'#ff8133',1,6)
       drum(x+a*.31,y+1.327,z+b*.182,.091,.075,rose,1,6)
     }
     for(const s of both){
       block(x,y+1.194,z+s*.35,1.036,.048,.046,gold)
       block(x+s*.489,y+1.194,z,.05,.048,.74,gold)
       for(const t of both)block(x+s*.49,y+1.22,z+t*.35,.046,.35,.046,sun)
     }
     return
   }
   const cookie=type==='cookies',split=y+(cookie?.928:.756)
   block(x,(y+.158+split)/2,z,1.14,split-y-.158,.939,'#b46b44','#ffbd72',.028)
   block(x,split,z,1.18,.079,.976,strap,tone(strap,1.58))
   for(const s of both)for(const t of both)block(x+s*.552,split,z+t*.436,.1,.126,.13,'#db6c1a',sun,.025)
   if(cookie){
     block(x,split+.335,z,1.11,.59,.934,'#5f156f','#b72ac2')
     wrapper(x+.56,split+.335,z,.918,.583)
     for(const s of both){
       block(x,split+.321,z+s*.472,1.13,.559,.021,'#d88448','#ffc375')
       bar([x,split+.6,z+s*.467],[x,split+.834,z+s*.574],.012,'#ffba76',.53)
       bar([x+s*.553,split+.61,z],[x+s*.628,split+.704,z],.013,'#ea965c',.464)
     }
     for(let j=0;j<3;j++)for(let k=-1;k<=1;k++){
       const u=x+.351-j*.339,v=split+.671+j*.049,w=z+k*.286
       block(u,v,w,.14,.225,.256,plum,'#e853ec',.024)
       wrapper(u+.073,v,w,.244,.204)
       block(u,v+.129,w,.055,.037,.254,rose,'#ff97fe')
     }
     badge(x+.58,y+.721,z+.075,.094)
     ticket(x+.58,y+.56,z-.238,.253,.274)
     for(let j=0;j<2;j++){
       const a=z+.18+j*.124
       block(x+.575,y+.336,a,.012,.135,.021,ink)
       tri([x+.585,y+.456,a],[x+.585,y+.388,a-.042],[x+.585,y+.388,a+.042],ink)
     }
     // Label applicator rides the margin of the skid, between the rails.
     const m=x+.383,n=z-.789
     shade(m,n,.46,.38)
     for(const u of both)for(const v of both){
       drum(m+.14*u,y+.103,n+.133*v,.103,.102,ink,0,8)
       drum(m+.206*u,y+.103,n+.133*v,.059,.032,steel,0,8)
     }
     block(m,y+.283,n,.39,.213,.344,orange,gold,.048)
     badge(m+.204,y+.286,n,.068)
     drum(m,y+.414,n,.097,.09,navy)
     block(m,y+.506,n+.062,.276,.173,.295,orange,sun,.036)
     block(m+.134,y+.513,n+.062,.047,.132,.266,navy,ink,.023)
     for(const k of both)orb(m+.165,y+.532,n+.062+.072*k,.013,.023,.02,cream)
     pipe([[m+.167,y+.504,n+.019],[m+.167,y+.485,n+.063],[m+.167,y+.504,n+.105]],.009,mint)
     drum(m,y+.513,n-.125,.02,.29,ink);orb(m,y+.677,n-.125,.05,.062,.05,gold,cream)
     pipe([[m+.11,y+.361,n+.127],[m+.29,y+.363,n+.287],[x+.647,y+.526,z-.268]],.034,navy)
     block(x+.625,y+.534,z-.263,.081,.087,.145,plum,steel)
     bar([x+.582,y+.429,z-.239],[x+.632,y+.361,z-.239],.007,paper,.117)
     return
   }
   const icy=type==='ice',c=icy?'#5884ac':'#cf7244',hi=icy?'#e7ffff':'#ffcf86'
   block(x,(split+.042+top)/2,z,1.145,top-split-.042,.945,c,hi,.03)
   block(x,top-.052,z,1.153,.097,.96,icy?ocean:'#de9956',hi,.043)
   for(const s of both){
     block(x,(top+y+.158)/2,z+s*.315,1.184,top-y-.158,.058,icy?steel:orange,icy?paper:gold)
     block(x+.595,split+.136,z+s*.315,.039,.073,.084,navy,steel)
   }
   block(x,top-.0265,z,.14,.053,.97,strap)
   ticket(x+.584,top-.305,z)
   badge(x+.581,y+.472,z,.122)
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
 const labels=new T.BufferGeometry()
 labels.setAttribute('position',new T.Float32BufferAttribute(packets,3))
 labels.setAttribute('uv',new T.Float32BufferAttribute(packetUV,2))
 const print=new T.Mesh(labels,new T.MeshBasicMaterial({map:tex}))
 print.name='Quantum Cookies · master case and packets'
 G.add(print)

 // The inspector leans west to sight along the scanner. Their coworker holds the little
 // engine clear of the carton. Reflective strips sit proud of their overalls.
 function handler(x,z,inspect,spotter=false){
   const skin=inspect?'#f05177':spotter?'#7ccc51':'#25bfae',shine=inspect?'#ffb989':mint,coat=inspect?'#2262bc':spotter?orange:'#0a8396'
   const h=inspect?1.69:1.83
   shade(x,z,.52,.44,.145)
   for(const s of both){
     const u=x+s*.128
     block(u,.216,z-.049,.193,.209,.315,ink,navy,.036)
     bar([u,.285,z],[u+s*.012,.784,z],.093,'#424581')
     drum(u,.358,z,.114,.059,gold,1,6)
   }
   const lo=ring(x,.687,z,.298,.213,1,8),hi=ring(x-.045,1.33,z-.066,.237,.177,1,8)
   join(lo,hi,navy,coat);cap(hi,coat)
   drum(x,.875,z-.01,.294,.065,sun,1,8,.23)
   for(const s of both){
     bar([x+s*.16,.9,z+.157],[x-.062-s*.16,1.33,z+.074],.028,gold,.039)
     const goal=spotter?[x+.53*s,1.56+s*.121,z-.135]:inspect?[x-.444+.123*s,1.354,z-.48+.081*s]:[x-.22+.193*s,1.662,z-.915]
     const joint=spotter||inspect?[x+s*.332,1.032,z-.201]:[x+s*.28,1.251,z-.535]
     bar([x-.046+s*.185,1.271,z-.046],joint,.102,coat)
     bar(joint,goal,.075,navy)
     orb(...goal,.094,.084,.09,skin,shine)
     if(spotter)bar(goal,plus(goal,[s*.087,.326,0]),.03,gold)
   }
   block(x+.184,.813,z+.165,.108,.238,.094,ink,plum)
   block(x+.197,.96,z+.159,.016,.111,.021,ink)
   drum(x-.05,1.393,z-.104,.131,.25,skin)
   const cx=x-.148,cz=z-.166
   orb(cx,h,cz,.298,.262,.28,skin,shine,9)
   if(inspect){
     for(let j=-1;j<=1;j++){
       const p=[cx+.026,h+.16,cz+j*.098],q=[cx+.233,h+.39-.04*j*j,cz+j*.16]
       const m=mix(p,q,.47)
       for(const s of both){
         const r=plus(m,[s*.103,-s*.059,0]),v=plus(m,[0,0,.072*s])
         tri(p,r,v,rose,skin,shine);tri(q,r,v,shine,skin,shine)
         tri(p,r,plus(m,[0,0,-s*.072]),rose,skin,skin);tri(q,r,plus(m,[0,0,-s*.072]),shine,skin,skin)
       }
     }
   }else for(const s of both){
     const t=[cx+.159*s,h+.446,cz-.054]
     bar([cx+.113*s,h+.16,cz],t,.02,skin)
     orb(...t,.063,.071,.063,mint,cream)
   }
   for(const j of [-1,0,1]){
     const t=-2.64+j*.76,p=[cx+.259*cos(t),h+.038-.056*j*j,cz+.26*sin(t)]
     orb(...p,.099,.115,.088,paper,cream)
     orb(...plus(p,[-.065,-.01,-.014]),.049,.066,.067,ink)
     orb(...plus(p,[-.081,.017,.035]),.022,.021,.022,cream)
   }
 }
 handler(-48.9,65.5,true)
 handler(-53.5,65.5,false)
 handler(-57,72.4,false,true)
 // Deep drawer bays, amber grips, back boards, spanner silhouettes & task lamps.
 for(const [x,hue,lamp] of [[-48.5,'#4158c8','#ffd782'],[-55.1,'#176a81','#ffd479'],[-61.7,'#ae1555','#ff4da1']]){
   for(let i=-2;i<=2;i++)for(const y of [.362,.726]){
     block(x+i*.837,y,64.181,.796,.324,.077,navy,hue,.027)
     block(x+i*.837,y+.068,64.248,.339,.067,.067,orange,gold)
   }
   block(x,1.982,62.65,4.33,1.865,.102,navy,'#67568c')
   block(x,2.962,62.679,4.48,.145,.351,ink,hue)
   block(x,2.88,62.724,4.06,.052,.277,lamp,cream)
   block(x,3.134,64.014,4.66,.082,.248,hue,lamp)
   for(let j=-3;j<=3;j++){
     const u=x+j*.512,k=[aqua,steel,gold,rose][(j+4)%4]
     block(u,2.214,62.74,.084,.44+(j%2)*.12,.08,ink,k)
     for(const s of both)bar([u,2.401,62.75],[u+s*.092,2.543,62.75],.032,k)
     block(u,1.911,62.76,.131,.167,.09,k)
   }
   for(const s of both){
     bar([x+s*2.063,2.82,62.66],[x+s*2.063,3.236,64.05],.042,gold)
     block(x+2.11*s,3.65,64.146,.075,.568,.104,gold)
   }
   shade(x,63.65,2.32,1.22,1.063,lamp,.46)
 }
 // Inspection lamp on a pantograph, cyan barcode fan and pistol.
 const parcel=-49.774
 block(parcel,1.278,64.007,.693,.445,.523,'#c97444','#ffc974',.035)
 ticket(parcel+.352,1.298,64.08,.276,.195)
 pipe([[-50.446,1.05,63.878],[-50.446,2.121,63.878],[-50.12,2.414,63.91],[-49.83,2.026,63.97]],.035,gold)
 for(const [x,y] of [[-50.446,2.121],[-50.12,2.414]])drum(x,y,63.93,.094,.16,navy,2,8)
 const lens=ring(-49.775,1.946,64.005,.349,.277,1,14).map(([x,y,z])=>[x,y+.53*(x+49.775),z])
 pipe([...lens,lens[0]],.04,steel)
 overlay(lens,'#40f2ff',.27)
 bar([-49.308,1.325,64.943],[-49.308,1.433,64.852],.044,ink)
 bar([-49.308,1.433,64.952],[-49.331,1.404,64.69],.062,navy)
 block(-49.333,1.401,64.681,.093,.047,.028,mint)
 overlay([[-49.33,1.407,64.68],[parcel+.36,1.23,64.061],[parcel+.36,1.366,64.162]],'#4cffff',[.87,.18,.42])
 drum(-50.151,1.298,64.222,.095,.5,ocean)
 drum(-50.151,1.565,64.222,.073,.073,ink)
 // Parcel printer and continuous ticket roll. Toy is held by the rear coupler.
 block(-55.66,1.28,63.974,.633,.449,.615,navy,steel,.07)
 block(-55.66,1.367,64.29,.461,.068,.039,ink)
 const roll=[[-55.66,1.377,64.297],[-55.66,1.344,64.507],[-55.66,1.152,64.53],[-55.66,1.017,64.471]]
 for(let i=1;i<roll.length;i++){
   const a=roll[i-1],b=roll[i]
   quad(plus(a,[.126,0,0]),plus(a,[-.126,0,0]),plus(b,[-.126,0,0]),plus(b,[.126,0,0]),paper,tone(paper,.86),paper,paper)
 }
 for(const y of [1.23,1.27,1.312])block(-55.66,y,64.542,.197,.013,.015,navy)
 block(-53.751,1.706,64.351,.748,.125,.29,plum,rose)
 drum(-53.84,1.855,64.353,.151,.493,aqua,0)
 block(-53.522,1.921,64.352,.235,.392,.326,plum,rose,.033)
 block(-53.522,2.14,64.352,.277,.056,.378,gold)
 block(-53.532,1.988,64.525,.136,.125,.021,navy)
 drum(-53.949,2.058,64.35,.055,.178,navy);drum(-53.949,2.134,64.35,.096,.062,gold)
 for(const s of both)for(const u of [-.25,0,.25]){
   drum(-53.751+u,1.633,64.351+s*.167,.094,.068,navy,2,8)
   drum(-53.751+u,1.633,64.351+s*.207,.051,.021,sun,2,8)
 }
 // The cage's east-facing sign remains readable from the clean lanes.
 block(-59.62,2.929,67.51,.102,.637,3.61,plum,rose)
 sign('Quarantine',-59.559,2.94,67.51,3.48,.578,'#b71057',Math.PI/2,cream)
 for(const z of [66.05,68.99])drum(-59.6,3.309,z,.128,.196,rose)
 for(let i=0;i<4;i++)orb(-60.212,.288+i*.249,67.968,.092,.21,.11,'#a3df26',sun)
 block(-60.27,1.272,67.951,.763,.481,.864,'#c16032',gold,.062)
 for(const z of [67.633,68.257])block(-60.27,1.274,z,.78,.51,.076,plum,rose)
 drum(-60.26,.147,67.88,.559,.035,'#a8e743',1,9,.724)
 shade(-60.03,66.3,2.52,3.21,.159,rose,.33)

 // Jamb buffers sit entirely on the solid piers, with no loss of opening width.
 for(const z of [73.5,80.5]){
   for(const s of both){
     const u=z+s*2.675
     block(-64.888,2.451,u,.212,4.88,.333,ink,navy)
     for(let i=0;i<8;i++)bar([-64.762,.25+.573*i,u-.116],[-64.762,.533+.573*i,u+.116],.097,gold,.029)
     drum(-64.756,5.42,z+s*1.52,.214,.158,navy,0)
     drum(-64.662,5.42,z+s*1.52,.135,.074,s>0?'#ff366b':'#4effa1',0)
   }
   for(let i=0;i<5;i++)block(-65.51,3.383+i*.28,z,.061,.256,4.768,'#514070','#949bd2')
   block(-65.498,3.293,z,.102,.071,4.8,navy,orange)
   for(let i=-4;i<=4;i++)block(-63.564,.133,z+.496*i,1.417,.008,.032,navy)
 }
 // Window light falls diagonally across the cage. Open triangular shadow between chords.
 const sunP=(x,u)=>[x,.148,68.84+(x+56)*.295+u]
 for(const [a,b,l,r] of [[-2,-1,0,.34],[-1,1.48,.34,.28],[1.48,2,.28,0]]){
   overlay([sunP(-56,a),sunP(-56,b),sunP(-47,b),sunP(-47,a)],'#ffdd62',[l,r,r,l])
 }
 for(const u of [-.61,.57])overlay([sunP(-56,u-.077),sunP(-47,u-.077),sunP(-47,u+.077),sunP(-56,u+.077)],ink,.43)
 for(let i=0;i<9;i++){
   const x=-56+i,u=i%2?.555:-.555
   overlay([sunP(x-.103,u),sunP(x+.103,u),sunP(x+1.1,-u),sunP(x+.9,-u)],ink,.42)
 }
 shade(X,Q,1.71,1.86,.166)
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
