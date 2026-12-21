// Art Room (#45) seat: art-landscape. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Decisions carried here (coordination/art-room/applied/landscape.md, Products 107-147 and #152):
//   113  Stillgrove Field Cart  -> two full-size hover-pad utility carts at the dock (group Site, like the apron)
//   121-122 Drifting Terrace / tree -> full-size stepped garden landscaping on the Attic plaza (north nook), no Noah's Ark identity
//   129  Plant Room plant       -> the looped strap-leaf plant with amber cups, in a terracotta alcove under a brass arch
//   139  Pod Guard . Seed Duty  -> a nursery table, shield sign and seed sprite (the Pod Guard piece itself is in art-garden.mjs)
//   141  Root to canopy         -> HELD: one labelled placeholder (orange spherical mouth that opens on a hanging detail)
//   152  Yard Solutions         -> tall tree silhouette only, as the focal point of a small seating ring
import * as T from 'three'
import {V,ctx,cos,sin,tau} from './model.mjs'

const PI=Math.PI, QY=new T.Vector3(0,1,0), QX=new T.Vector3(1,0,0), QZ=new T.Vector3(0,0,1)
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
const FY=12.08                                   // Attic floor finish
const BRASS='#d9a93c', AMBER='#ffb845', CLAY='#b8663a'
const STONE=['#e6d8bb','#d6c39f','#c8b189','#ddcba8','#cdbb94'], MOSS=['#8fb23a','#6f9a2f','#a5c443']
const LEAFG=['#3f7a3a','#4f8f3a','#6aa84a','#8fc04b'], BARK='#7a5230', BARKD='#553821'
// Stillgrove cart palette: dark forest green body, yellow-green frame, yellow seat, silver diamond plate, wood bed slats.
const C={body:'#1d4f34',bodyD:'#12382a',frame:'#9bd03a',seat:'#ffd21f',silver:'#c3c9d2',plate:'#a3acb8',wood:'#8b5a2f',woodL:'#a8733c',ink:'#1a1a1f',
 amber:AMBER,red:'#d9342b',white:'#f1efe6',gun:'#2c2b36',pad:'#22212b',glow:'#9bff6a',trim:BRASS}

