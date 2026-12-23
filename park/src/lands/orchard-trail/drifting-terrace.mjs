// Art Room (#45) seat: art-landscape. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Decisions carried here (coordination/art-room/applied/landscape.md, Products 107-147 and #152):
//   113  Stillgrove Field Cart  -> two full-size hover-pad utility carts at the dock (group Site, like the apron)
//   121-122 Drifting Terrace / tree -> full-size stepped garden landscaping on the Attic plaza (north nook), no Noah's Ark identity
//   129  Plant Room plant       -> the looped strap-leaf plant with amber cups, in a terracotta alcove under a brass arch
//   139  Pod Guard . Seed Duty  -> a nursery table, shield sign and seed sprite (the Pod Guard piece itself is in art-garden.mjs)
//   141  Root to canopy         -> HELD: one labelled placeholder (orange spherical mouth that opens on a hanging detail)
//   152  Yard Solutions         -> tall tree silhouette only, as the focal point of a small seating ring
import * as T from 'three'
import {V,ctx,cos,sin,tau} from '../../core/scene-context.mjs'
// M15 (#150) Drifting Terrace terracotta petal brick cladding (512 albedo + restrained OpenGL +Y normal).
import m15PetalBaseUrl from '../../../assets/materials/drifting-terrace/m15-petal-brick-base-512.webp?inline'
import m15PetalNormUrl from '../../../assets/materials/drifting-terrace/m15-petal-brick-normal-gl-512.webp?inline'
// M15F (#158) Drifting Terrace sage planter tile companion field (256 albedo-only satin glaze).
import m15SageBaseUrl from '../../../assets/materials/drifting-terrace/m15-sage-tile-256.webp?inline'
import {randomAt} from '../../core/random.mjs'
import {requestRedraw} from '../../core/redraw.mjs'

let m15Loader
const m15TexCache=new Map()
function loadM15Tex(url,srgb,wrapS=T.RepeatWrapping,wrapT=T.RepeatWrapping){
 const key=`${url}|${+srgb}|${wrapS}|${wrapT}`
 if(m15TexCache.has(key))return m15TexCache.get(key)
 if(!m15Loader)m15Loader=new T.TextureLoader()
 const t=m15Loader.load(url,requestRedraw)
 t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace
 t.wrapS=wrapS;t.wrapT=wrapT;t.anisotropy=4
 m15TexCache.set(key,t)
 return t
}

