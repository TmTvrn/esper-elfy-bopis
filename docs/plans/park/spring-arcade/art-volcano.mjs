// Art Room (#45) seat: art-volcano. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Decisions carried here (coordination/art-room/applied/volcano.md):
//   329 Sector 13 Lava Cube (keep; #330 logo retired): a cracked-basalt cube with a glowing lava top, as a LURE near the Ravine Club packs. No lettering.
//   Steven's floor plan proposal: carry the volcanic theme into the walking path (lava rock, ember cracks, glowing mist) and end it at a small VOLCANO.
//   341-342 Bramblepop (grouped with Mudberry): a short stepping-stone trail from the Mudberry kids' gate down to the lava path.
// Groups follow the Attic convention: 'volcano2' by day, 'night2' for lights shown with the Night button.
import * as T from 'three'
import {V,ctx,cos,sin,tau} from './model.mjs'

const FY=12.08
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
const ROCK=['#36213a','#472b4b','#51304b','#2b1d37'], ROCKHI=['#67516f','#623c61','#73435e']
const LAVA='#ff7a1f', HOT='#ffb52e', CORE='#ffe27a', SEAM='#e8421b', MISTC=['#ffd9ae','#ffc9a0','#ffe3c8']
const add=(n,m)=>ctx.groups[n].add(m)