export default function build(){
 const {put,box,beam,tube,sign,group}=ctx
 const add=(name,m)=>{ctx.groups[name].add(m)}

 // ---- flat strap ribbon (a leaf): points along the leaf, width along wdir, built as a double-sided strip ---------------
 function ribbon(name,pts,wd,col,wdir){
  const w=V(...wdir).normalize(),P=pts.map(p=>V(...p)),pos=[],idx=[]
  P.forEach((p,i)=>{
   const k=1-Math.abs(i/(P.length-1)*2-1)*.45,s=wd*k/2
   pos.push(p.x-w.x*s,p.y-w.y*s,p.z-w.z*s,p.x+w.x*s,p.y+w.y*s,p.z+w.z*s)
   if(i)idx.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i)
  })
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
  add(name,new T.Mesh(g,new T.MeshStandardMaterial({color:col,flatShading:true,roughness:.89,side:T.DoubleSide})))
 }
 // ---- additive glow pool for the night layer ---------------------------------------------------------------------
 let poolMat
 const disc=new T.CircleGeometry(1,24)
 function glow(x,y,z,r){
  if(!poolMat){
   const cv=document.createElement('canvas');cv.width=cv.height=128
   const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'rgba(255,200,120,0.8)');g.addColorStop(.5,'rgba(255,170,90,0.3)');g.addColorStop(1,'rgba(255,140,60,0)')
   a.fillStyle=g;a.fillRect(0,0,128,128)
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
   poolMat=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
  }
  const m=new T.Mesh(disc,poolMat);m.rotation.x=-PI/2;m.position.copy(V(x,y,z));m.scale.setScalar(r);add('nightL2',m)
 }

 // =====================================================================================================================
 // 1. STILLGROVE FIELD CART (#113) for the dock. A full-size utility cart: dark-green body, yellow-green frame, yellow seat,
 //    steering wheel and roll hoop, wood-slat bed with the tool panel on its flank, riding on four VEYR-style hover pads
 //    (pad kit reimplemented from art-parking.mjs hoverPad). The garden vignette at right of the render is omitted.
 //    Local frame: x forward (cab end), z to the left, y up; a is the plan angle (0 = east, pi/2 = north).
 // =====================================================================================================================
 group('Site')
 // 0. TRAIN PLATFORM EDGES (rotation 2, C13). The three station pads are tan and so are the car roofs and flanks, and nothing marks the
 //    0.35 m step between pad and car, least of all at night. A dark safety band runs the whole track-side edge, with warm studs along it
 //    (lit, so the edge still reads in the dark). Pads and cars are untouched; the band sits 0.04 m proud of the pad inside its footprint.
 for(const [k,[x0,x1,z0,z1]] of Object.entries(ctx.D.platforms)){
  const y=ctx.D.stops[k][2], alongX=k!=='RAIL', len=alongX?x1-x0:z1-z0
  const edge=alongX?z1-.17:x1-.17, mid=alongX?(x0+x1)/2:(z0+z1)/2
  put('box',alongX?mid:edge,y+.02,alongX?edge:mid,alongX?len:.34,.04,alongX?.34:len,'#292950')
  for(let u=-len/2+.7;u<len/2-.3;u+=1.4)
   put('box',alongX?mid+u:edge,y+.05,alongX?edge:mid+u,.16,.03,.16,AMBER,0,0,0,true)
 }
 function frame(cx,cz,a,y0){
  const c=cos(a),s=sin(a),qa=new T.Quaternion().setFromAxisAngle(QY,a)
  const P=(lx,lz)=>[cx+lx*c-lz*s,cz+lx*s+lz*c]
  return {
   b:(lx,y,lz,w,h,d,col,lit=false)=>{const [x,z]=P(lx,lz);put('box',x,y0+y,z,w,h,d,col,0,a,0,lit)},
   k:(kind,lx,y,lz,w,h,d,col,lit=false,rz=0,yaw=0)=>{const [x,z]=P(lx,lz);put(kind,x,y0+y,z,w,h,d,col,0,a+yaw,rz,lit)},
   cy:(lx,y,lz,r,h,col,lit=false)=>{const [x,z]=P(lx,lz);put('post',x,y0+y,z,r,h,r,col,0,a,0,lit)},
   wz:(lx,y,lz,r,len,col,lit=false)=>{const [x,z]=P(lx,lz);put('post',x,y0+y,z,r,len,r,col,qa.clone().multiply(new T.Quaternion().setFromAxisAngle(QX,PI/2)),0,0,lit)},
   wx:(lx,y,lz,r,len,col,lit=false)=>{const [x,z]=P(lx,lz);put('post',x,y0+y,z,r,len,r,col,qa.clone().multiply(new T.Quaternion().setFromAxisAngle(QZ,PI/2)),0,0,lit)},
   m:(p,q,r,col,lit=false)=>{const [x1,z1]=P(p[0],p[2]),[x2,z2]=P(q[0],q[2]);beam([x1,y0+p[1],z1],[x2,y0+q[1],z2],r,col,lit)},
   tube:(pts,r,col,smooth=true)=>tube(pts.map(p=>{const [x,z]=P(p[0],p[2]);return [x,y0+p[1],z]}),r,col,false,smooth),
   sign:(str,lx,y,lz,w,h,bg,fg,side)=>{const [x,z]=P(lx,lz);sign(str,x,y0+y,z,w,h,bg,side>0?PI+a:a,fg)}
  }
 }
 // The VEYR pad: a squat dark puck with a gold rim, a bowl hub and a glowing underside; the floor reads the lift.
 function hoverPad(f,lx,lz,y=.34){
  f.k('round',lx,y,lz,.5,.15,.5,C.pad)
  f.k('post',lx,y+.01,lz,.52,.04,.52,C.trim)
  f.k('dome',lx,y+.06,lz,.3,.15,.3,C.gun)
  f.k('post',lx,y+.13,lz,.17,.02,.17,C.glow,true)
  f.k('post',lx,y-.14,lz,.4,.03,.4,C.glow,true)
  f.k('post',lx,.012,lz,.58,.01,.58,'#6a6e86')
  f.k('post',lx,.02,lz,.44,.01,.44,C.glow,true)
 }
 function fieldCart(x,z,a,y0){
  const f=frame(x,z,a,y0)
  // chassis: two yellow-green side rails, a dark deck, cross members
  for(const s of [-1,1]){f.b(-.05,.6,s*.66,3.95,.13,.13,C.frame)}
  f.b(-.05,.7,0,3.9,.1,1.5,C.bodyD)
  for(const lx of [-1.7,-.5,.7,1.7])f.b(lx,.6,0,.12,.12,1.4,C.frame)
  // four hover pads, with a diamond-plate fender flare over each
  for(const lx of [-1.3,1.25])for(const s of [-1,1]){
   hoverPad(f,lx,s*.85)
   f.k('half',lx,.5,s*.95,1.0,.34,.06,C.plate)
   f.b(lx,.83,s*.93,.92,.05,.12,C.silver)
  }
  // cab (forward end): floor mat, cowl, seat, steering wheel, roll hoop
  f.b(1.35,.78,0,1.1,.07,1.4,C.ink)
  f.b(1.9,.98,0,.34,.5,1.4,C.body);f.b(1.94,1.28,0,.3,.07,1.44,C.frame)     // cowl with a yellow-green cap
  for(const s of [-1,1]){f.b(1.9,.98,s*.7,.36,.52,.06,C.frame);f.k('seed',2.1,1.0,s*.46,.1,.07,.09,AMBER,true)}   // headlamps
  f.b(2.1,.84,0,.1,.12,1.4,C.frame)                                         // bumper bar
  f.k('round',1.05,1.0,0,.34,.14,.34,C.seat)                                // seat cushion (the yellow seat)
  f.k('round',.78,1.42,0,.14,.44,.34,C.seat,false,-.2)                      // seat back
  f.k('round',.74,1.82,0,.12,.14,.18,C.seat,false,-.2)                      // head rest
  f.b(1.05,.9,0,.3,.14,.4,C.bodyD)
  // steering column and wheel (black ring), left of centre like the render
  f.m([1.55,.8,.2],[1.32,1.45,.2],.035,C.ink)
  {
   // wheel ring lies in a tilted plane facing the seat
   const ring=[];for(let i=0;i<=14;i++){const t=i/14*tau;ring.push([1.32+sin(t)*.08,1.45+cos(t)*.19,.2+sin(t)*.2])}
   f.tube(ring,.022,C.ink)
   for(const i of [3,7,11])f.m([1.32,1.45,.2],ring[i],.014,C.silver)
   f.k('seed',1.32,1.45,.2,.052,.052,.052,C.frame)}
  // roll hoop: a dark-green arch over the driver, braced at the cowl
  for(const s of [-1,1])f.tube([[.55,.8,s*.7],[.5,1.7,s*.7],[.7,2.3,s*.62],[1.25,2.38,s*.4],[1.7,1.95,s*.7],[1.75,1.2,s*.7]],.05,C.body)
  f.b(.9,2.36,0,.1,.08,1.4,C.body)
  // cargo bed: lower dark panel, wood slat band between yellow-green posts, rail cap, tail gate
  for(const s of [-1,1]){
   f.b(-.75,.95,s*.84,2.4,.46,.07,C.body)                                 // lower panel
   for(let i=0;i<3;i++)f.b(-.75,1.22+i*.1,s*.84,2.34,.08,.05,i%2?C.woodL:C.wood)
   f.b(-.75,1.5,s*.84,2.46,.08,.09,C.body)                                // top rail
   for(const lx of [-1.95,-.75,.45])f.b(lx,1.2,s*.84,.1,.74,.1,C.frame)   // corner and mid posts
  }
  f.b(-1.95,.95,0,.07,.46,1.58,C.body);for(let i=0;i<3;i++)f.b(-1.95,1.22+i*.1,0,.05,.08,1.6,i%2?C.woodL:C.wood);f.b(-1.95,1.5,0,.09,.08,1.68,C.body)
  f.b(.5,1.1,0,.07,.9,1.6,C.body)                                         // bulkhead behind the seat
  // tool panel on each flank: a moss roller, orange-handled clippers and three amber lamps
  for(const s of [-1,1]){
   const z=s*.9
   f.wx(-1.4,1.06,z,.1,.55,'#79a82f');f.wx(-1.4,1.06,z+s*.01,.07,.7,C.silver)
   f.b(-1.0,1.06,z,.12,.05,.05,C.silver)
   f.b(-.7,1.08,z,.3,.045,.04,C.ink);f.k('box',-.83,1.04,z+s*.02,.16,.04,.04,'#ff8a2a',false,.4);f.k('box',-.83,1.12,z+s*.02,.16,.04,.04,'#ff8a2a',false,-.4)
   for(const lx of [-.38,-.22,-.06])f.k('seed',lx,1.06,z+s*.03,.06,.06,.04,AMBER,true)
   // Stillgrove vehicle emblem: roundel on the flank (silver ring, dark disc, a leaf-and-trunk grove mark)
   f.wz(.2,1.04,s*.88,.17,.03,C.silver);f.wz(.2,1.04,s*.9,.14,.03,C.body)
   f.b(.2,.99,s*.915,.025,.1,.02,C.frame);f.k('round',.2,1.09,s*.915,.1,.09,.02,C.frame);f.k('seed',.2,1.07,s*.93,.02,.03,.015,AMBER,true)
   f.sign('STILLGROVE',-.5,.82,s*.885,1.1,.17,C.bodyD,C.silver,s)
  }
  // lamps and reflectors at the tail, a hitch bar, side marker strips
  for(const s of [-1,1]){f.b(-2.0,.8,s*.62,.04,.1,.2,C.red,true);f.b(-2.0,.8,s*.42,.04,.06,.1,'#ff9a2a',true)}
  f.m([-2.0,.68,0],[-2.28,.68,0],.04,C.ink);f.k('seed',-2.3,.68,0,.06,.06,.06,C.silver)
  // tail-gate emblem
  f.wx(-2.0,1.05,0,.2,.03,C.silver);f.wx(-2.02,1.05,0,.16,.03,C.body);f.k('round',-2.04,1.0,0,.02,.1,.1,C.frame);f.k('seed',-2.05,1.1,0,.02,.04,.04,AMBER,true)
  // cowl emblem and hover-pad glow strips under the rails
  f.wx(2.07,1.2,0,.17,.03,C.silver);f.wx(2.095,1.2,0,.14,.03,C.body)
  f.k('round',2.11,1.18,0,.025,.1,.1,C.frame);f.k('seed',2.124,1.3,0,.02,.04,.04,AMBER,true)
  for(const s of [-1,1])f.b(-.05,.52,s*.7,3.5,.025,.02,C.glow,true)
 }
 // Cart A: parked on the apron's south margin, nose east toward the dock, beside the lift charge bay (clear of the shift board x -86.6).
 fieldCart(-88.0,58.7,0,.065)
 // Cart B: parked on the west apron by the freight gate booth, nose north, clear of the pods (z<=63.5) and the pedestrian route (x -101.5..-100.1).
 fieldCart(-105.6,71.2,PI/2+.06,.09)

 // =====================================================================================================================
 // 2. DRIFTING TERRACE (#121-122), the Attic plaza's north nook, x 7.6-13.6, z 47.5-51.95, behind the ridge screen (x 6.8-12.8, z 45).
 //    Three stepped, curving stone terraces (0.5 m a tier) with a zig-zag path of steps, mossy shrubs, grass tufts, walnut niches
 //    and the #122 broad twisted tree on the top bed. The Noah's Ark hull, post and lettering are left behind.
 // =====================================================================================================================
 group('landscape2');group('nightL2');group('landscape2')
 const XW=7.6,XE=13.6, ZS=[48.3,49.4,50.5], HS=[.5,1.0,1.5], BACK=51.75, AMP=.2
 const zc=(k,x)=>ZS[k]+AMP*sin((x-XW)*.8+k*1.7)
 const gaps=[[8.0,9.2],[12.0,13.2],[8.6,9.8]]
 const inGap=(k,x)=>x>gaps[k][0]-.05&&x<gaps[k][1]+.05
 // retaining walls: courses of blocks following the curve, with a rolled coping stone
 for(let k=0;k<3;k++){
  const courses=Math.round(HS[k]/.25)
  for(let x=XW+.3,i=0;x<XE;x+=.6,i++){
   if(inGap(k,x))continue
   const z=zc(k,x),ang=Math.atan2(zc(k,x+.1)-zc(k,x-.1),.2)
   for(let c=0;c<courses;c++)put('box',x+(c%2?.2:0),FY+(c+.5)*HS[k]/courses,z,.62,HS[k]/courses+.002,.42,STONE[(i*3+c*2+k)%5],0,ang,0)
   put('round',x,FY+HS[k]+.03,z,.34,.08,.27,STONE[0],0,ang,0)
  }
 }
 // soil beds (per-slice so they follow the curve), a darker mulch at the back of each
 for(let k=0;k<3;k++)for(let x=XW+.3;x<XE;x+=.6){
  const z0=zc(k,x),z1=k<2?zc(k+1,x):BACK-.05,h=HS[k]-.05
  put('box',x,FY+h/2,(z0+z1)/2,.62,h,z1-z0,k===2?'#5d4129':'#6d5a3b')
  put('box',x,FY+h+.005,(z0+z1)/2+.1,.62,.012,(z1-z0)-.2,k%2?'#7a5f3c':'#58603a')
 }
 // end walls (stepped) and the high back wall that faces the train platform
 for(let k=0;k<3;k++){
  const za=ZS[k],zb=k<2?ZS[k+1]:BACK
  for(const x of [XW-.05,XE+.05]){put('box',x,FY+HS[k]/2,(za+zb)/2,.4,HS[k],zb-za+.4,STONE[(k+(x>XW?2:0))%5]);put('box',x,FY+HS[k]+.03,(za+zb)/2,.46,.06,zb-za+.44,STONE[0])}
 }
 for(let x=XW+.3,i=0;x<XE;x+=.6,i++){
  for(let c=0;c<6;c++)put('box',x+(c%2?.2:0),FY+(c+.5)*.25,BACK+.1,.62,.252,.4,STONE[(i+c*2)%5])
  put('round',x,FY+1.53,BACK+.1,.34,.08,.27,STONE[0])
 }
 // Three equal rises per tier. Keep the tread caps seated even on the upper beds.
 for(let k=0;k<3;k++){
  const [xa,xb]=gaps[k],xm=(xa+xb)/2,w=xb-xa-.05,lo=HS[k]-.5
  for(let i=0;i<3;i++){
   const z=zc(k,xm)-.68+i*.34,top=lo+(i+1)/6
   put('box',xm,FY+(lo+top)/2,z,w,top-lo,.34,STONE[3])
   put('box',xm,FY+top+.005,z,w,.01,.34,STONE[2])
   put('box',xm,FY+top-.025,z-.17,w-.06,.035,.01,BRASS)
  }
 }
 // path flagstones: bed 0 west-to-east, bed 1 back east-to-west, bed 2 up to the tree
 const PATHS=[[[8.6,48.85],[9.8,48.9],[11.0,48.82],[12.3,48.95]],[[12.6,49.95],[11.4,50.05],[10.2,49.95],[9.2,50.05]],[[9.2,51.0],[9.9,51.0]]]
 PATHS.forEach((pp,k)=>{
  for(let s=0;s<pp.length-1;s++){
   const [x0,z0]=pp[s],[x1,z1]=pp[s+1],n=Math.max(2,Math.round(Math.hypot(x1-x0,z1-z0)/.42))
   for(let i=s?1:0;i<=n;i++){const t=i/n;put('box',x0+(x1-x0)*t,FY+HS[k]-.03,z0+(z1-z0)*t,.4,.05,.32,STONE[(i+s+k)%5],0,rnd(i+s*7)*.5-.25,0)}
  }
 })
 // planting: mossy shrubs and grass tufts in every bed, kept off the path
 const pathZ=(k,x)=>{const pp=PATHS[k];for(let s=0;s<pp.length-1;s++)if(x>=Math.min(pp[s][0],pp[s+1][0])&&x<=Math.max(pp[s][0],pp[s+1][0]))return pp[s][1]+(pp[s+1][1]-pp[s][1])*(x-pp[s][0])/(pp[s+1][0]-pp[s][0]);return 99}
 let j=0
 for(let k=0;k<3;k++)for(let x=XW+.55;x<XE-.2;x+=.75){
  const z0=zc(k,x),z1=k<2?zc(k+1,x):BACK,jx=x+(rnd(j+1)-.5)*.3
  for(const side of [0,1]){
   const z=side?z1-.28-rnd(j+3)*.12:z0+.28+rnd(j+5)*.12
   if(k===2&&x>10&&x<12.4&&side)continue                                  // tree
   if(Math.abs(z-pathZ(k,jx))<.3||(k===2&&side===0&&jx<10.3&&jx>8.8))continue
   if(inGap(k,jx)&&side===0)continue
   const y=FY+HS[k]-.04,r=.2+.16*rnd(j+9),shr=rnd(j+11)>.45
   if(shr){put('round',jx,y+r*.55,z,r*1.1,r*.8,r,MOSS[j%3]);put('round',jx+r*.4,y+r*.35,z+r*.2,r*.6,r*.45,r*.55,LEAFG[j%4])}
   else for(let q=0;q<5;q++)put('spire',jx+cos(q*1.26)*.07,y+.17,z+sin(q*1.26)*.07,.04,.36+.1*rnd(j+q),.04,LEAFG[(j+q)%4],0.0,0,(q-2)*.14)
   j++
  }
 }
 // walnut niches along the lowest wall (the three seeds in the render), set into a recess
 for(const x of [10.0,10.65,11.3]){
  const z=zc(0,x)-.14
  put('box',x,FY+.27,z,.36,.3,.12,'#3a2c20');put('seed',x,FY+.27,z-.05,.14,.12,.1,'#a8683a')
 }
 // Drifting Terrace plate on a cut stone at the west end of the lowest wall, facing the plaza.
 put('stone',7.95,FY+.3,47.55,.5,.38,.34,STONE[2]);put('box',7.95,FY+.42,47.37,.6,.5,.06,STONE[0])
 sign('Drifting Terrace',7.95,FY+.46,47.33,.58,.3,'#e6d8bb',0,'#33503a')
 // The #122 tree: twin twisted trunks with a flared base, four reaching boughs and a broad layered canopy (3.4 m wide).
 {
  const tx=11.2,tz=51.0,y0=FY+1.5
  put('flute',tx,y0+.3,tz,.5,.6,.5,BARK);put('flute',tx+.2,y0+.2,tz-.15,.26,.4,.26,BARKD);put('flute',tx-.22,y0+.18,tz+.12,.22,.36,.22,BARKD)
  tube([[tx,y0+.5,tz],[tx-.18,y0+1.1,tz-.12],[tx+.15,y0+1.7,tz+.05],[tx-.05,y0+2.3,tz]],.19,BARK,false,true)
  tube([[tx+.12,y0+.5,tz-.05],[tx+.3,y0+1.0,tz+.1],[tx+.0,y0+1.6,tz-.1],[tx+.25,y0+2.2,tz-.05]],.13,BARKD,false,true)
  const tips=[[-1.3,2.9,-.35],[1.4,3.0,-.2],[-.5,3.4,.45],[.9,3.3,.4]]
  for(const [dx,dy,dz] of tips)tube([[tx,y0+2.1,tz],[tx+dx*.5,y0+dy-.5,tz+dz*.5],[tx+dx,y0+dy,tz+dz]],.07,BARK,false,true)
  const blobs=[[0,3.9,0,1.5,.85],[-1.25,3.45,-.3,1.05,.62],[1.35,3.5,-.2,1.1,.62],[-.4,3.55,.6,1.0,.6],[.9,3.6,.55,.95,.58],[0,4.45,-.1,.9,.55],[-.9,4.2,.2,.8,.5],[.85,4.15,0,.85,.5]]
  blobs.forEach(([dx,dy,dz,r,h],i)=>put('round',tx+dx,y0+dy,tz+dz,r,h,r*.9,LEAFG[i%4]))
  // Amber seeds in parted husks echo the lanterns in High Orchard.
  for(const [dx,dy,dz] of tips){
   const x=tx+dx,y=y0+dy-.38,z=tz+dz
   beam([x,y+.38,z],[x,y+.11,z],.016,BARKD)
   put('stone',x,y,z,.105,.18,.105,AMBER,0,0,0,true)
   for(const s of [-1,1])put('stone',x,y+.07,z+s*.1,.11,.2,.055,LEAFG[0],s*.45)
  }
  put('round',tx+1.0,y0+.1,tz-.4,.26,.16,.2,STONE[3]);put('round',tx-.9,y0+.08,tz-.3,.22,.14,.18,STONE[2])
  glow(tx,FY+1.55,tz-.2,2.1)
 }

 // =====================================================================================================================
 // 3. PLANT ROOM plant (#129) in a terracotta alcove at the east end of the terrace: arching strap leaves that curl back on
 //    themselves, each carrying small amber cups, one dripping; a thin brass arch frames it (the render's arch, with no sign).
 // =====================================================================================================================
 {
  const px=12.35,pz=47.1
  for(let i=0;i<4;i++)for(let m=0;m<3;m++)put('box',11.5+i*.6,FY+.015,46.45+m*.6,.57,.03,.57,['#c5714a','#b8663a','#cf7e57'][(i+m)%3])
  put('round',px,FY+.28,pz,.52,.28,.52,CLAY);put('post',px,FY+.5,pz,.46,.04,.46,'#9a5530');put('post',px,FY+.5,pz,.4,.045,.4,'#3a281d')
  const leaves=[ // azimuth, the curl in (outward u, height y) pairs
   [0.55,[[.02,.5],[.1,1.0],[.3,1.5],[.62,1.82],[.92,1.7],[.98,1.35]]],
   [2.6,[[.02,.5],[.12,.95],[.4,1.3],[.75,1.5],[.98,1.32],[.92,1.0]]],
   [4.5,[[.0,.5],[.0,1.1],[.12,1.65],[.45,1.95],[.8,1.85],[.9,1.5]]]]
  leaves.forEach(([phi,pp],li)=>{
   const pts=pp.map(([u,y])=>[px+cos(phi)*u,FY+.5+y,pz+sin(phi)*u*.8])
   pts.unshift([px,FY+.51,pz])
   ribbon('landscape2',pts,.3,['#8aa83c','#6f9a2f','#9bb946'][li],[-sin(phi),0,cos(phi)])
   for(const i of [3,4,5]){const p=pts[i];put('dome',p[0],p[1]+.03,p[2],.07,.05,.07,'#5e8a32');put('seed',p[0],p[1]+.07,p[2],.04,.04,.04,AMBER,0,0,0,true)}
  })
  beam([px+.98*cos(.55),FY+.5+1.35,pz+.98*sin(.55)*.8],[px+.98*cos(.55),FY+.5+1.05,pz+.98*sin(.55)*.8],.006,'#5a4a2a')
  put('seed',px+.98*cos(.55),FY+.5+1.0,pz+.98*sin(.55)*.8,.04,.065,.04,AMBER,0,0,0,true)
  // Face the brass frame toward the east approach, with both feet on the tile.
  const arch=(u,h)=>[px-.46+.63*u,FY+h,pz-.06+.77*u]
  const framePts=[[-.95,0],[-.95,1.8],[-.5,2.5],[0,2.7],[.5,2.5],[.95,1.8],[.95,0]]
  tube(framePts.map(([u,h])=>arch(u,h)),.036,BRASS,false,true)
  for(const s of [-1,1]){
   put('flute',...arch(.95*s,.16),.12,.26,.12,'#874423')
   put('post',...arch(.95*s,.29),.084,.045,.084,BRASS)
  }
  glow(px,FY+.04,pz,1.1)
 }

 // =====================================================================================================================
 // 4. SEED DUTY (#139): a nursery table in front of the lowest terrace. A shield-shaped green sign with a brass sprout roundel and
 //    a red "Seed duty" ribbon; a tray of seedling pots; and the seed sprite on the run (an original alien seed with leaf-tops).
 //    The armoured Pod Guard himself stands in the A4 north bay (art-garden.mjs); this piece carries the rest of the scene.
 // =====================================================================================================================
 {
  const tx=8.9,tz=47.05,ty=FY+.72
  put('box',tx,ty-.03,tz,1.7,.07,.7,STONE[2]);put('box',tx,ty+.01,tz,1.74,.03,.74,BRASS)
  for(const [sx,sz] of [[-.75,-.28],[.75,-.28],[-.75,.28],[.75,.28]])put('box',tx+sx,FY+.34,tz+sz,.1,.68,.1,'#6a4a2a')
  put('box',tx,FY+.16,tz,1.5,.05,.6,'#6a4a2a')
  // tray of clay pots with seedlings
  put('box',tx+.15,ty+.05,tz,1.1,.08,.5,'#5d4129')
  for(let i=0;i<5;i++){
   const x=tx-.25+i*.22,z=tz+(i%2?.1:-.1)
   put('flute',x,ty+.18,z,.075,.15,.075,CLAY);put('round',x,ty+.28,z,.05,.03,.05,'#4a3320')
   put('spire',x,ty+.35,z,.025,.17,.025,LEAFG[i%4],0,0,.0);put('round',x-.04,ty+.43,z,.05,.015,.035,LEAFG[(i+1)%4],0,0,.5);put('round',x+.04,ty+.43,z,.05,.015,.035,LEAFG[(i+2)%4],0,0,-.5)
  }
  // shield sign on two posts: dark green shield with brass rim, the sprout roundel and the red ribbon
  for(const dx of [-.68,.68])beam([tx+dx,FY+.7,tz+.3],[tx+dx,FY+2.3,tz+.3],.03,'#4a3a22')
  put('box',tx,FY+1.9,tz+.28,1.5,.62,.06,'#1f5a3b');put('box',tx,FY+1.9,tz+.25,1.58,.7,.05,BRASS)
  put('tri',tx,FY+1.43,tz+.28,1.2,.5,.06,'#1f5a3b',0,0,PI);put('tri',tx,FY+1.41,tz+.25,1.3,.56,.05,BRASS,0,0,PI)
  put('post',tx,FY+1.66,tz+.2,.2,.03,.2,BRASS,PI/2);put('post',tx,FY+1.66,tz+.18,.16,.03,.16,'#1f5a3b',PI/2)
  put('seed',tx,FY+1.62,tz+.16,.012,.05,.012,'#6aa84a');put('round',tx-.045,FY+1.72,tz+.16,.05,.012,.03,'#8fc04b',0,0,.5);put('round',tx+.045,FY+1.72,tz+.16,.05,.012,.03,'#8fc04b',0,0,-.5)
  sign('Seed duty',tx,FY+1.95,tz+.2,1.2,.28,'#b3232f',0,'#f6e7c8')
  sign('Pod guard',tx,FY+2.2,tz+.2,.9,.2,'#1f5a3b',0,'#e8c25a')
  // the seed sprite: a bean body, two leaf tops, wide eyes, arms thrown up, root legs mid-stride, on the table's east end
  const sx=tx+.62,sy=ty+.2
  put('seed',sx,sy+.17,tz,.14,.2,.12,'#c79255');put('round',sx-.05,sy+.43,tz,.07,.02,.045,'#6aa84a',0,0,.6);put('round',sx+.05,sy+.43,tz,.07,.02,.045,'#8fc04b',0,0,-.6)
  for(const e of [-1,1]){put('seed',sx+e*.05,sy+.2,tz-.1,.04,.045,.02,'#fff1c4');put('seed',sx+e*.05,sy+.2,tz-.115,.018,.02,.01,'#241a1a')}
  put('seed',sx,sy+.1,tz-.11,.03,.02,.01,'#241a1a')
  tube([[sx-.13,sy+.2,tz],[sx-.22,sy+.3,tz],[sx-.25,sy+.4,tz]],.012,'#a67840',false,true);tube([[sx+.13,sy+.2,tz],[sx+.22,sy+.28,tz],[sx+.26,sy+.38,tz]],.012,'#a67840',false,true)
  tube([[sx-.05,sy+.02,tz],[sx-.12,sy-.05,tz],[sx-.2,sy-.04,tz]],.012,'#a67840',false,true);tube([[sx+.05,sy+.02,tz],[sx+.04,sy-.07,tz],[sx+.1,sy-.09,tz]],.012,'#a67840',false,true)
  glow(tx,FY+.05,tz,1.2)
 }

 // =====================================================================================================================
 // 5. HELD #141 "Root to canopy": one placeholder sapling at the top bed's east end. An orange spherical mouth (a round pod with
 //    a dark open mouth ringed by petals) with a small lantern hanging inside. Marked HELD on a stake; not a decision.
 // =====================================================================================================================
 {
  const hx=13.0,hz=51.05,y0=FY+1.5
  tube([[hx,y0,hz],[hx-.1,y0+.5,hz],[hx+.08,y0+1.0,hz],[hx,y0+1.5,hz-.05]],.07,BARK,false,true)
  const py=y0+1.75
  put('seed',hx,py,hz-.05,.38,.38,.38,'#ff7a1a')
  put('post',hx,py-.02,hz-.4,.2,.1,.2,'#2a130a',PI/2)                       // the open mouth, facing the plaza
  for(let i=0;i<6;i++){const t=i/6*tau;put('tri',hx+cos(t)*.22,py-.02+sin(t)*.22,hz-.4,.17,.17,.05,'#e85d0c',0,0,t-PI/2)}
  beam([hx,py+.1,hz-.3],[hx,py-.12,hz-.32],.006,'#5a4a2a');put('seed',hx,py-.18,hz-.33,.05,.06,.05,AMBER,0,0,0,true)
  put('seed',hx-.4,py+.35,hz,.09,.09,.09,'#6aa84a');put('round',hx+.4,py+.3,hz,.18,.07,.12,LEAFG[2],0,0,.4)
  beam([hx+.5,FY+1.5,hz-.4],[hx+.5,FY+2.15,hz-.4],.02,'#6a4a2a')
  sign('Held . Root to canopy',hx+.5,FY+2.22,hz-.43,.8,.18,'#33503a',0,'#ffd9a0')
 }

 // =====================================================================================================================
 // 6. YARD SOLUTIONS tree silhouette (#152): a tall slender tree as the focal point of a small seating ring at the west end of the nook,
 //    x 4.3-7.4. Buttressed root flare, a long clean trunk, one broad flat canopy. Branding, chainsaw, cut log and lettering are left out.
 // =====================================================================================================================
 {
  const cx=5.85,cz=49.25
  // planter ring of stone blocks with moss, then the flared roots
  for(let i=0;i<14;i++){const t=i/14*tau;put('box',cx+cos(t)*.95,FY+.19,cz+sin(t)*.95,.46,.38,.34,STONE[i%5],0,t+PI/2,0)}
  put('post',cx,FY+.3,cz,.9,.04,.9,'#5d4129');put('round',cx,FY+.36,cz,.78,.05,.78,MOSS[0])
  for(let i=0;i<5;i++){const t=i*tau/5+.3;tube([[cx+cos(t)*.62,FY+.34,cz+sin(t)*.62],[cx+cos(t)*.32,FY+.45,cz+sin(t)*.32],[cx+cos(t)*.16,FY+1.0,cz+sin(t)*.16]],.07,BARK,false,true)}
  tube([[cx,FY+.4,cz],[cx+.05,FY+1.6,cz-.03],[cx-.06,FY+2.8,cz+.04],[cx,FY+3.9,cz]],.15,BARK,false,true)
  tube([[cx,FY+3.2,cz],[cx-.7,FY+3.7,cz+.3],[cx-1.2,FY+4.0,cz+.5]],.06,BARKD,false,true);tube([[cx,FY+3.4,cz],[cx+.7,FY+3.9,cz-.3],[cx+1.2,FY+4.15,cz-.5]],.06,BARKD,false,true)
  const lay=[[0,4.3,0,1.45,.42],[-.6,4.15,.35,1.0,.36],[.65,4.2,-.35,1.05,.36],[0,4.65,0,.9,.3],[-1.0,4.05,-.1,.6,.28],[1.0,4.1,.1,.6,.28]]
  lay.forEach(([dx,dy,dz,r,h],i)=>put('round',cx+dx,FY+dy,cz+dz,r,h,r*.95,LEAFG[(i+1)%4]))
  // two curved stone benches with timber seats facing the tree; the east and south sides stay open
  for(const [a0,a1] of [[135,238],[28,108]]){
   const n=Math.round((a1-a0)/17)
   for(let i=0;i<=n;i++){
    const t=(a0+(a1-a0)*i/n)*PI/180,r=1.65,x=cx+cos(t)*r,z=cz+sin(t)*r,ry=t+PI/2
    put('box',x,FY+.22,z,.42,.44,.5,STONE[(i+1)%5],0,ry,0)
    put('box',x,FY+.47,z,.5,.06,.58,C.wood,0,ry,0)
    put('box',x+cos(t)*.26,FY+.78,z+sin(t)*.26,.46,.5,.06,C.wood,0,ry,0)
   }
  }
  // a small amber lantern on a post between the benches (lit)
  beam([cx+cos(PI*.4)*1.7,FY,cz+sin(PI*.4)*1.7+.5],[cx+cos(PI*.4)*1.7,FY+1.1,cz+sin(PI*.4)*1.7+.5],.03,BRASS)
  put('seed',cx+cos(PI*.4)*1.7,FY+1.2,cz+sin(PI*.4)*1.7+.5,.09,.11,.09,'#ffd56a',0,0,0,true)
  glow(cx,FY+.04,cz,2.2)
 }
}
