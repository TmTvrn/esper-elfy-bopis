// Art Room (#45) seat: art-sound, reworked by the sound2 seat. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Listening Room (L2, level 1, y 6): a small alien SOUND GARDEN in a warm, rebuilt room (direction b of coordination/art-room/applied/instruments-review.md):
//   three ribbed listening shells with headphones at the front glass, a warm board floor and walnut soffit, seven bloom-pad floor path (the old Noise Parade keys),
//   the Pulse Garden room landmark, felt wall on the Grin side, a Glowcurl echo on the north wall, and the three hero stations beside their shelf runs:
//   Rift Echo Drums (three concave leaf-skin drums split from one stone), Echo Mix (spiral-shell add-on on its hanging card), Taffy Circuit Pixel Pod (candy-tube wordmark).
// Opal Atelier (A1, level 2): the Calyx Orbit block below belongs to the jewelry seat's section and is left exactly as moved (see art-jewelry2.mjs).
// Details: coordination/art-room/applied/sound2.md (and sound.md for the first pass).
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'
import echoDrum from './logos/echopulse-drum.png?inline'
import staticBloom from './logos/staticbloom-logo.png?inline'
import glowWord from './logos/glowclip-wordmark.png?inline'
import glowDuo from './logos/glowclip-powerduo.png?inline'
const PI=Math.PI
const qy=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a)
const qz=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a)
const qx=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a)
// imgB45 runtime art (downscaled copies in ./logos/, inlined as data URIs): decoding is asynchronous, so ask the viewer for one more frame on arrival.
const imgLoader=new T.TextureLoader(),imgTexs=new Map(),imgMats=new Map()
function imgTex(url){
 if(!imgTexs.has(url)){const t=imgLoader.load(url,()=>globalThis.study?.draw?.());t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;imgTexs.set(url,t)}
 return imgTexs.get(url)
}
function imgMat(url,side=T.FrontSide){
 const k=url+side
 if(!imgMats.has(k))imgMats.set(k,new T.MeshBasicMaterial({map:imgTex(url),transparent:true,alphaTest:.02,side}))
 return imgMats.get(k)
}
export default function build(){
 const {put,sign,group,tube,beam}=ctx
 // A face frame: origin plan (cx,cz) at floor height fy, outward normal at heading th (0 = east, anticlockwise to north).
 // Local u runs left-to-right as seen from outside, h is height above fy, v is out of the face (toward the shopper).
 function frame(cx,fy,cz,th){
  const ry=th+PI/2,tx=-sin(th),tz=cos(th),nx=cos(th),nz=sin(th)
  const at=(u,h,v)=>[cx+u*tx+v*nx,fy+h,cz+u*tz+v*nz]
  const part=(k,u,h,v,w,hh,d,c,roll=0,tilt=0,lit=false)=>{
   const [X,Y,Z]=at(u,h,v)
   if(!roll&&!tilt)put(k,X,Y,Z,w,hh,d,c,0,ry,0,lit)
   else put(k,X,Y,Z,w,hh,d,c,qy(ry).multiply(qz(roll)).multiply(qx(tilt)),0,0,lit)
  }
  // A plane tilted about the u axis at (u0,h0,v0). Plane coords: a along u, b up the slope, c out of the surface.
  // tilt < 0 leans the top away from the shopper (the surface faces up and toward them). pre turns a post or dome to face c.
  function plane(u0,h0,v0,tilt){
   const cs=cos(tilt),sn=sin(tilt)
   const P=(a,b,c)=>at(u0+a,h0+b*cs-c*sn,v0+b*sn+c*cs)
   const p=(k,a,b,c,w,hh,d,col,roll=0,lit=false,pre=0)=>{
    const [X,Y,Z]=P(a,b,c)
    const q=qy(ry).multiply(qx(tilt)).multiply(qz(roll))
    if(pre)q.multiply(qx(pre))
    put(k,X,Y,Z,w,hh,d,col,q,0,0,lit)
   }
   return {P,p}
  }
  return {at,part,plane,ry}
 }

 // =====================================================================================================
 // LISTENING ROOM (L2, level 1): a small alien SOUND GARDEN in a warm, rebuilt room (sound2 seat, direction b of the instruments review).
 // Floor finish y 6.08. Room x -19..-7, z 60..80, ceiling y 9.2. The front (open) side is south, z 60; the west screen (x -19) is the Grin Theatre wall.
 // Aisles of at least 1.2 m kept round every solid. All sound is local: headphones in the shells, a felt wall on the Grin side, no speaker faces west.
 //   Front   : three ribbed listening shells with headphones (z 61.6 to 62.95), a walnut soffit with a string of warm bulbs over the threshold.
 //   Path    : seven flush bloom pads (the old Noise Parade keys) wind from the front glass up the west side to the Taffy Circuit pod.
 //   Centre  : Pulse Garden room landmark at (-14.0, 66.4), 2.75 m tall, on a round rug under a warm medallion.
 //   Stations: Rift Echo Drums (-10.5, 65.0), Echo Mix (-9.7, 70.0), Taffy Circuit Pixel Pod (-16.4, 76.8), each beside its shelf run.
 //   Walls   : felt fins on the Grin wall, a small Glowcurl wheel echo on the north wall.
 // =====================================================================================================
 const G1=group('sound1')
 const Y1=6,FL=Y1+.08
 const tau=PI*2
 const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
 const LIME='#b6ff1f',AMETH='#b050ff',COB='#2a6bff',TAN='#ff8a1f',PINK='#ff5fb8',YEL='#ffd43a',AQUA='#47e4ff',VIO='#b88aff',CORAL='#ff6a52'
 // A flat painted plane in this room (canvas texture, cached by key). ang 0 faces south, like sign().
 const mats=new Map()
 function plate(x,y,z,w,h,ang,key,paint){
  if(!mats.has(key)){
   const cw=512,ch=Math.max(64,Math.round(512*h/w))
   const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
   paint(cv.getContext('2d'),cw,ch)
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   mats.set(key,new T.MeshBasicMaterial({map:t,side:T.DoubleSide,transparent:true,alphaTest:.04}))
  }
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mats.get(key));m.position.copy(V(x,y,z));m.rotation.y=ang;G1.add(m)
 }
 // Letters pressed into stone: dark ink with a thin line of light spilling from the lower edge.
 const carved=(str,bg,ink,glow)=>(a,cw,ch)=>{
  if(bg){a.fillStyle=bg;a.fillRect(0,0,cw,ch)}
  a.font=`900 ${Math.round(ch*.78)}px sans-serif`;a.textAlign='center';a.textBaseline='middle'
  a.fillStyle=glow;a.fillText(str,cw/2+5,ch/2+9,cw*.9)
  a.fillStyle=ink;a.fillText(str,cw/2,ch/2+2,cw*.9)
 }
 // An orbiting spiral drawn on canvas (Echo Mix badge): cobalt on the outside, tangerine at the heart, three ping rings.
 function spiralInk(a,cx,cy,R,lw){
  const g=a.createLinearGradient(cx-R,cy-R,cx+R,cy+R);g.addColorStop(0,'#2a6bff');g.addColorStop(1,'#ff8a1f')
  a.strokeStyle=g;a.lineCap='round';a.lineJoin='round';a.lineWidth=lw;a.beginPath()
  for(let t=0;t<=4.2*PI;t+=.12){const r=R*Math.exp(-.17*t),x=cx+r*Math.cos(t),y=cy+r*Math.sin(t);t?a.lineTo(x,y):a.moveTo(x,y)}
  a.stroke()
  a.lineWidth=lw*.35;a.strokeStyle='#2ce6ff'
  for(const k of [1.25,1.5,1.75]){a.globalAlpha=1.45-k*.6;a.beginPath();a.arc(cx,cy,R*k,-.9,.5);a.stroke()}
  a.globalAlpha=1
 }
 // A palm-sized spiral shell (Echo Mix device, the snap-on echo add-on) in a face plane pl, centre (a0,b0), out at c0, size S (1 = 0.40 m across).
 // Pearl chambers wind into one silver dial; a light pipe follows the whorl, cobalt outside and tangerine inside.
 function spiralShell(pl,a0,b0,c0,S){
  const pt=th=>{const r=.2*S*Math.exp(-.19*th);return [a0+r*cos(th),b0+r*sin(th),.3*r+.012*S]}
  for(let i=0;i<12;i++){
   const [x,y,s]=pt(.2+i*.72)
   pl.p('seed',x,y,c0,s,s,s*.8,i%3===2?'#ead3b2':i%3===1?'#e3d0f0':'#f8eee0')
  }
  const run=(t0,t1,col)=>{const P=[];for(let th=t0;th<=t1;th+=.3){const [x,y,s]=pt(th);P.push(pl.P(x,y,c0+s*.8))};tube(P,.011*S+.004,col,true,true)}
  run(.2,4.3,COB);run(4.2,8.2,TAN)
  pl.p('post',a0,b0,c0+.045*S,.06*S,.035*S,.06*S,'#c6ccd4',0,false,PI/2)
  pl.p('post',a0,b0,c0+.07*S,.04*S,.012*S,.04*S,'#8a929c',0,false,PI/2)
  pl.p('band',a0,b0,c0+.02*S,.085*S,.085*S,.4*S,COB,0,true)
 }

 // All of the felt, brass, inlaid lights and wood share one baked colour batch.
 // Positions stay in plan coordinates until emission, like the other room fittings.
 const GX=-14,GZ=66.4
 const baked=[],lightWash=[],dyes=new Map()
 const tint=(hex,gain=1,alpha=1)=>{
  if(!dyes.has(hex))dyes.set(hex,new T.Color(hex))
  const c=dyes.get(hex)
  return [c.r*gain,c.g*gain,c.b*gain,alpha]
 }
 const pt=(p,c,k=1,a=1)=>[...p,...tint(c,k,a)]
 function face(a,b,c,d){
  const batch=a[6]*b[6]*c[6]*(d?d[6]:1)<1?lightWash:baked
  batch.push(a,b,c)
  if(d)batch.push(a,c,d)
 }
 function join(A,B,wrap=true){
  for(let i=0;i<A.length-(wrap?0:1);i++){
   const j=(i+1)%A.length
   face(A[i],A[j],B[j],B[i])
  }
 }
 const radial=(x,y,z,r,a)=>[x+r*cos(a),y,z+r*sin(a)]
 // Turn a profile about Y. A fourth column adds alternating flutes.
 function turned(x,y,z,n,profile,angle=0){
  for(let i=0;i<n;i++){
   const a=angle+i*tau/n,b=a+tau/n
   const k=.78+.19*cos(a+2)+.12*cos(3*a+.5)+(i%2?.06:-.04)
   const row=([r,h,c,e=0],t,s)=>pt(radial(x,y+h,z,r+e*s,t),c,k)
   for(let j=1;j<profile.length;j++){
    const p=profile[j-1],q=profile[j]
    const A=row(p,a,i%2),B=row(p,b,1-i%2),C=row(q,b,1-i%2),D=row(q,a,i%2)
    if(!p[0])face(A,C,D)
    else if(!q[0])face(A,B,C)
    else face(A,B,C,D)
   }
  }
 }
 // A thin faceted sweep with metallic highlight on one side. Parallel transport
 // keeps the edge continuous as the wire bends past horizontal.
 function wire(path,r,colors){
  let side=new T.Vector3(0,0,1),prev
  const pts=path.map(p=>new T.Vector3(...p))
  for(let i=0;i<pts.length;i++){
   const axis=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(i-1,0)]).normalize()
   if(Math.abs(side.dot(axis))>.99)side.set(1,0,0)
   const up=new T.Vector3().crossVectors(axis,side).normalize()
   side.crossVectors(up,axis).normalize()
   const ring=colors.map((c,j)=>{
    const a=tau*j/colors.length
    return pt(pts[i].clone().addScaledVector(side,r*cos(a)).addScaledVector(up,r*sin(a)).toArray(),c)
   })
   if(prev)join(prev,ring)
   prev=ring
  }
 }
 const gold=['#ac5425','#ffb533','#fff3a9','#ffbc47','#753323']
 const silver=['#745161','#cebfc7','#fffbe2','#dca684','#67495c']
 function pool(x,y,z,rx,rz,col,alpha,n=14){
  const edge=i=>pt([x+rx*cos(i*tau/n),y,z+rz*sin(i*tau/n)],col,1,0)
  for(let i=0;i<n;i++)face(pt([x,y,z],col,1,alpha),edge(i),edge(i+1))
 }
 // Staggered plank ends, narrow bevels and low contrast grain. The aisle's
 // rosette light pools are flat alpha fades, with no extra lamps or textures.
 const WOOD=['#b97450','#b76546','#d78b57','#be7450','#ca8054']
 for(let i=0;i<20;i++){
  const x=-18.79+i*.58,y=FL+.012
  for(let z=60.2,j=0;z<79.8;j++){
   const t=Math.min(79.8,z+(j?3.5+rnd(i+j)*1.3:1+3*rnd(i)))
   const c=WOOD[(i*3+j*4+(i>>2))%5]
   const row=(u,k)=>[pt([x,y,u],'#652e38',k),pt([x+.009,y,u],'#f5ac70',k),
    pt([x+.023,y,u],c,k),pt([x+.45,y,u],c,k*.89),pt([x+.577,y,u],c,k*.76),pt([x+.58,y,u],'#6e3844',k)]
   const k=.68+.29*rnd(i+j*4)
   join(row(z,.67*k),row(z+.012,k),false)
   join(row(z+.012,k),row(t,k*.76),false)
   for(let s=0;s<5;s++){
    const xx=x+.06+.44*rnd(27*i+13*j+s),p=z+.11*(t-z)*s
    face(pt([xx,y+.002,p],'#622d39',1,0),pt([xx+.012,y+.002,p+.17*(t-z)],'#763337',1,.28),pt([xx+.015,y+.002,p+.48*(t-z)],'#ffbd83',1,0))
   }
   z=t
  }
 }
 for(const [x,z,r] of [[-11.88,66.9,.53],[-11.45,68.45,.49],[-10.8,67.6,.46],[-9.5,68.2,.55],[-8.28,69,.32],[-9.2,71.8,.52],[-16.1,68.35,.49],[-15.6,71.7,.46],[-12.3,74.6,.58],[-10.4,76,.64],[-8.55,73.2,.49],[-14.3,63.5,.46]]){
  const y=FL+.017
  pool(x,y,z,2.1*r,1.94*r,'#ffb449',.64)
  for(let i=0;i<10;i++){
   const a=i*tau/10
   const petal=(s,w,opacity)=>pt(radial(x,y+.001,z,r*s,a+w),'#ffe595',1,opacity)
   face(petal(.15,0,.42),petal(.58,-.24,.78),petal(.96,-.13,.58),petal(.98,.11,.58))
   face(petal(.15,0,.42),petal(.98,.11,.58),petal(.58,.24,.78))
  }
 }
 for(const [x,z,w,d] of [[GX,GZ,2.55,2.45],[-10.5,65,1.62,.98],[-9.7,70,1.22,1.02],[-8.2,70,.96,.78],[-13,70,2.55,1.58],[-15.7,76.8,1.6,1.3],[-11,73.6,1.72,1.72],[-17.0,62.35,1.2,1.1],[-13.4,62.35,1.2,1.1],[-9.8,62.35,1.2,1.1]]){
  pool(x,FL+.019,z,w,d,'#220f32',.87)
 }
 // ---- Walnut soffit at the entrance.
 put('box',-13,8.7,60.75,11.6,.3,.9,'#8c5a3a')
 put('box',-13,8.52,60.75,11.6,.03,.88,'#ffbd5c',0,0,0,true)
 for(let i=0;i<14;i++)put('stone',-18.5+i*.85,8.43,60.75+(i%2?.18:-.18),.065,.07,.065,'#ffe3a0',0,0,0,true)
 // The amber resonator hangs below the converging strips, its fluted
 // sound holes opening onto a luminous disc just behind the pierced face.
 turned(GX,0,GZ,48,[[0,8.972,'#ffd84d'],[2.06,8.972,'#ffc434'],[2.13,8.932,'#ff943d'],[2.21,8.985,'#a64042'],[2.26,9.08,'#6a2846'],[2.28,9.18,'#431c36']])
 turned(GX,0,GZ,48,[[2.07,8.93,'#ffba44',.022],[2.16,8.958,'#d45a36',.028],[2.22,9.02,'#7c2c44',.018]])
 for(const [ri,ro,n,y] of [[.24,.7,22,8.848],[.77,1.34,38,8.888],[1.42,2.08,56,8.928]]){
  turned(GX,y,GZ,n,[[ri-.08,.052,'#621f36'],[ri-.042,-.028,'#ff9e2b'],[ri,-.002,'#ffdf6e'],[ri+.014,.024,'#862e1b']])
  for(let i=0;i<n;i++){
   const k=.86+.15*sin(i*.72)
   const edge=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]]
   const ring=(hole,depth)=>edge.map(([u,v],j)=>{
    const t=j*PI/4-3*PI/4
    if(hole){u=.5+cos(t)*.42;v=.5+sin(t)*.31}
    return pt(radial(GX,y+depth,GZ,ri+u*(ro-ri),(i+v)*tau/n),depth?'#ffb020':hole?'#9c3b1c':j<3?'#cc6026':'#ffa844',k)
   })
   const rim=ring(true,0)
   join(ring(false,0),rim)
   join(rim,ring(true,.032))
  }
 }
 turned(GX,0,GZ,24,[[0,8.818,'#fff6bc'],[.13,8.828,'#ffad38'],[.21,8.856,'#96381c'],[.24,8.882,'#5f2030']])
 pool(GX,8.812,GZ,2.15,2.15,'#ffbc3b',.34,24)
 // Pleated absorbers fold out to the former batten line, with amber footlights and rising warm cove wash.
 for(let i=0;i<21;i++){
  const z=64.1+i*.7,h=8.58+.38*rnd(i)
  const peak=pt([-18.40,h,z-.06],'#ff9d58'),foot=pt([-18.40,6.24,z+.04],'#ffc24e')
  for(const s of [-1,1]){
   const base=pt([-18.76,6.17,z+s*.35],'#6e243a')
   const tip=pt([-18.76,h-.33+s*.14,z+s*.35],s===1?'#782a38':'#eb7c36')
   const mid=pt([-18.44,7.14,z],s===1?'#783344':'#c85932')
   face(base,tip,peak,mid)
   face(base,mid,foot)
   face(tip,peak,pt([-18.8,h+.05,z],'#4e213c'))
  }
  // Soft vertical amber backlight wash rising up each pleat
  face(pt([-18.42,6.26,z-.16],'#ffb842',1,.58),pt([-18.42,6.26,z+.16],'#ffb842',1,.58),pt([-18.42,7.55,z+.24],'#ff8832',1,0),pt([-18.42,7.55,z-.24],'#ff8832',1,0))
  pool(-18.32,FL+.018,z,.64,.48,'#ffa438',.88)
  put('box',-18.54,6.22,z,.14,.055,.16,'#5a2a3e')
  put('stone',-18.48,6.27,z,.082,.038,.11,'#ffe272',0,0,0,true)
 }
 put('box',-18.61,6.15,71.1,.39,.16,14.7,'#622845')
 // Layered strips of punched felt follow the rails north. Each cell has a
 // tapered octagonal aperture with 3D cutout depth and a glowing coral-gold hem.
 for(const [idx,X] of [-18.19,-16.84,-15.87,-13.24,-12.36,-10.71,-9.84,-8.98,-7.69].entries()){
  const indigo=idx%3===0
  for(let j=0;j<32;j++){
   const z=62.9+j*.5
   if(Math.hypot(X-GX,Math.max(0,Math.abs(z+.25-GZ)-.25))<2.38)continue
   const p=(u,v,c,off=0,dx=0)=>{
    const Z=z+.5*u,t=Z*1.66+idx*.72
    // Lift the scallops into a shallow pocket above the suspended turntable.
    const relief=Math.max(0,Math.min(1,(1.68-Math.abs(Z-68.7))*2,(1.86-Math.abs(X+10))*2))
    const low=(8.63+.18*sin(t)+.065*cos(2*t)+.055*sin(Z*.91))*(1-relief)+9.12*relief
    return pt([X+dx+.2*sin(t*.53)+v*.095,low+(9.18-low)*v+off,Z],c,.85+.14*cos(t))
   }
   const shade=indigo?'#5c4c96':'#a63a64',top=indigo?'#312154':'#521b42',holeIn=indigo?'#20143c':'#38102d'
   const border=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]]
   const ring=border.map(([u,v])=>p(u,v,v===1?top:shade))
   const hole=border.map((_,k)=>{
    const a=k*PI/4-3*PI/4
    return p(.5+.275*cos(a)*(1-.42*sin(a)),.49+.315*sin(a),k<3?shade:top)
   })
   const holeBack=border.map((_,k)=>{
    const a=k*PI/4-3*PI/4
    return p(.5+.275*cos(a)*(1-.42*sin(a)),.49+.315*sin(a),holeIn,0,.048)
   })
   join(ring,hole)
   join(hole,holeBack)
   // Sequenced cells sit inside the punched felt. Leave the tail of each wave dark.
   if(z>=66.9&&z<72.4&&idx!==2&&(idx<4||z>=70.4)){
    const step=(j+idx*2)%10
    if(step<7){
     const hue=['#ff9633','#ff692a','#ffc02a','#355aff','#46baff','#18e2cf','#7fff91'][step]
     const lens=(r,d)=>holeBack.map((_,k)=>{
      const a=k*PI/4-3*PI/4
      return p(.5+r*.275*cos(a)*(1-.42*sin(a)),.49+r*.315*sin(a),r===1?hue:k<4?'#fff9a9':hue,0,d)
     })
     const rim=lens(.74,.025)
     join(lens(1,.048),rim)
     for(let k=1;k<7;k++)face(rim[0],rim[k],rim[k+1])
    }
   }
   // Two-plane faceted peach-to-gold piping along the undulating lower crest
   face(p(0,0,'#f6766a'),p(1,0,'#f6766a'),p(1,0,'#ffb876',-.018,.012),p(0,0,'#ffb876',-.018,.012))
   face(p(0,0,'#ffb876',-.018,.012),p(1,0,'#ffb876',-.018,.012),p(1,0,'#ffe098',-.026,.042),p(0,0,'#ffe098',-.026,.042))
  }
 }
 // Warm recessed brass ceiling spotlights with soft halo rings between the wave baffles
 for(const x of [-17.24,-11.76,-8.24])for(let z=64;z<78.8;z+=2.45){
  put('post',x,8.986,z,.124,.064,.124,'#8b4836')
  put('band',x,8.952,z,.108,.108,.12,'#e29b4a',PI/2)
  put('post',x,8.944,z,.088,.02,.088,'#ffe39b',0,0,0,true)
  pool(x,8.938,z,.38,.38,'#ffd06e',.32,12)
 }

 // =====================================================================================================
 // Listening shells at the front glass: three ribbed cocoons open to the entrance, one per hero product.
 // Hoops taper to a closed back panel; each carries a felt bench, a hook with headphones at cart height, and the product's colours.
 // x centres -17.0, -13.4, -9.8; open front z 61.6, back panel z 63.1; aisles between shells 1.9 m, 1.7 m to the Rift plinth.
 // =====================================================================================================
 function shell(cx,accent,accent2,name,emblem){
  const ZF=61.6
  for(let i=0;i<6;i++){
   const t=i/5,W=1.8*(1-.32*t*t),H=2.0*(1-.34*t*t)
   // Keep the same rib radii above the floor. Full toruses here used to
   // project their lower halves through the Fossil Dig ceiling.
   const arch=Array.from({length:21},(_,k)=>{
    const a=k*PI/20
    return [cx+W*.5*cos(a),FL+.024+(H-.024)*sin(a),ZF+i*.27]
   })
   const c=i===0?accent:i%2?'#f0e0c6':'#d98f6a'
   wire(arch,.048,[c,i?'#ffc696':accent2,'#ffefd9',c,'#814459'])
   for(const s of [-1,1])put('box',cx+s*W*.5,FL+.06,ZF+i*.27,.12,.09,.13,'#b9774c')
  }
  put('half',cx,FL,ZF+1.5,1.2,1.3,.1,'#5a3a5c')
  put('half',cx,FL,ZF+1.44,1.0,1.1,.03,'#7a5078')
  // bench and felt mat
  put('round',cx,FL+.27,ZF+.9,.55,.22,.36,accent2)
  put('box',cx,FL+.012,ZF-.55,1.5,.02,.95,accent,0,0,0,false)
  put('box',cx,FL+.024,ZF-.55,1.36,.012,.81,accent2)
  // hook, headphones: leaf cups on one band, at 1.15 m
  put('post',cx,FL+1.12,ZF+1.36,.025,.12,.025,'#e9b76a',PI/2)
  put('band',cx,FL+1.25,ZF+1.28,.15,.17,.9,'#2b2036')
  for(const s of [-1,1])put('seed',cx+s*.15,FL+1.2,ZF+1.28,.055,.085,.05,accent,0,0,0,true)
  plate(cx,FL+.72,ZF+1.418,.8,.16,0,'shell-'+name,carved(name.toUpperCase(),'#5a3a5c','#ffe3a0','#2b1a2e'))
  // outside back: the product emblem in light
  emblem(cx,ZF+1.57)
 }
 // emblems on the backs of the shells (seen from inside the room), lit
 const embTaffy=(cx,z)=>{for(const [dx,dy,c] of [[-.3,0,PINK],[0,.15,YEL],[.3,0,AQUA]])put('seed',cx+dx,FL+.95+dy,z,.13,.13,.05,c,0,0,0,true);put('band',cx,FL+.98,z,.48,.28,.05,VIO,0,0,0,true)}
 const embRift=(cx,z)=>{for(const [dx,s] of [[-.34,.17],[0,.24],[.34,.17]]){put('dome',cx+dx,FL+.8,z,s,s*.5,s,'#58b043',-PI/2,0,0);put('band',cx+dx,FL+.8,z-.01,s,s,.4,LIME,0,0,0,true)}}
 const embEcho=(cx,z)=>{for(let i=0;i<14;i++){const th=.2+i*.5,r=.3*Math.exp(-.17*th);put('seed',cx+r*cos(th),FL+1.0+r*sin(th),z,.04+.35*r*.5,.04+.35*r*.5,.04,i<8?COB:TAN,0,0,0,true)}}
 shell(-17.0,PINK,'#ff9ccf','Taffy Circuit',embTaffy)
 shell(-13.4,LIME,'#9a6bd8','Rift',embRift)
 shell(-9.8,COB,TAN,'Echo Mix',embEcho)

  // =====================================================================================================
 // Noise Parade keys, reworked: seven flush bloom pads wind from the front glass to the Taffy Circuit pod (no piano). Pad radius 0.3.
 // =====================================================================================================
 {
  const PAD=[[-15.2,60.9,CORAL],[-16.0,63.2,YEL],[-16.8,65.5,LIME],[-17.1,67.8,AQUA],[-16.8,70.1,COB],[-16.4,72.4,AMETH],[-16.3,74.7,PINK]]
  PAD.forEach(([x,z,c],i)=>{
   pool(x,FL+.016,z,.46,.46,c,.32,12)
   turned(x,FL+.012,z,12,[[.325,0,'#5d2a49'],[.312,.018,'#e89c46'],[.296,.024,'#ffe39b'],[.275,.02,'#4a2f4f']])
   put('post',x,FL+.016,z,.29,.024,.29,'#f3e7cf')
   put('post',x,FL+.032,z,.23,.012,.23,'#4a2f4f')
   for(let k=0;k<6;k++){const a=k*tau/6+i*.5;put('seed',x+.15*cos(a),FL+.046,z+.15*sin(a),.088,.024,.054,c,0,a,0,true)}
   put('seed',x,FL+.052,z,.068,.032,.068,'#fff4c2',0,0,0,true)
   if(i<PAD.length-1){const [x2,z2]=PAD[i+1];for(const t of [.38,.5,.62])put('seed',x+(x2-x)*t,FL+.03,z+(z2-z)*t,.034,.014,.034,c,0,0,0,true)}
  })
 }

 // =====================================================================================================
 // PULSE GARDEN, room landmark (Studio #117 look: turquoise spring spine, beaded coral tendrils, hollow diamond hearts). Stock stays in High Orchard.
 // Not the A4 alcove lamp: this is a free-standing fountain tree. Round rug 3.8 m across, stone ring with eight floor drum pads, spine to 2.7 m,
 // two tiers of arched beaded tendrils that fall to 0.9 m, so the glowing curtain sits at cart-eye height. At (-14.0, 66.4).
 // =====================================================================================================
 // Room landmark. All the leaves, pearls and floating seeds below are
 // individually faceted parts of the same baked mesh as the architecture.
 {
  const A=(r,h,a)=>radial(GX,FL+h,GZ,r,a)
  const on=(r,h,a,c)=>pt(A(r,h,a),c)
  // Woven inlay and softly shaded bed under the switches.
  turned(GX,FL,GZ,48,[[1.89,.013,'#34233e'],[1.9,.028,'#5ea6be'],[1.86,.034,'#a4ebde'],[1.76,.034,'#72c9ce'],[1.755,.034,'#5a234c'],[1.58,.034,'#6e294c'],[1.57,.034,'#ff9874'],[1.53,.034,'#d35f53'],[1.26,.034,'#893a4a'],[0,.034,'#6f334c']])
  turned(GX,FL,GZ,24,[[1.32,.035,'#332139'],[1.335,.108,'#492b49'],[1.29,.14,'#915074'],[.89,.14,'#492947'],[.83,.14,'#22182a'],[.76,.37,'#205069'],[.68,.405,'#1a2d42'],[0,.405,'#17293b']])
  turned(GX,FL,GZ,32,[[.864,.14,'#132535',-.023],[.717,.375,'#3d6673',-.038],[.684,.403,'#213347',-.04]])
  turned(GX,FL,GZ,16,[[.69,.379,'#633742'],[.727,.409,'#ed9663'],[.717,.449,'#ffdcad'],[.66,.47,'#ffeedd'],[.54,.47,'#d69377'],[.51,.46,'#3a2a41'],[0,.46,'#194156']])
  for(let i=0;i<8;i++){
   const a=i*PI/4+.15,[x,y,z]=A(1.073,.14,a)
   turned(x,y,z,12,[[.208,.001,'#4f273c'],[.202,.025,'#cb6525'],[.19,.047,'#ffbd57'],[.176,.051,'#fff7be'],[.162,.048,'#78302a'],[.155,.052,'#a93137'],[.147,.072,'#ff6046'],[.132,.077,'#ffa07a'],[0,.08,'#fa4c42']])
   for(let k=0;k<7;k++){
    const [u,h,v]=radial(x,y+.079,z,k?.082:0,k*PI/3)
    turned(u,h,v,6,[[.018,0,'#ffb88a'],[.013,.003,'#e93839'],[0,.003,'#b42a34']])
   }
   // Chamfered brass bay divider ridge between adjacent drum pads
   const dv=a+PI/8
   face(on(.87,.142,dv-.012,'#8d4628'),on(.87,.142,dv+.012,'#8d4628'),on(1.27,.142,dv+.008,'#ffcf6e'),on(1.27,.142,dv-.008,'#ffcf6e'))
   for(let k=0;k<2+(i%2);k++){
    const t=a+PI/8+(k-1)*.055
    put('box',...A(1.09,.146,t),.095,.009,.02,'#ffd478',0,t,0,true)
    const s=a+(k-1)*.05
    face(on(.766,.318,s,'#ffac34'),on(.766,.318,s+.026,'#ffac34'),on(.735,.368,s+.026,'#ffffbc'),on(.735,.368,s,'#ffdd8a'))
   }
  }
  for(const a of [-.65,-.55]){
   const p=(w,h)=>[GX+1.364*cos(a)-w*sin(a),FL+h,GZ+1.364*sin(a)+w*cos(a)]
   put('box',...p(0,.078),.132,.09,.52,'#624056',0,a)
   put('box',...p(0,.122),.088,.02,.48,'#261732',0,a)
   put('box',...p(.02,.128),.118,.012,.042,'#e5a248',0,a)
   wire([p(-.24,.16),p(.18,.16)],.022,gold)
   put('box',...p(-.24,.148),.064,.104,.05,'#e58d34',0,a)
   turned(...p(.175,.173),8,[[0,-.068,'#132748'],[.066,-.026,'#125882'],[.066,.028,'#2cc4dc'],[0,.069,'#a8ffff']])
  }
  // Fluted stem and two real, continuous coils, interrupted at the diamonds.
  turned(GX,FL,GZ,24,[[.43,.46,'#0b2834',-.07],[.37,.56,'#2f8f96',-.08],[.265,.76,'#55c4c2',-.075],[.17,1.08,'#3fb0b4',-.045],[.19,1.37,'#1c5f70',-.04]])
  turned(GX,FL,GZ,20,[[.19,1.73,'#1c5f70',-.04],[.135,1.96,'#55c4c2',-.035],[.175,2.22,'#3fb0b4',-.04]])
  for(const [h,n,r,d] of [[.66,3.24,.33,.66],[1.76,3.32,.24,.42]]){
   const pts=Array.from({length:54},(_,i)=>A(r-(r-.12)*i/53,h+d*i/53,-1.7+n*tau*i/53))
   wire(pts,.01,['#23a5ac','#71fff6','#ebffff','#7afef1','#2bc5bd'])
  }
  for(const [h,w] of [[1.55,.4],[2.38,.35]]){
   const loop=(r,d,color)=>Array.from({length:4},(_,i)=>pt([GX+r*w*cos(i*PI/2),FL+h+.32*r*sin(i*PI/2),GZ+d],color))
   for(const s of [-1,1]){
    const rings=[loop(1,0,'#186375'),loop(.936,.12*s,'#a8fff6'),loop(.7,.17*s,'#27a6b0'),loop(.56,.15*s,'#e6ffff'),loop(.5,.1*s,'#3a2350')]
    for(let j=1;j<rings.length;j++)join(rings[j-1],rings[j])
    turned(GX,FL+h+s*.305,GZ,14,[[.112,-.034,'#7c3719'],[.128,-.024,'#ffb830'],[.124,.02,'#ffe474'],[.109,.031,'#a95819'],[0,.031,'#653231']])
   }
   turned(GX,FL+h,GZ,4,[[0,-.19,'#ff8c20'],[.13,0,'#ffffb4'],[0,.19,'#ff722e']],PI/4)
   for(const s of [-1,1]){
    pool(GX,FL+h+.015*s,GZ,.24,.24,'#ffbe38',.38,12)
    // the lit heart stands proud of the diamond on both faces
    const Z=GZ+.19*s,core=pt([GX,FL+h,Z+.045*s],'#fffbd0')
    const tips=[[0,.15],[.11,0],[0,-.15],[-.11,0]].map(([u,v],k)=>pt([GX+u,FL+h+v,Z],k%2?'#ffb02e':'#ff7a24'))
    for(let k=0;k<4;k++)face(tips[k],tips[(k+1)%4],core)
   }
  }
  // Folded blades; the hot ridge separates the lit and shaded halves.
  function leaf(r,h,a,l,lift){
   const p=(u,y,w,c)=>pt([GX+cos(a)*(r+u*l)-w*sin(a),FL+h+y,GZ+sin(a)*(r+u*l)+w*cos(a)],c)
   const base=p(0,0,0,'#133c4d'),ridge=p(.55,.115+lift*.56,0,'#c6fff7'),end=p(1,lift,0,'#62f8de')
   for(const s of [-1,1]){
    const edge=p(.55,.047+lift*.52,l*.27*s,s===1?'#106977':'#1fa4a6')
    face(base,edge,ridge)
    face(edge,end,ridge)
    face(base,edge,end)
   }
  }
  for(let i=0;i<10;i++){
   const a=.12+i*tau/10
   leaf(.08,2.52,a,.33+i%3*.038,.11+.085*sin(i*2.6))
  }
  for(let i=0;i<8;i++){
   const a=.12+i*tau/8
   leaf(.09,1.677,a+.2,.29+.07*(i%2),-.176+.025*sin(i*3))
   leaf(.22,.495,a,.34,-.023+.032*cos(4*i))
  }
  // Chiming seedlings nest in the roots, each with a vibrant faceted body,
  // tiny folded leaf collar, glossy glass eye and golden tuning-fork feelers.
  const seedCols=[['#d2eb36','#8ea620','#f5ff9e'],['#ff6c4a','#b33828','#ffb48c'],['#f54b7e','#9a224d','#ffa3be'],['#ffc238','#b8691c','#fff09a'],['#4de0bc','#1e7c72','#b8fff0']]
  for(const [i,a] of [-2.55,-1.92,-.84,-.13,1.55].entries()){
   const [x,y,z]=A(.44,.566+.045*(i%2),a)
   const [c,lo,hi]=seedCols[i%seedCols.length]
   turned(x,y,z,8,[[.069,-.1,'#3a3757'],[.098,-.024,lo],[.084,.051,c],[.026,.085,hi],[0,.085,c]])
   for(let k=0;k<4;k++){
    const la=a+k*PI/2+.3
    put('stone',x+cos(la)*.075,y-.06,z+sin(la)*.075,.052,.018,.026,k%2?'#22a09a':'#56e6c8',0,la,.35)
   }
   const eye=radial(x,y+.023,z,.086,a*.55-.65)
   put('round',...eye,.027,.031,.025,'#1b0e26')
   put('stone',eye[0]+.006,eye[1]+.014,eye[2]-.022,.009,.009,.009,'#fffbe0',0,0,0,true)
   const fork=(dx,dy)=>[x+dx+.25*dy*cos(a),y+.065+dy,z]
   wire([fork(0,0),fork(0,.054)],.009,gold)
   wire([fork(-.035,.112),fork(-.028,.062),fork(0,.045),fork(.029,.062),fork(.034,.112)],.009,gold)
  }
  // Alternate translucent-looking lozenges and gold spacers on silver
  // tendrils. One played note travels down the sunward filament.
  const gems=[['#a62246','#ff5e3a','#ffc68c'],['#98204c','#ff3e7a','#ffb0bc'],['#c85866','#ffb8b2','#fff9ea'],['#d2581e','#ffb628','#fff698']]
  function strand(a,R,end,top,i){
   const H=top?2.46:1.64,apex=top?.252:.16
   const at=t=>A(.077+(R-.077)*sin(t*1.48),H+apex*sin(t*PI)-(H-end)*t*t*t,a)
   const lit=top&&i===4
   const path=Array.from({length:15},(_,k)=>at(k/14))
   wire(path,top?.014:.011,lit?['#ff9857','#fff6ad','#fffff3','#ffcd63','#ff7660']:silver)
   wire([path[0],path[1],path[2]],top?.025:.019,gold)
   // Space beads by arc length so that they continue all the way down.
   const dist=[0]
   for(let k=1;k<path.length;k++)dist.push(dist[k-1]+Math.hypot(...path[k].map((x,j)=>x-path[k-1][j])))
   const point=d=>{
    const k=dist.findIndex(x=>x>=d)
    return at((k-1+(d-dist[k-1])/(dist[k]-dist[k-1]))/14)
   }
   const n=top?7:4
   for(let k=0;k<n;k++){
    const d=(k+.67)/n,sz=(top?.036:.03)+d*(top?.043:.021)
    const [lo,mid,hi]=lit&&k>=3?['#ff872a','#ffed6f','#ffffed']:gems[[0,2,1,0,3,2,1][(i*3+k)%7]]
    const [x,y,z]=point(dist[14]*d*.927)
    turned(x,y,z,7,[[0,-sz,lo],[sz*.87,-sz*.54,lo],[sz,sz*.22,mid],[sz*.62,sz*.79,hi],[0,sz,mid]],k*1.3)
    if(k<n-1){
     const p=point(dist[14]*(d+.5/n)*.927)
     turned(...p,6,[[0,-.025,'#783519'],[.024,0,'#ffb42c'],[0,.025,'#ffffb4']])
    }
   }
   const [x,y,z]=at(1),r=top?.086:.07
   turned(x,y,z,8,[[0,-r*1.88,'#ffd452'],[r*.97,-r*.7,'#fffbc4',-.017],[r,.064*r,'#fff8e0',-.023],[r*.39,r*.8,'#ffa278'],[0,r*.83,'#ffeac2']])
   turned(x,y,z,8,[[.05,r*.59,'#914620'],[.055,r*.78,'#ffc04f'],[.039,r*1.16,'#ffe682'],[0,r*1.16,'#965020']])
   for(let k=0;k<6;k++){
    const s=k*PI/3
    face(pt(radial(x,y+r*.63,z,.052,s),'#ffea87'),pt(radial(x,y+r*.63,z,.052,s+1),'#ffbf26'),pt(radial(x,y+r*.13,z,r*1.08,s+.5),'#ab4d17'))
   }
   // Soft warm lantern aura at each pendant bud tip (merged into lightWash, 0 draw calls)
   const gr=r*2.15
   for(const [dx,dz] of [[gr,0],[0,gr]]){
    face(pt([x-dx,y-r*.4,z-dz],'#ffd978',1,0),pt([x,y+r*.85,z],'#fff5b8',1,.34),pt([x+dx,y-r*.4,z+dz],'#ffd978',1,0),pt([x,y-r*2.2,z],'#ffb848',1,0))
   }
  }
  // Leave open sightlines to both resonators from the entrance.
  const crown=[[-2.54,1.22,.984],[-2.07,1.13,.88],[-1.85,1.026,.95],[-.94,1.05,1.084],[-.35,1.19,1.028],[.53,1.14,1.04],[1.31,1.057,.93],[2.27,1.115,1.027],[2.95,1.116,.876]]
  crown.forEach(([a,r,h],i)=>strand(a,r,h,true,i))
  for(const [i,a] of [-2.89,-2.34,-.49,.4,1.04,2.33].entries())strand(a,.75+.08*(i%2),.92+.153*(i%3),false,i)
  plate(GX,FL+.248,GZ-.855,.69,.102,0,'pg',carved('PULSE GARDEN','#234252','#ffe8d0','#1d3f44'))
  plate(GX,FL+.248,GZ+.855,.69,.102,PI,'pg',carved('PULSE GARDEN','#234252','#ffe8d0','#1d3f44'))
 }

 // =====================================================================================================
 // North Wall Acoustic Gallery (above L2/W, y 8.24..9.08, z 79.76):
 //   Glowcurl wheel echo (Studio #113, carved copper-gold resonator medallion) flanked by a warm backlit
 //   Acoustic Frequency Equalizer panel and a graduated brass Chime-Pipe rack. Clear of all L2/W shelving.
 // =====================================================================================================
 {
  const x=-14.4,y=Y1+2.66,z=79.78
  put('post',x,y,z,.51,.09,.51,'#53263d',PI/2)
  put('band',x,y,z-.05,.49,.49,.26,'#e49c42',0,0,0)
  put('post',x,y,z-.03,.45,.07,.45,'#6e4126',PI/2);put('post',x,y,z-.06,.41,.04,.41,'#3d1e2b',PI/2)
  for(let k=0;k<14;k++){const a=k*tau/14;put('round',x+cos(a)*.34,y+sin(a)*.34,z-.1,.068,.056,.032,'#3fb8b2',0,0,a)}
  for(let k=0;k<12;k++){const a=k*tau/12+.2;put('round',x+cos(a)*.22,y+sin(a)*.22,z-.11,.042,.052,.032,'#a8c43a',0,0,a)}
  for(let k=0;k<10;k++){const a=k*tau/10;put('spire',x+cos(a)*.08,y+sin(a)*.08,z-.12,.022,.11,.022,'#f0be4a',0,0,a-PI/2)}
  put('seed',x,y,z-.12,.058,.058,.034,'#ffe47e',0,0,0,true)
  face(pt([x-.64,y-.64,z-.01],'#ffaa38',1,0),pt([x+.64,y-.64,z-.01],'#ffaa38',1,0),pt([x+.64,y+.64,z-.01],'#ffd468',1,.35),pt([x-.64,y+.64,z-.01],'#ffd468',1,.35))
  // Framed Acoustic Frequency Equalizer display (right of Glowcurl wheel)
  const ex=-12.55,ey=Y1+2.58,ez=79.76
  put('box',ex,ey,ez,1.58,.64,.06,'#321d46')
  put('box',ex,ey,ez-.025,1.46,.52,.025,'#19122c')
  for(const dy of [-.3,.3])put('box',ex,ey+dy,ez-.035,1.6,.042,.045,'#d99342')
  for(const dx of [-.78,.78])put('box',ex+dx,ey,ez-.035,.042,.64,.045,'#d99342')
  const eqH=[.16,.38,.26,.44,.22,.14,.34,.46,.28,.19,.41,.31,.18,.29]
  eqH.forEach((hh,i)=>{
   const bx=ex-.62+i*.095
   put('box',bx,ey-.22+hh/2,ez-.046,.056,hh,.018,i%5===2?AQUA:i%4===0?'#ffb842':'#ffe86e',0,0,0,true)
  })
  put('box',ex,ey-.23,ez-.046,1.38,.018,.016,'#ff9e4a',0,0,0,true)
  // Backlit Brass Chime-Pipe acoustic rack (left of Glowcurl wheel)
  const cx=-16.45,cy=Y1+2.58,cz=79.76
  put('box',cx,cy,cz,1.38,.62,.06,'#3a1d44')
  put('box',cx,cy,cz-.024,1.26,.5,.02,'#241232')
  for(const dy of [-.29,.29])put('box',cx,cy+dy,cz-.035,1.4,.038,.045,'#c87b3e')
  for(let i=0;i<9;i++){
   const px=cx-.52+i*.13,ph=.22+.24*(.5+.5*sin(i*.9+.4))
   put('post',px,cy+.22-ph/2,cz-.052,.024,ph,.024,i%3===0?'#48c4ba':i%2?'#f0b24a':'#d9783e')
   put('seed',px,cy+.22-ph,cz-.052,.028,.02,.028,'#ffe694',0,0,0,true)
  }
  face(pt([cx-.66,cy-.28,cz-.038],'#ff9c38',1,.32),pt([cx+.66,cy-.28,cz-.038],'#ff9c38',1,.32),pt([cx+.66,cy+.28,cz-.038],'#ffd878',1,.14),pt([cx-.66,cy+.28,cz-.038],'#ffd878',1,.14))
 }

 // =====================================================================================================
 // RIFT ECHO DRUMS (Studio #67, rebuilt): three inset drums split from one stone. Leaf-membrane skins with lime ripples, an amethyst rim on the
 // centre drum, the wordmark carved into the split stone behind with lime light in the crack. No chrome, no script, nothing like the old lettering.
 // Station at (-10.5, 65.0), facing south. Plinth 1.8 x 0.8 m, x -11.4..-9.6, z 64.6..65.4, top y 6.58. West of the east run L2/E (x -8.2): 1.4 m aisle.
 // Drums tilt back 30 degrees so the skins face a cart at 1.03 m. Centre drum 0.56 m across (1.6x), flanks 0.40 m.
 // =====================================================================================================
 {
  const f=frame(-10.5,Y1,65.0,-PI/2)
  const STONE='#dcd4c6',DSTONE='#9d9491',SLAB='#c4bdd4'
  // Stepped architectural plinth with recessed dark-plum kick and chamfered cream counter lip
  f.part('box',0,.045,0,1.88,.09,.88,'#4e3e58')
  f.part('box',0,.11,0,1.84,.06,.84,DSTONE)
  f.part('box',0,.32,0,1.8,.48,.8,STONE)
  for(const s of [-1,1])f.part('box',s*.86,.32,.39,.1,.48,.05,'#ede6d9')
  f.part('box',0,.545,0,1.76,.024,.76,'#62526d')
  f.part('box',0,.572,0,1.84,.036,.84,'#f3ede1')
  f.part('box',0,.415,.402,1.62,.024,.008,LIME,0,0,true)
  sign('Echo Drums',...f.at(0,.24,.402),1.1,.16,STONE,f.ry,'#3a2f48')
  // the split stone behind: two faceted chamfered slabs leaning apart, a zigzag of lime light in the crack, one word cut across both halves
  for(const s of [-1,1]){
   f.part('box',s*.46,1.3,-.37,.84,1.44,.12,SLAB,-s*.045)
   f.part('box',s*.86,1.28,-.37,.08,1.24,.15,'#d9d2e6',-s*.045)
   f.part('stone',s*.49,2,-.37,.41,s<0?.21:.12,.06,SLAB)
   // Sculpted chamfered rock shoulder & angled crown bevel in baked mesh
   const ou=s*.89,inU=s*.09
   face(pt(f.at(ou,.62,-.31),'#dfd8ec'),pt(f.at(ou*.95,1.86,-.31),'#ede8f6'),pt(f.at(ou*1.04,1.76,-.43),'#7d7392'),pt(f.at(ou*1.04,.62,-.43),'#6a607e'))
   face(pt(f.at(ou*.95,1.86,-.31),'#ede8f6'),pt(f.at(s*.48,2.14,-.31),'#f4f0fa'),pt(f.at(s*.48,2.14,-.43),'#8d82a4'),pt(f.at(ou*1.04,1.76,-.43),'#7d7392'))
   face(pt(f.at(s*.48,2.14,-.31),'#f4f0fa'),pt(f.at(inU,2.04,-.31),'#d8ff72'),pt(f.at(inU,2.04,-.43),'#6a7c4a'),pt(f.at(s*.48,2.14,-.43),'#8d82a4'))
  }
  const crack=[[0,.62],[-.05,.97],[.06,1.22],[-.04,1.43],[.05,1.79],[-.025,2.02]]
  for(let i=1;i<crack.length;i++){
   const [u,h]=crack[i-1],[x,y]=crack[i]
   beam(f.at(u,h,-.305),f.at(x,y,-.305),.026,LIME,true)
   // Soft acid-lime glow spilling from the crack across the inner monolith bevels
   face(pt(f.at(u-.11,h,-.302),'#b6ff1f',1,0),pt(f.at(u,h,-.302),'#dcff66',1,.52),pt(f.at(x,y,-.302),'#dcff66',1,.52),pt(f.at(x-.11,y,-.302),'#b6ff1f',1,0))
   face(pt(f.at(u,h,-.302),'#dcff66',1,.52),pt(f.at(u+.11,h,-.302),'#b6ff1f',1,0),pt(f.at(x+.11,y,-.302),'#b6ff1f',1,0),pt(f.at(x,y,-.302),'#dcff66',1,.52))
  }
  // One whole word on the camera-side slab (the east slab leaves the frame at both eye heights), a bevelled italic cut with a lime under-glow,
  // and a bar-graph of lime pulses carved into the other slab so the crack still divides two finished faces.
  plate(...f.at(-.45,1.6,-.306),.8,.3,f.ry,'rift-word',(a,cw,ch)=>{
   a.font=`italic 900 ${Math.round(ch*.8)}px sans-serif`;a.textAlign='center';a.textBaseline='middle'
   const x=cw/2,y=ch/2+3,mw=cw*.92
   a.fillStyle=LIME;a.fillText('RIFT',x+7,y+9,mw)
   a.fillStyle='#fffdf0';a.fillText('RIFT',x-4,y-4,mw)
   const g=a.createLinearGradient(0,0,0,ch);g.addColorStop(0,'#5a4780');g.addColorStop(1,'#140d26')
   a.fillStyle=g;a.fillText('RIFT',x,y,mw)
   a.strokeStyle='#e8ff7a';a.lineWidth=2;a.strokeText('RIFT',x-1,y-1,mw)
  })
  plate(...f.at(.45,1.6,-.306),.56,.3,f.ry,'rift-bars',(a,cw,ch)=>{
   const hs=[.3,.55,.85,.5,1,.65,.35,.7,.4]
   hs.forEach((k,i)=>{const w=cw/hs.length,h=ch*.78*k
    a.fillStyle='#2a2040';a.fillRect(i*w+w*.2+4,ch*.9-h+4,w*.6,h)
    a.fillStyle=i%3===1?'#ff8ad8':LIME;a.fillRect(i*w+w*.2,ch*.9-h,w*.6,h)})
  })
  f.part('box',-.46,1.03,-.3,.7,.025,.006,DSTONE)
  f.part('box',.46,1.03,-.3,.7,.025,.006,DSTONE)
  // the one stone the drums are split from, then the drums on the 30 degree plane (exact count: 3 drums)
  f.part('stone',0,.6,-.12,.92,.1,.28,DSTONE)
  const y=f.plane(0,.62,.06,-.52)
  // Inset leaf membranes with sculpted polygonal stone cradle housings.
  // The three rings follow the bowl curvature, widening from black centre to violet and lime rims.
  const drum=(a,b,r,rim)=>{
   y.p('round',a,b,-.05,r+.06,.13,r+.06,'#887388',0,false,PI/2)
   // Faceted angular stone bezel collar cradling the drum bowl
   const collar=(rad,d,c)=>Array.from({length:10},(_,i)=>{
    const t=i*tau/10+.18
    return pt(y.P(a+rad*cos(t),b+rad*sin(t),d),c,.78+.18*sin(t))
   })
   join(collar(r*1.26,-.07,'#6e627e'),collar(r*1.16,.04,'#cbc4d8'))
   join(collar(r*1.16,.04,'#cbc4d8'),collar(r*1.06,.065,'#988da6'))
   const loop=(radius,d,c)=>Array.from({length:24},(_,i)=>{
    const t=i*tau/24
    return pt(y.P(a+r*radius*cos(t),b+r*radius*sin(t),d),c,.74+.21*sin(t)+.12*sin(3*t))
   })
   const profile=[[0,.083,'#100f20'],[.29,.087,'#111127'],[.32,.09,'#e5ff3d'],[.35,.092,'#3a3950'],[.53,.1,'#201f32'],[.56,.106,'#c4ff2e'],[.59,.108,'#49454b'],[.76,.117,'#41374d'],[.79,.12,'#dcff22'],[.82,.121,'#2d2136'],[.9,.124,'#100c1d'],[.95,.144,'#f5e4ff'],[1,.138,rim],[1.045,.118,rim],[1.055,.078,'#4b3658'],[1.08,-.014,'#302b40']]
   let prev
   for(const [radius,d,c] of profile){
    const next=loop(radius,d,c)
    if(prev)join(prev,next)
    prev=next
   }
  }
  drum(0,.32,.28,AMETH)
  drum(-.62,.2,.2,'#918194')
  drum(.62,.2,.2,'#918194')
  // Sculpted drumstick rack along the front lip, beyond the tilted drum faces.
  f.part('box',-.34,.598,.31,.72,.024,.18,'#4c3750')
  f.part('box',-.34,.606,.395,.72,.028,.018,'#d69b4e')
  for(let k=0;k<2;k++){
   const v=.27+k*.078
   wire([f.at(-.65,.635,v),f.at(-.04,.635,v)],.015,silver)
   wire([f.at(-.25,.635,v),f.at(-.03,.635,v)],.02,gold)
   f.part('round',-.668,.636,v,.046,.043,.043,LIME)
   f.part('seed',-.668,.658,v,.018,.012,.018,'#eaff8a',0,0,true)
   for(const u of [-.49,-.12])f.part('box',u,.607,v,.042,.052,.075,'#5b4558')
  }
  y.p('box',-.34,.24,-.02,.03,.52,.08,LIME,0,true)
  y.p('box',.34,.24,-.02,.03,.52,.08,LIME,0,true)
  // Tiny brass tuning fork & glowing lime rhythm-stone on the front-right counter corner
  f.part('box',.76,.606,.28,.12,.032,.1,'#3a2848')
  wire([f.at(.76,.62,.28),f.at(.76,.69,.28)],.009,gold)
  wire([f.at(.73,.77,.28),f.at(.735,.7,.28),f.at(.76,.685,.28),f.at(.785,.7,.28),f.at(.79,.77,.28)],.009,gold)
  f.part('stone',.62,.615,.28,.055,.04,.045,'#5e347a')
  f.part('seed',.62,.636,.28,.032,.012,.026,LIME,0,0,true)
  // snap-on dock for Echo Mix on the front right of the plinth, with a mini shell snapped in
  f.part('post',.62,.3,.405,.1,.03,.1,'#8a8aa8',0,PI/2)
  f.part('band',.62,.3,.425,.1,.1,.3,COB,0,0,true)
  const dk=f.plane(.62,.3,.43,0)
  spiralShell(dk,0,0,.01,.5)
 }

 // =====================================================================================================
 // Echo Pulse. Cut profiles in the local face plane, including countersunk
 // speaker cones and radial highlights. All use the room's two colour batches.
 const inkPulse='#211132',brassPulse='#ffad47',ivoryPulse='#fff3cf'
 const sequence=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,tau*i/n))
 function press(P,x,y,N,rows){
  let prev
  for(const [r,z,c] of rows){
   const ring=sequence(N,(i,a)=>pt(P(x+r*cos(a),y+r*sin(a),z),typeof c==='string'?c:c[i%c.length],.83+.17*sin(a+.5)))
   if(prev)for(let i=0;i<N;i++){
    const j=(i+1)%N
    if(r)face(prev[i],prev[j],ring[j],ring[i])
    else face(prev[i],prev[j],ring[i])
   }
   prev=ring
  }
 }
 function enamel(P,poly,back,front,c,edge){
  const a=poly.map(([x,y])=>pt(P(x,y,back),inkPulse))
  const b=poly.map(([x,y])=>pt(P(x,y,front-.013),edge))
  const d=poly.map(([x,y])=>pt(P(.95*x,.95*y,front),c,.84+.58*y))
  join(a,b);join(b,d)
  for(let i=1;i<a.length-1;i++){
   face(a[0],a[i],a[i+1]); face(d[0],d[i],d[i+1])
  }
 }
 // A needle riding a rippled 45, viewed from below. The approved drum
 // artwork remains planar in the centre, free of the bent outer grooves.
 {
  const f=frame(-10,8.705,68.78,-1.95),tilt=1.106,disc=f.plane(0,0,0,tilt),P=disc.P
  const plum='#301044',ruby='#e51f3e',rose='#ff867d',mint='#26efdb'
  const vinyl=(r,h,c)=>sequence(48,(i,a)=>{
   const b=Math.max(0,(r-.46)/.46),flare=b*b*Math.max(0,cos(a-.35))
   const sheen=Math.pow(Math.max(0,cos(6*a-.7)),5)
   const col=c||(['#cd47ff','#28cda7','#2958d7'][Math.floor(i/8)%3])
   return pt(P(r*cos(a),r*sin(a)+flare*.045,h+.085*flare),col,c?.87+.2*sin(3*a):.074+.78*sheen)
  })
  let prev=vinyl(.462,.004,brassPulse)
  for(const [r,h,c] of [[.49,.003,plum],[.529,.01],[.54,.008,plum],[.62,.01],[.628,.012,'#461074'],[.707,.008],[.716,.008,plum],[.816,.009],[.835,.007,'#301347'],[.869,.012],[.88,.018,ruby],[.912,.012,rose],[.919,-.021,ruby],[.91,-.053,'#780f37'],[.816,-.057,plum],[.18,-.063,'#471450'],[.18,-.091,brassPulse],[.017,-.091,'#733453']]){
   const ring=vinyl(r,h,c)
   join(prev,ring);prev=ring
  }
  press(P,0,0,40,[[.493,.004,'#854320'],[.476,.023,'#ffd578'],[.451,.021,'#7e391f'],[0,.016,'#471e33']])
  iplate(f,disc,tilt,0,0,.026,.94,.94,echoDrum)
  for(const [x,y,c] of [[-.26,.015,'#ff8326'],[.171,.195,mint],[.095,-.21,'#ff70ed']]){
   press(P,x,y,10,[[.032,.026,c],[.023,.045,ivoryPulse],[0,.054,'#ffffff']])
  }
  const pivot=P(.69,.43,.11)
  wire([pivot,P(.83,.38,.15),P(.89,.22,.15),P(.61,-.14,.146),P(.54,-.35,.133),P(.4,-.405,.14)],.046,gold)
  for(const [x,y] of [[.69,.43],[.4,-.405]])press(P,x,y,8,[[.066,.017,'#844425'],[.069,.144,brassPulse],[.044,.171,ivoryPulse],[0,.183,mint]])
  wire([P(.4,-.405,.14),P(.36,-.455,.107)],.034,silver)
  press(P,.36,-.455,6,[[.034,.106,'#ffa5ff'],[0,.015,'#6bfbff']])
  // The mounts seat on the back of the sloped record.
  for(const [u,v] of [[0,0],[-.46,-.27],[.48,-.32]]){
   const [x,y,z]=f.at(u,0,v)
   turned(x,y,z,8,[[.046,.5*v,'#a54724'],[.037,.412,brassPulse],[.11,.431,'#9f4928'],[.105,.47,'#f9c675']])
  }
  for(const side of [-1,1]){
   const large=side<0,X=large?-11.03:-8.86,Z=large?68.99:68.72,Y=large?8.53:8.48
   const cab=frame(X,Y,Z,large?-1.79:-2.35),box=cab.plane(0,0,0,.29)
   const rot=large?-.135:-.175,S=large?1:.77
   const C=(x,y,z)=>box.P((x*cos(rot)-y*sin(rot))*S,(y*cos(rot)+x*sin(rot))*S,z*S)
   const axle=large?-.095:.09
   const [ax,,az]=cab.at(axle,0,-.055)
   turned(ax,Y,az,8,[[.102,.115,'#673044'],[.088,.198,'#ffd36b'],[.022,.211,'#843519'],[.022,9.12-Y,brassPulse],[.102,9.138-Y,'#ffbd57'],[.102,9.19-Y,'#773237']])
   wire([cab.at(-.17*side,0,-.1),f.at(.53*side,-.192,-.19),f.at(.3*side,0,-.07)],.046,gold)
   const records=large?[[.276,'#ff7120'],[.405,mint],[.504,ruby]]:[[.301,'#ff5122'],[.43,'#d153ff']]
   for(const [h,col] of records){
    const R=large?.183:.159
    turned(ax,Y+h,az,14,[[.039,.022,'#5e212d'],[.039,-.026,'#ffd591'],[.078,-.026,brassPulse],[R,-.019,col,.008],[R,.011,col],[R-.012,.024,'#ffe9a5'],[.039,.022,col]])
   }
   enamel(C,[[-.35,-.08],[-.37,.107],[-.253,.224],[.224,.23],[.34,.106],[.329,-.21],[-.228,-.224]],-.126,.072,'#53264b','#e78549')
   for(let i=0;i<4;i++){
    const y=-.093+i*.055
    wire([C(side*.324,y,-.11),C(side*.35,y,.044)],.013,gold)
   }
   if(large){
    for(const [x,y,r] of [[-.153,.068,.154],[.137,.052,.126]]){
     press(C,x,y,14,[[r,.072,inkPulse],[r,.114,'#ed9449'],[r*.89,.123,'#ffe592'],[r*.81,.108,'#093b59'],[r*.68,.113,mint],[r*.39,.082,'#067c89'],[r*.34,.127,'#082c40'],[0,.149,'#031832']])
     press(C,x-.017,y+.021,6,[[.015,.146,'#7eeaff'],[0,.153,ivoryPulse]])
    }
    // Wide scalloped piano grin with raised black accidentals.
    for(let i=0;i<7;i++){
     const x=(i-3)*.062,y=-.186+1.13*x*x
     const a=(u,v,c)=>pt(C(x+u,y+v+2*x*u,.098),c)
     face(a(-.03,0,'#ffba70'),a(.03,0,'#ffba70'),a(.028,.095,ivoryPulse),a(-.028,.095,ivoryPulse))
     if(i!==2&&i<6)wire([C(x+.03,y+.054,.111),C(x+.03,y+.098,.111)],.012,[inkPulse,inkPulse,'#492c41',inkPulse])
    }
   }else{
    press(C,-.035,-.047,14,[[.157,.072,inkPulse],[.165,.117,'#9b204b'],[.158,.18,'#fd4087'],[.128,.206,'#ff9eaf'],[.079,.16,'#fa1a77'],[.052,.084,'#650733'],[0,.08,'#280d35']])
    for(const s of [-1,1]){
     const x=-.035+s*.124
     wire([C(x-.085,.133,.093),C(x,.179,.109),C(x+.085,.14,.093)],.028,silver)
     press(C,x,.105,8,[[.038,.072,inkPulse],[.03,.119,brassPulse],[0,.126,'#ffffae']])
    }
   }
   for(const x of [-.251,.253])press(C,x,-.14,6,[[.019,.071,'#b9692d'],[0,.101,ivoryPulse]])
  }
 }
 // Turbine, nova, spiral, folding pod and the two wired demo variants.
 // The loose editions and the small reliefs on their matching cartons
 // share the same headband silhouette and cup profile at different scales.
 const phones=[
  ['#65fed3','#ff4a39','#ffbf72','#714951'],['#3844a4','#263db2','#ffe95b','#23365c'],
  ['#ffa668','#ff6c9d','#fff6d9','#ab315e'],['#ccfc43','#c7eb27','#faffb4','#443655'],
  ['#ff9122','#f65519','#ffe258','#29182c'],['#f0f6ff','#3855ed','#fffbee','#292255']
 ]
 function headSet(origin,id,k,relief=false){
  const [band,cup,glint,pad]=phones[id]
  const P=(x,y,z)=>origin(x*k,y*k*(id===3?.71:1),z*k*(relief?.21:1))
  const arch=(v,r)=>sequence(relief?7:11,i=>{
   const a=PI*i/(relief?6:10)
   return P(.128*cos(a),.045+r*sin(a),v)
  })
  wire(arch(0,.266),k*.017,[pad,band,ivoryPulse,band])
  if(id===0&&!relief)wire(arch(-.048,.251),.011*k,[band,'#e7fff7',band,'#249d8b'])
  for(const side of [-1,1]){
   const x=side*.112
   wire([P(x,.011,0),P(side*.129,.066,0),P(side*.119,.132,0)],k*.014,[cup,glint,band,pad])
   if(id===2&&!relief)for(let j=0;j<3;j++)wire([P(x-.013,.083+j*.022,.01),P(x+.025,.083+j*.022,.01)],k*.007,gold)
   const shell=relief?[[.078,-.012,pad],[.068,.052,cup],[0,.07,glint]]:
    [[.055,-.064,pad],[.079,-.022,pad],[.082,.016,cup],[.073,.06,glint],[.07,.064,cup],[.044,.073,cup],[0,.078,pad]]
   press(P,x,0,relief?7:10,shell)
   if(!relief)press(P,x,0,8,[[.055,-.064,pad],[.041,-.071,'#312442'],[0,-.047,inkPulse]])
   if(!relief&&id<2){
    for(let i=0;i<10;i++){
     const a=tau*i/10,r=id===1&&i%2===0?.091:.064
     const v=(a,r,c)=>pt(P(x+r*cos(a),r*sin(a),.087-.18*r),c)
     face(v(a,.008,glint),v(a+.16,r,glint),v(a+.53,r,id?COB:'#c81f30'))
    }
   }else if(!relief&&id===2){
    wire(sequence(15,i=>P(x+.004*i*cos(i*.74),.004*i*sin(i*.74),.082)),.005*k,[glint,ivoryPulse,glint])
   }else if(!relief)press(P,x,0,8,[[.042,.078,glint],[.03,.082,cup],[0,.086,band]])
  }
 }
 // Recessed cubbies under the display tops, with a short run of
 // staggered cartons and a folded two-colour groove wrapping the front and west side cheek.
 function sampleShelf(f,W,H,D){
  pool(...f.at(0,.102,D*.52),W*.76,.45,'#ff7c2a',.53)
  for(const side of [-1,1]){
   f.part('box',0,H-.017,side*D*.502,W+.014,.029,.019,'#ffe6b9')
   f.part('box',0,.146,side*D*.52,W+.024,.014,.012,'#ffac82',0,0,true)
   f.part('box',side*.5*W,.149,0,.03,.026,D+.04,'#ffa169')
  }
  const v=D/2
  f.part('box',0,H/2,-.138,W,H,D-.276,'#ded3e5')
  f.part('box',0,.055,0,W+.046,.11,D+.032,'#6c557e')
  f.part('box',0,.128,0,W+.028,.12,D+.017,'#9d8ea9')
  f.part('box',0,.196,0,W+.012,.042,D,'#ffe1c5')
  f.part('box',0,H-.094,0,W,.188,D,'#eee1ed')
  f.part('box',0,H-.184,v-.14,W-.26,.014,.024,'#ffe4a2',0,0,true)
  for(const s of [-1,1])f.part('box',s*(W*.5-.063),H/2,v-.141,.126,H-.01,.282,'#f5dfd1')
  f.part('box',0,H*.5,v-.269,W-.178,H-.255,.012,'#3c264c')
  for(let i=0;i<3;i++){
   const u=(i-1)*W*.209,w=W*.192,h=(H-.42)*[.66,.87,.74][i],depth=v-.104-.017*i
   f.part('box',u,.219+h/2,depth,w,h,.143,['#f59939','#485598','#8a4185'][i])
   f.part('box',u,.217+h,depth,w+.006,.024,.148,['#ffcf78','#7cb2ff','#f292cf'][i])
   for(let j=-1;j<=1;j++)f.part('box',u+j*w*.185,.224+h/2,depth+.074,w*.075,h*(j?.24:.49),.007,'#ffd472',0,0,true)
  }
  for(const [i,c] of [TAN,COB].entries()){
   const path=[[-.5,.41],[-.39,.32],[-.34,.32],[-.26,.12],[-.15,.076],[.48,.074]]
   const line=shift=>path.map(([u,d])=>pt(f.at(u*W,H-d*H-shift,v+.004+i*.001),c))
   join(line(i*.051),line(i*.051+.047),false)
   // Wrap the bold tangerine & cobalt acoustic wave groove seamlessly onto the camera-facing west cheek
   const spath=[[1,.41],[.62,.48],[.3,.28],[-.1,.28],[-.55,.46],[-.95,.36]]
   const sline=shift=>spath.map(([sv,d])=>pt(f.at(-W*.5-.005-i*.001,H-d*H-shift,sv*v),c))
   join(sline(i*.051),sline(i*.051+.047),false)
  }
 }
 // ECHO MIX (Studio #65, redrawn): keep the charcoal hanging card, the blister and the sound-wave shoulder. The device is now a palm-sized spiral
 // shell with one dial that snaps onto RIFT and the Pixel Pod. The old dial badge, three bars, meter and lead are gone.
 // Station at (-9.7, 70.0), facing south. Plinth 1.1 x 0.8 m (x -10.25..-9.15, z 69.6..70.4), 1.25 m east of the island L2/I.
 // =====================================================================================================
 {
  const f=frame(-9.7,Y1,70.0,-PI/2)
  const CH='#232634'
  sampleShelf(f,1.1,.8,.8)
  f.part('box',0,.808,0,1.14,.032,.84,'#f8f4fc')
  sign('Echo Mix',...f.at(.158,.698,.415),.608,.092,'#e1dcec',f.ry,'#232634')
  // card and sculpted wave shoulder
  f.part('box',0,1.3,-.33,1.1,1.0,.04,'#1b1d28')
  const WAVE=[.04,.1,.05,.14,.08,.03,.09,.15,.06,.11,.04]
  WAVE.forEach((hh,i)=>{
   const u=-.5+i*.1
   f.part('box',u,1.8+hh/2,-.33,.1,hh,.04,'#1b1d28')
   f.part('box',u,1.8+hh+.006,-.31,.1,.016,.014,u<0?COB:TAN,0,0,true)
  })
  f.part('box',0,1.74,-.305,.2,.05,.012,'#3a3f52')
  plate(...f.at(0,1.58,-.308),.96,.26,f.ry,'echo-head',(a,cw,ch)=>{
   a.fillStyle=CH;a.fillRect(0,0,cw,ch)
   spiralInk(a,ch*.52,ch*.5,ch*.34,ch*.075)
   a.fillStyle='#fff2ce';a.font=`900 ${Math.round(ch*.64)}px sans-serif`;a.textAlign='left';a.textBaseline='middle'
   a.fillText('ECHO MIX',ch*1.06,ch*.52,cw-ch*1.15)
  })
  // clear blister: a pale rounded frame round the shell
  for(const [u,h,w,hh] of [[0,.84,.7,.025],[0,1.4,.7,.025],[-.35,1.12,.025,.58],[.35,1.12,.025,.58]])f.part('box',u,h,-.27,w,hh,.03,'#bfe6f2')
  for(const [u,h] of [[-.33,.86],[.33,.86],[-.33,1.38],[.33,1.38]])f.part('seed',u,h,-.27,.045,.045,.03,'#bfe6f2')
  // the shell, leaning back, in a low cradle
  f.part('post',0,.835,-.12,.2,.04,.2,'#8d99a8')
  const d=f.plane(0,1.1,-.14,-.3)
  spiralShell(d,0,0,.03,1.15)
  // A tilted synth bank below the original shell (exact count: 8 color-coded pads).
  // Beveled side cheeks, glowing jog-dial bezel, recessed meter, coiled patch lead and sculpted alien headphones.
  const deck=f.plane(-.035,.939,.177,-.876)
  deck.p('box',0,0,0,.67,.345,.068,'#6c4c6e')
  for(const s of [-1,1])deck.p('box',s*.344,0,.008,.026,.356,.082,'#462d4e')
  deck.p('box',0,0,.036,.64,.316,.012,'#1e1b35')
  // Silver rotary jog-dial with glowing aqua collar and brass indicator cap
  deck.p('post',-.197,.005,.057,.086,.055,.086,'#98a0ae',0,false,PI/2)
  deck.p('post',-.197,.005,.09,.067,.018,.067,'#e4e7e5',0,false,PI/2)
  deck.p('box',-.197,.045,.105,.014,.041,.01,'#ff8a1f',0,true)
  const pads=[PINK,COB,YEL,AQUA,CORAL,LIME,TAN,AMETH]
  for(let i=0;i<8;i++){
   const a=-.044+.094*(i%4),b=-.087+.087*(i>>2)
   deck.p('box',a,b,.051,.083,.075,.036,pads[i])
   deck.p('box',a,b,.071,.075,.059,.008,pads[i],0,true)
  }
  deck.p('box',.045,.092,.044,.255,.074,.012,'#121024')
  for(let i=0;i<5;i++)deck.p('box',-.047+i*.044,.088,.053,.027,.033+i*.012,.011,i<3?AQUA:TAN,0,true)
  // Coiled/looped neon patch cable with gold jack collars
  deck.p('post',.233,.088,.06,.02,.03,.02,'#e2a23c',0,false,PI/2)
  wire([deck.P(.233,.088,.071),f.at(.25,1.08,.11),f.at(.30,1.17,.08),f.at(.42,1.24,.02),f.at(.45,1.16,-.17),f.at(.42,1.1,-.292)],.015,['#fcd039','#d6ff38','#ffffc2','#d58528'])
  // Both earpieces hang from the original bridge, outside the shell.
  for(const side of [-1,1]){
   const u=side*.343
   wire([f.at(u,1.398,-.27),f.at(u,1.398,-.064),f.at(u,1.428,-.055)],.018,gold)
   const pair=frame(...f.at(u,1.126,-.114),side<0?-1.91:-1.64)
   headSet(pair.at,side<0?4:5,.84)
   const curl=sequence(25,(i)=>f.at(u+side*.101+.023*cos(i*1.09),1.052-.193*i/24,-.097+.022*sin(i*1.09)))
   wire([...curl,f.at(u+side*.079,.837,.023),f.at(u+side*.052,.835,.076)],.009,side<0?gold:['#132399','#29d6ff','#94ffff','#1548ce'])
  }
  // Mirror-polished platter sectors, small gain switches, trim and a bright pressed pad.
  press(deck.P,-.197,.005,20,[[.097,.048,'#faad3a'],[.098,.054,'#9cdbff'],[.085,.08,inkPulse],[.073,.098,['#657298','#dde0ea','#fff8f1','#929acc','#72738a']],[0,.102,'#fffaf0']])
  for(let i=0;i<3;i++){
   const x=-.244+i*.042
   press(deck.P,x,-.119,6,[[.016,.042,'#87503d'],[.012,.056,ivoryPulse],[0,.061,ivoryPulse]])
   wire([deck.P(x,-.119,.054),deck.P(x,-.116+i*.006,.089)],.006,silver)
  }
  for(const side of [-1,1])wire([deck.P(side*.332,-.168,.054),deck.P(side*.332,.167,.054)],.007,gold)
  const tap=deck.P(.238,-.087,.076)
  deck.p('box',.238,-.087,.077,.064,.047,.004,'#91ffff',0,true)
  pool(...f.at(.2,.825,.26),.183,.19,'#26fff5',.55)
  // A three-eyed music fan perched on the outer corner of the demo.
  // The final joint shares its coordinates with the front right pad.
  const fan=frame(-9.184,Y1,69.957,-2.12),A=fan.at
  const citrus=['#cc3b31','#ff922a','#ffda41','#ffaa2b','#cb4422']
  turned(...A(-.062,.817,-.027),10,[[.09,0,'#202039'],[.126,.075,'#08646b'],[.137,.107,'#164256'],[.143,.115,'#168c8b'],[.14,.173,'#06455b'],[.147,.182,'#25a1a3'],[.149,.24,'#0b405b'],[.166,.278,'#208889'],[.134,.325,'#124354'],[.072,.374,'#072f42']])
  wire([A(-.068,.855,.074),A(-.056,1.039,.127),A(-.119,1.15,.099)],.012,gold)
  press(A,.013,1.056,9,[[.048,.105,brassPulse],[.037,.124,inkPulse],[.023,.127,brassPulse],[0,.129,'#b04722']])
  wire([A(-.17,1.075,.014),A(-.218,1.123,.166),A(-.174,1.108,.262)],.057,['#0f2638','#286576','#34a788','#034055'])
  const palm=A(-.174,1.105,.268)
  wire([palm,A(-.137,1.059,.314),tap],.028,citrus)
  put('round',...palm,.065,.058,.054,'#ff9a24')
  put('stone',...tap,.026,.022,.024,'#9bff91',0,0,0,true)
  wire([A(.053,1.094,.007),A(.196,1.088,.084),A(.227,1.265,.044)],.047,['#10233d','#25818e','#0a4c6b','#104b51'])
  turned(...A(0,1.352,0),14,[[0,-.19,'#b92732'],[.139,-.153,'#f6552f'],[.207,-.075,'#ff7724'],[.225,.038,'#ffac23'],[.192,.132,'#ffca32'],[.127,.176,'#ffe750'],[0,.198,'#fff3a2']])
  // A tilted brow, cheek dimples and a curved open mouth.
  for(const i of [-1,0,1]){
   const x=i*.117,y=1.39+.036*i-.024*i*i,z=i?.19:.226
   press(A,x,y,10,[[.058,z-.041,'#e26820'],[.054,z+.003,'#ffdd84'],[.047,z+.017,'#951665'],[.04,z+.03,'#3b0d52'],[0,z+.041,'#160829']])
   fan.part('stone',x-.015,y+.017,z+.038,.014,.014,.008,'#fffbe0',0,0,true)
  }
  const grin=(x,y,c)=>pt(A(x,1.306+y+.28*x,.217-1.45*x*x),c)
  const smile=sequence(8,i=>.108*(2*i/7-1))
  const arc=(h,c)=>smile.map(x=>grin(x,h+.046*(x/.108)**2,c))
  join(arc(.008,inkPulse),arc(-.037,'#620b37'),false)
  join(arc(-.037,'#ff4372'),arc(-.065,'#ff797e'),false)
  for(const side of [-1,1]){
   const u=-.059+side*.048
   wire([A(u,1.5,.077),A(u-.035,1.596,.106),A(u-.088,1.668,.116)],.011,gold)
   fan.part('stone',u-.088,1.668,.116,.024,.036,.025,side<0?PINK:YEL,.42,0,true)
   press(A,side*.212,1.328+side*.048,10,[[.087,-.058,'#072536'],[.102,.005,'#132238'],[.089,.076,'#eee0ff'],[.074,.104,COB],[.06,.122,'#515597'],[0,.126,'#99dcff']])
  }
  wire(sequence(13,i=>A(.236*cos(i*PI/12),1.355+.235*sin(i*PI/12)+.042*cos(i*PI/12),-.03)),.025,silver)
  wire([A(.227,1.245,.047),A(.239,1.307,.135),A(.213,1.365,.148)],.033,citrus)
  fan.part('stone',.229,1.32,.132,.058,.062,.045,'#ffae28',0,0,true)
  // Tiny front-left counter shelf story: brass tuning fork, translucent aqua sound-vial & colorful wave tent card
  f.part('box',-.44,.836,.27,.11,.028,.085,'#35234a')
  wire([f.at(-.465,.85,.27),f.at(-.465,.905,.27)],.007,gold)
  wire([f.at(-.488,.965,.27),f.at(-.484,.912,.27),f.at(-.465,.902,.27),f.at(-.446,.912,.27),f.at(-.442,.965,.27)],.007,gold)
  f.part('post',-.412,.878,.27,.02,.066,.02,AQUA,0,0,true)
  f.part('post',-.412,.916,.27,.022,.014,.022,'#e5a244')
  const ec=f.plane(-.29,.868,.33,-.24)
  ec.p('box',0,0,0,.12,.09,.014,'#271f3c')
  ec.p('box',0,.016,.009,.09,.022,.006,TAN,0,true)
  ec.p('box',0,-.012,.009,.09,.016,.006,AQUA,0,true)
  // snap-on dock on the plinth top with its cobalt ring, and two short motion ticks
  f.part('post',.4,.826,.2,.1,.02,.1,'#8a8aa8')
  f.part('band',.4,.84,.2,.1,.1,.3,COB,0,PI/2,true)
  f.part('box',.27,.9,.2,.012,.07,.012,YEL,.5,0,true)
  f.part('box',.5,.9,.2,.012,.07,.012,YEL,-.5,0,true)
 }

 // =====================================================================================================
 // TAFFY CIRCUIT PIXEL POD (Products #77, name still open against Studio #66): the kids' hero. Coral arched shell, iridescent rim round a black pixel
 // screen, lime cross pad, blue dial, one clear bead loop with a fourth bead about to slide on. New: plump candy-tube wordmark on the backdrop,
 // the #79 charging disc on the plinth, an Echo Mix snap socket on the pod's east side with a mini shell docked.
 // Station at (-15.7, 76.8), facing south: backdrop panel 1.89 m south of the north run L2/W (z 79.05), 1.8 m clear of the felt fins (x -18.41).
 // =====================================================================================================
 {
  const f=frame(-15.7,Y1,76.8,-PI/2),ink='#240f31',cream='#ffefc2'
  const beats=['#ff318e','#ffc711','#17efff','#ca59ff']
  const vertex=(x,h,v,c,k=1,a=1)=>pt(f.at(x,h,v),c,k,a)
  const line=(p,r,c=gold)=>wire(p.map(b=>f.at(...b)),r,c)
  const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*tau/n,i))
  const tile=(x,y,v,w,h,c,top=c)=>{
   const p=(i,j)=>vertex(x+i*w*.5,y+j*h*.5,v,j>0?top:c)
   face(p(-1,-1),p(1,-1),p(1,1),p(-1,1))
  }
  const sideTile=(u,y,v,d,h,c,top=c)=>{
   const p=(i,j)=>vertex(u,y+j*h*.5,v+i*d*.5,j>0?top:c)
   face(p(-1,-1),p(1,-1),p(1,1),p(-1,1))
  }
  // Stacked contours in the panel plane. Sloping shoulders catch a peach
  // bounce from below and a cooler, very narrow highlight on top.
  function relief(x,y,path,layers){
   let last
   for(const [s,v,c] of layers){
    const ring=path.map(([u,h])=>vertex(x+s*u,y+s*h,v,c,.84+.18*sin(Math.atan2(h,u)-.42)))
    if(last)join(last,ring)
    else for(let i=1;i<ring.length-1;i++)face(ring[0],ring[i],ring[i+1])
    last=ring
   }
   for(let i=1;i<last.length-1;i++)face(last[0],last[i],last[i+1])
  }
  const cut=(w,h,r)=>[[-w+r,-h],[w-r,-h],[w,-h+r],[w,h-r],[w-r,h],[-w+r,h],[-w,h-r],[-w,-h+r]]
  function dial(x,y,n,sections){
   let last
   for(const [r,v,c,teeth=0] of sections){
    const ring=row(n,(a,j)=>{
     const d=r+(j%2)*teeth
     return vertex(x+d*cos(a),y+d*sin(a),v,Array.isArray(c)?c[j%c.length]:c,.79+.2*sin(a-.57)+.13*cos(4*a))
    })
    if(last)join(last,ring)
    last=ring
   }
   for(let i=1;i<n-1;i++)face(last[0],last[i],last[i+1])
  }
  function glow(x,y,v,w,h,c,k){
   const edge=row(12,a=>vertex(x+w*cos(a),y+h*sin(a),v,c,1,0))
   for(let i=0;i<12;i++)face(vertex(x,y,v,c,1,k),edge[i],edge[(i+1)%12])
  }
  // Warm 8-petal projected floor bloom in lightWash (0 extra draw calls)
  function petalBloom(u,v,r,col='#ffbb52',inner='#ffe99e',op=.58){
   const [x,,z]=f.at(u,0,v),y=FL+.018
   pool(x,y,z,1.72*r,1.56*r,col,op*.72,16)
   for(let i=0;i<8;i++){
    const a=i*tau/8+.22
    const petal=(s,w,alpha)=>pt(radial(x,y+.001,z,r*s,a+w),inner,1,alpha)
    face(petal(.16,0,op*.55),petal(.58,-.24,op*.92),petal(.96,-.12,op*.68),petal(.96,.12,op*.68))
    face(petal(.16,0,op*.55),petal(.96,.12,op*.68),petal(.58,.24,op*.92))
   }
  }
  // Flush walkable glowing 6-petal purple & gold lotus step-pad on the hardwood floor
  function flowerPad(u,v,R,ang=0){
   const [x,,z]=f.at(u,0,v),y0=FL+.013
   pool(x,FL+.017,z,R*1.45,R*1.38,'#ff9452',.48,14)
   pool(x,FL+.019,z,R*1.08,R*1.04,'#2c0e3d',.78,12)
   for(let k=0;k<6;k++){
    const a=ang+k*tau/6
    const p=(rad,da,hh,c)=>pt(radial(x,y0+hh,z,rad,a+da),c)
    // Plump faceted amethyst outer petal
    const lo=[p(R*.24,-.34,0,'#4f1774'),p(R*.72,-.42,0,'#5e1d8a'),p(R*1.02,0,0,'#692096'),p(R*.72,.42,0,'#5e1d8a'),p(R*.24,.34,0,'#4f1774')]
    const hi=[p(R*.26,-.28,.026,'#a34be0'),p(R*.70,-.35,.031,'#c976ff'),p(R*.95,0,.028,'#e09eff'),p(R*.70,.35,.031,'#c976ff'),p(R*.26,.28,.026,'#a34be0')]
    join(lo,hi,false)
    for(let i=1;i<hi.length-1;i++)face(hi[0],hi[i],hi[i+1])
    // Glowing golden inner petal teardrop flush on the petal top
    const gp=(rad,da,c)=>pt(radial(x,y0+.034,z,rad,a+da),c)
    face(gp(R*.24,0,'#ffaa22'),gp(R*.56,-.18,'#ffdc4a'),gp(R*.82,0,'#fff59c'),gp(R*.56,.18,'#ffdc4a'))
   }
   turned(x,y0+.014,z,10,[[R*.26,0,'#7b2ea6'],[R*.22,.024,'#ffbe38'],[R*.13,.032,'#fff3a8'],[0,.034,'#ffffff']])
  }
  const jewel=(x,y,v,w,h,d,c,a=0)=>f.part('stone',x,y,v,w,h,d,c,a,0,true)
  const pebble=(x,y,z,w,h,d,c,a=0)=>f.part('round',x,y,z,w,h,d,c,a)
  const onStand=(u,v,n,profile)=>turned(-15.7+u,6.72,76.8-v,n,profile)

  // =========================================================================
  // 1) HERO PIXEL POD PLINTH (1.22 x 0.82 m, preserving PIXEL POD crisp & clear)
  // =========================================================================
  pool(-15.7,FL+.019,76.8,.92,.72,'#1e0a2c',.92,16)
  f.part('box',0,.115,0,1.16,.05,.76,'#240b2d')
  f.part('box',0,.145,0,1.21,.016,.81,'#d48654')
  f.part('box',0,.415,0,1.2,.54,.8,'#411539')
  f.part('box',0,.695,0,1.22,.05,.82,'#ffc786',0,0,true)
  tile(0,.415,.401,1.2,.52,'#210c2d','#5a194b')
  tile(0,.695,.411,1.22,.05,'#e38057',cream)
  for(const s of [-1,1]){
   sideTile(s*.602,.415,0,.8,.52,'#280e34','#541747')
   sideTile(s*.612,.695,0,.82,.05,'#e38057',cream)
   f.part('box',s*.588,.415,.402,.014,.52,.014,'#c97668')
   // Luminous cream-gold vertical accent bars flanking the PIXEL POD plaque
   f.part('box',s*.502,.39,.418,.014,.17,.012,'#fff0b8',0,0,true)
   glow(s*.502,.39,.424,.045,.12,'#ffd882',.42)
  }
  relief(0,.39,cut(.455,.111,.025),[[1,.405,'#260a20'],[1,.418,'#c8726e'],[.972,.43,'#57193d']])
  sign('Pixel Pod',...f.at(0,.39,.432),.86,.16,'#52193e',f.ry,cream)
  beats.forEach((c,i)=>{
   const x=-.45+i*.3
   tile(x,.594,.403,.248,.062,ink)
   tile(x,.594,.405,.222,.038,c)
   tile(x,.606,.406,.208,.009,'#fff6dc')
   glow(x,.594,.408,.215,.092,c,.64)
  })
  pool(-15.7,6.722,76.8,.59,.36,'#671d43',.91)
  pool(-15.7,6.723,76.62,.52,.22,'#ff9648',.28,12)
  for(const x of [-.24,.24])for(const z of [-.09,.09]){
   pool(...f.at(x,.723,z),.135,.085,'#411036',.95,8)
   onStand(x,z,10,[[.061,0,'#8f2950'],[.066,.016,'#ff9eb8'],[.061,.036,'#ffd4c4'],[.047,.05,'#b43051']])
  }
  // Raspberry charging puck in turquoise light ring on front-right plinth corner
  onStand(.42,.265,16,[[.122,0,ink],[.121,.015,'#126080'],[.108,.024,'#7affff'],[.094,.024,'#0ddce5'],[.084,.012,ink],[.058,.012,ink],[.049,.028,'#c7206e'],[.029,.04,'#ff4ea8'],[0,.042,'#ffbad0']])
  jewel(.408,.764,.276,.012,.008,.01,'#fff7fc')
  pool(...f.at(.42,.723,.265),.195,.155,'#23fcff',.76)

  // =========================================================================
  // 2) TAFFY CIRCUIT MULBERRY VELVET SIGNBOARD (Preserved crisp & unobstructed)
  // =========================================================================
  relief(0,1.85,cut(.9,1.15,.029),[[.995,-.36,'#501e4b'],[1,-.347,'#bc5074'],[1,-.325,'#763050'],[.99,-.317,'#350e32']])
  for(const sx of [-.84,.84])for(const sy of [.76,2.92])dial(sx,sy,6,[[.018,-.315,'#9e483c'],[.012,-.308,'#ffcf78']])
  glow(0,2.50,-.314,.84,.54,'#ff6ab8',.22)
  const logo=(x,y)=>[(x-768)*.00115,2.512-(y-466)*.00110]
  const letters=[
   ['#ff377c','M285 299H486 M351 299Q393 299 393 350V453',290,300,YEL],
   ['#ff8c00','M502 454L577 318Q599 276 623 318L687 454 M545 399H658',596,397,'#00a2ff'],
   ['#009fff','M744 454V350Q744 294 795 294H858 M749 372H852',774,364,YEL],
   ['#ff5798','M927 454V351Q927 294 978 294H1041 M931 382H1070',960,375,'#00dea7'],
   ['#a9e900','M1114 295L1197 386L1280 295M1197 381V454',1197,382,PINK],
   ['#bf81ff','M361 543C117 499 135 751 376 687',220,669,YEL],
   ['#00dfa4','M449 544V695',449,544,PINK],
   ['#ffbd00','M527 698V584Q527 543 567 543H607C676 543 664 614 609 614H560L661 698',565,614,'#00acff'],
   ['#ff5d97','M847 546C684 500 682 737 857 693',764,609,'#00dea7'],
   ['#17baff','M928 547V637C928 728 1062 724 1062 637V547',1061,595,YEL],
   ['#aa6cff','M1151 544V696',1151,544,PINK],
   ['#ff8412','M1234 544H1365M1292 548V698',1292,575,'#00abff']
  ]
  plate(...f.at(0,2.512,-.303),1.7664,1.1264,0,'taffy enamel',(a,w,h)=>{
   a.scale(w/1536,h/1024);a.translate(0,46)
   a.lineCap='round';a.lineJoin='round'
   const stroke=(path,c,width,dy=0)=>{
    a.save();a.translate(0,dy);a.lineWidth=width;a.strokeStyle=c
    a.stroke(new Path2D(path));a.restore()
   }
   const rainbow=a.createLinearGradient(120,400,1400,400)
   ;['#ff61ad','#a482ff','#ff689d','#ffe747','#60ffbf','#25afff','#ffeb24'].forEach((c,i)=>rainbow.addColorStop(i/6,c))
   const orbit='M215 659C-442 441 1561 -132 1351 342C1186 661 257 957 248 728 M1157 161C1730 131 1278 534 1112 545'
   a.shadowBlur=13;a.shadowColor='#fd648e'
   stroke(orbit,rainbow,29);a.shadowBlur=0;stroke(orbit,'#fff9df',5,-6)
   for(const [d,k] of [[115,-.1],[102,1],[82,2],[65,3],[39,4],[10,5]]){
    for(const [c,path] of letters){
     stroke(path,k<0?'#791c48':k===1?'#fff4d9':k===2?'#922247':k===3?c:k===4?'#ffffff3d':'#fff5edc0',d,k<0?9:k===4?-8:k===5?-21:0)
    }
   }
   stroke('M285 299H344Q395 299 395 344V414M596 397Q700 397 722 470M449 544V658M565 614L664 653M764 609H888Q942 609 963 663M1151 544V658M1292 575V682','#fff8d9',14)
   for(const [c,d] of [['#fffbe2',22],[YEL,10]])stroke('M1197 382Q1196 442 1141 454Q1061 468 1061 595',c,d)
  })
  for(const [,,x,y,c] of letters)dial(...logo(x,y),8,[[.038,-.305,'#a64c51'],[.035,-.29,'#fffaec'],[.026,-.286,cream],[.021,-.276,c],[.014,-.268,c]])
  for(const [x,y,r,c] of [[206,428,.05,PINK],[413,808,.055,'#a8fd0a'],[1173,167,.078,AQUA]]){
   const [u,h]=logo(x,y)
   dial(u,h,12,[[r,-.305,'#ff8a8d'],[r*.92,-.282,'#ffeca9'],[r*.82,-.254,c],[r*.52,-.237,c],[r*.33,-.23,'#f2ffff']])
   glow(u,h,-.281,r*2.25,r*2.25,c,.54)
  }
  for(let i=0;i<4;i++){
   const [x,y]=logo(1292,129),a=i*PI/2
   const star=(d,b,c)=>vertex(x+d*cos(b),y+d*sin(b),-.275,c)
   face(star(0,0,cream),star(.015,a-.79,cream),star(.068,a,PINK),star(.015,a+.79,cream))
  }

  // =========================================================================
  // 3) HERO PIXEL POD SYNTH KIOSK (Glossy coral-tangerine chassis, rainbow
  //    equalizer screen, lime D-pad, cobalt tempo wheel, chrome orb arch)
  // =========================================================================
  const arch=[[-.292,-.38],[.292,-.38],[.346,-.358],[.378,-.30]]
  for(let i=0;i<=14;i++)arch.push([.328*cos(i*PI/14),.114+.276*sin(i*PI/14)])
  arch.push([-.378,-.30],[-.346,-.358])
  relief(0,1.14,arch,[
   [.9,-.164,'#f86442'],[.98,-.151,'#ff9a5e'],[1,-.12,'#f2462e'],[1,-.032,'#ff9452'],
   [.974,-.024,'#981d38'],[.974,-.016,'#731a40'],[1,-.01,'#ffc68a'],[1,.112,'#ff662c'],
   [.984,.141,'#ffaa54'],[.946,.155,'#fff5c8'],[.926,.158,'#ff703e'],[.902,.157,'#d93c32'],
   [.886,.163,'#ff9966']
  ])
  // Subtle warm coral specular halo along top crest of the Pod
  glow(0,1.46,.164,.28,.09,'#ffe8a6',.32)
  for(let i=-4;i<=4;i++){
   const l=.15+.18*cos(i*.42)
   tile(0,1.22+i*.042,-.166,l,.022,'#751b3b','#381333')
   tile(0,1.225+i*.042,-.168,l*.88,.005,beats[(i+4)%4])
  }
  // West glowing aqua/violet side acoustic vent & east cartridge dock
  for(const s of [-1,1]){
   const q=qz(s*.104).multiply(qy(s*PI/2))
   for(const [v,w,h,d,c] of [[.358,.072,.154,.024,'#a8164f'],[.366,.059,.14,.024,VIO],[.378,.051,.126,.019,'#0467ba'],[.384,.038,.114,.022,AQUA],[.399,.018,.086,.009,'#e2fffd']]){
    put('round',...f.at(s*v,1.061,.038),w,h,d,c,q,0,0,true)
   }
  }
  glow(-.385,1.061,.065,.11,.17,AQUA,.44)
  // Clipped Echo Mix coiled spiral shell on right cheek (clear whorl head-on)
  const echo=frame(-15.315,7.074,76.76,-.74)
  echo.part('post',0,0,.006,.116,.076,.116,'#5b2f64',0,PI/2)
  echo.part('post',0,0,.048,.108,.032,.108,'#ffe3c2',0,PI/2,true)
  echo.part('post',0,0,.066,.094,.012,.094,'#1466d8',0,PI/2,true)
  wire(row(23,(_,j)=>{
   const a=j*.54,r=.090-.0038*j
   return echo.at(r*cos(a),r*sin(a),.08)
  }),.0135,['#7ae8ff','#ffe1a8','#ffffff','#ffba7a','#4078e8'])
  echo.part('round',0,0,.082,.03,.03,.018,'#ff9e38',0,0,true)
  // Recessed apricot control well, chunky illuminated lime '+' D-pad & milled cobalt tempo wheel
  relief(0,.906,cut(.304,.116,.038),[[1.04,.162,'#8c1438'],[1.02,.17,'#ffda90'],[1,.175,'#a62e14'],[.962,.184,'#ff7a1a']])
  const cross=[[-1,-.26],[-.91,-.38],[-.38,-.38],[-.38,-.91],[-.26,-1],[.26,-1],[.38,-.91],[.38,-.38],[.91,-.38],[1,-.26],[1,.26],[.91,.38],[.38,.38],[.38,.91],[.26,1],[-.26,1],[-.38,.91],[-.38,.38],[-.91,.38],[-1,.26]]
  let pad
  for(const [r,v,c] of [[.102,.185,ink],[.093,.192,'#2f3610'],[.089,.214,'#6d9a02'],[.085,.234,'#f0ff6b'],[.076,.239,'#bfff00']]){
   const band=cross.map(([x,y])=>vertex(-.121+x*r,.906+y*r,v,c,.88+.2*y))
   if(pad)join(pad,band)
   pad=band
  }
  for(let i=0;i<pad.length;i++)face(pad[i],pad[(i+1)%pad.length],vertex(-.121,.906,.239,'#e8ff32'))
  glow(-.121,.906,.192,.145,.145,LIME,.36)
  for(const u of [-.252,.016])dial(u,.906,8,[[.016,.185,'#a6341c'],[.011,.195,'#ffd872']])
  dial(.154,.906,24,[[.103,.185,'#e23e24'],[.096,.198,'#ffdf78'],[.090,.199,ink],[.081,.201,'#11295f',.007],[.081,.245,['#1458e2','#07397d'],.007],[.075,.258,'#8ad8ff'],[.069,.263,'#0a84ff']])
  dial(.163,.958,8,[[.011,.265,'#fffff5']])
  glow(.154,.906,.198,.13,.13,'#38b4ff',.28)
  for(let i=0;i<9;i++){
   const a=.18+i*.349
   f.part('box',.154+.104*cos(a),.906+.104*sin(a),.195,.0065,i%2?.01:.017,.005,cream,a-PI/2,0,true)
  }
  // Glowing cyan status LED jewel above D-pad
  dial(-.259,1.066,10,[[.026,.162,'#a62247'],[.022,.172,'#ffe4a0'],[.019,.182,'#0558d8'],[.011,.187,'#38b8ff']])
  tile(-.264,1.073,.188,.008,.007,'#f2ffff')
  glow(-.259,1.066,.189,.055,.055,AQUA,.42)
  // Sliced opalescent rainbow bezel & glowing recessed pixel equalizer matrix
  const sx=.022,sy=1.265
  const opal=['#ff5ec0','#df78ff','#8e8cff','#4ce4ff','#fff8b5','#ffa654','#ff7dc6']
  dial(sx,sy,32,[[.262,.162,'#a42b42'],[.256,.176,'#ffad68'],[.249,.195,opal],[.236,.209,'#fff9d6'],[.230,.210,opal.slice().reverse()],[.222,.209,'#581d48'],[.213,.200,'#100716']])
  glow(sx,sy,.208,.285,.285,'#ffc2f2',.22)
  for(let i=-11;i<=11;i++){
   const d=.018*i,w=2*Math.sqrt(.044-d*d)
   tile(sx+d,sy,.201,.003,w,'#2d2030')
   tile(sx,sy+d,.201,w,.003,'#2d2030')
  }
  for(let i=0;i<4;i++){
   const x=sx-.144+.096*i,c=beats[i]
   glow(x,sy,.206,.095,.090,c,.54)
   for(let a=0;a<4;a++)for(let b=0;b<(i===3?5:3);b++){
    if(i<3)tile(x+(a-1.5)*.018,sy+(b-1)*.022,.205,.0155,.0195,c,['#ff92d0','#fffb78','#a8ffff'][i])
    else if(a===0||a===3||b===0||b===4)tile(x+(a-1.5)*.022,sy+(b-2)*.0165,.205,.0095,.0095,c,'#f5c8ff')
   }
  }
  for(let i=0;i<5;i++){
   const p=(a,r,alpha)=>vertex(sx+r*cos(a),sy+r*sin(a),.207,'#e6fbff',1,alpha)
   const a=1.80+i*.14
   face(p(a,.182,i*.13),p(a,.204,.34),p(a+.14,.204,.15),p(a+.14,.182,.22))
  }
  // Arched chrome flex-tube antenna & 4 luminous pastel synth-orbs (3 threaded, 4th violet hovering!)
  const track=new T.CatmullRomCurve3([[-.193,1.465],[-.251,1.652],[-.154,1.812],[.051,1.908],[.255,1.900],[.436,1.820]].map(([x,y])=>new T.Vector3(x,y,0)))
  line(track.getPoints(17).map(p=>p.toArray()),.023,['#c6fafd','#ffffff','#ffb4fd','#8a6ee0','#54b2f6','#ffeca4','#fec6ef'])
  for(const s of [-1,1]){
   turned(...f.at(.193*s,1.465,0),10,[[.048,-.063,'#c4243e'],[.049,.018,'#ff8c80'],[.043,.029,'#ffe5ee'],[.026,.029,'#c8d4e0'],[.023,.020,ink],[0,.020,ink]])
  }
  glow(.193,1.495,.02,.05,.04,VIO,.34)
  function bead(i,x,y,z,theta,phi){
   const d=new T.Vector3(cos(theta)*cos(phi),sin(theta),-sin(phi)*cos(theta))
   const up=new T.Vector3(-cos(phi)*sin(theta),cos(theta),sin(phi)*sin(theta))
   const nose=new T.Vector3(sin(phi),0,cos(phi)),center=new T.Vector3(x,y,z)
   const c=beats[i],light=['#ffa8d6','#fff388','#98ffff','#f0b0ff'][i]
   let last
   for(const [u,r,col] of [[-.070,.026,ink],[-.075,.029,light],[-.074,.042,c],[-.040,.069,c],[0,.082,light],[.041,.067,c],[.074,.040,c],[.075,.027,light],[.070,.026,ink],[-.070,.026,ink]]){
    const ring=row(12,a=>{
     const p=center.clone().addScaledVector(d,u).addScaledVector(nose,r*cos(a)).addScaledVector(up,r*sin(a))
     return vertex(...p.toArray(),col,.72+.28*sin(a)+.22*cos(3*a+.4))
    })
    if(last)join(last,ring)
    last=ring
   }
   f.part('stone',x-.018,y+.048,z+.058,.024,.013,.009,'#ffffff',.18,0,true)
   glow(x,y,z-.025,.155,.155,c,.46)
  }
  for(const [i,t] of [.46,.63,.8].entries()){
   const p=track.getPointAt(t),d=track.getTangentAt(t)
   bead(i,p.x,p.y,0,Math.atan2(d.y,d.x),0)
  }
  bead(3,.532,1.798,.015,.08,.715)
  for(const s of [-1,1])f.part('box',.556+s*.042,1.924,.012,.020,.082,.014,'#fff05a',-.38-s*.26,0,true)

  // =========================================================================
  // 4) LEFT RECESSED GLOWING NEON WAVEFORM RAILS ON SIGNBOARD
  // =========================================================================
  for(let i=0;i<4;i++){
   const h=1.861-i*.151,c=beats[i]
   const score=i===0?[[0,0],[.18,0],[.18,1],[.37,1],[.37,0],[.58,0],[.58,1],[.79,1],[.79,0],[1,0]]
    :i===1?[[0,0],[.25,1],[.25,0],[.5,1],[.5,0],[.75,1],[.75,0],[1,1]]
    :Array.from({length:17},(_,j)=>[j/16,.5-.5*cos(j*PI/4)])
   for(const v of [-.308,-.38]){
    const x=v>-.35?-.645:0,w=v>-.35?.352:1.05
    tile(x,h,v-.002,w+.060,.134,'#1a0822','#461844')
    tile(x,h,v,w+.044,.118,'#240c26','#331236')
    for(const s of [-1,1])f.part('stone',x+s*(w*.5+.012),h,v+.004,.016,.016,.016,'#ffd28c')
    if(i===3){
     for(let k=-3;k<=3;k++)f.part('stone',x+k*w*.132,h,v+.003,.014,.014,.014,k%2?c:'#f4c6ff',0,0,true)
    }else line(score.map(([a,b])=>[x+w*(a-.5),h+.072*(b-.5),v+.003]),.010,[c,c,'#fffbe6',c,c])
    glow(x,h,v+.004,w*.72,.092,c,.42)
   }
  }

  // =========================================================================
  // 5) LOW FLANKING PURPLE/BRASS BELLOWS STAGES & 4 DANCING TOY RHYTHM-BOTS
  // =========================================================================
  const eye=(x,y,z,shut)=>{
   if(shut)line([[x-.015,y+.005,z],[x,y-.005,z],[x+.015,y+.005,z]],.005,[ink,ink,ink])
   else {tile(x,y,z,.024,.031,'#3a1034','#170a24');tile(x+.004,y+.007,z+.001,.008,.010,cream)}
  }
  for(const s of [-1,1]){
   const tx=s*.915,tv=-.01,tw=.58,td=.42
   pool(...f.at(tx,FL-Y1+.019,tv),.36,.28,'#1d0a2c',.86,10)
   f.part('box',tx,.138,tv,tw,.092,td,'#531d47')
   f.part('box',tx,.188,tv,tw+.016,.016,td+.016,'#e99364',0,0,true)
   f.part('box',tx,.198,tv,tw-.046,.010,td-.046,'#240b30')
   tile(tx,.138,tv+td*.5+.002,tw,.086,'#2b0d33','#662254')
  }
  const botSpecs=[
   {u:-1.07,v:.04,lift:.12,bodyH:.44,c:beats[0]}, // Pink cube dancer with stomp boots & wind-up key
   {u:-.81, v:-.04,lift:.20,bodyH:.50,c:beats[1]}, // Gold double-cone cymbal dancer
   {u:.78,  v:.02,lift:.18,bodyH:.60,c:beats[2]}, // Aqua zigzag coil-spring dancer
   {u:1.05, v:.06,lift:.10,bodyH:.372,c:beats[3]} // Purple hollow-square dancer with wind-up key
  ]
  botSpecs.forEach(({u,v,lift,bodyH,c},i)=>{
   const baseY=.203
   pool(...f.at(u,baseY+.003,v),.135,.125,'#ffba3a',.82,10)
   // Glowing warm-gold pleated accordion bellows
   turned(...f.at(u,baseY,v),6,[
    [.098,0,'#c64c24'],[.096,.012,'#ffe486'],[.060,.022,'#d85a26'],
    [.098,lift*.26,'#ffbf36'],[.060,lift*.44,'#c24822'],
    [.098,lift*.66,'#ffe264'],[.060,lift*.84,'#cc5224'],
    [.096,lift,'#fff2a6'],[0,lift,ink]
   ])
   glow(u,baseY+lift*.5,v+.10,.15,.13,'#ffba42',.44)
   const y=bodyH
   if(i===0||i===3){
    const s=i===0?-1:1
    line([[u+s*.078,y,v],[u+s*.115,y,v]],.009)
    for(const b of [-1,1])line(row(8,t=>[u+s*(.118+.020*cos(t)),y+b*.020+.020*sin(t),v]).concat([[u+s*.138,y+b*.020,v]]),.006)
   }
   if(i===0){
    // Dancing pink cube bot with chunky stomp boots
    for(const s of [-1,1]){
     line([[u+.032*s,y-.052,v],[u+.052*s,y-.098+s*.015,v+.022]],.011,gold)
     jewel(u+.050*s,y-.102+s*.018,v+.038,.048,.034,.062,s<0?PINK:'#ff7840',.25*s)
    }
    relief(u,y,cut(.086,.070,.014),[[.88,v-.064,'#8a1544'],[1,v-.044,'#ff6ba4'],[1,v+.048,'#ff207d'],[.91,v+.059,'#ffaac6'],[.87,v+.062,c]])
    jewel(u,y+.076,v,.015,.020,.015,YEL)
    tile(u,y-.024,v+.066,.032,.014,ink)
    tile(u+.005,y-.020,v+.068,.012,.008,cream)
    for(const s of [-1,1])eye(u+s*.036,y+.010,v+.066,false)
   }else if(i===1){
    // Gleaming gold double-cone cymbal dancer
    turned(...f.at(u,y,v),8,[
     [.052,-.096,'#a85224'],[.066,-.086,'#ffd25c'],[.012,-.030,'#e88e18'],
     [.088,.056,'#ffe652'],[.078,.065,cream],[0,.065,'#b85024']
    ])
    for(const s of [-1,1]){
     const cu=u+s*.102,ch=y+.028+s*.046
     line([[u+s*.028,y,v],[cu,y-.032,v],[cu,ch,v+.036]],.007,gold)
     f.part('post',cu,ch,v+.038,.058,.014,.058,'#ffc828',s*.68,.84,true)
     jewel(cu,ch,v+.066,.024,.024,.020,cream)
    }
    for(const s of [-1,1])eye(u+s*.034,y+.022,v+.066,false)
   }else if(i===2){
    // Aqua zigzag head bouncing on tall chrome coil spring
    line(row(22,(_,j)=>[u+.045*cos(j*1.05),baseY+lift+.01+j*.0085,v+.034*sin(j*1.05)]),.010,silver)
    const zig=[[-.092,.048],[-.048,-.008],[0,.052],[.048,-.008],[.092,.048]]
    const band=(h,z,col)=>zig.map(([du,b])=>vertex(u+du,y+b+h,z,col))
    const bottom=band(-.070,v+.050,'#0588a8'),top=band(0,v+.050,'#7cfff0')
    join(bottom,top,false);join(top,band(0,v-.046,'#13dccd'),false)
    join(bottom,band(-.070,v-.046,'#145379'),false)
    join(band(-.070,v-.046,'#137d8e'),band(0,v-.046,c),false)
    for(const s of [-1,1])f.part('box',u+.028*s,y+.094,v,.013,.044,.013,YEL,-s*.36,0,true)
    // Tiny brass wind-up key on right flank of spring
    line([[u+.046,y-.08,v],[u+.082,y-.08,v]],.007)
    for(const b of [-1,1])line(row(6,t=>[u+.086+.016*cos(t),y-.08+b*.015+.015*sin(t),v]).concat([[u+.102,y-.08+b*.015,v]]),.005)
    for(const s of [-1,1])eye(u+s*.035,y-.032,v+.054,true)
   }else{
    // Cute purple hollow-square frame bot with smiling eyes on lower rim
    const ring=(w,h,z,col)=>cut(w,h,.014).map(([a,b])=>vertex(u+a,y+b,z,col))
    const o=ring(.092,.064,v+.064,'#e094ff'),hole=ring(.062,.028,v+.064,'#a541f4')
    join(o,hole);join(o,ring(.092,.064,v-.064,'#6639b8'));join(hole,ring(.062,.028,v-.064,'#4c1482'))
    join(ring(.092,.064,v-.064,VIO),ring(.062,.028,v-.064,'#943ddb'))
    for(const s of [-1,1])eye(u+s*.032,y-.046,v+.068,true)
   }
  })

  // =========================================================================
  // 6) EXPRESSIVE MINT/LAVENDER FIN-CRESTED ALIEN KID ON THE HARDWOOD FLOOR
  //    Leaning dynamically from left of plinth to press the green '+' D-pad!
  //    Zero occlusion of PIXEL POD, screen, dial, or walkable west lane.
  // =========================================================================
  {
   const mint='#84e2b4',boot='#8c74ee',bootHi='#d4b8ff'
   const boots=[[-.79,.56,-.06],[-.67,.47,.04]]
   boots.forEach(([bu,bv,yaw],bi)=>{
    pool(...f.at(bu,FL-Y1+.020,bv),.12,.09,'#220b2f',.88,10)
    // Chunky periwinkle spring boot sole & rounded toe cap
    pebble(bu+.032,.118,bv-.015,.082,.034,.054,'#492f80',yaw)
    pebble(bu+.028,.146,bv-.012,.078,.042,.050,boot,yaw)
    pebble(bu+.060,.144,bv-.016,.042,.032,.044,bootHi,yaw)
    // Stacked glowing lilac spring coils wrapping shin
    for(let j=0;j<3;j++){
     turned(...f.at(bu+.008+j*.008,.168+j*.024,bv-.004),8,[[.038,0,'#52328e'],[.044,.010,bootHi],[.037,.020,'#7a5fd4']])
    }
    // Slender mint leg angling forward to hip
    const hip=bi===0?[-.61,.56,.46]:[-.56,.56,.43]
    line([[bu+.016,.225,bv-.008],[bu+.095,.40,bv-.045],hip],.028,['#4ea688','#9ef5c8','#c8ffe0','#6cc49e','#3e8470'])
   })
   // Cozy leaning coral-red & marigold patterned hoodie vest (faceted tubular torso)
   const spine=[[-.61,.54,.45,.108,.082,'#d43f3c'],[-.56,.64,.42,.118,.092,'#f05240'],[-.51,.75,.39,.112,.088,'#ff6b4a'],[-.47,.83,.37,.082,.068,'#ff8c4e']]
   let prevTorso
   for(const [tu,th,tv,rw,rd,col] of spine){
    const rRing=row(10,(a)=>vertex(tu+rw*cos(a),th,tv+rd*sin(a),col,.82+.18*sin(a+.6)))
    if(prevTorso)join(prevTorso,rRing)
    else for(let i=1;i<rRing.length-1;i++)face(rRing[0],rRing[i],rRing[i+1])
    prevTorso=rRing
   }
   for(let i=1;i<prevTorso.length-1;i++)face(prevTorso[0],prevTorso[i],prevTorso[i+1])
   // Marigold chevron trim bands across the hoodie vest
   for(const [u0,h0,v0,u1,h1,v1] of [
    [-.66,.56,.51,-.59,.62,.52],[-.59,.62,.52,-.52,.56,.50],
    [-.64,.65,.49,-.57,.71,.50],[-.57,.71,.50,-.50,.65,.48]
   ])line([[u0,h0,v0],[u1,h1,v1]],.009,gold)
   // Cozy folded hood collar behind neck & warm gold sleeve cuffs
   pebble(-.50,.85,.39,.098,.052,.092,'#ff6042',-.42)
   pebble(-.47,.87,.37,.074,.032,.072,'#ffb04e',-.32)
   // Expressive tilted mint alien head looking eagerly at the Pod
   pebble(-.43,.96,.37,.122,.112,.098,mint,-.18)
   pebble(-.37,.94,.38,.062,.054,.062,'#a4f4c8',-.12)
   // Sweeping 4-blade translucent-look indigo-lavender forked crystal crest
   for(let i=0;i<4;i++){
    const q=i-1.5
    const baseA=vertex(-.44,1.02+.02*q,.38,'#c6a8ff')
    const baseB=vertex(-.52,.94+.03*q,.39,'#48228e')
    const tip=vertex(-.78+.04*Math.abs(q),1.05+.082*q,.38+.02*q,'#ea96ff')
    const ridge=vertex(-.63,1.05+.058*q,.43,'#885eff')
    const cap=vertex(-.60,1.07+.050*q,.32,'#9cbaff')
    face(baseA,baseB,ridge);face(baseB,tip,ridge);face(baseA,cap,ridge);face(ridge,cap,tip)
    face(baseA,cap,baseB);face(baseB,cap,tip)
   }
   // Big expressive glowing amber profile eye & happy smile
   pebble(-.354,.978,.424,.044,.062,.024,'#531e3a',.14)
   pebble(-.350,.978,.432,.038,.054,.022,'#ffbe34',.14)
   jewel(-.335,.980,.446,.020,.040,.015,'#2f0d24')
   jewel(-.340,.998,.458,.009,.013,.007,'#ffffff')
   jewel(-.330,.968,.456,.005,.006,.005,'#fff4c2')
   line([[-.370,.920,.418],[-.346,.913,.414],[-.328,.924,.406]],.005,[ink,ink,ink])
   // Left bracing arm onto tabletop corner & right reaching arm pressing lime '+' D-pad
   pebble(-.49,.79,.32,.046,.048,.042,'#ff9e3d')
   line([[-.49,.79,.32],[-.49,.755,.33],[-.45,.738,.34]],.026,['#58b498','#b8ffcb','#8cf5ae','#58b28c','#3d8072'])
   pebble(-.44,.736,.34,.046,.022,.036,mint)
   pebble(-.48,.78,.44,.048,.050,.042,'#ff9e3d')
   line([[-.48,.78,.44],[-.36,.815,.37],[-.235,.898,.27]],.027,['#58b498','#c2ffd0','#94f8b2','#5eb892','#3f8474'])
   pebble(-.220,.904,.258,.040,.028,.028,mint)
   for(let j=-1;j<=1;j++)pebble(-.190,.906+j*.016,.242+Math.abs(j)*.010,.034,.012,.014,mint,.18*j)
  }

  // =========================================================================
  // 7) CHEERFUL ROUND PURPLE ALIEN ONLOOKER CLAPPING ON RIGHT BENCH
  //    Tucked neatly along the right north shelf run (clear walkable floor!).
  // =========================================================================
  {
   const bu=2.10,bv=-1.42
   // Low mulberry-velvet listening bench against L2/W front (v = -1.74..-1.18)
   pool(...f.at(bu,FL-Y1+.019,bv),.76,.36,'#1f0a2e',.86,12)
   f.part('box',bu,.168,-1.46,1.24,.152,.56,'#4d1c4c')
   f.part('box',bu,.252,-1.46,1.26,.026,.58,'#76316e')
   tile(bu,.175,-1.178,1.24,.152,'#2c0e38','#65245d')
   tile(bu,.252,-1.168,1.26,.024,'#cc7354','#ffc482')
   // Seated purple alien body in cozy plum-and-gold trimmed cloak
   pool(...f.at(bu,.268,bv),.22,.18,'#260c36',.82,10)
   turned(...f.at(bu,.266,bv),12,[
    [.185,0,'#521a58'],[.192,.018,'#ffbd42'],[.178,.034,'#7a2b82'],
    [.158,.15,'#9842a8'],[.122,.24,'#b25ec4'],[.094,.285,'#ffc852'],[0,.29,'#6c2474']
   ])
   jewel(bu,.522,bv+.112,.024,.024,.014,'#ffe478')
   // Dangling cute lilac legs & little rounded feet over front bench edge
   for(const s of [-1,1]){
    const lu=bu+s*.082
    line([[lu,.285,bv+.14],[lu+s*.008,.195,bv+.25],[lu+s*.012,.135,bv+.27]],.025,['#7d54b8','#c89cff','#ebd4ff','#a676df','#5b3890'])
    pebble(lu+s*.014,.128,bv+.29,.036,.026,.048,'#d6b2ff')
   }
   // Big cheerful round glossy lavender-purple head tilted subtly toward the Pod
   turned(...f.at(bu,.665,bv+.02),14,[
    [0,-.125,'#6b3c9e'],[.095,-.102,'#9c64d8'],[.148,-.035,'#c696ff'],
    [.156,.035,'#dfbeff'],[.118,.102,'#f2deff'],[0,.128,'#c99eff']
   ])
   // Signature single curled spiral lilac antenna/ear rising from crown
   line([
    [bu,.78,bv],[bu+.02,.85,bv],[bu+.07,.91,bv+.01],[bu+.04,.96,bv+.02],
    [bu-.03,.95,bv+.03],[bu-.05,.89,bv+.02],[bu-.01,.86,bv+.02]
   ],.024,['#7640b2','#c692ff','#f2dcff','#a46ee0','#592c8f'])
   // Chunky golden headphones over head
   line(row(13,(_,j)=>{
    const a=j*PI/12
    return [bu+.165*cos(a),.665+.152*sin(a),bv+.02]
   }),.018,gold)
   for(const s of [-1,1]){
    f.part('post',bu+s*.164,.665,bv+.02,.058,.044,.058,'#e59a32',PI/2)
    f.part('post',bu+s*.178,.665,bv+.02,.046,.018,.046,'#ffe278',PI/2,0,true)
    put('band',...f.at(bu+s*.172,.665,bv+.02),.056,.056,.24,'#ffbe3b',0,PI/2,0,true)
   }
   // Happy joyful closed-crescent smiling eyes, rosy cheeks & cheerful grin
   for(const s of [-1,1]){
    const eu=bu-.020+s*.055
    line([[eu-.024,.682,bv+.168],[eu,.696,bv+.174],[eu+.024,.682,bv+.168]],.007,[ink,ink,ink])
    f.part('seed',eu+s*.015,.645,bv+.162,.024,.016,.012,'#ff86c0',0,0,true)
   }
   line([[bu-.048,.632,bv+.168],[bu-.020,.616,bv+.174],[bu+.008,.632,bv+.168]],.006,[ink,ink,ink])
   // Expressive lilac arms happily clapping above a glowing coral mini pocket-pod on lap!
   for(const s of [-1,1]){
    line([[bu+s*.135,.505,bv+.06],[bu+s*.115,.465,bv+.16],[bu+s*.042,.505,bv+.20]],.022,['#7c50b8','#cf9eff','#f0dcff','#a472de','#5d3692'])
    pebble(bu+s*.036,.510,bv+.21,.034,.032,.026,'#e4c8ff',s*.35)
   }
   // Mini pocket coral Pixel Pod in lap + 3 cheerful golden clap-rhythm sparkles!
   f.part('box',bu-.01,.435,bv+.18,.092,.106,.038,'#ff6e48',0,-.25)
   f.part('post',bu-.01,.452,bv+.204,.028,.012,.028,ink,0,PI/2)
   f.part('band',bu-.01,.452,bv+.207,.032,.032,.26,AQUA,0,0,true)
   f.part('box',bu-.028,.405,bv+.204,.022,.022,.010,LIME,0,0,true)
   jewel(bu+.022,.405,bv+.204,.014,.014,.010,COB)
   for(const [du,dh,rot] of [[-.05,.59,.45],[0,.62,0],[.05,.59,-.45]]){
    f.part('box',bu+du,dh,bv+.22,.014,.052,.010,'#fff06a',rot,0,true)
   }
   glow(bu,.54,bv+.22,.16,.14,'#ffd868',.34)
  }

  // =========================================================================
  // 8) HARDWOOD FLOOR ENHANCEMENTS: GLOWING 6-PETAL LOTUS STEP-PADS &
  //    WARM RADIAL PETAL LIGHT BLOOMS (Strictly in Pixel Pod floor zone!)
  // =========================================================================
  flowerPad(-1.52,1.02,.35,.15)
  flowerPad(-1.56,.30,.32,.48)
  petalBloom(1.48,.58,.64,'#ffb448','#ffe898',.62)
  petalBloom(2.12,-.25,.58,'#ffac42','#ffe48e',.56)
  petalBloom(2.88,-.82,.50,'#ffa63c','#ffdf86',.48)
  pool(-15.7,FL+.017,75.85,.95,.68,'#ffaa4e',.32,14)

  // =========================================================================
  // 9) LEFT FLUTED TANGERINE ACOUSTIC FIN NOTE-LIGHTS & TUNING-FORK SEEDLINGS
  //    (Scoped ONLY to z 75.3..78.1 beside Pixel Pod; Listening Room untouched!)
  // =========================================================================
  {
   const finZ=[75.3,76.0,76.7,77.4,78.1]
   const budCols=['#ffda54','#e286ff','#54e8ff','#ff9466']
   finZ.forEach((fz,fi)=>{
    // Crisp glowing vertical warm-cream accent light tuck along upper fin ridge
    put('box',-18.392,8.32,fz-.06,.024,.42,.024,'#fff2b8',0,0,0,true)
    face(pt([-18.38,8.05,fz-.12],'#ffd870',1,0),pt([-18.38,8.05,fz+.02],'#fff4b8',1,.42),pt([-18.38,8.56,fz+.02],'#fff4b8',1,.42),pt([-18.38,8.56,fz-.12],'#ffd870',1,0))
    if(fi>0){
     const c=budCols[(fi-1)%budCols.length]
     const bx=-18.52,by=6.235
     // Glowing translucent orb + golden miniature tuning-fork seedling in fin groove
     pool(bx+.14,FL+.018,fz,.44,.34,c,.46,10)
     turned(bx,by,fz,8,[[.066,0,'#582144'],[.058,.014,'#e89c46'],[.046,.024,'#2c1030']])
     turned(bx,by+.076,fz,10,[[0,-.054,'#6e2c5c'],[.056,-.018,c],[.062,.022,c],[.036,.056,'#fff4d6'],[0,.062,'#ffffff']])
     put('seed',bx+.018,by+.092,fz,.022,.022,.022,'#fffbe8',0,0,0,true)
     wire([[bx,by+.13,fz],[bx,by+.195,fz]],.011,gold)
     wire([[bx,by+.30,fz-.044],[bx,by+.208,fz-.038],[bx,by+.190,fz],[bx,by+.208,fz+.038],[bx,by+.30,fz+.044]],.011,gold)
    }
   })
  }

  // =========================================================================
  // 10) PACKED BACKGROUND LISTENING SHELVES (L2/W: left & right boutique bays)
  // =========================================================================
  const shelf=(u,h,w)=>{
   f.part('box',u,h-.038,-2.03,w,.076,.55,'#6b2e4d')
   tile(u,h-.015,-1.753,w,.024,'#c26550','#ffd282')
  }
  // Left shelf bays (visible left of signboard, u = -2.28 .. -1.10)
  for(let j=0;j<3;j++){
   const x=-2.02+.355*j
   f.part('box',x,1.914,-2.115,.024,.024,.395,'#c47834')
   line(row(16,a=>[x+.154*cos(a),1.756+.162*sin(a),-1.961]).concat([[x+.154,1.756,-1.961]]),.012,silver)
   jewel(x,1.916,-1.92,.038,.038,.038,YEL)
   for(let i=-2;i<=2;i++)jewel(x+.154*sin(i*.46),1.756-.162*cos(i*.46),-1.961,.046,.048,.048,beats[(j+i+4)%4])
   f.part('box',x,1.976,-1.873,.21,.021,.095,cream,0,0,true)
  }
  glow(-1.66,1.82,-2.18,.68,.38,'#ffa238',.42)
  // Left middle shelf: stacked mint & periwinkle collectible synth boxes
  shelf(-1.66,1.16,1.18)
  for(const [bx,bw,bh,col,lid] of [[-2.04,.28,.22,'#4ea0c8','#8ce0ff'],[-1.72,.26,.34,'#7ec482','#c6f5a4'],[-1.40,.26,.36,'#88cc8a','#d2faae']]){
   f.part('box',bx,1.16+bh*.5,-1.94,bw,bh,.24,col)
   f.part('box',bx,1.16+bh+.016,-1.94,bw+.016,.032,.255,lid)
   tile(bx,1.16+bh*.58,-1.818,bw*.66,.038,'#fff2a8','#ffe070')
  }
  f.part('box',-1.66,1.59,-1.90,.86,.016,.09,'#ffe8a6',0,0,true)
  glow(-1.66,1.38,-2.18,.62,.32,'#ff9e36',.38)
  // Left lower shelf: two angled satin-lined plum trays of glowing collectible sound orbs
  shelf(-1.66,.60,1.18)
  for(const [ti,tx] of [-1.94,-1.38].entries()){
   f.part('box',tx,.70,-1.94,.46,.16,.30,'#541e4d',0,-.24)
   f.part('box',tx,.72,-1.92,.40,.10,.24,'#2d0d34',0,-.24)
   for(let k=0;k<4;k++){
    const ox=tx-.135+k*.09
    jewel(ox,.76,-1.91,.044,.044,.044,beats[(ti*2+k)%4])
   }
  }
  glow(-1.66,.86,-2.18,.60,.28,'#ff9634',.36)

  // Right shelf architectural dividers & warm brass-lipped bays
  for(const du of [1.24,2.66,3.76])f.part('box',du,1.06,-2.04,.095,1.94,.56,'#4d1c4a')
  // Right Bay 1: upper tier (3 Pixel Pod retail cartons) + lower tier (echo spiral blister cards & mini synth)
  shelf(1.95,1.06,1.32)
  for(let i=0;i<3;i++){
   const x=1.55+i*.40
   f.part('box',x,1.31,-1.93,.29,.48,.16,'#642256')
   tile(x,1.47,-1.848,.26,.095,'#c23e7e','#6a2956')
   tile(x,1.45,-1.844,.14,.014,cream)
   tile(x,1.22,-1.846,.19,.175,'#f25018','#ffa46c')
   dial(x,1.295,8,[[.086,-1.844,'#ffaf6a'],[.064,-1.836,VIO],[.056,-1.831,ink]])
   for(let j=0;j<4;j++)tile(x+(j-1.5)*.022,1.295,-1.829,.016,.014,beats[j])
   for(const s of [-1,1])jewel(x+s*.048,1.178,-1.836,.020,.020,.012,s<0?LIME:COB)
   for(let j=-1;j<2;j++)jewel(x+j*.048,1.402-.012*j*j,-1.834,.022,.024,.022,beats[j+1])
  }
  shelf(1.95,.462,1.32)
  for(let i=0;i<2;i++){
   const x=1.52+i*.34
   f.part('box',x,.695,-1.92,.25,.42,.12,'#342254')
   tile(x,.83,-1.858,.22,.082,'#7c62c8','#4b3682')
   dial(x,.66,10,[[.094,-1.852,'#a4d8f2'],[.082,-1.822,'#7c62ff'],[.070,-1.808,'#1548b2']])
   line(row(14,(_,k)=>[x+(.070-k*.0042)*cos(.84*k),.66+(.070-k*.0042)*sin(.84*k),-1.798]),.009,silver)
  }
  // Right Bay 2: miniature golden triangular string synth (harp) + orbital chime globe on brass pedestals
  shelf(3.21,.703,1.02)
  turned(...f.at(3.16,.703,-1.945),10,[[.11,0,'#8c4a24'],[.095,.028,'#e5a040'],[.032,.042,'#ffd878'],[.026,.12,'#c87c32']])
  const keys=[[2.89,.831,-1.945],[3.16,1.475,-1.945],[3.50,1.018,-1.945],[2.89,.831,-1.945]]
  line(keys,.024,gold)
  for(let j=0;j<3;j++)jewel(...keys[j],.044,.044,.042,beats[j])
  for(let i=1;i<10;i++){
   const t=i/10,u=2.89+.61*t,top=t<.443?.831+1.454*t:1.475-.820*(t-.443)
   line([[u,.831+.187*t,-1.945],[u,top,-1.945]],.006,[cream,YEL,'#ffe6b2'])
  }
  turned(...f.at(3.52,.703,-1.914),8,[[.075,0,'#7e4022'],[.062,.024,'#e5a040'],[.018,.24,'#c87c32']])
  jewel(3.52,1.008,-1.914,.096,.090,.092,VIO)
  line(row(14,a=>[3.52+.135*cos(a),1.008+.032*cos(a)+.048*sin(a),-1.914+.108*sin(a)]),.010,gold)
  // Right Bay 3: pair of split amethyst hand drums with brass lashings, chartreuse skins & mallets
  shelf(4.19,.703,.82)
  for(const s of [-1,1]){
   const x=4.16+s*.195,dh=s*.028
   turned(...f.at(x,.703,-2.03),10,[
    [.116,0,'#521238'],[.130,.048,'#ff9e4c'],[.154,.195,'#b444f6',.016],
    [.156,.322+dh,'#58227e'],[.170,.346+dh,'#ffaa48'],[.156,.368+dh,cream],
    [.136,.372+dh,'#b8e420'],[.078,.373+dh,'#e4ff6a'],[0,.373+dh,'#4c9c46']
   ])
   for(let k=0;k<6;k++){
    const a=k*tau/6,a2=(k+.5)*tau/6
    line([[x+.130*cos(a),.75,-2.03+.130*sin(a)],[x+.162*cos(a2),1.04+dh,-2.03+.162*sin(a2)]],.006,gold)
   }
   line([[x-.112,.734,-1.81],[x+.084,.736,-1.81]],.014,gold)
   jewel(x+.096,.746,-1.81,.040,.040,.040,LIME)
  }
  // Warm golden under-shelf downlights & soft bay washes across all right bays
  for(const x of [1.62,2.28,3.21,4.18]){
   f.part('box',x,1.977,-1.911,.39,.034,.20,'#6d3456')
   f.part('box',x,1.954,-1.911,.28,.014,.14,'#ffe8aa',0,0,true)
   glow(x,1.76,-2.18,.42,.44,'#ff9a2e',.50)
  }
  f.part('box',1.95,1.02,-1.91,.96,.014,.09,'#ffe4a2',0,0,true)
  glow(1.95,.78,-2.18,.58,.32,'#ff9830',.34)
 }

 // =====================================================================================================
 // ECHO PULSE (Products #281, active again; #282 retired) and EFFECTS DIAL (Products #283) -- music2 seat.
 // Echo Pulse: an alien drum for the bohemian music corner of the north run L2/W. The rawhide skin, surf wave and kraft tag are gone.
 // imgB45 (Local Astra's B4 master): the head now carries the master's carved copper rim with its ECHO PULSE lettering and rope lashings, flowing glass
 // ribbons with waveform pulses and three touch centres. Shown in its TAP state: rings of light lift off the teal touch centre (static).
 //   Station at (-10.9, 76.8), facing south, mirrored from the Taffy pod. Plinth 1.8 x 1.0 m (x -11.8..-10.0, z 76.3..77.3), top y 6.37.
 //   Head 0.94 m across (about 2.3x), tilted back 29 degrees to face a cart. 1.25 m to the run L2/W (z 79.05); open on the other three sides.
 // Effects dial: #283's slim device (knurled dial, bars, power ring, cable, hanging blister card) kept whole in its own small display beside Echo Mix.
 //   The Fix & Flow wordmark and scene are gone; the card carries the Echo Mix spiral badge and "Effects Dial". Plinth (-8.2, 70.0), 0.53 m east of Echo Mix, 0.55 m from the east wall.
 // =====================================================================================================
 const PAL8=['#ff5a4a','#ff9a2a','#ffd43a','#9be82a','#2ee6c8','#2a8bff','#7a4dff','#ff4fb8']
 // A tilted painted plane on a frame plane pl (tilt as in frame.plane), centre (a,b) at c, size w x h, optionally ignoring depth writes for overlays.
 function tplate(f,pl,tilt,a,b,c,w,h,key,paint){
  if(!mats.has(key)){
   const cw=512,ch=Math.max(64,Math.round(512*h/w))
   const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
   paint(cv.getContext('2d'),cw,ch)
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   mats.set(key,new T.MeshBasicMaterial({map:t,side:T.DoubleSide,transparent:true,alphaTest:.04}))
  }
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mats.get(key));m.position.copy(V(...pl.P(a,b,c)))
  m.quaternion.copy(qy(f.ry).multiply(qx(tilt)));G1.add(m)
 }
 // The far side of a display card, seen from Cast Parade: a framed felt board with ringed discs, hooks and coiled leads. P takes across, up, out.
 function cardBack(put3,P,at,w,h0,h1,kind){
  const h=h1-h0,m=(h0+h1)/2,felt=kind?'#12666c':'#7a1f63',edge=kind?'#ff8a3c':'#ffb533'
  put3('box',0,m,.006,w-.03,h-.02,.012,felt)
  for(const s of [-1,1]){put3('box',s*(w/2-.02),m,.018,.05,h+.03,.034,edge);put3('box',0,s>0?h1:h0,.018,w+.02,.05,.034,edge);for(const q of [0,1])put3('seed',s*(w/2-.02),q?h1:h0,.03,.042,.042,.04,'#c9862f')}
  for(let i=0;i<11;i++){const q=w/11,t=[.04,.1,.05,.14,.08,.03,.09,.15,.06,.11,.04][10-i];put3('box',-w/2+q*(i+.5),h1+.02+t/2,.012,q-.012,t,.02,[felt,edge][i%2])}
  for(let i=1;i<5;i++)put3('box',-w/2+w*i/5,m,.014,.008,h-.06,.006,kind?'#0c4a55':'#5a1450')
  const disc=(x,y,r,c)=>press(P,x,y,16,[[r,.014,'#1c1030'],[r,.028,'#3b2560'],[r*.86,.031,'#5d3f8c'],[r*.84,.031,'#2a1a48'],[r*.62,.032,'#5d3f8c'],[r*.6,.032,'#2a1a48'],[r*.42,.034,c],[r*.3,.034,'#fff0c0'],[r*.1,.036,c],[0,.036,'#2a1a48']])
  const coil=(x,y,c)=>{put3('post',x,y+.075,.035,.022,.07,.022,'#e2a23c',PI/2);wire(sequence(22,i=>P(x+(.055+.004*(i%3))*sin(i*.86),y+.02+(.07+.002*i)*cos(i*.86),.024+.0016*i)),.009,c)}
  if(kind){disc(-.19,m+.16,.13,'#ff4f9a');coil(.02,m+.2,['#d6ff38','#ffffc2','#5fae2a']);coil(.22,m+.2,['#ff8a3c','#ffe0a0','#c4501c']);coil(-.24,m-.17,['#29d6ff','#c4ffff','#1548ce'])}
  else{disc(-.33,m+.2,.15,'#28d6c8');disc(0,m+.24,.17,'#ff9a2a');disc(.33,m+.2,.15,'#b06cff');coil(-.38,m-.2,['#29d6ff','#c4ffff','#1548ce']);coil(.38,m-.2,['#d6ff38','#ffffc2','#5fae2a'])}
  put3('post',kind?.12:0,m-.02,.045,.026,.09,.026,'#e2a23c',PI/2);headSet((x,y,z)=>at((kind?.12:0)+x,m-.2+y,.07+z),kind?5:4,.92)
  for(let i=0;i<(kind?7:10);i++){const n=kind?7:10,x=(i+.5-n/2)*(w-.12)/n,b=.05+.045*(1+sin(i*1.9));put3('box',x,h0+.06+b/2,.022,.034,b,.012,[PINK,YEL,AQUA,LIME][i%4],0,true)}
 }
 // Translucent ring of light on a frame plane: torus in the plane's XY, lifted by c.
 function lightRing(f,pl,tilt,a,b,c,rad,tube,col,op){
  const m=new T.Mesh(new T.TorusGeometry(rad,tube,6,72),new T.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false}))
  m.position.copy(V(...pl.P(a,b,c)));m.quaternion.copy(qy(f.ry).multiply(qx(tilt)));G1.add(m)
 }
 // An image plane on a frame plane pl (same placement as tplate): the runtime copy of an approved master, natural aspect, no stretching.
 function iplate(f,pl,tilt,a,b,c,w,h,url){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),imgMat(url,T.DoubleSide));m.position.copy(V(...pl.P(a,b,c)))
  m.quaternion.copy(qy(f.ry).multiply(qx(tilt)));G1.add(m)
 }
 // ECHO PULSE as redrawn from Local Astra's B4 master (imgB45): a carved copper-wood rim with the ECHO PULSE lettering and cream rope lashings,
 // and a skin of flowing glass ribbons with waveform pulses and THREE touch centres (teal upper right, orange left, magenta lower right), each a
 // pearl bead in concentric rings. The head is the master's own drum art (384 px disc, logos/echopulse-drum.png); the rim, bead relief, lashing knots,
 // body and legs are modelled round it. The tap state is the same static rings of light, now rising from the teal touch centre.
 {
  const f=frame(-10.9,Y1,76.8,-PI/2)
  const TILT=-.5,R=.47,WOOD='#5a3016',COPPER='#b8702a',ROPE='#ead7a6'
  // touch centres in head-plane metres (a right, b up), measured on the master as fractions of the rim radius
  const TOUCH=[[.38*R,.45*R,'#aef8ff',AQUA],[-.59*R,.04*R,'#ffd2a0',TAN],[.21*R,-.46*R,'#ffb6ff',PINK]]
  // plinth: oatmeal, pale in grayscale, with a rainbow dash trim and a plain name plate
  f.part('box',0,.18,0,1.8,.36,1.0,'#e8d6b8')
  f.part('box',0,.05,0,1.86,.1,1.06,'#b79a74')
  f.part('box',0,.365,0,1.82,.03,1.02,'#f7ecd6')
  for(let i=0;i<9;i++)f.part('box',-.8+i*.2,.27,.501,.15,.035,.006,PAL8[i%8],0,0,true)
  sign('Echo Pulse',...f.at(0,.13,.502),1.0,.15,'#e8d6b8',f.ry,'#3a2858')
  // the hero drum: root legs, wood body, copper hoop, rope lashings, and the master's head art
  const h=f.plane(0,1.0,-.1,TILT)
  const lg=(u,v0)=>beam(f.at(u*1.25,.39,v0),h.P(u,-.34,-.1),.03,'#6b3b4f')
  lg(-.34,.12);lg(.34,.12)
  beam(f.at(0,.39,-.4),h.P(0,.05,-.16),.03,'#6b3b4f')
  h.p('post',0,0,-.08,R*.97,.16,R*.97,WOOD,0,false,PI/2)
  h.p('post',0,0,-.012,R*1.0,.04,R*1.0,COPPER,0,false,PI/2)
  for(let k=0;k<14;k++){
   const an=k*tau/14+.2
   h.p('stone',R*1.0*cos(an),R*1.0*sin(an),-.01,.022,.034,.02,ROPE,an)
  }
  iplate(f,h,TILT,0,0,.012,R*2,R*2,echoDrum)
  // three pearl beads, one in each touch centre, with a faint halo so the centres read at night and in grayscale
  for(const [a,b,pearl,col] of TOUCH){
   h.p('seed',a,b,.03,.034,.034,.026,pearl,0,true)
   lightRing(f,h,TILT,a,b,.016,.1,.005,col,.7)
  }
  // TAP state: a bright contact flare and two ripples on the teal touch centre, then five rings of light lifting off and widening, fading as they rise
  const [ta,tb]=TOUCH[0]
  h.p('seed',ta,tb,.05,.035,.035,.02,'#ffffff',0,true)
  lightRing(f,h,TILT,ta,tb,.022,.09,.008,'#ffffff',.95)
  lightRing(f,h,TILT,ta,tb,.022,.18,.007,'#fff6d6',.8)
  const RING=[[.07,.27,.018,AQUA,.95],[.2,.35,.015,'#7dffb0',.8],[.35,.43,.013,YEL,.62],[.53,.52,.011,PINK,.45],[.74,.61,.009,VIO,.3]]
  for(const [c,r,t,col,op] of RING)lightRing(f,h,TILT,ta,tb,c,r,t,col,op)
  // two idle stock-size drums on the plinth: no rings, so the tap reads as the event
  for(const u of [-.68,.68]){
   const m=f.plane(u,.38,.14,TILT),r=.16
   m.p('post',0,.17,-.05,r,.06,r,WOOD,0,false,PI/2)
   m.p('post',0,.17,-.012,r*1.03,.02,r*1.03,COPPER,0,false,PI/2)
   iplate(f,m,TILT,0,.17,.01,r*2,r*2,echoDrum)
   m.p('stone',0,.0,-.07,.2,.06,.1,'#6b3b4f')
  }
  // floor ripples: the tap travels into the room
  for(const [r,c] of [[1.3,'#f3b5d3'],[1.6,'#a9e6ef']])put('band',-10.9,FL+.012,76.8-.2,r,r,.12,c,PI/2)
 }

 {
  const f=frame(-9.7,Y1,70,PI/2),at=(x,y,z)=>f.at(x,y,.35+z)
  cardBack((k,x,y,z,w,h,d,c,tilt=0,lit=false)=>f.part(k,x,y,.35+z,w,h,d,c,0,tilt,lit),at,at,1.1,.86,1.79,0)
  f.part('box',0,.44,.405,.96,.56,.02,'#5a1b52');for(const s of [-1,1])f.part('box',s*.3,.44,.42,.05,.5,.02,'#ffb533',s*.5)
  const g=frame(-8.2,Y1,70,PI/2),pl=g.plane(0,.67,.1575,.12)
  cardBack((k,x,y,z,w,h,d,c,tilt=0,lit=false)=>pl.p(k,x,y,z,w,h,d,c,0,lit,tilt),pl.P,pl.P,.78,.03,.79,1)
  g.part('box',0,.33,.285,.68,.42,.02,'#0f4a55');for(const s of [-1,1])g.part('box',s*.2,.33,.3,.045,.38,.02,'#ff8a3c',s*.5)
 }
 {
  const f=frame(-8.2,Y1,70.0,-PI/2)
  const CH='#1b1d28',GL='#bfe6f2',STEEL='#c9cfd8',PEARL='#f1ecf7',DARK='#2c2e40'
  sampleShelf(f,.8,.62,.55)
  f.part('box',0,.635,0,.82,.03,.57,'#f6f2fa')
  sign('Effects Dial',...f.at(.113,.514,.287),.453,.078,'#e1dcec',f.ry,'#232634')
  f.part('box',0,.655,-.17,.5,.03,.16,'#9d98b4')
  const TL=-.12,pl=f.plane(0,.67,-.14,TL)
  // the hanging card, its sound-wave shoulder and hang slot
  pl.p('box',0,.4,0,.78,.8,.035,CH)
  const WAVE=[.04,.1,.05,.14,.08,.03,.09,.15,.06,.11,.04]
  WAVE.forEach((hh,i)=>{
   const u=-.45+i*.09
   if(Math.abs(u)>.41)return
   pl.p('box',u,.8+hh/2,0,.09,hh,.035,CH)
   pl.p('box',u,.8+hh+.004,.012,.09,.01,.012,u<0?COB:TAN,0,true)
  })
  pl.p('box',0,.86,.02,.16,.035,.012,'#4a4560')
  tplate(f,pl,TL,0,.72,.0195,.7,.14,'dial-head',(a,cw,ch)=>{
   a.fillStyle=CH;a.fillRect(0,0,cw,ch)
   spiralInk(a,ch*.52,ch*.5,ch*.34,ch*.075)
   a.fillStyle='#fff2ce';a.font=`900 ${Math.round(ch*.57)}px sans-serif`;a.textAlign='left';a.textBaseline='middle'
   a.fillText('EFFECTS DIAL',ch*1.05,ch*.52,cw-ch*1.15)
  })
  tplate(f,pl,TL,0,.05,.0195,.5,.06,'dial-foot',(a,cw,ch)=>{
   a.fillStyle=CH;a.fillRect(0,0,cw,ch)
   a.fillStyle='#aeb6c4';a.font=`700 ${Math.round(ch*.62)}px sans-serif`;a.textAlign='center';a.textBaseline='middle'
   a.fillText('E C H O   M I X',cw/2,ch*.54,cw*.9)
  })
  // clear blister: two cavities, one for the device and one for the cable
  for(const [b0,b1] of [[.34,.58],[.09,.3]])for(const [a,b,w,hh] of [[0,b0,.72,.02],[0,b1,.72,.02],[-.36,(b0+b1)/2,.02,b1-b0],[.36,(b0+b1)/2,.02,b1-b0]])pl.p('box',a,b,.03,w,hh,.03,GL)
  // the device, kept whole: pearl slab with rounded ends, dark control panel, knurled dial, three bars, display, power ring
  const B=.46
  pl.p('box',0,B,.04,.56,.17,.05,PEARL)
  for(const s of [-1,1])pl.p('post',s*.28,B,.04,.085,.05,.085,PEARL,0,false,PI/2)
  pl.p('box',-.14,B,.067,.27,.15,.01,DARK)
  for(const k of [-1,0,1])pl.p('box',-.235,B+k*.042,.075,.065,.014,.008,COB,0,true)
  pl.p('post',-.12,B,.082,.066,.025,.066,STEEL,0,false,PI/2)
  press(pl.P,-.12,B,16,[[.078,.073,AQUA],[.07,.09,['#242340','#b5aed0']],[.06,.101,['#545371','#dfedff','#8a8ea6','#fdf7ef']],[0,.103,'#dddfee']])
  pl.p('box',-.12,B+.03,.106,.008,.03,.006,TAN,0,true)
  pl.p('box',.1,B+.01,.067,.15,.095,.008,'#232536')
  for(const k of [-1,0,1])pl.p('box',.075,B+.01+k*.028,.074,.07,.013,.006,COB,0,true)
  for(const k of [-.5,.5])pl.p('box',.145,B+.01+k*.03,.074,.04,.013,.006,TAN,0,true)
  pl.p('post',.225,B+.01,.07,.036,.012,.036,DARK,0,false,PI/2)
  press(pl.P,.225,B+.01,12,[[.039,.078,TAN],[.031,.079,YEL],[.026,.079,'#242037'],[0,.079,DARK]])
  // the flowing light pipe that crosses the slab: cobalt, then tangerine
  const SP=[[-.01,.51],[.01,.49],[.04,.44],[.09,.405],[.16,.395],[.22,.4],[.26,.39]]
  wire(SP.slice(0,4).map(([a,b])=>pl.P(a,b,.084)),.012,[COB,AQUA,COB,COB])
  wire(SP.slice(3).map(([a,b])=>pl.P(a,b,.084)),.012,[TAN,YEL,TAN,TAN])
  // the cable in its own cavity, ending in a ringed plug
  const CB=[[-.22,.12],[-.31,.17],[-.31,.25],[-.2,.28],[-.06,.2],[.04,.13],[.14,.16],[.2,.2]]
  pl.p('box',0,.198,.03,.698,.179,.011,'#0d1230')
  wire(CB.map(([a,b])=>pl.P(a,b,.054)),.012,['#2f7059',LIME,'#dfff99','#92dd2f'])
  const scope=sequence(19,i=>pl.P(-.3+i*.027,.197+.028*sin(i*1.42)*(.6+.4*cos(i*.6)),.069))
  wire(scope,.008,['#20bbde','#acfffc','#33fff6'])
  pl.p('post',.26,.2,.05,.034,.1,.034,'#4a4668',PI/2)
  pl.p('post',.225,.2,.05,.038,.012,.038,'#aeb6c4',PI/2)
  pl.p('post',.3,.2,.05,.04,.012,.04,LIME,PI/2,true)
  // A sprung one-footed partner squashes the red button on the demo ledge.
  const push=f.at(-.252,.65,.145)
  turned(...push,12,[[.078,0,inkPulse],[.08,.024,'#84432e'],[.066,.033,brassPulse],[.052,.038,'#fe262d'],[.055,.075,'#ff3349'],[.044,.083,'#ff7969'],[0,.084,'#ffcdc1']])
  const sprite=frame(...push,-2.32),S=sprite.at
  const helix=sequence(19,i=>S(-.051*i/18+.032*cos(i*PI/3),.084+i*.009,.032*sin(i*PI/3)))
  wire(helix,.011,silver)
  sprite.part('stone',0,.096,0,.053,.02,.043,'#aa78ef')
  turned(...S(-.058,.32,0),9,[[0,-.099,'#443584'],[.071,-.074,'#7049af'],[.103,-.012,'#ac77fd'],[.1,.046,'#dba0ff'],[.056,.09,'#fec3ff'],[0,.1,'#fff6ff']])
  for(const i of [-1,1]){
   const x=-.058+i*.038
   wire([S(x,.38,.015),S(x+i*.038,.437+i*.021,.018)],.008,gold)
   sprite.part('stone',x+i*.038,.437+i*.021,.018,.016,.021,.016,PINK,0,0,true)
   wire([S(x-.019,.338,.098),S(x,.359,.102),S(x+.018,.339,.098)],.008,[inkPulse,inkPulse,inkPulse])
  }
  press(S,-.058,.298,9,[[.035,.092,inkPulse],[.03,.1,'#300837'],[0,.103,'#990f46']])
  sprite.part('stone',-.055,.28,.107,.024,.011,.006,CORAL,0,0,true)
  f.part('box',.27,.66,.18,.11,.022,.068,'#3a2748')
  for(const [du,c] of [[-.028,AQUA],[.028,TAN]]){
   f.part('post',.27+du,.702,.18,.019,.064,.019,c,0,0,true)
   f.part('post',.27+du,.74,.18,.021,.014,.021,'#e6a444')
  }
 }

 // =====================================================================================================
 // ELECTRO seat (Products #358 and #351): two small electronics displays in the sound garden, group sound1 (night lamps in night1).
 // STATIC BLOOM EARBUDS (Products #358, A+ preferred, keep the logo, colours, product and display language; the ear cuffs go to jewelry in A1):
 //   a navy velvet cushion drum with two shark-fin velvet horns behind it, two oversize alien earbuds (chrome teardrop pods, lime comet swoosh,
 //   red bead, crown knob, red-bolt cuff with a stability hook) on chrome cradles, a chrome charging case with an open bloom lid and lime slots,
 //   and the STATIC / Bloom logo plate on a mast (both sides). Drum centre (-11.0, 73.6), radius 0.85, top y 6.62. 2.3 m from the island L2/I,
 //   2.35 m from the Echo Pulse plinth, 1.5 m from the Chargepoint plinth.
 // GLOWCLIP POWER DUO (Products #351 Chargepoint, renamed because Chargepoint is a real company, keep the pack, both faces; #352 retired): a 1.0 x 1.3 m blister card with the front face (key-ring glow, latch)
 //   and the back face (clip rails, gold pins, latch) of the battery pack side by side, on a pale plinth at the east wall beside the Effects Dial.
 //   Plinth centre (-8.2, 71.7), x -8.6..-7.8, z 71.1..72.3, faces west. 0.83 m north of the Effects Dial plinth, 0.8 m from the east wall.
 // Details: coordination/art-room/applied/electro.md.
 // =====================================================================================================
 {
  const CX=-11.0,CZ=73.6,TOP=.54
  const NAVY='#2b3490',NAVY2='#4650c0',CHROME='#d6dce4',CHR2='#98a2ae',RED='#ff3a2a',BOLT='#ff4f6e',LIM='#c8ff2a',PUR='#3d2370'
  const f=frame(CX,FL,CZ,-PI/2)
  // velvet cushion drum with a lit lime ring at its foot
  put('post',CX,FL+TOP/2,CZ,.85,TOP,.85,NAVY)
  put('post',CX,FL+TOP-.05,CZ,.9,.1,.9,NAVY2)
  put('band',CX,FL+.03,CZ,.93,.93,.3,LIM,PI/2,0,0,true)
  put('post',CX,FL+.012,CZ,1.15,.024,1.15,'#e9e3d4')
  put('band',CX,FL+.03,CZ,1.12,1.12,.3,'#ff3a7a',PI/2,0,0,true)
  sign('Static Bloom earbuds',...f.at(0,.27,.87),.58,.12,'#14194f',f.ry,LIM)
  // two shark-fin velvet horns behind, curving outward
  for(const s of [-1,1]){
   const N=10
   for(let i=0;i<N;i++){
    const t=(i+.5)/N,dxdt=s*.5*1.6*Math.pow(t,.6),dydt=.85
    const x=s*(.12+.5*Math.pow(t,1.6)),y=TOP+.08+.85*t
    const wd=.46*Math.pow(1-t,.85)+.06,hh=.85/N*1.5
    f.part('box',x,y,-.3,wd,hh,.17*(1-.4*t),i%2?NAVY:'#323c9c',-Math.atan2(dxdt,dydt))
   }
   f.part('seed',s*.62,TOP+.93,-.3,.05,.05,.07,NAVY2)
  }
  // one earbud: an oversize teardrop pod on a chrome cradle. d = +1 puts the red bead on the east (inner side for the west bud)
  function bud(u0,d){
   const pl=f.plane(u0,TOP+.36,-.04,-.2)
   f.part('post',u0,TOP+.015,.0,.09,.03,.09,CHR2)
   f.part('post',u0,TOP+.16,-.01,.022,.3,.022,CHR2)
   f.part('seed',u0,TOP+.012,.0,.12,.008,.08,LIM,0,0,true)
   pl.p('seed',0,0,0,.21,.135,.045,CHROME)
   pl.p('spire',d*.3,-.01,0,.095,.2,.045,CHROME,-d*PI/2)
   pl.p('seed',0,0,.022,.18,.105,.03,PUR)
   pl.p('spire',d*.27,-.01,.022,.07,.15,.03,PUR,-d*PI/2)
   for(const k of [-1,0,1]){
    const P=[[-d*.15,k*.038],[-d*.06,k*.062+.005],[d*.05,k*.05],[d*.22,-.012+k*.008]].map(([a,b])=>pl.P(a,b,.055))
    tube(P,.011,LIM,true,true)
   }
   pl.p('seed',d*.32,-.012,.04,.04,.04,.038,RED,0,true)
   pl.p('post',-d*.04,.14,.005,.028,.035,.028,CHROME)
   for(const g of [-1,0,1])pl.p('box',-d*.04+g*.012,.145,.005,.004,.03,.032,CHR2)
   pl.p('box',-d*.27,0,0,.1,.15,.05,CHROME)
   pl.p('box',-d*.27,.03,.03,.012,.075,.01,BOLT,d*.55,true)
   pl.p('box',-d*.27,-.03,.03,.012,.06,.01,BOLT,d*.55,true)
   const H=[[-d*.31,0,0],[-d*.37,0,-.05],[-d*.34,0,-.13],[-d*.22,0,-.17]].map(([a,b,c])=>pl.P(a,b,c))
   tube(H,.013,CHR2,false,true)
  }
  bud(-.52,1);bud(.52,-1)
  // charging case: chrome pebble, two lime slots, open lid with a lime four-petal bloom and a red heart
  {
   const cv=.5
   f.part('seed',0,TOP+.06,cv,.22,.06,.15,CHROME)
   f.part('seed',0,TOP+.07,cv,.23,.02,.155,CHR2)
   for(const s of [-1,1])f.part('seed',s*.06,TOP+.12,cv,.045,.012,.08,LIM,0,0,true)
   const lid=f.plane(0,TOP+.08,cv-.13,-.5)
   lid.p('seed',0,.12,0,.22,.12,.03,CHROME)
   lid.p('seed',0,.12,.03,.17,.09,.012,'#1c2160')
   for(const [a,b] of [[-.055,0],[.055,0],[0,-.055],[0,.055]])lid.p('seed',a,.12+b,.04,.045,.045,.016,LIM,0,true)
   lid.p('seed',0,.12,.05,.025,.025,.016,RED,0,true)
  }
  // logo plate on a two-post chrome mast, readable from the south and from the north
  const LZ=CZ+.6
  for(const s of [-1,1])beam([CX+s*.62,FL+TOP,LZ-.02],[CX+s*.62,FL+1.8,LZ-.02],.022,CHR2)
  // imgB45 (N1, Products #358 master): the approved STATIC / Bloom emblem, centred on the 17:11 plate with even navy margins (27 px each side, 39 px top and bottom
  // of the 512 px copy), the same art on both faces so it reads from the south and the north. Backing is the master's own navy.
  const sbPlane=ang=>{
   const m=new T.Mesh(new T.PlaneGeometry(1.7,1.1),imgMat(staticBloom,T.FrontSide))
   m.position.copy(V(CX,FL+2.3,ang?LZ+.015:LZ));m.rotation.y=ang;G1.add(m)
  }
  sbPlane(0);sbPlane(PI)
  put('box',CX,FL+2.3,LZ+.007,1.72,1.12,.012,'#0d103a')
 }
 {
  // CHARGEPOINT POWER DUO: the Chargepoint pack kept whole, front and back face, on its blister card. Faces west into the room.
  const f=frame(-8.2,FL,71.7,PI)
  const GREEN='#3cff2a',GUN='#6a7279',GUN2='#8a9298',BLK='#0b0d0e',GOLD='#e0b040'
  f.part('box',0,.27,0,1.2,.54,.8,'#dfe6e1')
  f.part('box',0,.05,0,1.26,.1,.86,'#8ea199')
  f.part('box',0,.555,0,1.22,.03,.82,'#f2f6f3')
  f.part('box',0,.4,.401,1.1,.035,.006,GREEN,0,0,true)
  sign('Power Duo',...f.at(0,.2,.402),.9,.15,'#dfe6e1',f.ry,'#0f2a22')
  const TL=-.12,pl=f.plane(0,.57,-.12,TL)
  pl.p('box',0,.65,0,1.0,1.3,.04,'#14372e')
  tplate(f,pl,TL,0,.65,.0215,1.0,1.3,'cp-card',(a,cw,ch)=>{
   a.fillStyle='#14372e';a.fillRect(0,0,cw,ch)
   a.fillStyle='#2fe02a';a.beginPath();a.moveTo(0,ch*.62);a.lineTo(0,ch*.8);a.lineTo(cw,ch*.4);a.lineTo(cw,ch*.22);a.closePath();a.fill()
   a.fillStyle='#0a1c17';a.beginPath();a.roundRect(cw*.4,ch*.02,cw*.2,ch*.028,6);a.fill()
   // the GlowClip wordmark and POWER DUO are the N2 master's art (imgB45), laid over the card below
   a.fillStyle='#1f7a1c'
   for(let i=0;i<16;i++)a.fillRect(cw*(.08+i*.056),ch*.975,3,ch*.02)
  })
  // imgB45 (N2, Products #351 master): only the GlowClip wordmark (clip emblem and lettering) and the POWER DUO line, natural aspect, transparent. The devices
  // stay modelled below; the master's blister, devices and card are not printed again.
  iplate(f,pl,TL,0,1.144,.0232,.72,.72*86/351,glowWord)
  iplate(f,pl,TL,0,.0845,.0232,.6,.6*41/237,glowDuo)
  // clear blister round both devices
  const GL='#cfeee8'
  for(const [a,b,w,hh] of [[0,.2,.92,.02],[0,1.03,.92,.02],[-.46,.615,.02,.85],[.46,.615,.02,.85],[0,.615,.02,.85]])pl.p('box',a,b,.04,w,hh,.03,GL)
  function capsule(a0,b0,W,H,c,col,t){
   pl.p('box',a0,b0,c,W,H-W,t,col)
   pl.p('post',a0,b0+(H-W)/2,c,W/2,t,W/2,col,0,false,PI/2)
   pl.p('post',a0,b0-(H-W)/2,c,W/2,t,W/2,col,0,false,PI/2)
  }
  const B=.62
  function latch(a0){
   pl.p('box',a0,B-.325,.082,.16,.075,.05,'#1a1c1d')
   for(const k of [-1,0,1])pl.p('box',a0,B-.34+k*.018,.11,.13,.007,.012,'#3a3e40')
  }
  // front face: gunmetal body, black inlay, a lit ring on a stem running to the latch
  {
   const a0=-.23
   capsule(a0,B,.36,.74,.06,GUN,.05)
   capsule(a0,B+.02,.26,.62,.088,BLK,.012)
   const ring=[];for(let i=0;i<=24;i++){const an=i*tau/24;ring.push(pl.P(a0+.085*cos(an),B+.16+.085*sin(an),.098))}
   tube(ring,.006,GREEN,true,true)
   beam(pl.P(a0,B+.075,.098),pl.P(a0,B-.3,.098),.006,GREEN,true)
   latch(a0)
  }
  // back face: dark inlay, two tall clip rails, a bridge, five gold pins and the same latch
  {
   const a0=.23
   capsule(a0,B,.36,.74,.06,GUN,.05)
   capsule(a0,B+.02,.26,.62,.088,'#23272a',.012)
   for(const s of [-1,1])pl.p('box',a0+s*.07,B+.15,.1,.05,.34,.03,BLK)
   pl.p('box',a0,B-.03,.1,.19,.05,.03,BLK)
   for(let k=0;k<5;k++)pl.p('seed',a0+(k-2)*.03,B-.12,.1,.011,.017,.011,GOLD)
   latch(a0)
  }
 }
 // L2/I. The stock system places the top pitches at v=.45, with
 // their full depth extending to v=.15. Keep the miniature instruments
 // on the rear pick side and fit the wearable samples to the pack fronts.
 {
  const f=frame(-13,FL,70,-PI/2)
  f.part('box',0,.134,0,2.8,.066,.74,'#5b3457')
  f.part('box',0,.165,0,2.78,.014,.731,'#ad7393')
  f.part('box',0,.925,.38,2.7,.014,.022,'#ffdf98',0,0,true)
  const packs=['#e84653','#392998','#ec7549','#117673','#a62868','#51327c','#fd8f2e']
  const stripe=(u,y,z,w,c,t)=>{
   const path=[[-.49,.03],[-.23,.026],[.12,.068],[.3,.083],[.49,.076]]
   const edge=d=>path.map(([a,b])=>pt(f.at(u+a*w,y+b+d,z),c))
   join(edge(t),edge(t+.015),false)
  }
  // Alternating graphic spines and moulded fronts below the rail.
  for(let i=0;i<7;i++){
   const u=(i-3)*.375,h=.357+.075*rnd(i),id=i>>1
   const c=packs[i],trim=phones[id][0]
   f.part('box',u,.172+.5*h,0,.339,h,.493,c)
   f.part('box',u,.172+h,0,.34,.025,.497,trim)
   for(const side of [-1,1]){
    const B=frame(...f.at(u,.172,side*.25),side===1?-PI/2:PI/2)
    if(i%2===0){
     headSet((x,y,z)=>B.at(x,y+.117,z+.009),id,.762,true)
     B.part('box',0,.027,.008,.29,.026,.008,trim)
    }else{
     for(let j=0;j<5;j++){
      const height=[.089,.154,.119,.175,.097][j]
      B.part('box',(j-2)*.049,.164+height/2,0,.026,height,.009,ivoryPulse,0,0,true)
     }
    }
   }
   if(i%2){stripe(u,.174,.253,.338,trim,0);stripe(u,.174,.253,.338,'#ffdb81',.03)}
  }
  for(const side of [-1,1]){
   f.part('box',0,.948,side*.44,2.97,.084,.026,'#57264d')
   f.part('box',0,.986,side*.445,2.97,.013,.025,'#ffb66d')
   f.part('box',0,.131,side*.396,2.85,.084,.06,'#4c214a')
   for(let i=0;i<4;i++)f.part('box',side*(1.336-.046*i),.135,.431,.024,.048,.008,brassPulse,0,0,true)
  }
  // Original pitch centres and heights of the scheduled front packs.
  for(const [i,u] of [-1.2875,-.9725,-.62,-.25,.15,.55,.95].entries()){
   const id=Math.max(0,i-3),w=i<3?.288:.341,h=i<2?.28:i===2?.512:.435
   const [band,cup,shine,pad]=phones[id]
   const bg=i<3?packs[i]:pad
   f.part('box',u,1.012+h/2,.449,w,h,.013,bg)
   f.part('box',u,1.011+h,.453,w,.012,.012,band,0,0,true)
   f.part('box',u-w*.47,1.01+h/2,.456,.016,h,.008,shine)
   if(i<3){
    stripe(u,1.023,.46,w,'#fff28d',0);stripe(u,1.023,.46,w,band,.031)
    for(let j=0;j<4;j++)f.part('box',u-.075+j*.044,1+h*.668,.46,.021,h*[.2,.32,.15,.255][j],.008,'#ffec86',0,0,true)
    continue
   }
   const y=id===3?1.133:1.144
   const P=(x,h,v)=>f.at(u+x,y+h,.488+v)
   f.part('box',u,1.021,.451,.275,.034,.117,'#472641')
   f.part('box',u,1.042,.462,.23,.012,.091,brassPulse)
   if(id===3){
    f.part('box',u,1.143,.464,.296,.228,.054,'#663579',0,-.17)
    f.part('box',u,1.071,.497,.305,.063,.145,cup)
   }else wire([P(0,-.098,-.014),P(0,.235,-.014)],.012,gold)
   headSet(P,id,.807)
   const tag=u+.126
   wire([P(.094,-.048,.04),f.at(tag,1.011,.523),f.at(tag+.016,.969,.528)],.005,gold)
   f.part('box',tag,.957,.531,.068,.094,.01,band,.21,0,true)
   for(let j=-1;j<=1;j++)f.part('box',tag+j*.014,.957,.538,.006,j?.024:.049,.005,inkPulse)
  }
  const tie=sequence(22,i=>f.at(-1.213+.186*cos(i*.299),.916+.037*sin(i*.598),.467+.011*sin(i*.299)))
  wire(tie,.009,['#871334','#ff4e80','#fff2bb','#e62f67'])
  f.part('box',-1.208,.914,.471,.037,.088,.032,brassPulse)
  // The harp and globe are visible through the side of the rack.
  // Tiny bowed harp in the free strip behind the rightmost pack (sculpted soundbox + tuning pegs + aqua orb).
  const harp=(u,h)=>f.at(1.19+u,1+h,-.22)
  f.part('box',1.19,1.028,-.22,.36,.058,.28,'#422a4e')
  f.part('box',1.19,1.064,-.22,.31,.03,.23,'#8d4f42')
  wire([harp(-.05,.07),harp(-.228,.388),harp(.02,.475),harp(.165,.524),harp(.06,.07)],.022,gold)
  for(let i=0;i<6;i++){
   const u=-.184+i*.061
   wire([harp(u,.396+i*.023),harp(u*.32,.077)],.006,i%2?silver:gold)
   f.part('stone',1.19+u,1.41+i*.023,-.22,.014,.014,.014,'#ffdf78')
  }
  f.part('round',1.355,1.524,-.22,.044,.044,.044,AQUA,0,0,true)
  // 1) Mini Orbital Chime Astrolabe Globe beside the harp
  {
   const u=.76,v=-.26
   f.part('post',u,1.022,v,.1,.044,.1,'#4d305c')
   f.part('post',u,1.052,v,.068,.018,.068,'#e5a244')
   f.part('post',u,1.115,v,.018,.11,.018,'#c88438')
   turned(...f.at(u,1.21,v),10,[[0,-.085,'#19486a'],[.075,-.04,'#2a7ca6'],[.085,.02,'#48c4d8'],[.05,.075,'#a8f8ff'],[0,.085,'#e0ffff']])
   f.part('band',u,1.21,v,.125,.125,.24,'#f0b84a',.38,.42)
   f.part('band',u,1.21,v,.11,.11,.22,'#ffe184',-.52,.8)
   f.part('stone',u+.105,1.26,v+.03,.024,.024,.024,CORAL,0,0,true)
  }
 }
 // The remaining instruments present their controls to the north aisle.
 {
  const f=frame(-13,FL,70,PI/2)
  // 2) Miniature Candy Desktop Synth Keyboard
  {
   const u=-.18,v=.28
   f.part('box',u,1.045,v,.52,.09,.22,'#472c5e')
   f.part('box',u,1.095,v,.5,.02,.2,'#f2e5d4')
   f.part('box',u,1.155,v-.055,.46,.11,.09,'#6d4588')
   f.part('box',u,1.16,v-.008,.36,.06,.014,'#1a1430')
   for(let i=0;i<6;i++)f.part('box',u-.12+i*.048,1.152,v-.002,.024,.018+.028*(i%3?1:.4),.01,i%2?AQUA:YEL,0,0,true)
   // Miniature sculpted white & plum piano keys along the front step
   for(let i=0;i<9;i++)f.part('box',u-.2+i*.05,1.106,v+.048,.042,.018,.082,'#fff8eb')
   for(const i of [0,1,3,4,5,7])f.part('box',u-.175+i*.05,1.118,v+.026,.024,.022,.048,'#2c1b40')
   // Arched golden harmonic crown & twin candy rotary knobs
   wire([f.at(u-.13,1.205,v-.055),f.at(u-.07,1.285,v-.055),f.at(u,1.315,v-.055),f.at(u+.07,1.285,v-.055),f.at(u+.13,1.205,v-.055)],.014,gold)
   f.part('stone',u,1.315,v-.055,.026,.026,.026,CORAL,0,0,true)
   f.part('post',u-.19,1.16,v-.002,.022,.024,.022,PINK,0,PI/2)
   f.part('post',u+.19,1.16,v-.002,.022,.024,.022,LIME,0,PI/2)
  }
  // 3) Brushed-brass rack of 5 Mini Translucent Sound-Vials
  {
   const u=.38,v=.30
   f.part('box',u,1.022,v,.34,.044,.11,'#4a2f56')
   f.part('box',u,1.046,v,.32,.012,.095,'#e2a046')
   const vCols=[CORAL,YEL,AQUA,AMETH,LIME]
   for(let i=0;i<5;i++){
    const vu=u-.12+i*.06,vh=.085+.025*(i%3)
    f.part('post',vu,1.052+vh/2,v,.022,vh,.022,vCols[i],0,0,true)
    f.part('post',vu,1.052+vh+.01,v,.026,.018,.026,'#f0b84e')
    f.part('stone',vu,1.052+vh+.024,v,.016,.014,.016,'#fff5d2')
   }
  }
  // 4) Pocket Rhythm Pod Duo & Colorful Wave Display Card
  {
   const u=.82,v=.30
   // Coral-mint pocket rhythm pod tilted on a tiny stand
   f.part('box',u-.11,1.02,v,.12,.04,.09,'#3a2548')
   const p1=f.plane(u-.11,1.09,v,-.35)
   p1.p('box',0,0,0,.11,.12,.032,'#ff7e5c')
   p1.p('half',0,.06,0,.11,.045,.032,'#ff9878')
   p1.p('post',0,.03,.02,.032,.012,.032,'#131024',0,false,PI/2)
   press(p1.P,0,.03,9,[[.036,.024,AQUA],[.029,.026,'#302042'],[0,.026,inkPulse]])
   p1.p('box',-.024,-.028,.02,.024,.024,.012,LIME,0,true)
   p1.p('stone',.028,-.028,.02,.016,.016,.012,YEL,0,true)
   // Cobalt-tangerine mini spiral pod beside it
   f.part('box',u+.04,1.02,v,.11,.04,.09,'#3a2548')
   const p2=f.plane(u+.04,1.085,v,-.38)
   p2.p('post',0,0,0,.056,.03,.056,'#eee5f6',0,false,PI/2)
   press(p2.P,0,0,10,[[.044,.023,COB],[.034,.024,ivoryPulse],[.026,.026,TAN],[0,.029,TAN]])
   p2.p('stone',0,0,.026,.014,.014,.014,'#fff4c2',0,true)
   // Colorful geometric wave display card
   const wc=f.plane(u+.17,1.068,v+.02,-.24)
   wc.p('box',0,0,0,.11,.115,.014,'#251b3d')
   wc.p('box',0,.028,.009,.082,.02,.006,PINK,0,true)
   wc.p('box',0,0,.009,.082,.018,.006,YEL,0,true)
   wc.p('box',0,-.026,.009,.082,.016,.006,AQUA,0,true)
  }
  // 5) Playful Alien Acoustic Chime-Sprite Figurine on a brass disc plinth
  {
   const u=1.24,v=.30
   f.part('post',u,1.018,v,.082,.036,.082,'#462a52')
   f.part('post',u,1.04,v,.074,.012,.074,'#e8a846')
   turned(...f.at(u,1.115,v),8,[[.048,-.068,'#1d5e66'],[.068,-.018,'#68ba2e'],[.062,.042,'#d4f03a'],[.024,.074,'#f8ff9e'],[0,.076,'#d4f03a']])
   for(let k=0;k<5;k++){
    const a=k*tau/5
    put('stone',...f.at(u+cos(a)*.058,1.062,v+sin(a)*.058),.038,.014,.02,k%2?'#2cc4b6':'#6ef2d6',0,a,.3)
   }
   f.part('round',u,1.132,v+.062,.02,.023,.016,'#1a0d26')
   f.part('stone',u+.006,1.14,v+.076,.007,.007,.007,'#fffbe4',0,0,true)
   wire([f.at(u,1.185,v),f.at(u,1.23,v)],.007,gold)
   wire([f.at(u-.03,1.28,v),f.at(u-.024,1.236,v),f.at(u,1.224,v),f.at(u+.024,1.236,v),f.at(u+.03,1.28,v)],.007,gold)
   f.part('stone',u+.06,1.095,v+.048,.024,.024,.024,CORAL,0,0,true)
  }
 }
 // =====================================================================================================
 // PASS 3 (s02-02): warmer golden light and hand-made company. Everything here is baked batch geometry or a handful of puts.
 //   Over the Pulse Garden : three glowing amber ceiling rings round the medallion, a golden floor wash on the rug.
 //   Hum-moths             : seven ceiling mobiles on threads (z 64.4 to 75.4, 8.3 to 8.9 m up, above head and cart height), each its own colour, antennae and wing cut.
 //   Drum-pup              : a three-eyed headphone pup minding the west end of the Rift plinth counter.
 // =====================================================================================================
 {
  group('sound1')
  const WG='#ffc44a'
  for(const [r,y,c] of [[1.15,9.1,'#ffd36a'],[1.85,9.12,WG],[2.55,9.14,'#ff9f3a']])put('band',GX,y,GZ,r*2,r*2,.1,c,PI/2,0,0,true)
  pool(GX,FL+.03,GZ,3.6,3.6,'#ffc25a',.3,28)
  pool(GX,FL+.035,GZ,2.2,2.2,'#ff8f5a',.22,24)
  pool(-10.5,FL+.03,66.2,1.2,.9,'#ffd06e',.3,16)
  const MC=[['#ff6c4a','#b33828','#ffd0b0'],['#4de0bc','#1e7c72','#d8fff4'],['#ffd43a','#c8841c','#fff6b0'],['#b88aff','#6a3fc0','#e8d8ff'],['#ff5fb8','#a8206c','#ffc0e4'],['#47e4ff','#1a7bb0','#d4f6ff'],['#d2eb36','#7c9a18','#f6ffb0']]
  const moths=[[-12.3,64.4,8.55],[-16.6,65.2,8.85],[-11.4,69.5,8.4],[-9.0,67.6,8.7],[-13.1,73.6,8.5],[-16.4,71.3,8.8],[-9.9,75.4,8.35]]
  moths.forEach(([x,z,y],i)=>{
   const [c,lo,hi]=MC[i],ang=i*1.37
   beam([x,9.2,z],[x,y+.09,z],.004,'#f2d9a0')
   put('post',x,y+.085,z,.03,.012,.03,'#e8a846')
   turned(x,y,z,8,[[0,-.075,lo],[.065,-.03,c],[.075,.025,c],[.04,.075,hi],[0,.085,hi]],ang)
   // two wing pairs, a different cut for each moth (rounded, pointed, notched)
   const wl=.16+.03*(i%3),ww=.1+.025*(i%2)
   for(const s of [-1,1]){
    put('stone',x+s*.12*cos(ang),y+.03,z+s*.12*sin(ang),wl,.012,ww,i%2?hi:c,0,-ang,s*.55)
    put('stone',x+s*.1*cos(ang),y-.02,z+s*.1*sin(ang),wl*.7,.012,ww*.7,lo,0,-ang,s*.9)
   }
   // one glass eye on the near face, a pair of fork antennae in brass
   const ex=x+.07*sin(ang),ez=z-.07*cos(ang)
   put('round',ex,y+.03,ez,.028,.03,.02,'#1b0e26')
   put('stone',ex+.004*sin(ang),y+.04,ez-.012*cos(ang),.008,.008,.008,'#fffbe0',0,0,0,true)
   const fk=d=>[x+d*cos(ang),y+.085+Math.abs(d)*.6,z+d*sin(ang)]
   wire([[x,y+.08,z],fk(-.03),fk(-.06)],.006,gold)
   wire([[x,y+.08,z],fk(.03),fk(.06)],.006,gold)
   put('seed',...fk(-.06),.016,.016,.016,i%2?AQUA:CORAL,0,0,0,true)
   put('seed',...fk(.06),.016,.016,.016,i%2?CORAL:AQUA,0,0,0,true)
   pool(x,y+.03,z,.0001,.0001,'#ffd06e',0,3)
  })
  // Drum-pup: a rose faceted body with three eyes, an aqua headphone arc and a mallet in each stub hand
  {
   const f=frame(-10.5,Y1,65.0,-PI/2),u=-.76,v=.22,h=.592
   turned(...f.at(u,h+.03,v),10,[[0,-.03,'#7a1e5a'],[.1,0,'#ff5fb8'],[.115,.07,'#ff5fb8'],[.09,.15,'#ffa3d6'],[.04,.19,'#ffd0ea'],[0,.2,'#ffd0ea']])
   for(const [du,dh,r] of [[-.045,.12,.03],[.045,.12,.03],[0,.17,.024]]){
    f.part('round',u+du,h+.03+dh,v+.1-dh*.25,r,r*1.1,.02,'#1b0e26')
    f.part('stone',u+du+.006,h+.03+dh+.01,v+.12-dh*.25,.009,.009,.009,'#fffbe0',0,0,true)
   }
   wire([f.at(u-.1,h+.11,v),f.at(u-.09,h+.2,v),f.at(u,h+.25,v),f.at(u+.09,h+.2,v),f.at(u+.1,h+.11,v)],.011,['#2ce6ff','#1a9bd0','#bff6ff','#1a9bd0'])
   for(const s of [-1,1]){
    f.part('seed',u+s*.11,h+.11,v,.05,.06,.05,AQUA,0,0,true)
    f.part('seed',u+s*.12,h+.04,v+.08,.04,.04,.04,'#ff9fcf')
    wire([f.at(u+s*.13,h+.04,v+.1),f.at(u+s*.15,h+.1,v+.2)],.006,gold)
    f.part('seed',u+s*.15,h+.1,v+.2,.03,.03,.03,s<0?LIME:YEL,0,0,true)
   }
   f.part('stone',u,h+.01,v+.12,.1,.03,.05,'#7a1e5a')   // little feet
  }
 }
 // Publish two batches. Alpha is per vertex, so all the soft-edged washes
 // share a single transparent draw. Pack the linear colours as UNORM8.
 for(const [name,vertices,transparent] of [['Listening Room · carving',baked,false],['Listening Room · light pools',lightWash,true]]){
  const g=new T.BufferGeometry(),xyz=new Float32Array(vertices.length*3),rgba=new Uint8Array(vertices.length*4)
  vertices.forEach(([x,y,z,r,g,b,a],i)=>{
   xyz.set([x,y,-z],i*3)
   rgba.set([r,g,b,a].map(k=>Math.min(255,Math.round(k*255))),i*4)
  })
  g.setAttribute('position',new T.BufferAttribute(xyz,3))
  g.setAttribute('color',new T.BufferAttribute(rgba,4,true))
  const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent,depthWrite:!transparent})
  m.forceSinglePass=true
  const mesh=new T.Mesh(g,m)
  mesh.name=name
  G1.add(mesh)
 }

 // ---- Night lamps for the two displays above (group night1).
 {
  const mk=rgb=>{
   const cv=document.createElement('canvas');cv.width=cv.height=128
   const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,`rgba(${rgb},0.8)`);g.addColorStop(.5,`rgba(${rgb},0.3)`);g.addColorStop(1,`rgba(${rgb},0)`)
   a.fillStyle=g;a.fillRect(0,0,128,128)
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
   return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
  }
  const N=group('night1'),disc=new T.CircleGeometry(1,24)
  const pool=(x,z,r,rgb)=>{const m=new T.Mesh(disc,mk(rgb));m.position.copy(V(x,FL+.03,z));m.rotation.x=-PI/2;m.scale.setScalar(r);N.add(m)}
  pool(-11.0,73.6,2.4,'110,130,255');pool(-11.0,73.6,1.5,'200,255,40');pool(-8.55,71.7,1.7,'60,255,60')
  const l=new T.PointLight('#a8b8ff',7,6,2);l.position.copy(V(-11.0,FL+1.6,72.8));N.add(l)
  const l2=new T.PointLight('#8aff7a',4,4,2);l2.position.copy(V(-9.0,FL+1.3,71.7));N.add(l2)
 }
 group('sound1')

 // ---- Night (guide section 12): warm pools under the shells and stations, coral and teal under the Pulse Garden, a glow along each bloom pad,
 // three soft lamps. Shown with the Night button only (group night1).
 {
  const pm={}
  const pmat=rgb=>pm[rgb]??=(()=>{
   const cv=document.createElement('canvas');cv.width=cv.height=128
   const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,`rgba(${rgb},0.8)`);g.addColorStop(.5,`rgba(${rgb},0.3)`);g.addColorStop(1,`rgba(${rgb},0)`)
   a.fillStyle=g;a.fillRect(0,0,128,128)
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
   return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
  })()
  const disc=new T.CircleGeometry(1,24)
  const N=group('night1')
  const pool=(x,z,r,rgb)=>{const m=new T.Mesh(disc,pmat(rgb));m.position.copy(V(x,FL+.03,z));m.rotation.x=-PI/2;m.scale.setScalar(r);N.add(m)}
  const lamp=(x,y,z,col,pw,range)=>{const l=new T.PointLight(col,pw,range,2);l.position.copy(V(x,y,z));N.add(l)}
  pool(GX,GZ,3.4,'255,120,90');pool(GX,GZ,2.2,'110,230,230')
  for(const [x,rgb] of [[-17.0,'255,95,184'],[-13.4,'182,255,31'],[-9.8,'42,107,255']])pool(x,61.5,1.9,rgb)
  for(const [x,z] of [[-15.2,60.9],[-16.0,63.2],[-16.8,65.5],[-17.1,67.8],[-16.8,70.1],[-16.4,72.4],[-16.3,74.7]])pool(x,z,.8,'255,200,140')
  pool(-10.5,63.4,1.8,'182,255,31');pool(-9.7,68.6,1.7,'80,140,255');pool(-15.7,75.6,2.0,'255,110,190')
  pool(-10.9,76.4,2.4,'170,120,255');pool(-10.9,76.4,1.4,'60,230,200');pool(-8.2,68.9,1.3,'80,140,255')
  lamp(-10.9,8.3,75.6,'#c8b0ff',8,6)
  lamp(-13,8.4,63.5,'#ffbd6a',9,8);lamp(-13,8.4,73,'#ffbd6a',9,8);lamp(GX,FL+2.0,GZ,'#ff8a6a',7,6);lamp(-15.7,8.3,75.2,'#ffc0e0',8,6)
 }
 group('sound1')

 // =====================================================================================================
 // OPAL ATELIER JEWELRY SECTION (A1, level 2). Floor y 12.08, east aisle, facing west. Moved from Understone (3.0, 0, 61.0).
 // =====================================================================================================
 group('sound2')   // Calyx Orbit now in the Opal Atelier, level 2

 // ---- Calyx Orbit (Studio #107): six cupped ivory petals round a moonstone held by copper claws, a copper turn-ring on rollers
 // with one bright satellite, a plum base on three feet, and the reversible wand in a felt cradle at the near edge:
 // violet amethyst writing tip at one end, white pearl eraser at the other.
 // Demo at (37.0, 31.7) on level 2, facing south, on the 0.14 m turntable dais of the atelier court (art-jewelry2.mjs, dais R 0.9).
 // Table 1.2 m across: x 36.4..37.6, z 31.1..32.3. 1.2 m of aisle to the jewelry counter (x 39.1), 1.35 m to the knit-rail island, 1.45 m to the north run.
 // (atelier seat: coordinates only, moved from (39.0, 38.7) outside the room; the design is unchanged.)
 {
  const f=frame(37.0,12.08+.14,31.7,-PI/2)
  const COP='#c47a4a',IV='#f1e6cc',PLUM='#4a1f48'
  // mulberry table, 1.2 m across the top, 0.8 m high
  f.part('post',0,.37,0,.3,.74,.3,'#5b2c4f')
  f.part('post',0,.03,0,.5,.06,.5,'#5b2c4f')
  f.part('post',0,.77,0,.6,.06,.6,'#7a4468')
  sign('Calyx Orbit',...f.at(0,.4,.306),.5,.11,'#4a1f48',f.ry,'#ffd9b0')
  const B=.81                                                     // toy base underside
  f.part('seed',-.3,B+.02,-.3,.06,.05,.06,'#2a1228'); f.part('seed',.3,B+.02,-.3,.06,.05,.06,'#2a1228'); f.part('seed',0,B+.02,.38,.06,.05,.06,'#2a1228')
  f.part('post',0,B+.1,0,.5,.12,.5,PLUM)                           // low plum base, 1.0 m across (2.6x the 38 cm toy)
  f.part('post',0,B+.18,0,.46,.06,.46,'#6a2f5e')
  const T0=B+.21                                                  // top of base
  for(const a of [20,60,100,140,200,280])f.part('seed',.34*cos(a*PI/180),T0,.34*sin(a*PI/180),.012,.005,.012,'#1c0c1a')   // speaker perforations
  // six petals, one layer of gently cupped ivory with copper lips; three lit lamps with one dark gap
  const LAMP=['#b56bff','#b56bff','#8d7a92','#b56bff','#8d7a92','#8d7a92']
  for(let k=0;k<6;k++){
   const a=k*PI/3+PI/6,px=.17*cos(a),pz=.17*sin(a)
   const [ux,uy,uz]=f.at(px,T0+.04,pz)
   put('seed',ux,uy,uz,.13,.026,.1,COP,qy(f.ry-a).multiply(qz(.16)),0,0,false)
   put('seed',ux,uy+.012,uz,.12,.028,.092,IV,qy(f.ry-a).multiply(qz(.16)),0,0,false)
   const [lx,ly,lz]=f.at(.25*cos(a),T0+.08+.025,.25*sin(a))
   put('seed',lx,ly,lz,.03,.01,.02,LAMP[k],qy(f.ry-a),0,0,LAMP[k]==='#b56bff')
  }
  // moonstone held by six open copper claws and a copper collar
  f.part('seed',0,T0+.1,0,.1,.085,.1,'#a8c4f0',0,0,true)
  put('band',...f.at(0,T0+.045,0),.12,.12,.04,COP,PI/2,0,0)
  for(let k=0;k<6;k++){const a=k*PI/3;f.part('spire',.105*cos(a),T0+.1,.105*sin(a),.016,.09,.016,COP)}
  // continuous elliptical copper turn-ring on four tiny rollers, with a ribbed grip and ONE satellite bead
  const RY=T0+.075,RR=.36
  put('band',...f.at(0,RY,0),RR,RR,RR*.9,COP,PI/2,0,0,false)
  put('band',...f.at(0,RY+.012,0),RR,RR,RR*.9,COP,PI/2,0,0,false)
  for(let k=0;k<4;k++){const a=k*PI/2+PI/4;f.part('seed',RR*cos(a),RY-.03,RR*sin(a),.022,.04,.022,COP)}
  for(let i=0;i<5;i++){const a=2.45+i*.07;f.part('post',RR*cos(a),RY+.006,RR*sin(a),.026,.014,.026,'#e0a070')}   // ribbed finger grip
  const sa=PI/6+.1                                                // passing the first lit petal
  f.part('seed',RR*cos(sa),RY+.03,RR*sin(sa),.04,.04,.04,'#d9a8ff',0,0,true)
  // felt cradle at the near edge with the wand lying at a slight diagonal, visible end to end
  const wa=.2                                                     // diagonal, radians off the u axis
  const cu=-.05,cv=.43
  const cr=f.at(cu,T0+.012,cv)
  put('box',cr[0],cr[1],cr[2],.5,.025,.1,'#1d1620',0,f.ry-wa,0)
  const w0=f.at(cu,T0+.045,cv)
  put('post',w0[0],w0[1],w0[2],.016,.38,.016,'#d49060',qy(f.ry-wa).multiply(qz(PI/2)))   // brushed copper handle
  const ends=s=>f.at(cu+s*cos(wa),T0+.045,cv+s*sin(wa))
  for(const s of [-.1,.1]){const p=ends(s);put('post',p[0],p[1],p[2],.026,.02,.026,COP,qy(f.ry-wa).multiply(qz(PI/2)))}      // two flared collars
  {const p=ends(-.21);put('seed',p[0],p[1],p[2],.034,.016,.016,'#9b6bff',qy(f.ry-wa),0,0,true)}   // violet amethyst writing tip
  {const p=ends(.21);put('seed',p[0],p[1],p[2],.022,.022,.022,'#f6f0ea')}                         // white pearl eraser tip
 }
 // =====================================================================================================
 // HUSHED COVE (REST1, level 1, room b [-30.8, 25, 6, 10], ceiling y 9.8): the park's quiet seat for the Sluice, Wheel and Midway crowds (rotation 2, seat c21).
 // The shell was empty: the CARE quiet room had no seat, and its west edge looks straight down the Goo void. Floor finish y 6.085.
 //   Walls   : south screen (z 25.0) and the north return (z 34.82, x -30.8 to -28.1) are the existing shell; the entry is the 3.3 m gap east of the return.
 //   Seats   : a 3.0 m settee on the south screen facing the entry, a 1.8 m settee on the north return facing south, two poufs; at least 4.5 m clear between them.
 //   Screen  : a 0.5 m planter hedge along the west edge (x -30.75 to -30.25, z 26 to 34), 1.75 m tall, so a seated guest never sees the Goo void; it is also the edge guard.
 //   Light   : one warm steady lamp, no moving or flashing light. Nothing in here points toward the Sluice or the Midway.
 // =====================================================================================================
 if(!ctx.P.streets){      // the cove by the portholes is drawn in park/loop-cove.mjs
  group('cove1')
  const F=6.085,PL='#7a5aa0',SG='#5fa58f',BS='#3a2a4f',CR='#e8d9bd',LF=['#245656','#47a67c','#aace60']
  const settee=(x0,len,wall,dir)=>{
   const n=Math.round(len/.6),cw=len/n
   put('box',x0+len/2,F+.13,wall+dir*.27,len-.1,.26,.46,BS)
   for(let i=0;i<n;i++)put('box',x0+cw*(i+.5),F+.43,wall+dir*.3,cw-.03,.3,.5,PL)
   put('box',x0+len/2,F+.69,wall+dir*.05,len,.67,.1,SG)
  }
  settee(-29.9,3.0,25.0,1)
  settee(-30.5,1.8,34.82,-1)
  put('post',-27.8,F+.011,29.8,2.0,.02,2.0,CR)
  for(const [x,z,c] of [[-25.8,28.2,PL],[-25.7,29.5,SG]]){
   put('post',x,F+.17,z,.3,.34,.3,BS)
   put('post',x,F+.38,z,.31,.08,.31,c)
  }
  put('box',-30.5,F+.25,30,.5,.5,8,'#79567a')
  put('box',-30.5,F+1.1,30,.38,1.2,7.8,'#2c6b5c')
  for(let k=0,z=26.2;z<33.9;z+=.55,k++){
   put('stone',-30.5,F+1.78,z,.3,.24,.34,LF[k%3],0,k*2.1,.3)
   put('stone',-30.5+.2*(k%2?1:-1),F+1.3+.25*(k%3),z+.2,.22,.22,.26,LF[(k+1)%3],0,k*1.3,.4)
  }
  beam([-29.2,F,33.5],[-29.2,F+1.5,33.5],.03,'#604457')
  put('seed',-29.2,F+1.62,33.5,.26,.22,.26,'#ffd9a0',0,0,0,true)
  sign('Quiet seats',-29.45,F+2.35,34.79,2.0,.42,'#2a3d3b',0,CR)
 }
}
