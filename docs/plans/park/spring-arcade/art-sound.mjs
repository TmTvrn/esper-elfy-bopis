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
 for(const [x,z,r] of [[-11.88,66.9,.53],[-11.45,68.45,.49],[-9.5,68.2,.55],[-8.28,69,.32],[-16.1,68.35,.49],[-15.6,71.7,.46],[-12.3,74.6,.58],[-10.4,76,.64],[-8.55,73.2,.49],[-14.3,63.5,.46]]){
  const y=FL+.017
  pool(x,y,z,2.1*r,1.94*r,'#ffb449',.64)
  for(let i=0;i<10;i++){
   const a=i*tau/10
   const petal=(s,w,opacity)=>pt(radial(x,y+.001,z,r*s,a+w),'#ffe595',1,opacity)
   face(petal(.15,0,.42),petal(.58,-.24,.78),petal(.96,-.13,.58),petal(.98,.11,.58))
   face(petal(.15,0,.42),petal(.98,.11,.58),petal(.58,.24,.78))
  }
 }
 for(const [x,z,w,d] of [[GX,GZ,2.5,2.4],[-10.5,65,1.56,.93],[-9.7,70,1.16,.99],[-8.2,70,.93,.76],[-13,70,2.4,1.53],[-16.2,77.3,1.6,1.3],[-11,73.6,1.7,1.7]]){
  pool(x,FL+.019,z,w,d,'#220f32',.87)
 }
 // ---- Walnut soffit at the entrance.
 put('box',-13,8.7,60.75,11.6,.3,.9,'#8c5a3a')
 put('box',-13,8.52,60.75,11.6,.03,.88,'#ffbd5c',0,0,0,true)
 for(let i=0;i<14;i++)put('stone',-18.5+i*.85,8.43,60.75+(i%2?.18:-.18),.065,.07,.065,'#ffe3a0',0,0,0,true)
 // The amber resonator hangs below the converging strips, its fluted
 // sound holes opening onto a luminous disc just behind the pierced face.
 turned(GX,0,GZ,48,[[0,8.969,'#ffb526'],[2.06,8.969,'#ffcb40'],[2.12,8.94,'#fc9345'],[2.18,9.03,'#723148'],[2.2,9.17,'#471f36']])
 for(const [ri,ro,n,y] of [[.24,.7,22,8.852],[.77,1.34,38,8.89],[1.42,2.08,56,8.93]]){
  turned(GX,y,GZ,n,[[ri-.08,.05,'#692338'],[ri-.04,-.024,'#ffa230'],[ri,0,'#ffce58'],[ri+.012,.022,'#8c331e']])
  for(let i=0;i<n;i++){
   const k=.87+.14*sin(i*.72)
   const edge=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]]
   const ring=(hole,depth)=>edge.map(([u,v],j)=>{
    const t=j*PI/4-3*PI/4
    if(hole){u=.5+cos(t)*.42;v=.5+sin(t)*.31}
    return pt(radial(GX,y+depth,GZ,ri+u*(ro-ri),(i+v)*tau/n),depth?'#ff9a18':hole?'#a5431f':j<3?'#c55d28':'#fc9c40',k)
   })
   const rim=ring(true,0)
   join(ring(false,0),rim)
   join(rim,ring(true,.025))
  }
 }
 turned(GX,0,GZ,20,[[0,8.824,'#fff0ab'],[.14,8.834,'#ff9c35'],[.22,8.86,'#8f351c']])
 // Pleated absorbers fold out to the former batten line, with amber footlights.
 for(let i=0;i<19;i++){
  const z=64.5+i*.7,h=8.57+.4*rnd(i)
  const peak=pt([-18.41,h,z-.06],'#ff9355'),foot=pt([-18.41,6.24,z+.04],'#ff9d36')
  for(const s of [-1,1]){
   const base=pt([-18.76,6.17,z+s*.35],'#71283b')
   const tip=pt([-18.76,h-.33+s*.14,z+s*.35],s===1?'#792c37':'#e37436')
   const mid=pt([-18.45,7.14,z],s===1?'#743444':'#ba5131')
   face(base,tip,peak,mid)
   face(base,mid,foot)
   face(tip,peak,pt([-18.8,h+.05,z],'#50243d'))
  }
  pool(-18.32,FL+.018,z,.62,.46,'#ff9c32',.88)
  put('stone',-18.49,6.26,z,.08,.034,.108,'#ffda63',0,0,0,true)
 }
 put('box',-18.61,6.15,70.8,.39,.16,13.36,'#682d49')
 // Layered strips of punched felt follow the rails north. Each cell is a
 // tapered octagonal aperture with a two-colour hem along the wave.
 for(const [idx,X] of [-18.19,-16.84,-15.87,-13.24,-12.36,-10.71,-9.84,-8.98,-7.69].entries()){
  const indigo=idx%3===0
  for(let j=0;j<27;j++){
   const z=63.14+j*.5
   if(Math.hypot(X-GX,Math.max(0,Math.abs(z+.25-GZ)-.25))<2.37)continue
   const p=(u,v,c,off=0)=>{
    const Z=z+.5*u,t=Z*1.66+idx*.72
    const low=8.71+.135*sin(t)+.055*cos(2*t)+.058*sin(Z*.91)
    return pt([X+.18*sin(t*.53)+v*.095,low+(9.18-low)*v+off,Z],c,.84+.13*cos(t))
   }
   const shade=indigo?'#5d4689':'#9e385a',top=indigo?'#34234e':'#4e1d43'
   const border=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]]
   const ring=border.map(([u,v])=>p(u,v,v===1?top:shade))
   const hole=border.map((_,k)=>{
    const a=k*PI/4-3*PI/4
    return p(.5+.265*cos(a)*(1-.44*sin(a)),.49+.31*sin(a),k<3?shade:top)
   })
   join(ring,hole)
   face(p(0,0,'#f47b70'),p(1,0,'#f47b70'),p(1,0,'#ffb37d',-.018),p(0,0,'#ffb37d',-.018))
  }
 }
 for(const x of [-17.24,-11.76,-8.24])for(let z=64;z<77;z+=2.45){
  put('post',x,8.986,z,.117,.064,.117,'#834338')
  put('post',x,8.946,z,.086,.02,.086,'#ffdc93',0,0,0,true)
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
   put('post',x,FL+.014,z,.3,.028,.3,'#f3e7cf')
   put('post',x,FL+.032,z,.23,.012,.23,'#4a2f4f')
   for(let k=0;k<6;k++){const a=k*tau/6+i*.5;put('seed',x+.15*cos(a),FL+.046,z+.15*sin(a),.085,.022,.05,c,0,a,0,true)}
   put('seed',x,FL+.05,z,.065,.03,.065,'#fff3c4',0,0,0,true)
   if(i<PAD.length-1){const [x2,z2]=PAD[i+1];for(const t of [.38,.5,.62])put('seed',x+(x2-x)*t,FL+.03,z+(z2-z)*t,.032,.012,.032,c,0,0,0,true)}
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
   turned(x,y,z,12,[[.208,.001,'#4f273c'],[.202,.025,'#cb6525'],[.19,.047,'#ffbd57'],[.176,.051,'#fff7be'],[.162,.048,'#78302a'],[.155,.052,'#a93137'],[.147,.072,'#ff6046'],[.132,.076,'#ff9773'],[0,.078,'#fa473f']])
   for(let k=0;k<7;k++){
    const [u,h,v]=radial(x,y+.077,z,k?.082:0,k*PI/3)
    turned(u,h,v,6,[[.018,0,'#ffb182'],[.013,.003,'#e93839'],[0,.003,'#b42a34']])
   }
   for(let k=0;k<2+(i%2);k++){
    const t=a+PI/8+(k-1)*.055
    put('box',...A(1.09,.144,t),.095,.008,.02,'#ffce74',0,t,0,true)
    const s=a+(k-1)*.05
    face(on(.766,.318,s,'#ffac34'),on(.766,.318,s+.026,'#ffac34'),on(.735,.368,s+.026,'#ffffbc'),on(.735,.368,s,'#ffdd8a'))
   }
  }
  for(const a of [-.65,-.55]){
   const p=(w,h)=>[GX+1.364*cos(a)-w*sin(a),FL+h,GZ+1.364*sin(a)+w*cos(a)]
   put('box',...p(0,.078),.128,.088,.51,'#674659',0,a)
   put('box',...p(0,.12),.085,.018,.47,'#291b35',0,a)
   wire([p(-.24,.16),p(.18,.16)],.022,gold)
   put('box',...p(-.24,.146),.06,.1,.047,'#e28a33',0,a)
   turned(...p(.175,.173),8,[[0,-.067,'#132748'],[.065,-.026,'#125179'],[.064,.028,'#26b8d0'],[0,.067,'#97ffff']])
  }
  // Fluted stem and two real, continuous coils, interrupted at the diamonds.
  turned(GX,FL,GZ,24,[[.365,.46,'#0b2834',-.06],[.296,.54,'#377e83',-.065],[.191,.7,'#449698',-.055],[.113,1.08,'#358688',-.025],[.1,1.37,'#153d52',-.022]])
  turned(GX,FL,GZ,20,[[.094,1.73,'#174051',-.023],[.092,2.22,'#429998',-.026]])
  for(const [h,n,r,d] of [[.68,3.24,.235,.675],[1.75,3.32,.13,.442]]){
   const pts=Array.from({length:54},(_,i)=>A(r-(r-.12)*i/53,h+d*i/53,-1.7+n*tau*i/53))
   wire(pts,.009,['#23a5ac','#71fff6','#ebffff','#7afef1','#2bc5bd'])
  }
  for(const [h,w] of [[1.55,.244],[2.38,.222]]){
   const loop=(r,d,color)=>Array.from({length:4},(_,i)=>pt([GX+r*w*cos(i*PI/2),FL+h+.209*r*sin(i*PI/2),GZ+d],color))
   for(const s of [-1,1]){
    const rings=[loop(1,0,'#186375'),loop(.936,.047*s,'#98fff4'),loop(.761,.064*s,'#27a2ac'),loop(.68,.053*s,'#dcffff'),loop(.656,0,'#352a49')]
    for(let j=1;j<rings.length;j++)join(rings[j-1],rings[j])
    turned(GX,FL+h+s*.197,GZ,14,[[.112,-.032,'#7c3719'],[.125,-.023,'#ffb52f'],[.121,.019,'#ffdd63'],[.109,.029,'#a95819'],[0,.029,'#653231']])
   }
   turned(GX,FL+h,GZ,5,[[0,-.089,'#ff9025'],[.055,0,'#ffff9c'],[0,.088,'#ff7733']])
   for(const s of [-1,1])pool(GX,FL+h+.015*s,GZ,.11,.11,'#ffb329',.29)
  }
  // Folded blades; the hot ridge separates the lit and shaded halves.
  function leaf(r,h,a,l,lift){
   const p=(u,y,w,c)=>pt([GX+cos(a)*(r+u*l)-w*sin(a),FL+h+y,GZ+sin(a)*(r+u*l)+w*cos(a)],c)
   const base=p(0,0,0,'#133c4d'),ridge=p(.55,.11+lift*.56,0,'#b9fff5'),end=p(1,lift,0,'#5cf4da')
   for(const s of [-1,1]){
    const edge=p(.55,.047+lift*.52,l*.26*s,s===1?'#106977':'#1c9c9e')
    face(base,edge,ridge)
    face(edge,end,ridge)
    face(base,edge,end)
   }
  }
  for(let i=0;i<8;i++){
   const a=.12+i*tau/8
   leaf(.08,2.515,a,.31+i%3*.037,.101+.08*sin(i*2.8))
   leaf(.09,1.677,a+.2,.28+.07*(i%2),-.176+.025*sin(i*3))
   leaf(.22,.495,a,.33,-.023+.032*cos(4*i))
  }
  // Chiming seedlings nest in the roots, each with one glass eye and a
  // tuning fork. The stems lean clear of the playable pads.
  for(const [i,a] of [-2.55,-1.92,-.84,-.13,1.55].entries()){
   const [x,y,z]=A(.44,.566+.045*(i%2),a)
   const c=i%2?'#ff745c':'#ffd442'
   turned(x,y,z,8,[[.069,-.1,'#3a3757'],[.097,-.024,'#ae4631'],[.081,.051,c],[.024,.084,'#ffe484'],[0,.084,c]])
   const eye=radial(x,y+.023,z,.085,a*.55-.65)
   put('round',...eye,.026,.03,.024,'#1f1029')
   put('stone',eye[0]+.006,eye[1]+.014,eye[2]-.021,.008,.008,.008,'#fffad2',0,0,0,true)
   const fork=(dx,dy)=>[x+dx+.25*dy*cos(a),y+.065+dy,z]
   wire([fork(0,0),fork(0,.054)],.009,gold)
   wire([fork(-.034,.108),fork(-.027,.061),fork(0,.045),fork(.028,.061),fork(.032,.108)],.009,gold)
  }
  // Alternate translucent-looking lozenges and gold spacers on silver
  // tendrils. One played note travels down the sunward filament.
  const gems=[['#a12446','#ff5938','#ffbe87'],['#942249','#ff4170','#ffa5ad'],['#c55862','#ffb5ac','#fff8e5'],['#cd5620','#ffaf25','#fff491']]
  function strand(a,R,end,top,i){
   const H=top?2.46:1.64,apex=top?.252:.16
   const at=t=>A(.077+(R-.077)*sin(t*1.48),H+apex*sin(t*PI)-(H-end)*t*t*t,a)
   const lit=top&&i===4
   const path=Array.from({length:15},(_,k)=>at(k/14))
   wire(path,top?.014:.011,lit?['#ff9857','#fff6ad','#fffff3','#ffcd63','#ff7660']:silver)
   wire([path[0],path[1],path[2]],top?.024:.018,gold)
   // Space beads by arc length so that they continue all the way down.
   const dist=[0]
   for(let k=1;k<path.length;k++)dist.push(dist[k-1]+Math.hypot(...path[k].map((x,j)=>x-path[k-1][j])))
   const point=d=>{
    const k=dist.findIndex(x=>x>=d)
    return at((k-1+(d-dist[k-1])/(dist[k]-dist[k-1]))/14)
   }
   const n=top?7:4
   for(let k=0;k<n;k++){
    const d=(k+.67)/n,sz=(top?.035:.029)+d*(top?.042:.02)
    const [lo,mid,hi]=lit&&k>=3?['#ff872a','#ffed6f','#ffffed']:gems[[0,2,1,0,3,2,1][(i*3+k)%7]]
    const [x,y,z]=point(dist[14]*d*.927)
    turned(x,y,z,7,[[0,-sz,lo],[sz*.87,-sz*.54,lo],[sz,sz*.22,mid],[sz*.62,sz*.79,hi],[0,sz,mid]],k*1.3)
    if(k<n-1){
     const p=point(dist[14]*(d+.5/n)*.927)
     turned(...p,6,[[0,-.025,'#783519'],[.023,0,'#fead28'],[0,.025,'#ffffac']])
    }
   }
   const [x,y,z]=at(1),r=top?.084:.068
   turned(x,y,z,8,[[0,-r*1.86,'#ffcf4f'],[r*.96,-r*.7,'#fff9bc',-.017],[r,.064*r,'#fff5d8',-.023],[r*.39,r*.8,'#ff9d74'],[0,r*.83,'#ffe6bc']])
   turned(x,y,z,8,[[.049,r*.59,'#914620'],[.053,r*.78,'#ffbb4d'],[.037,r*1.15,'#ffe178'],[0,r*1.15,'#965020']])
   for(let k=0;k<6;k++){
    const s=k*PI/3
    face(pt(radial(x,y+r*.63,z,.052,s),'#ffea87'),pt(radial(x,y+r*.63,z,.052,s+1),'#ffbf26'),pt(radial(x,y+r*.13,z,r*1.07,s+.5),'#ab4d17'))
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
 // Glowcurl wheel echo (Studio #113, the oversized carved wall ornament): 0.9 m, on the solid north wall at x -14.4, centre y 8.68 (above the L2/W run, under the 9.2 ceiling)
 // =====================================================================================================
 {
  const x=-14.4,y=Y1+2.68,z=79.78
  put('post',x,y,z,.46,.1,.46,'#6e4126',PI/2);put('post',x,y,z-.04,.42,.05,.42,'#4a2a1a',PI/2)
  for(let k=0;k<14;k++){const a=k*tau/14;put('round',x+cos(a)*.34,y+sin(a)*.34,z-.1,.065,.055,.03,'#3fa6a3',0,0,a)}
  for(let k=0;k<12;k++){const a=k*tau/12+.2;put('round',x+cos(a)*.22,y+sin(a)*.22,z-.11,.04,.05,.03,'#9aa83a',0,0,a)}
  for(let k=0;k<10;k++){const a=k*tau/10;put('spire',x+cos(a)*.08,y+sin(a)*.08,z-.12,.02,.1,.02,'#e0b040',0,0,a-PI/2)}
  put('seed',x,y,z-.12,.05,.05,.03,'#ffd56a',0,0,0,true)
 }

 // =====================================================================================================
 // RIFT ECHO DRUMS (Studio #67, rebuilt): three inset drums split from one stone. Leaf-membrane skins with lime ripples, an amethyst rim on the
 // centre drum, the wordmark carved into the split stone behind with lime light in the crack. No chrome, no script, nothing like the old lettering.
 // Station at (-10.5, 65.0), facing south. Plinth 1.8 x 0.8 m, x -11.4..-9.6, z 64.6..65.4, top y 6.58. West of the east run L2/E (x -8.2): 1.4 m aisle.
 // Drums tilt back 30 degrees so the skins face a cart at 1.03 m. Centre drum 0.56 m across (1.6x), flanks 0.40 m.
 // =====================================================================================================
 {
  const f=frame(-10.5,Y1,65.0,-PI/2)
  const STONE='#d9d2c2',DSTONE='#a79f93',SLAB='#c3bcd2'
  f.part('box',0,.28,0,1.8,.55,.8,STONE)
  f.part('box',0,.07,0,1.86,.14,.86,DSTONE)
  f.part('box',0,.565,0,1.82,.03,.82,'#efe9db')
  f.part('box',0,.4,.401,1.6,.02,.006,LIME,0,0,true)
  sign('Echo Drums',...f.at(0,.24,.402),1.1,.16,STONE,f.ry,'#3a2f48')
  // the split stone behind: two slabs leaning apart, a zigzag of lime light in the crack, one word cut across both halves
  for(const s of [-1,1]){
   f.part('box',s*.46,1.3,-.37,.84,1.44,.12,SLAB,-s*.045)
   f.part('stone',s*.49,2,-.37,.41,s<0?.21:.12,.06,SLAB)
  }
  const crack=[[0,.62],[-.05,.97],[.06,1.22],[-.04,1.43],[.05,1.79],[-.025,2.02]]
  for(let i=1;i<crack.length;i++){
   const [u,h]=crack[i-1],[x,y]=crack[i]
   beam(f.at(u,h,-.305),f.at(x,y,-.305),.023,LIME,true)
  }
  plate(...f.at(-.47,1.58,-.308),.7,.46,f.ry,'rift-ri',carved('RI',null,'#2d2240',LIME))
  plate(...f.at(.47,1.58,-.308),.7,.46,f.ry,'rift-ft',carved('FT',null,'#2d2240',LIME))
  f.part('box',-.46,1.03,-.3,.7,.025,.006,DSTONE)
  f.part('box',.46,1.03,-.3,.7,.025,.006,DSTONE)
  // the one stone the drums are split from, then the drums on the 30 degree plane
  f.part('stone',0,.6,-.12,.92,.1,.28,DSTONE)
  const y=f.plane(0,.62,.06,-.52)
  // Inset leaf membranes. The three rings follow the bowl curvature,
  // widening from a black centre to the violet and lime rims.
  const drum=(a,b,r,rim)=>{
   y.p('round',a,b,-.05,r+.06,.13,r+.06,'#887388',0,false,PI/2)
   const loop=(radius,d,c)=>Array.from({length:24},(_,i)=>{
    const t=i*tau/24
    return pt(y.P(a+r*radius*cos(t),b+r*radius*sin(t),d),c,.74+.21*sin(t)+.12*sin(3*t))
   })
   const profile=[[0,.083,'#100f20'],[.29,.087,'#111127'],[.32,.09,'#e1ff36'],[.35,.092,'#3a3950'],[.53,.1,'#201f32'],[.56,.106,'#bfff2c'],[.59,.108,'#49454b'],[.76,.117,'#41374d'],[.79,.12,'#d6ff1d'],[.82,.121,'#2d2136'],[.9,.124,'#100c1d'],[.95,.142,'#eedcff'],[1,.136,rim],[1.045,.117,rim],[1.055,.078,'#4b3658'],[1.08,-.014,'#302b40']]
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
  // A rack along the front lip, beyond the tilted drum faces.
  for(let k=0;k<2;k++){
   const v=.27+k*.078
   wire([f.at(-.65,.631,v),f.at(-.04,.631,v)],.015,silver)
   wire([f.at(-.25,.631,v),f.at(-.03,.631,v)],.019,gold)
   f.part('round',-.665,.632,v,.044,.041,.041,LIME)
   for(const u of [-.49,-.12])f.part('box',u,.603,v,.041,.048,.073,'#5b4558')
  }
  y.p('box',-.34,.24,-.02,.03,.52,.08,LIME,0,true)
  y.p('box',.34,.24,-.02,.03,.52,.08,LIME,0,true)
  // snap-on dock for Echo Mix on the front right of the plinth, with a mini shell snapped in
  f.part('post',.62,.3,.405,.1,.03,.1,'#8a8aa8',0,PI/2)
  f.part('band',.62,.3,.425,.1,.1,.3,COB,0,0,true)
  const dk=f.plane(.62,.3,.43,0)
  spiralShell(dk,0,0,.01,.5)
 }

 // =====================================================================================================
 // Recessed cubbies under the display tops, with a short run of
 // staggered cartons and a folded two-colour groove in the side cheek.
 function sampleShelf(f,W,H,D){
  const v=D/2
  f.part('box',0,H/2,-.138,W,H,D-.276,'#ded3e5')
  f.part('box',0,.122,0,W+.028,.136,D+.017,'#9d8ea9')
  f.part('box',0,.194,0,W+.012,.042,D,'#ffe1c5')
  f.part('box',0,H-.094,0,W,.188,D,'#eee1ed')
  for(const s of [-1,1])f.part('box',s*(W*.5-.063),H/2,v-.141,.126,H-.01,.282,'#f5dfd1')
  f.part('box',0,H*.5,v-.269,W-.178,H-.255,.012,'#432e52')
  for(let i=0;i<3;i++){
   const u=(i-1)*W*.209,w=W*.192,h=(H-.42)*[.66,.87,.74][i],depth=v-.104-.017*i
   f.part('box',u,.219+h/2,depth,w,h,.143,['#f59939','#485598','#8a4185'][i])
   f.part('box',u,.217+h,depth,w+.005,.024,.147,'#fab376')
   for(let j=-1;j<=1;j++)f.part('box',u+j*w*.185,.224+h/2,depth+.074,w*.075,h*(j?.24:.49),.007,'#ffd472',0,0,true)
  }
  for(const [i,c] of [TAN,COB].entries()){
   const path=[[-.5,.41],[-.39,.32],[-.34,.32],[-.26,.12],[-.15,.076],[.48,.074]]
   const line=shift=>path.map(([u,d])=>pt(f.at(u*W,H-d*H-shift,v+.004+i*.001),c))
   join(line(i*.051),line(i*.051+.047),false)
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
  f.part('box',0,.805,0,1.12,.03,.82,'#f6f2fa')
  sign('Echo Mix',...f.at(.158,.698,.415),.608,.092,'#e1dcec',f.ry,'#232634')
  // card and wave shoulder
  f.part('box',0,1.3,-.33,1.1,1.0,.04,'#1b1d28')
  const WAVE=[.04,.1,.05,.14,.08,.03,.09,.15,.06,.11,.04]
  WAVE.forEach((hh,i)=>{
   const u=-.5+i*.1
   f.part('box',u,1.8+hh/2,-.33,.1,hh,.04,'#1b1d28')
   f.part('box',u,1.8+hh+.006,-.31,.1,.014,.012,u<0?COB:TAN,0,0,true)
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
  // A tilted bank below the original shell. Patch lead and headband
  // share the wire sweep with the canopy, right up to the gold sockets.
  const deck=f.plane(-.035,.939,.177,-.876)
  deck.p('box',0,0,0,.665,.341,.065,'#71516e')
  deck.p('box',0,0,.034,.64,.316,.012,'#201e37')
  deck.p('post',-.197,.005,.057,.086,.055,.086,'#98a0ae',0,false,PI/2)
  deck.p('post',-.197,.005,.09,.067,.018,.067,'#dee1df',0,false,PI/2)
  deck.p('box',-.197,.045,.102,.014,.041,.009,'#452839')
  const pads=[AQUA,COB,YEL,PINK,CORAL,LIME,TAN,AMETH]
  for(let i=0;i<8;i++){
   const a=-.044+.094*(i%4),b=-.087+.087*(i>>2)
   deck.p('box',a,b,.051,.083,.075,.036,pads[i])
   deck.p('box',a,b,.071,.075,.059,.007,pads[i],0,true)
  }
  for(let i=0;i<5;i++)deck.p('box',-.047+i*.044,.088,.052,.027,.033+i*.012,.011,i<3?AQUA:TAN,0,true)
  wire([deck.P(.233,.088,.071),f.at(.28,1.15,.08),f.at(.42,1.239,.02),f.at(.45,1.16,-.17),f.at(.42,1.1,-.292)],.014,['#fcd039','#f9ff49','#ffffc2','#d58528'])
  const hook=f.at(-.404,1.295,-.064)
  wire([f.at(-.404,1.295,-.31),hook],.025,gold)
  wire(Array.from({length:15},(_,i)=>f.at(-.404+.116*cos(i*PI/14),1.165+.157*sin(i*PI/14),-.088)),.017,['#493757','#eadcd0','#ffbf37','#322742'])
  for(const s of [-1,1]){
   f.part('round',-.404+s*.11,1.14,-.088,.052,.082,.065,'#30264a')
   f.part('round',-.404+s*.132,1.143,-.054,.046,.067,.055,COB)
   f.part('stone',-.404+s*.132,1.143,-.005,.034,.045,.014,TAN)
  }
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
  const f=frame(-16.2,Y1,77.3,-PI/2)
  const H=.7,PLUM='#3a1550'
  f.part('box',0,.35,0,1.2,.7,.8,PLUM)
  f.part('box',0,.705,0,1.22,.03,.82,'#f4dfc0')
  for(const [u,c] of [[-.45,PINK],[-.15,YEL],[.15,AQUA],[.45,VIO]])f.part('box',u,.6,.401,.22,.03,.006,c,0,0,true)
  sign('Pixel Pod',...f.at(0,.4,.402),.9,.17,PLUM,f.ry,'#fff1c8')
  // the #79 charging disc: a glowing teal ring and pink core set into the plinth top, right front
  f.part('post',.42,.724,.24,.11,.012,.11,'#2a0f3d')
  f.part('band',.42,.735,.24,.105,.105,.3,AQUA,0,PI/2,true)
  f.part('seed',.42,.738,.24,.05,.016,.05,PINK,0,0,0,true)
  // backdrop and the candy-tube wordmark, two rows inside a thin orbit with three candy points
  f.part('box',0,1.85,-.34,1.8,2.3,.04,'#2a0f3d')
  const LET={
   T:[[[0,1],[1,1]],[[.5,1],[.5,0]]],A:[[[0,0],[.5,1],[1,0]],[[.2,.38],[.8,.38]]],
   F:[[[1,1],[0,1],[0,0]],[[0,.55],[.75,.55]]],Y:[[[0,1],[.5,.5],[1,1]],[[.5,.5],[.5,0]]],
   C:[[[1,.85],[.7,1],[.3,1],[0,.75],[0,.25],[.3,0],[.7,0],[1,.15]]],I:[[[.5,1],[.5,0]]],
   R:[[[0,0],[0,1]],[[0,1],[.7,1],[1,.78],[.7,.52],[0,.52]],[[.45,.52],[1,0]]],
   U:[[[0,1],[0,.25],[.3,0],[.7,0],[1,.25],[1,1]]]}
  const SMOOTH={C:[0],R:[1],U:[0]}
  const CAND=[PINK,YEL,AQUA,VIO,'#b8ff4a']
  const word=(str,u0,h0,cw,chh,v)=>{
   [...str].forEach((ch,i)=>{
    const col=CAND[i%5],ux=u0+i*(cw+.06)
    LET[ch].forEach((pts,si)=>{
     const sm=(SMOOTH[ch]||[]).includes(si)
     const P=pts.map(([x,y])=>f.at(ux+x*cw,h0+y*chh,v))
     tube(P,.026,col,true,sm)
     for(const p of (sm?[P[0],P[P.length-1]]:P))put('seed',...p,.03,.03,.03,col,0,0,0,true)
    })
   })
  }
  word('TAFFY',-.545,2.55,.17,.25,-.3)
  word('CIRCUIT',-.775,2.15,.17,.25,-.3)
  f.part('seed',-.8,2.85,-.31,.03,.03,.03,PINK,0,0,true)
  f.part('seed',.82,2.9,-.31,.03,.03,.03,AQUA,0,0,true)
  f.part('seed',.1,1.95,-.31,.03,.03,.03,'#b8ff4a',0,0,true)
  put('band',...f.at(0,2.45,-.31),.86,.52,.02,VIO,0,f.ry,0,true)
  // shell
  f.part('seed',-.24,H+.03,0,.055,.04,.055,'#ffb0d8')
  f.part('seed',.24,H+.03,0,.055,.04,.055,'#ffb0d8')
  f.part('box',0,H+.31,0,.72,.5,.28,'#ff8a66')
  f.part('half',0,H+.56,0,.72,.26,.28,'#ff9a78')
  f.part('box',0,H+.31,.141,.66,.46,.012,'#ff9378')
  f.part('box',-.365,H+.34,.02,.016,.26,.1,AQUA,0,0,true)
  f.part('box',0,H+.17,.152,.62,.15,.02,'#ff9a3c')
  f.part('box',-.14,H+.17,.168,.12,.04,.02,'#9ee832')
  f.part('box',-.14,H+.17,.168,.04,.12,.02,'#9ee832')
  put('post',...f.at(.2,H+.17,.17),.062,.05,.062,'#2a5bff',qy(f.ry).multiply(qx(PI/2)))
  f.part('seed',-.29,H+.33,.15,.02,.02,.02,'#2a5bff')
  const sx=.06,sy=H+.55
  put('post',...f.at(sx,sy,.15),.22,.04,.22,'#0b0b12',qy(f.ry).multiply(qx(PI/2)))
  for(const [r,c] of [[.245,'#c9a2ff'],[.236,'#8fffe0'],[.227,'#ffb0e0']])f.part('band',sx,sy,.172,r,r,.03,c,0,0,true)
  for(const [i,c] of [[0,'#ff3fc8'],[1,YEL],[2,AQUA]])f.part('box',sx-.09+i*.06,sy,.18,.042,.042,.012,c,0,0,true)
  for(const [u,h,w,hh] of [[0,.025,.05,.008],[0,-.025,.05,.008],[-.025,0,.008,.05],[.025,0,.008,.05]])f.part('box',sx+.09+u*.85,sy+h*.85,.18,w*.85,hh*.85,.012,'#8a4dff',0,0,true)
  // clear loop with beads
  for(const u of [-.2,.2])f.part('post',u,H+.77,0,.036,.05,.036,'#241528')
  const LP=[[-.2,H+.78],[-.3,H+.98],[-.18,H+1.2],[.08,H+1.27],[.3,H+1.15],[.44,H+1.0]]
  tube(LP.map(([u,h])=>f.at(u,h,0)),.022,'#b8f2ff',false,true)
  const cv=new T.CatmullRomCurve3(LP.map(([u,h])=>new T.Vector3(u,h,0)))
  for(const [t,c] of [[.5,'#ff4fb0'],[.65,YEL],[.8,AQUA]]){const p=cv.getPoint(t);f.part('seed',p.x,p.y,0,.075,.075,.075,c)}
  f.part('seed',.55,H+.94,0,.075,.075,.075,'#8a3dff')
  f.part('box',.5,H+1.1,0,.012,.07,.012,YEL,0,.0,true)
  f.part('box',.58,H+1.08,0,.012,.07,.012,YEL,-.5,0,true)
  // Echo Mix snap socket on the pod's east side, with a mini shell docked
  const fe=frame(-16.2,Y1,77.3,0)
  fe.part('post',0,H+.3,.37,.1,.03,.1,'#8a8aa8',0,PI/2)
  fe.part('band',0,H+.3,.39,.1,.1,.3,COB,0,0,true)
  const ds=fe.plane(0,H+.3,.4,0)
  spiralShell(ds,0,0,.01,.5)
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
 // A nesting rack below L2/I. Leave all of the scheduled top faces clear.
 {
  const f=frame(-13,FL,70,-PI/2)
  f.part('box',0,.134,0,2.8,.066,.74,'#5b3457')
  f.part('box',0,.165,0,2.78,.014,.731,'#ad7393')
  for(let i=0;i<7;i++){
   const u=(i-3)*.375,h=.29+.12*rnd(i)
   const c=['#ca536d','#6564b0','#ea9140','#327b90'][i%4]
   f.part('box',u,.172+.5*h,0,.325,h,.47,c)
   f.part('box',u,.172+h,0,.337,.038,.485,'#ffb16a')
   for(let j=0;j<5;j++)f.part('box',u+(j-2)*.044,.17+h*.55,.24,.022,h*(.18+.35*rnd(i*5+j)),.012,'#fff192',0,0,true)
  }
  // Tiny bowed harp in the free strip behind the rightmost pack.
  const harp=(u,h)=>f.at(1.19+u,1+h,-.11)
  f.part('box',1.19,1.038,-.11,.34,.079,.26,'#493450')
  wire([harp(-.05,.07),harp(-.225,.383),harp(.16,.519),harp(.06,.07)],.021,gold)
  for(let i=0;i<6;i++){
   const u=-.184+i*.061
   wire([harp(u,.394+i*.022),harp(u*.32,.077)],.006,i%2?silver:gold)
  }
  f.part('round',1.35,1.519,-.11,.041,.041,.041,AQUA)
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
