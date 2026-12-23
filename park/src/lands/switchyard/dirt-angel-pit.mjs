// The pit around the Dirt Angel bike in Cycles: plinth, logo backdrop, tiled floor and pit gear. Also where the bike stands.
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import * as T from 'three'
import {PI,matTex,STEEL,rig,GUN} from './toy-display-kit.mjs'
import m06CeramicModUrl from '../../../assets/materials/dirt-angel-pit/m06-pit-ceramic-mod-512.webp?inline'
import m06CeramicRoughUrl from '../../../assets/materials/dirt-angel-pit/m06-pit-ceramic-roughness-256.webp?inline'
import m06CeramicNormUrl from '../../../assets/materials/dirt-angel-pit/m06-pit-ceramic-normal-gl-256.png?inline'
import m06ScuffDecalUrl from '../../../assets/materials/dirt-angel-pit/m06-pit-scuff-decal-256.webp?inline'

// ===== R1 · Dirt Angel (Studio #133 rework, Vehicles #13-15) ======================================================================
// Rework: alien girl rider on a hover dirt bike, VEYR-style pads in place of the Earth wheels and skis, the original logo (#15)
// on a backdrop and on the plinth. The silhouette cues of #13 stay: long low seat, pink fender, number plate 14, checker band,
// pink and chrome, a clear canopy.
// Near side-on hero (nose to screen left, a little toward the guest) so the motorcycle profile reads.
export const DIRT_A=-.66, DIRT_S=1.46, DIRT_PR=1.25, DIRT_X=17.45, DIRT_H=.08
// All lacquer, chrome, painted light and miniature racing scenery share a single vertex colour draw,
// plus two lightweight translucent overlays (+2 draws: additive overhead garage light beams & clear cubby glass).
export function angelPit(g){
 const {box,put}=ctx,points=[],colors=[],indices=[],palette=new Map()
 const S=DIRT_S, dc=cos(DIRT_A), dn=sin(DIRT_A)
 const wPts=[],wCols=[],wIdx=[]                                 // warm additive light: backdrop halo, floor pool, overhead shafts
 const gPts=[],gCols=[],gIdx=[],lPts=[],lCols=[],lIdx=[]
 function ink(c){
  if(c.isColor)return c
  if(!palette.has(c))palette.set(c,new T.Color(c))
  return palette.get(c)
 }
 function pushFace(P,C,I,pts,...shades){
  const base=P.length/3
  pts.forEach(([x,y,z],i)=>{
   const c=ink(shades[i]??shades[0])
   P.push(x,y,-z);C.push(c.r,c.g,c.b)
   if(i>1)I.push(base,base+i-1,base+i)
  })
 }
 const face=(pts,...shades)=>pushFace(points,colors,indices,pts,...shades)
 const glass=(pts,...shades)=>pushFace(gPts,gCols,gIdx,pts,...shades)
 const beamLit=(pts,...shades)=>pushFace(lPts,lCols,lIdx,pts,...shades)
 const warm=(pts,...shades)=>pushFace(wPts,wCols,wIdx,pts,...shades)
 const quad=(a,b,c,d,...cols)=>face([a,b,c,d],...cols)
 const strip=(a,b,...cols)=>{for(let i=1;i<a.length;i++)quad(a[i-1],a[i],b[i],b[i-1],...cols)}
 // Most small rods terminate inside another piece. Five painted sides replace
 // the kit's capped twelve-sided cylinders on these braces and visor hinges.
 function beam(a,b,r,c,lit=false,n=5){
  const axis=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
  const u=new T.Vector3(0,1,0)
  if(Math.abs(axis.y)>.9)u.set(1,0,0)
  u.cross(axis).normalize()
  const v=axis.clone().cross(u)
  function sample(p,i){
   const t=i*2*PI/n
   return new T.Vector3(...p).addScaledVector(u,r*cos(t)).addScaledVector(v,r*sin(t)).toArray()
  }
  for(let i=0;i<n;i++)quad(sample(a,i),sample(a,i+1),sample(b,i+1),sample(b,i),
   lit?c:ink(c).clone().multiplyScalar(.68+.38*sin((i+.5)*2*PI/n)))
 }
 const rose='#ff398a',blush='#ffa3bd',plum='#281634',frost='#fff3e3',gold='#ffaf45',lit='#fff6ad',teal='#21677b',aqua='#64ffe2',dark='#1d1c24'
 const xy=(x,y,z,w,h,b,t=b)=>quad([x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],b,b,t,t)
 const yz=(x,y,z,w,h,b,t=b)=>quad([x,y,z],[x,y,z+w],[x,y+h,z+w],[x,y+h,z],b,b,t,t)
 const floor=(x,y,z,w,d,b,t=b)=>quad([x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d],b,b,t,t)
 // Inlaid five-point badge; local U follows the fascia and D is relief above it.
 const crest=(p,r,wings=false,tone=rose)=>{
  const v=(u,h,d=0)=>p(u*r,h*r,d*r)
  for(let i=0;i<10;i++){
   const tip=j=>v(sin(j*PI/5)*(j%2?.48:1),cos(j*PI/5)*(j%2?.48:1),.1)
   face([v(0,0,.48),tip(i),tip(i+1)],i%2?tone:frost,tone,tone)
  }
  if(wings)for(const s of [-1,1])for(let i=0;i<3;i++){
   const u=s*(3.3-.44*i),h=.34-i*.37
   face([v(s*.62,h),v(u,h+.59),v(u*.88,h+.15),v(u*.72,h-.03),v(s*.49,h-.24)],'#835276',frost,'#e4e2ff','#ca9eae','#fff2dc')
  }
 }
 // Pearl-chrome rims & glowing turquoise/pink emitters on the two VEYR field generators.
 const ring=(x,y,z,r,n=16)=>Array.from({length:n+1},(_,i)=>[x+r*cos(i*2*PI/n),y,z+r*sin(i*2*PI/n)])
 const chrome=['#82748e','#d298b0','#a998bc','#f6ebff','#ffeedc','#887086','#958499','#eabdcf']
 for(const lx of [.80,-.80]){
  const x=DIRT_X+S*lx*dc, z=74+S*lx*dn
  const sh=ring(x,.361,z,.66),q=ring(x,.364,z,.52),m=ring(x,.367,z,.40),k=ring(x,.370,z,.27)
  strip(sh,q,'#5c1244','#5c1244','#c4307c','#c4307c')
  strip(q,m,'#ff74b6','#ff74b6','#ffd6ec','#ffd6ec')
  strip(m,k,'#ff58a8','#ff58a8','#c02470','#c02470')
  for(let i=0;i<16;i++){
   face([[x,.373,z],k[i],k[i+1]],'#d8387f','#b82068','#b82068')
   const p=(j,h,r)=>[x+r*cos(j*PI/8),h,z+r*sin(j*PI/8)]
   warm([p(i,.66,.5),p(i+1,.66,.5),p(i+1,.375,.72),p(i,.375,.72)],'#c01c6c','#c01c6c','#200010','#200010')
  }
 }
 // Stepped canyon-berm display plinth: keeps the original south-facing Dirt Angel sign completely clear.
 const radial=(a,r,h)=>[17.3+r*DIRT_PR*cos(a),h,74+r*DIRT_PR*sin(a)]
 for(let i=0;i<16;i++){
  const a=i*PI/8,b=a+PI/8,t=a+PI/16
  const isSouth=sin(t)<-.72
  // Grounded contact shadow halo on the satin floor outside the stepped canyon-berm curb
  quad(radial(a,1.39,.088),radial(b,1.39,.088),radial(b,1.68,.088),radial(a,1.68,.088),'#121629','#121629','#2a475c','#2a475c')
  // Stepped canyon-berm lower flange (tapers flush beneath the south sign so lettering stays 100% readable)
  const bermH=isSouth?.096:.146, bermR=isSouth?1.30:1.415
  quad(radial(a,bermR,.089),radial(b,bermR,.089),radial(b,bermR-.05,bermH),radial(a,bermR-.05,bermH),'#3a1d38','#482341','#a84a52','#c76459')
  quad(radial(a,bermR-.05,bermH),radial(b,bermR-.05,bermH),radial(b,1.262,bermH-.004),radial(a,1.262,bermH-.004),'#d97a63','#b55558','#4a1e3e','#381733')
  // Main plum fascia drum & glossy beveled hot-pink stage lip
  quad(radial(a,1.261,.098),radial(b,1.261,.098),radial(b,1.261,.278),radial(a,1.261,.278),'#21112a','#241934','#6e2853','#622245')
  quad(radial(a,1.308,.292),radial(b,1.308,.292),radial(b,1.248,.349),radial(a,1.248,.349),rose,'#cb2366',i%2?blush:'#ff6cb4',rose)
  // Top pink glossy deck rim ring
  quad(radial(a,1.248,.349),radial(b,1.248,.349),radial(b,1.08,.350),radial(a,1.08,.350),'#ff78bc','#ff4e9c','#5c1244','#6a154c')
  if(i!==1&&i!==2&&!isSouth){
   const p=(u,h,r=1.278)=>radial(t+u,r,h)
   quad(p(-.108,.142,1.274),p(.108,.142,1.274),p(.108,.216,1.274),p(-.108,.216,1.274),'#1c1026')
   quad(p(-.095,.152,1.280),p(.095,.152,1.280),p(.095,.206,1.280),p(-.095,.206,1.280),gold,gold,lit,lit)
  }
 }
 // Recessed dark backing shield, brass corner rivets & prominent chrome-winged star emblem facing the camera
 const badge=(u,h,d)=>[17.3+(1.268*DIRT_PR+d)*.831-u*.556,.208+h,74+(1.268*DIRT_PR+d)*.556+u*.831]
 quad(badge(-.46,-.095,.006),badge(.46,-.095,.006),badge(.44,.095,.006),badge(-.44,.095,.006),'#1b0e24','#241330','#351942','#281436')
 for(const s of [-1,1])put('round',...badge(s*.52,-.01,.025),.032,.032,.024,'#e89c4c')
 crest(badge,.146,true)
 // Two-tone satin tiles. Rings of reflected pink fall off into a cool shadow beneath the drum.
 const tile=(x,z)=>{
  const r=Math.hypot(x-17.3,z-74),d=Math.max(0,Math.min(1,(r-1.2)*1.4))
  const c=ink('#203046').clone().lerp(ink('#5c91a2'),d*(.73+.2*cos(x*1.65+z)))
  const streak=Math.max(0,sin(5*x+1.85*z))**4
  c.lerp(ink('#f69f73'),streak*.31*d)
  c.lerp(ink('#ff4492'),.42*Math.exp(-(((r-1.5)*3)**2)))
  return c
 }
 floor(15.2,.082,70.2,7.6,11.6,'#25304c')
 // M06 Dirt Angel Pit Floor: isolate 10x14 satin tile top quads into a dedicated UV-equipped PBR mesh,
 // keeping dark subfloor joints, contact shadows, checker arc, and pink hover vertex tints intact.
 {
  const tPts=[],tCols=[],tUvs=[],tIdx=[]
  for(let i=0;i<10;i++)for(let j=0;j<14;j++){
   const x=15.2+i*.76,z=70.2+j*11.6/14,w=.752,d=11.6/14-.008
   const q=[[x,.085,z],[x+w,.085,z],[x+w,.085,z+d],[x,.085,z+d]]
   const uv=[[0,0],[1,0],[1,1],[0,1]],base=tPts.length/3
   q.forEach(([px,py,pz],k)=>{
    const c=tile(px,pz)
    tPts.push(px,py,-pz);tCols.push(c.r,c.g,c.b);tUvs.push(uv[k][0],uv[k][1])
   })
   tIdx.push(base,base+1,base+2,base,base+2,base+3)
  }
  const tGeo=new T.BufferGeometry()
  tGeo.setAttribute('position',new T.Float32BufferAttribute(tPts,3))
  tGeo.setAttribute('color',new T.Float32BufferAttribute(tCols,3))
  tGeo.setAttribute('uv',new T.Float32BufferAttribute(tUvs,2))
  tGeo.setIndex(tIdx)
  tGeo.computeVertexNormals()
  const tMat=new T.MeshStandardMaterial({
   color:'#d4d4d4',
   map:matTex(m06CeramicModUrl,{srgb:true}),
   roughnessMap:matTex(m06CeramicRoughUrl,{srgb:false}),
   roughness:1.0,
   normalMap:matTex(m06CeramicNormUrl,{srgb:false}),
   normalScale:new T.Vector2(.5,.5),
   emissive:'#ffffff',emissiveIntensity:.54,
   metalness:.05,
   vertexColors:true
  })
  tMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
  tMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
  const tMesh=new T.Mesh(tGeo,tMat)
  tMesh.name='R1 · Dirt Angel pit ceramic tiles'
  g.add(tMesh)
  // Batched flush hairline scuff decal quads (+1 draw call) along the open pit cart path.
  const sPts=[],sUvs=[],sIdx=[]
  for(const [cx,cz,sz,ang] of [[20.10,74.85,.92,.28],[20.45,73.15,.85,-.42],[19.45,72.10,.80,.64],[17.35,76.85,.88,-.18]]){
   const ux=cos(ang)*sz*.5,uz=sin(ang)*sz*.5,vx=-uz,vz=ux,base=sPts.length/3
   for(const [px,pz,u,v] of [[cx-ux-vx,cz-uz-vz,0,0],[cx+ux-vx,cz+uz-vz,1,0],[cx+ux+vx,cz+uz+vz,1,1],[cx-ux+vx,cz-uz+vz,0,1]]){
    sPts.push(px,.0865,-pz);sUvs.push(u,v)
   }
   sIdx.push(base,base+1,base+2,base,base+2,base+3)
  }
  const sGeo=new T.BufferGeometry()
  sGeo.setAttribute('position',new T.Float32BufferAttribute(sPts,3))
  sGeo.setAttribute('uv',new T.Float32BufferAttribute(sUvs,2))
  sGeo.setIndex(sIdx)
  sGeo.computeVertexNormals()
  const sMesh=new T.Mesh(sGeo,new T.MeshStandardMaterial({
   map:matTex(m06ScuffDecalUrl,{srgb:true,wrapS:T.ClampToEdgeWrapping,wrapT:T.ClampToEdgeWrapping}),
   roughness:.58,
   metalness:0,
   transparent:true,
   opacity:.75,
   depthWrite:false,
   polygonOffset:true,
   polygonOffsetFactor:-1,
   polygonOffsetUnits:-1
  }))
  sMesh.name='R1 · Dirt Angel pit scuff decals'
  g.add(sMesh)
 }
 // Sweeping checkered racing arc on the floor
 for(let i=0;i<48;i++){
  const p=(j,r)=>radial((j-18)*PI/32,r,.092)
  if(i<18)for(let k=0;k<2;k++)quad(p(i,1.78+.15*k),p(i+1,1.78+.15*k),p(i+1,1.93+.15*k),p(i,1.93+.15*k),(i+k)%2?'#f4d2c4':'#202136')
  else if(i<36||i%4<2)quad(p(i,1.81),p(i+1,1.81),p(i+1,1.917),p(i,1.917),'#edc3b6','#fdd8c7','#c59a9f','#bd91a3')
 }
 // Painted floor contact shadows anchoring the left racks, pit-tech station, backdrop & foreground right bench
 const contactShadow=(x,z,w,d,edge='#2b4c5e',core='#101828')=>{
  floor(x,0.089,z,w,d,core,edge)
  floor(x+.08,.090,z+.06,Math.max(.05,w-.16),Math.max(.05,d-.12),core)
 }
 contactShadow(16.72,70.30,4.54,.92,'#2d4c5e','#111829')       // left helmet/hover-pad rack base
 contactShadow(17.50,70.95,1.25,.56,'#2d4c5e','#111728')       // pit technician stool & station
 contactShadow(15.44,71.96,.52,4.12,'#283c50','#121222')       // Dirt Angel backdrop base
 contactShadow(18.45,76.62,1.08,2.14,'#2d4c5e','#121828')      // foreground right bench (R1/I)
 // Fairing plates, cheek shrouds, vents, chrome wings & leg armour follow the rider rig.
 const B=(x,y,z)=>[DIRT_X+S*(x*dc-z*dn),.34+S*(DIRT_H+y),74+S*(x*dn+z*dc)]
 // A solid faceted body: extruded side profiles with a bevelled cheek, shaded by facing (painted light).
 const body=(pts,w,top,mid,low,bev=.07)=>{
  const n=pts.length, cx=pts.reduce((a,p)=>a+p[0]/n,0), cy=pts.reduce((a,p)=>a+p[1]/n,0)
  const ys=pts.map(p=>p[1]), lo=Math.min(...ys), hi=Math.max(...ys)
  const tone=h=>ink(low).clone().lerp(ink(mid),Math.min(1,(h-lo)/(hi-lo)*1.8))
  const inset=([x,h])=>{const d=Math.hypot(x-cx,h-cy)||1,k=Math.max(0,1-bev/d);return [cx+(x-cx)*k,cy+(h-cy)*k]}
  for(let i=0;i<n;i++){
   const a=pts[i],b=pts[(i+1)%n]
   let nx=b[1]-a[1],ny=a[0]-b[0];const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l
   if(nx*((a[0]+b[0])/2-cx)+ny*((a[1]+b[1])/2-cy)<0){nx=-nx;ny=-ny}
   const c=ny>.45?ink(top):ny<-.45?ink(low):ink(mid).clone().multiplyScalar(nx>0?1.08:.82)
   quad(B(...a,-w+bev),B(...b,-w+bev),B(...b,w-bev),B(...a,w-bev),c,c,c,c)
   for(const s of [-1,1]){
    const p=inset(a),q=inset(b),e=ny>.2?ink(top):tone((a[1]+b[1])/2)
    quad(B(...a,s*(w-bev)),B(...b,s*(w-bev)),B(...q,s*w),B(...p,s*w),e,e,tone(q[1]),tone(p[1]))
    face([B(cx,cy,s*w),B(...p,s*w),B(...q,s*w)],tone(cy),tone(p[1]),tone(q[1]))
   }
  }
 }
 const hot=['#ff86c2','#d81b72','#7c0c46'], silver=['#ffffff','#c4bdd8','#726b8c']
 body([[.44,.62],[.34,.24],[-.22,.18],[-.40,.36],[-.34,.60],[.06,.70]],.14,'#8b849e','#4b455c','#211d2b',.04)        // engine
 body([[.46,.72],[.46,.60],[.10,.47],[-.30,.52],[-.34,.68],[-.10,.74],[.28,.70]],.165,...silver,.04)                 // silver frame
 body([[.42,.80],[.36,.90],[.20,.97],[.03,.98],[-.09,.91],[-.16,.79],[-.02,.68],[.30,.66]],.19,...hot,.07)           // humped tank
 body([[.34,.91],[.20,.99],[.03,1.00],[-.06,.93],[.12,.915]],.155,...silver,.035)                                    // tank cap
 body([[1.08,.76],[.90,.91],[.56,.99],[.36,.84],[.44,.68],[.66,.60],[.96,.64]],.175,...hot,.06)                        // low faceted nose fairing
 body([[-.08,.88],[-.20,.82],[-.42,.80],[-.60,.87],[-.76,.95],[-.72,.83],[-.46,.70],[-.12,.72]],.165,'#4a4358','#19151f','#0b0910',.035)   // dipped saddle
 body([[-.12,.73],[-.46,.71],[-.70,.86],[-1.02,1.04],[-.94,.86],[-.68,.65],[-.38,.55],[-.14,.60]],.18,...hot,.055)    // upswept tail
 body([[-.64,.85],[-.78,.97],[-1.02,1.045],[-.88,.93]],.182,...silver,.02)
 face([B(-1.025,1.04,-.09),B(-1.025,1.04,.09),B(-.95,.90,.09),B(-.95,.90,-.09)],'#ff2d40')
 for(const s of [-1,1]){
  const flat=(pts,z,...c)=>face(pts.map(([x,h])=>B(x,h,s*z)),...c)
  const line=(pts,z,r,c)=>{for(let i=1;i<pts.length;i++)beam(B(...pts[i-1],s*z),B(...pts[i],s*z),r*S,c,true)}
  // checker band along the tail flank
  for(let i=0;i<6;i++)for(let j=0;j<2;j++){
   const u=-.18-i*.075,h=i<3?.605+i*.004:.617+(i-3)*.062, v=i<2?.605+(i+1)*.004:.617+(i-2)*.062, k=j*.05
   flat([[u,h+k],[u-.075,v+k],[u-.075,v+k+.05],[u,h+k+.05]],.186,(i+j)%2?'#fff0f8':'#1a1220')
  }
  line([[1.05,.765],[.89,.892],[.56,.968]],.122,.016,'#ffffff')
  line([[.95,.65],[.66,.615],[.45,.69]],.122,.012,'#ffffff')
  line([[-.72,.855],[-.46,.715],[-.13,.74]],.174,.012,'#ffffff')
  // faceting on the fairing: a chrome cheek blade, dark intake slashes and a shadow gap before the tank
  flat([[1.04,.765],[.80,.80],[.50,.77],[.46,.71],[.70,.72]],.178,'#ffffff','#d9d3ea','#a79fc2','#a79fc2','#e9e5f4')
  for(const u of [0,.09])flat([[.74-u,.70],[.70-u,.70],[.63-u,.625],[.67-u,.622]],.178,'#220d22')
  line([[.43,.90],[.37,.82],[.43,.69]],.194,.014,'#2a0c22')
  // opaque violet windscreen with a bright lip, and the round gauge behind it
  flat([[.83,.93],[.60,1.15],[.36,1.19],[.31,1.03],[.52,.96]],.10,'#6a2bb0','#c99bff','#e9d2ff','#8a48d0','#6a2bb0')
  line([[.83,.93],[.60,1.15],[.36,1.19],[.31,1.03]],.102,.014,'#f3e6ff')
  const dial=(r,z,c)=>flat(Array.from({length:14},(_,i)=>[.335+r*cos(i*PI/7),.955+r*sin(i*PI/7)]),z,c)
  dial(.074,.196,'#ffcf52');dial(.055,.199,'#22142c')
  line([[.335,.955],[.365,.99]],.205,.008,'#ff4d6a')
  // engine fins and the crankcase line
  for(let i=0;i<5;i++)line([[.06,.27+i*.062],[.25,.275+i*.062]],.155,.011,'#e8e4f2')
  // layered chrome angel wing under the tail
  for(let i=0;i<4;i++){
   const h=.80-.065*i,t=-1.14+.07*i,z=.21+.008*i
   flat([[-.56,h],[-.82,h+.025],[t,h+.085],[t+.07,h+.01],[-.82,h-.045],[-.58,h-.05]],z,'#b88ab4',frost,'#fff6ea','#d9c2dc',frost,'#c9a8cc')
  }
  // headlamp: a small faceted lamp let into the front corner of the fairing
  if(s>0){
   const a=.95, L=(u,h,d)=>B(.95+d*cos(a)-u*sin(a), .775+h, .125+d*sin(a)+u*cos(a)), N=8
   const at=(r,d,j)=>L(r*cos(j*2*PI/N),r*sin(j*2*PI/N)*.9,d)
   for(let j=0;j<N;j++){
    quad(at(.12,.04,j),at(.12,.04,j+1),at(.09,.09,j+1),at(.09,.09,j),'#fdfaff','#d7cfe8','#9c93b4','#b9b0cf')
    quad(at(.12,.04,j),at(.12,.04,j+1),at(.12,-.06,j+1),at(.12,-.06,j),'#d81b72','#d81b72','#7c0c46','#7c0c46')
    face([L(0,0,.10),at(.09,.09,j),at(.09,.09,j+1)],'#4a1c44','#23102a','#23102a')
   }
   crest((u,h,d)=>L(u,h,.108+d*.25),.092,false,'#ffc52e')
  }
 }
 // Open helmet and tapered portrait share a tilted local frame facing the aisle.
 const head=(x,y,z)=>{
  const u=z*.987-y*.16
  return B(.07+.82*x-.572*u,1.44+.987*y+.16*z,.572*x+.82*u)
 }
 function shell(rows){
  let prev
  for(const [y,x,r,w,c] of rows){
   const row=Array.from({length:21},(_,i)=>head(x+r*cos(i*PI/10),y,w*sin(i*PI/10)))
   if(prev)strip(prev.row,row,prev.c,prev.c,c,c)
   prev={row,c}
  }
 }
 shell([[-.238,.111,0,0,'#298279'],[-.21,.093,.086,.093,'#57bfa9'],[-.143,.056,.154,.17,'#8de7c7'],[-.075,.03,.203,.212,'#7de0c0'],[.069,.012,.215,.224,'#48aa99'],[.13,0,.14,.14,'#267074']])
 shell([[.014,-.015,.271,.256,plum],[.042,-.015,.277,.263,'#522039'],[.052,-.015,.28,.266,'#bf165f'],[.147,-.015,.251,.235,rose],[.224,-.015,.19,.181,'#ff73ac'],[.276,-.015,.104,.1,blush],[.296,-.015,0,0,'#ffd4e1']])
 for(let i=0;i<16;i++)for(const s of [-1,1]){
  const q=(j,k)=>head(-.015+.284*cos(.19*j)*(k?.976:1),.045+.255*sin(.19*j)*(k?.976:1),s*.063*k)
  quad(q(i,0),q(i+1,0),q(i+1,1),q(i,1),(i+(s>0?1:0))%2?plum:rose)
 }
 for(const s of [-1,1]){
  const p=(x,y,z)=>head(x,y,z*s)
  const gem=(a,r,c)=>put('round',...a,r*S,r*S,r*S,c,0,0,0,true)
  // Swept black lashes and purple irises over the mint cheek.
  const eye=(u,v,d=0)=>p(.215-.055*u+.027*v+d,-.086+.032*u+.056*v,.103+.069*u)
  const shape=[[-1,-.31],[-.61,.57],[.18,.96],[.96,.78],[.85,-.28],[.37,-.91],[-.38,-.9]]
  for(let i=0;i<shape.length;i++)face([eye(0,0,.024),eye(...shape[i]),eye(...shape[(i+1)%7])],plum,'#160d24','#110918')
  for(let j=0;j<12;j++){
   const rim=i=>eye(.57*cos(i*PI/6),.84*sin(i*PI/6),.026)
   face([eye(0,0,.032),rim(j),rim(j+1)],'#0f0819',j<6?'#230d31':'#b850d7','#50207c')
  }
  gem(eye(-.18,.38,.04),.013,frost)
  gem(eye(.28,-.39,.036),.006,'#ffcff9')
  face([eye(.54,.79),eye(1.26,1.03),eye(.76,.18)],plum)
  beam(p(.248,-.014,.046),p(.201,.014,.14),.009*S,plum)
  for(let j=0;j<3;j++)gem(p(.174-.009*j,-.153+.009*j,.118+.012*j),.007,'#ffce82')
  beam(p(-.115,.084,.178),p(.01,-.132,.181),.095*S,rose,false,10)
  gem(p(.067,-.102,.256),.018,frost)
  for(let j=0;j<3;j++){
   const a=p(.026,-.064+.028*j,.246),b=p(-.16,.001+.065*j,.35),c=p(-.102,-.072+.043*j,.314)
   face([a,b,c],'#289c92','#b9ffe4','#4ac2a6')
   beam(a,b,.009*S,'#9affdf')
  }
  const feeler=[[.149,.202,.105],[.17,.288,.126],[.16,.375,.149],[.126,.469,.179]]
  for(let i=1;i<4;i++)beam(p(...feeler[i-1]),p(...feeler[i]),(.021-.003*i)*S,'#70efd7')
  crest((u,h,d)=>head(.126+d,.469+h,s*.179+u),.065,false,'#ffd342')
 }
 const lip=(z,h)=>head(.207-.26*Math.abs(z),h,z)
 for(const s of [-1,1]){
  face([lip(0,-.2),lip(s*.049,-.182),lip(s*.077,-.144),lip(0,-.169)],plum)
  face([lip(0,-.184),lip(s*.041,-.173),lip(s*.064,-.153),lip(0,-.166)],frost)
 }
 put('round',...head(.225,-.131,0),.022*S,.014*S,.018*S,'#53bea1')
 // Original enlarged #15 sits proud of the checker enamel.
 yz(15.669,.14,72.02,3.96,3.62,'#331b36','#160e1d')
 for(const [v,h] of [[.63,.236],[2.95,.18]]){
  const p=(i,k)=>[15.678,v+h*k+.17*sin(.42*i-1.2)+i*.015,72.046+.195*i]
  for(let i=0;i<20;i++)for(let k=0;k<2;k++)quad(p(i,k),p(i+1,k),p(i+1,k+1),p(i,k+1),(i+k)%2?'#481f3d':'#210f26')
 }
 // Armored top cornice beam & bottom plinth skirt along the Dirt Angel backdrop
 box(15.65,3.84,74.0,.24,.18,4.16,'#3a2742')
 yz(15.772,3.76,72.0,4.0,.06,'#6f4d78','#b9859e')
 yz(15.774,3.78,75.18,.78,.085,'#ff7c20',lit)                  // glowing top-right amber cornice accent light
 box(15.64,.18,74.0,.22,.16,4.12,'#261830')
 for(const s of [-1,1]){
  const z=74+1.949*s
  box(15.628,1.931,z,.16,3.7,.094,'#714459')
  for(const h of [.22,1.34,2.82,3.48]){
   put('post',15.736,h,z,.045,.05,.045,'#e99154',0,0,PI/2)
  }
  for(const h of [.49,2.44,3.04]){
   const bar=(w,x,c,t)=>quad([x,h,z-w],[x,h,z+w],[x,h+.45,z+w+s*.12],[x,h+.45,z-w+s*.12],c,c,t,t)
   bar(.124,15.731,plum,'#77454b');bar(.068,15.734,'#ff761d',gold);bar(.046,15.736,gold,lit)
  }
  for(let i=0;i<3;i++){
   const y=1.76+i*.245,r=.37+i*.11
   const q=(d,h,x=15.56)=>[x,y+h,z+s*d]
   const edge=[[0,0],[r*.76,.136],[r,.42],[0,.206]]
   const front=edge.map(([d,h])=>q(d,h,15.646)),back=edge.map(([d,h])=>q(d,h,15.47))
   face(front,'#935373','#dca68c',frost,'#fff8e5');face(back,'#aa7a86',frost,frost,'#d39d90')
   strip(front,back,'#6a3b58','#a56c60','#eaa880','#ffdb9e')
  }
 }
 // Mid-distance R1 west bay wall (strictly inside R1 x=15.08..15.42, z=76.08..80.4) & distant terracotta canyon rock arch
 yz(15.10,.10,76.08,4.35,4.15,'#261835','#4b274b')
 yz(15.14,1.34,76.08,4.35,.16,'#ff6e24',gold)                  // warm amber garage dado stripe
 yz(15.14,1.52,76.08,4.35,.07,rose,blush)                      // pink speed-line stripe
 for(let b=0;b<3;b++){
  const z0=76.35+b*1.28
  yz(15.13,1.72,z0,1.06,1.42,'#1b1228','#351d42')              // recessed illuminated bay shelf alcove
  for(let s=0;s<3;s++){
   const sy=1.84+s*.42
   yz(15.15,sy,z0+.06,.94,.055,teal,'#45b2c2')
   yz(15.15,sy+.06,z0+.10,.86,.035,gold,lit)
   box(15.22,sy+.14,z0+.36,.16,.12,.22,s%2?rose:aqua)          // distant boxed toy silhouettes on mid-distance shelves
   box(15.22,sy+.14,z0+.74,.16,.12,.22,s%2?gold:'#a85cf0')
  }
 }
 // Iconic circular sandstone canyon rock arch silhouette rising above the far-right wall
 for(let i=0;i<16;i++){
  const a1=i*PI/8,a2=(i+1)*PI/8,rIn=.68,rOut=1.08,cy=4.32,cz=77.8
  const p=(a,r,x)=>[x,cy+r*sin(a),cz+r*cos(a)]
  if(cy+rIn*sin((a1+a2)/2)>3.2){
   quad(p(a1,rIn,15.15),p(a2,rIn,15.15),p(a2,rOut,15.15),p(a1,rOut,15.15),'#c75038','#e66c45','#ff9d5c','#dc5d3c')
   quad(p(a1,rIn,15.15),p(a2,rIn,15.15),p(a2,rIn,15.32),p(a1,rIn,15.32),'#75283a','#91323d','#521d36','#682339')
  }
 }
 // Visors sit proud of a faceted shell. Each lid gets different brows, fins or spikes + grounded pedestal shadow.
 function helmet(x,y,z,i,r=1){
  const colors=['#fa622a','#ffe8d5','#7cdeba','#cb388f','#ff65a4','#f8ebe3']
  const lens=['#1e8dda','#71319d','#ffa126','#fa71be','#51f9c6','#50d2ff'][i],paint=colors[i]
  const p=(a,b,c)=>[x+a*r,y+b*r,z+c*r]
  const shape=(k,a,b,c,w,h,d,color,...rot)=>put(k,...p(a,b,c),r*w,r*h,r*d,color,...rot)
  // Painted circular contact shadow right beneath each brass helmet pedestal
  const sh=ring(x,y+.003,z,.21*r,10)
  for(let k=0;k<10;k++)face([[x,y+.004,z],sh[k],sh[k+1]],'#1c0e26','#4a1b3c','#4a1b3c')
  shape('post',0,.034,0,.160,.068,.160,'#e89549')
  shape('post',0,.072,0,.112,.024,.112,gold)
  shape('post',0,.123,0,.042,.136,.042,'#332449')
  shape('round',0,.319,0,.248,.233,.242,paint)
  shape('round',0,.275,.061,.252,.152,.227,plum)
  shape('box',0,.185,.205,.18,.048,.09,dark)                   // sculpted lower chin-guard bar
  shape('round',.075,.485,.135,.085,.03,.05,'#ffffff',0,0,-.5,true)   // gloss glint off the key lamp
  for(const s of [-1,1]){
   shape('post',s*.226,.28,.014,.062,.048,.062,STEEL,0,0,PI/2)
   shape('post',s*.252,.28,.014,.032,.012,.032,plum,0,0,PI/2)
  }
  const wrap=[[-.239,.09],[-.166,.247],[-.076,.29],[0,.297],[.076,.29],[.166,.247],[.239,.09]]
  const arch=(v)=>wrap.map(([a,c],j)=>p(a,.371+v*(j===3?.57:1)-a*a*.75,c))
  strip(arch(.015),arch(-.014),frost,frost,lens,lens)
  strip(arch(-.014),arch(-.11),lens,lens,'#231934','#322543')
  strip(arch(-.11),arch(-.128),lens,frost,lens,lens)
  if(i===0)for(let j=-1;j<=1;j++)shape('box',.087*j,.478,.139,.049,.028,.135,frost,.58)
  if(i===1||i===2)for(const j of i===1?[-1,1]:[-2,-1,0,1,2]){
   const a=j*.079
   shape('tri',a,.464-.018*j*j,-.011,.34,i===1?.207:.124,.038,i===1?'#fffbef':'#b3ffe3',0,PI/2,-.35)
  }
  if(i===3){
   for(let j=-2;j<=2;j++)shape('spire',.222*sin(j*.63),.314+.242*cos(j*.63),.008,.045,.2,.045,'#fba6ec',0,0,-j*.63)
   shape('box',0,.179,.227,.274,.077,.045,frost)
   for(let j=-2;j<=2;j++)shape('box',j*.052,.18,.252,.029,.033,.01,plum)
  }
  if(i===4)for(const s of [-1,1]){
   beam(p(s*.095,.489,.042),p(s*.152,.715,.038),r*.012,aqua)
   crest((a,h,d)=>p(s*.152+a,.715+h,.038+d),.062,false,gold)
  }
  if(i===5)shape('box',0,.49,.126,.075,.025,.18,rose,.6)
 }
 // Sharpened mini hover-bike: twin glowing VEYR pads (zero wheels!), chrome forks, bars, windscreen & wings.
 function racer(x,y,z,a,k,i,shadow=false){
  const f=rig(x,y,z,a,k,{pitch:i===3?.2:-.05}),{K,W}=f
  const collar=(u,y1,y2,r,c,cap=false)=>{
   const p=(j,y)=>W(u+r*cos(j*PI/4),y,r*sin(j*PI/4))
   for(let j=0;j<8;j++)quad(p(j,y1),p(j+1,y1),p(j+1,y2),p(j,y2),c,c,ink(c).clone().multiplyScalar(1.45),c)
   if(cap)face(Array.from({length:8},(_,j)=>p(j,y1)),c)
  }
  const paint=[rose,'#9253de',aqua,'#ffad34'][i%4]
  const glowCol=i%2===0?aqua:rose
  if(shadow){
   const sh=ring(x,y-.022,z,.32*k,10)
   for(let j=0;j<10;j++)face([[x,y-.021,z],sh[j],sh[j+1]],'#141526','#1c4654','#1c4654')
  }
  for(const s of [-1,1]){
   const r=s===1?.140:.158
   collar(s*.245,.025,.098,r,plum)
   collar(s*.245,0,.028,r*.98,glowCol,true)
   K('stone',s*.245,.100,0,r,.056,r,STEEL)
   beam(W(.27,.130,s*.055),W(.096,.268,s*.070),k*.022,STEEL)
   beam(W(.08,.26,s*.08),W(.06,.27,s*.16),k*.014,dark)          // mini handlebars
   K('tri',-.22,.210,s*.072,.218,i===2?.19:.124,.024,i%2?gold:frost,false,0,0,.68)
  }
  K('stone',-.059,.195,0,.285,.122,.158,paint)
  K('stone',.020,.272,0,.122,.096,.116,plum)
  K('box',.150,.228,0,.066,.046,.142,lit,true)
  K('box',-.24,.235,0,.04,.032,.09,rose,true)                  // tiny glowing tail light
  if(i===1||i===2)for(const s of [-1,1])K('stone',-.016,.195,s*.108,.225,.058,.056,i===2?'#1481a1':gold)
 }
 // Spare glowing VEYR hover-pad prop for illuminated display cases & foreground bench
 function sparePad(x,y,z,r,glow,tiltX=0){
  const f=rig(x,y,z,0,r,{roll:tiltX}),{K}=f
  K('post',0,0,0,.38,.11,.38,'#1d1c26')
  K('post',0,.045,0,.40,.03,.40,STEEL)
  K('round',0,.075,0,.22,.095,.22,GUN)
  K('post',0,.115,0,.13,.022,.13,glow,true)
  K('post',0,-.065,0,.31,.026,.31,glow,true)
  K('band',0,-.055,0,.36,.36,.36,glow,true,PI/2)
 }
 // Suspended helmet rail, overhead garage floodlights, arched teal ribs, pegboards & lower illuminated hover-pad cubbies.
 box(18.99,1.826,70.302,4.54,2.36,.098,'#633249')
 box(18.99,2.284,70.672,4.6,.113,.788,'#9d385f')
 xy(16.76,2.215,70.92,4.46,.035,gold,lit)                      // warm under-shelf LED strip lighting pegboards
 for(const x of [16.81,18.433,19.56,21.162]){
  box(x,1.512,70.405,.099,1.692,.16,teal)
  beam([x,1.886,70.43],[x,2.234,70.971],.065,teal)
  put('post',x,2.296,71.074,.04,.026,.04,gold,PI/2)
  beam([x,2.334,70.331],[x,4.82,70.331],.044,teal)
  // Arched teal steel garage truss rib with glowing amber slot light sweeping up toward overhead raceway
  beam([x,2.34,70.36],[x,3.06,70.94],.058,teal)
  beam([x,3.06,70.94],[x,3.38,71.36],.048,teal)
  xy(x-.028,2.54,70.64,.056,.34,'#ff8022',lit)
  // Industrial overhead garage floodlight hood & warm glowing lamp
  put('flute',x,3.12,70.92,.16,.13,.16,'#244958',.32)
  put('post',x,3.06,70.95,.12,.028,.12,lit,0.32,0,0,true)
  // Additive warm golden downward garage light-cone shaft illuminating the helmet row
  beamLit([[x-.11,3.06,70.95],[x+.11,3.06,70.95],[x+.46,1.82,71.16],[x-.46,1.82,71.16]],'#ffcf72','#ffcf72','#160c04','#160c04')
  beamLit([[x-.09,3.06,70.95],[x+.09,3.06,70.95],[x+.36,2.28,70.72],[x-.36,2.28,70.72]],'#ffe29a','#ffe29a','#1a0f04','#1a0f04')
 }
 for(let i=0;i<5;i++){
  const x=20.63-.808*i
  xy(x-.354,.727,70.358,.7,1.481,'#2a1835','#ba5874')
  xy(x-.342,2.263,71.073,.684,.042,'#ff8c2d',lit)
  const cy=2.82, halo=['#ffd36a','#ff8fc4','#ffe9a8','#ffc14d','#8ffff0'][i]
  for(let k=0;k<14;k++){
   const p=(j,r)=>[x+r*cos(j*PI/7),cy+r*1.12*sin(j*PI/7),70.358+r*.004]
   face([[x,cy,70.362],p(k,.37),p(k+1,.37)],'#140a20','#2a1234','#2a1234')
   quad(p(k,.37),p(k+1,.37),p(k+1,.43),p(k,.43),'#fff3c4','#fff3c4',halo,halo)
  }
  helmet(x,2.34,70.74,i,1.4)
 }
 for(let i=0;i<4;i++){
  const x=[20.797,19.981,18.003,17.203][i],rim=[rose,gold,'#39dfdf',blush][i]
  box(x,1.609,70.475,.647,1.006,.061,'#913556')
  xy(x-.292,1.147,70.507,.584,.898,'#602552','#ea6b8c')
  box(x,2.122,70.495,.231,.036,.088,plum)
  for(let j=0;j<3;j++){
   const y=1.321+j*.278
   if(i===1){crest((a,h,d)=>[x+a,y+h,70.584+d],.096,true);continue}
   if(i===3){
    put('post',x,y,70.59,.105,.146,.105,plum)
    put('post',x,y,70.59,.114,.028,.114,j%2?aqua:rose,0,0,0,true)
    continue
   }
   box(x,y,70.565,.514,.172,.085,j%2?gold:rim)
   for(const s of [-1,1]){
    const u=x+.119*s
    xy(u-.093,y-.067,70.612,.186,.134,plum,j%2?'#47b6da':'#be7dfa')
    xy(u-.065,y+.017,70.614,.048,.030,frost)
   }
  }
  box(x,.724,70.722,.793,.128,.754,teal)
  xy(x-.281,.7,71.105,.562,.046,gold,lit)
  racer(x,.815,70.793,2.48,.903,i,true)
  // Lower bay cabinets (strictly flush with shelf z<=71.06, zero walkway encroachment!):
  // Illuminated glass-front spare hover-pad cubbies on bays 0, 1, 3; teal tool-drawer chest on bay 2 behind pit tech.
  box(x,.13,70.71,.79,.09,.70,'#1c4e5e')                       // grounded cabinet base plinth
  if(i===2){
   box(x,.41,70.64,.74,.50,.56,'#236578')
   for(let d=0;d<3;d++){
    xy(x-.31,.19+d*.155,70.93,.62,.125,'#194957','#2b7c92')
    box(x,.255+d*.155,70.95,.22,.024,.03,gold)
   }
  }else{
   const padGlow=i===1?aqua:rose
   box(x,.41,70.38,.78,.54,.06,'#3a1f3f')
   for(const s of [-1,1])box(x+s*.365,.41,70.71,.055,.54,.68,teal)
   xy(x-.33,.18,70.42,.66,.46,'#241332','#6e2b58')             // warm backlit cubby interior
   xy(x-.31,.61,70.44,.62,.038,gold,lit)                       // inner cubby top LED strip
   floor(x-.32,.185,70.43,.64,.56,'#1f142e',padGlow)           // painted pad glow reflection on cubby deck
   sparePad(x,.345,70.73,.56,padGlow,-.26)                     // spare glowing VEYR hover-pad angled toward camera
   // Clear showcase glass front pane with diagonal specular sheen (+1 shared translucent mesh)
   glass([[x-.335,.18,71.045],[x+.335,.18,71.045],[x+.335,.64,71.045],[x-.335,.64,71.045]],'#8eeaff','#64d8f2','#d8fbff','#9ef2ff')
   glass([[x-.26,.22,71.05],[x-.14,.22,71.05],[x+.08,.60,71.05],[x-.04,.60,71.05]],'#ffffff')
  }
 }
 // Small lemon pit technician hanging from the right end of the goggle station + grounded stool column & castors.
 box(17.968,.794,71.13,1.159,.1,.393,teal)
 put('post',18.268,.48,71.12,.038,.72,.038,STEEL)              // stool chrome center column
 for(let c=0;c<4;c++){
  const ca=c*PI/2+.4
  beam([18.268,.16,71.12],[18.268+.17*cos(ca),.11,71.12+.17*sin(ca)],.018,STEEL)
  put('round',18.268+.17*cos(ca),.105,71.12+.17*sin(ca),.025,.025,.025,dark)
 }
 put('post',18.268,.899,71.119,.183,.093,.183,plum)
 put('round',18.266,1.108,71.139,.154,.222,.168,'#1aa8ae')
 put('round',18.266,1.396,71.156,.25,.227,.194,'#ffbc22')
 beam([18.3,1.543,71.12],[18.382,1.763,71.123],.015,'#ffdc61')
 put('round',18.382,1.763,71.123,.048,.048,.048,'#ffda50')
 for(let j=-1;j<=1;j++){
  const x=18.236+j*.142,y=1.412-.028*j*j,z=71.338-.037*j*j
  put('round',x,y,z,.079,.091,.061,plum)
  put('stone',x,y,z+.048,.056,.068,.037,'#47d8ff',0,0,0,true)
  put('stone',x+.018,y+.021,z+.08,.012,.015,.016,frost,0,0,0,true)
 }
 for(const s of [-1,1]){
  beam([18.25,1.177,71.149+s*.133],[18.064,1.059,71.149+s*.129],.031,gold)
  beam([18.064,1.059,71.149+s*.129],[17.921,1.216,71.149+s*.08],.025,STEEL)
 }
 helmet(17.697,.844,71.076,5,1.2)
 // Cropped foreground right bench (R1/I): mini winged hover-bikes, chrome wing fairing kit, turquoise ribbed hose & spare glowing hover-pad.
 for(let j=0;j<4;j++){
  const z=76.92+.45*j
  box(18.96,.788,z,.34,.068,.40,j%2?'#7d39a3':gold)
  if(j%2===0)racer(18.96,.855,z,PI,.48,j,true)
  else if(j===1){
   for(let i=0;i<6;i++)put('post',18.93,.856,z-.12+.046*i,.064,.040,.064,i%2?'#1d949c':aqua,PI/2)
   put('post',19.04,.855,z-.06,.042,.11,.042,rose,PI/2)        // spare pink anodized fork cylinder
   crest((u,h,d)=>[18.947+u,.932+d,z+h],.048,true)
  }else{
   sparePad(18.95,.875,z,.36,aqua,0)                           // spare glowing turquoise hover-pad on purple tray
  }
 }
 // Layered coral buttes and two inset honey moons behind the high return lane.
 xy(15.31,2.325,70.104,6.46,3.745,'#ffb468','#a63368')
 for(const [x,y,r] of [[16.75,3.84,.443],[17.538,4.077,.164]]){
  put('post',x,y,70.146,r,.048,r,'#ffe6a7',PI/2,0,0,true)
  for(let j=0;j<3;j++)put('post',x+r*.55*cos(2*j),y+r*.58*sin(2*j),70.179,r*(.09+.047*j),.025,r*(.09+.047*j),'#ffbe80',PI/2,0,0,true)
 }
 for(let j=0;j<11;j++){
  const x=15.55+.584*j,h=[1.83,1.5,.65,.92,1.45,1.81,1.31,.82,1.27,1.92,1.8][j]
  let last
  for(const [v,w,offset] of [[0,.67,0],[.42,.367,0],[.49,.33,.03],[.63,.25,.07],[.92,.195,.04],[1,.13,.093]]){
   const row=[-1,-.41,.31,1].map((k,i)=>[Math.max(15.08,x+k*w+offset),2.54+v*h+.043*k,70.207+(j%2)*.069+(i>0&&i<3?.129:0)])
   if(last)for(let k=0;k<3;k++)quad(last[k],last[k+1],row[k+1],row[k],...(v===.49?['#a64042','#b34039','#e64a33','#ff8553']:[
    ['#dc473a','#d93737','#fe9652','#fab565'],['#a12e49','#ce4142','#ef6b37','#fa8040'],['#622447','#632447','#a2423d','#bf483a']
   ][k]))
   last=row
  }
 }
 // Closed slot circuit. The near return climbs above the field of view; the back
 // straight banks toward the aisle above the rider's antennae.
 const path=(t,u=0,h=0)=>{
  const a=cos(t),b=sin(t),rise=Math.max(0,(a+b+.72)/2.134)
  return [18.85+(2.896+u)*a,3.76+.128*b+3.135*rise*rise+u*(.29-.34*b)+h,73.33+(2.491+u)*b]
 }
 const section=[[-.263,.083],[-.26,0],[-.155,-.014],[.142,-.014],[.25,0],[.263,.09],[.286,.072],[.284,-.106],[.23,-.174],[.123,-.174],[-.129,-.174],[-.221,-.174],[-.274,-.093],[-.263,.083]]
 const bands=['#ffbdd6','#fc569d','#b5156d','#ff4386','#ffb694','#ffdcde','#e93278','#cc844f','#312c47','#185062','#2c263e','#ba8056','#dd296d']
 const n=48
 for(let i=0;i<n;i++){
  const t=i*2*PI/n,q=(i+1)*2*PI/n
  for(let j=0;j<section.length-1;j++){
   const p=section[j],r=section[j+1],c=j===9&&i%3===1?lit:bands[j]
   quad(path(t,...p),path(q,...p),path(q,...r),path(t,...r),c,c,ink(c).clone().multiplyScalar(.52),ink(c).clone().multiplyScalar(.72))
  }
  if(i%5===0){
   const [x,y,z]=path(t,.309,-.112)
   beam([x,y,z],[x,8.26,z],.024,'#567185')
   for(const s of [-1,1]){
    beam(path(t,s*.32,-.12),path(t,0,-.214),.041,teal)
    beam(path(t,s*.31,-.139),path(t,0,-.552),.06,teal)
    put('stone',...path(t,s*.33,-.135),.049,.049,.049,gold,0,0,0,true)
   }
  }
 }
 for(const [t,j,h] of [[4.055,2,.196],[3.488,3,.074]]){
  const [x,y,z]=path(t,0,h)
  racer(x,y,z,Math.atan2(-2.49*cos(t),2.896*sin(t)),.82,j)
 }
 for(const first of [2.59,4.39,5.28]){
  for(let i=0;i<5;i++){
   const t=first+i*.104,s=t+.104
   beam(path(t,-.225,.55),path(s,-.225,.55),.009,plum)
   if(i===0||i===4){const a=i===0?t:s;beam(path(a,-.225),path(a,-.225,.63),.016,teal)}
   const flag=(u,v)=>path(t+.052+.048*u*(1-.51*v),-.225+v*.026,.548-v*.154)
   for(let k=-1;k<1;k++){
    quad(flag(k,0),flag(k+1,0),flag(k+1,1),flag(k,1),(k+i)%2?frost:plum)
    face([flag(k,1),flag(k+1,1),flag(0,2)],(k+i)%2?plum:frost)
   }
  }
 }
 // Overhead raceway starting-light gantry with individual lamp visors
 box(16.023,3.138,75.368,.155,.276,.89,plum)
 beam([16.023,3.154,75.368],[16.023,3.59,75.368],.048,teal)
 for(let i=-1;i<=1;i++){
  const lz=75.368+.261*i
  put('post',16.143,3.138,lz,.108,.164,.108,'#a56139',0,0,PI/2)
  box(16.21,3.245,lz,.12,.024,.18,plum,0,0,-.22)               // sun-visor hood over each start lamp
  put('post',16.23,3.138,lz,.082,.030,.082,i===-1?'#ffa323':lit,0,0,PI/2,true)
 }
  // warm pool on the cool floor around the stage
 for(let k=0;k<32;k++){
  const q=(j,r)=>[17.3+r*cos(j*PI/16),.093,74+r*sin(j*PI/16)]
  warm([q(k,1.8),q(k+1,1.8),q(k+1,3.4),q(k,3.4)],'#c26a1e','#c26a1e','#000000','#000000')
 }
 // two gold key shafts falling across the bike from the raceway
 for(const [x,z] of [[16.2,72.4],[16.0,75.3]])for(let k=0;k<10;k++){
  const p=(j,y,r)=>[(y>1?x:17.3+(x-17.3)*.25)+r*cos(j*PI/5),y,(y>1?z:74+(z-74)*.25)+r*sin(j*PI/5)]
  warm([p(k,4.3,.14),p(k+1,4.3,.14),p(k+1,.4,.9),p(k,.4,.9)],'#4a3210','#4a3210','#000000','#000000')
 }
 const makeMesh=(P,C,I,mat,name)=>{
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
  geo.setIndex(I)
  const m=new T.Mesh(geo,mat);m.name=name;g.add(m)
 }
 makeMesh(points,colors,indices,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),'R1 · Dirt Angel pit and raceway')
 if(gIdx.length)makeMesh(gPts,gCols,gIdx,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.22,depthWrite:false}),'R1 · Dirt Angel display glass')
 makeMesh(wPts,wCols,wIdx,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}),'R1 · Dirt Angel warm key light')
 if(lIdx.length)makeMesh(lPts,lCols,lIdx,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending}),'R1 · Dirt Angel overhead light shafts')
}