// Soft additive pool of coloured light (floor disc).
const poolMats={}
function poolMat(rgb){
 if(poolMats[rgb])return poolMats[rgb]
 const cv=document.createElement('canvas');cv.width=cv.height=128
 const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,`rgba(${rgb},0.8)`);g.addColorStop(.5,`rgba(${rgb},0.3)`);g.addColorStop(1,`rgba(${rgb},0)`)
 a.fillStyle=g;a.fillRect(0,0,128,128)
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
 return poolMats[rgb]=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
}
const disc=new T.CircleGeometry(1,24)
function pool(x,z,r,rgb='255,110,40',y=FY+.03){const m=new T.Mesh(disc,poolMat(rgb));m.position.copy(V(x,y,z));m.rotation.x=-Math.PI/2;m.scale.setScalar(r);add('night2',m)}
function light(x,y,z,power,dist,color='#ff8a3c'){const p=new T.PointLight(color,power,dist,2);p.position.copy(V(x,y,z));add('night2',p)}
// Open additive column (a faint beam of heat and light, Night only).
function column(x,y0,z,r0,r1,h,op,color='#ff9a50'){
 const m=new T.Mesh(new T.CylinderGeometry(r1,r0,h,18,1,true),new T.MeshBasicMaterial({color,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
 m.position.copy(V(x,y0+h/2,z));add('night2',m)
}
// Wavy translucent ribbon for heat shimmer (day and night).
const shimmerMat=new T.MeshBasicMaterial({color:'#ffb26f',transparent:true,opacity:.21,depthWrite:false,side:T.DoubleSide})
function shimmer(x,y0,z,ry,w,h,phase){
 const g=new T.PlaneGeometry(w,h,2,12),p=g.attributes.position
 for(let i=0;i<p.count;i++){const v=(p.getY(i)+h/2)/h;p.setZ(i,sin(v*7+phase)*.09*(.4+v));p.setX(i,p.getX(i)*(.66-.29*v)+sin(v*8+phase)*.126)}
 g.computeVertexNormals()
 const m=new T.Mesh(g,shimmerMat);m.position.copy(V(x,y0+h/2,z));m.rotation.y=ry;add('volcano2',m)
}
// Small split-plane geometry painter. Plan-space y is measured from the finished deck.
// One opaque batch per exhibit, including the baked amber bounce and cold edge light.
function enamel(name,layer='volcano2'){
 const xyz=[],rgb=[],indices=[],inks=new Map()
 function ink(c){
  if(typeof c!=='string')return c
  if(!inks.has(c))inks.set(c,new T.Color(c))
  return inks.get(c)
 }
 const mix=(a,b,t)=>ink(a).clone().lerp(ink(b),t)
 const shade=(a,f)=>ink(a).clone().multiplyScalar(f)
 function vertex(p,c){
  xyz.push(p[0],p[1],-p[2])
  const {r,g,b}=ink(c)
  rgb.push(...[r,g,b].map(x=>Math.round(255*Math.min(1,x))))
 }
 function tri(a,b,c,A,B=A,C=A){
  const k=xyz.length/3
  vertex(a,A);vertex(b,B);vertex(c,C);indices.push(k,k+1,k+2)
 }
 function quad(a,b,c,d,A,B=A,C=A,D=A){
  const k=xyz.length/3
  vertex(a,A);vertex(b,B);vertex(c,C);vertex(d,D);indices.push(k,k+1,k+2,k,k+2,k+3)
 }
 const loop=(n,f)=>Array.from({length:n},(_,i)=>f(tau*i/n,i))
 function join(a,b,A,B=A,facet=false){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length,s=facet?.72+.32*sin(tau*(i+.4)/a.length):1
   const lo=shade(A,s),hi=shade(B,s)
   quad(a[i],a[j],b[j],b[i],lo,lo,hi,hi)
  }
 }
 function lid(r,p,A,B=A){
  r.forEach((v,i)=>tri(v,r[(i+1)%r.length],p,A,A,B))
 }
 function rod(a,b,r,c,n=5,r1=r,top=c){
  const dir=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
  const x=new T.Vector3().crossVectors(dir,Math.abs(dir.y)<.95?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize()
  const y=new T.Vector3().crossVectors(x,dir),ring=(p,w)=>loop(n,t=>new T.Vector3(...p).addScaledVector(x,w*cos(t)).addScaledVector(y,w*sin(t)).toArray())
  const u=ring(a,r),v=ring(b,r1)
  join(u,v,c,top,true)
  if(c!==top||r!==r1){lid(v,b,top);lid(u,a,shade(c,.58))}
 }
 // Asymmetrical two-tone stones, faceted glass beads and spiral smoke lobes.
 const ico=new T.IcosahedronGeometry(1).attributes.position
 function gem(p,w,h,d,lo,hi,lean=0){
  const point=i=>[p[0]+w*ico.getX(i)+lean*ico.getY(i),p[1]+h*ico.getY(i),p[2]+d*ico.getZ(i)]
  for(let i=0;i<ico.count;i+=3){
   const f=.76+.45*rnd(i+12),tone=k=>shade(mix(lo,hi,(ico.getY(k)+1)*.5),f)
   tri(point(i),point(i+1),point(i+2),tone(i),tone(i+1),tone(i+2))
  }
 }
 function finish(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
  geo.setIndex(indices)
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.name=name;mesh.position.y=FY;add(layer,mesh)
 }
 return {mix,shade,tri,quad,loop,join,lid,rod,gem,finish}
}

export default function build(){
 const {put,group,sign}=ctx
 group('volcano2')
 const pick=(a,i)=>a[Math.floor(rnd(i)*a.length)%a.length]
 // stone: dimensions are full widths; sits on the floor (or on y0 above it).
 const stone=(x,z,w,h,d,c,ry=0,y0=0,lit=false)=>put('stone',x,FY+y0+h*.4,z,w/2,h/2,d/2,c,0,ry,0,lit)
 const slab=(x,y,z,w,h,d,c,ry=0,lit=false)=>put('box',x,FY+y+h/2,z,w,h,d,c,0,ry,0,lit)

 // ================= 329 LAVA CUBE (lure) =================
 const CX=18.6, CZ=34.2, TH=64.6*Math.PI/180            // front faces east-south-east, toward the walk and the A4 threshold
 const SC=1.22
 const loc=(u,w)=>[CX+SC*(u*cos(TH)+w*sin(TH)),CZ+SC*(u*sin(TH)-w*cos(TH))]   // u right of the front face, w out of it
 const BY=.5
 const [tx,tz]=loc(0,0)
 {
  // The unmarked N53 vault keeps the same local axes, half-metre rock and
  // 1.55 × 1.20 × 1.30 m shell. The tooling shares one baked enamel batch.
  const {loop,quad,tri,join,lid,rod,gem,shade,mix,finish}=enamel('Sector 13 · basalt vault and expedition kits')
  const dark='#180e24',iron='#353349',steel='#73839e',silver='#e1edff',copper='#aa4726',gold='#ffab37',cream='#fff3bb'
  const fire='#ff4306',sun='#ffb00d',lemon='#fff589',green='#afed19',jade='#195349'
  const frame=(x,y,z,a,s=1)=>(u,v,w)=>[x+s*(u*cos(a)+w*sin(a)),y+s*v,z+s*(u*sin(a)-w*cos(a))]
  const F=frame(CX,BY,CZ,TH,SC),R=(x,y,z)=>F(z,y,-x),B=(x,y,z)=>F(-x,y,-z),L=(x,y,z)=>F(-z,y,x)
  const top=(f)=>(x,y,z)=>f(x,z,-y)
  const rect=(f,x,y,z,w,h,b)=>[[-w+b,-h],[w-b,-h],[w,-h+b],[w,h-b],[w-b,h],[-w+b,h],[-w,h-b],[-w,-h+b]].map(([u,v])=>f(x+u,y+v,z))
  // Front faces have a cool upper edge and a narrow warm return underneath.
  function plate(f,x,y,z,w,h,b,d,lo,hi){
   const t=Math.min(d*.4,b*.45),a=rect(f,x,y,z-d,w,h,b),m=rect(f,x,y,z-t,w,h,b),n=rect(f,x,y,z,w-t,h-t,b-t)
   join(a,m,dark,lo,true);join(m,n,hi,lo,true)
   for(let i=0;i<8;i++){
    const j=(i+1)%8,c=k=>k<3||k===7?lo:hi
    tri(n[i],n[j],f(x,y,z),c(i),c(j),mix(lo,hi,.34))
   }
  }
  function dial(f,x,y,z,r,lo,hi,n=10,depth=.016){
   const ring=(d,s)=>loop(n,t=>f(x+s*cos(t),y+s*sin(t),d))
   const rim=ring(z,r)
   join(ring(z-depth,r*.97),rim,lo,hi,true)
   lid(rim,f(x,y,z+r*.135),lo,hi)
  }
  function button(f,x,y,z,r,colour){
   dial(f,x,y,z,r,dark,copper)
   dial(f,x,y,z+.009,r*.84,gold,cream)
   dial(f,x,y,z+.018,r*.69,colour,cream)
   tri(f(x-r*.38,y+r*.24,z+.021),f(x-r*.13,y+r*.49,z+.021),f(x-r*.03,y+r*.21,z+r*.16+.019),'#ffffff')
  }
  // Tapering three-colour cracks, laid directly on each bevel plane.
  function vein(f,pts,w=.012,c=fire){
   let prev
   pts.forEach(([x,y,z],i)=>{
    const l=pts[Math.max(0,i-1)],h=pts[Math.min(pts.length-1,i+1)],a=Math.atan2(h[1]-l[1],h[0]-l[0])
    const r=w*(i===0||i===pts.length-1?.33:.82+.45*rnd(i))
    const row=[-1.6,-.72,0,.72,1.6].map((k,j)=>f(x-k*r*sin(a),y+k*r*cos(a),z+.002+(j===2?.003:0)))
    const inks=['#7c2038',c,lemon,c,'#9b1c27']
    if(prev)for(let j=0;j<4;j++)quad(prev[j],row[j],row[j+1],prev[j+1],inks[j],inks[j],inks[j+1],inks[j+1])
    prev=row
   })
  }
  const shell=(v,r)=>rect(top(F),0,0,v,.635-r,.533-r,.119-r*.63)
  const layers=[[0,.065,'#472038'],[.068,0,'#25162d'],[.90,0,'#513154'],[.964,.034,'#855080'],[.985,.081,'#b16a89']]
  let last
  for(const [y,r,c] of layers){
   const edge=shell(y,r)
   if(last)join(last[0],edge,last[1],c,true)
   last=[edge,c]
  }
  lid(last[0],F(0,.985,0),'#603454','#ff6630')
  lid(shell(0,.065),F(0,0,0),dark)
  for(const [f,z] of [[F,.533],[B,.533],[R,.635],[L,.635]]){
   for(const [x,y,r] of [[-.421,.835,.035],[-.346,.925,.013],[.424,.15,.025],[.391,.084,.013],[.353,.899,.031],[.298,.89,.014]]){
    const u=x*(z>.6?.79:1)
    const pit=loop(6,t=>f(u+r*cos(t),y+r*.82*sin(t),z+.003)),rim=loop(6,t=>f(u+r*1.23*cos(t),y+r*sin(t),z+.002))
    join(pit,rim,'#95556b','#482344',true);lid(pit,f(u,y,z+.001),dark,'#311632')
   }
   if(f===F)continue
   const w=z>.6?.328:.414
   plate(f,0,.491,z+.009,w+.024,.345,.063,.024,dark,'#30213a')
   plate(f,0,.491,z+.022,w,.329,.059,.022,'#4a3147',steel)
   plate(f,0,.491,z+.032,w-.039,.284,.042,.016,dark,iron)
   if(f!==R)for(const x of [-.144,0,.144]){
    plate(f,x,.49,z+.046,.047,.21,.029,.02,iron,steel)
    plate(f,x,.49,z+.051,.02,.164,.014,.01,copper,fire)
   }
   for(const s of [-1,1])for(const k of [-1,1])dial(f,s*(w-.042),.49+k*.278,z+.031,.016,copper,cream,6)
   vein(f,[[.18,.006,z],[.14,.079,z],[.17,.143,z],[.134,.19,z+.026]],.008)
   vein(f,[[-.26,.953,z-.027],[-.179,.884,z],[-.04,.905,z],[.061,.866,z],[.106,.957,z-.028],[.165,.984,z-.075]],.009)
  }
  vein(F,[[-.22,.981,.459],[-.18,.956,.507],[-.15,.9,.533],[-.244,.874,.533],[-.283,.803,.538]],.009)
  vein(F,[[.098,.82,.552],[.143,.884,.533],[.12,.925,.521],[.18,.962,.5],[.201,.984,.456]])
  vein(F,[[.416,.609,.553],[.472,.626,.533],[.516,.68,.533],[.567,.707,.482],[.635,.768,.414]],.013)
  vein(R,[[-.414,.768,.635],[-.31,.817,.635],[-.27,.892,.635],[-.186,.961,.603],[-.165,.985,.558]],.013)
  vein(R,[[-.414,.768,.635],[-.384,.54,.635],[-.41,.426,.635],[-.372,.274,.635],[-.4,.107,.635]],.009)
  vein(F,[[.117,.01,.477],[.081,.068,.533],[.112,.131,.533],[.181,.169,.54]],.014)
  vein(B,[[-.484,.085,.533],[-.46,.278,.533],[-.49,.377,.533],[-.465,.604,.533],[-.507,.825,.533],[-.446,.951,.506]])
  // Countersunk titanium hatch, two cleats, brass spring and crossed pressure lock.
  plate(F,0,.49,.544,.453,.365,.064,.023,dark,dark)
  plate(F,0,.49,.56,.436,.347,.052,.019,'#36405a','#9baec6')
  plate(F,0,.49,.571,.384,.3,.057,.016,'#1a142b','#44374d')
  plate(F,0,.329,.578,.352,.126,.044,.014,dark,'#2c1524')
  for(const s of [-1,1]){
   for(const t of [-1,1])dial(F,s*.383,.49+t*.293,.564,.016,dark,gold,6)
   plate(F,s*.282,.628,.59,.073,.106,.024,.027,iron,steel)
   plate(F,s*.285,.63,.602,.044,.064,.016,.018,dark,iron)
   plate(F,s*.204,.63,.618,.086,.023,.009,.03,'#66444a',silver)
   plate(F,-.458,.49+s*.172,.59,.071,.051,.012,.074,copper,gold)
   for(const n of [-1,1])rod(F(-.466,.49+s*.172+n*.033,.597),F(-.466,.49+s*.172+n*.033+.022,.597),.041,copper,8,.041,gold)
  }
  rod(F(-.466,.348,.594),F(-.466,.638,.594),.021,copper,8)
  for(let i=0;i<7;i++)rod(F(-.466,.37+i*.034,.594),F(-.466,.384+i*.034,.594),.031,'#d36320',8,.032,'#ffe49d')
  for(const [r,w,c,h] of [[.161,.614,dark,steel],[.14,.623,steel,silver],[.132,.626,dark,copper],[.095,.636,iron,steel]])dial(F,0,.628,w,r,c,h,18)
  for(const s of [-1,1])for(const t of [-1,1]){
   const arm=(u,v,w)=>F(s*(u-v)*.707,.628+t*(u+v)*.707,w)
   plate(arm,.104,0,.663,.103,.037,.012,.045,'#554451','#c0cfea')
   plate(arm,.111,0,.666,.041,.014,.008,.009,dark,iron)
   plate(arm,.191,0,.676,.028,.049,.01,.041,iron,silver)
   dial(arm,.191,0,.68,.011,copper,cream,6)
  }
  button(F,0,.628,.673,.069,sun)
  // Two bare rollers. Model only the visible half of each knurled collar.
  rod(F(-.319,.329,.568),F(.319,.329,.568),.06,dark,10)
  for(const s of [-1,1]){
   button(F,s*.302,.329,.603,.049,green)
   const barrel=(x,r,a)=>F(s*x,.329+r*sin(a),.568+r*cos(a))
   const stripe=['#5b3142','#76434d','#564157','#726583','#b8aad1','#fff4fd','#c6bdd4','#655775','#544960','#9b8ca4','#635267']
   for(let j=0;j<10;j++){
    const a=(j-5)*.324,b=a+.324,lo=stripe[j],hi=stripe[j+1]
    quad(barrel(.014,.108,a),barrel(.194,.108,a),barrel(.194,.108,b),barrel(.014,.108,b),lo,shade(lo,.8),shade(hi,.8),hi)
    for(const x of [.012,.193,.235]){
     quad(barrel(x,.112,a),barrel(x+.009,.112,a),barrel(x+.009,.112,b),barrel(x,.112,b),dark,hi,lo,dark)
     quad(barrel(x,.112,a),barrel(x,.112,b),barrel(x,.055,b),barrel(x,.055,a),iron,dark,dark,iron)
    }
   }
   for(let i=0;i<24;i++){
    const a=(i-12)*.133,b=a+.133,r=i%2?.108:.117,q=i%2?.117:.108
    quad(barrel(.201,r,a),barrel(.237,r,a),barrel(.237,q,b),barrel(.201,q,b),i%2?steel:dark,i%2?silver:iron,i%2?iron:dark,i%2?steel:iron)
   }
  }
  // A sliding cheek exposes the driven brass wheel, coolant crystal and hot seed.
  // Keep the cover slim so the pins and the gaps read from the ESE approach.
  for(const s of [-1,1]){
   rod(R(-.205,.49+s*.238,.651),R(-.205,.49+s*.238,1.016),.019,copper,7,.019,gold)
   rod(R(-.205,.49+s*.238,.919),R(-.205,.49+s*.238,.966),.033,copper,7,.033,cream)
  }
  rod(R(0,.49,.65),R(0,.49,1.006),.05,copper,9,.043,gold)
  const gear=d=>loop(48,(t,i)=>{const r=i%4<2?.171:.143;return R(cos(t)*r,.49+sin(t)*r,d)})
  join(gear(.704),gear(.763),copper,gold,true)
  for(const d of [.704,.763])lid(gear(d),R(0,.49,d),gold,copper)
  dial(R,0,.49,.768,.116,'#74301e',gold,12)
  dial(R,0,.49,.78,.066,gold,cream)
  for(let j=0;j<6;j++)dial(R,.091*cos(j*tau/6),.49+.091*sin(j*tau/6),.778,.018,dark,copper,6)
  const crystal=(f,x,y,w,r,h,c0,c1,c2)=>{
   const edge=loop(6,t=>f(x+r*cos(t),y+h*.21,w+r*sin(t)))
   const neck=loop(6,t=>f(x+.78*r*cos(t+.23),y+h*.64,w+.78*r*sin(t+.23)))
   join(edge,neck,c0,c1,true)
   for(let j=0;j<6;j++){
    const k=(j+1)%6
    tri(edge[j],edge[k],f(x,y,w),c1,c0,c0)
    tri(neck[j],neck[k],f(x+.08*r,y+h,w),c2,j%2?c0:c1,c2)
   }
  }
  const glass=(d,r)=>loop(12,t=>R(r*cos(t),.49+r*sin(t),d))
  join(glass(.808,.146),glass(.849,.156),'#00768d','#85ffee',true)
  for(let i=0;i<12;i++){
   const a=glass(.849,.156),b=glass(.875,.08),j=(i+1)%12
   quad(a[i],a[j],b[j],b[i],i%2?'#ddfffb':'#88ffdd','#38dfee','#00789a','#a9ffff')
  }
  dial(R,0,.49,.884,.081,'#017980','#a4ffee')
  gem(R(0,.49,.93),.09,.093,.092,fire,lemon)
  plate(R,0,.49,1.049,.251,.305,.057,.075,iron,'#99698d')
  lid(rect(R,0,.49,.973,.247,.3,.057),R(0,.49,.973),dark,'#6f2d2d')
  plate(R,0,.49,1.059,.205,.269,.048,.018,dark,steel)
  for(const s of [-1,1])dial(R,-.205,.49+s*.238,1.061,.023,copper,cream,6)
  for(const x of [-.096,0,.096])plate(R,x,.49,1.071,.027,.17,.02,.02,iron,silver)
  // Low liquid dome and a suspended refraction ring seen edge-on.
  const ring=(r,h)=>loop(18,t=>F(r*cos(t),h+.008*sin(5*t),r*.83*sin(t)))
  join(ring(.409,.988),ring(.338,1.034),fire,sun,true)
  join(ring(.338,1.034),ring(.22,1.072),sun,lemon)
  lid(ring(.22,1.072),F(0,1.11,0),lemon,'#ffffff')
  crystal(F,0,1.053,0,.118,.253,'#ff5102',sun,'#ffffcf')
  for(let i=0;i<19;i++){
   const r=.2+rnd(57+i)*.21,t=i*2.4,h=1.07+rnd(i+88)*.72,s=.012+rnd(i+66)*.012
   gem(F(r*cos(t),h,r*sin(t)),s,s*1.54,s,fire,lemon,.008)
  }
  join(ring(.25,1.679),ring(.25,1.69),'#7bffed','#edffea')
  for(let i=0;i<2;i++)shimmer(tx,FY+BY+1.1*SC,tz,1.63+i*.63,.51,2.16,i*3)
  // Basalt colonnade, clutch console and floor inlays in deck coordinates.
  const P=frame(CX,0,CZ,TH)
  const ground=(r,y)=>loop(20,t=>P(r*cos(t),y,r*sin(t)))
  join(ground(1.12,.002),ground(.79,.004),'#a3605a','#411c34')
  join(ground(.803,-.045),ground(.84,.501),'#29162a','#58203a',true)
  lid(ground(.84,.501),P(0,.501,0),dark)
  for(let i=0;i<18;i++){
   const t=tau*i/18,x=.84*cos(t),z=.84*sin(t),h=z>.54?.172+.07*rnd(i):.297+.193*rnd(i+5)
   const lip=(s,v)=>loop(6,a=>P(x+s*cos(a+t),v,z+s*sin(a+t)))
   join(lip(.216,-.042),lip(.177,h-.053),'#26162e','#6f3964',true)
   join(lip(.177,h-.053),lip(.141,h),'#71315e','#b1698c',true)
   lid(lip(.141,h),P(x,h+.012,z),'#8e4a77','#c57584')
  }
  // A scalloped enamel plunger console fits between the two front buttresses.
  const consoleEdge=y=>[[-.481,.587],[.481,.587],[.507,.78],[.354,.96],[0,1.027],[-.354,.96],[-.507,.78]].map(([x,z])=>P(x,y-.19*(z-.7),z))
  join(consoleEdge(.17),consoleEdge(.34),dark,copper,true)
  join(consoleEdge(.34),consoleEdge(.368),gold,cream,true)
  lid(consoleEdge(.368),P(0,.35,.8),jade,'#447a5d')
  const consoleTop=(x,y,z)=>P(x,z-.19*(-y-.7),-y)
  button(consoleTop,-.297,-.815,.402,.11,green)
  for(let i=0;i<3;i++){
   const x=-.081+.17*i,z=.841-.025*i,y=.367-.19*(z-.7),h=.057+i*.042
   dial(consoleTop,x,-z,.378,.072,copper,gold)
   rod(P(x,y+.019,z),P(x,y+h,z),.052,fire,8,.054,lemon)
   gem(P(x,y+h,z),.059,.046,.059,sun,'#ffffcc')
   rod(P(x-.04,y+.025,z+.037),P(x-.04,y+h,z+.037),.006,'#fffdee',3)
  }
  // A broad warm return is baked into the terracotta, below the walkway inlay.
  const tile=(x,z)=>[x,-.044,z]
  function tone(x,z){
   const r=Math.hypot(x-CX,z-CZ)
   return mix('#c98474','#ffac53',Math.max(0,1-r*.43))
  }
  for(let i=0;i<9;i++)for(let j=0;j<8;j++){
   const x=14.995+i*.93,z=29.8+j*.94,u=x+.922,v=z+.932
   const c=[tone(x,z),tone(u,z),tone(u,v),tone(x,v)]
   quad(tile(x,z),tile(u,z),tile(u,v),tile(x,v),...c)
   quad(tile(x,z),tile(u,z),[u,-.043,z+.019],[x,-.043,z+.019],'#975255','#8f5158',c[1],c[0])
  }
  for(const points of [
   [[.47,.42],[.9,.28],[1.29,.35],[1.56,.19],[1.826,.29],[2.03,.17]],
   [[1.56,.19],[1.645,-.085],[1.98,-.238],[2.31,-.65]],
   [[.72,-.31],[1.2,-.48],[1.32,-.79],[1.81,-1.02]],
   [[.0,-.53],[.12,-.95],[-.084,-1.31],[.02,-1.55],[.25,-1.76]],
   [[-.084,-1.31],[-.49,-1.408],[-.61,-1.58]],
   [[-.58,.11],[-1.02,.42],[-1.35,.35],[-1.58,.64]]
  ])vein((u,v,w)=>[CX+u,w,CZ+v],points.map(([u,v])=>[u,v,.006]),.026)
  // Magma boulders share a hot centre but have different faces, poses and kit.
  function boulder(f,role){
   const tech=role==='tuner',nap=role==='sleep',h=tech?.193:.169
   const belly=(r,y)=>loop(9,t=>f(r*sin(t),y,r*.876*cos(t)))
   lid(belly(.196,.003),f(0,.003,0),'#3a1b31',dark)
   for(const x of [-1,1])for(const z of [-1,1]){
    const foot=(r,v)=>loop(5,t=>f(x*(.106-v*.23)+r*sin(t),v,z*.08+r*cos(t)))
    join(foot(.054,.011),foot(.061,.046),'#36172a','#934455',true)
    join(foot(.061,.046),foot(.034,.102),'#573149','#ba695b',true)
   }
   const jaw=belly(.123,.064),girth=belly(.167,h),brow=belly(.143,h+.086),scalp=belly(.089,h+.138)
   for(let j=0;j<9;j++){
    girth[j][1]+=.028*sin(j*4.1)*(tech?1.14:1)
    const k=(j+1)%9
    if(j===8)girth[0][1]=f(0,h,0)[1]
    const a=girth[j],b=girth[k],to=(x,y,t)=>x.map((v,i)=>v+(y[i]-v)*t)
    const p=to(a,jaw[j],.094),q=to(b,jaw[k],.094)
    quad(jaw[j],jaw[k],q,p,'#36172b','#432038','#8e405c','#54223f')
    quad(p,q,b,a,fire,sun,lemon,fire)
    quad(a,b,brow[k],brow[j],j%2?'#4d213c':'#421c39','#4e2438','#935065','#723551')
    quad(brow[j],brow[k],scalp[k],scalp[j],'#7d3755','#a5505f','#e38b7e','#8c4661')
   }
   lid(scalp,f(0,h+.153,0),'#a45769','#ffa542')
   if(!tech)for(let k=-1;k<=1;k++){
    const t=f(k*.103,h+.148-Math.abs(k)*.028,.055),q=f(k*.038,h+.193,.01)
    rod(q,t,.025,sun,6,.015,fire);gem(t,.027,.04,.023,fire,sun)
   }
   for(const s of [-1,1]){
    const eye=(x,y,z)=>f(s*.07+x,h+.041+y+s*(tech?.013:0),.127+z-x*s*.39)
    if(nap)rod(eye(-.033,.004,.014),eye(.033,.009,.014),.009,dark,5)
    else{
     dial(eye,0,0,.015,.052,dark,copper)
     dial(eye,0,0,.022,.041,'#ff8f05',lemon)
     dial(eye,.004,.008,.028,.025,dark,'#512833')
     dial(eye,.011,.019,.033,.009,'#ffffff',cream,6)
    }
    if(tech){
     dial(eye,0,.072,.014,.068,copper,gold)
     dial(eye,0,.072,.022,.055,'#437424','#ceff28')
     dial(eye,-.015,.093,.03,.012,cream,'#ffffff',5)
    }
   }
   const lips=(r,y,z)=>loop(10,t=>f(r*cos(t),h+y+r*.59*sin(t),z))
   lid(lips(.079,-.033,.153),f(0,h-.04,.158),dark,'#710d16')
   lid(lips(.048,-.052,.16),f(0,h-.063,.163),fire,sun)
   for(const s of [-1,1])quad(f(s*.018,h+.003,.16),f(s*.039,h,.16),f(s*.035,h-.021,.16),f(s*.017,h-.019,.16),cream)
   if(tech){
    rod(f(-.199,.089,.117),f(-.219,.29,.114),.015,copper,6,.013,gold)
    rod(f(-.244,.289,.114),f(-.194,.289,.114),.009,gold,5)
    for(const s of [-1,1])rod(f(-.219+s*.024,.284,.114),f(-.225+s*.024,.389,.114),.007,steel,5,.008,silver)
    gem(f(-.177,.177,.11),.055,.042,.056,'#572037','#bc6a61')
   }
  }
  // Tuck both figures into the existing outcrop. Only a flush track of
  // cooling toe prints reaches out past the left rim, toward the lift.
  const shoulder=frame(19.455,.265,34.661,1.416,1.04)
  rod([19.455,-.042,34.661],[19.455,.265,34.661],.259,dark,7,.22,'#975676')
  boulder(shoulder,'tuner')
  boulder(frame(18.937,.014,33.191,1.92,1.19),'baby')
  for(let i=0;i<5;i++){
   const f=top(frame(19.13+i*.249,.017,33.09+.087*i+.06*sin(i*4),1.62))
   const glow=mix(lemon,fire,i*.21)
   lid(loop(7,t=>f(.046*cos(t),.057*sin(t),0)),f(0,0,.002),fire,glow)
   for(let j=-1;j<=1;j++)lid(loop(5,t=>f(.04*j+.016*cos(t),.076+.015*sin(t),0)),f(.04*j,.076,.002),sun,glow)
  }
  // Two stocked shelves fitted to the narrow south end of the Ridge screen,
  // south of the Twinmoon window and west of the original yellow bench.
  const K=frame(20.92,0,36,0)
  plate(K,0,1.44,.054,.369,1.337,.065,.077,'#162e33','#426942')
  for(const s of [-1,1])plate(K,s*.357,1.47,.304,.03,1.32,.024,.314,'#1d483c','#669055')
  for(const y of [.55,.97,1.767,2.554]){
   plate(K,0,y,.42,.414,.042,.021,.455,copper,cream)
   quad(K(-.33,y+.042,.409),K(.33,y+.042,.409),K(.33,y+.042,.05),K(-.33,y+.042,.05),'#a06032','#ce7440',dark,dark)
   if(y>.6)for(const x of [-.167,.167])dial(top(K),x,-.225,y-.054,.068,sun,lemon,8)
  }
  function pack(x,y,a,refill=false){
   const f=frame(20.92+x,y,35.775,a),h=refill?.221:.551,w=refill?.099:.15
   const base=refill?'#a82d1a':'#512369',tip=refill?'#ff873c':'#bf54d6'
   const outline=(v,u,d)=>[f(-u,v,d),f(u,v,d),f(u,v,-d),f(-u,v,-d)]
   join(outline(0,w,.113),outline(h,w,.113),base,tip)
   join(outline(h,w,.113),outline(h+.051,w*.88,.023),tip,refill?sun:'#8dd020',true)
   lid(outline(h+.051,w*.88,.023),f(0,h+.052,0),base)
   for(const s of [-1,1])rod(f(s*w*.53,h+.045,0),f(s*w*.48,h+.097,0),.015,cream,4)
   rod(f(-w*.53,h+.097,0),f(w*.53,h+.097,0),.015,cream,4)
   if(refill){
    plate(f,0,.112,.117,.083,.088,.026,.009,'#692035','#b5453a')
    for(const i of [-1,0,1])crystal(f,i*.038,.046,.138,.024,.141-.049*Math.abs(i),i>0?'#ff279f':fire,sun,cream)
    return
   }
   // Lime gusset and three miniature assembly sketches.
   for(const s of [-1,1]){
    const side=(u,v,d)=>f(s*(w+d),v,-s*u)
    quad(side(-.112,0,.001),side(.112,0,.001),side(.112,h,.001),side(-.112,h,.001),'#6f9c17','#bcdb1e','#eeff8c',green)
    for(let i=0;i<3;i++){
     const v=.447-.16*i
     plate(side,0,v,.004,.055,.048,.012,.004,base,tip)
     if(i>0)dial(side,0,v,.008,.029,copper,cream,7,.005)
     if(i<2)tri(side(-.017,v-.064,.006),side(.017,v-.064,.006),side(0,v-.091,.006),base)
     if(i===2)for(const j of [-1,1])rod(side(j*.026,v-.026,.009),side(-j*.026,v+.026,.009),.006,cream,4)
    }
   }
   plate(f,0,.19,.122,.136,.164,.039,.019,gold,cream)
   plate(f,0,.19,.127,.127,.156,.033,.01,dark,'#71304a')
   plate(f,0,.195,.154,.108,.126,.026,.054,iron,steel)
   dial(f,0,.235,.162,.068,dark,iron)
   for(const s of [-1,1]){
    rod(f(s*.055,.18,.177),f(-s*.055,.291,.177),.013,'#695366',5,.013,silver)
    rod(f(s*.006,.124,.162),f(s*.081,.124,.162),.037,steel,8,.038,silver)
   }
   dial(f,0,.234,.193,.026,sun,cream,8)
   // Only the carton has a title. Both words reuse the park's sign cache.
   for(const [line,v] of [['Lava',.494],['Cube',.407]]){
    const [px,py,pz]=f(0,v,.116)
    sign(line,px,FY+py,pz,.269,.079,'#702989',a,cream)
   }
   dial(f,.089,.064,.194,.048,cream,cream)
   dial(f,.089,.064,.202,.04,dark,'#854765')
   for(const s of [-1,1])dial(f,.089+s*.014,.071,.21,.008,lemon,cream,5,.005)
   gem(f(.098,.036,.214),.007,.02,.006,'#14bbca','#c1ffff')
  }
  pack(-.155,1.811,.02);pack(.17,1.811,.278)
  pack(-.15,1.013,.081)
  const tray=frame(21.09,1.018,35.75,.15,.838)
  boulder(tray,'sleep')
  plate(tray,0,.052,.191,.188,.059,.015,.066,'#782553','#dc6496')
  for(let i=-1;i<=1;i++)pack(.217*i,.593,.064,true)
  // Trail map and pack hang on the north return, above the floor and well
  // round the corner from the west-facing doors and their wayfinding.
  const packWall=frame(20.86,0,31.433,Math.PI)
  for(const v of [1.595,2.864]){
   for(const s of [-1,1])rod(packWall(.183*s,v-.219,.067),packWall(0,v,.057),.012,copper,5,.011,gold)
   dial(packWall,0,v,.067,.031,copper,gold)
  }
  plate(packWall,0,2.238,.082,.212,.352,.01,.034,'#e9bc7b','#fff4bf')
  for(const v of [1.885,2.591])rod(packWall(-.253,v,.082),packWall(.253,v,.082),.033,copper,8,.033,cream)
  for(let i=0;i<4;i++){
   const x=.081*cos(i*3.1),v=2.002+i*.148
   if(i)rod(packWall(x,v,.086),packWall(.081*cos((i-1)*3.1),v-.148,.086),.009,copper,4)
   tri(packWall(x-.074,v-.009,.093),packWall(x+.069,v-.009,.093),packWall(x-.012,v+.086,.093),jade,'#60ab69',green)
   dial(packWall,x,v-.024,.098,.019,copper,gold,6,.005)
  }
  plate(packWall,0,1.032,.184,.204,.308,.074,.179,'#223937','#8b9847')
  plate(packWall,0,.925,.223,.169,.118,.042,.063,'#334b38','#7b8d49')
  plate(packWall,0,1.227,.232,.207,.137,.048,.103,'#4f6a33','#a9bb57')
  for(const x of [-.107,.107]){
   plate(packWall,x,1.023,.252,.022,.117,.012,.039,'#9e392a','#ff6c55')
   plate(packWall,x,1.049,.267,.039,.026,.009,.028,copper,cream)
  }
  gem(packWall(0,1.238,.244),.058,.086,.023,copper,lemon)
  finish()
 }
 // Small specimen carrier hung between the existing mine skips. All
 // attachments are on the roof layer, so the cutaway still opens cleanly.
 {
  const {loop,join,lid,tri,rod,gem,finish}=enamel('Sector 13 · crystal gondola','roof')
  const a=.548,u=7.7*sin(a),v=7.7*cos(a)-3.1
  const basket=(x,h,z)=>[17.2+.503*u-.864*v+x,5.58+h,22+.864*u+.503*v+z]
  const tier=(r,h)=>loop(8,t=>basket(r*sin(t),h,r*cos(t)))
  join(tier(.247,-.907),tier(.361,-.609),'#09505a','#2ec4ab',true)
  join(tier(.363,-.628),tier(.363,-.579),'#ab592e','#ffe099',true)
  lid(tier(.247,-.907),basket(0,-.944,0),'#104047')
  lid(tier(.354,-.591),basket(0,-.591,0),'#1c4255')
  for(const s of [-1,1])rod(basket(.282*s,-.602,.102*s),basket(.063*s,-.107,0),.018,'#ce7036',5,.023,'#ffe678')
  for(let i=0;i<5;i++){
   const t=i*2.42
   gem(basket(.18*sin(t),-.557,.18*cos(t)),.119,.184,.11,'#ff560f',i%2?'#fffb92':'#ff9ccc',.054*sin(t))
  }
  for(let i=0;i<7;i++){
   const x=.297+.038*sin(i),h=-.61-.104*i,p=basket(x,h,.188),q=basket(x+.025,h-.13,.218)
   rod(p,q,.014,'#4b6734',4)
   const tip=basket(x+.162*(i%2?1:-1),h-.17,.199)
   tri(p,tip,q,'#608833','#cafd4b','#80b01d')
  }
  finish()
 }

 // ================= WALKING PATH =================
 // A flush lava-rock walkway: dark crust border, a glowing crack layer, basalt column tops set over it with gaps.
 const pts=[[25.6,33.0],[23.4,32.9],[21.2,32.55],[19.5,31.6],[17.9,30.2],[16.9,28.7],[16.85,27.1],[17.4,25.75],[17.2,24.7]]
 const curve=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)))
 const len=curve.getLength(), N=Math.round(len/.42), P=curve.getSpacedPoints(N)
 const VX=17.2,VZ=22.0                                        // volcano centre
 const clear=(x,z)=>Math.hypot(x-CX,z-CZ)>1.35&&Math.hypot(x-VX,z-VZ)>2.55
 // PL-E lift landing (fixpass): the PL-E0/E1 lift doors face west at x 20.6, z 24.6..31.4, the Attic's step-free arrival point. Inside LIFTZ metres of the
 // lift block the path is a flush inlay: no edging rocks, vents, steam puffs or column-top bumps (Opus walkthrough 2, issue 4).
 const LIFTZ=3.2
 const liftD=(x,z)=>Math.hypot(Math.max(20.6-x,0,x-24.2),Math.max(24.6-z,0,z-31.4))
 const flush=(x,z)=>liftD(x,z)<LIFTZ
 for(let i=0;i<N;i++){
  const a=P[i],b=P[i+1],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),th=Math.atan2(dz,dx),mx=(a.x+b.x)/2,mz=(a.z+b.z)/2
  const taper=i<2?.5+i*.25:1
  put('box',mx,FY+.006,mz,l+.04,.012,1.95,'#241e2a',0,th,0)
  put('box',mx,FY+.014,mz,l+.04,.012,1.4,i%2?SEAM:LAVA,0,th,0,true)
  const nx=-dz/l,nz=dx/l
  for(let k=-1;k<=1;k++){                                     // three lanes of column tops
   if(i<2&&k)continue
   const j=i*3+k+1,off=k*.52+(rnd(j)-.5)*.07,sz=(.43+.1*rnd(j+50))*taper,h=flush(mx,mz)?.008:.05+.05*rnd(j+9),fy=flush(mx,mz)?FY+.02:FY    // flat inlay tile near the lift
   put('flute',mx+nx*off+(rnd(j+3)-.5)*.06,fy+h/2,mz+nz*off+(rnd(j+4)-.5)*.06,sz*.5,h,sz*.5,pick(rnd(j+1)>.8?ROCKHI:ROCK,j),0,rnd(j+8)*3,0)
  }
  if(i%3===1)put('seed',mx+nx*(rnd(i)-.5)*.9,FY+.02,mz+nz*(rnd(i)-.5)*.9,.035,.02,.035,CORE,0,0,0,true)   // cinders in the gaps
  for(const s of [-1,1]){                                      // edging rocks + volcanic curb trim & contact shadows
   const j=i*2+(s>0?1:0)
   const cx=mx+nx*s*.96,cz=mz+nz*s*.96
   if(clear(cx,cz)&&!flush(cx,cz)){
    put('box',mx+nx*s*1.04,FY+.005,mz+nz*s*1.04,l+.06,.009,.24,'#180d1f',0,th,0)                // dark floor contact shadow apron
    if(i%2===0){
     put('box',cx,FY+.038,cz,l*.86,.072,.14,i%4?'#311d38':'#422546',0,th,0)                    // faceted obsidian curb trim block
     put('box',cx,FY+.016,cz,l*.74,.018,.155,i%4?SEAM:LAVA,0,th,0,true)                        // warm ember seam beneath curb
    }
   }
   if(i%1===0&&rnd(j+70)>.28){
    const ex=mx+nx*s*(.98+.1*rnd(j)),ez=mz+nz*s*(.98+.1*rnd(j))
    if(!clear(ex,ez)||flush(ex,ez))continue
    const w=.26+.24*rnd(j+11),h=.16+.24*rnd(j+12)
    stone(ex,ez,w,h,w*(.7+.4*rnd(j+13)),pick(rnd(j+14)>.75?ROCKHI:ROCK,j),th+rnd(j)*2)
    if(rnd(j+15)>.72)put('box',ex,FY+h*.78,ez,w*.5,.025,.035,HOT,0,th+rnd(j),0,true)    // a glowing seam on the top
   }
  }
 }
 // Glowing mist puffs low at the path edges, in small clusters.
 const puffs=[]
 for(let i=2;i<N-1;i+=4){
  const a=P[i],b=P[i+1],l=Math.hypot(b.x-a.x,b.z-a.z),nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l,s=(i/4)%2?1:-1
  const ex=a.x+nx*s*1.12,ez=a.z+nz*s*1.12
  if(!clear(ex,ez)||flush(ex,ez))continue
  puffs.push([ex,ez])
  for(let c=0;c<3;c++){
   const r=.13+.1*rnd(i*3+c)
   put('round',ex+(rnd(i+c)-.5)*.4,FY+.14+c*.1+rnd(i+c+7)*.1,ez+(rnd(i+c+20)-.5)*.4,r,r*.62,r,pick(MISTC,i+c),0,0,0,true)
  }
 }
 // Vent chimneys: three low stone cones with a puff of steam and a lit mouth.
 for(const [i,s] of [[6,1],[20,-1],[34,1]]){
  if(i>=N)continue
  const a=P[i],b=P[i+1],l=Math.hypot(b.x-a.x,b.z-a.z),nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l,x=a.x+nx*s*1.25,z=a.z+nz*s*1.25
  if(!clear(x,z)||flush(x,z))continue
  put('flute',x,FY+.17,z,.2,.34,.2,'#2f2935')
  put('post',x,FY+.345,z,.1,.02,.1,LAVA,0,0,0,true)
  for(let c=0;c<3;c++)put('round',x+sin(c*2)*.05,FY+.5+c*.16,z+cos(c*2)*.05,.1+c*.045,.08+c*.03,.1+c*.045,MISTC[c%3],0,0,0,true)
  puffs.push([x,z])
 }
 // Landing and the wayfinding plate at the foot of the volcano.
 // The plate stood at x 19.15, inside the lift landing strip (1.5 m from the PL-E doors); it now stands on the path's west edge.
 const PX=15.7
 sign('Ember Peak',PX,FY+.74,25.4,1.0,.23,'#241a2b',Math.PI,HOT)
 put('box',PX,FY+.01,25.4,1.26,.016,.34,'#1a0f22')
 put('box',PX,FY+.06,25.4,1.14,.09,.24,'#261830');put('box',PX,FY+.11,25.4,1.08,.02,.20,LAVA,0,0,0,true)
 put('box',PX,FY+.34,25.4,1.04,.52,.16,'#34203b');put('box',PX,FY+.61,25.4,1.12,.045,.23,'#a45127')
 for(const sx of [-1,1])put('box',PX+sx*.54,FY+.36,25.4,.045,.56,.19,'#f4a64c')

 // ================= VOLCANO (Ember Peak) =================
 const H=3.1,brass='#f4a64c',glint='#ffe498',bronze='#a45127',wine='#532440',ink='#22142c'
 const {tri,quad,loop,join,lid,gem,rod,mix,shade,finish}=enamel('Ember Peak · split basalt and marble lift')
 const radial=(a,r,h,t=0)=>[VX+r*cos(a)-t*sin(a),h,VZ+r*sin(a)+t*cos(a)]
 const radius=y=>1.83-.428*y
 const count=30,arc=tau/count,angle=k=>-1.085+arc*k
 const streams=new Map([[0,1],[2,.61],[7,.85],[10,.64],[16,1],[21,.78],[25,.87],[28,.54]])
 const strata=[0,.28,.42,.89,1.04,1.56,1.74,2.22,2.35,2.77,2.9,H]
 const shift=(k,j)=>.035*sin(k*1.6+Math.floor((j+1)/2)*2.7)
 const lip=(k,j)=>angle(k)+shift(k,j)
 const height=(k,j)=>strata[j]+(j&&j!==strata.length-1?.08*(rnd(17*k+j)-.5):0)
 const melt=(k,j)=>(streams.get(k)||0)*(.069+.011*cos(k+j*2))
 // Local tangent-up-outward frame and compact faceted prism/crystal helpers (zero extra draw calls).
 const frame=(ox,oy,oz,a)=>(u,v,w)=>[ox+w*cos(a)-u*sin(a),oy+v,oz+w*sin(a)+u*cos(a)]
 function vPrism(pt,u0,v0,w0,su,sv,sw,lo,hi,topCol=hi,botCol=shade(lo,.45)){
  const hu=su/2,hv=sv/2,hw=sw/2
  const p=(du,dv,dw)=>pt(u0+du,v0+dv,w0+dw)
  const b0=p(-hu,-hv,-hw),b1=p(hu,-hv,-hw),b2=p(hu,-hv,hw),b3=p(-hu,-hv,hw)
  const t0=p(-hu,hv,-hw),t1=p(hu,hv,-hw),t2=p(hu,hv,hw),t3=p(-hu,hv,hw)
  quad(b3,b2,t2,t3,lo,shade(lo,.86),hi,shade(hi,1.08))
  quad(b1,b0,t0,t1,shade(lo,.68),shade(lo,.62),shade(hi,.74),shade(hi,.7))
  quad(b2,b1,t1,t2,shade(lo,.82),shade(lo,.72),shade(hi,.92),shade(hi,.82))
  quad(b0,b3,t3,t0,shade(lo,.74),shade(lo,.84),shade(hi,.82),shade(hi,.94))
  quad(t3,t2,t1,t0,topCol,shade(topCol,.9),shade(topCol,.82),shade(topCol,.94))
  quad(b0,b1,b2,b3,botCol,botCol,botCol,botCol)
 }
 function gemShard(a,b,r,lo,mid,hi,n=5){
  const va=new T.Vector3(...a),vb=new T.Vector3(...b),vec=vb.clone().sub(va),dir=vec.clone().normalize()
  const x=new T.Vector3().crossVectors(dir,Math.abs(dir.y)<.94?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize()
  const y=new T.Vector3().crossVectors(x,dir)
  const ring=(t,w)=>{const c=va.clone().addScaledVector(vec,t);return loop(n,u=>c.clone().addScaledVector(x,w*cos(u)).addScaledVector(y,w*sin(u)).toArray())}
  const r1=ring(.26,r),r2=ring(.64,r*.78)
  lid(r1,a,lo,shade(lo,.62));join(r1,r2,mid,hi,true);lid(r2,b,hi,mix(hi,'#fffef0',.45))
 }
 // Each line of basalt flanks a recessed channel. All three strata share the
 // same folded channel edges, even where the basalt sticks out over the flow.
 for(let k=0;k<count;k++){
  const next=(k+1)%count,stoneInk=pick(['#341d3d','#492446','#2d1c3c','#542b56','#432144','#271936'],k+52)
  const bands=[0,3+(k%3),7+(k%2),11]
  for(let l=0;l<3;l++){
   const first=bands[l],last=bands[l+1],lift=.045+rnd(21*k+l)*.115
   const hotL=streams.has(k),hotR=streams.has(next)
   const shoulder=(j,t)=>{
    const y=height(k,j)*(1-t)+height(next,j)*t+(j===11?.2*(rnd(k+7)-.42)+t*.048:0)
    const a=lip(k,j)+melt(k,j),b=angle(k+1)+shift(next,j)-melt(next,j)
    const e=t===0||t===1?-.045:lift*(t===.18?.85:1)+(j===last?.036:0)
    return radial(a+(b-a)*t,radius(y)+e,y)
   }
   const face=j=>[0,.18,.77,1].map(t=>shoulder(j,t))
   let prev=face(first)
   // Dramatic warm lava-bounce underside bevel along overhanging basalt ledges.
   if(l>0){
    const tuck=[0,.18,.77,1].map(t=>{
     const y=height(k,first)*(1-t)+height(next,first)*t-.045
     const a=lip(k,first)+melt(k,first),b=angle(k+1)+shift(next,first)-melt(next,first)
     return radial(a+(b-a)*t,radius(y)-.035,y)
    })
    for(let z=0;z<3;z++){
     const bCol=(hotL||hotR)?'#ff6d1c':'#9a324d'
     quad(tuck[z],tuck[z+1],prev[z+1],prev[z],shade(bCol,.45),shade(bCol,.52),bCol,mix(bCol,'#ffbe48',(hotL||hotR)?.38:.1))
    }
   }
   for(let j=first+1;j<=last;j++){
    const row=face(j),c=shade(stoneInk,.72+l*.28+rnd(k*20+j)*.18)
    for(let z=0;z<3;z++){
     const warm=z===0&&hotL||z===2&&hotR
     const col=warm?mix(c,'#ff5418',.38):shade(c,[.46,1.12,.37][z])
     const low=shade(col,j===first+1?.31:.82),high=j===last?mix(col,'#f85c88',l===2?.28:.12):col
     quad(prev[z],prev[z+1],row[z+1],row[z],low,shade(low,.8),high,shade(high,1.24))
    }
    prev=row
   }
   const peak=radial(angle(k+.5),radius(strata[last])-.15,strata[last]-.028)
   for(let j=0;j<3;j++)tri(prev[j],prev[j+1],peak,shade('#c85478',.48+.4*rnd(k+j)),l===2?'#ff6368':'#8e426c',wine)
  }
  // A dark core closes little gaps at the ledges and the broken crown.
  const base=radial(angle(k),1.75,-.058),rim=radial(angle(k),.44,H)
  quad(base,radial(angle(k+1),1.75,-.058),radial(angle(k+1),.44,H),rim,'#150d20','#180d1e','#482138','#3b1c36')
  if(!streams.has(k))continue
  const heat=['#b41620','#ff5c09','#ffb410','#fff18b','#ffb410','#ff5c09','#bd151c']
  let prev
  for(let j=0;j<strata.length;j++){
   const y=height(k,j),r=radius(y),spark=j%3===1
   const row=[-1,-.79,-.39,0,.39,.79,1].map((t,i)=>radial(lip(k,j)+melt(k,j)*t,r+.012+.045*(1-Math.abs(t)),y))
   if(prev)for(let i=0;i<6;i++)quad(prev[i],prev[i+1],row[i+1],row[i],heat[i],heat[i+1],spark&&i===2?'#ffffc9':heat[i+1],spark&&i===3?'#ffffcf':heat[i])
   prev=row
  }
  const a=lip(k,0),w=.32*streams.get(k)+.035
  const puddle=(r,y)=>loop(9,(t,i)=>radial(a,2.014+cos(t)*r*(.33+.09*rnd(k+i)),y,r*w*sin(t)*(.89+.16*rnd(k+i))))
  join(puddle(1.18,-.052),puddle(.99,.028),'#1e1026','#7c211a',true)   // cooled obsidian splash-crust collar
  join(puddle(1,-.048),puddle(.8,.078),'#c02d19','#ff7809',true)
  join(puddle(.8,.078),puddle(.47,.104),'#ff7e0d','#ffdd31')
  lid(puddle(.47,.104),radial(a,2.014,.132),'#ffe030','#fffee0')
  gem(radial(a,2.14,.095,w*.32),.06,.024,.055,'#26142e','#7d2d34')    // floating cooled basalt islet
  pool(VX+2*cos(a),VZ+2*sin(a),1.24)
 }
 // Terraced cooling caldera rim & recessed blazing molten cauldron at the summit.
 {
  const nRim=18,calR=(r,y)=>loop(nRim,(t,i)=>radial(-1.085+t,r+.03*sin(i*2.3),y))
  join(calR(.55,H-.09),calR(.50,H+.05),'#451f3d','#b53d5e',true)
  join(calR(.50,H+.05),calR(.41,H+.02),'#ff6614','#ffbb28',true)
  join(calR(.41,H+.02),calR(.25,H+.065),'#ff8010','#ffe858')
  lid(calR(.25,H+.065),radial(0,0,H+.105),'#ffea60','#fffce0')
  for(let i=0;i<nRim;i++){
   const a=-1.085+tau*i/nRim
   let nearStream=false
   for(const k of streams.keys()){
    const d=Math.atan2(sin(a-lip(k,11)),cos(a-lip(k,11)))
    if(Math.abs(d)<.14)nearStream=true
   }
   const cragH=nearStream?.07:.16+.12*rnd(i+31),r0=.51+.04*rnd(i+9)
   const baseR=loop(5,u=>radial(a+u*.001,r0+.095*cos(u),H-.06,.105*sin(u)))
   const topR=loop(5,u=>radial(a,r0-.02+.058*cos(u),H+cragH,.062*sin(u)))
   join(baseR,topR,nearStream?'#82232c':'#2c1836',nearStream?'#ff6e1c':'#a83c63',true)
   lid(topR,radial(a,r0-.03,H+cragH+.045),nearStream?'#ff8e24':'#d45276',nearStream?'#ffdf6a':'#692c4d')
   // Warm magma bounce strip along the inner caldera wall facing the molten cauldron.
   const p0=radial(a-.12,.45,H-.01),p1=radial(a+.12,.45,H-.01)
   const q0=radial(a-.1,.47,H+cragH*.75),q1=radial(a+.1,.47,H+cragH*.75)
   quad(p0,p1,q1,q0,'#ff6812','#ff8a1e','#c2333e','#94263b')
  }
  for(let i=0;i<4;i++)gem(radial(i*1.6+.4,.21,H+.095),.068,.028,.052,'#28142f','#8c2934')
 }
 // Stepped hexagonal basalt buttress columns ringing clear pockets at the volcano foot.
 for(const [a,rOff,h,w,tilt] of [
  [-2.10,.06,.78,.22,.16],[-1.95,.14,.52,.19,.12],[-1.78,.18,.38,.17,.08],[-1.36,.08,.74,.21,.15],
  [-1.24,.15,.44,.18,.10],[-.93,.10,.62,.19,.14],[-.82,.16,.38,.16,.09],[.58,.12,.66,.20,.14],
  [.72,.16,.44,.17,.10],[1.26,.10,.72,.21,.14],[1.42,.15,.46,.18,.09],[1.78,.12,.68,.20,.14],
  [2.56,.10,.76,.22,.15],[2.74,.16,.48,.18,.10],[2.98,.12,.60,.19,.12],[3.64,.10,.70,.21,.14],[3.84,.16,.44,.18,.09]
 ]){
  const rr=1.82+rOff,n=6
  const bot=loop(n,u=>radial(a,rr+w*cos(u),-.045,w*sin(u)))
  const mid=loop(n,u=>radial(a,rr-tilt*.4+w*.86*cos(u),h*.78,w*.86*sin(u)))
  const top=loop(n,u=>radial(a,rr-tilt+w*.64*cos(u),h,w*.64*sin(u)))
  join(bot,mid,'#1d1129','#49274c',true)
  join(mid,top,'#562b55','#b84770',true)
  lid(top,radial(a,rr-tilt,h+.04),'#cf5579','#7d335a')
  // Subtle molten crevice sliver at the foot of front-facing buttresses.
  if(a>-2.2&&a<1.0)rod(radial(a,rr+w*.52,.015,-w*.42),radial(a,rr+w*.52,.015,w*.42),.016,'#ff6614',4,.014,'#ffcf48')
 }
 // Broken foot columns and little mineral nests on two projecting crust plates.
 function crystals(a,r,y,s){
  for(let j=-1;j<=1;j++){
   const w=s*(j?.076:.095),h=s*(j?.24:.36),p=radial(a,r,y,j*.132*s)
   const ring=(v,t)=>loop(5,u=>[p[0]+w*cos(u)+t*cos(a+1.4*j),p[1]+v,p[2]+w*sin(u)+t*sin(a+1.4*j)])
   const crown=ring(h*.64,h*.2),tip=radial(a,r+.064*s,y+h,j*.21*s)
   join(ring(0,0),crown,'#075466','#36ffdc',true);lid(crown,tip,'#34ddcf','#e1fff0')
  }
 }
 for(const [a,y,s] of [[-1.68,.12,1.1],[-1.51,1.53,.82],[-.22,2.48,1.05],[.88,.74,.86],[2.72,1.2,1],[-2.64,1.74,1.1]]){
  const r=radius(y)+.085
  for(let j=-1;j<=1;j++){
   gem(radial(a,r,y+.07*s,j*.22*s),.27*s,.16*s,.25*s,'#370f2b',j?'#a53657':'#dc4b61')
   if(y<.2)gem(radial(a,r+.02,.22,j*.28),.36,.36,.36,'#1c1228','#732c55',-.1)
  }
  crystals(a,r-.04,y+.17*s,s)
  rod(radial(a,r+.23,y+.09*s),radial(a,r+.29,y+.1*s),.059*s,bronze,7,.043*s,glint)
 }
 // Both viewing ports follow the rake of the slope. The mechanism faces the
 // original east steps. The lower north port still looks into the hot core.
 function port(a,y,w,h,mechanism){
  const at=(x,v,d)=>radial(a,radius(y+v)+d,y+v,x)
  const rim=(r,d)=>loop(10,t=>at(w*r*cos(t+tau/20),h*r*sin(t+tau/20),d))
  const disc=(x,v,d,r,c,n=10)=>lid(loop(n,t=>at(x+r*cos(t),v+r*sin(t),d)),at(x,v,d),c)
  const boss=(x,v,d,r,c,cap=glint,n=8)=>{
   const circle=(R,D)=>loop(n,t=>at(x+R*cos(t),v+R*sin(t),D))
   join(circle(r,d-.034),circle(r*.88,d),c,cap,true)
   lid(circle(r*.88,d),at(x,v,d+.006),cap,c)
  }
  const bar=(x,y,u,v,d,r,c)=>rod(at(x,y,d),at(u,v,d),r,c,5,r,c)
  join(rim(1,.005),rim(1,.226),ink,bronze,true)
  join(rim(1,.226),rim(.97,.258),bronze,glint,true)
  join(rim(.97,.258),rim(.86,.258),brass,'#ef8c31',true)
  join(rim(.86,.258),rim(.825,.183),bronze,'#552033',true)
  lid(rim(.85,.183),at(0,0,.183),mechanism?'#39172a':'#fd4718',mechanism?'#9d361c':'#ffed6b')
  for(let j=0;j<10;j++){
   const t=(j+.5)*tau/10
   boss(w*.92*cos(t),h*.92*sin(t),.273,.026,bronze,glint,6)
  }
  if(!mechanism){
   for(let j=-1;j<=1;j++)gem(at(j*.15,-.16,.204),.094,.19,.074,'#e54612','#fffe9e',j*.042)
   return
  }
  function gear(x,y,r,n,d,c){
   const ring=(l)=>loop(n*4,(t,i)=>at(x+r*l(i)*cos(t),y+r*l(i)*sin(t),d))
   join(ring(()=>.69),ring(i=>i%4<2?1:.85),bronze,c)
   for(let j=0;j<5;j++){
    const t=j*tau/5
    bar(x,y,x+r*.73*cos(t),y+r*.73*sin(t),d,.015,c)
   }
   boss(x,y,d+.025,.051,bronze,glint)
  }
  gear(-.192,.006,.232,17,.196,'#e08131')
  gear(.198,-.18,.197,14,.208,'#ffc76a')
  gear(.17,.254,.126,9,.207,'#db7841')
  bar(-.23,-.5,.25,.44,.239,.034,'#41212a')
  bar(-.22,-.5,.26,.44,.262,.012,brass)
  for(let i=0;i<5;i++){
   const x=-.288+.092*i,y=-.355+.183*i
   const bowl=(s,h)=>loop(9,t=>at(x+s*cos(t),y+h,.284+s*sin(t)))
   join(bowl(.044,-.057),bowl(.137,.005),'#6d2930','#eb9b54',true)
   join(bowl(.137,.005),bowl(.137,.019),brass,glint)
   gem(at(x,y+.052,.303),.093,.093,.093,'#ff4e00','#ffbd0a')
   gem(at(x-.024,y+.086,.371),.023,.021,.015,'#ffdd64','#fffbc8')
  }
  // Pressure gauge and enamel crank, with a raised ferrule and ribbed grip.
  const gx=.642,gy=.086
  rod(at(gx,gy,.005),at(gx,gy,.214),.20,bronze,16,.204,brass)
  boss(gx,gy,.245,.206,bronze,glint,16);disc(gx,gy,.253,.165,'#fff1b3',18)
  for(let j=0;j<11;j++){
   const t=-.48+j*.41
   bar(gx+.115*cos(t),gy+.115*sin(t),gx+.149*cos(t),gy+.149*sin(t),.257,.009,j<3?'#e02125':wine)
  }
  bar(gx-.038,gy-.02,gx+.1,gy+.078,.274,.012,'#f12b25')
  boss(gx,gy,.291,.03,wine,'#c31f25')
  const cy=-.318
  rod(at(gx,cy,.02),at(gx,cy,.222),.216,'#093146',10,.207,'#2cb7ae')
  boss(gx,cy,.253,.205,'#118a87','#29b8a0',10)
  for(let j=0;j<5;j++)boss(gx+.144*cos(j*tau/5),cy+.144*sin(j*tau/5),.266,.022,bronze,glint,6)
  boss(gx,cy,.301,.097,bronze,glint)
  bar(gx,cy,gx+.188,cy-.112,.317,.034,brass)
  rod(at(gx+.188,cy-.112,.286),at(gx+.188,cy-.112,.512),.055,bronze)
  for(let i=0;i<6;i++)rod(at(gx+.188,cy-.112,.36+i*.042),at(gx+.188,cy-.112,.4+i*.042),.067,'#df5905',9,.061,'#ffb01c')
  // Obsidian hatchling: three independent eyes and a pair of quartz feet.
  for(const s of [-1,1])gem(at(.084+s*.146,-.459,.386),.055,.094,.064,'#147575','#85ffe6',-.024*s)
  gem(at(.084,-.343,.405),.139,.143,.235,'#130e21','#67356f',.012)
  gem(at(.138,-.259,.404),.088,.119,.095,'#331f3f','#b85e99',.035)
  for(let i=-1;i<=1;i++){
   const u=.084+.081*i,v=-.343-.014*i,depth=.559-.011*i
   rod(at(u,v,.459),at(u,v,depth-.002),.042,'#312040',8,.04,'#24132c')
   disc(u,v,depth,.034,'#ffe651');disc(u-.004,v,depth+.004,.019,ink,8)
   disc(u-.01,v+.012,depth+.007,.007,'#fff8ba',5)
  }
 }
 port(-.244,1.395,.527,.628,true)
 port(tau/4,.97,.49,.52,false)
 // Enamelled risers keep both original footprints and tread heights.
 for(const [x,z,d,w,h] of [[1.95,0,1.06,1.56,.565],[2.62,-.05,.5,1.06,.29]]){
  const front=x+d/2
  slab(VX+x,.002,VZ+z,d+.12,.012,w+.12,'#190d20')                    // dark floor contact-shadow skirt
  slab(VX+x,0,VZ+z,d-.052,h-.05,w-.05,'#5e2c50')
  slab(VX+x,h-.052,VZ+z,d,.052,w,'#a95171')
  for(let j=0;j<15;j++){
   const q=VZ+z+(j-7)*(w-.08)/15
   slab(VX+x-.01,h,q,d-.049,.009,(w-.106)/15,j%2?'#753653':'#692d50')
   slab(VX+front-.024,0,q,.004,h-.049,.007,'#321727')
  }
  slab(VX+front-.01,h-.063,VZ+z,.045,.065,w,brass)
  slab(VX+front+.012,h-.018,VZ+z,.005,.009,w,glint,0,true)
  for(const s of [-1,1]){
   const q=VZ+z+s*w*.274
   slab(VX+front-.017,h-.202,q,.032,.115,.253,'#281527')
   slab(VX+front,h-.192,q,.024,.096,.229,bronze)
   slab(VX+front+.014,h-.174,q,.016,.059,.191,'#ffbb39',0,true)
   slab(VX+front+.023,h-.163,q,.005,.035,.161,'#fff5a1',0,true)
   slab(VX+front-.022,h-.066,VZ+z+s*(w*.5-.053),.082,.077,.104,'#ffd077')
   slab(VX+x,h-.062,VZ+z+s*(w*.5+.008),d-.04,.048,.024,bronze)       // beveled bronze side-rail trim
   slab(VX+x,h-.026,VZ+z+s*(w*.5+.016),d-.08,.014,.012,brass)
  }
 }
 // Glowing obsidian, amber & jewel crystal clusters bursting out of carved rocky alcoves.
 function crystalAlcove(a,y,s,cLo,cMid,cHi){
  const r=radius(y)+.03,pt=frame(VX+r*cos(a),y,VZ+r*sin(a),a)
  // Recessed dark obsidian pocket + overhanging basalt brow with warm magma bounce underneath.
  vPrism(pt,0,0,-.06,.48*s,.38*s,.14*s,'#11091a','#21122e','#2d183b','#0c0612')
  vPrism(pt,0,.20*s,.09*s,.56*s,.11*s,.28*s,'#341b3c','#7d335c','#c44d74','#ff6f1c')
  vPrism(pt,0,-.20*s,.07*s,.52*s,.09*s,.24*s,'#241430','#59284f','#963b64','#160c1f')
  for(const sx of [-1,1])vPrism(pt,sx*.25*s,0,.04*s,.10*s,.38*s,.20*s,'#291636','#662d55','#9b3f67','#1a0d24')
  // Glowing molten seam inside the alcove cavity illuminating the overhang.
  vPrism(pt,0,-.12*s,.02*s,.32*s,.04*s,.06*s,'#ff5e0c','#ffdc58','#fff8b0','#ff4800')
  // Bursting multi-spire obsidian-ember and jewel crystal cluster.
  const spires=[
   [0,-.08,.02,0,.18,.34,.068],
   [-.11,-.10,.02,-.24,.10,.26,.050],
   [.12,-.09,.02,.25,.12,.27,.052],
   [-.05,-.12,.04,-.12,-.04,.30,.044],
   [.06,-.11,.04,.16,-.02,.28,.042]
  ]
  for(let i=0;i<spires.length;i++){
   const [u0,v0,w0,u1,v1,w1,rr]=spires[i]
   const obs=i===1||i===4
   gemShard(pt(u0*s,v0*s,w0*s),pt(u1*s,v1*s,w1*s),rr*s,obs?'#1b1029':cLo,obs?'#ff6e14':cMid,obs?'#fff078':cHi,5)
  }
 }
 crystalAlcove(-1.30,1.08,.92,'#5d1b7d','#d444b8','#ffa8f2')         // front-left amethyst & obsidian-ember alcove
 crystalAlcove(-.88,1.44,.86,'#085866','#29e0cc','#b8fff3')          // front-center teal & obsidian-ember alcove
 crystalAlcove(.68,1.22,.88,'#a3162a','#ff6d1c','#ffe86e')           // northeast ruby-amber alcove
 crystalAlcove(2.12,1.32,.92,'#0b5e68','#38f2d4','#d6fff6')          // northwest emerald-obsidian alcove
 // Tiny readable shelf stories: individually crafted fiery alien critters, glowing lava-core eggs,
 // faceted ember-gem prisms, volcanic rock-creature toys, and colorful miniature display placards.
 function critterMagmaPip(pt,u,v,w,sc=1){
  const o=(du,dv,dw)=>pt(u+du*sc,v+dv*sc,w+dw*sc)
  gem(o(0,.078,0),.064*sc,.068*sc,.060*sc,'#d42c12','#ffaa24',.008*sc)                // plump fiery tangerine body
  gem(o(0,.145,.006),.052*sc,.046*sc,.050*sc,'#eb4614','#ffc838',.006*sc)             // expressive round head
  for(const s of [-1,1]){
   gem(o(s*.036,.02,.018),.024*sc,.020*sc,.030*sc,'#26142e','#6a2d54')               // stubby volcanic feet
   gem(o(s*.064,.082,.016),.020*sc,.034*sc,.020*sc,'#c42812','#ff8a1e',s*.012*sc)    // raised cheer arms
   rod(o(s*.028,.178,0),o(s*.056,.225,-.012),.014*sc,'#1f122b',5,.005*sc,'#7a3562')  // curved obsidian horns
   gem(o(s*.021,.152,.048),.015*sc,.017*sc,.010*sc,'#0b7a85','#64fff0')              // bright turquoise-cyan eyes
   gem(o(s*.018,.157,.057),.005*sc,.005*sc,.004*sc,'#ffffff','#ffffff')              // eye catchlights
   gem(o(s*.034,.134,.044),.008*sc,.007*sc,.006*sc,'#ff477e','#ff9ec2')              // rosy cheek gems
  }
  gemShard(o(0,.185,-.006),o(0,.262,-.018),.020*sc,'#ff4a08','#ffae1a','#fff9a6',4)  // blazing flame mohawk crest
  gemShard(o(-.018,.18,-.008),o(-.032,.238,-.024),.014*sc,'#e6340c','#ff8514','#ffe666',4)
  gemShard(o(.018,.18,-.008),o(.032,.238,-.024),.014*sc,'#e6340c','#ff8514','#ffe666',4)
  rod(o(0,.052,-.048),o(.038,.095,-.095),.014*sc,'#e63a10',5,.007*sc,'#ffd940')      // curled ember tail
 }
 function critterCinderPuff(pt,u,v,w,sc=1){
  const o=(du,dv,dw)=>pt(u+du*sc,v+dv*sc,w+dw*sc)
  gem(o(0,.076,0),.066*sc,.070*sc,.062*sc,'#0a6873','#4ffce0',-.006*sc)              // round teal-emerald crystal torso
  gem(o(0,.145,.004),.054*sc,.046*sc,.052*sc,'#0d7f88','#82fff0',-.004*sc)           // cute sprite head
  for(const s of [-1,1]){
   gem(o(s*.034,.018,.014),.022*sc,.018*sc,.028*sc,'#3b1a4a','#9c3d7c')              // plum stubby feet
   gem(o(s*.064,.152,-.004),.034*sc,.020*sc,.016*sc,'#691f6e','#f268b8',s*.015*sc)   // floppy magenta ear-fins
   gem(o(s*.020,.150,.049),.015*sc,.016*sc,.009*sc,'#ff9a14','#fff278')              // warm golden button eyes
   gem(o(s*.019,.150,.057),.008*sc,.009*sc,.005*sc,'#1c1026','#1c1026')              // dark pupils
   gem(o(s*.015,.155,.061),.004*sc,.004*sc,.003*sc,'#ffffff','#ffffff')              // catchlights
  }
  gemShard(o(0,.186,0),o(0,.246,-.008),.018*sc,'#7a228c','#f55ec4','#ffd6f5',4)      // amethyst crown tuft
  gem(o(0,.078,.058),.026*sc,.024*sc,.024*sc,'#ff5408','#fff078')                    // hugged glowing ember pebble
 }
 function toyRockGolem(pt,u,v,w,sc=1){
  const o=(du,dv,dw)=>pt(u+du*sc,v+dv*sc,w+dw*sc)
  vPrism(pt,u,v+.082*sc,w,.124*sc,.105*sc,.092*sc,'#211330','#6e3578','#9a4e9e','#140b20')    // boxy boulder torso
  vPrism(pt,u,v+.172*sc,w+.004*sc,.102*sc,.078*sc,.084*sc,'#2a173d','#85408f','#b860b5','#190e26') // faceted rock head
  // Glowing molten-orange diamond chest core & smiling crack (pure geometric, zero glyphs).
  gem(o(0,.085,.049),.024*sc,.028*sc,.012*sc,'#ff5908','#fff385')
  vPrism(pt,u,v+.148*sc,w+.045*sc,.046*sc,.011*sc,.008*sc,'#ff6a0c','#ffe55c','#fff7a8','#ff4800')
  for(const s of [-1,1]){
   vPrism(pt,u+s*.038*sc,v+.022*sc,w,.042*sc,.044*sc,.052*sc,'#1a0f26','#4d2559')    // sturdy basalt boots
   vPrism(pt,u+s*.084*sc,v+.082*sc,w+.010*sc,.036*sc,.086*sc,.046*sc,'#261538','#783982') // chunky rock arms
   gem(o(s*.024,.180,.045),.014*sc,.015*sc,.010*sc,'#ffb814','#ffff8c')              // glowing lemon-yellow eyes
   gem(o(s*.024,.180,.053),.006*sc,.006*sc,.004*sc,'#21102e','#21102e')
   gemShard(o(s*.034,.208,-.008),o(s*.050,.252,-.018),.015*sc,'#0a5f6b','#3cf5d8','#c8fff4',4) // shoulder/brow crystal horns
  }
 }
 function lavaEgg(pt,u,v,w,sc=1,shellLo='#281433',shellHi='#8f2b52'){
  const o=(du,dv,dw)=>pt(u+du*sc,v+dv*sc,w+dw*sc)
  // Miniature 4-claw bronze nest cradle + cracked glowing lava-core collectible egg.
  rod(o(0,.008,0),o(0,.028,0),.054*sc,bronze,8,.062*sc,brass)
  for(let k=0;k<4;k++){
   const a=k*tau/4+.4
   rod(o(.046*cos(a),.024,.046*sin(a)),o(.058*cos(a),.082,.058*sin(a)),.011*sc,bronze,4,.006*sc,glint)
  }
  gem(o(0,.095,0),.056*sc,.078*sc,.056*sc,'#ff4c06','#fff385')                       // blazing molten inner egg core
  gem(o(0,.072,0),.062*sc,.048*sc,.062*sc,shellLo,shellHi)                           // cracked lower obsidian shell
  gem(o(.008,.142,-.005),.052*sc,.040*sc,.052*sc,shellLo,shellHi,.008*sc)            // tilted upper shell cap
  for(let k=0;k<3;k++){
   const a=(k-1)*.75
   gem(o(.052*sin(a),.106,.052*cos(a)),.016*sc,.020*sc,.014*sc,'#ff7a0c','#fff8a6')  // glowing lava fissure beads
  }
 }
 function emberPrism(pt,u,v,w,sc,lo,mid,hi,tilt=0){
  const o=(du,dv,dw)=>pt(u+du*sc,v+dv*sc,w+dw*sc)
  rod(o(0,.006,0),o(0,.026,0),.044*sc,'#261833',6,.038*sc,bronze)                    // dark iron specimen base
  for(let k=0;k<3;k++){
   const a=k*tau/3+.3
   rod(o(.032*cos(a),.024,.032*sin(a)),o(.038*cos(a),.068,.038*sin(a)),.008*sc,brass,4,.005*sc,glint)
  }
  gemShard(o(0,.024,0),o(tilt*.08,.225,.035),.046*sc,lo,mid,hi,6)
  gemShard(o(-.035,.022,.010),o(-.072+tilt*.04,.138,.038),.026*sc,lo,mid,hi,5)
 }
 function miniPlacard(pt,u,v,w,bgLo,bgHi,emblemCol,kind=0){
  // Miniature brass-bezel tabletop enameled display placard with abstract geometric icon (zero lettering).
  vPrism(pt,u,v+.012,w,.11,.022,.065,'#261530','#592c54',bronze,'#160b1f')
  const p=(du,dv,dw)=>pt(u+du,v+.022+dv,w+dw-dv*.35)                                 // gentle backward easel tilt
  quad(p(-.078,0,.004),p(.078,0,.004),p(.078,.116,.004),p(-.078,.116,.004),bronze,brass,glint,brass)
  quad(p(-.065,.012,.011),p(.065,.012,.011),p(.065,.104,.011),p(-.065,.104,.011),bgLo,bgLo,bgHi,bgHi)
  if(kind===0){                                                                      // geometric volcano peak emblem
   tri(p(-.042,.022,.017),p(.042,.022,.017),p(0,.088,.017),emblemCol,emblemCol,'#fff6b0')
   tri(p(-.016,.056,.019),p(.016,.056,.019),p(0,.092,.019),'#ff6614','#ff6614','#fff9c4')
  }else if(kind===1){                                                                // geometric faceted crystal diamond
   tri(p(-.028,.058,.018),p(.028,.058,.018),p(0,.095,.018),emblemCol,emblemCol,'#ffffff')
   tri(p(-.028,.058,.018),p(0,.020,.018),p(.028,.058,.018),shade(emblemCol,.65),emblemCol,emblemCol)
  }else{                                                                             // geometric glowing egg & twin stars
   tri(p(-.024,.030,.018),p(.024,.030,.018),p(0,.086,.018),'#ff5e0c','#ff9a1c','#fff7a8')
   for(const sx of [-1,1])tri(p(sx*.040,.068,.018),p(sx*.049,.055,.018),p(sx*.031,.055,.018),emblemCol,emblemCol,'#ffffff')
  }
 }
 // Carved stepped volcanic display ledges around the lava-rock base.
 function displayLedge(ox,oy,oz,a,w,d){
  const pt=frame(ox,oy,oz,a)
  // Dark stepped obsidian corbel bracket + warm amber under-bounce + beveled plum deck + brass front lip.
  vPrism(pt,0,-.155,-.04,w*.68,.15,d*.65,'#190e24','#3a1f42','#522a52','#100818')
  vPrism(pt,0,-.065,.02,w*.88,.085,d*.88,'#261533','#5e2c57','#8f3f69','#ff6b18')
  vPrism(pt,0,-.022,.05,w,.052,d,'#3b1e44','#8a3d66','#b5517a','#ff8a24')
  vPrism(pt,0,-.008,.05+d/2+.014,w+.03,.036,.028,bronze,brass,glint,bronze)          // riveted brass front lip
  for(const sx of [-1,0,1])gem(pt(sx*w*.38,-.008,.05+d/2+.030),.013,.013,.010,bronze,glint)
  return pt
 }
 // Ledge A (Front-Left foreground, between lava streams k=0 and k=28).
 {
  const a=-1.30,y=.42,r=radius(y)+.12
  const pt=displayLedge(VX+r*cos(a),y,VZ+r*sin(a),a,.64,.30)
  critterCinderPuff(pt,-.15,.006,.05,.96)
  emberPrism(pt,.06,.006,.04,.95,'#9e122c','#ff5c1a','#ffeb6e',.22)
  miniPlacard(pt,.22,.006,.09,'#0c4f5c','#29c7b8','#ffe866',1)
 }
 // Ledge B (Front-Center stage right between the two hero front lava flows k=0 and k=2).
 {
  const a=-.88,y=.50,r=radius(y)+.12
  const pt=displayLedge(VX+r*cos(a),y,VZ+r*sin(a),a,.68,.30)
  critterMagmaPip(pt,-.16,.006,.05,1.0)
  lavaEgg(pt,.07,.006,.05,1.02,'#261333','#a12e58')
  miniPlacard(pt,.24,.006,.09,'#7d1838','#e6495c','#ffea70',0)
 }
 // Ledge C (South Step-Cheek Curio Shelf hugging the south edge of the upper riser step).
 {
  const pt=displayLedge(19.06,.56,21.14,-1.48,.76,.28)
  toyRockGolem(pt,-.20,.006,.04,.98)
  lavaEgg(pt,.01,.006,.05,.90,'#1c112b','#5e276b')
  emberPrism(pt,.17,.006,.04,.88,'#4f1875','#c844d4','#ffb8f5',-.18)
  miniPlacard(pt,.30,.006,.08,'#421a5c','#9c3fa6','#ffdf66',2)
 }
 // Ledge D (North-Flank Arrival Shelf beside the north viewing port).
 {
  const a=1.95,y=.46,r=radius(y)+.12
  const pt=displayLedge(VX+r*cos(a),y,VZ+r*sin(a),a,.70,.30)
  critterMagmaPip(pt,-.19,.006,.05,.92)
  toyRockGolem(pt,.01,.006,.04,.90)
  lavaEgg(pt,.19,.006,.05,.92,'#0d4a54','#2eb5a8')
  miniPlacard(pt,.30,.006,.09,'#145c52','#34d1a8','#ffea70',1)
 }
 // Ornate volcanic brass & wrought-iron observation lantern posts (strictly outside PL-E lift zone).
 function lanternPost(x,z,aim,h=1.68){
  const pt=frame(x,0,z,aim),fy=Math.hypot(x-VX,z-VZ)<3.4?12.038-FY:.004
  // Dark floor contact shadow apron + stepped octagonal basalt plinth + bronze bolted collar.
  const base=(r,y)=>loop(8,t=>pt(r*sin(t),y,r*cos(t)))
  lid(base(.30,fy),pt(0,fy+.002,0),'#1a0d22','#13081a')
  join(base(.22,12.034-FY),base(.19,.18),'#21122e','#4d2650',true)
  join(base(.19,.18),base(.14,.28),'#522952','#9c4068',true)
  lid(base(.14,.28),pt(0,.30,0),'#b84d72',wine)
  rod(pt(0,.27,0),pt(0,.35,0),.125,bronze,8,.105,brass)
  // Tapered fluted volcanic iron shaft with ornate brass waist collar & diamond spire finial.
  rod(pt(0,.34,0),pt(0,h,0),.064,'#261834',7,.044,'#52325c')
  rod(pt(0,h*.54,0),pt(0,h*.59,0),.078,bronze,8,.078,glint)
  rod(pt(0,h-.04,0),pt(0,h+.04,0),.066,bronze,8,.056,glint)
  gemShard(pt(0,h+.03,0),pt(0,h+.24,0),.048,bronze,brass,glint,6)
  // Curved wrought-iron & brass scroll bracket arm + suspended octagonal brass-cage volcanic lantern.
  const arm=[pt(0,h-.10,.02),pt(0,h+.04,.16),pt(0,h+.08,.30),pt(0,h-.02,.38)]
  for(let i=0;i<arm.length-1;i++)rod(arm[i],arm[i+1],.024,i===1?brass:bronze,5,.020,glint)
  rod(pt(0,h-.32,.03),pt(0,h-.02,.24),.016,bronze,4,.014,brass)       // diagonal scroll brace
  rod(pt(0,h-.02,.38),pt(0,h-.13,.38),.012,brass,5,.012,glint)        // hanger chain link
  // Suspended brass-cage lantern housing a blazing faceted amber-gold ember crystal core.
  const ly=h-.33,lw=.38
  rod(pt(0,ly+.15,lw),pt(0,ly+.20,lw),.125,bronze,8,.032,glint)       // domed bronze lantern hood
  rod(pt(0,ly+.13,lw),pt(0,ly+.155,lw),.136,brass,8,.130,glint)       // upper brass gallery rim
  rod(pt(0,ly-.09,lw),pt(0,ly-.06,lw),.110,bronze,8,.122,brass)       // lower brass saucer
  gemShard(pt(0,ly-.08,lw),pt(0,ly-.18,lw),.036,bronze,brass,glint,6) // bottom pendant drop
  gemShard(pt(0,ly-.06,lw),pt(0,ly+.14,lw),.088,'#ff5a08','#ffb81c','#fff8b0',6) // blazing amber crystal core
  for(let k=0;k<4;k++){                                               // 4 vertical brass lantern cage mullions
   const a=k*tau/4+.4
   rod(pt(.105*sin(a),ly-.06,lw+.105*cos(a)),pt(.118*sin(a),ly+.14,lw+.118*cos(a)),.012,bronze,4,.011,glint)
  }
 }
 lanternPost(VX+2.38*cos(-1.74),VZ+2.38*sin(-1.74),-.35,1.72)        // south-left flank (frames left silhouette of artEmberPeak)
 lanternPost(VX+2.38*cos(-2.45),VZ+2.38*sin(-2.45),.70,1.68)         // west-southwest plaza flank
 lanternPost(16.15,26.05,.15,1.74)                                   // west curb of lava path north of Ember Peak sign
 lanternPost(15.55,28.45,.05,1.74)                                   // west curb of lava path bend (visible right of artEmberPeak)
 // A spray opens out before the plume curls back. The amber tails and crisp
 // bi-pyramidal ember crystals read sharply against the purple coffered ceiling.
 for(let j=0;j<3;j++)put('post',VX,FY+H+.012+j*.035,VZ,.48-j*.114,.054,.48-j*.114,[LAVA,HOT,CORE][j],0,0,0,true)
 for(let j=0;j<12;j++){
  const a=-1.05+j*tau/12+.14*sin(j*3),r0=.34+.10*rnd(j+17),r1=.82+.44*rnd(j+29)
  const y0=H+.16+.12*rnd(j+3),y1=H+.56+.46*rnd(j+7)
  gemShard(radial(a,r0,y0),radial(a,r1,y1),.078+.036*rnd(j+5),'#e0330a','#ff9a14','#fff7a0',5)
 }
 for(let j=0;j<19;j++){
  const a=j*2.4,r=.25+rnd(j+44)*.92,y=H+.2+.62*rnd(91+j),s=.047+.061*rnd(8+j)
  const tip=radial(a,r,y),tail=radial(a,r*.64,y-.22)
  rod(tail,tip,.008,'#ffef54',5,s,'#ff9914')
  gem(tip,s*1.2,s,s*1.2,'#ff5204','#fff649',.042*cos(a))
 }
 for(let j=0;j<33;j++){
  const r=.012+.016*rnd(48+j)
  gem(radial(j*2.1,.51+.89*rnd(j+8),H+.12+1.28*rnd(j+39)),r,r*1.7,r,'#ff7405','#fff49b')
 }
 for(let j=0;j<11;j++){
  const y=H+.27+j*.33,r=.21+.054*j,a=1.51*j
  for(let k=0;k<3;k++){
   const p=radial(a,r*.46,y+.082*k,r*.47*(k-1))
   gem(p,r,r*.79,r*.85,j<4?'#ff8628':'#f5876e',k===0?'#ffe5b0':j<4?'#ffd4d0':'#d9a5e6',.11*cos(a))
  }
 }
 // Bevelled peach flags with baked contact shadows at the foot, steps and plinths,
 // plus vivid amber spill under the outlets.
 const floorY=12.034-FY
 const tile=(x,z,y=0)=>[x,floorY+y,z]
 function ground(x,z){
  const r=Math.hypot(x-VX,z-VZ)
  let c=mix('#3c1830','#dc977c',T.MathUtils.smoothstep(r,1.82,2.88))
  if(r<2.02)c=shade(c,.72)
  for(const k of streams.keys()){
   const a=lip(k,0),d=Math.hypot(x-VX-2.16*cos(a),z-VZ-2.16*sin(a))
   if(d<.88)c=mix(c,'#ffb944',.90*(1-d/.88))
  }
  if(x>18.58&&x<20.18&&Math.abs(z-VZ)<.96)c=shade(c,.54)
  if(Math.hypot(x-(VX+2.38*cos(-1.74)),z-(VZ+2.38*sin(-1.74)))<.48)c=shade(c,.66)
  return c
 }
 for(let i=0;i<6;i++)for(let j=0;j<8;j++){
  const x=14.978+i*.904,z=16.83+j*.94,u=x+.898,v=z+.935
  const pts=[[x,z],[u,z],[u,v],[x,v]],mid=tile(x+.45,z+.47,.003)
  for(let k=0;k<4;k++){
   const a=pts[k],b=pts[(k+1)%4]
   tri(tile(...a),tile(...b),mid,ground(...a),ground(...b),ground(mid[0],mid[2]))
  }
  quad(tile(x,z),tile(u,z),tile(u,z+.012,.001),tile(x,z+.012,.001),'#764352','#91555a','#ffc680','#e9ab82')
 }
 for(const r of [2.613,2.665]){
  let a
  for(let j=0;j<=36;j++){
   const t=-2.52+j*.098,b=[radial(t,r,floorY+.006),radial(t,r+.018,floorY+.006)]
   if(a)quad(...a,b[1],b[0],bronze,glint,brass,bronze)
   a=b
  }
 }
 finish()
 // The suspended twin rails, coffers and lamps hide with the roof on plan
 // cutaways. Everything hangs overhead, including the little loading tower.
 {
  const {quad,tri,loop,join,rod,gem,finish}=enamel('Ember Peak · ore tram','roof')
  for(let i=0;i<9;i++)for(let j=0;j<8;j++){
   const x=-14+i*4,z=10+j*4
   const corners=[[x,7.32,z],[x+4,7.32,z],[x+4,7.32,z+4],[x,7.32,z+4]]
   for(let k=0;k<4;k++){
    const a=corners[k],b=corners[(k+1)%4],c=[x+2,7.57,z+2]
    tri(a,b,c,k%2?'#3c2449':'#2a1c42','#331f41','#19122f')
    if(k<2)rod(a,b,.087,'#352249',4)
   }
  }
  const track=(a,up=0,out=0)=>{
   const u=(7.7+out)*sin(a),v=(7.7+out)*cos(a)-3.1
   return [VX+.503*u-.864*v,5.58+up,VZ+.864*u+.503*v]
  }
  for(const h of [-.145,.145]){
   const rings=Array.from({length:33},(_,i)=>loop(6,t=>track((i-16)*.074,h+.041*cos(t),.047*sin(t))))
   for(let i=1;i<rings.length;i++)join(rings[i-1],rings[i],bronze,'#e28343',true)
   for(let j=-16;j<16;j++)rod(track(.074*j,h-.027,-.033),track(.074*(j+1),h-.027,-.033),.011,glint,3)
  }
  for(let j=-16;j<=16;j+=2){
   const t=j*.074
   rod(track(t,-.155),track(t,.155),.023,brass)
   if(j%4)continue
   for(const s of [-1,1])rod(track(t+s*.042,.155),track(t,.917),.024,brass)
   rod(track(t,.92),track(t,1.93),.031,'#8e5260')
   rod(track(t,.058,.064),track(t,.058,-.085),.154,bronze,10,.151,brass)
   rod(track(t,.058,-.09),track(t,.058,-.127),.093,ink,8,.065,glint)
  }
  for(const a of [-.91,-.544,.36,.785,1.136]){
   const tip=a>1?.69:0
   const cart=(u,v,d)=>track(a+(u*cos(tip)+v*sin(tip))/7.7,v*cos(tip)-u*sin(tip),d-.118)
   const corners=(w,v,d)=>[cart(-w,v,d),cart(w,v,d),cart(w,v,-d),cart(-w,v,-d)]
   join(corners(.346,-.208,.192),corners(.48,.196,.247),'#0c505c','#37c3af',true)
   join(corners(.5,.187,.263),corners(.5,.241,.263),'#387c86','#a2f8d3',true)
   for(let i=0;i<6;i++)gem(cart((i%3-1)*.235,.249+rnd(i)*.08,(i>2?1:-1)*.075),.17,.161,.156,'#ff3a00','#ffdb38')
   for(const s of [-1,1]){
    rod(cart(s*.264,-.195,-.17),cart(s*.264,-.195,-.226),.072,ink,7,.05,brass)
    tri(cart(.038*s,.115,-.251),cart(-.132*s,-.084,-.251),cart(.113*s,-.084,-.251),glint,brass,'#ffbb34')
   }
  }
  // Tower hopper and diagonal ties underneath the tipping skip.
  for(const s of [-1,1]){
   rod(track(1.157+s*.058,-2.07),track(1.157+s*.058,.355),.066,'#8c425c',5)
   for(let i=0;i<2;i++)rod(track(1.157+s*.056,-2.04+i*.56),track(1.157-s*.056,-1.48+i*.56),.029,brass)
  }
  for(const v of [-2.03,-.9])rod(track(1.08,v),track(1.231,v),.139,wine,6,.139,'#d86273')
  for(let i=0;i<5;i++)gem(track(1.17+.006*i,-.386-.097*i,-.106),.086,.091,.081,'#ff5500','#fff02e')
  for(const item of ctx.D.items){
   if(item.l!=='2'||item.k!=='root')continue
   const [x,z]=item.b,a=Math.atan2(z+.18-28,x+.18)
   const p=(u,y)=>[x+.18+u*cos(a),y,z+.18+u*sin(a)]
   rod(p(0,5.8),p(0,7.38),.122,'#563052',7)
   rod(p(0,5.94),p(0,6.08),.168,bronze,7,.206,glint)
   for(const s of [-1,1]){
    rod(p(0,6.06),p(s*1.38,7.36),.068,'#753f5c')
    rod(p(0,4.84),p(s*.829,4.81),.042,brass)
    rod(p(0,4.42),p(s*.65,4.82),.025,bronze)
    rod(p(s*.81,4.81),p(s*.81,4.56),.028,brass)
    rod(p(s*.81,4.56),p(s*.81,4.21),.079,bronze,8,.271,'#773851')
    rod(p(s*.81,4.21),p(s*.81,4.18),.247,'#ff8b38',8,.235,'#fff1ab')
   }
  }
  finish()
 }
 // Fine openwork on the inner edge of the gold lane, clear of the Spring
 // landing. The floating observatory gets small windows and hanging jewels.
 {
  const {rod,gem,tri,finish}=enamel('Ember Peak · lookout')
  const guard=(a,y)=>[14.289*cos(a),y,28+14.289*sin(a)]
  for(let j=0;j<31;j++){
   const t=-1.275+j*.061
   rod(guard(t,1),guard(t+.061,1),.038,bronze,6,.038,glint)
   for(const s of [-1,1]){
    rod(guard(t,.0),guard(t+s*.012,.57),.024,bronze)
    rod(guard(t+s*.012,.57),guard(t+s*.0305,.967),.024,brass)
   }
   gem(guard(t,.59),.068,.147,.069,bronze,glint)
  }
  for(let j=0;j<22;j++){
   const a=tau*j/22,y=15.41+.56*sin(3*a)-FY
   const p=(r,v,t=0)=>[r*cos(a)-t*sin(a),y+v,28+r*sin(a)+t*cos(a)]
   rod(p(6.671,.813),p(6.671,1.366),.126,'#ffb24b',6,.112,'#fff4a7')
   tri(p(6.777,1.36,-.104),p(6.777,1.36,.104),p(6.777,1.49),'#ffe78c')
   rod(p(7.413,.226),p(7.413,.649),.032,brass)
   const t=a+tau/22
   rod(p(7.413,.645),[7.413*cos(t),15.41+.56*sin(3*t)-FY+.645,28+7.413*sin(t)],.035,brass)
   if(j%2===0)gem(p(6.66,-.87),.173,.352,.187,'#ff8316','#ffe048')
  }
  finish()
 }

 // ================= 341-342 BRAMBLEPOP stepping-stone trail (grouped with Mudberry) =================
 // Domed, porous play stones in blue (rings), orange (waves), yellow (nested triangles) and purple (clover), hopping from the Mudberry
 // kids' gate (x 15.4-17.4, z 40.4) south to meet the lava path at its first bend. Group 'bramble2'.
 group('bramble2')
 const BLUE='#2f47c4',ORG='#f0562e',YEL='#f2b92a',PUR='#8a3fc4'
 const tint=(c,f)=>{const col=new T.Color(c);col.offsetHSL(0,0,f);return '#'+col.getHexString()}
 const trail=[[16.35,39.75,BLUE],[16.9,38.95,ORG],[16.3,38.1,YEL],[16.85,37.25,PUR],[16.35,36.4,BLUE],[16.8,35.55,ORG],[16.2,34.7,YEL],[16.7,33.8,PUR],[16.35,32.9,BLUE],[16.9,32.05,ORG]]
 trail.forEach(([x,z,col],i)=>{
  const r=.3+.04*rnd(i+40),h=.17+.02*rnd(i+41),ry=rnd(i+42)*tau
  put('dome',x,FY,z,r,h,r,col,0,ry,0)
  const ring=(f,c2,sy=1)=>put('band',x,FY+h*Math.sqrt(1-f*f)+.01,z,r*f,r*f,1.6,c2,Math.PI/2,0,0)
  if(col===BLUE){for(const f of [.28,.52,.76])ring(f,tint(col,.07))}
  else if(col===ORG){for(const f of [.3,.55,.8])put('band',x+(f-.5)*.06,FY+h*Math.sqrt(1-f*f)+.01,z,r*f,r*f*.8,1.6,tint(col,.07),Math.PI/2,ry,0)}
  else if(col===YEL){
   for(const s of [.55,.32]){const y=FY+h*(1-s*s*.8)+.012;for(let e=0;e<3;e++){const a=e*tau/3+ry,m=s*r*.55
     put('box',x+cos(a+Math.PI/3)*m*.5*1.0+cos(a)*0,y,z+sin(a+Math.PI/3)*m*.5,s*r*1.0,.025,.035,tint(col,.08),0,-(a+Math.PI/3)+Math.PI/2,0)}}
  }else{for(let e=0;e<4;e++){const a=e*tau/4+ry;put('seed',x+cos(a)*r*.3,FY+h*.9,z+sin(a)*r*.3,r*.2,r*.16,r*.2,tint(col,.07))}put('seed',x,FY+h*.97,z,r*.18,r*.1,r*.18,tint(col,.1))}
  for(let p=0;p<7;p++){const a=rnd(i*9+p)*tau,rr=r*(.35+.55*rnd(i*9+p+3));put('seed',x+cos(a)*rr,FY+h*Math.sqrt(Math.max(0,1-(rr/r)**2))*.97,z+sin(a)*rr,.016,.008,.016,tint(col,-.22))}   // pores
 })
 group('volcano2')

 // ================= NIGHT =================
 group('night2')
 pool(CX,CZ,2.8,'255,120,40');pool(CX+1.5,CZ-1.0,1.6,'255,170,60')
 light(CX,FY+BY+2.0,CZ,9.5,8.5,'#ff8830')
 {const [fx,fz]=loc(0,1.35);light(fx,FY+BY+.75,fz,5.0,4.8,'#ff9a4a')}
 column(tx,FY+BY+1.25,tz,.48,.18,2.8,.18,'#ff8e38')
 for(const [x,z] of [[22.9,32.9],[19.4,31.5],[17.1,28.8],[17.3,25.9]])pool(x,z,1.7,'255,110,40')
 light(22.6,FY+.7,32.8,3.5,5);light(17.1,FY+.9,28.5,4.5,6);light(17.4,FY+.9,25.6,3.5,4.5)
 for(const [x,z] of puffs)pool(x,z,.8,'255,150,90')
 pool(VX,VZ,3.4,'255,100,35');pool(VX,VZ+2.1,1.4,'255,170,60')
 pool(18.1,20.4,1.35,'255,155,55')           // warm glow across front volcanic display ledges
 for(const [lx,lz] of [[VX+2.38*cos(-1.74),VZ+2.38*sin(-1.74)],[VX+2.38*cos(-2.45),VZ+2.38*sin(-2.45)],[16.15,26.05],[15.55,28.45]])pool(lx,lz,1.15,'255,175,75')
 light(VX,FY+H+.5,VZ,10,9);light(VX,FY+1.0,VZ+2.0,4.5,4);light(VX+2.1,FY+1.1,VZ,3,4)
 light(VX+2.2*cos(-1.74),FY+1.5,VZ+2.2*sin(-1.74),3.2,4.5,'#ffab48');light(16.15,FY+1.5,26.05,2.8,4.2,'#ffab48')
 column(VX,FY+H,VZ,.55,.2,3.4,.13)
 pool(17.6,36.0,1.4,'160,200,255',FY+.02)    // the Bramblepop trail catches a little moonlight-cool fill

}
