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
 //   Stations: Rift Echo Drums (-10.5, 65.0), Echo Mix (-9.7, 70.0), Taffy Circuit Pixel Pod (-16.4, 77.3), each beside its shelf run.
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
 for(const [x,z,w,d] of [[GX,GZ,2.55,2.45],[-10.5,65,1.62,.98],[-9.7,70,1.22,1.02],[-8.2,70,.96,.78],[-13,70,2.55,1.58],[-16.2,77.3,1.6,1.3],[-11,73.6,1.72,1.72],[-17.0,62.35,1.2,1.1],[-13.4,62.35,1.2,1.1],[-9.8,62.35,1.2,1.1]]){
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
    const low=8.63+.18*sin(t)+.065*cos(2*t)+.055*sin(Z*.91)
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
  turned(GX,FL,GZ,24,[[.365,.46,'#0b2834',-.06],[.296,.54,'#377e83',-.065],[.191,.7,'#449698',-.055],[.113,1.08,'#358688',-.025],[.1,1.37,'#153d52',-.022]])
  turned(GX,FL,GZ,20,[[.094,1.73,'#174051',-.023],[.092,2.22,'#429998',-.026]])
  for(const [h,n,r,d] of [[.68,3.24,.235,.675],[1.75,3.32,.13,.442]]){
   const pts=Array.from({length:54},(_,i)=>A(r-(r-.12)*i/53,h+d*i/53,-1.7+n*tau*i/53))
   wire(pts,.01,['#23a5ac','#71fff6','#ebffff','#7afef1','#2bc5bd'])
  }
  for(const [h,w] of [[1.55,.244],[2.38,.222]]){
   const loop=(r,d,color)=>Array.from({length:4},(_,i)=>pt([GX+r*w*cos(i*PI/2),FL+h+.209*r*sin(i*PI/2),GZ+d],color))
   for(const s of [-1,1]){
    const rings=[loop(1,0,'#186375'),loop(.936,.048*s,'#a8fff6'),loop(.761,.066*s,'#27a6b0'),loop(.68,.055*s,'#e6ffff'),loop(.656,0,'#322446')]
    for(let j=1;j<rings.length;j++)join(rings[j-1],rings[j])
    turned(GX,FL+h+s*.197,GZ,14,[[.112,-.034,'#7c3719'],[.128,-.024,'#ffb830'],[.124,.02,'#ffe474'],[.109,.031,'#a95819'],[0,.031,'#653231']])
   }
   turned(GX,FL+h,GZ,6,[[0,-.095,'#ff8c20'],[.062,0,'#ffffb4'],[0,.095,'#ff722e']])
   for(const s of [-1,1]){
    pool(GX,FL+h+.015*s,GZ,.135,.135,'#ffbe38',.38,12)
    face(pt([GX-.14,FL+h,GZ+.02*s],'#ffd45a',1,0),pt([GX,FL+h+.16,GZ+.02*s],'#fff2a8',1,.45),pt([GX+.14,FL+h,GZ+.02*s],'#ffd45a',1,0),pt([GX,FL+h-.16,GZ+.02*s],'#ff9a2e',1,.45))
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
  plate(...f.at(-.47,1.58,-.306),.7,.46,f.ry,'rift-ri',carved('RI',null,'#251b38',LIME))
  plate(...f.at(.47,1.58,-.306),.7,.46,f.ry,'rift-ft',carved('FT',null,'#251b38',LIME))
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
 // Recessed cubbies under the display tops, with a short run of
 // staggered cartons and a folded two-colour groove wrapping the front and west side cheek.
 function sampleShelf(f,W,H,D){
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
   a.fillStyle='#e8ecf2';a.font=`900 ${Math.round(ch*.5)}px sans-serif`;a.textAlign='left';a.textBaseline='middle'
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
  deck.p('band',-.197,.005,.048,.094,.094,.26,AQUA,0,true)
  deck.p('post',-.197,.005,.057,.086,.055,.086,'#98a0ae',0,false,PI/2)
  deck.p('post',-.197,.005,.09,.067,.018,.067,'#e4e7e5',0,false,PI/2)
  deck.p('box',-.197,.045,.102,.014,.041,.01,'#ff8a1f',0,true)
  const pads=[AQUA,COB,YEL,PINK,CORAL,LIME,TAN,AMETH]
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
  const hook=f.at(-.404,1.295,-.064)
  wire([f.at(-.404,1.295,-.31),hook],.025,gold)
  f.part('seed',-.404,1.295,-.052,.03,.03,.026,'#ffca56')
  wire(Array.from({length:15},(_,i)=>f.at(-.404+.118*cos(i*PI/14),1.165+.162*sin(i*PI/14),-.088)),.019,['#493757','#f0e2d6','#ffbf37','#322742'])
  for(const s of [-1,1]){
   f.part('round',-.404+s*.11,1.14,-.088,.054,.084,.066,'#2a2042')
   f.part('round',-.404+s*.132,1.143,-.054,.048,.07,.056,COB)
   f.part('band',-.404+s*.132,1.143,-.018,.044,.056,.18,AQUA,0,0,true)
   f.part('stone',-.404+s*.132,1.143,-.003,.034,.045,.014,TAN)
  }
  // Curled headphone audio lead dropping neatly to the plinth jack
  wire([f.at(-.51,1.07,-.06),f.at(-.52,.97,-.02),f.at(-.46,.88,.04),f.at(-.40,.84,.08)],.009,['#85e83a','#d8ff58','#ffffb8','#4a8c28'])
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
 // Station at (-16.2, 77.3), facing south: backdrop panel 1.39 m south of the north run L2/W (z 79.05), 1.28 m clear of the felt fins (x -18.41).
 // =====================================================================================================
 {
  const f=frame(-16.2,Y1,77.3,-PI/2),ink='#240f31',cream='#ffefc2'
  const beats=['#ff318e','#ffc711','#17efff','#ca59ff']
  const vertex=(x,h,v,c,k=1,a=1)=>pt(f.at(x,h,v),c,k,a)
  const line=(p,r,c=gold)=>wire(p.map(b=>f.at(...b)),r,c)
  const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*tau/n,i))
  const tile=(x,y,v,w,h,c,top=c)=>{
   const p=(i,j)=>vertex(x+i*w*.5,y+j*h*.5,v,j>0?top:c)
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
  // The pedestal stays 1.22 × .82. Side stages hang off the existing
  // signboard, so no new furniture projects into the west approach.
  f.part('box',0,.35,0,1.2,.7,.8,'#411539')
  f.part('box',0,.695,0,1.22,.05,.82,'#ffc786',0,0,true)
  tile(0,.38,.401,1.2,.57,'#230e2e','#561747')
  tile(0,.695,.411,1.22,.05,'#e38057',cream)
  for(const s of [-1,1])f.part('box',s*.585,.392,.402,.009,.54,.01,'#a85168')
  relief(0,.39,cut(.48,.111,.025),[[1,.405,'#260a20'],[1,.418,'#a5596a'],[.972,.43,'#57193d']])
  sign('Pixel Pod',...f.at(0,.39,.432),.86,.16,'#52193e',f.ry,cream)
  beats.forEach((c,i)=>{
   const x=-.45+i*.3
   tile(x,.594,.403,.247,.06,ink)
   tile(x,.594,.405,.218,.036,c)
   tile(x,.607,.406,.207,.005,'#fff1d8')
   glow(x,.594,.407,.187,.079,c,.56)
  })
  const onStand=(u,v,n,profile)=>turned(-16.2+u,6.72,77.3-v,n,profile)
  pool(-16.2,6.722,77.3,.59,.36,'#671d43',.91)
  for(const x of [-.24,.24])for(const z of [-.09,.09]){
   pool(...f.at(x,.723,z),.13,.081,'#411036',.95,8)
   onStand(x,z,8,[[.059,0,'#953058'],[.064,.014,'#ff9eb8'],[.06,.035,'#ffccbf'],[.047,.049,'#b43051']])
  }
  onStand(.42,.265,16,[[.117,0,ink],[.117,.015,'#126080'],[.105,.023,'#72ffff'],[.093,.023,'#0ddce5'],[.084,.011,ink],[.056,.011,ink],[.047,.025,'#c7206e'],[.027,.037,'#ff409e'],[0,.039,'#ff9fbd']])
  pool(...f.at(.42,.722,.265),.175,.14,'#23fcff',.68)
  // Mulberry felt panel. The enamel drawing follows the master in its
  // own 1536 × 1024 art coordinates, with raised terminal studs and planets.
  relief(0,1.85,cut(.9,1.15,.029),[[.995,-.36,'#501e4b'],[1,-.347,'#aa446a'],[1,-.325,'#763050'],[.99,-.317,'#350e32']])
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
   glow(u,h,-.281,r*2.1,r*2.1,c,.48)
  }
  for(let i=0;i<4;i++){
   const [x,y]=logo(1292,129),a=i*PI/2
   const star=(d,b,c)=>vertex(x+d*cos(b),y+d*sin(b),-.275,c)
   face(star(0,0,cream),star(.015,a-.79,cream),star(.064,a,PINK),star(.015,a+.79,cream))
  }
  // Two halves of the injection-moulded arch. The uninterrupted seam
  // continues around the rear sound grille.
  const arch=[[-.292,-.38],[.292,-.38],[.344,-.36],[.375,-.303]]
  for(let i=0;i<=12;i++)arch.push([.325*cos(i*PI/12),.112+.273*sin(i*PI/12)])
  arch.push([-.375,-.303],[-.344,-.36])
  relief(0,1.14,arch,[[.9,-.164,'#fd704c'],[.98,-.151,'#ff9962'],[1,-.12,'#fa4c36'],[1,-.032,'#ff995e'],[.975,-.024,'#9f203a'],[.975,-.016,'#7d1f43'],[1,-.01,'#ffbd84'],[1,.11,'#ff612f'],[.982,.139,'#ff9c4e'],[.938,.152,'#fff1bc'],[.922,.153,'#ff7449'],[.89,.161,'#ff976b']])
  for(let i=-4;i<=4;i++){
   const l=.15+.18*cos(i*.42)
   tile(0,1.22+i*.042,-.166,l,.022,'#751b3b','#381333')
   tile(0,1.225+i*.042,-.168,l*.88,.005,beats[(i+4)%4])
  }
  for(const s of [-1,1]){
   // Recessed east cartridge mount and west light pipe follow the taper.
   const q=qz(s*.104).multiply(qy(s*PI/2))
   for(const [v,w,h,d,c] of [[.356,.067,.147,.022,'#a8164f'],[.364,.055,.134,.022,VIO],[.376,.048,.12,.017,'#0467ba'],[.381,.035,.11,.02,AQUA],[.396,.016,.082,.007,'#cefffb']]){
    put('round',...f.at(s*v,1.061,.038),w,h,d,c,q,0,0,true)
   }
  }
  // Clipped Echo Mix shell sits on the right, with the coil turned
  // partly toward the player so the whorl is also visible head-on.
  const echo=frame(-15.82,7.074,77.26,-.76)
  echo.part('post',0,0,.006,.109,.074,.109,'#613765',0,PI/2)
  echo.part('post',0,0,.046,.102,.031,.102,'#ffddba',0,PI/2,true)
  echo.part('post',0,0,.064,.09,.01,.09,'#145bc8',0,PI/2,true)
  wire(row(21,(_,j)=>{
   const a=j*.55,r=.086-.0039*j
   return echo.at(r*cos(a),r*sin(a),.078)
  }),.012,['#ff8e69','#ffbe86','#fffbed','#ffffef','#eca371'])
  echo.part('round',0,0,.077,.028,.028,.016,'#ff9937',0,0,true)
  // Recessed controls, travel shadow under the plus, milled tempo wheel.
  relief(0,.906,cut(.299,.113,.036),[[1.04,.162,'#941539'],[1.02,.17,'#ffd288'],[1,.174,'#a83216'],[.96,.183,'#ff7413']])
  const cross=[[-1,-.26],[-.91,-.38],[-.38,-.38],[-.38,-.91],[-.26,-1],[.26,-1],[.38,-.91],[.38,-.38],[.91,-.38],[1,-.26],[1,.26],[.91,.38],[.38,.38],[.38,.91],[.26,1],[-.26,1],[-.38,.91],[-.38,.38],[-.91,.38],[-1,.26]]
  let pad
  for(const [r,v,c] of [[.097,.184,ink],[.089,.191,'#333715'],[.085,.21,'#729402'],[.082,.231,'#edff66'],[.074,.235,'#bcf500']]){
   const band=cross.map(([x,y])=>vertex(-.121+x*r,.906+y*r,v,c,.88+.2*y))
   if(pad)join(pad,band)
   pad=band
  }
  for(let i=0;i<pad.length;i++)face(pad[i],pad[(i+1)%pad.length],vertex(-.121,.906,.235,'#e1fd0f'))
  for(const u of [-.252,.016])dial(u,.906,8,[[.015,.184,'#ac3820'],[.01,.194,'#ffce68']])
  dial(.154,.906,24,[[.1,.184,'#e74226'],[.094,.197,'#ffd870'],[.088,.198,ink],[.079,.2,'#11295f',.006],[.079,.242,['#114ed2','#073b80'],.006],[.074,.254,'#77cbff'],[.068,.259,'#007bff']])
  dial(.163,.958,8,[[.009,.26,'#fffef1']])
  for(let i=0;i<9;i++){
   const a=.18+i*.349
   f.part('box',.154+.102*cos(a),.906+.102*sin(a),.194,.006,i%2?.009:.015,.004,cream,a-PI/2,0,true)
  }
  dial(-.259,1.066,10,[[.025,.162,'#a62247'],[.021,.172,'#ffe4a0'],[.018,.181,'#034cc4'],[.01,.185,'#008cff']])
  tile(-.264,1.073,.186,.007,.006,'#ecffff')
  // Sliced opalescent ring. Glints and a cell lattice over ink glass,
  // three lit 4 × 3 blocks and one empty violet outline.
  const sx=.022,sy=1.265
  const opal=['#ff69c2','#e480ff','#a193ff','#64dfff','#fff7bd','#ffae61','#ff87c8']
  dial(sx,sy,32,[[.257,.162,'#aa3044'],[.252,.176,'#ffa768'],[.246,.193,opal],[.234,.206,'#fff5ce'],[.229,.207,opal.slice().reverse()],[.222,.207,'#5b204b'],[.213,.199,'#120817']])
  for(let i=-11;i<=11;i++){
   const d=.018*i,w=2*Math.sqrt(.044-d*d)
   tile(sx+d,sy,.2,.003,w,'#312431')
   tile(sx,sy+d,.2,w,.003,'#312431')
  }
  for(let i=0;i<4;i++){
   const x=sx-.144+.096*i,c=beats[i]
   glow(x,sy,.205,.084,.08,c,.42)
   for(let a=0;a<4;a++)for(let b=0;b<(i===3?5:3);b++){
    if(i<3)tile(x+(a-1.5)*.018,sy+(b-1)*.022,.204,.015,.019,c,[PINK,'#fff964','#93ffff'][i])
    else if(a===0||a===3||b===0||b===4)tile(x+(a-1.5)*.022,sy+(b-2)*.0165,.204,.009,.009,c,'#f2beff')
   }
  }
  for(let i=0;i<5;i++){
   const p=(a,r,alpha)=>vertex(sx+r*cos(a),sy+r*sin(a),.206,'#dbf9ff',1,alpha)
   const a=1.83+i*.138
   face(p(a,.184,i*.12),p(a,.202,.3),p(a+.138,.202,.13),p(a+.138,.184,.21))
  }
  // The sound beads have an axial tunnel, with both lips and inner
  // walls present. The unthreaded fourth turns its bore to the shopper.
  const track=new T.CatmullRomCurve3([[-.193,1.465],[-.251,1.648],[-.156,1.805],[.051,1.902],[.255,1.896],[.433,1.818]].map(([x,y])=>new T.Vector3(x,y,0)))
  line(track.getPoints(15).map(p=>p.toArray()),.022,['#c6fafd','#fff9dc','#ffabfd','#896ade','#56adf0','#ffe89f','#fec2ed'])
  for(const s of [-1,1])turned(...f.at(.193*s,1.465,0),10,[[.044,-.063,'#cc2841'],[.045,.018,'#ff8681'],[.04,.026,'#ffdae7'],[.024,.026,'#ffbda4'],[.023,.019,ink],[0,.019,ink]])
  function bead(i,x,y,z,theta,phi){
   const d=new T.Vector3(cos(theta)*cos(phi),sin(theta),-sin(phi)*cos(theta))
   const up=new T.Vector3(-cos(phi)*sin(theta),cos(theta),sin(phi)*sin(theta))
   const nose=new T.Vector3(sin(phi),0,cos(phi)),center=new T.Vector3(x,y,z)
   const c=beats[i],light=['#ff9dce','#ffef77','#88ffff','#eea4ff'][i]
   let last
   for(const [u,r,col] of [[-.068,.026,ink],[-.073,.028,light],[-.072,.04,c],[-.039,.066,c],[0,.078,light],[.04,.064,c],[.072,.038,c],[.073,.026,light],[.068,.026,ink],[-.068,.026,ink]]){
    const ring=row(10,a=>{
     const p=center.clone().addScaledVector(d,u).addScaledVector(nose,r*cos(a)).addScaledVector(up,r*sin(a))
     return vertex(...p.toArray(),col,.7+.28*sin(a)+.22*cos(3*a+.4))
    })
    if(last)join(last,ring)
    last=ring
   }
   f.part('stone',x-.016,y+.046,z+.055,.021,.011,.008,'#fffaf5',.18,0,true)
  }
  for(const [i,t] of [.46,.63,.8].entries()){
   const p=track.getPointAt(t),d=track.getTangentAt(t)
   bead(i,p.x,p.y,0,Math.atan2(d.y,d.x),0)
  }
  bead(3,.53,1.796,.015,.08,.715)
  for(const s of [-1,1])f.part('box',.553+s*.039,1.919,.01,.018,.076,.012,'#ffed55',-.38-s*.26,0,true)
  // Recessed score on the left and return side of the signboard.
  // Each trace sits in a dark bed. The unplayed voice is a dotted rest.
  for(let i=0;i<4;i++){
   const h=1.861-i*.151,c=beats[i]
   const score=i===0?[[0,0],[.18,0],[.18,1],[.37,1],[.37,0],[.58,0],[.58,1],[.79,1],[.79,0],[1,0]]
    :i===1?[[0,0],[.25,1],[.25,0],[.5,1],[.5,0],[.75,1],[.75,0],[1,1]]
    :Array.from({length:17},(_,j)=>[j/16,.5-.5*cos(j*PI/4)])
   for(const v of [-.308,-.38]){
    const x=v>-.35?-.645:0,w=v>-.35?.343:1.05
    tile(x,h,v,w+.047,.128,'#240c26','#361338')
    for(const s of [-1,1])f.part('stone',x+s*(w*.5+.008),h,v+.003,.014,.014,.014,'#ffc883')
    if(i===3){
     for(let k=-3;k<=3;k++)f.part('stone',x+k*w*.132,h,v,.011,.011,.011,c,0,0,true)
    }else line(score.map(([a,b])=>[x+w*(a-.5),h+.068*(b-.5),v]),.008,[c,c,'#fff6de',c,c])
    glow(x,h,v+.002,w*.68,.079,c,.31)
   }
  }
  // Four pop-up bandmates in two short bellows trays. Keep each winding
  // key inboard of the panel edge and the front corner charger clear.
  const jewel=(x,y,v,w,h,d,c,a=0)=>f.part('stone',x,y,v,w,h,d,c,a,0,true)
  for(const s of [-1,1]){
   f.part('box',s*.654,.877,-.177,.482,.091,.278,'#5e2249')
   f.part('box',s*.654,.925,-.177,.485,.015,.278,'#e98760',0,0,true)
   f.part('box',s*.654,.935,-.171,.451,.011,.239,'#280d33')
   for(const u of [.47,.81])f.part('box',s*u,.802,-.23,.048,.246,.041,'#843650',0,-.78)
  }
  const eye=(x,y,z,shut)=>{
   if(shut)line([[x-.014,y+.005,z],[x,y-.004,z],[x+.013,y+.004,z]],.004,[ink,ink,ink])
   else {tile(x,y,z,.022,.029,'#42133a','#1c0d28');tile(x+.004,y+.006,z+.001,.006,.009,cream)}
  }
  for(const [i,x] of [-.772,-.538,.537,.769].entries()){
   const y=[1.13,1.161,1.179,1.052][i],v=-.162,c=beats[i]
   const lift=[.071,.122,.078,.042][i]
   pool(...f.at(x,.943,v),.112,.11,c,.94,8)
   onStand(x,v,6,[[.084,.221,'#ff783d'],[.082,.231,cream],[.051,.236,'#fa4b60'],[.089,.231+lift*.24,c],[.054,.231+lift*.47,'#b63445'],[.086,.231+lift*.74,c],[.051,.231+lift*.91,'#8d374b'],[.09,.231+lift,'#ffce6d'],[0,.231+lift,ink]])
   if(i===0||i===3){
    const s=i===0?-1:1
    line([[x+s*.066,y,v],[x+s*.096,y,v]],.008)
    for(const b of [-1,1])line(row(7,t=>[x+s*(.098+.016*cos(t)),y+b*.016+.016*sin(t),v]).concat([[x+s*.114,y+b*.016,v]]),.005)
   }
   if(i===0){
    for(const s of [-1,1]){
     line([[x+.026*s,y-.044,v],[x+.047*s,y-.083+s*.012,v+.02]],.009)
     jewel(x+.045*s,y-.085+s*.016,v+.033,.042,.031,.054,s<0?PINK:'#ff7a44',.3)
    }
    relief(x,y,cut(.078,.063,.012),[[.88,-.224,'#8a1544'],[1,-.205,'#ff639d'],[1,-.112,'#ff1877'],[.91,-.101,'#ffa2bc'],[.87,-.099,c]])
    jewel(x,y+.066,v,.012,.017,.012,YEL)
    tile(x,y-.024,-.094,.026,.012,ink)
    tile(x+.005,y-.021,-.093,.009,.007,cream)
   }else if(i===1){
    turned(...f.at(x,y,v),7,[[.047,-.089,'#b65d34'],[.059,-.081,'#ffcf57'],[.008,-.031,'#e58b16'],[.08,.052,'#ffe049'],[.073,.059,cream],[0,.059,'#b14c27']])
    for(const s of [-1,1]){
     const u=x+s*.089,h=y+.024+s*.042
     line([[x+s*.024,y,v],[u,y-.036,v],[u,h,v+.034]],.006)
     f.part('post',u,h,v+.034,.051,.012,.051,'#ffbd1c',s*.7,.83,true)
     jewel(u,h,v+.06,.022,.022,.02,cream)
    }
   }else if(i===2){
    line(row(19,(_,j)=>[x+.043*cos(j),1.031+j*.005,v+.031*sin(j)]),.009,silver)
    const zig=[[-.084,.043],[-.045,-.006],[0,.046],[.045,-.006],[.084,.043]]
    const band=(h,z,col)=>zig.map(([u,b])=>vertex(x+u,y+b+h,z,col))
    const bottom=band(-.064,-.113,'#0585a5'),top=band(0,-.113,'#6effea')
    join(bottom,top,false);join(top,band(0,-.204,'#13dccd'),false)
    join(bottom,band(-.064,-.204,'#145379'),false)
    join(band(-.064,-.204,'#137d8e'),band(0,-.204,c),false)
    for(const s of [-1,1])f.part('box',x+.026*s,y+.086,v,.011,.038,.011,YEL,-s*.35,0,true)
   }else{
    const ring=(w,h,z,c)=>cut(w,h,.011).map(([a,b])=>vertex(x+a,y+b,z,c))
    const o=ring(.084,.057,-.097,'#d988ff'),hole=ring(.059,.027,-.097,'#a541f4')
    join(o,hole);join(o,ring(.084,.057,-.223,'#6639b8'));join(hole,ring(.059,.027,-.223,'#4c1482'))
    join(ring(.084,.057,-.223,VIO),ring(.059,.027,-.223,'#943ddb'))
   }
   for(const s of [-1,1])eye(x+s*.034,y+[.007,.024,-.029,-.04][i],[-.095,-.089,-.109,-.092][i],i>=2)
  }
  // A visitor balanced on the same countertop. The arm bends round the
  // shell to one end of the cross without hiding the dial or matrix.
  const mint='#87ddb2',boot='#907eee'
  const pebble=(x,y,z,w,h,d,c,a=0)=>f.part('round',x,y,z,w,h,d,c,a)
  for(const s of [-1,1]){
   const u=-.528+s*.025,v=.306+s*.049
   pool(...f.at(u,.723,v),.089,.059,'#481533',.84,8)
   pebble(u,.755,v,.06,.036,.044,boot)
   line([[u,.764,v],[u+.014,.821,v],[u+.058,.839,v]],.022,['#533484','#8264c5','#d7acff','#9979fa'])
   for(let j=0;j<2;j++)onStand(u+.007,v,6,[[.027,.063+j*.018,'#60389d'],[.031,.071+j*.018,'#eda9ff']])
  }
  pebble(-.448,.872,.31,.086,.109,.073,'#ff644c',-.57)
  pebble(-.418,.934,.316,.089,.036,.079,'#ff9246',-.45)
  pebble(-.391,1.014,.304,.111,.106,.088,mint,-.22)
  for(let i=0;i<3;i++){
   const q=i-1
   const a=vertex(-.356,1.073,.335,'#c1a1ff'),b=vertex(-.481,1.015+.035*q,.351,'#50288f')
   const tip=vertex(-.629+.036*q,1.11+.094*q,.325,'#de80ff')
   const ridge=vertex(-.515,1.116+.067*q,.373,'#774bee'),cap=vertex(-.483,1.136+.055*q,.277,'#8d9fff')
   face(a,b,ridge);face(b,tip,ridge);face(a,cap,ridge);face(ridge,cap,tip)
   face(a,cap,b);face(b,cap,tip)
  }
  pebble(-.323,1.032,.364,.04,.057,.022,'#5b233c',.14)
  pebble(-.321,1.032,.371,.036,.051,.02,'#ffb731',.14)
  jewel(-.306,1.034,.385,.019,.039,.014,'#3d112b')
  jewel(-.31,1.052,.399,.008,.011,.006,'#fffff2')
  line([[-.331,.98,.353],[-.313,.973,.348],[-.301,.982,.344]],.003,[ink,ink,ink])
  for(const s of [-1,1]){
   const v=.314+s*.052
   pebble(-.419,.888,v,.042,.045,.037,'#f99237')
   line([[-.407,.894,v],[-.355,.84,v],s>0?[-.238,.9,.291]:[-.336,.749,.255]],.026,['#64b49c','#c1ffbd','#92f9ad','#66b691','#428578'])
  }
  pebble(-.327,.749,.257,.053,.023,.037,mint)
  pebble(-.227,.901,.276,.043,.029,.029,mint)
  for(let j=-1;j<=1;j++)pebble(-.193,.903+j*.016,.25+Math.abs(j)*.012,.033,.012,.014,mint,.19*j)
  // Spare loop pegs above the Crown Chimes hooks, then a small tryout
  // shelf under the existing pack faces. Keep everything within L2/W.
  for(let j=0;j<3;j++){
   const x=-2.015+.353*j
   f.part('box',x,1.914,-2.115,.024,.024,.395,'#ba7130')
   line(row(15,a=>[x+.152*cos(a),1.759+.16*sin(a),-1.961]).concat([[x+.152,1.759,-1.961]]),.012,silver)
   jewel(x,1.915,-1.92,.037,.036,.038,YEL)
   for(let i=-1;i<=1;i++)jewel(x+.152*sin(i*.62),1.759-.16*cos(i*.62),-1.961,.052,.054,.055,beats[(j+i+1)%4])
   f.part('box',x,1.976,-1.873,.207,.021,.095,cream,0,0,true)
  }
  const shelf=(u,h,w)=>{
   f.part('box',u,h-.038,-2.03,w,.076,.55,'#733550')
   tile(u,h-.015,-1.753,w,.023,'#c26550','#ffca76')
  }
  shelf(1.953,.462,1.245)
  // Pocket recorder sample cartons, then two spiral refill cards.
  for(let i=0;i<5;i++){
   const x=1.481+i*.236
   f.part('box',x,.683,-1.914,.206,.44,.142,i<3?'#622354':'#31204a')
   tile(x,.829,-1.84,.187,.089,'#ba3d78','#662952')
   tile(x,.808,-1.835,.105,.012,cream)
   if(i<3){
    tile(x,.605,-1.838,.14,.133,'#ef4915','#ff9b67')
    dial(x,.671,8,[[.071,-1.838,'#ffac6a'],[.052,-1.83,VIO],[.047,-1.825,ink]])
    for(let j=0;j<4;j++)tile(x+(j-1.5)*.019,.67,-1.824,.014,.012,beats[j])
    for(const s of [-1,1])jewel(x+s*.04,.568,-1.83,.017,.017,.01,s<0?LIME:COB)
    for(let j=-1;j<2;j++)jewel(x+j*.041,.761-.011*j*j,-1.826,.019,.021,.02,beats[j+1])
   }else{
    dial(x,.655,10,[[.088,-1.844,'#e2a761'],[.078,-1.814,'#7b5ef9'],[.068,-1.801,'#12409a']])
    line(row(14,(_,k)=>[x+(.068-k*.004)*cos(.84*k),.655+(.068-k*.004)*sin(.84*k),-1.791]),.008,silver)
   }
  }
  // A triangular string synth and pair of faceted hand drums in the
  // open pegboard recesses beside the last reserved pitch.
  shelf(3.656,.703,1.697)
  const keys=[[2.951,.831,-1.945],[3.217,1.465,-1.945],[3.562,1.012,-1.945],[2.951,.831,-1.945]]
  line(keys,.023)
  for(let j=0;j<3;j++)jewel(...keys[j],.042,.042,.04,beats[j])
  for(let i=1;i<9;i++){
   const t=i/9,u=2.951+.611*t,top=t<.435?.831+1.455*t:1.465-.803*(t-.435)
   line([[u,.831+.181*t,-1.945],[u,top,-1.945]],.006,[cream,YEL,'#ffe0a8'])
  }
  f.part('post',3.137,.79,-1.945,.021,.177,.021,'#d5732c')
  jewel(3.523,1.008,-1.914,.094,.087,.09,VIO)
  line(row(13,a=>[3.523+.13*cos(a),1.008+.031*cos(a)+.045*sin(a),-1.914+.105*sin(a)]),.009)
  for(const s of [-1,1]){
   const x=4.103+s*.176
   turned(...f.at(x,.703,-2.057),9,[[.113,0,'#551237'],[.127,.046,'#ff964c'],[.148,.189,'#b042f2',.015],[.151,.317+s*.028,'#542079'],[.165,.339+s*.028,'#ffa043'],[.151,.36+s*.028,cream],[.132,.364+s*.028,'#afd620'],[0,.364+s*.028,'#428f44']])
   line([[x-.108,.734,-1.827],[x+.081,.736,-1.827]],.013)
   jewel(x+.093,.745,-1.827,.039,.039,.039,LIME)
  }
  for(const x of [1.609,2.251,3.261,4.111]){
   f.part('box',x,1.977,-1.911,.382,.034,.2,'#713758')
   f.part('box',x,1.954,-1.911,.272,.013,.136,'#ffe3a3',0,0,true)
   glow(x,1.799,-2.2,.394,.417,'#ff972a',.47)
  }
 }

 // =====================================================================================================
 // ECHO PULSE (Products #281, active again; #282 retired) and EFFECTS DIAL (Products #283) -- music2 seat.
 // Echo Pulse: an alien drum for the bohemian music corner of the north run L2/W. The rawhide skin, surf wave and kraft tag are gone.
 // imgB45 (Local Astra's B4 master): the head now carries the master's carved copper rim with its ECHO PULSE lettering and rope lashings, flowing glass
 // ribbons with waveform pulses and three touch centres. Shown in its TAP state: rings of light lift off the teal touch centre (static).
 //   Station at (-10.9, 77.3), facing south, mirrored from the Taffy pod. Plinth 1.8 x 1.0 m (x -11.8..-10.0, z 76.8..77.8), top y 6.37.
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
  const f=frame(-10.9,Y1,77.3,-PI/2)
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
  for(const [r,c] of [[1.3,'#f3b5d3'],[1.6,'#a9e6ef']])put('band',-10.9,FL+.012,77.3-.2,r,r,.12,c,PI/2)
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
   a.fillStyle='#e8ecf2';a.font=`900 ${Math.round(ch*.42)}px sans-serif`;a.textAlign='left';a.textBaseline='middle'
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
  for(let k=0;k<14;k++){const an=k*tau/14;pl.p('seed',-.12+.07*cos(an),B+.07*sin(an),.074,.008,.008,.008,'#8f98a6')}
  pl.p('box',-.12,B+.03,.097,.008,.03,.006,TAN,0,true)
  pl.p('band',-.12,B,.076,.078,.078,.3,COB,0,true)
  pl.p('box',.1,B+.01,.067,.15,.095,.008,'#232536')
  for(const k of [-1,0,1])pl.p('box',.075,B+.01+k*.028,.074,.07,.013,.006,COB,0,true)
  for(const k of [-.5,.5])pl.p('box',.145,B+.01+k*.03,.074,.04,.013,.006,TAN,0,true)
  pl.p('post',.225,B+.01,.07,.036,.012,.036,DARK,0,false,PI/2)
  pl.p('band',.225,B+.01,.078,.04,.04,.3,TAN,0,true)
  // the flowing light pipe that crosses the slab: cobalt, then tangerine
  const SP=[[-.01,.51],[.01,.49],[.04,.44],[.09,.405],[.16,.395],[.22,.4],[.26,.39]]
  tube(SP.slice(0,4).map(([a,b])=>pl.P(a,b,.072)),.007,COB,true,true)
  tube(SP.slice(3).map(([a,b])=>pl.P(a,b,.072)),.007,TAN,true,true)
  // the cable in its own cavity, ending in a ringed plug
  const CB=[[-.22,.12],[-.31,.17],[-.31,.25],[-.2,.28],[-.06,.2],[.04,.13],[.14,.16],[.2,.2]]
  tube(CB.map(([a,b])=>pl.P(a,b,.05)),.014,'#6a6590',false,true)
  pl.p('post',.26,.2,.05,.034,.1,.034,'#4a4668',PI/2)
  pl.p('post',.225,.2,.05,.038,.012,.038,'#aeb6c4',PI/2)
  pl.p('post',.3,.2,.05,.04,.012,.04,LIME,PI/2,true)
  // Tiny readable counter stories on the open front corners of the Effects Dial plinth
  f.part('post',-.28,.658,.18,.048,.016,.048,'#d9953e')
  turned(...f.at(-.28,.706,.18),7,[[.038,-.04,'#6b1d45'],[.048,-.005,'#f04578'],[.036,.038,'#ff98b6'],[0,.048,'#ffe3ee']])
  f.part('round',-.28,.716,.22,.014,.016,.012,'#190c22')
  f.part('stone',-.275,.722,.232,.005,.005,.005,'#fffbe0',0,0,true)
  wire([f.at(-.28,.75,.18),f.at(-.28,.785,.18)],.005,gold)
  wire([f.at(-.302,.82,.18),f.at(-.296,.788,.18),f.at(-.28,.78,.18),f.at(-.264,.788,.18),f.at(-.258,.82,.18)],.005,gold)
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
 // A nesting rack below L2/I plus bespoke miniature shelf stories along the clear front lip.
 // All scheduled top faces (centre line v in [-0.15, +0.15]) remain completely clear.
 {
  const f=frame(-13,FL,70,-PI/2)
  f.part('box',0,.134,0,2.8,.066,.74,'#5b3457')
  f.part('box',0,.165,0,2.78,.014,.731,'#ad7393')
  f.part('box',0,.925,.38,2.7,.014,.022,'#ffdf98',0,0,true)
  const lidCol=['#ffbe6b','#86b8ff','#ff8fb8','#6be6d2']
  for(let i=0;i<7;i++){
   const u=(i-3)*.375,h=.29+.12*rnd(i)
   const c=['#ca536d','#6564b0','#ea9140','#327b90'][i%4]
   f.part('box',u,.172+.5*h,0,.325,h,.47,c)
   f.part('box',u,.172+h,0,.34,.04,.488,lidCol[i%4])
   f.part('box',u,.172+h*.22,.238,.305,.028,.01,lidCol[(i+2)%4])
   for(let j=0;j<5;j++)f.part('box',u+(j-2)*.044,.17+h*.58,.24,.022,h*(.18+.35*rnd(i*5+j)),.012,'#fff192',0,0,true)
  }
  // Tiny bowed harp in the free strip behind the rightmost pack (sculpted soundbox + tuning pegs + aqua orb).
  const harp=(u,h)=>f.at(1.19+u,1+h,-.11)
  f.part('box',1.19,1.028,-.11,.36,.058,.28,'#422a4e')
  f.part('box',1.19,1.064,-.11,.31,.03,.23,'#8d4f42')
  wire([harp(-.05,.07),harp(-.228,.388),harp(.02,.475),harp(.165,.524),harp(.06,.07)],.022,gold)
  for(let i=0;i<6;i++){
   const u=-.184+i*.061
   wire([harp(u,.396+i*.023),harp(u*.32,.077)],.006,i%2?silver:gold)
   f.part('seed',1.19+u,1.41+i*.023,-.11,.014,.014,.014,'#ffdf78')
  }
  f.part('round',1.355,1.524,-.11,.044,.044,.044,AQUA,0,0,true)
  // 1) Mini Orbital Chime Astrolabe Globe (matches 02.png beside the harp, clear front strip v = +0.26)
  {
   const u=.76,v=.26
   f.part('post',u,1.022,v,.1,.044,.1,'#4d305c')
   f.part('post',u,1.052,v,.068,.018,.068,'#e5a244')
   f.part('post',u,1.115,v,.018,.11,.018,'#c88438')
   turned(...f.at(u,1.21,v),10,[[0,-.085,'#19486a'],[.075,-.04,'#2a7ca6'],[.085,.02,'#48c4d8'],[.05,.075,'#a8f8ff'],[0,.085,'#e0ffff']])
   f.part('band',u,1.21,v,.125,.125,.24,'#f0b84a',.38,.42)
   f.part('band',u,1.21,v,.11,.11,.22,'#ffe184',-.52,.8)
   f.part('seed',u+.105,1.26,v+.03,.024,.024,.024,CORAL,0,0,true)
  }
  // 2) Miniature Candy Desktop Synth Keyboard (matches 02.png centre-front of L2/I, v = +0.28)
  {
   const u=.18,v=.28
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
   f.part('seed',u,1.315,v-.055,.026,.026,.026,CORAL,0,0,true)
   f.part('post',u-.19,1.16,v-.002,.022,.024,.022,PINK,0,PI/2)
   f.part('post',u+.19,1.16,v-.002,.022,.024,.022,LIME,0,PI/2)
  }
  // 3) Brushed-brass rack of 5 Mini Translucent Sound-Vials (v = +0.30)
  {
   const u=-.38,v=.30
   f.part('box',u,1.022,v,.34,.044,.11,'#4a2f56')
   f.part('box',u,1.046,v,.32,.012,.095,'#e2a046')
   const vCols=[CORAL,YEL,AQUA,AMETH,LIME]
   for(let i=0;i<5;i++){
    const vu=u-.12+i*.06,vh=.085+.025*(i%3)
    f.part('post',vu,1.052+vh/2,v,.022,vh,.022,vCols[i],0,0,true)
    f.part('post',vu,1.052+vh+.01,v,.026,.018,.026,'#f0b84e')
    f.part('seed',vu,1.052+vh+.024,v,.016,.014,.016,'#fff5d2')
   }
  }
  // 4) Pocket Rhythm Pod Duo & Colorful Wave Display Card (v = +0.30)
  {
   const u=-.82,v=.30
   // Coral-mint pocket rhythm pod tilted on a tiny stand
   f.part('box',u-.11,1.02,v,.12,.04,.09,'#3a2548')
   const p1=f.plane(u-.11,1.09,v,-.35)
   p1.p('box',0,0,0,.11,.12,.032,'#ff7e5c')
   p1.p('half',0,.06,0,.11,.045,.032,'#ff9878')
   p1.p('post',0,.03,.02,.032,.012,.032,'#131024',0,false,PI/2)
   p1.p('band',0,.03,.024,.036,.036,.28,AQUA,0,true)
   p1.p('box',-.024,-.028,.02,.024,.024,.012,LIME,0,true)
   p1.p('seed',.028,-.028,.02,.016,.016,.012,YEL,0,true)
   // Cobalt-tangerine mini spiral pod beside it
   f.part('box',u+.04,1.02,v,.11,.04,.09,'#3a2548')
   const p2=f.plane(u+.04,1.085,v,-.38)
   p2.p('post',0,0,0,.056,.03,.056,'#eee5f6',0,false,PI/2)
   p2.p('band',0,0,.018,.044,.044,.3,COB,0,true)
   p2.p('band',0,0,.022,.026,.026,.3,TAN,0,true)
   p2.p('seed',0,0,.026,.014,.014,.014,'#fff4c2',0,true)
   // Colorful geometric wave display card
   const wc=f.plane(u+.17,1.068,v+.02,-.24)
   wc.p('box',0,0,0,.11,.115,.014,'#251b3d')
   wc.p('box',0,.028,.009,.082,.02,.006,PINK,0,true)
   wc.p('box',0,0,.009,.082,.018,.006,YEL,0,true)
   wc.p('box',0,-.026,.009,.082,.016,.006,AQUA,0,true)
  }
  // 5) Playful Alien Acoustic Chime-Sprite Figurine on a brass disc plinth (v = +0.30)
  {
   const u=-1.24,v=.30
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
   f.part('seed',u+.06,1.095,v+.048,.024,.024,.024,CORAL,0,0,true)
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
  pool(-10.5,63.4,1.8,'182,255,31');pool(-9.7,68.6,1.7,'80,140,255');pool(-16.2,75.6,2.0,'255,110,190')
  pool(-10.9,76.4,2.4,'170,120,255');pool(-10.9,76.4,1.4,'60,230,200');pool(-8.2,68.9,1.3,'80,140,255')
  lamp(-10.9,8.3,75.6,'#c8b0ff',8,6)
  lamp(-13,8.4,63.5,'#ffbd6a',9,8);lamp(-13,8.4,73,'#ffbd6a',9,8);lamp(GX,FL+2.0,GZ,'#ff8a6a',7,6);lamp(-16.2,8.3,75.2,'#ffc0e0',8,6)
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
 {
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