const PI=Math.PI, QY=new T.Vector3(0,1,0), QZ=new T.Vector3(0,0,1)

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
  if(k==='RAIL')continue // park/rail.mjs
  const y=ctx.D.stops[k][2], alongX=k!=='RAIL', len=alongX?x1-x0:z1-z0
  const edge=alongX?z1-.17:x1-.17, mid=alongX?(x0+x1)/2:(z0+z1)/2
  put('box',alongX?mid:edge,y+.02,alongX?edge:mid,alongX?len:.34,.04,alongX?.34:len,'#292950')
  for(let u=-len/2+.7;u<len/2-.3;u+=1.4)
   put('box',alongX?mid+u:edge,y+.05,alongX?edge:mid+u,.16,.03,.16,AMBER,0,0,0,true)
 }
 // Local enamel, metal and wood are all one faceted mesh per vehicle. The rings
 // below share a profile for turned parts, without the caps between layers.
 {
  const forest='#125344',pine='#092e32',leaf='#cbe42a',lemon='#fff874',iron='#393449',
        smoke='#1a1729',rim='#ffebd4',silver='#b0b3c4',brass='#ffb735',mint='#90ffca'
  const colors=new Map(),shadePos=[],shadeInk=[]
  function batch(cx,cz,a,base){
   const xyz=[],rgb=[],world=([x,y,z])=>[cx+x*cos(a)-z*sin(a),base+y,cz+x*sin(a)+z*cos(a)]
   function vertex(p,c,k=1){
    const [x,y,z]=world(p)
    if(!colors.has(c))colors.set(c,new T.Color(c))
    const v=colors.get(c)
    xyz.push(x,y,-z);rgb.push(v.r*k,v.g*k,v.b*k)
   }
   function tri(p,q,r,c,d=c,e=d,k=1){
    vertex(p,c,k);vertex(q,d,k);vertex(r,e,k)
   }
   function quad(p,q,r,s,c,d=c,k=1){
    tri(p,q,r,c,c,d,k);tri(p,r,s,c,d,d,k)
   }
   function slab(x,y,z,w,h,d,c,top=c){
    const p=(i,v)=>[x+w*(i%4===0||i%4===3?-.5:.5),y+h*v,z+d*(i%4<2?-.5:.5)]
    for(let i=0;i<4;i++)quad(p(i,-.5),p(i+1,-.5),p(i+1,.5),p(i,.5),c,top,[.96,.84,.61,.72][i])
    for(const v of [-.5,.5])quad(p(0,v),p(1,v),p(2,v),p(3,v),v>0?top:c,v>0?top:c,v>0?1.1:.45)
   }
   function turn(x,y,z,rows,n=8,axis='y'){
    let prev
    for(const [h,w,d,c] of rows){
     const points=Array.from({length:n},(_,i)=>{
      const u=w*cos(i*tau/n),v=d*sin(i*tau/n)
      return axis==='y'?[x+u,y+h,z+v]:axis==='x'?[x+h,y+v,z+u]:[x+u,y+v,z+h]
     })
     if(prev)for(let i=0;i<n;i++){
      const j=(i+1)%n,t=(i+.5)*tau/n,k=.78+.22*cos(t+(axis==='y'?1.8:-1.95))
      if(prev.w)tri(prev.points[i],prev.points[j],points[j],prev.c,prev.c,c,k)
      if(w)tri(prev.points[i],points[j],points[i],prev.c,c,c,k*.97)
     }
     prev={points,c,w}
    }
   }
   const jewel=(x,y,z,w,h,d,c,cap=rim,n=6)=>turn(x,y,z,[[-h,0,0,c],[-h*.15,w,d,c],[h*.55,w*.62,d*.62,cap],[h,0,0,cap]],n)
   // Parallel-transport the section around the actual bend to keep elbows closed.
   function pipe(path,r,c,n=5){
    let u,prev
    const pts=path.map(p=>new T.Vector3(...p))
    pts.forEach((p,j)=>{
     const v=(pts[j+1]||p).clone().sub(pts[j-1]||p).normalize()
     if(!u)u=Math.abs(v.y)<.91?QY:QZ
     const w=new T.Vector3().crossVectors(v,u).normalize()
     u=new T.Vector3().crossVectors(w,v)
     const ring=Array.from({length:n},(_,i)=>p.clone().addScaledVector(u,r*cos(i*tau/n)).addScaledVector(w,r*sin(i*tau/n)))
     if(prev)ring.forEach((pt,i)=>{
      const b=(i+1)%n,f=.76+.28*(pt.y-p.y-.38*(pt.z-p.z))/r
      quad(prev[i].toArray(),prev[b].toArray(),ring[b].toArray(),pt.toArray(),c,c,f)
     })
     prev=ring
    })
   }
   // Alpha falloff preserves the pedestrian paint. The white boundary runs above the pool.
   function shadow(x,y,z,w,d,glow=false){
    function point(t,r,c,alpha){
     const [X,Y,Z]=world([x+r*w*cos(t),y,z+r*d*sin(t)]),v=new T.Color(c)
     shadePos.push(X,Y,-Z);shadeInk.push(v.r,v.g,v.b,alpha)
    }
    for(let i=0;i<14;i++){
     const u=i*tau/14,v=(i+1)*tau/14
     const tint=glow?mint:'#1d1437'
     point(u,0,tint,glow?.93:.76);point(u,.62,tint,glow?.78:.58);point(v,.62,tint,glow?.78:.58)
     point(u,.62,tint,glow?.78:.58);point(u,1,tint,0);point(v,1,tint,0)
     point(u,.62,tint,glow?.78:.58);point(v,1,tint,0);point(v,.62,tint,glow?.78:.58)
    }
   }
   const finish=name=>bake(name,xyz,rgb)
   return {tri,quad,slab,turn,jewel,pipe,shadow,finish,world}
  }
  function bake(name,xyz,rgb,transparent=false){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,transparent?4:3))
   const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent,depthWrite:!transparent}))
   m.name=name;add('Site',m)
  }
  function lift(f,x,s,hero){
   const {turn,quad,pipe,shadow,slab}=f,z=.87*s,n=hero?14:10
   shadow(x,.009,z,.73,.56)
   shadow(x,.014,z,.4,.235,true)
   turn(x,0,z,[[.178,0,0,mint],[.178,.35,.23,mint],[.2,.41,.28,'#43dbbc'],
    [.218,.46,.31,smoke],[.269,.55,.36,iron],[.277,.565,.38,'#cb6622'],[.321,.565,.38,brass],
    [.331,.546,.366,lemon],[.338,.542,.362,smoke],[.405,.455,.31,'#48445b'],
    [.44,.325,.205,'#585568'],[.457,.18,.14,iron],[.457,0,0,smoke]],n)
   slab(x,.479,z,.26,.07,.21,smoke,iron)
   pipe([[x,.48,s*.91],[x,.55,s*.91],[x,.641,s*.74],[x,.65,s*.59]],.112,silver,6)
   slab(x,.52,s*1.005,.126,.036,.018,iron)
   const profile=[[-.5,.568],[-.37,.731],[.355,.731],[.5,.568]]
   for(let j=1;j<4;j++){
    const p=(i,t,d)=>[x+profile[i][0],profile[i][1]+t,s*d]
    quad(p(j-1,.062,.72),p(j,.062,.72),p(j,.062,1.08),p(j-1,.062,1.08),silver,rim)
    quad(p(j-1,-.062,1.08),p(j,-.062,1.08),p(j,.062,1.08),p(j-1,.062,1.08),'#818097',silver)
    quad(p(j-1,-.062,.72),p(j,-.062,.72),p(j,-.062,1.08),p(j-1,-.062,1.08),iron)
   }
   if(hero)for(let j=-5;j<=5;j++){
    const u=x+j*.061,a=j%2?.016:-.016
    for(const v of [.699,.753]){
     const p=(dx,dy)=>[u+dx,v+dy,s*1.083]
     quad(p(-a,-.021),p(.008,0),p(a,.021),p(-.008,0),'#777389',rim)
    }
   }
  }
  function badge(f,x,y,z,r,axis='x',s=1){
   const {turn,pipe,tri,jewel}=f
   turn(x,y,z,[[0,r,r,iron],[s*.025,r,r,silver],[s*.04,.86*r,.86*r,rim],[s*.041,.8*r,.8*r,pine],[s*.043,0,0,smoke]],12,axis)
   const p=(u,v)=>axis==='x'?[x+.045*s,y+r*v,z+r*u]:[x+r*u,y+r*v,z+.045*s]
   pipe([p(0,-.45),p(0,.37)],.057*r,leaf,4)
   for(const side of [-1,0,1]){
    const a=p(.12*side,side?-.14:.12),b=p(.55*side,side?.36:.7)
    const u=.36*side,h=side?.09:.4
    tri(a,p(u-.16,h+.1*side),b,'#66a51c',leaf,lemon)
    tri(a,p(u+.16,h-.1*side),b,leaf,lemon,leaf)
   }
   jewel(...p(0,-.48),.113*r,.175*r,.113*r,'#ff831a',lemon,5)
  }
  function cab(f,hero){
   const {pipe,slab,turn,quad,jewel,tri}=f
   slab(1.16,.757,0,1.23,.053,1.42,iron,smoke)
   slab(1.96,.987,0,.27,.5,1.36,pine,forest)
   slab(2.09,.802,0,.126,.132,1.45,'#6c941f',leaf)
   slab(2.16,.8,0,.012,.023,1.19,rim)
   for(const s of [-1,1]){
    const v=s*.69
    slab(1.92,.986,v,.34,.52,.088,'#79a314',leaf)
    slab(2.135,.807,v,.075,.144,.11,silver,rim)
    turn(2.074,.967,s*.472,[[0,.126,.121,smoke],[.049,.126,.121,iron],[.065,.11,.108,brass],
      [.07,.087,.087,'#d9690e'],[.106,.076,.076,'#ffaf21'],[.121,0,0,'#fff7bb']],10,'x')
    jewel(2.18,1.001,s*.472-.025,.012,.025,.021,'#fffec5','#ffffff',4)
    quad([1.75,1.23,v],[2.095,1.23,v],[2.095,1.345,v*.72],[1.75,1.345,v*.72],leaf,'#f5f957')
    for(const x of [1.751,2.096])tri([x,1.228,v],[x,1.228,v*.72],[x,1.345,v*.72],forest,pine,leaf)
    slab(1.188,.787,v,1.12,.045,.125,iron,silver)
    for(let j=0;j<7;j++)slab(.78+j*.136,.815,v,.054,.012,.078,silver,rim)
   }
   slab(1.93,1.277,0,.343,.127,1.01,forest,leaf)
   slab(1.925,1.35,0,.36,.03,.998,leaf,lemon)
   badge(f,2.09,1.15,0,.185)
   // Upholstery bolsters, gold webbing on spruce backing, and lap latch.
   const yolk='#ffcc12',ochre='#d77612'
   slab(.973,.883,0,.58,.18,.609,smoke,iron)
   slab(.979,.983,0,.619,.07,.66,iron,smoke)
   slab(1.025,1.071,0,.559,.135,.515,ochre,yolk)
   for(let j=0;j<4;j++)slab(.855+j*.126,1.143,0,.114,.024,.48,'#ea9915','#ffdb27')
   slab(.718,1.393,0,.11,.633,.52,ochre,yolk)
   for(let j=0;j<4;j++)slab(.795,1.236+j*.126,0,.08,.116,.423,ochre,yolk)
   for(const s of [-1,1]){
    pipe([[1.306,1.067,s*.257],[1.24,1.097,s*.293],[.823,1.097,s*.29],[.765,1.17,s*.29],[.711,1.61,s*.273],[.723,1.677,s*.215]],.084,yolk,7)
    pipe([[.72,1.66,s*.108],[.7,1.84,s*.108]],.019,silver)
    const belt=[[.708,1.72,.177],[.872,1.679,.176],[.89,1.22,.15],[.967,1.165,.123],[1.136,1.164,.04]]
    for(const [r,l,c] of [[.049,0,pine],[.029,.006,'#ffdc1b']]){
     const p=(j,u)=>{const [x,y,z]=belt[j];return [x+l,y+l,(z+u*r)*s]}
     for(let j=1;j<belt.length;j++)quad(p(j-1,-1),p(j-1,1),p(j,1),p(j,-1),c)
    }
    slab(.903,1.465,s*.165,.031,.083,.09,iron,brass)
    slab(.925,1.465,s*.165,.016,.047,.056,yolk,lemon)
    pipe([[1.52,.772,.15*s],[1.566,.91,s*.15]],.018,iron,4)
    slab(1.533,.909,s*.15,.054,.118,.125,iron,silver)
    for(let j=0;j<3;j++)slab(1.502,.866+j*.037,s*.15,.02,.014,.102,smoke)
   }
   slab(1.136,1.189,0,.117,.054,.135,iron,rim)
   slab(1.136,1.22,0,.043,.012,.086,smoke)
   turn(.7,1.842,0,[[-.12,0,0,ochre],[-.094,.113,.193,ochre],[.071,.115,.193,yolk],[.12,.089,.155,lemon],[.12,0,0,yolk]],8)
   // Raked column and steering wheel. The three spokes share its tilted plane.
   const hub=[1.422,1.489,.109],wheel=t=>[hub[0]+.16*sin(t),hub[1]+.124*sin(t),hub[2]+.194*cos(t)]
   pipe([[1.752,.91,.109],hub],.047,smoke,7)
   pipe(Array.from({length:17},(_,j)=>wheel(j*tau/16)),.025,iron,6)
   for(let i=0;i<3;i++)pipe([hub,wheel(i*tau/3-.27)],.018,silver,4)
   jewel(...hub,.066,.054,.065,smoke,iron)
   turn(1.744,1.348,-.32,[[0,.081,.081,iron],[-.061,.081,.081,smoke],[-.069,.065,.065,silver],[-.071,0,0,rim]],9,'x')
   pipe([[1.665,1.333,-.347],[1.665,1.389,-.29]],.007,'#fc3340',4)
   for(const s of [-1,1]){
    const loop=[[.539,.81],[.528,1.92],[.55,2.09],[.606,2.209],[.72,2.32],[.868,2.366],[1.345,2.366],[1.48,2.319],[1.603,2.211],[1.695,2.061],[1.752,1.858],[1.789,1.25]]
    const path=loop.map(([x,y])=>[x,y,s*.652])
    pipe(path,.055,forest,hero?8:6)
    for(const i of [1,5,6,10]){
     const [x,y,z]=path[i],u=i===5||i===6?.039:0,v=u?0:.039
     pipe([[x-u,y-v,z],[x+u,y+v,z]],.067,silver,7)
     jewel(x,y,z+s*.066,.014,.014,.008,iron,rim,4)
    }
    slab(.532,.931,.65*s,.147,.257,.152,pine,forest)
   }
   for(const x of [.863,1.341])pipe([[x,2.356,-.65],[x,2.356,.65]],.038,pine,6)
  }
  function cargo(f,hero){
   const {slab,pipe,turn,quad,tri,jewel}=f
   const wood='#bc6438',honey='#f9ac57',cord='#ffe635',sea='#12c8b0'
   function handle(x,y,z){
    slab(x,y,z,.306,.097,.034,'#9f531b',brass)
    slab(x,y,z-.02,.243,.06,.023,smoke,iron)
   }
   // The tied chest sits behind a tilted open tray. A second crew returns empty.
   if(!hero){
    slab(-1.427,1.024,0,.822,.548,1.39,wood,honey)
    slab(-1.43,1.38,0,.86,.183,1.43,pine,forest)
    handle(-1.43,1.383,-.723)
    turn(-.32,.75,0,[[0,.37,.37,pine],[.66,.33,.33,sea],[.7,.36,.36,leaf],[.724,.3,.3,forest],[.724,0,0,pine]],9)
    return
   }
   for(const [x,z,w,d,h] of [[-1.483,-.4,.691,.716,1.855],[-1.09,.337,1.205,.702,1.999]]){
    slab(x,(h+.75)/2,z,w,h-.75,d,wood,honey)
    slab(x,h-.124,z,w+.023,.23,d+.036,pine,'#326952')
    slab(x,h+.024,z,w+.035,.07,d+.043,pine,forest)
    handle(x,h-.124,z-d*.5-.036)
    for(const side of [-1,1]){
     slab(x+side*(.5*w-.037),h+.012,z,.097,.102,d+.052,'#a46324',brass)
     jewel(x+side*(.5*w-.037),h+.012,z-d*.5-.029,.019,.019,.012,smoke,rim,4)
    }
   }
   slab(-.789,1.179,-.391,.659,.863,.743,wood,'#934331')
   slab(-.789,1.61,-.391,.695,.142,.768,'#783727',honey)
   handle(-.79,1.606,-.77)
   for(let j=0;j<3;j++){
    const z=-.642+j*.185,y=1.66+j*.082
    slab(-.788,y,z,.646,.124,.199,wood,smoke)
    for(let i=0;i<4;i++)jewel(-1.019+i*.154,y+.073,z,.078,.102,.089,i<2?'#04a5ac':'#fa5752',i<2?mint:'#ffca7c',5)
   }
   for(const x of [-1.116,-.79,-.46]){
    const p=(y,z)=>[x,y,z]
    quad(p(1.636,-.761),p(1.636,-.063),p(1.963,-.063),p(1.733,-.761),'#4a2325',honey)
    pipe([p(1.733,-.76),p(1.963,-.063)],.016,honey,4)
   }
   const strap=[[-.928,1.282],[-.928,1.554],[-.76,1.91],[-.036,1.91],[.034,2.062],[.71,2.062],[.922,1.532],[.922,1.303]]
   for(let j=1;j<strap.length;j++){
    const p=(i,u)=>[-1.694+u,strap[i][1],strap[i][0]]
    quad(p(j-1,-.056),p(j-1,.056),p(j,.056),p(j,-.056),'#f4b211',cord)
   }
   slab(-1.694,1.485,-.946,.143,.157,.06,iron,silver)
   slab(-1.694,1.48,-.983,.107,.076,.019,'#ffb817',lemon)
   slab(-1.694,1.39,-.973,.106,.038,.049,iron,rim)
   // Milk-glaze irrigation tank, offset dosing pump and a hose hung on the pump.
   for(const [x,z,h,c,cap] of [[-.206,-.578,1.728,'#c89562','#fff3d1'],[.152,-.353,1.851,'#c53b1c','#ff9224']]){
    turn(x,0,z,[[.76,.191,.191,c],[h-.072,.196,.196,cap],[h,.117,.117,cap],[h+.023,.112,.112,c],[h+.026,0,0,c]],8)
    turn(x,h,z,[[0,.105,.105,smoke],[.072,.105,.105,silver],[.077,.077,.077,rim],[.08,0,0,iron]],7)
   }
   pipe([[.152,1.912,-.353],[.152,2.001,-.353],[.101,2.034,-.353],[-.02,2.034,-.353],[-.02,2.008,-.353]],.021,brass)
   pipe(Array.from({length:16},(_,i)=>[.162+.128*cos(i*.8),1.55+.18*sin(i*.8),-.526-i*.009]),.026,pine)
   // Open vitrified carrier. Brass hoops and bright bevels imply clear sides
   // while leaving the stems visible without a second transparent material.
   const x=.126,z=.349
   turn(x,0,z,[[.752,.21,.21,forest],[1.522,.218,.218,sea],[1.56,.222,.222,brass],[1.57,0,0,forest]],10)
   for(const y of [1.61,1.865]){
    turn(x,y,z,[[0,.194,.194,brass],[0,.243,.243,'#a55820'],[.041,.243,.243,brass],[.047,.211,.211,lemon]],10)
   }
   for(const s of [-1,1]){
    slab(x+s*.221,1.758,z,.033,.245,.056,brass,rim)
    slab(x+s*.123,1.763,z-.181,.012,.251,.013,sea,'#fffde2')
    for(const l of [0,1]){
     const p=(u,v,d=0)=>[x+u*s*.791-d*.63,v,z+u*s*.63+d*.791]
     const points=[[0,1.56],[.02,1.831],[.052,1.952],[.126,2.026],[.215,2.053],[.279,2.045],[.328,2.006],[.342,1.928],[.303,1.861],[.233,1.847],[.187,1.901],[.195,1.952],[.227,1.967]]
     const at=(i,w)=>{const [u,v]=points[i];return p(l?.856*u:u,v+l*.161+w*.77,w+l*.04)}
     for(let j=1;j<points.length;j++){
      const k=j===points.length-1?.006:.046
      quad(at(j-1,-.046),at(j-1,.046),at(j,k),at(j,-k),'#147044',j<6?'#ace924':'#69bf23',j%2?.82:1.02)
      quad(at(j-1,-.047),at(j-1,-.038),at(j,-k+.009),at(j,-k),leaf,lemon)
     }
     if(!l){
      pipe([p(.226,1.965),p(.239,1.903)],.007,brass,3)
      jewel(...p(.239,1.899),.044,.063,.044,'#e37208',lemon)
     }
    }
   }
   pipe([[x,1.55,z],[x,2.182,z]],.018,'#7ab923')
   turn(x,0,z,[[2.076,0,0,'#9b1254'],[2.17,.09,.089,'#fa1779'],[2.258,.061,.06,'#ff7eb2'],[2.334,0,0,'#ffedef']],6)
   tri([x,2.33,z],[x-.017,2.17,z-.084],[x+.06,2.255,z-.05],'#ffffcd','#ff92c8','#fffdf5')
   pipe([[x,1.86,z-.2],[x,1.93,z-.245],[x+.1,1.77,z-.281]],.008,brass)
   slab(x+.095,1.739,z-.282,.147,.186,.014,'#f2c36f',rim)
   for(const s of [-1,1])tri([x+.093,1.695,z-.292],[x+.095+.044*s,1.783,z-.292],[x+.093,1.753,z-.292],pine,forest,forest)
  }
  function bed(f,s,a,hero){
   const {turn,world,slab,pipe,quad,tri,jewel}=f
   slab(-.751,.951,s*.837,2.409,.472,.079,pine,forest)
   slab(-.75,1.19,s*.842,2.39,.033,.09,pine,'#4a8860')
   for(let i=0;i<3;i++){
    const y=1.251+i*.092
    slab(-.75,y,s*.844,2.34,.086,.064,i===1?'#a75529':'#ad6034',i===1?'#dd8c46':'#efa750')
    if(hero)for(let j=0;j<8;j++){
     const x=-1.89+j*.266,h=y+.045*randomAt(i*8+j)-.025
     tri([x,h,s*.878],[x+.14,h+.013,s*.878],[x+.24,h+.005,s*.878],'#753524',j%2?'#d98132':'#ffb55c','#773925')
    }
   }
   slab(-.75,1.514,s*.84,2.44,.068,.091,pine,forest)
   for(const x of [-1.93,-1.034,-.072,.417]){
    const corner=x< -1.4||x>0
    slab(x,corner?1.151:1.366,s*.858,.077,corner?.772:.377,.094,'#739411',leaf)
    for(const y of [1.482,corner?.823:1.235])jewel(x,y,s*.913,.024,.025,.019,iron,rim,4)
   }
   slab(-.403,.805,s*.895,1.363,.188,.059,smoke,pine)
   sign('STILLGROVE',...world([-.403,.812,s*.928]),1.348,.188,pine,s>0?PI+a:a,'#ffeeda')
   badge(f,.243,1.034,.885*s,.123,'z',s)
   for(const x of [-1.837,.364]){
    pipe([[x,1.154,.92*s],[x-.048,.871,.937*s]],.016,silver,4)
    jewel(x,1.154,.929*s,.029,.029,.026,iron,rim,4)
   }
   slab(-.859,1.047,s*.88,1.859,.229,.048,pine,'#124435')
   // A bent roller bail with tufts, pivoted orange secateurs, and three inset markers.
   const p=(x,y,d=.954)=>[x,y,d*s]
   pipe([p(-1.76,1.071),p(-1.76,.954),p(-1.332,.954),p(-1.332,1.071)],.012,silver,4)
   pipe([p(-1.537,.96),p(-1.572,.841,1.003)],.024,'#45926a',5)
   turn(-1.543,1.064,s*.946,[[-.203,0,0,forest],[-.176,.085,.085,'#6e9815'],[-.047,.095,.095,leaf],
    [.027,.08,.08,'#95bf18'],[.181,.092,.092,leaf],[.191,0,0,'#70971a']],7,'x')
   if(hero)for(let j=0;j<12;j++){
    const x=-1.721+j*.027
    tri(p(x,1.01,1.018),p(x+.019,1.084+randomAt(j)*.077,1.043),p(x+.032,1.022,1.023),'#668308',j%2?leaf:lemon,'#9fca1d')
   }
   for(const k of [-1,1]){
    const point=(x,h)=>p(x,1.056+h*k)
    pipe([point(-1.26,.052),point(-1.2,.065),point(-1.125,.041),point(-1.057,0),point(-.99,-.052),point(-.921,-.067),point(-.87,-.051)],.021,silver,4)
    pipe([point(-1.273,.05),point(-1.201,.066),point(-1.145,.05)],.033,'#ff7516',5)
   }
   jewel(...p(-1.057,1.056,.971),.046,.042,.033,iron,rim)
   for(const x of [-.767,-.62,-.473]){
    turn(x,1.056,s*.913,[[0,.071,.094,smoke],[s*.023,.069,.088,brass],[s*.027,.059,.081,pine],[s*.054,.053,.068,'#cd6411'],[s*.074,0,0,lemon]],8,'z')
    jewel(x-.013,1.03,s*.983,.024,.026,.014,brass,'#ffff90',4)
    jewel(x+.016,1.094,s*.97,.011,.014,.009,rim,'#fffbea',4)
   }
   // Stitched grafting sheath, silver hook blade and binding twine.
   pipe([p(-.22,.931),p(-.278,1.076)],.045,'#a9532a',5)
   pipe([p(-.238,.933,1.002),p(-.295,1.075,1.002)],.006,'#ffba6c',3)
   pipe([p(-.28,1.083),p(-.324,1.148),p(-.383,1.149)],.022,silver,4)
   slab(-.266,1.068,s*.957,.098,.024,.088,brass)
   turn(-.03,1.057,s*.966,[[-.099,0,0,iron],[-.09,.087,.067,brass],[-.072,.064,.057,'#d83d45'],
    [.075,.069,.058,'#ff8064'],[.087,.084,.069,rim],[.091,0,0,brass]],7)
   if(hero)for(let i=0;i<5;i++)pipe([p(-.092,1.0+i*.028,1.011),p(.024,1.012+i*.028,1.018)],.006,'#ffb988',3)
  }
  function fieldCart(x,z,a,y,hero){
   const f=batch(x,z,a,y),{slab,pipe,jewel,shadow}=f
   shadow(0,.005,.08,2.682,1.392)
   slab(-.05,.611,0,3.926,.158,1.488,pine,forest)
   slab(-.039,.708,0,3.934,.076,1.644,forest,pine)
   slab(.459,1.136,0,.068,.796,1.616,pine,forest)
   slab(-1.95,.953,0,.086,.469,1.648,pine,forest)
   for(let j=0;j<3;j++)slab(-1.95,1.239+j*.095,0,.07,.084,1.632,'#ac5529','#f9a751')
   slab(-1.95,1.514,0,.095,.071,1.686,pine,forest)
   for(const s of [-1,1]){
    slab(-.059,.606,.739*s,3.903,.098,.071,'#67931a',leaf)
    slab(-.045,.546,.726*s,3.79,.018,.029,mint)
    for(const x of [-1.303,1.252])lift(f,x,s,hero)
    bed(f,s,a,hero)
    slab(-2.001,.809,.621*s,.042,.103,.202,'#d11738','#ff5943')
    slab(-2.003,.814,.429*s,.046,.066,.113,brass,lemon)
    pipe([[-2.003,.95,.741*s],[-2.003,1.384,.741*s]],.027,silver)
    for(const y of [.98,1.354])slab(-2.011,y,.745*s,.081,.074,.114,iron,rim)
   }
   badge(f,-1.994,1.041,0,.15,'x',-1)
   pipe([[-1.95,.685,0],[-2.32,.685,0]],.041,smoke)
   jewel(-2.313,.698,0,.066,.068,.064,silver)
   cab(f,hero)
   cargo(f,hero)
   f.finish(hero?'Stillgrove · propagation run':'Stillgrove · return run')
  }
  fieldCart(-88,58.7,0,.065,true)
  fieldCart(-105.6,71.2,PI/2+.06,.09,false)
  // A spotter just outside the hazard ring, between two beacons. All three
  // feet remain on the apron, clear of the road and the suspended pallet.
  {
   const f=batch(-86.144,64.612,-.29,.04),{turn,jewel,pipe,slab,quad,tri,shadow}=f
   const plum='#722866',lav='#df64ac',lime='#deff31',orange='#ff791b',jade='#1a9e65'
   shadow(0,.009,0,.643,.368)
   for(const [x,z] of [[-.22,-.114],[.22,-.114],[.03,.219]]){
    turn(x,0,z,[[0,.139,.137,smoke],[.092,.122,.146,plum],[.237,.098,.105,lav]],6)
   }
   turn(0,0,0,[[.116,0,0,smoke],[.18,.34,.265,plum],[.335,.396,.309,'#943780'],
    [.58,.36,.299,lav],[.966,.31,.267,plum],[1.257,.276,.259,lav],[1.308,0,0,lav]],10)
   turn(0,0,0,[[.274,.409,.328,'#5e7913'],[.35,.398,.331,lime],[.68,.395,.334,'#aec617'],
     [.844,.342,.301,lime],[.866,.304,.275,lemon]],10)
   turn(0,0,0,[[.408,.421,.362,'#612637'],[.518,.417,.36,'#9b512c']],10)
   slab(.22,.453,-.285,.169,.186,.114,'#873622','#da7b3a')
   slab(.22,.492,-.356,.178,.073,.035,'#9c502e')
   jewel(.22,.467,-.374,.031,.027,.023,brass)
   for(const s of [-1,1]){
    pipe([[.169*s,.835,-.255],[.222*s,.696,-.27],[.244*s,.519,-.263]],.031,rim,4)
    const x=-.073+.141*s
    jewel(x,1.07,-.244,.126,.132,.068,pine,smoke,7)
    jewel(x,1.071,-.288,.096,.108,.061,'#02dab6',mint,7)
    jewel(x-.031,1.103,-.347,.032,.037,.016,'#fffde9','#fff',5)
    pipe([[x-.103,1.181,-.277],[x,1.219,-.301],[x+.109,1.182,-.257]],.019,plum)
   }
   pipe([[-.126,.93,-.264],[-.079,.94,-.271],[-.027,.924,-.276]],.016,smoke)
   turn(0,0,0,[[1.162,.336,.317,'#b73421'],[1.24,.336,.314,orange],[1.35,.254,.239,'#ff9a25'],[1.379,.131,.139,brass]],10)
   turn(-.091,1.19,-.18,[[-.024,.344,.253,'#a43827'],[.026,.348,.249,orange],[.026,0,0,brass]],9)
   for(const s of [-1,0,1]){
    const tip=[.212*s,1.72-.119*Math.abs(s),.06],root=[s*.054,1.34,0]
    tri(root,[s*.136-.092,1.534,.021],tip,forest,jade,lemon)
    tri(root,[s*.136+.092,1.526,.062],tip,forest,leaf,mint)
   }
   pipe([[-.264,.713,0],[-.478,.852,0],[-.616,1.113,.042]],.088,plum,6)
   jewel(-.619,1.111,.043,.111,.135,.089,jade,leaf)
   pipe([[-.625,1.148,.035],[-.688,1.329,.042]],.039,leaf)
   jewel(-.543,1.126,.029,.071,.058,.065,jade,leaf)
   pipe([[.322,.74,-.162],[.205,.534,-.413],[-.178,.645,-.526]],.098,plum,7)
   jewel(-.158,.646,-.537,.121,.099,.079,jade,leaf)
   const screen=(u,v,d=0)=>[-.267+u-.55*v,.786+v,-.577-.08*v+d]
   quad(screen(-.132,-.153),screen(.132,-.153),screen(.132,.129),screen(-.132,.129),brass,lemon)
   tri(screen(-.132,.129),screen(.132,.129),screen(0,.222),leaf,lemon)
   quad(screen(-.105,-.13,-.01),screen(.105,-.13,-.01),screen(.105,.107,-.01),screen(-.105,.107,-.01),pine,forest)
   for(const s of [-1,1])tri(screen(0,-.093,-.017),screen(s*.085,.059,-.017),screen(.009*s,.026,-.017),mint,leaf,mint)
   f.finish('Stillgrove · freight spotter')
  }
  // Garnish the parked #22 only. The carriage, cable and all three truck
  // assemblies stay with their single source of dimensions in art-crew.
  {
   const f=batch(-93.45,58.45,PI,.115),{slab,turn,shadow,pipe,quad,jewel}=f
   shadow(-.091,.009,0,1.921,.987)
   for(const s of [-1,1]){
    slab(-1.469,.889,.644*s,.056,.721,.038,'#dd6618','#ffc332')
    slab(-.61,2.207,.557*s,.126,.151,.037,iron,silver)
    slab(-.166,2.33,.521*s,1.105,.063,.219,smoke,iron)
    slab(-.159,2.37,.595*s,1.109,.017,.087,silver)
    slab(.603,1.023,.906*s,1.12,.047,.022,'#ef7713','#ffdb45')
   }
   for(let j=0;j<3;j++){
    slab(-1.542,1.123+j*.046,0,.036,.024,.796,smoke,silver)
    slab(-1.549,.829-j*.049,0,.042,.023,.796,smoke,silver)
   }
   // Angled rear glazing reflections kept above the counterweight marks.
   slab(-.619,1.815,0,.009,.842,.918,'#1d243b','#457290')
   for(const dz of [-.24,.064]){
    const p=(y,z)=>[-.627,y,z+dz]
    quad(p(1.432,-.173),p(1.432,-.121),p(2.211,.21),p(2.211,.063),'#283b55','#76acc0')
   }
   turn(-.3,2.729,0,[[-.123,.119,.119,iron],[-.062,.124,.124,'#a7551d'],[.054,.113,.113,brass],[.099,0,0,lemon]],8)
   pipe([[-1.545,.68,.42],[-1.595,.68,.42]],.078,iron,6)
   slab(-2.45,.739,.828,.222,.364,.02,forest,pine)
   for(let i=0;i<3;i++)slab(-2.45,.651+i*.085,.843,.124,.039,.019,mint)
   jewel(-2.45,1.258,.781,.071,.073,.073,'#2ebebc',mint)
   f.finish('Stack Shift · charge bay trim')
  }
  bake('Field carts · reflected lift and contact',shadePos,shadeInk,true)
 }

 // =====================================================================================================================
 // 2. DRIFTING TERRACE (#121-122), the Attic plaza's north nook, x 7.6-13.6, z 47.5-51.95, behind the ridge screen (x 6.8-12.8, z 45).
 //    Three stepped, curving stone terraces (0.5 m a tier) with a zig-zag path of steps, mossy shrubs, grass tufts, walnut niches
 //    and the #122 broad twisted tree on the top bed. The Noah's Ark hull, post and lettering are left behind.
 // =====================================================================================================================
 // Three courses rise by half a metre each. Local y is above the Attic floor.
 group('landscape2');group('nightL2');group('landscape2')
 const ink='#311635',gold='#ffb53b',sun='#fff2a5',green='#0d4949',jade='#29bc94',rose='#ff4585'
 const plus=([x,y,z],[a,b,c])=>[x+a,y+b,z+c]
 const offset=([x,y,z],a,b,c)=>[x+a,y+b,z+c]
 // The instruments, characters and fruit have a local right, up, forward frame.
 const local=([x,y,z],angle=1.09)=>(u,h,d=0)=>[x+cos(angle)*u+sin(angle)*d,y+h,z+sin(angle)*u-cos(angle)*d]
 const xyz=[],rgb=[],paints=new Map()
 function pigment(c,k){
  if(!paints.has(c))paints.set(c,new T.Color(c))
  const v=paints.get(c)
  rgb.push(v.r*k,v.g*k,v.b*k)
 }
 function tri(a,b,c,A,B=A,C=B,f=1){
  for(const p of [a,b,c])xyz.push(p[0],FY+p[1],-p[2])
  pigment(A,f);pigment(B,f);pigment(C,f)
 }
 function quad(a,b,c,d,A,B=A,f=1){
  tri(a,b,c,A,A,B,f);tri(a,c,d,A,B,B,f)
 }
 function facet(p,q,r,s,c,d=c){
  tri(p,q,r,c,d,d,.75);tri(p,r,s,c,d,d)
 }
 // Baked radial shading with a warm rim. Each ring can move and taper independently.
 function loft(rows,n=8,twist=0,palette=null){
  let prev
  rows.forEach(([p,r,d,c],j)=>{
   const ring=Array.from({length:n},(_,i)=>offset(p,r*cos(i*tau/n+twist*j),0,d*sin(i*tau/n+twist*j)))
   if(prev)ring.forEach((a,i)=>{
    const b=(i+1)%n,t=(i+.5)*tau/n+twist*j,shade=.77+.23*cos(t+.85)
    const k=palette?.[i%palette.length],A=k||rows[j-1][3],B=k||c
    if(rows[j-1][1])tri(prev[i],prev[b],ring[b],A,A,B,shade)
    if(r)tri(prev[i],ring[b],a,A,B,B,shade*.96)
   })
   prev=ring
  })
 }
 function gem(p,w,h,d,c,n=7,cap=c){
  if(n<7||Math.max(w,h,d)<.027){
   loft([[offset(p,0,-h,0),0,0,c],[p,w,d,c],[offset(p,0,h,0),0,0,cap]],Math.min(5,n))
   return
  }
  loft([[offset(p,0,-h,0),0,0,ink],[offset(p,0,-h*.42,0),w*.9,d*.9,c],[offset(p,0,h*.35,0),w,d,c],[offset(p,0,h,0),0,0,cap]],n,.12)
 }
 function rod(a,b,r,c,s=r,n=5){
  if(r<.019)n=3
  const v=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
  const u=new T.Vector3().crossVectors(v,Math.abs(v.y)<.9?QY:QZ).normalize()
  const w=new T.Vector3().crossVectors(v,u)
  const at=(p,i,f)=>plus(p,u.clone().multiplyScalar(f*cos(tau*i/n)).addScaledVector(w,f*sin(tau*i/n)).toArray())
  for(let i=0;i<n;i++)quad(at(a,i,r),at(a,i+1,r),at(b,i+1,s),at(b,i,s),c,c,.7+.3*cos(i*tau/n))
 }
 function line(pts,r,c,n=5){
  for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,c,r,n)
 }
 function shade([x,y,z],w,d,c='#502840'){
  for(let i=0;i<10;i++){
   const a=t=>[x+cos(t*tau/10)*w,y,z+sin(t*tau/10)*d]
   tri([x,y,z],a(i),a(i+1),c)
  }
 }
 const block=(x,y,z,w,h,d,c,angle=0,lit=false)=>box(x,FY+y,z,w,h,d,c,0,angle,0,lit)
 const chip=(p,w,h,d,c,angle=0,roll=0,lit=false)=>put('stone',p[0],FY+p[1],p[2],w,h,d,c,0,angle,roll,lit)
 const XW=7.6,XE=13.6, ZS=[48.3,49.4,50.5], BACK=51.85
 const zc=(k,x)=>ZS[k]+.2*sin((x-XW)*.8+k*1.7)
 const gaps=[[8,9.2],[12,13.2],[8.6,9.8]]
 const sand=['#c97054','#d9815a','#e5916a','#c76252','#d8816d','#ed9d76'],caps=['#ffdfac','#ffd0a0','#fff0cd','#ffc091']
 // Raked caps with worn-off corners, warm cream bevel rims, and crisp under-lip shadow ledges.
 function flag(x,y,z,w,h,d,a,top,base='#df8e6c'){
  const p=local([x,y,z],a),u=w/2,v=d/2,r=Math.min(.05,u*.24,v*.24)
  if(h<=.042||z>51.92){
   const corner=j=>[j%4===0||j%4===3?-u:u,j%4<2?v:-v]
   for(let i=0;i<4;i++){
    const [s,t]=corner(i),[b,c]=corner(i+1)
    quad(p(s,-h,t),p(b,-h,c),p(b,0,c),p(s,0,t),base,top,.74)
    quad(p(s,0,t),p(b,0,c),p(b*.93,.02,c*.93),p(s*.93,.02,t*.93),top,'#fff3cf')
    tri(p(0,.02),p(b*.93,.02,c*.93),p(s*.93,.02,t*.93),top,top,top,.93+.07*sin(i))
   }
   return
  }
  const rim=[[-u+r,-v],[u-r,-v],[u,-v+r],[u,v-r],[u-r,v],[-u+r,v],[-u,v-r],[-u,-v+r]]
  rim.forEach(([s,t],i)=>{
   const [b,c]=rim[(i+1)%8]
   const A=p(s,0,t),B=p(b,0,c)
   const C=p(b*.93,.022,c*.93),D=p(s*.93,.022,t*.93)
   quad(p(s,-h,t),p(b,-h,c),B,A,base,top,.62+.2*cos(i*1.9))
   quad(A,B,C,D,top,'#fff4d0',.88+.12*sin(i*1.6))
   tri(p(0,.022),C,D,top,top,top,.96+.04*sin(i*2.2))
   if(h>=.065)quad(p(s*.92,-h-.014,t*.92),p(b*.92,-h-.014,c*.92),p(b,-h,c),p(s,-h,t),'#4e2137','#7b3944',.78)
  })
 }
 function guide(p){
  gem(p,.082,.027,.055,'#ffb72a',6,sun)
  gem(offset(p,0,-.012,0),.064,.022,.044,sun,5,'#ffffff')
 }
 // Sculpted mossy crevice wedge tucked into horizontal masonry seams and coping corners.
 function creviceMoss(p,w,h,d,a=0,tone=0){
  const f=local(p,a)
  const cols=[['#467c32','#8cc638','#d7f04c'],['#1c6e69','#3ac2a8','#88f2d4'],['#6e982c','#b7de3b','#f3f974']][tone%3]
  for(let i=0;i<3;i++){
   const u=(i-1)*w*.34,s=1-.18*Math.abs(i-1)
   gem(f(u,h*.45*s,d*.25),w*.38*s,h*.75*s,d*.65*s,cols[0],5,cols[1])
   tri(f(u-w*.22,h*.35,d*.5),f(u+w*.22,h*.35,d*.5),f(u,h*1.15*s,d*.18),cols[1],cols[2],cols[2])
  }
 }
 // Painted contact shadow strip on the floor or stone coping.
 function shadowStrip(x0,z0,x1,z1,y,w,c='#54273a'){
  const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w
  quad([x0,y,z0],[x1,y,z1],[x1+nx,y,z1+nz],[x0+nx,y,z0+nz],c,'#8b4c57',.88)
 }
 // Flush brass route diamond inlaid into the warm Attic plaza floor (zero walkway obstruction).
 function routeDiamond(x,z,r=.11){
  const y=.009,o=r*1.18
  for(let i=0;i<4;i++){
   const a=i*PI/2,b=a+PI/2
   const A=[x+cos(a)*r,y+.003,z+sin(a)*r],B=[x+cos(b)*r,y+.003,z+sin(b)*r]
   const Ao=[x+cos(a)*o,y,z+sin(a)*o],Bo=[x+cos(b)*o,y,z+sin(b)*o]
   quad(Ao,Bo,B,A,'#5a2d36','#b8712c')
   tri([x,y+.006,z],A,B,i%2?sun:gold,gold,i<2?sun:'#d98c2e')
  }
 }
 // Shallow botanical reflecting pool with beveled stone coping, submerged pebbles and sunlit turquoise-gold facets.
 function waterPool(x0,x1,z0,z1,y){
  const cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0,rim=.075
  // Beveled stone curb framing the shallow basin.
  flag(cx,y+.006,z0,w+rim,.055,rim*1.4,0,caps[2],'#c97352')
  flag(cx,y+.006,z1,w+rim,.055,rim*1.4,0,caps[0],'#c97352')
  flag(x0,y+.006,cz,rim*1.4,.055,d,0,caps[1],'#c97352')
  flag(x1,y+.006,cz,rim*1.4,.055,d,0,caps[3],'#c97352')
  // Deep shaded teal-indigo bed + submerged pebbles.
  const bx0=x0+rim*.5,bx1=x1-rim*.5,bz0=z0+rim*.5,bz1=z1-rim*.5
  quad([bx0,y-.032,bz0],[bx1,y-.032,bz0],[bx1,y-.032,bz1],[bx0,y-.032,bz1],'#0d3b4d','#196678')
  for(let i=0;i<5;i++){
   const px=bx0+(bx1-bx0)*(.18+.64*randomAt(i*13+x0*7)),pz=bz0+(bz1-bz0)*(.18+.64*randomAt(i*19+z0*5))
   gem([px,y-.024,pz],.045+.025*randomAt(i),.016,.038,i%2?'#d69462':'#388c8c',5,'#ffe2a6')
  }
  // Multi-faceted water surface: turquoise shade to luminous aqua with diagonal golden sun shimmer.
  const nx=4,nz=3,wy=y-.006
  for(let ix=0;ix<nx;ix++)for(let iz=0;iz<nz;iz++){
   const u0=bx0+(bx1-bx0)*ix/nx,u1=bx0+(bx1-bx0)*(ix+1)/nx
   const v0=bz0+(bz1-bz0)*iz/nz,v1=bz0+(bz1-bz0)*(iz+1)/nz
   const sunBand=(ix+iz)%3===1
   const cA=sunBand?'#78f0dc':'#1d8f9d',cB=sunBand?'#ffeaa2':'#48d8d0'
   tri([u0,wy,v0],[u1,wy,v0],[u1,wy,v1],cA,cB,sunBand?'#fff6cc':'#6df0e4',.94)
   tri([u0,wy,v0],[u1,wy,v1],[u0,wy,v1],cA,sunBand?'#ffe394':'#2ea9b4',cA,.9)
  }
 }
 // Carved brass-lipped stone weir spilling a faceted cascading water sheet onto the tier below.
 function waterSpill(x,zTop,yTop,zBot,yBot,w){
  // Carved sandstone + brass spill lip.
  flag(x,yTop-.008,zTop+.02,w+.12,.048,.16,0,caps[2],'#b96548')
  quad([x-w*.52,yTop+.012,zTop-.04],[x+w*.52,yTop+.012,zTop-.04],[x+w*.48,yTop+.016,zTop+.06],[x-w*.48,yTop+.016,zTop+.06],gold,sun)
  // Arched faceted water ribbon (4 vertical bands with white foam crest & aqua shimmer).
  const segs=4
  for(let i=0;i<segs;i++){
   const t0=i/segs,t1=(i+1)/segs
   const y0=yTop-(yTop-yBot)*t0*t0,y1=yTop-(yTop-yBot)*t1*t1
   const za=zTop+(zBot-zTop)*t0,zb=zTop+(zBot-zTop)*t1
   const wa=w*(.48+.08*sin(t0*PI)),wb=w*(.48+.08*sin(t1*PI))
   quad([x-wa,y0,za],[x+wa,y0,za],[x+wb,y1,zb],[x-wb,y1,zb],i===0?'#f6fff9':i===segs-1?'#d9fff7':'#52e6de',i%2?'#92f7ed':'#fff8df',.96)
   // Vertical specular streak down center of cascade.
   quad([x-wa*.28,y0,za-.004],[x+wa*.28,y0,za-.004],[x+wb*.24,y1,zb-.004],[x-wb*.24,y1,zb-.004],'#ffffff','#b8fff6',1)
  }
  // Foaming splash ring on the receiving pool surface.
  for(let i=0;i<8;i++){
   const a=i*PI/4,b=a+PI/4,r1=w*.42,r2=w*.78
   tri([x,yBot+.004,zBot],[x+cos(a)*r1,yBot+.005,zBot+sin(a)*r1*.65],[x+cos(b)*r1,yBot+.005,zBot+sin(b)*r1*.65],'#ffffff','#e4fff9','#fff7da')
   quad([x+cos(a)*r1,yBot+.004,zBot+sin(a)*r1*.65],[x+cos(b)*r1,yBot+.004,zBot+sin(b)*r1*.65],[x+cos(b)*r2,yBot+.002,zBot+sin(b)*r2*.65],[x+cos(a)*r2,yBot+.002,zBot+sin(a)*r2*.65],'#b6fbf2','#47d8d2',.85)
  }
 }
 // Bespoke Esper Elfy standing amber garden lantern on a hooked copper-bronze botanical stem.
 function lantern(x,y,z,h=.52,yaw=1.05){
  const f=local([x,y,z],yaw)
  shade([x,y+.005,z],.17,.14,'#472235')
  // Beveled dark-teal & brass plinth foot.
  loft([[0,.11,'#5e2c33'],[.04,.095,green],[.075,.075,gold],[.095,.052,sun]].map(([dy,r,c])=>[f(0,dy),r,r,c]),6)
  // Hooked fluted bronze stem curving gently forward toward the steps/pool.
  line([f(0,.08),f(0,h*.55,-.02),f(0,h*.92,.01),f(0,h*1.04,.08),f(0,h*.94,.16)],.018,'#9d5232',6)
  gem(f(0,h*.55,-.02),.03,.022,.03,gold,6,sun)
  blade(f(0,h*.82,-.01),yaw+PI,.13,.08,.038,jade,'#d7f661',.03)
  // Hanging 6-sided faceted bronze cage + celadon cap + glowing lit amber core.
  const c=f(0,h*.74,.16)
  rod(f(0,h*.94,.16),offset(c,0,.11,0),.008,gold,.008,4)
  loft([[.12,0,gold],[.095,.095,jade],[.07,.125,green],[.055,.11,gold]].map(([dy,r,col])=>[offset(c,0,dy,0),r,r,col]),6)
  loft([[-.085,.075,gold],[-.125,.055,green],[-.155,0,gold]].map(([dy,r,col])=>[offset(c,0,dy,0),r,r,col]),6)
  for(let i=0;i<6;i++){
   const a=i*PI/3,ux=cos(a)*.082,uz=sin(a)*.082
   rod(offset(c,ux,.065,uz),offset(c,ux*.88,-.085,uz*.88),.006,gold,.005,3)
  }
  gem(c,.056,.078,.056,'#ffaa22',6,sun)
  chip(c,.054,.074,.054,AMBER,yaw,0,true)
  chip(offset(c,0,.012,0),.034,.044,.034,sun,yaw+.5,0,true)
 }
 for(let k=0;k<3;k++){
  const height=(k+1)/2,[xa,xb]=gaps[k],xm=(xa+xb)/2
  for(const [left,right] of [[XW,xa],[xb,XE]]){
   const count=Math.ceil((right-left)/.64),w=(right-left)/count
   for(let i=0;i<count;i++){
    const x=left+(i+.5)*w,z=zc(k,x),a=Math.atan2(zc(k,x+w/2)-zc(k,x-w/2),w)
    const p=local([x,height,z],a)
    for(let j=0;j<2;j++){
     const [bx,,bz]=p(j?.012:0,0,0)
     block(bx,height-.407+j*.21,bz,w+.006,.205,.39,sand[(i+2*j+k)%6],a)
    }
    flag(x,height-.018,z,w-.003,.075,.46,a,caps[(i+2*k)%4])
    if(i%2===0)guide(p(0,-.107,.223))
    if((i+k)%2===1)creviceMoss(p((i%3-1)*.11,-.302,.206),.19,.042,.075,a,i+k)
    if((i+k*2)%3===0)creviceMoss(p(w*.34,-.096,.218),.14,.034,.065,a,i+k+1)
   }
  }
  // The fill starts behind the risers, including inside each stair cut.
  for(const [a,b] of [[XW,xa],[xa,xb],[xb,XE]]){
   const n=Math.ceil((b-a)/.64),w=(b-a)/n
   for(let i=0;i<n;i++){
    const x=a+(i+.5)*w,z0=a===xa?zc(k,xm)+.167:zc(k,x),z1=k===2?BACK:zc(k+1,x)+.22
    block(x,(height-.04)/2,(z0+z1)/2,w+.001,height-.04,z1-z0,k===2?'#694336':'#603d43')
   }
  }
  for(let i=0;i<3;i++){
   const z=zc(k,xm)-.68+i*.34,top=height-.5+(i+1)/6
   block(xm,top-.102,z,1.19,.205,.34,'#ce7954')
   flag(xm,top-.018,z,1.195,.045,.343,0,caps[i])
   block(xm,top-.054,z-.174,1.14,.024,.01,gold,0,true)
   for(const dx of [-.535,.535])block(xm+dx,top-.053,z-.181,.056,.025,.012,sun,0,true)
  }
 }
 for(let k=0;k<3;k++){
  const za=[47.96,49.18,50.29][k],zb=[49.18,50.29,52.05][k],h=(k+1)/2
  for(const x of [7.55,13.65]){
   const near=x>10
   for(let j=0;j<=k*2+1;j++){
    let a=za,i=0
    while(a<zb-.01){
     const b=Math.min(zb,a+(i===0&&j%2?.34:.61))
     const n=k===1&&near&&j>=2
     const col=sand[(i+2*j+k)%6],u=x+(near?.201:-.201),y=.247*j
     block(x-(n?.095:0),y+.12,(a+b)/2,n?.21:.4,.239,b-a-.009,n?'#703348':col)
     if(!n&&near&&j<=1&&(i+k)%2===0)creviceMoss([u+.008,y+.012,(a+b)/2],.16,.032,.05,PI/2,i+j+k)
     a=b;i++
    }
   }
   const count=Math.ceil((zb-za)/.52),d=(zb-za)/count
   for(let i=0;i<count;i++)flag(x,h-.018,za+d*(i+.5),.46,.072,d-.006,0,caps[(i+k)%4])
  }
 }
 // Grounded painted floor contact shadows along the east and south terrace masonry footings + inlaid brass route diamonds.
 shadowStrip(13.86,47.92,13.86,52.08,.006,.34,'#4d2236')
 shadowStrip(13.86,48.02,7.55,48.02,.006,-.32,'#4d2236')
 for(let i=0;i<6;i++)routeDiamond(14.38,47.42+i*.86,.105)
 for(let i=0;i<4;i++)routeDiamond(15.22,48.12+i*.94,.11)
 for(let i=0;i<5;i++)routeDiamond(10.65+i*.78,46.12,.095)
 for(let i=0;i<10;i++){
  const x=XW+.3+i*.6
  for(let j=0;j<5;j++)block(x+(j%2?.065:0),j*.285+.14,BACK,.595,.28,.38,sand[(i+j*3)%6])
  flag(x,1.482,BACK,.595,.079,.42,0,caps[i%4])
 }
 // M15 (#150) Drifting Terrace terracotta petal brick cladding (+1 draw call in landscape2).
 // Unwraps the curved/stepped planter base strictly by cumulative physical arc length along U (zero end-stretching)
 // and physical height along V (TILE_H=0.814m -> 2 exact brick courses per 0.407m riser). The closed outer perimeter
 // join (U=0 === U=N) sits strictly at the rear Northwest corner (7.348, 52.044), 171.6 deg away from artPlazaTerrace
 // camera [16.5, 13.7, 47.4]. Preserves all coping rims, stair cuts, fruit alcove, STILLGROVE plaque, flora & train.
 {
  const TILE_H=.814
  const dzc=(k,x)=>.16*cos((x-XW)*.8+k*1.7)
  const southFront=(k,x,d=.199)=>{
   const dz=dzc(k,x),l=Math.hypot(1,dz),tx=1/l,tz=dz/l
   return [x+tz*d,zc(k,x)-tx*d,tz,tx]
  }
  const outerSegs=[]
  const pushFlat=(arr,[x0,z0],[x1,z1],y0,y1,emit=true)=>{
   const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz)
   const nx=dz/l,nz=dx/l // Three.js outward normal for CCW plan polyline
   arr.push([x0,z0,nx,nz,x1,z1,nx,nz,y0,y1,emit])
  }
  const pushCurve=(arr,k,x0,x1,n,y0,y1,emit=true)=>{
   const pts=Array.from({length:n+1},(_,i)=>southFront(k,x0+(x1-x0)*i/n))
   for(let i=0;i<n;i++){
    const a=pts[i],b=pts[i+1]
    arr.push([a[0],a[1],a[2],a[3],b[0],b[1],b[2],b[3],y0,y1,emit])
   }
  }
  // Closed CCW outer perimeter starting & closing at the rear Northwest corner (7.348, 52.044).
  pushFlat(outerSegs,[7.348,52.044],[7.348,50.290],0,1.410)
  pushFlat(outerSegs,[7.348,50.290],[7.348,49.180],0,.910)
  pushFlat(outerSegs,[7.348,49.180],[7.348,47.957],0,.410)
  const swJoin=southFront(0,7.755)
  pushFlat(outerSegs,[7.348,47.957],[7.755,47.957],0,.407)
  pushFlat(outerSegs,[7.755,47.957],[swJoin[0],swJoin[1]],0,.407)
  pushCurve(outerSegs,0,7.755,8.0,3,0,.407,true)
  pushCurve(outerSegs,0,8.0,9.2,8,0,.407,false) // advance arc length across Tier 0 stair cut
  pushCurve(outerSegs,0,9.2,13.6,32,0,.407,true)
  const seEnd=southFront(0,13.6)
  pushFlat(outerSegs,[seEnd[0],seEnd[1]],[13.852,47.957],0,.407)
  pushFlat(outerSegs,[13.852,47.957],[13.852,49.180],0,.410)
  pushFlat(outerSegs,[13.852,49.180],[13.852,50.290],0,.494) // stops cleanly below 3-fruit alcove (y>=0.51)
  pushFlat(outerSegs,[13.852,50.290],[13.852,52.044],0,1.410) // 5mm clear behind STILLGROVE plaque (x>=13.857)
  pushFlat(outerSegs,[13.852,52.044],[7.348,52.044],0,1.403)
  let L_outer=0
  for(const s of outerSegs)L_outer+=Math.hypot(s[4]-s[0],s[5]-s[1])
  const N_outer=Math.round(L_outer/TILE_H),TILE_W=L_outer/N_outer
  const pPos=[],pNrm=[],pUv=[]
  const emitRun=(segs,vBase=0)=>{
   let sAcc=0
   for(const [x0,z0,nx0,nz0,x1,z1,nx1,nz1,y0,y1,emit] of segs){
    const ds=Math.hypot(x1-x0,z1-z0)
    const u0=sAcc/TILE_W,u1=(sAcc+ds)/TILE_W
    sAcc+=ds
    if(!emit)continue
    const v0=(y0-vBase)/TILE_H,v1=(y1-vBase)/TILE_H
    // Front-facing CCW quads in Three.js (x, FY+y, -z) with analytical outward normals.
    pPos.push(
     x0,FY+y0,-z0, x1,FY+y0,-z1, x1,FY+y1,-z1,
     x0,FY+y0,-z0, x1,FY+y1,-z1, x0,FY+y1,-z0
    )
    pNrm.push(
     nx0,0,nz0, nx1,0,nz1, nx1,0,nz1,
     nx0,0,nz0, nx1,0,nz1, nx0,0,nz0
    )
    pUv.push(
     u0,v0, u1,v0, u1,v1,
     u0,v0, u1,v1, u0,v1
    )
   }
  }
  emitRun(outerSegs,0)
  const pGeo=new T.BufferGeometry()
  pGeo.setAttribute('position',new T.Float32BufferAttribute(pPos,3))
  pGeo.setAttribute('normal',new T.Float32BufferAttribute(pNrm,3))
  pGeo.setAttribute('uv',new T.Float32BufferAttribute(pUv,2))
  const pMat=new T.MeshStandardMaterial({
   color:'#e8dcd4',
   map:loadM15Tex(m15PetalBaseUrl,true),
   normalMap:loadM15Tex(m15PetalNormUrl,false),
   normalScale:new T.Vector2(.5,.5),
   roughness:.88,metalness:0,
   emissive:'#ffe8d0',emissiveIntensity:.38
  })
  pMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
  pMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
  const petalMesh=new T.Mesh(pGeo,pMat)
  petalMesh.name='Drifting Terrace · terracotta petal brick'
  add('landscape2',petalMesh)

  // M15F (#158) Drifting Terrace sage planter tile companion field (+1 draw call in landscape2).
  // Pairs receding satin-glazed vertical sage finger tiles (256px albedo-only, 8x2 power-of-2 col lock)
  // behind the M15 terracotta petal brick foreground: upper Tier 1 & Tier 2 curved risers (exact physical
  // arc length along U, TILE_W=0.36187m / TILE_H=0.407m -> 2 exact tile rows, zero end-stretching) plus
  // the backlit 3-fruit east alcove backing (preserving warm amber vertex backlight, fruits & signage).
  const SAGE_H=.407,SAGE_W=.36187
  const sPos=[],sNrm=[],sUv=[],sCol=[]
  const cBot=new T.Color(),cTop=new T.Color()
  const emitSageRun=(segs,vBase,botHex,topHex)=>{
   cBot.set(botHex);cTop.set(topHex)
   let sAcc=0
   for(const [x0,z0,nx0,nz0,x1,z1,nx1,nz1,y0,y1,emit] of segs){
    const ds=Math.hypot(x1-x0,z1-z0)
    const u0=sAcc/SAGE_W,u1=(sAcc+ds)/SAGE_W
    sAcc+=ds
    if(!emit)continue
    const v0=(y0-vBase)/SAGE_H,v1=(y1-vBase)/SAGE_H
    sPos.push(
     x0,FY+y0,-z0, x1,FY+y0,-z1, x1,FY+y1,-z1,
     x0,FY+y0,-z0, x1,FY+y1,-z1, x0,FY+y1,-z0
    )
    sNrm.push(
     nx0,0,nz0, nx1,0,nz1, nx1,0,nz1,
     nx0,0,nz0, nx1,0,nz1, nx0,0,nz0
    )
    sUv.push(
     u0,v0, u1,v0, u1,v1,
     u0,v0, u1,v1, u0,v1
    )
    sCol.push(
     cBot.r,cBot.g,cBot.b, cBot.r,cBot.g,cBot.b, cTop.r,cTop.g,cTop.b,
     cBot.r,cBot.g,cBot.b, cTop.r,cTop.g,cTop.b, cTop.r,cTop.g,cTop.b
    )
   }
  }
  const t1Segs=[]
  pushCurve(t1Segs,1,7.6,12.0,32,.50,.907,true)
  pushCurve(t1Segs,1,12.0,13.2,8,.50,.907,false)
  pushCurve(t1Segs,1,13.2,13.6,4,.50,.907,true)
  emitSageRun(t1Segs,.50,'#ffffff','#dbd3ca') // subtle under-coping ambient lip shade
  const t2Segs=[]
  pushCurve(t2Segs,2,7.6,8.6,8,1.00,1.407,true)
  pushCurve(t2Segs,2,8.6,9.8,8,1.00,1.407,false)
  pushCurve(t2Segs,2,9.8,13.6,28,1.00,1.407,true)
  emitSageRun(t2Segs,1.00,'#ffffff','#dbd3ca')
  // Backlit 3-fruit east alcove back wall (x=13.662, strictly behind the 3 fruits at x=13.779).
  const alcSegs=[]
  pushFlat(alcSegs,[13.662,49.19],[13.662,50.28],.51,.955,true)
  emitSageRun(alcSegs,.51,'#8f6a64','#ffe8b8') // preserves overhead amber backlight gradient
  const sGeo=new T.BufferGeometry()
  sGeo.setAttribute('position',new T.Float32BufferAttribute(sPos,3))
  sGeo.setAttribute('normal',new T.Float32BufferAttribute(sNrm,3))
  sGeo.setAttribute('uv',new T.Float32BufferAttribute(sUv,2))
  sGeo.setAttribute('color',new T.Float32BufferAttribute(sCol,3))
  const sMat=new T.MeshStandardMaterial({
   color:'#f0ece4',
   map:loadM15Tex(m15SageBaseUrl,true),
   roughness:.42,metalness:0,
   vertexColors:true,
   emissive:'#ffe6c8',emissiveIntensity:.34
  })
  sMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
  sMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
  const sageMesh=new T.Mesh(sGeo,sMat)
  sageMesh.name='Drifting Terrace · sage planter tile'
  add('landscape2',sageMesh)
 }
 for(const [k,a,b,z] of [[0,8.6,12.58,48.9],[1,9.15,12.65,49.98],[2,9.2,10.03,51.02]]){
  const n=Math.round((b-a)/.45)
  for(let i=0;i<=n;i++){
   const x=a+(b-a)*i/n
   if(k<2&&x>gaps[k+1][0]&&x<gaps[k+1][1])continue
   const overPool=(k===0&&x>10.65&&x<11.72)||(k===1&&x>10.68&&x<11.82)
   flag(x,(k+1)*.5-(overPool?-.006:.018),z+.05*sin(i*1.3),.448,.055,.49,.06*sin(i),caps[(i+k)%4])
  }
 }
 // Three-tier shallow reflecting pools & cascading water steps descending diagonally from the twisted tree's skylight.
 waterPool(10.96,11.66,50.34,50.68,1.50)
 waterSpill(11.30,50.34,1.49,50.14,.99,.24)
 waterPool(10.74,11.76,49.42,50.22,1.00)
 waterSpill(11.24,49.42,.99,49.18,.49,.26)
 waterPool(10.72,11.64,48.36,49.18,.50)
 waterSpill(10.88,48.36,.49,48.14,.15,.20)
 // Ground-level stone catch basin (clear of Plant Room tiles x>=11.2 and Tier 0 stairs x<=9.2).
 block(10.83,.061,47.98,.72,.122,.48,sand[1])
 shade([10.83,.005,47.98],.44,.32,'#492134')
 waterPool(10.50,11.16,47.76,48.20,.16)
 creviceMoss([10.52,.17,47.78],.18,.045,.08,.4,0)
 creviceMoss([11.15,.17,47.82],.16,.042,.08,-.3,1)
 // Four glowing amber botanical garden lanterns framing the terrace corners, stairs and reflecting cascade.
 lantern(13.52,.50,48.16,.48,.92)
 lantern(11.96,1.00,49.48,.52,1.15)
 lantern(9.56,1.50,50.62,.56,.85)
 lantern(10.18,0,47.82,.64,1.02)
 glow(11.24,FY+.55,48.82,1.55)
 glow(13.52,FY+.65,48.16,1.15)
 // Three miniature fruit in the recessed east return, warmly backlit inside an amber-glowing carved stone alcove.
 // (Back wall at x=13.662 is clad in M15F sage planter tile above with warm amber vertex backlight.)
 quad([13.662,.955,49.19],[13.662,.955,50.28],[13.86,.955,50.28],[13.86,.955,49.19],'#ffdc7a','#fff5be',1)
 quad([13.662,.51,49.19],[13.86,.51,49.19],[13.86,.955,49.19],[13.662,.955,49.19],'#6d2c3a','#e08a42',.92)
 quad([13.662,.51,50.28],[13.662,.955,50.28],[13.86,.955,50.28],[13.86,.51,50.28],'#6d2c3a','#e08a42',.92)
 block(13.73,.944,49.735,.12,.024,1.04,gold,0,true)
 for(let i=0;i<3;i++){
  const z=49.375+i*.356,c=['#c4589f','#ffbb15','#ff493f'][i],edge=['#732953','#cc6812','#ac1734'][i]
  const row=[[.53,0],[.553,.083],[.631,.12],[.713,.1],[.797,.045],[.85,0]]
  block(13.78,.514,z,.28,.045,.329,'#ed9260')
  shade([13.779,.538,z],.13,.13,'#582136')
  loft(row.map(([h,r])=>[[13.779,h,z],r,r,c]),16,0,[edge,c,c,c])
  for(let j=0;j<8;j++){
   const p=(h,r)=>[13.779+cos(j*PI/4)*r,h,z+sin(j*PI/4)*r]
   for(let q=1;q<row.length-1;q++)rod(p(...row[q]),p(...row[q+1]),.006,edge,.004,3)
  }
  rod([13.779,.845,z],[13.785,.872,z],.009,gold,.005,4)
  guide([13.785,.904,z])
 }
 // Cast enamel shield. The crest is modelled in relief, as is the bevel round the plate.
 const plaque=local([13.857,.836,51.18],PI/2)
 const rim=[[-.757,.307],[-.56,.403],[-.25,.468],[.25,.468],[.56,.403],[.757,.307],[.757,-.282],[.38,-.428],[0,-.559],[-.38,-.428],[-.757,-.282]]
 for(let i=0;i<rim.length;i++){
  const [a,b]=rim[i],[c,d]=rim[(i+1)%rim.length]
  const point=(u,h)=>plaque(u*.951,h*.929,.044)
  quad(plaque(a,b),plaque(c,d),point(c,d),point(a,b),'#ac572b',gold)
  tri(plaque(0,0,.044),point(a,b),point(c,d),'#123639','#115049','#10433f')
 }
 for(const s of [-1,1])for(const t of [-1,1])gem(plaque(.678*s,.236*t,.057),.025,.025,.025,gold,5,sun)
 for(const s of [-1,0,1]){
  const p=t=>plaque(.144*s*sin(t/2)+.054*sin(t),-.353+(.19-.095*Math.abs(s))*sin(t/2)-.034*s*sin(t),.067)
  line(Array.from({length:11},(_,i)=>p(i*tau/10)),.011,gold,4)
 }
 gem(plaque(0,-.399,.067),.025,.047,.023,gold,7,sun)
 {
  const cv=document.createElement('canvas');cv.width=512;cv.height=144
  const a=cv.getContext('2d')
  a.textBaseline='middle';a.textAlign='center'
  for(const shadow of [true,false]){
   a.fillStyle=shadow?'#361922':'#ffedba'
   a.font='bold 56px serif'
   ;[...'STILLGROVE'].forEach((ch,i)=>{
    const f=i-4.5;a.save();a.translate(256+f*47,34+f*f*1.47+(shadow?5:0));a.rotate(f*.061)
    a.fillText(ch,0,0,47);a.restore()
   })
   a.font='bold 47px serif';a.fillText('Drifting Terrace',256,shadow?116:112,455)
  }
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  const m=new T.Mesh(new T.PlaneGeometry(1.346,.426),new T.MeshBasicMaterial({map:t,alphaTest:.36,side:T.DoubleSide}))
  m.position.copy(V(13.911,FY+.932,51.18));m.rotation.y=PI/2;add('landscape2',m)
 }
 put('stone',7.95,FY+.3,47.55,.5,.38,.34,STONE[2]);put('box',7.95,FY+.42,47.37,.6,.5,.06,STONE[0])
 sign('Drifting Terrace',7.95,FY+.46,47.33,.58,.3,'#e6d8bb',0,'#33503a')
 // Faceted leaves are folded up the midrib. The underside picks up the violet light below the canopy.
 function blade(p,a,l,rise,w,c,tip,arch=.12){
  const f=local(p,a),k=rise*.52+arch
  const r=f(l*.46,k+.15*w),t=f(l,rise),L=f(l*.48,k,-w),R=f(l*.48,k,w)
  tri(p,L,r,green,c,tip);tri(p,r,R,ink,c,c);tri(L,r,t,c,tip,tip);tri(r,R,t,c,c,tip,.77)
  const v=f(.44*l,k-.35*w)
  tri(p,L,v,ink,c,green,.63);tri(p,v,R,ink,green,c,.83)
  tri(L,v,t,c,ink,tip,.86);tri(v,R,t,green,c,tip,.62)
 }
 function curl(p,dir,w,h,breadth,beads=false){
  const f=local(p,dir),pairs=[[0,0],[.25,.09],[.61,.14],[.86,.23],[1,.42],[.98,.66],[.84,.85],[.61,.99],[.36,.99],[.14,.86],[.024,.66],[-.028,.42],[0,0]]
  // Twist each fluted strap through the opening, showing its broad face along the guest sightline.
  const at=(i,j)=>{
   const [u,v]=pairs[i],a=pairs[(i+11)%12],b=pairs[(i+1)%12]
   const angle=Math.atan2((b[1]-a[1])*h,(b[0]-a[0])*w)
   const t=j/4-1,q=breadth*(.46+.54*sin(i*PI/12))
   const roll=.44+.29*sin(i*tau/12),r=t*q*sin(roll)+(.018+.005*cos(j*PI))*(1-t*t)
   return f(w*u-r*sin(angle),h*v+r*cos(angle),q*t*cos(roll)+.095*w*sin(i*tau/12))
  }
  for(let i=1;i<=12;i++)for(let j=0;j<8;j++){
   const tint=k=>k<4?'#cadb66':k<8?'#69a95e':'#207668'
   const rim=j===0||j===7
   quad(at(i-1,j),at(i-1,j+1),at(i,j+1),at(i,j),rim?'#ffd777':tint(i-1),rim?'#ffe492':tint(i),j%2?.72:1)
  }
  if(beads)for(const [i,s] of [[1,.039],[2,.069],[3,.05]]){
   const q=offset(at(i,4),0,s,0)
   gem(q,s,s,s,'#ff9216',7,sun);chip(offset(q,s*.83,s*.4,-s*.2),s*.24,s*.26,s*.2,sun,0,0,true)
  }
 }
 // Two fluted ribbons of copper bark bow wide around an open almond skylight before exchanging sides into arched bough windows.
 const tree=local([11.2,1.46,51],1.02)
 shade(tree(0,.015,0),.95,.75,'#4b2334')
 const bark=['#963f35','#d46542','#ff9d62','#ad4933','#6d2c40','#501e36','#bd5641','#f28755','#712d44','#4c1e34','#c55645','#e67b4d']
 for(const s of [-1,1]){
  const trunk=[[0,.18,.08,.44],[.28,.16,.10,.36],[.64,.24,.10,.27],[1.04,.52,.07,.22],[1.42,.58,.02,.20],[1.78,.42,-.04,.185],[2.12,.10,-.08,.175],[2.42,-.18,-.09,.16],[2.86,-.48,-.07,.13],[3.42,-.62,-.16,.085],[3.72,-.80,-.22,0]]
  loft(trunk.map(([h,u,d,r])=>[tree(s*u,h,d*s),r,r,ink]),12,.26*s,bark)
  // Flared sculptural root buttresses gripping the upper terrace stone and spring basin.
  for(let i=0;i<3;i++){
   const a=(i-1)*.84+(s===1?.38:PI+.38)
   loft([[-.01,.82,.155],[.10,.66,.15],[.28,.43,.165],[.68,.12,.175]].map(([h,r,w])=>[tree(r*cos(a),h,r*.74*sin(a)),w,w,'#cb6641']),6,.2,['#6f2d3e','#e87c4b','#a0433b'])
  }
  // Polished brass graft rings accenting the spiraling almond window and upper crossover.
  for(const idx of s>0?[4,6]:[3,7]){
   const [h,u,d,r]=trunk[idx]
   const band=q=>[tree(s*(u-q*.42),h+q,s*d),r+.028,r+.028,gold]
   loft([band(-.048),band(.012),[...band(.044).slice(0,3),sun]],12,.03)
  }
 }
 // Graceful arched sculptural boughs sweep outward from the twisted knot, leaving wide sky sightlines between lobes.
 const leaves=[['#087d71','#b5ed61'],['#21648b','#58dec5'],['#25875b','#f3fb64'],['#423264','#9658af'],['#057c93','#73ee93']]
 const fans=[
  [-1.92,2.92,.26,1.14], // far left-lower shelf
  [1.72,3.18,-.32,1.08], // far right-lower shelf (stays south of z=54)
  [-.72,3.18,1.05,.96],  // left-front mid shelf
  [.72,3.62,-.96,1.18],  // right-back high shelf
  [.06,4.28,.08,1.38],   // lifted central crown arch (opens sculptural sky window beneath!)
  [-1.34,3.88,-.42,1.12],// upper left canopy shelf
  [1.36,4.08,.36,1.16],  // upper right canopy shelf
  [-.22,4.78,.02,.92],   // crown crest
  [-.95,3.45,1.55,.88],  // low front-left shelf, fills the gap over the steps
  [.5,4.5,.9,1.0],       // high front shelf
  [1.15,3.5,.65,.82],    // right front shelf, stays clear of the train side
  [-1.6,4.3,.4,.9]       // far-left upper shelf
 ]
 fans.forEach(([u,h,d,r],i)=>{
  const rootU=Math.sign(u||1)*.18,rootH=h>3.7?2.55:2.18
  const p0=tree(rootU,rootH,d*.18)
  const p1=tree(u*.44,rootH+(h-rootH)*.42+.18,d*.48)
  const p2=tree(u*.76,h-.16,d*.78)
  const a=tree(u,h,d)
  rod(p0,p1,.142,'#8d3e38',.105,7)
  rod(p1,p2,.108,'#b7583e',.074,6)
  rod(p2,a,.076,'#d16f48',.044,5)
  for(let j=0;j<8;j++){
   const angle=j*tau/8+i*1.95
   blade(offset(a,0,.068*(j%3),0),angle,r*(.86+.3*randomAt(i*6+j)),r*(.14-.38*randomAt(i*7+j)),.405*r,...leaves[(j+i*4)%5],r*.34)
  }
 })
 // Four iconic ribbed spiral curl loops framing the outer wind-swept canopy silhouette.
 curl(tree(-2.08,2.96,.36),1.02+PI,.98,.74,.29)
 curl(tree(-1.32,2.86,.88),1.26+PI,.52,.49,.17)
 curl(tree(1.88,3.24,-.28),1.11,.85,.62,.24)
 curl(tree(-.92,3.96,-.36),1.02+PI,.62,.52,.19)
 function pendant(p,d,kind){
  const f=local(p),q=f(0,-d)
  line([p,f(.095,-.047),f(.072,-.143),f(0,-.19),q],.015,gold,4)
  for(let i=0;i<3;i++)gem(f(0,-.22-(d-.22)*i/3),.032,.044,.032,i===1?jade:gold,4,sun)
  const a=local(q)
  if(kind===0){
   // Little stepped islands of schist in a green saucer.
   loft([[-.188,0,gold],[-.146,.135,green],[-.03,.301,jade],[0,.319,gold],[.011,.316,sun],[.034,.24,'#779d36'],[.095,.135,'#ccdf54'],[.096,0,'#addc44']].map(([y,r,c])=>[a(0,y),r,r,c]),10)
   for(const s of [-1,1])line([a(0,.25),a(.275*s,.041),a(.298*s,.002)],.009,gold,3)
   line([a(-.067,.056),a(-.104,.161),a(.027,.25),a(-.014,.352)],.023,'#84413b')
   for(const [x,y] of [[-.017,.34],[.09,.235],[-.152,.213]])gem(a(x,y),.117,.071,.095,'#98c53a',6,'#ffef6a')
  }else{
   const b=kind===2?.29:.211
   gem(a(0,-.237),.125,.214,.124,'#ffad39',7,sun)
   gem(a(.008,-.255,.103),.088,.136,.078,rose,7,'#fff1ac')
   chip(a(.01,-.24,.12),.042,.056,.038,sun,0,0,true)
   for(const s of [-1,1]){
    const arc=[[0,0],[.15,-.16],[b,-.279],[b*.88,-.411],[kind===2?b*1.15:.04,-.498]]
    for(let j=1;j<arc.length;j++){
     const pt=(i,u)=>a((arc[i][0]+.032*Math.abs(u))*s,arc[i][1],u*(i===0?.026:.136))
     for(const u of [-1,1])quad(pt(j-1,u),pt(j-1,0),pt(j,0),pt(j,u),j===1?green:jade,j===4?'#cefc47':green,u<0?.7:1)
     rod(pt(j-1,1),pt(j,1),.008,gold,.008,3)
    }
   }
  }
  for(const s of [-1,0,1]){
   const y=kind?-.406:-.142
   const v=a(s*.09,y-.155-.055*(s===0))
   rod(a(s*.044,y),v,.006,gold,.003,3);gem(v,.022,.039,.022,gold,5,sun)
  }
 }
 // Hang living seed gardens along the outer branch arcs with wide breathing room around the central skylight window.
 for(const [i,u,h,d,drop,kind] of [[0,-2.08,2.82,.34,.60,1],[0,-1.38,2.84,.72,1.12,2],[0,-1.76,2.68,-.42,1.18,0],[2,-.82,3.04,1.12,.68,0],[1,1.16,3.02,-.16,1.32,0],[1,1.98,3.12,-.42,.68,1],[6,2.04,3.62,.14,.92,0]]){
  const anchor=tree(u,h,d)
  rod(tree(...fans[i]),anchor,.045,'#b36537',.024)
  pendant(anchor,drop,kind)
 }
 glow(11.2,FY+1.55,50.8,2.1)
 // Plant Room #129. A locking foot with brass clasp, painted mountain band on fired clay and glowing amber dew-loops.
 const pot=local([12.35,0,47.1],1.44)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)block(11.5+i*.6,.015,46.45+j*.6,.588,.03,.588,['#cb704d','#aa443a','#df8659'][(i+j)%3])
 shade(pot(0,.032),.74,.62,'#5e2630')
 loft([[.034,.38,'#873733'],[.054,.443,'#ca762c'],[.115,.443,gold],[.138,.416,green],[.28,.537,'#136963'],[.29,.541,'#af3540'],[.471,.517,'#e86240'],[.505,.536,'#ff9256'],[.551,.522,'#e65835'],[.56,.469,'#ff9661'],[.485,.452,'#712932'],[.505,0,'#522939']].map(([y,r,c])=>[pot(0,y),r,r,c]),20)
 // Sculpted triangular brass locking clasp on the camera-facing foot collar.
 {
  const c0=pot(0,.038,.455),cL=pot(-.105,.128,.455),cR=pot(.105,.128,.455),cM=pot(0,.095,.495)
  tri(c0,cL,cM,'#b56522',gold,sun);tri(c0,cM,cR,'#9c501c',sun,gold);tri(cL,cR,cM,gold,sun,'#fff6c8')
  gem(pot(0,.088,.502),.024,.024,.016,ink,5,gold)
 }
 for(let i=0;i<20;i++){
  const p=(j,e)=>pot(.545*cos(j*tau/20),.306+.07*(j%2)+e,.545*sin(j*tau/20))
  quad(p(i,0),p(i+1,0),p(i+1,.038),p(i,.038),'#ffb163','#fff3cd')
  const a=i*2.4,r=.12+.282*randomAt(i)
  chip(pot(cos(a)*r,.512,sin(a)*r),.073,.045,.068,sand[i%6],a)
 }
 for(const [u,h,d,phi,w,v,b,beads] of [[-.08,.974,.005,4.59,.5,.59,.168,true],[.033,1.41,-.052,1.34,.54,.765,.198,true],[.15,.89,.18,1.47,.492,.509,.16,true]]){
  const p=pot(u,h,d)
  line([pot(0,.495),pot(.014,.705),p],.043,'#c9822f',7)
  loft([-.05,.025].map(q=>[offset(p,0,q,0),.068,.068,q>0?sun:gold]),9)
  curl(p,phi,w,v,b,beads)
 }
 const drip=pot(.486,.862,.191)
 rod(pot(.486,.963,.191),drip,.009,gold,.004,3)
 gem(drip,.036,.064,.036,'#ff8511',7,sun)
 // Hoop follows the existing two anchor points. It stays behind the leaves from the east.
 const hoop=local([11.89,0,47.04],.885)
 const arc=Array.from({length:17},(_,i)=>hoop(.95*cos(i*PI/16),1.72+.98*sin(i*PI/16)))
 line([hoop(.95,.18),...arc,hoop(-.95,.18)],.032,'#ffbc40',7)
 const inner=Array.from({length:17},(_,i)=>hoop(.895*cos(i*PI/16),1.72+.913*sin(i*PI/16)))
 line([hoop(.895,.25),...inner,hoop(-.895,.25)],.012,'#d4863b',5)
 for(const i of [0,4,8,12,16])rod(inner[i],arc[i],.016,gold,.024,5)
 for(const i of [6,8,10]){
  const a=i*PI/16,x=.895*cos(a),y=1.72+.913*sin(a),l=i===8?.27:.13
  rod(inner[i],hoop(x,y-l),.006,gold,.004,4)
  gem(hoop(x,y-l),.035,.062,.035,'#ff952a',6,sun)
 }
 for(const i of [2,5,8,11,14])gem(arc[i],.06,.061,.056,'#df8233',6,sun)
 for(const s of [-1,1]){
  shade(hoop(.95*s,.031),.2,.17,'#552330')
  loft([[.03,.132,'#633233'],[.256,.086,'#a85328'],[.264,.099,gold],[.31,.099,sun],[.313,0,gold]].map(([h,r,c])=>[hoop(.95*s,h),r,r,c]),8)
 }
 glow(12.35,FY+.04,47.1,1.1)
 // The first seed. Heads and hands are tilted towards the petal trail.
 function eye(f,u,y,d,r,border='#fcfbd8',pupil=ink,du=0){
  gem(f(u,y,d),r,r*1.08,r*.78,border,8,'#ffffff')
  gem(f(u+du,y+.12*r,d+.54*r),r*.74,r*.9,r*.57,pupil,7,'#313568')
  chip(f(u+du-.21*r,y+.55*r,d+1.05*r),.22*r,.25*r,.21*r,'#fffbea',0,0,true)
 }
 function bean(p,a,r,ears){
  const f=local(p,a),at=(x,y,z=0)=>f(x*r,y*r,z*r)
  shade(at(0,.002),r*1.12,r*.77)
  gem(at(0,1.04),r,r*1.04,r*.91,'#ff9956',10,'#fff0a1')
  for(const s of [-1,1]){
   gem(at(.4*s,.19,.17),.213*r,.207*r,.29*r,'#9d442c',6,'#ed9443')
   eye(f,.375*s*r,1.43*r,.754*r,.246*r)
   line([at(s*.7,.8),at(s*1.14,1.03,.071),at(s*1.19,s>0?1.77:1.18,.182)],.094*r,'#ff9c59')
   gem(at(s*1.19,s>0?1.77:1.18,.182),r*.156,r*.186,r*.142,'#ffd482',5,sun)
   if(ears)blade(at(.18*s,1.87),a+(s===1?0:PI),r*.76,r*(.38+.16*s),r*.25,'#7fc82e','#fcff51',r*.27)
  }
  if(!ears)eye(f,0,1.5*r,.839*r,.217*r)
  gem(at(0,.941,.943),.163*r,.226*r,.074*r,ink,7,'#3b1122')
 }
 bean(pot(.363,.556,.283),1.25,.112,true)
 // Tally Bloom, the petal piper. Bell cape, brass monocles, notched pipe and a bandolier of reeds.
 {
  const f=local([10.45,1.50,50.33],1.72)
  shade(f(0,.004),.304,.156)
  const pear='#c4d753',cape='#832457'
  for(const [u,d] of [[-.143,.046],[.118,.094],[.009,-.12]]){
   rod(f(u,.026,d),f(u,.217,d),.018,pear,.058);gem(f(u,.031,d),.03,.034,.039,ink,5)
  }
  loft([[.099,.087,'#97752a'],[.177,.194,'#e1b649'],[.308,.218,pear],[.502,.118,pear],[.537,.033,sun]].map(([y,r,c])=>[f(0,y),r,r*.88,c]),10)
  rod(f(0,.453),f(-.043,.789),.053,pear,.034)
  for(let i=0;i<12;i++){
   const b=(j,k)=>f(cos(j*tau/12)*(k?.121:.277),k?.556:.347+sin(j*tau/12)*.072+.038*(j%2),k?.124*sin(j*tau/12):.24*sin(j*tau/12)-.091)
   quad(b(i,0),b(i+1,0),b(i+1,1),b(i,1),i%2?'#510f43':cape,'#dc5782')
  }
  loft([[f(0,.488),.092,.092,cape],[f(0,.617),.125,.117,'#da5687'],[f(0,.618),.061,.06,ink]],9)
  for(let j=0;j<12;j++){
   const p=(i,v)=>f(.226*cos(i*tau/12),.284+.099*cos(i*tau/12)+v,.201*sin(i*tau/12))
   quad(p(j,0),p(j+1,0),p(j+1,.075),p(j,.075),'#ffd7ab','#fff4de')
   if(j>0&&j<6)rod(p(j,-.018),p(j,.065),.012,'#ac4a2e',.015)
  }
  gem(f(.014,.503,.139),.042,.046,.052,gold,6,sun)
  const head=(u,h,d)=>f(u-.045,.8+h+.26*u+.21*d,d)
  loft([[f(-.046,.733),.046,.052,pear],[f(-.047,.795),.217,.153,'#d5df63'],[f(-.047,.822),.193,.148,sun],[f(-.047,.845),0,0,sun]],12)
  for(const s of [-1,1]){
   const r=s<0?.085:.048
   gem(head(.091*s,.067,.043),r*1.11,r*1.11,r*.98,'#ad5929',10,'#ffd87e')
   gem(head(.091*s,.075,.064),r,r*.97,r*.965,'#594674',9,'#fff1b7')
   gem(head(.09*s,.075+r*.42,.061+r*.84),.017,.019,.016,'#ffffff',5)
   const hand=s<0?f(.147,.705,.248):f(.374,.63,.059)
   line([f(s*.102,.428,.076),f(s*.227,.485,.164),hand],.033,pear,7)
   gem(hand,.047,.05,.043,'#e8e67c',7,sun)
  }
  gem(head(.028,-.031,.144),.041,.017,.011,ink)
  const pipe=t=>f(.145+t*.176,.7+.373*t,.25)
  rod(pipe(-.17),pipe(1),.013,gold,.01)
  for(let i=1;i<7;i++)gem(pipe(i/7),.014,.009,.014,'#71253c',4)
  for(const [u,h,d] of [[.368,.693,.07],[.478,.779,.077],[.504,.902,.076],[.451,1.017,.124],[.339,1.151,.052],[.128,1.236,.013],[-.036,1.262,.11]]){
   const p=f(u,h,d)
   facet(offset(p,-.068,-.036,0),offset(p,0,.024,-.022),offset(p,.057,.046,.018),offset(p,-.012,-.026,.027),rose,'#ffc7eb')
  }
 }
 // A resting traveller and the three-eyed seedling.
 {
  const f=local([12.34,1.501,50.665],.7),blue='#5472d8',vest='#ff9b15'
  shade(f(0,.006),.31,.213)
  gem(f(.156,.37,-.144),.213,.229,.151,'#814034',7,'#fe944d')
  for(const y of [.3,.487])rod(f(.099,y,-.126),f(.361,y,-.126),.071,'#dc7840',.071,8)
  gem(f(0,.251),.22,.237,.203,blue,9,'#a3b2fb')
  gem(f(0,.353),.209,.184,.198,vest,9,'#ffdd3f')
  gem(f(-.053,.577,.052),.198,.186,.183,blue,9,'#7bc8fb')
  for(const s of [-1,1]){
   eye(f,-.068+.077*s,.61,.202,.051,'#e7fcee',ink,-.011)
   blade(f(-.057,.724,.025),s>0?1.02:3.92,.124,.159,.035,'#12c9dc','#d4ffff',.045)
   const hand=f(s<0?-.356:.078,.212,.324)
   line([f(.165*s,.397,.071),f(.199*s,.285,.171),hand],.056,blue)
   gem(hand,.067,.05,.072,blue,6,'#8fbcff')
   rod(f(.091*s,.109),f(.154*s,.083,.262),.078,blue,.069)
   gem(f(.153*s,.079,.266),.074,.068,.091,'#23214b',6,'#404780')
  }
  gem(f(-.073,.523,.217),.047,.031,.025,ink)
  gem(f(-.082,.507,.231),.022,.012,.017,rose)
  bean([11.894,1.501,50.372],.86,.175,false)
 }
 // Folded ear sails and a little green-handled sample of the same hillside.
 {
  const f=local([10.42,1.003,49.151],1.65),lilac='#d98cde'
  shade(f(0,.003),.264,.109)
  gem(f(0,.146),.125,.171,.111,'#b15b85',7,'#ff918e')
  rod(f(0,.23),f(-.04,.533),.037,lilac,.027)
  gem(f(-.048,.588),.134,.104,.117,lilac,9,'#ffc3e9')
  for(const s of [-1,1]){
   eye(f,-.026+s*.06,.617,.094,.036,'#fff1cf','#1d2448',.007)
   for(let j=0;j<3;j++)facet(f(.05*s-.031,.63),f(.185*s-.05,.681-j*.045,.052),f((.33-.055*j)*s-.05,.63-j*.085,-.046),f(.133*s-.05,.523,.042),'#81398a',j%2?'#ff689f':'#ffbcdd')
   const foot=f(.395+.051*s,-.36,.24+s*.056)
   line([f(0,.067,.049*s),f(.262,.166,.085*s+.068),foot],.045,lilac,6)
   gem(foot,.094,.044,.054,'#652451',6,rose)
   line([f(.084*s,.237),f(.117*s,.134,.119),f(.283,.293,.11*s+.095)],.027,lilac)
  }
  gem(f(-.029,.552,.11),.042,.012,.012,ink)
  gem(f(.3,.324,.083),.122,.053,.095,green,7,gold)
  line([f(.191,.346,.084),f(.235,.478,.084),f(.358,.471,.084),f(.408,.365,.084)],.015,jade)
  gem(f(.318,.39,.129),.06,.041,.05,'#bdee34',5,sun)
 }
 // #141 remains a single study specimen. The open lip faces the guest at the end of the wall.
 {
  const f=local([13,1.469,51.05],.86)
  loft([[0,0,.138],[-.084,.358,.099],[.042,.873,.082],[.124,1.152,.075],[0,1.48,.082]].map(([u,y,r])=>[f(u,y),r,r,ink]),7,.24,['#64303a','#d57038','#ac453c'])
  gem(f(0,1.77),.397,.384,.397,'#ff6e16',12,'#ffb133')
  const lip=(a,r,t)=>f(r*cos(a),1.77+r*sin(a),t)
  for(let j=0;j<12;j++){
   const a=j*PI/6,b=a+PI/6
   tri(lip(a,.228,.388),lip(b,.228,.388),lip(a,0,.403),'#742524',ink,'#341020')
   quad(lip(a,.222,.389),lip(b,.222,.389),lip(b,.197,.46),lip(a,.197,.46),'#80202e','#d24b16')
   if(j%2===0){
    const pts=[lip(a-PI/6,.212,.445),lip(a,.409,.393),lip(b,.212,.445),lip(a,.245,.249)]
    pts.forEach((p,i)=>tri(p,pts[(i+1)%4],lip(a,.264,.528),i%2?'#ef3925':'#a5222b','#ff5a33','#ff9b3a'))
   }
  }
  rod(f(0,1.986,.458),f(0,1.755,.458),.009,gold)
  gem(f(0,1.718,.462),.065,.099,.064,'#ff9b11',8,sun)
  gem(f(0,1.708,.502),.037,.058,.037,sun,6,'#ffffff')
  blade(f(0,2.07),1.12,.396,.199,.118,green,'#aeda3c')
  const post=local([13.466,2.204,50.733],1.06)
  rod([13.466,1.457,50.733],post(0,0),.025,'#69343b')
  block(13.466,2.204,50.733,.961,.222,.063,gold,1.06)
  const [x,y,z]=post(0,0,.035)
  sign('ROOT TO CANOPY',x,FY+y,z,.917,.187,green,1.06,'#ffe1a2')
 }
 // Alternate pleated violet plants, sulphur cushions, blue moss, coral forks, citron domes, star blossoms and terracotta alcove pots.
 function tuft(x,y,z,r,k){
  const p=[x,y,z]
  shade(offset(p,0,.004,0),r*.93,r*.7,'#48263b')
  if(k===2){
   const f=local(p)
   rod(p,f(0,r*1.67),.021,'#ff3858',.034)
   for(const s of [-1,1]){
    line([f(0,r*.69),f(r*s*.456,r*.86),f(r*s*.456,r*1.44)],.028,'#ff4961')
    gem(f(r*s*.456,r*1.445),.034,.042,.034,'#ff8376',5,sun)
   }
  }else for(let i=0;i<(k===0?7:5);i++){
   const a=i*2.4+k,r1=r*(.62+.38*randomAt(i+37*x))
   if(k===0)blade(p,a,r1*.8,r1*(.68+.131*i),r*.243,i%2?'#85266e':'#b94398',i%2?'#ff7fca':'#f88a9b',r*.121)
   else chip(offset(p,r*.51*cos(a),r1*.38,r*.42*sin(a)),r1*.548,r1*.692,r1*.417,k===1?['#d8f136','#a5d615','#eeeb47'][i%3]:['#279dbc','#47dacc','#59c0e6'][i%3],a,.43)
  }
 }
 // Sculptural polygonal citron-lime botanical cushion (echoing the faceted green domes on the sunlit stone ledges).
 function cushion(x,y,z,r){
  const p=[x,y,z]
  shade([x,y+.004,z],r*1.12,r*.92,'#462236')
  loft([[0,r*.98,'#1c6b5a'],[r*.24,r*1.04,'#6eb52c'],[r*.52,r*.76,'#c5e83a'],[r*.68,r*.28,'#eefb68'],[r*.74,0,'#fff8a8']].map(([dy,rad,col])=>[[x,y+dy,z],rad,rad*.92,col]),8,.22,['#2d8a4e','#9fd936','#e2f754','#68b031'])
  for(let i=0;i<6;i++){
   const a=i*PI/3+.25
   blade([x+cos(a)*r*.75,y+.02,z+sin(a)*r*.75],a,r*.55,r*.28,r*.22,'#1e766b','#96e86b',r*.06)
  }
 }
 // Alien 5-petal ivory-gold star blossoms on slender jade stems.
 function starBloom(x,y,z,r){
  shade([x,y+.004,z],r*.85,r*.65,'#482337')
  for(let b=0;b<3;b++){
   const ang=b*2.15+x*3,dist=r*(.28+.24*(b%2)),h=r*(.75+.38*(b===1?1:0))
   const bx=x+cos(ang)*dist,bz=z+sin(ang)*dist
   rod([x,y,z],[bx,y+h,bz],.012,'#349b63',.008,4)
   blade([x,y+.02,z],ang+.5,r*.52,r*.35,r*.14,green,'#8be25d',r*.08)
   const top=[bx,y+h,bz]
   for(let j=0;j<5;j++){
    const a=j*tau/5+b,p1=offset(top,cos(a)*r*.28,r*.06,sin(a)*r*.28)
    const pL=offset(top,cos(a-.45)*r*.12,r*.02,sin(a-.45)*r*.12),pR=offset(top,cos(a+.45)*r*.12,r*.02,sin(a+.45)*r*.12)
    tri(top,pL,p1,'#ffe9a8','#fffdf2','#ffffff');tri(top,p1,pR,'#ffd97d','#ffffff','#fff7dc')
   }
   gem(offset(top,0,r*.05,0),r*.08,r*.08,r*.08,gold,5,sun)
  }
 }
 // Sculpted miniature terracotta nursery pot with cream slip chevron, painted contact shadow and vibrant alien flora.
 function terraPot(x,y,z,r=.10,variant=0){
  const p=[x,y,z]
  shade([x,y+.004,z],r*1.28,r*1.05,'#4c2235')
  loft([[0,r*.68,'#7a312c'],[r*.45,r*.82,green],[r*.55,r*.86,'#b33c38'],[r*1.18,r*1.04,'#e26c44'],[r*1.32,r*1.08,'#ff9a60'],[r*1.36,r*.92,'#5d272d'],[r*1.15,0,'#45212c']].map(([dy,rad,c])=>[[x,y+dy,z],rad,rad,c]),10)
  for(let i=0;i<10;i++){
   const a=i*tau/10,b=(i+1)*tau/10,ry=y+r*(.82+.12*(i%2)),ry2=y+r*(.82+.12*((i+1)%2))
   quad([x+cos(a)*r*.98,ry,z+sin(a)*r*.98],[x+cos(b)*r*.98,ry2,z+sin(b)*r*.98],[x+cos(b)*r*.99,ry2+r*.12,z+sin(b)*r*.99],[x+cos(a)*r*.99,ry+r*.12,z+sin(a)*r*.99],'#ffb66a','#fff3cc')
  }
  const top=[x,y+r*1.25,z]
  if(variant===0){
   rod(top,offset(top,0,r*.9,0),r*.12,jade,r*.08,4)
   blade(offset(top,0,r*.6,0),x*2,r*1.35,r*.95,r*.45,jade,'#d7fa5a',r*.35)
   blade(offset(top,0,r*.4,0),x*2+PI,r*1.15,r*.75,r*.38,'#158c7e','#8bf38d',r*.28)
   gem(offset(top,0,r*1.05,0),r*.22,r*.22,r*.22,'#ff9b24',6,sun)
  }else if(variant===1){
   for(let i=0;i<6;i++)blade(top,i*PI/3+z,r*1.25,r*(.95+.25*(i%2)),r*.42,i%2?'#892872':'#c44aa0',i%2?'#ff84cf':'#ffb3d9',r*.2)
   gem(offset(top,0,r*.3,0),r*.24,r*.3,r*.24,rose,6,sun)
  }else if(variant===2){
   line([top,offset(top,r*.2,r*.8,0),offset(top,-r*.1,r*1.45,0)],r*.09,'#b8682e',4)
   gem(offset(top,-r*.1,r*1.65,0),r*.34,r*.42,r*.34,'#ff8c1e',7,sun)
   chip(offset(top,-r*.1,r*1.72,0),r*.16,r*.2,r*.16,sun,0,0,true)
  }else{
   for(let i=0;i<5;i++){
    const a=i*tau/5
    chip(offset(top,cos(a)*r*.42,r*.35,sin(a)*r*.42),r*.42,r*.55,r*.38,i%2?'#29a9c4':'#57e5d2',a,.35)
   }
   gem(offset(top,0,r*.85,0),r*.24,r*.34,r*.24,'#ff5174',6,'#ffd59b')
  }
 }
 for(const [x,z,y,r,k] of [
  [13.445,48.632,.46,.203,0],[13.384,48.959,.46,.158,3],[13.214,49.102,.46,.167,2],
  [13.483,49.768,.96,.216,1],[13.441,50.109,.96,.174,0],[13.226,49.781,.96,.27,2],
  [12.983,50.598,1.46,.222,0],[13.463,50.99,1.46,.231,0],[13.325,51.473,1.46,.217,3],
  [12.628,51.417,1.46,.211,1],[11.491,51.649,1.46,.151,2],[10.16,50.886,1.46,.187,0],
  [9.951,50.416,1.46,.124,1],[8.303,50.49,1.46,.384,2],[8.14,50.996,1.46,.261,1],
  [7.86,49.963,.96,.225,0],[8.36,49.682,.96,.268,1],[9.766,49.659,.96,.133,3],
  [11.84,50.16,.96,.157,0],[10.64,50.15,.96,.14,3],[11.74,48.46,.46,.169,0],
  [10.193,48.513,.46,.168,3],[9.655,48.56,.46,.149,2],[9.944,49.136,.46,.136,1],
  [13.98,48.16,0,.22,0]
 ])tuft(x,y,z,r,k)
 // Sculptural citron dome cushions & alien white-gold star blossoms across the terraces and foreground plinth.
 for(const [x,y,z,r] of [[13.28,1.00,50.08,.25],[12.56,1.00,49.68,.21],[10.88,1.50,51.48,.22],[10.22,.50,48.72,.18]])cushion(x,y,z,r)
 for(const [x,y,z,r] of [[13.94,0,48.42,.24],[13.96,0,48.80,.18],[13.38,1.00,49.42,.16],[12.78,1.50,50.48,.16],[10.42,0,48.02,.17]])starBloom(x,y,z,r)
 // Terracotta nursery pots tucked into the terrace alcoves + a second curious Pod Guard seed sprite on Tier 0.
 for(const [x,y,z,r,v] of [
  [13.38,.50,48.52,.11,0],[13.18,.50,48.36,.09,2],[9.54,.50,48.38,.10,1],[9.78,.50,48.42,.085,3],
  [13.06,1.00,50.14,.105,1],[12.82,1.00,50.22,.09,0],[10.02,1.00,49.38,.10,2],[12.86,1.50,51.42,.11,3]
 ])terraPot(x,y,z,r,v)
 bean([13.06,.50,48.56],1.18,.095,true)
 // Trail map and backlit specimen window on the existing north face of the ridge screen.
 for(let i=0;i<9;i++){
  const x=6.84+i*.66,h=2.46+.56*sin(i*2.3)
  const p=(u,y,d=0)=>[x+u,y,45.56+d]
  for(const s of [-1,1]){
   const b=s<0?0:.65
   tri(p(.36,h,.15),p(b,0),p(.36,0,.077),'#973a60',ink,'#59204c')
   tri(p(.36,h,.15),p(b,0),p(b,4.14),'#813057','#3f1e44','#451934')
   tri(p(.36,h,.15),p(.36,4.14,.073),p(b,4.14),'#843667','#371b3c','#572049')
  }
  if(i%2===0)block(x+.328,.104,45.694,.495,.041,.058,'#5ffae8',0,true)
 }
 block(10.98,1.285,45.718,2.21,.776,.036,ink)
 quad([9.90,.92,45.742],[12.06,.92,45.742],[12.06,1.66,45.742],[9.90,1.66,45.742],'#6a293c','#ffba4a',.96)
 for(const y of [.9,1.68])block(10.98,y,45.807,2.235,.043,.21,gold)
 for(let i=0;i<5;i++){
  const p=[10.136+.419*i,.948,45.845]
  gem(p,.164,.071,.124,gold)
  rod(p,offset(p,0,.277,0),.013,jade)
  gem(offset(p,0,.31,0),.073,.135,.074,[rose,jade,gold,'#ad51da','#ff7547'][i],7,sun)
  chip(offset(p,0,.34,.06),.026,.038,.024,sun,0,0,true)
  for(const s of [-1,1])line([offset(p,s*.149,0,0),offset(p,s*.149,.39,0),offset(p,s*.089,.487,0),offset(p,0,.514,0)],.013,gold,4)
 }
 line([[11.97,2.09,45.75],[11.46,2.09,45.75],[10.594,2.416,45.75],[11.356,2.716,45.75],[10.681,3.086,45.75]],.018,gold)
 for(let i=0;i<6;i++){
  const x=10.681+.221*sin(i*PI/3)
  gem([x,3.195+.164*cos(i*PI/3),45.751],.051,.068,.041,sun,5)
 }
 // A receding rhythm of hanging lanterns, copper root ceiling inlay tendrils and hanging floral baskets under the deck.
 for(let i=0;i<5;i++){
  const x=11.62-i*1.41,z=46.818+i*.14
  const p=[x,4.703,z]
  rod([x,7.589,z],p,.021,'#bc652e')
  const lower=[x,4.392,z-.887]
  rod([x,7.589,z-.887],lower,.026,'#8e4e33')
  for(let j=0;j<8;j++){
   const v=q=>[x+.411*cos(q*PI/4),4.882,z-.887+.447*sin(q*PI/4)]
   tri(lower,v(j),v(j+1),sun,j%2?'#268979':'#99d498',jade)
  }
  pendant(p,.493+.162*(i%2),i%3===1?0:1)
  // Sweeping copper root tendrils weaving along the underside between adjacent ceiling brackets.
  if(i<4){
   const nx=x-1.41,nz=z+.14
   line([[x,4.89,z-.887],[(x+nx)/2,4.96,z-.42],[nx,4.89,nz-.887]],.024,'#c96c3a',5)
   line([[x,4.89,z-.887],[(x+nx)/2+.15,4.93,z+.05],[nx,4.89,nz]],.018,'#9d4b34',4)
  }
  // Hanging terracotta floral baskets alternating along the ceiling walkway rhythm.
  if(i<3){
   const bx=x-.68,bz=z-.22,by=4.18-.14*(i%2)
   rod([bx,4.95,bz],[bx,by+.22,bz],.014,gold,.012,4)
   loft([[0,.08,gold],[.12,.18,'#b54537'],[.18,.21,'#e67346'],[.20,.16,'#52222c']].map(([dy,rad,c])=>[[bx,by+dy,bz],rad,rad,c]),8)
   for(let k=0;k<5;k++){
    const a=k*tau/5+i
    blade([bx+cos(a)*.14,by+.18,bz+sin(a)*.14],a,.28,-.22,.09,k%2?jade:'#5cb543','#d4f966',.06)
    gem([bx+cos(a)*.13,by+.24,bz+sin(a)*.13],.045,.055,.045,k%2?rose:'#ffad39',5,sun)
   }
  }
 }

 // 4. SEED DUTY (#139): a nursery table in front of the lowest terrace. A shield-shaped green sign with a brass sprout roundel and
 //    a red "Seed duty" ribbon; terracotta pots with colorful alien seedlings; stacked spare pots; painted floor contact shadow;
 //    and a faceted Pod Guard seed sprite on the run (merged into grove to save 4 tube draw calls).
 //    The armoured Pod Guard himself stands in the A4 north bay (art-garden.mjs); this piece carries the rest of the scene.
 // =====================================================================================================================
 {
  const tx=8.9,tz=47.05,ty=FY+.72,ly=.72
  shade([tx,.006,tz],1.06,.56,'#4d2336')
  put('box',tx,ty-.03,tz,1.7,.07,.7,STONE[2]);put('box',tx,ty+.01,tz,1.74,.03,.74,BRASS)
  for(const [sx,sz] of [[-.75,-.28],[.75,-.28],[-.75,.28],[.75,.28]]){
   put('box',tx+sx,FY+.34,tz+sz,.1,.68,.1,'#6a4a2a')
   shade([tx+sx,.008,tz+sz],.12,.12,'#3c1a2d')
   loft([[0,.075,gold],[.08,.075,'#a35927'],[.11,.068,sun]].map(([dy,r,c])=>[[tx+sx,dy,tz+sz],r,r,c]),6)
  }
  put('box',tx,FY+.16,tz,1.5,.05,.6,'#6a4a2a')
  // Lower nursery shelf: stacked terracotta pots & a copper watering flask.
  for(const [dx,dz,r,v] of [[-.48,-.06,.085,0],[-.26,.08,.08,1],[.12,-.04,.09,3],[.44,.06,.08,2]])terraPot(tx+dx,.185,tz+dz,r,v)
  loft([[.19,.09,'#8d3f2e'],[.26,.11,'#d4733d'],[.36,.07,gold],[.42,.04,sun]].map(([y,r,c])=>[[tx-.06,y,tz+.12],r,r,c]),8)
  line([[tx-.02,.28,tz+.12],[tx+.14,.34,tz+.12],[tx+.20,.38,tz+.12]],.016,gold,4)
  // Tabletop bevelled seedling propagation tray with 6 detailed terracotta pots & colorful alien sprouts.
  put('box',tx+.06,ty+.05,tz,1.22,.08,.52,'#5d4129')
  for(let i=0;i<6;i++){
   const px=tx-.42+i*.19,pz=tz+(i%2?.11:-.11)
   terraPot(px,ly+.088,pz,.068,i%4)
  }
  // Shield sign on two posts: dark green shield with faceted brass rim, the sprout roundel and the red ribbon.
  for(const dx of [-.68,.68])beam([tx+dx,FY+.7,tz+.3],[tx+dx,FY+2.3,tz+.3],.03,'#4a3a22')
  put('box',tx,FY+1.9,tz+.28,1.5,.62,.06,'#1f5a3b');put('box',tx,FY+1.9,tz+.25,1.58,.7,.05,BRASS)
  put('tri',tx,FY+1.43,tz+.28,1.2,.5,.06,'#1f5a3b',0,0,PI);put('tri',tx,FY+1.41,tz+.25,1.3,.56,.05,BRASS,0,0,PI)
  put('post',tx,FY+1.66,tz+.2,.2,.03,.2,BRASS,PI/2);put('post',tx,FY+1.66,tz+.18,.16,.03,.16,'#1f5a3b',PI/2)
  put('seed',tx,FY+1.62,tz+.16,.012,.05,.012,'#6aa84a');put('round',tx-.045,FY+1.72,tz+.16,.05,.012,.03,'#8fc04b',0,0,.5);put('round',tx+.045,FY+1.72,tz+.16,.05,.012,.03,'#8fc04b',0,0,-.5)
  sign('Seed duty',tx,FY+1.95,tz+.2,1.2,.28,'#b3232f',0,'#f6e7c8')
  sign('Pod guard',tx,FY+2.2,tz+.2,.9,.2,'#1f5a3b',0,'#e8c25a')
  // Upgraded faceted Pod Guard seed sprite mid-stride on the table's east end (with twin leaf ears, brass sash badge and contact shadow).
  const sx=tx+.66,sz=tz-.02
  bean([sx,ly+.028,sz],.62,.145,true)
  // Tiny dark-green & brass Pod Guard duty sash on the sprite's chest.
  gem([sx+.03,ly+.16,sz-.11],.042,.042,.024,green,6,gold)
  gem([sx+.03,ly+.16,sz-.125],.02,.02,.015,sun,5)
  glow(tx,FY+.05,tz,1.2)
 }


 // ---- Pass 3: planting clusters, grounded roots, three small designed creatures --------------------------------------
 // Local clusters replace the long straight rows: each patch has one big, one mid and one small plant, a painted moss pad and a
 // different mix, so the terraces read as planted by hand.
 function patch(x,y,z,sd,mix){
  const o=(i,d)=>[x+(randomAt(sd*5+i)-.5)*d*1.6,y,z+(randomAt(sd*7+i+3)-.5)*d]
  shade([x,y+.006,z],.34,.22,'#4a2a3c')
  for(let i=0;i<9;i++){
   const a=randomAt(sd+i)*tau,r=.05+.11*randomAt(sd*3+i)
   tri([x,y+.012,z],[x+cos(a)*(.2+r),y+.012,z+sin(a)*(.14+r)],[x+cos(a+.9)*(.2+r),y+.012,z+sin(a+.9)*(.14+r)],i%2?'#3f8a3a':'#8fc23c','#2d7a55','#c6e04a',.9)
  }
  ;[...mix].forEach((k,i)=>{
   const [px,,pz]=o(i,.28),r=[.17,.12,.09,.07][i%4]*(1+.25*randomAt(sd+i*9))
   if(k==='c')cushion(px,y,pz,r)
   else if(k==='s')starBloom(px,y,pz,r*1.15)
   else if(k==='f'){ // coral tuning-fork stalks of unequal height
    shade([px,y+.006,pz],r*.7,r*.5,'#48263b')
    for(let j=0;j<3;j++){
     const f=local([px+(j-1)*r*.55,y,pz+(j%2?.04:-.04)],.8+j*.4),hh=r*(1.5+.7*((j+1)%3)),tint=['#ff5a6e','#ff8a5c','#ff4f90'][j]
     rod(f(0,0),f(0,hh),.016,tint,.024,4)
     for(const q of [-1,1]){line([f(0,hh*.62),f(q*r*.38,hh*.78),f(q*r*.38,hh*1.28)],.022,tint,4);gem(f(q*r*.38,hh*1.3),.028,.036,.028,'#ffb08a',4,sun)}
    }
   }else if(k==='p')tuft(px,y,pz,r*1.3,0)
   else if(k==='m')tuft(px,y,pz,r*1.5,1)
   else tuft(px,y,pz,r*1.4,3)
  })
 }
 for(const [x,y,z,mix] of [
  [7.9,.5,48.82,'cmsf'],[9.45,.5,48.98,'sfpc'],[10.45,.5,48.9,'fmc'],[12.62,.5,48.64,'cpsf'],
  [8.95,1.0,49.95,'pcsm'],[12.35,1.0,50.3,'fcsp'],[13.0,1.0,49.55,'mcs'],[9.65,1.0,49.62,'sfm'],
  [8.95,1.5,51.4,'cmfs'],[10.1,1.5,51.6,'psfc'],[12.2,1.5,51.62,'cfsm'],[7.95,1.5,51.55,'mpsc'],[12.95,1.5,51.1,'fpsc']
 ])patch(x,y,z,Math.round(x*17+z*3),mix)
 // Surface roots: long tapered runs over the top bed that dive into little loam mounds with moss and a painted shadow each.
 {
  const roots=[[.5,1.7,.3],[1.4,1.5,-.2],[2.3,1.3,.1],[3.3,1.9,.25],[4.1,1.4,-.1],[5.2,1.7,.2],[5.9,1.2,0]]
  roots.forEach(([a,len,bend],i)=>{
   const pt=(t,h)=>tree(len*t*cos(a+bend*t),h,len*t*.74*sin(a+bend*t))
   const e=pt(1,0),w=[e[0],e[2]]
   if(w[0]<9.4||w[0]>13.3||w[1]<50.62||w[1]>51.78)return
   const k=[0,.34,.62,.84,1],hs=[.36,.17,.1,.05,.012],rs=[.17,.12,.085,.055,.03]
   loft(k.map((t,j)=>[pt(t,hs[j]+.04),rs[j],rs[j]*.7,'#b8573b']),6,.3,['#6f2d3e','#e87c4b','#a0433b','#ff9d62'])
   shade(pt(1,.045),.28,.2,'#43203a')
   loft([[0,.17,'#4a2a2c'],[.06,.15,'#6a3d33'],[.1,.07,'#7b8f35'],[.115,0,'#c6e04a']].map(([h,r,c])=>[pt(1,h+.045),r,r*.85,c]),7)
   for(let j=0;j<3;j++)blade(pt(1,.14),a+j*2.1,.1,.07+.03*j,.035,'#3f8a3a','#d7f04c',.02)
  })
 }
 // Fanlet: a squat teal hopper with a fan crest, stalk eyes and a curled tail. Sits on the middle terrace near the pool.
 function fanlet(p,a,r){
  const f=local(p,a),at=(x,y,z=0)=>f(x*r,y*r,z*r)
  shade(at(0,.003),r*1.1,r*.8)
  for(const s of [-1,1]){gem(at(.5*s,.1,.28),.26*r,.14*r,.34*r,'#ff8a3d',6,'#ffd166');gem(at(.55*s,.1,-.34),.2*r,.12*r,.26*r,'#ff8a3d',5,'#ffd166')}
  gem(at(0,.75),r*.8,r*.7,r*.7,'#2fb6b0',9,'#8ff3d0')
  gem(at(0,.55,.35),r*.5,r*.4,r*.4,'#ffe3a1',7,'#fff6d0')
  for(let i=0;i<5;i++){const q=-.9+i*.45;blade(at(q*.35,1.25),a+PI/2,r*.15,r*(.7-.14*Math.abs(q)*1.1),r*.2,i%2?'#ff5a8f':'#ffb454','#fff2a5',r*.12)}
  for(const s of [-1,1]){line([at(.3*s,1.35,.1),at(.45*s,1.7,.12)],r*.05,'#2fb6b0',4);eye(f,.45*s*r,1.75*r,.12*r,r*.19)}
  gem(at(0,.82,.69),r*.2,r*.1,r*.06,ink,5,'#5a2040')
  line([at(0,.5,-.6),at(0,.2,-1.1),at(0,.65,-1.4),at(0,.55,-1.6)],r*.1,'#2fb6b0',4)
  gem(at(0,.55,-1.65),r*.13,r*.16,r*.13,rose,5,sun)
 }
 fanlet([12.45,1.001,49.95],.55,.2)
 fanlet([9.35,.501,48.78],1.2,.14)
 // Pip, a saffron puffball with one enormous eye, leaf cap and two petal arms holding a glowing bead up to the tree.
 {
  const r=.2,f=local([10.05,1.501,51.32],1.0),at=(x,y,z=0)=>f(x*r,y*r,z*r)
  shade(at(0,.003),r*1.3,r*.9)
  gem(at(0,.95),r,r*.95,r*.92,'#ffb62e',10,'#fff0a1')
  gem(at(0,.4),r*.8,r*.3,r*.75,'#d9772a',8,'#ffb62e')
  eye(f,0,1.0*r,.8*r,.4*r,'#fffbe6','#3a1d6e')
  for(let i=0;i<4;i++)blade(at(0,1.8),i*1.57,r*.7,r*(.35+.12*i%2),r*.28,i%2?'#1f9d6b':'#59c64a','#d7f04c',r*.12)
  for(const s of [-1,1]){
   line([at(.85*s,.9),at(1.2*s,1.25,.2),at(s>0?.8:1.35,s>0?1.9:1.0,.45)],r*.14,'#ffb62e',4)
   blade(at(s>0?.8:1.35,s>0?1.9:1.0,.45),1.2,r*.55,r*.3,r*.22,'#ff6fa8','#ffd0e6',r*.1)
  }
  gem(at(.8,2.05,.5),r*.2,r*.2,r*.2,'#ff9a1a',6,sun)
  chip(at(.8,2.1,.5),r*.1,r*.1,r*.1,sun,0,0,true)
  for(const s of [-1,1])gem(at(.35*s,.08,.3),r*.3,r*.15,r*.4,'#7a3a22',5,'#c96a3a')
 }
 // Petal wisps: three drifting seed-lights with folded petal wings, spread over the canopy mouth at different heights.
 for(const [x,y,z,a,r] of [[10.2,3.35,50.1,.5,.13],[12.4,3.8,50.4,2.2,.11],[11.3,4.35,50.0,1.1,.12]]){
  const f=local([x,y,z],a),at=(u,h,d=0)=>f(u*r,h*r,d*r)
  gem(at(0,0),r*.8,r*.9,r*.8,'#ffe27a',7,'#fffbe0')
  chip(at(0,0),r*.5,r*.6,r*.5,sun,0,0,true)
  for(const s of [-1,1])blade(at(.4*s,.2),a+(s>0?0:PI),r*2.4,r*1.9,r*.9,s>0?'#ff5fa0':'#8f6bff','#ffd0f0',r*.8)
  line([at(0,-.8),at(-.2,-2),at(.2,-3.2),at(0,-4.2)],r*.12,gold,3)
  glow(x,FY+y,z,.45)
 }

 // One vertex-colour draw for all the small carved details (terraces, pools, lanterns, tree, flora & Seed Duty nursery), with no extra lights.
 const carved=new T.BufferGeometry()
 carved.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 carved.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const grove=new T.Mesh(carved,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 grove.name='Drifting Terrace · copper grove'
 add('landscape2',grove)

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
