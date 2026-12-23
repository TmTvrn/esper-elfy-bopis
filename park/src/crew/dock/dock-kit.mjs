// Shared by the freight dock parts: its colours, floor layer heights and drawing helpers.
// Coordinates are x, height, north (plan metres).
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import {randomAt as rnd} from '../../core/random.mjs'
import {ANCHOR} from '../../build-steps.mjs'

// One working palette. Dark violet ground is the 60, freight colours are the 30, hazard and quarantine are the 10.
export const K={
 ink:'#221d3a',ink2:'#332c55',slate:'#575c7e',slateD:'#434766',conc:'#8b92a4',concL:'#b4b9c9',cream:'#fff1c4',paper:'#f4ead2',
 teal:'#2fc4b2',tealD:'#1b7f8a',tealX:'#145a66',sky:'#5aa9ff',skyD:'#2d63b8',amber:'#ffb845',amberD:'#c78417',orange:'#ff8a3d',
 mag:'#ff3d85',magD:'#b3185c',magX:'#6e1040',lime:'#a6e05b',limeD:'#5d9e3a',ice:'#8fdcff',frost:'#7b6cff',frostD:'#4a3fb8',
 brown:'#b9773f',brownD:'#6b4a2d',card:'#d9a468',wood:'#8a6a52',steel:'#9aa3b8',steelD:'#6a7390',red:'#ff5a4a',green:'#44d08a',coral:'#ff7583'
}
// Temperature classes carry one colour from the pallet tape to the Drive Up staging wall.
export const CLS={amb:K.amber,chill:K.ice,froz:K.frost}
export const SKIN=['#55babb','#b58cf0','#8fd36a','#f08aa8','#f2c35e']
// Layer tops. Spacing is at least 25 mm so the 24-bit depth buffer holds at yard distances.
export const TOP={A:.04,Z1:.065,Z2:.09,Z3:.115, B1:.08,B2:.105,B3:.13, I1:.105,I2:.13,I3:.155}
export const disc=(e,x,z,r,top,col,t=.025)=>e.put('post',x,top-t/2,z,r,t,r,col)
export const outline=(e,x,z,w,d,top,col,th=.1)=>{
 const {slab}=e
 slab([x,z,w,th],top,col,.02);slab([x,z+d-th,w,th],top,col,.02);slab([x,z,th,d],top,col,.02);slab([x+w-th,z,th,d],top,col,.02)
}

// The dock's drawing helpers. Parts receive them together as one object, `e`.
export function dockKit(){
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
 const pools=new Map(), poolDisc=new T.CircleGeometry(1,28)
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
   if(ctx.P.streets)return // the park's own light does this now
   const m=new T.Mesh(poolDisc,poolMat(rgb));m.rotation.x=-Math.PI/2;m.position.copy(V(x,y+.05,z));m.scale.set(r*sx,r*sz,1);m.name='pool';g.add(m)
 }
 const to=n=>{G=group(n);return G}
 const ctxk={put,box,pad,beam,tube,sign,group,H}
 const ctxh={K,CLS,SKIN,rnd,TOP,slab,frame,flat,arrow,chevron,hazard,bollard,rail,lamp,tote,pallet,crew,cart,tugger,rollCage,flatLabel,pool,poolMat}
 const env={...ctxk,...ctxh,to}
 return env
}
