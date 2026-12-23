// The Gyreway turn gate on the west side of the Crystal Choir, facing the stair arrival. Product sheet #378.
import * as T from 'three'
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {word,BLACK,rig,lamp,pool} from '../../props/posed-display-kit.mjs'

const PI=Math.PI
const F2=ctx.D.levels['2']+.08
const X3=new T.Vector3(1,0,0)
const Y3=new T.Vector3(0,1,0)
// #378. One small stamped mark shared by the cabinet and the retail cartons.
const gyrewayPlate=(a,W,H)=>{
 const panel=(x,y,w,h,b,c)=>{
  a.beginPath()
  for(const [u,v] of [[b,0],[w-b,0],[w,b],[w,h-b],[w-b,h],[b,h],[0,h-b],[0,b]])a.lineTo(x+u,y+v)
  a.closePath();a.fillStyle=c;a.fill()
 }
 const alloy=a.createLinearGradient(0,0,0,H)
 for(const [t,c] of [[0,'#fffcdb'],[.35,'#a99bb5'],[.55,'#464369'],[.78,'#ffebd0'],[1,'#b5a4b4']])alloy.addColorStop(t,c)
 panel(0,0,W,H,29,alloy);panel(7,7,W-14,H-14,25,'#101637')
 panel(19,H-47,W-38,15,6,'#ff771c')
 panel(105,H-60,W-210,59,16,'#241634')
 panel(109,H-56,W-218,54,14,alloy)
 a.save()
 a.font='900 136px '+BLACK
 a.transform((W-96)/a.measureText('GYREWAY').width,0,-.18,1,W/2+13,0)
 for(let i=6;i>=0;i--)word(a,'GYREWAY',-i,76+i,136,i?'#895229':'#ffeed1',i?'#090f26':'#fff8da',i?8:2)
 a.restore()
 word(a,'T U R N   G A T E',W/2,H-27,37,'#161630')
}

// #378 GYREWAY. Gate-local coordinates are north (right on the badge), up and east (toward the aisle).
// The staggered world pieces sit behind the clear bore, with a rock spur reaching out through it.
export function buildGyrewayGate(){
  const g=rig('toys42',-33.6,F2,47),gPeople=rig('people2',-33.6,F2,47),cy=1.42,tau=2*PI,S=[-1,1]
  const ink='#100f2c',navy='#27234b',plum='#592d68',steel='#8a87ad',silver='#f4dbca',rust='#c36130',
        copper='#b8572a',bronze='#8b4324',gold='#ffab2f',amber='#ff8a1f',cream='#fff3c1',
        ice='#97ffff',blue='#119bff',cobalt='#2452e0',aqua='#00efff',rose='#ff458c',
        violet='#7336eb',orchid='#cf6bff',emerald='#36d47a'
  // Five vertex-color batches (+3 draw calls total):
  //  0: toys42 opaque   1: toys42 RGBA transparent   2: toys42 additive glow
  //  3: people2 opaque  4: people2 RGBA transparent  (toggles cleanly with People button)
  const batches=[0,1,2,3,4].map(()=>({p:[],c:[],i:[]})),colors=new Map()
  let peopleMode=false
  const getColor=key=>{if(!colors.has(key))colors.set(key,new T.Color(key));return colors.get(key)}
  const face=(pts,col,k=1,alpha)=>{
   const bi=peopleMode?(alpha==null?3:4):(alpha==null?0:1)
   const {p,c,i}=batches[bi],j=p.length/3
   pts.forEach(([x,y,z],h)=>{
    const key=Array.isArray(col)?col[h]:col,f=Array.isArray(k)?k[h]:k
    const rgb=getColor(key)
    p.push(z,y,-x);c.push(rgb.r*f,rgb.g*f,rgb.b*(.12+.88*f)+.013*Math.max(0,1-f))
    if(alpha!=null)c.push(Array.isArray(alpha)?alpha[h]:alpha)
    if(h>1)i.push(j,j+h-1,j+h)
   })
  }
  const gFace=(pts,col,k=1)=>{
   const {p,c,i}=batches[2],j=p.length/3
   pts.forEach(([x,y,z],h)=>{
    const key=Array.isArray(col)?col[h]:col,f=Array.isArray(k)?k[h]:k
    const rgb=getColor(key)
    p.push(z,y,-x);c.push(rgb.r*f,rgb.g*f,rgb.b*f)
    if(h>1)i.push(j,j+h-1,j+h)
   })
  }
  const quad=(a,b,c,d,col,k,alpha)=>face([a,b,c,d],col,k,alpha)
  const gQuad=(a,b,c,d,col,k=1)=>gFace([a,b,c,d],col,k)
  const panel=(x,y,z,w,h,col,k,alpha)=>quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col,k,alpha)
  const card=(x,y,z,w,h,c)=>quad([x-w/2,y,z-h/2],[x+w/2,y,z-h/2],[x+w/2,y,z+h/2],[x-w/2,y,z+h/2],c)
  const drop=(x,y,z,w,d,c,opacity)=>{
   const p=a=>[x+w*cos(a),y,z+d*sin(a)]
   for(let j=0;j<12;j++)face([[x,y,z],p(tau*j/12),p(tau*(j+1)/12)],c,1,[opacity,0,0])
  }
  // Soft radial additive glow burst (flat on Y, facing Z, facing X, or angled toward camera).
  const gBurst=(cx,cy0,cz,rx,ry,col,k=.82,mode='z',n=12)=>{
   for(let j=0;j<n;j++){
    const a0=tau*j/n,a1=tau*(j+1)/n
    const pt=a=>{
     if(mode==='flat')return [cx+rx*cos(a),cy0,cz+ry*sin(a)]
     if(mode==='x')return [cx,cy0+ry*sin(a),cz+rx*cos(a)]
     if(mode==='cam'){const ca=rx*cos(a),sa=ry*sin(a);return [cx+.707*ca,cy0+sa,cz+.707*ca]}
     return [cx+rx*cos(a),cy0+ry*sin(a),cz]
    }
    gFace([[cx,cy0,cz],pt(a0),pt(a1)],col,[k,0,0])
   }
  }
  // Additive circular energy halo ring around the local depth (z) axis.
  const gRing=(cx,cy0,cz,rIn,rOut,colIn,colOut,kIn=.9,kOut=0,n=36)=>{
   const pt=(r,a)=>[cx+r*cos(a),cy0+r*sin(a),cz]
   for(let j=0;j<n;j++){
    const a=tau*j/n,b=tau*(j+1)/n
    gQuad(pt(rIn,a),pt(rIn,b),pt(rOut,b),pt(rOut,a),[colIn,colIn,colOut,colOut],[kIn,kIn,kOut,kOut])
   }
  }
  // Low-poly 4-point retro star sparkle + additive halo (zero sprites).
  const spark4=(cx,cy0,cz,r,coreCol='#fffce6',haloCol=cream,haloK=.72)=>{
   for(const [ux,uz] of [[.707,.707],[-.707,.707]]){
    const pt=(u,v)=>[cx+ux*u*r,cy0+v*r,cz+uz*u*r]
    for(const d of S)for(const s of S)face([pt(0,0),pt(d,0),pt(.22*d,.22*s),pt(0,s*1.2)],coreCol,1.15)
   }
   gBurst(cx,cy0,cz,r*2.1,r*2.1,haloCol,haloK,'cam',8)
  }
  // Stacked rectangular bevels and faceted elliptical sections. Each row carries its own finish.
  function form(rows,n=0,cut=0){
   let prev
   rows.forEach(([x,y,z,w,d,c],j)=>{
    const a=w/2,b=d/2,r=Math.min(a*.9,b*.9,cut)
    const v=n?Array.from({length:n},(_,m)=>[a*cos(m*tau/n),b*sin(m*tau/n)]):
     r?[[a-r,b],[-a+r,b],[-a,b-r],[-a,r-b],[r-a,-b],[a-r,-b],[a,r-b],[a,b-r]]:[[a,b],[-a,b],[-a,-b],[a,-b]]
    const row=v.map(([u,t])=>[x+u,y,z+t])
    if(!j)face(row,c,.34)
    else prev.forEach((p,m)=>{
     const h=(m+1)%row.length,sh=n?.8+.34*sin(tau*(m+.3)/n):r?[1,1.35,.64,.42,.58,.43,.74,1.1][m]:[1,.63,.45,.8][m]
     quad(p,prev[h],row[h],row[m],rows[j-1][5],[sh*.53,sh*.78,sh,sh*1.21])
    })
    prev=row
   })
   face(prev,rows.at(-1)[5],1.24)
  }
  const box=(x,y,z,w,h,d,c,r=0)=>form([[x,y-h/2,z,w,d,c],[x,y+h/2,z,w,d,c]],0,r)
  const gem=(x,y,z,w,h,d,c,n=5)=>form([[x,y-h/2,z,w*.44,d*.43,c],[x,y+.08*h,z,w,d,c],[x,y+h/2,z,w*.55,d*.52,c]],n)
  const line=(a,b,r,c,end=r,n=4)=>{
   const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A).normalize()
   const e=v.clone().cross(Math.abs(v.y)>.94?X3:Y3).normalize(),f=v.clone().cross(e)
   const p=(o,h,t)=>o.clone().addScaledVector(e,h*cos(t)).addScaledVector(f,h*sin(t)).toArray()
   for(let j=0;j<n;j++){
    const u=tau*j/n,t=tau*(j+1)/n
    quad(p(A,r,u),p(A,r,t),p(B,end,t),p(B,end,u),c,.86+.46*sin(u+.5))
   }
  }
  // A lathed profile around the local depth axis, with one or several angular sectors.
  const polar=(x,y,r,a,z)=>[x+r*cos(a),y+r*sin(a),z]
  function lathe(x,y,rows,n=12,start=0,span=tau){
   const p=([r,z],a)=>polar(x,y,r,a,z)
   for(let j=0;j<n;j++){
    const a=start+j*span/n,b=a+span/n
    for(let m=1;m<rows.length;m++){
     const A=rows[m-1],B=rows[m],v=[p(A,a)]
     if(A[0])v.push(p(A,b))
     v.push(p(B,b));if(B[0])v.push(p(B,a))
     const k=A[3]??(.81+.34*sin(a-.35)+.32*Math.pow(cos(3*a),8))
     face(v,A[2],k)
    }
   }
  }
  const disc=(x,y,z,r,c,n=10)=>lathe(x,y,[[r,z,c,1],[0,z]],n)
  const discX=(x,y,z,r,c,n=10)=>{for(let j=0;j<n;j++){const a0=tau*j/n,a1=tau*(j+1)/n;face([[x,y,z],[x,y+r*sin(a0),z+r*cos(a0)],[x,y+r*sin(a1),z+r*cos(a1)]],c,1.08)}}
  const mark=(x,y,z,w,h,side=1)=>g.plate('gyreway',768,196,gyrewayPlate,z,y,x,w,h,side*PI/2)

  // ===================================================================================================================
  // 1. GYREWAY TURN GATE PEDESTAL, GLOWING NEON-CYAN BEVELED RIMS & BACKLIT DECK ACCENTS
  //    Exact 1.04 x 2.54 m footprint preserved; plaques on both sides stay 100% clear.
  // ===================================================================================================================
  form([[0,.008,0,2.42,.95,ink],[0,.052,0,2.52,1,navy],[0,.254,0,2.54,1.04,steel],
        [0,.318,0,2.45,.96,'#615887'],[0,.328,0,2.42,.94,'#533f70']],0,.065)
  for(const s of S){
   const x=1.272*s
   // Recessed glowing neon-cyan end-bay light bar with dark steel ribs & floor spill glow.
   quad([x,.114,-.448],[x,.114,.448],[x,.250,.448],[x,.250,-.448],ink,.8)
   quad([x+s*.004,.125,-.428],[x+s*.004,.125,.428],[x+s*.004,.241,.428],[x+s*.004,.241,-.428],[blue,aqua,ice,aqua],1.15)
   quad([x+s*.007,.165,-.415],[x+s*.007,.165,.415],[x+s*.007,.205,.415],[x+s*.007,.205,-.415],ice,1.25)
   for(const rz of [-.22,0,.22])box(x+s*.006,.183,rz,.014,.128,.018,navy)
   gBurst(x+s*.02,.183,0,.46,.16,aqua,.62,'x',12)
   gBurst(x+s*.28,.012,0,.42,.56,aqua,.40,'flat',12)
   // Chamfered steel-and-bronze bezel housing around the GYREWAY TURN GATE plaque.
   box(0,.18,s*.521,1.56,.298,.038,steel,.014)
   box(0,.18,s*.528,1.58,.024,.026,gold)
   for(const cx of [-.75,.75])for(const cy0 of [.06,.30])box(cx,cy0,s*.538,.026,.026,.014,gold)
   mark(0,.177,s*.542,1.52,.298,s)
   // Glowing neon-cyan beveled rim strips bracketing both sides of the plaque & tracing upper deck lip.
   for(const dir of S){
    const bx=dir*1.015
    box(bx,.255,s*.516,.42,.024,.020,aqua)
    gQuad([bx-.21,.240,s*.528],[bx+.21,.240,s*.528],[bx+.21,.270,s*.528],[bx-.21,.270,s*.528],aqua,[.55,.55,.55,.55])
   }
   box(0,.325,s*.468,2.24,.014,.024,aqua)
   gQuad([-1.12,.332,s*.468],[1.12,.332,s*.468],[1.12,.332,s*.495],[-1.12,.332,s*.495],aqua,[.42,.42,0,0])
   // Tactile backlit deck accents: recessed cyan/violet deck channels & corner brass cleats.
   box(.96*s,.331,0,.22,.008,.68,ink,.016)
   box(.96*s,.335,0,.15,.006,.56,s>0?aqua:orchid)
   gBurst(.96*s,.340,0,.18,.34,s>0?aqua:orchid,.32,'flat',10)
   for(const cz of [-.38,.38])box(1.13*s,.335,cz,.052,.018,.052,gold,.008)
   // Heavy bronze mounting brackets flanking the portal sled.
   box(.36*s,.484,0,.184,.176,.37,copper,.029)
   box(.36*s,.482,s*.186,.156,.048,.024,gold)
   box(.36*s,.528,s*.186,.05,.024,.02,cream)
  }
  drop(0,.330,0,1.24,.49,ink,.96)
  // Stepped bronze, copper and gold mounting sled with crisp beveled risers.
  form([[0,.328,0,1.40,.66,plum],[0,.383,0,1.36,.63,copper],[0,.412,0,1.31,.575,gold],
        [0,.422,0,1.20,.51,rust],[0,.482,0,1.14,.46,silver]],0,.034)
  for(const s of S)for(const rx of [-.54,.54])box(rx,.395,s*.302,.042,.028,.02,cream)
  // Glowing seated world-cartridge dock on the sled (matches the empty cyan slot in the left tester!).
  box(.68,.362,.08,.184,.070,.248,ink,.023)
  box(.68,.395,.08,.168,.016,.232,aqua,.014)
  box(.68,.422,.08,.142,.072,.202,rose,.018)
  panel(.68,.432,.184,.114,.016,cream)
  gBurst(.68,.448,.08,.16,.18,rose,.45,'flat',10)
  gBurst(.68,.422,.19,.12,.09,aqua,.42,'z',8)

  // ===================================================================================================================
  // 2. HERO GYREWAY CIRCULAR PORTAL RING: SEGMENTED BEZEL, AMBER RIVET-BOLTS & TURQUOISE TRACKS
  // ===================================================================================================================
  // Continuous dark seam bed behind the 24 individually chamfered copper, bronze and gunmetal tiles.
  lathe(0,cy,[[.80,.184,ink],[1.016,.184,ink],[1.016,-.184,ink],[.80,-.184,ink],[.80,.184]],48)
  for(let j=0;j<24;j++){
   const t=j*tau/24,a=t-.126,b=t+.126,c=[copper,'#7e7b97','#434568','#a84a26'][j%4]
   const p=(r,q,z)=>polar(0,cy,r,q,z)
   const k=.84+.40*sin(t-.43)+.30*cos(4*t)
   quad(p(1.036,a,-.158),p(1.036,b,-.158),p(1.036,b,.158),p(1.036,a,.158),c,[k*.41,k*.67,k*1.39,k])
   // Machined outer rib highlight on alternating copper/steel armor plates.
   if(j%2===0)quad(p(1.044,a+.022,-.042),p(1.044,b-.022,-.042),p(1.044,b-.022,.042),p(1.044,a+.022,.042),j%4?steel:gold,[k*.7,k,k*1.3,k*.9])
   for(const u of [a,b])quad(p(1.006,u,-.156),p(1.036,u,-.156),p(1.036,u,.156),p(1.006,u,.156),ink)
   for(const s of S){
    const z=s*(j%2?.202:.218)
    quad(p(1.036,a,.158*s),p(1.036,b,.158*s),p(1.014,b,z),p(1.014,a,z),j%3?silver:gold,[.46,k,1.38,k*.74])
    quad(p(1.014,a,z),p(1.014,b,z),p(.830,b,z),p(.830,a,z),c,[k*.63,k*1.15,k*.8,k*.4])
    quad(p(.830,a,z),p(.830,b,z),p(.815,b,.176*s),p(.815,a,.176*s),steel,[k,k,.32,.43])
    for(const u of [a,b])quad(p(.816,u,.178*s),p(1.014,u,.158*s),p(1.014,u,z),p(.830,u,z),navy)
    if(j%2){
     quad(p(.932,a,z+s*.003),p(.932,b,z+s*.003),p(.900,b,z+s*.003),p(.900,a,z+s*.003),steel,[.52,.75,1.42,1])
     continue
    }
    // 12 chunky slotted bronze/gold rivet-bolts with glowing amber collar & warm additive glint!
    const [bx,by]=p(.928,t,z)
    lathe(bx,by,[[.072,z,ink],[.067,z+s*.014,bronze],[.061,z+s*.026,amber,1.15],[.056,z+s*.048,gold],
      [.045,z+s*.057,'#ffd372'],[0,z+s*.057]],10,t)
    const q=(u,v)=>[bx+u*cos(t)-v*sin(t),by+v*cos(t)+u*sin(t),z+s*.059]
    quad(q(-.048,-.008),q(.048,-.008),q(.048,.008),q(-.048,.008),ink)
    if(s>0)gBurst(bx,by,z+.064,.095,.095,amber,.34,'z',8)
   }
  }
  for(const s of S){
   // 10 o'clock vintage cream-and-tangerine pressure dial gauge.
   const z=s*.270,gx=-.665,gy=cy+.64
   lathe(gx,gy,[[.150,.19*s,ink],[.144,.225*s,copper],[.136,.246*s,silver],[.116,.262*s,cream,1.06],[0,.262*s]],16)
   for(let j=0;j<11;j++){
    const t=-.51+j*.42
    line(polar(gx,gy,.080,t,z),polar(gx,gy,.107,t,z),.004,ink,.004,3)
   }
   line([gx-.036,gy-.041,z+.006*s],[gx+.066,gy+.075,z+.006*s],.014,'#ff5a10',.005)
   disc(gx,gy,.286*s,.021,rust)
   if(s>0)gBurst(gx,gy,.288,.14,.14,cream,.22,'z',10)
   // Double-channel glowing turquoise/aqua inner energy track + radiant additive cyan ring halo!
   lathe(0,cy,[[.830,.177*s,'#003da3'],[.814,.185*s,blue,1.08],[.798,.194*s,aqua,1.22],
     [.774,.198*s,ice,1.3],[.760,.184*s,aqua,1.12],[.748,.150*s,'#0062d6']],48)
   gRing(0,cy,.202*s,.750,.838,ice,aqua,.68,0,40)
   gRing(0,cy,.200*s,.712,.766,aqua,blue,.45,0,36)
  }
  // Knurled solid brass tuning dial projecting cleanly on the lower-right with finger clearance & embossed arrows.
  {
   const dx=.905,dy=cy-.578,p=(r,a,z)=>polar(dx,dy,r,a,z)
   lathe(dx,dy,[[0,.154,ink],[.124,.180,ink],[.116,.256,copper],[.162,.268,gold],[.162,.356,gold],
    [.150,.368,rust],[.130,.370,'#ed9622'],[.115,.376,'#b85f14'],[0,.376]],24)
   for(let j=0;j<32;j++){
    const a=tau*j/32
    quad(p(.164,a,.268),p(.164,a+.098,.268),p(.164,a+.098,.356),p(.164,a,.356),[bronze,gold,cream,'#8c3818'])
   }
   face([p(.122,.93,.380),p(.048,.48,.380),p(.048,1.42,.380)],cream,1.15)
   disc(dx,dy,.380,.028,cream)
   for(const s of S){
    lathe(dx,dy,[[.204,.372,cream,1.15],[.218,.372]],6,0,s*.68)
    face([p(.180,s*.68,.373),p(.240,s*.68,.373),p(.210,s*.92,.373)],cream,1.15)
   }
   gBurst(dx,dy,.384,.18,.18,gold,.26,'z',12)
  }

  // ===================================================================================================================
  // 3. DEEP RECESSED MULTI-LAYERED COSMIC VORTEX, COMET RINGS, FLOATING STAR-SKIFFS & PARALLAX WORLD
  // ===================================================================================================================
  // Three visibly staggered polygonal lens-barrel annuli receding deeply behind the cyan gasket.
  const sleeve=[[.756,.160,'#2b0d5e'],[.732,.158,'#b56eff'],[.700,.114,'#5320b8'],[.700,.058,'#150c4e'],
    [.660,.054,'#5c60ff'],[.632,.018,'#291e74'],[.632,-.034,'#220b46'],[.602,-.038,'#db7aff'],
    [.572,-.082,'#5e2fc8'],[.572,-.156,'#2b1e88'],[.618,-.196,violet],[.752,-.164,navy],[.756,.160,'#2b0d5e']]
  for(let j=0;j<32;j++){
   const a=tau*j/32,b=a+tau/32
   for(let h=1;h<sleeve.length;h++){
    const [r,z,c]=sleeve[h-1],[R,Z,C]=sleeve[h],p=(rr,aa,zz)=>polar(0,cy,rr,aa,zz)
    const k=.68+.52*cos(4*a+h*.46)+.40*Math.pow(sin(3*a),6)
    quad(p(r,a,z),p(r,b,z),p(R,b,Z),p(R,a,Z),[c,c,C,C],[k,.28+k,k*1.45,k])
   }
  }
  // Additive glowing inner rim tracks on all three recessed stepped annuli for dazzling portal depth!
  gRing(0,cy,.156,.714,.744,cream,orchid,.62,0,36)
  gRing(0,cy,.052,.642,.676,ice,blue,.58,0,32)
  gRing(0,cy,-.040,.586,.622,orchid,violet,.64,0,32)
  gRing(0,cy,-.158,.545,.605,violet,blue,.48,0,28)
  // Peripheral swirling deep-indigo/violet cosmic nebula veil around outer bore (keeps center wide open!).
  for(let j=0;j<24;j++){
   const a=tau*j/24,b=a+tau/24,p=(rr,aa,zz)=>polar(0,cy,rr,aa,zz)
   const inner=.46+.06*sin(a*3+.7)
   quad(p(inner,a,-.19),p(inner,b,-.19),p(.63,b,-.17),p(.63,a,-.17),
    [violet,blue,'#220e5c','#391480'],1,[0,0,.46,.42])
  }
  // Three swirling translucent violet-orchid plasma vanes with bright lavender leading arcs & tip crystals.
  for(let j=0;j<3;j++){
   const v=(t,r=0)=>polar(0,cy,.655-.135*t+r,j*tau/3+.24+t*2.05,.040+.165*t)
   for(let i=0;i<14;i++){
    const t=i/14,u=(i+1)/14
    quad(v(t),v(t,.092-.054*t),v(u,.092-.054*u),v(u),[violet,rose,orchid,'#e2b8ff'],1,[.64,.22,.36,.85])
    quad(v(t),v(t,.014),v(u,.014),v(u),i>10?'#ffffff':'#f6a8ff',1.18)
    gQuad(v(t),v(t,.036),v(u,.036),v(u),[orchid,violet,orchid,cream],[.55,0,0,.72])
   }
   const [vx,vy,vz]=v(1)
   gem(vx,vy,vz,.078,.064,.046,'#fff5ff')
   disc(vx,vy,vz+.025,.022,'#ffffff')
   gBurst(vx,vy,vz+.028,.12,.12,orchid,.68,'z',10)
  }
  // Two tilted glowing cosmic comet rings crossing in depth (vivid cyan-ice & luminous orchid-violet).
  for(const s of S){
   const v=(a,r)=>[r*cos(a),cy+.88*r*sin(a),.088+.195*sin(a+s*1.13)]
   for(let j=0;j<40;j++){
    const a=j*tau/40,b=a+tau/40
    quad(v(a,.462),v(a,.485),v(b,.485),v(b,.462),s>0?[blue,ice,aqua,blue]:[violet,'#fff0ff','#ee9eff',violet],1.18)
    gQuad(v(a,.438),v(a,.512),v(b,.512),v(b,.438),s>0?aqua:orchid,[0,.52,.52,0])
   }
   // Blazing comet head + trailing sparkle motes gliding along each orbit.
   const ca=s>0?2.15:-.55
   const [cx0,cy0,cz0]=v(ca,.474)
   spark4(cx0,cy0,cz0,.044,'#ffffff',s>0?aqua:orchid,.82)
   for(let m=1;m<=4;m++){
    const [tx,ty,tz]=v(ca-s*m*.16,.474)
    gBurst(tx,ty,tz,.036-.006*m,.036-.006*m,s>0?ice:orchid,.58-.11*m,'cam',8)
   }
  }
  // Hand-laid terraced violet-peach salt islands. Each shelf tapers into a deep indigo fang underneath.
  const island=(x,y,z,w,h,d,flip=1)=>{
   const edge=(a,f,u)=>[x+w*f*cos(a),y+u*flip*h,z+d*f*sin(a)]
   for(let j=0;j<9;j++){
    const a=tau*j/9,b=a+tau/9,p=edge(a,1,0),q=edge(b,1,0)
    const v=i=>edge(tau*i/9,.77,-.28-.21*randomAt(i%9))
    face([[x,y+h*.12*flip,z],p,q],['#ffc6dc','#fff0ff','#c4c8ff'],[1.06,.82,1.28])
    quad(p,q,v(j+1),v(j),['#fff9f2','#d4b0ff','#7b4ec0','#4d4fb0'],.62+.72*randomAt(j))
    face([v(j),v(j+1),edge(0,.18,-1)],['#6545bc','#fe9399',navy],[.78,.87,.4])
   }
  }
  // Luminous sunset sky ribbon behind the miniature horizon. Clear air remains around it for real depth.
  for(let j=0;j<7;j++){
   const sky=(i,h)=>{
    const a=-1+i*2/7
    return [.414+a*.415,cy-.19+h*(.35-.13*a*a),-.43+.09*a*a]
   }
   quad(sky(j,0),sky(j+1,0),sky(j+1,1),sky(j,1),['#ffe994','#ffb191','#8d52ea','#331584'],1,[.95,.92,.16,.16])
  }
  island(.45,cy-.181,-.421,.393,.091,.052)
  island(.335,cy-.221,-.236,.265,.132,.098)
  island(.16,cy-.251,-.043,.24,.167,.108)
  island(-.105,cy-.306,.074,.165,.137,.123)
  island(-.27,cy-.398,.16,.142,.109,.118)
  island(.512,cy+.314,-.343,.198,.136,.09,-1)
  island(.382,cy+.407,-.265,.176,.089,.074,-1)
  // Broken floating white stone arches in true parallax behind the bore.
  for(const [ax,ay,az,r] of [[.056,cy+.084,-.224,.169],[.192,cy-.111,-.393,.084]]){
   const p=(a,u,d)=>[ax+cos(a)*u*r,ay+sin(a)*u*r,az+d*r]
   for(let j=0;j<7;j++){
    const a=.12+2.94*j/7,b=a+.41
    if(j===5)continue
    for(const s of S)quad(p(a,.67,s*.19),p(a,1,s*.19),p(b,1,s*.19),p(b,.67,s*.19),
     ['#8957be','#ffddc9','#fff9df','#efacbf'])
    for(const rr of [.67,1])quad(p(a,rr,.19),p(a,rr,-.19),p(b,rr,-.19),p(b,rr,.19),rr===1?silver:violet)
    for(const t of [a,b])quad(p(t,.67,.19),p(t,.67,-.19),p(t,1,-.19),p(t,1,.19),steel)
   }
  }
  // Candy-pink corkscrew spire rising from the sunlit salt terrace.
  for(const [sx,sy,sz,r] of [[.27,cy-.127,-.055,.111],[.198,cy-.188,-.084,.06]]){
   const p=t=>[sx+r*(1-t*.87)*sin(7.9*t),sy-r*(1-t*.87)*cos(7.9*t),sz+.04*t]
   for(let j=0;j<15;j++)line(p(j/15),p((j+1)/15),r*(.32-.016*j),j%3?rose:'#ff96b8',r*(.308-.016*j))
   const tip=p(1)
   gem(...tip,.028,.028,.032,cream)
   gBurst(tip[0],tip[1],tip[2]+.02,.07,.07,rose,.55,'cam',8)
  }
  // Tiny sculpted floating silver/gold alien star-skiffs banking through the cosmic vortex!
  function starSkiff(cx,cy0,cz,sc,yawA,bankA,hullCol,wingCol,glowCol){
   const cyw=cos(yawA),syw=sin(yawA),cbk=cos(bankA),sbk=sin(bankA)
   const pt=(lx,ly,lz)=>{
    const bx=lx*sc,by=(ly*cbk-lz*sbk)*sc,bz=(ly*sbk+lz*cbk)*sc
    return [cx+bx*cyw-bz*syw,cy0+by,cz+bx*syw+bz*cyw]
   }
   const nose=pt(1.25,0,0),tail=pt(-1.05,.06,0),topC=pt(.08,.30,0),botC=pt(.02,-.18,0)
   const wL=pt(-.42,.08,1.15),wR=pt(-.42,.08,-1.15),mL=pt(.32,.04,.32),mR=pt(.32,.04,-.32)
   // Sleek faceted delta hull & swept crescent wings.
   face([nose,mL,topC],hullCol,1.22);face([nose,topC,mR],hullCol,1.08)
   face([tail,topC,mL],steel,.82);face([tail,mR,topC],steel,.72)
   face([nose,botC,mL],navy,.55);face([nose,mR,botC],navy,.48)
   face([mL,wL,tail],wingCol,1.15);face([mR,tail,wR],wingCol,.95)
   face([wL,pt(-.78,.04,.55),tail],cream,1.05);face([wR,tail,pt(-.78,.04,-.55)],gold,.95)
   // Luminous cockpit dome & glowing ion thruster wake.
   const ck=pt(.24,.24,0)
   gem(ck[0],ck[1],ck[2],.44*sc,.26*sc,.34*sc,glowCol,6)
   const eng=pt(-1.12,.04,0),wake=pt(-2.35,.04,0)
   gBurst(eng[0],eng[1],eng[2],.55*sc,.55*sc,glowCol,.85,'cam',8)
   gQuad(pt(-1.05,.09,.08),pt(-1.05,-.01,-.08),wake,pt(-2.15,.06,.04),[cream,glowCol,glowCol,glowCol],[.8,.8,0,0])
  }
  starSkiff(-.27,cy+.24,-.04,.062,.32,.42,cream,gold,aqua)
  starSkiff(.33,cy+.15,-.15,.054,2.65,-.36,gold,silver,ice)
  starSkiff(-.15,cy-.17,-.10,.048,-.28,.30,silver,gold,orchid)
  // Chunky floating golden star play-token suspended mid-portal with glowing dotted star trail!
  lathe(-.055,cy+.018,[[0,.038,gold],[.084,.038,rust],[.084,.082,gold],[.072,.092,'#ffd024'],[0,.092]],16)
  for(let j=0;j<5;j++){
   const a0=j*tau/5+PI/2,a1=a0+tau/10
   face([polar(-.055,cy+.018,.062,a0,.094),[-.055,cy+.018,.094],polar(-.055,cy+.018,.024,a1,.094)],cream,1.2)
  }
  gBurst(-.055,cy+.018,.098,.16,.16,gold,.62,'z',12)
  for(let j=1;j<=6;j++){
   const tx=-.012+.043*j,ty=cy+.022+.013*j,tz=.092+.012*j
   gem(tx,ty,tz,.026,.021,.020,cream,4)
   gBurst(tx,ty,tz,.048,.048,gold,.45-.05*j,'cam',8)
  }

  // ===================================================================================================================
  // 4. WALL LINERS, BACK LUNETTE WINDOW WITH RIBBON MONORAIL, AND HANGING PRISMATIC CRYSTAL PENDANTS
  // ===================================================================================================================
  const palette=['#151330','#182346','#22214b','#201232','#362348']
  for(let i=0;i<12;i++){
   const x=-3.98+.731*i
   quad([x,0,-1.883],[x+.731,0,-1.883],[x+.731,5.36,-1.883],[x,5.36,-1.883],
    ['#203f65','#1e345f',palette[i%5],palette[(i+1)%5]],[.55,.78,1,.72])
  }
  for(let i=0;i<9;i++){
   const z=-1.89+i*.472
   quad([4.8,0,z],[4.8,0,z+.472],[4.8,5.43,z+.472],[4.8,5.43,z],
    ['#813554','#ff7b41','#6c203c','#501c46'],[.88,1.15,.72,.47])
  }
  // Lunette window over the demonstration niche: saucer-balcony skyline, twin pale moons & gliding ribbon train!
  {
   const point=(t,r,x)=>[x,2.18+1.43*r*sin(t),.28+1.76*r*cos(t)]
   for(let i=0;i<16;i++){
    const a=PI*i/16,b=a+PI/16
    face([point(a,1,4.787),point(b,1,4.787),[4.787,2.18,.28]],['#6d469e','#3a1e69','#ffbe78'])
    for(const [r,R,x,c] of [[1,1.04,4.72,gold],[1.04,1.15,4.69,plum],[1.15,1.17,4.66,rust]])
     quad(point(a,r,x),point(b,r,x),point(b,R,x),point(a,R,x),c,[.75,1,.5,.85])
   }
   for(const [y,z,r] of [[3.19,.79,.182],[3.004,1.04,.084]]){
    gem(4.748,y,z,.04,r*2,r*2,'#ffe7ce',10)
    gBurst(4.71,y,z,r*1.8,r*1.8,'#ffe6bd',.32,'x',10)
   }
   for(let j=0;j<11;j++){
    const z=-1.126+j*.281,h=.21+.74*randomAt(j+8)*sin(.5+j*.22)
    form([[4.68,2.18,z,.156,.2,plum],[4.68,2.18+h,z,.073,.082,'#a94886'],[4.68,2.29+h,z,.015,.017,cream]],6)
    for(const f of [.5,.88])form([[4.66,2.1+h*f,z,.089,.091,violet],[4.66,2.17+h*f,z,.27,.285,gold],
      [4.66,2.19+h*f,z,.264,.28,'#ffad7a']],5)
   }
   // Elevated gold sky-rail arc & sleek cream-and-cobalt offworld ribbon train gliding across the lunette!
   for(let j=0;j<10;j++){
    const t0=j/10,t1=(j+1)/10,z0=-1.18+2.85*t0,z1=-1.18+2.85*t1
    const y0=2.52+.52*sin(PI*t0),y1=2.52+.52*sin(PI*t1)
    line([4.64,y0,z0],[4.64,y1,z1],.014,gold,.014,4)
   }
   for(let k=0;k<3;k++){
    const tz=.02+k*.30,ty=2.92+.13*cos((k-1)*.55)
    box(4.61,ty,tz,.055,.092,.255,cream,.018)
    box(4.585,ty+.014,tz,.014,.034,.215,cobalt)
    box(4.585,ty-.026,tz,.012,.018,.235,gold)
   }
   box(4.694,2.157,.28,.243,.097,3.91,rust)
  }
  // Hanging prismatic crystal ceiling pendants on a curved bronze-and-gold choir rail (clear above portal & MOTERAY!).
  {
   let last
   const chimeCols=[ice,violet,rose,gold,blue,orchid,aqua]
   for(let j=0;j<=18;j++){
    const a=j*PI/18,x=.92-2.78*cos(a),z=-1.38+1.94*sin(a),y=3.64+.22*sin(a)
    const low=2.84+.30*sin(2.5*a)+.16*randomAt(j+22)
    const c=chimeCols[j%chimeCols.length],p=[x,y,z]
    if(last){
     line(last,p,.056,bronze,.056,6)
     line([last[0],last[1]-.055,last[2]],[p[0],p[1]-.055,p[2]],.022,gold,.022,5)
    }
    if(!(j%3))line(p,[x,5.44,z],.015,steel)
    last=p
    // Brass suspension stem & faceted crown cap.
    line(p,[x,low+.28,z],.018,gold)
    form([[x,y-.07,z,.14,.14,gold],[x,y-.14,z,.17,.17,bronze],[x,y-.18,z,.12,.12,cream]],6)
    // 6-sided faceted prismatic crystal pendant body with brilliant specular ribs & diamond point!
    const tip=[x+.035,low,z],top=[x,y-.17,z],rC=.098
    const corner=(m,t)=>[x+rC*cos(m*tau/6),t,z+rC*sin(m*tau/6)]
    for(let m=0;m<6;m++){
     const u=corner(m,low+.15),v=corner(m+1,low+.15),b=corner(m,y-.21),d=corner(m+1,y-.21)
     face([b,d,top],c,1.1)
     quad(u,v,d,b,[c,m%2?cream:ice,plum,c],[1.38,1.05,.42,.66])
     face([tip,u,v],[cream,c,ice],m%2?1.25:.82)
    }
    // Glowing inner crystal core flare on alternate brightest prisms.
    if(j%2===0)gBurst(x,(low+y-.18)*.5,z,.13,(y-low)*.34,c,.46,'cam',8)
    // Three dramatic tapered golden & ice-cyan volumetric light shafts pouring onto the floor!
    if(j===3||j===9||j===14){
     const shaftCol=j===9?ice:gold
     for(const s of S){
      gQuad([x-.06,low+.08,z],[x+.06,low+.08,z],[x+.52,.015,z+.38*s],[x-.34,.015,z+.38*s],shaftCol,[.32,.22,0,0])
     }
     gBurst(x,.014,z,.72,.82,shaftCol,.42,'flat',12)
     drop(x,.011,z,.58,.66,c,.38)
    }
   }
  }

  // ===================================================================================================================
  // 5. SATIN INDIGO FLOOR, RADIATING PORTAL LIGHT POOLS & WARM SUNLIT BRASS DECK INLAYS ALONG RIGHT BALUSTRADE
  //    Aisle z = +0.52..+2.38 remains 100% flat, wide open and walkable!
  // ===================================================================================================================
  for(let i=0;i<11;i++)for(let j=0;j<7;j++){
   const x=-3.4+i*.748,z=-1.40+j*.604
   quad([x-.372,.003,z-.30],[x+.372,.003,z-.30],[x+.372,.003,z+.30],[x-.372,.003,z+.30],
    [navy,'#483775',i>7?'#823754':'#332958','#4d407f'],.74+.42*randomAt(i+j*127))
  }
  // Inset curved brass orbit arcs sweeping around the hero console.
  for(const r of [1.59,2.13])for(let j=0;j<26;j++){
   const p=(i,w)=>[cos(i*.141-.27)*r,.006,sin(i*.141-.27)*(r*.76+w)]
   quad(p(j,0),p(j+1,0),p(j+1,.020),p(j,.020),gold,[.48,.82,.94,.52])
  }
  // Prismatic refracted light lozenges + radiating lavender/cyan rim light pools spilling across the floor!
  for(let i=0;i<26;i++){
   const x=-1.75+randomAt(i+72)*4.1,z=.56+randomAt(i+106)*1.48,c=[orchid,aqua,rose,'#b894ff',gold][i%5]
   quad([x-.16,.008,z],[x,.008,z-.115],[x+.16,.008,z],[x,.008,z+.115],c,1,[.18,.44,.66,.22])
  }
  // Radiating lavender, violet & electric-cyan floor rim pools spilling out from the Gyreway portal bore!
  gBurst(.02,.011,.68,1.95,1.15,violet,.54,'flat',16)
  gBurst(.02,.012,.84,1.35,.82,orchid,.48,'flat',14)
  gBurst(.02,.013,.96,.95,.54,aqua,.44,'flat',14)
  gBurst(-.95,.012,.72,.68,.46,aqua,.36,'flat',12)
  gBurst(1.05,.012,.78,.68,.46,gold,.32,'flat',12)
  drop(.01,.009,.11,1.98,1.09,violet,.92)
  drop(.03,.012,.08,1.86,.93,ink,1)
  card(0,.014,0,2.55,1.058,ink)

  // Warm sunlit brass deck inlays & electric-cyan curb rail along the right aisle balustrade (flush on floor, zero clutter!).
  {
   // Continuous cobalt & electric-cyan glowing curb inlay rail along right edge of open aisle (z = +2.31).
   quad([-2.95,.008,2.27],[4.15,.008,2.27],[4.15,.008,2.37],[-2.95,.008,2.37],cobalt,1.1)
   quad([-2.95,.010,2.295],[4.15,.010,2.295],[4.15,.010,2.345],[-2.95,.010,2.345],aqua,1.25)
   gQuad([-2.95,.012,2.22],[4.15,.012,2.22],[4.15,.012,2.38],[-2.95,.012,2.38],aqua,[0,0,.55,.55])
   // Flush warm sunlit brass deck border strips & segmented brass floor inlays beside the balustrade.
   quad([-2.90,.007,2.14],[4.05,.007,2.14],[4.05,.007,2.20],[-2.90,.007,2.20],gold,[.9,1.2,1.1,.85])
   quad([-2.90,.007,1.86],[4.05,.007,1.86],[4.05,.007,1.895],[-2.90,.007,1.895],amber,[.8,1.1,1.0,.75])
   for(let i=0;i<14;i++){
    const sx=-2.65+i*.48
    quad([sx-.18,.0065,1.91],[sx+.18,.0065,1.91],[sx+.18,.0065,2.12],[sx-.18,.0065,2.12],
     [amber,gold,cream,gold],.85+.22*sin(i*.9))
   }
   gBurst(-.2,.011,2.05,2.2,.45,gold,.26,'flat',14)
   // Balustrade rim polish hugging A2/I's existing y=1.30 tabletop west edge (z = +2.385, strictly in seams between cast cards!).
   box(-.64,1.296,2.384,2.54,.024,.026,cobalt)
   box(-.64,1.302,2.374,2.52,.012,.014,aqua)
   gQuad([-1.90,1.304,2.364],[.62,1.304,2.364],[.62,1.304,2.392],[-1.90,1.304,2.392],aqua,[.58,.58,0,0])
   // Slim brass knuckle-joint posts cleanly tucked in the 2cm gaps between A2/I's colored prism panels!
   for(let i=0;i<=10;i++){
    const px=-1.89+i*.25
    box(px,1.425,2.388,.020,.265,.024,gold,.004)
    box(px,1.560,2.388,.030,.024,.030,cream,.005)
    box(px,1.304,2.388,.028,.026,.028,amber,.005)
   }
   line([-1.89,1.552,2.388],[.61,1.552,2.388],.009,gold,.009,5)
   // Warm sunlit brass deck slat inlays flush on A2/I's y=1.302 top surface (clear of cards & pink near post!).
   for(let i=0;i<10;i++){
    const sx=-1.755+i*.25
    quad([sx-.11,1.302,2.47],[sx+.11,1.302,2.47],[sx+.11,1.302,3.26],[sx-.11,1.302,3.26],
     ['#ffdf8a',cream,'#f5b548',gold],.92+.18*cos(i*.8))
    quad([sx+.114,1.303,2.47],[sx+.128,1.303,2.47],[sx+.128,1.303,3.26],[sx+.114,1.303,3.26],bronze,.85)
   }
   box(-.64,1.298,3.306,2.52,.020,.020,aqua)
  }

  // ===================================================================================================================
  // 6. LEFT WALL GYREWAY DISPLAY BAYS (BOXED PORTAL KITS) & ANGLED HAND-CONTROLLER DEMO PODS
  // ===================================================================================================================
  const chips=[aqua,'#ff6736','#fb50b8',gold]
  function sample(x,y,z,r,c,withGlow=true){
   lathe(x,y,[[.70*r,z-.016,ink],[r,z-.016,steel],[r,z+.026,copper],[.86*r,z+.035,aqua,1.2],
       [.78*r,z+.036,violet],[.69*r,z+.006]],14)
   island(x,y-.37*r,z-.021,r*.64,r*.32,r*.24)
   gem(x+r*.16,y-.27*r,z-.02,r*.39,r*.77,r*.26,c,5)
   disc(x-r*.24,y+.21*r,z-.018,.16*r,cream)
   disc(x+.88*r,y-.45*r,z+.038,r*.19,gold)
   if(withGlow){
    gRing(x,y,z+.039,.72*r,.96*r,ice,aqua,.52,0,18)
    gBurst(x,y,z+.020,.55*r,.55*r,violet,.34,'z',10)
   }
  }
  // Warm amber-lit display shelf rail + glowing persimmon underside strip.
  box(-1.777,1.32,-1.684,3.38,.074,.40,copper,.025)
  panel(-1.777,1.34,-1.480,3.34,.044,gold)
  box(-1.777,1.278,-1.65,3.32,.018,.26,amber)
  gQuad([-3.42,1.26,-1.84],[ -.12,1.26,-1.84],[-.12,.72,-1.84],[-3.42,.72,-1.84],amber,[.34,.34,0,0])
  // Five sleek standing navy & gold boxed GYREWAY portal kits with overhead warm brass spot hoods!
  for(let j=0;j<5;j++){
   const x=-3.05+j*.645,c=chips[j%4]
   box(x,1.799,-1.813,.598,.870,.104,navy)
   for(const s of S){
    box(x+s*.281,1.792,-1.681,.040,.854,.250,navy)
    box(x+s*.280,2.189,-1.681,.054,.072,.260,gold)
    box(x+s*.296,1.792,-1.564,.014,.84,.018,gold)
    line([x+s*.124,2.203,-1.69],[x+s*.096,2.312,-1.69],.022,gold)
   }
   // Side-spine golden ringed-planet icon on the guest-facing left flank of each carton.
   discX(x-.303,1.86,-1.68,.042,gold,10)
   line([x-.307,1.832,-1.742],[x-.307,1.888,-1.618],.008,cream,.008,4)
   line([x-.114,2.314,-1.69],[x+.114,2.314,-1.69],.024,gold)
   box(x,1.494,-1.657,.588,.264,.266,ink,.022)
   box(x,2.202,-1.657,.596,.034,.266,steel)
   box(x,1.374,-1.525,.316,.060,.052,c,.014)
   gBurst(x,1.374,-1.494,.18,.045,c,.38,'z',8)
   mark(x,1.513,-1.518,.548,.179)
   sample(x,1.91,-1.626,.252,c,true)
   // Angled overhead brass spot-hood canopy casting warm amber light cone onto each kit!
   form([[x,2.392,-1.637,.44,.32,copper],[x,2.453,-1.678,.43,.365,gold],[x,2.939,-1.811,.345,.118,navy]])
   card(x,2.388,-1.639,.37,.21,cream)
   gBurst(x,2.38,-1.64,.22,.16,gold,.48,'flat',10)
   gQuad([x-.18,2.38,-1.62],[x+.18,2.38,-1.62],[x+.31,1.88,-1.52],[x-.31,1.88,-1.52],gold,[.34,.34,0,0])
  }

  // Sculpted GameCube-era ergonomic twin-grip hand controller (vivid cobalt & tangerine pods + kid's held controller!).
  function controller(x,y,z,r,c,emitGlow=true){
   // Contoured winged center chassis + glossy upper ridge.
   gem(x,y,z,r*2.05,r*1.06,r*.72,c,10)
   gem(x,y+.18*r,z+.16*r,r*1.65,r*.48,r*.44,c,8)
   // Swept ergonomic twin palm grips with dark rubber inner pads & contoured tips.
   for(const s of S){
    line([x+s*r*.66,y+.04*r,z],[x+s*r*.90,y-r*.42,z+r*.15],r*.46,c,r*.36,7)
    line([x+s*r*.90,y-r*.42,z+r*.15],[x+s*r*.84,y-r*.92,z+r*.28],r*.36,c,r*.22,7)
    gem(x+s*r*.84,y-r*.94,z+r*.29,r*.38,r*.32,r*.34,c,6)
    line([x+s*r*.64,y-.20*r,z+.10*r],[x+s*r*.72,y-.74*r,z+.22*r],r*.14,navy,r*.10,5)
   }
   // Recessed dark socket & oversized faceted pearl-ceramic octagonal thumb rocker on upper-left!
   disc(x-r*.46,y+.10*r,z+r*.395,r*.38,ink,12)
   lathe(x-r*.46,y+.11*r,[[r*.34,z+r*.40,navy],[r*.30,z+r*.46,silver],[r*.28,z+r*.54,cream,1.15],[0,z+r*.54]],8)
   // Crisp golden ringed-planet emblem on center bridge.
   disc(x,y-.22*r,z+r*.365,r*.14,gold,8)
   line([x-.22*r,y-.28*r,z+r*.38],[x+.22*r,y-.16*r,z+r*.38],r*.035,cream,r*.035,4)
   // Four tactile glowing cyan & gold action buttons in dark bezel collars on right shoulder!
   const btns=[[.28,.16,aqua],[.52,.22,ice],[.42,-.04,gold],[.66,.02,aqua]]
   for(const [bx,by,bc] of btns){
    const ux=x+bx*r,uy=y+by*r,uz=z+r*.395
    disc(ux,uy,uz,r*.135,ink,8)
    disc(ux,uy,uz+r*.025,r*.105,bc,8)
    if(emitGlow)gBurst(ux,uy,uz+r*.045,r*.20,r*.20,bc,.42,'z',8)
   }
  }

  // Lower-left angled hand-controller demo pod & world-cartridge tester bay (cantilevered over clear floor).
  {
   const x=-2.29
   form([[x,.44,-1.493,1.06,.73,plum],[x,.66,-1.176,1.22,1.195,copper],
         [x,.702,-1.177,1.245,1.16,navy],[x,1.21,-1.67,1.20,.18,gold]],0,.034)
   // Crisp gold outer picture-frame trim rails flanking the angled pod cabinet.
   for(const s of S){
    line([x+s*.61,.71,-.60],[x+s*.59,1.20,-1.58],.024,gold,.024,5)
    box(x+s*.612,.68,-.88,.026,.042,.60,gold)
   }
   box(x,.692,-.697,1.245,.046,.168,gold)
   box(x,.687,-.572,1.19,.036,.098,cream)
   gQuad([x-.58,.66,-.52],[x+.58,.66,-.52],[x+.58,.46,-.52],[x-.58,.46,-.52],gold,[.32,.32,0,0])
   // Palm-sized playable mini-Gyreway with tiny brass stand & glowing violet-cyan vortex!
   box(x-.367,.828,-1.04,.24,.044,.16,copper,.014)
   box(x-.367,.848,-1.04,.21,.014,.13,gold,.008)
   sample(x-.367,1.018,-1.045,.176,rose,true)
   // Three chunky collectible arched world cartridges + 1 glowing empty cyan socket (j === 3)!
   const cartTop=[ice,'#ff7a3c',emerald,aqua]
   for(let j=0;j<4;j++){
    const u=x-.067+j*.181,c=chips[j]
    box(u,.825,-.902,.168,.064,.186,ink,.012)
    box(u,.808,-.795,.165,.024,.026,j===3?aqua:steel)
    if(j===3){
     // Glowing backlit empty cyan socket (matches the cartridge active in the hero sled!).
     box(u,.858,-.902,.142,.014,.152,aqua,.01)
     box(u,.862,-.902,.108,.010,.118,ice,.008)
     gBurst(u,.878,-.902,.11,.11,aqua,.62,'flat',10)
     continue
    }
    // Chunky arched crystal-capped cartridge shell + 5 gold contact teeth + distinct miniature world diorama!
    form([[u,.885,-.956,.162,.116,c],[u,1.102,-.983,.166,.136,navy],[u,1.162,-.99,.072,.082,cartTop[j]]],0,.011)
    for(let i=-2;i<=2;i++)box(u+i*.028,.876,-.876,.016,.064,.022,gold)
    island(u,.958,-.875,.075,.037,.032)
    if(j===0){
     // Ice crystal spire world cartridge
     gem(u,1.032,-.866,.056,.158,.048,ice,5)
     gem(u-.036,1.005,-.866,.032,.10,.034,aqua,4)
     gem(u+.036,1.002,-.866,.030,.09,.034,cream,4)
    }else if(j===1){
     // Desert sandstone twin-arch cartridge
     box(u-.032,1.01,-.868,.024,.10,.032,'#ff7434')
     box(u+.032,1.01,-.868,.024,.10,.032,'#ff7434')
     box(u,1.062,-.868,.088,.028,.034,gold,.008)
    }else{
     // Lush emerald-gold jungle tower cartridge
     gem(u,1.028,-.866,.068,.135,.052,emerald,6)
     gem(u,1.078,-.866,.056,.064,.044,gold,5)
    }
   }
   // Angled lower controller demo pods: vivid cobalt (left) & tangerine (right) ergonomic controllers!
   for(const s of S){
    const u=x+s*.291,cCol=s<0?cobalt:'#ff551e'
    box(u,.775,-.642,.466,.188,.122,ink,.027)
    box(u,.680,-.565,.448,.056,.100,gold,.023)
    box(u,.766,-.586,.428,.018,.048,s<0?aqua:amber)
    gBurst(u,.765,-.55,.24,.12,s<0?aqua:amber,.34,'z',10)
    controller(u,.820,-.524,.178,cCol,true)
   }
  }

  // ===================================================================================================================
  // 7. DISTANT LOCK-AND-KEY DEMO DAIS & SHELF BOXES (toys42 — stays visible even if People are hidden!)
  // ===================================================================================================================
  {
   box(4.528,.072,-.074,.512,.137,3.307,plum,.044)
   box(4.534,.150,-.074,.504,.033,3.307,copper,.022)
   // Chunky mechanical numeral lock ("1   3") with copper shackle & glowing amber dial backlight.
   box(4.501,.543,-1.116,.408,.756,.914,ink,.057)
   for(const s of S){
    const u=-1.116+s*.204
    form([[4.308,.326,u,.168,.342,rust],[4.308,.394,u,.238,.346,navy],
     [4.308,.707,u,.238,.346,steel],[4.308,.761,u,.154,.340,steel]],6)
    for(let j=0;j<5;j++)box(4.196,.359,u+.044*(j-2),.026,.040,.020,gold)
    for(const yy of [.24,.854])gem(4.278,yy,u+.138*s,.086,.080,.088,gold)
   }
   gBurst(4.16,.562,-1.116,.38,.18,gold,.30,'x',10)
   g.plate('gy-drum',192,92,(a,w,h)=>word(a,'1   3',w*.5,h*.51,78,'#ffbd26','#391529',4),-1.116,.562,4.177,.66,.279,0)
   for(let j=0;j<8;j++){
    const p=t=>[4.497,.901+.254*sin(t*PI/8),-1.11+.278*cos(t*PI/8)]
    line(p(j),p(j+1),.038,gold)
   }
   // Shallow warm-lit upper wall shelf behind the lock stocked with 4 tiny colorful puzzle-lock houses (matching 04.png!).
   box(4.62,1.26,-.82,.34,.055,1.56,copper,.015)
   box(4.62,1.29,-.82,.32,.014,1.52,gold)
   gBurst(4.48,1.38,-.82,.75,.28,gold,.26,'x',10)
   for(let k=0;k<4;k++){
    const lz=-1.36+k*.36,hc=k<2?rose:cobalt,tc=k<2?gold:aqua
    box(4.59,1.46,lz,.20,.30,.28,hc,.018)
    box(4.59,1.64,lz,.18,.08,.24,k<2?copper:navy,.014)
    box(4.48,1.45,lz,.02,.14,.14,ink,.01)
    discX(4.466,1.45,lz,.045,tc,8)
   }
  }

  // ===================================================================================================================
  // 8. ALIEN VISITORS IN people2 (toggles cleanly with People button; aisle & plaque sightlines 100% clear!)
  // ===================================================================================================================
  peopleMode=true
  const lilac='#d89cf2',orchidSkin='#f4c6ff',mulberry='#8545a8',pupil='#0d1032'
  // Curious lavender alien kid in mustard-gold hooded jacket aiming a glowing cobalt Gyreway controller at the portal!
  {
   const x=-1.514,z=.019
   drop(x,.019,z,.41,.30,ink,.95)
   // Planted indigo trousers & chunky rust-and-gold boots.
   for(const s of S){
    const u=x+.105*s
    line([u,.095,z+s*.05],[x+.076*s,.39,z],.056,navy,.085)
    gem(u+.014,.061,z+s*.05,.186,.112,.130,rust,6)
    gem(u+.034,.068,z+s*.05,.176,.076,.132,gold,6)
   }
   // Padded mustard-gold hooded jacket with cinched bronze waist belt, hip pouch & folded draped hood!
   form([[x,.285,z,.382,.338,cream],[x,.312,z,.406,.344,gold],[x,.478,z,.288,.246,bronze],
    [x,.516,z,.294,.256,rust],[x,.542,z,.314,.278,gold],[x,.735,z,.362,.326,'#ff931e'],
    [x,.824,z,.238,.228,gold]],8)
   box(x+.076,.566,z+.138,.020,.372,.024,cream)
   // Belt buckle & cute leather satchel pouch on the kid's hip.
   box(x+.145,.500,z+.02,.042,.056,.068,gold,.008)
   box(x-.11,.465,z+.145,.11,.12,.075,copper,.018)
   box(x-.11,.515,z+.155,.11,.03,.080,gold,.01)
   // Sculpted draped mustard hood behind the neck.
   gem(x-.124,.772,z,.322,.232,.348,gold,8)
   gem(x-.075,.792,z,.255,.165,.285,cream,7)
   line([x,.788,z],[x+.034,.958,z],.074,mulberry,.054)
   // Broad triangular lilac-lavender alien head tilted eagerly up toward the floating token!
   form([[x+.058,.896,z,.174,.142,mulberry],[x+.042,.952,z,.324,.270,lilac],
    [x+.010,1.074,z,.482,.384,lilac],[x-.020,1.176,z,.302,.276,orchidSkin]],8)
   for(const s of S){
    // Three swept-back fin lobes per side (upper crest, mid ear-fin, lower cheek-fin).
    for(let j=0;j<3;j++){
     line([x-.042,1.125-.062*j,z+s*(.080+.015*j)],[x-.325-.052*j,1.128-.096*j,z+s*(.188-.01*j)],
       .102-j*.018,j===2?mulberry:j===1?lilac:orchidSkin,.008,6)
    }
    // Huge expressive side-set almond eyes with dark lashes, icy sclera, deep violet pupil & twin catchlights!
    const u=x+.158,v=z+s*.118
    gem(u,1.066,v,.148,.096,.112,ink)
    gem(u+.008,1.071,v+.022*s,.124,.078,.098,'#c6f0ff')
    gem(u+.039,1.084,v+.044*s,.074,.076,.076,pupil)
    gem(u+.059,1.106,v+.073*s,.020,.021,.019,ice,4)
    gem(u+.052,1.072,v+.070*s,.011,.011,.011,'#ffffff',4)
    // Raised mustard-gold jacket sleeves with cream cuffs & lilac three-fingered hands gripping the controller!
    const elbow=[x+.086,.575,z+s*.200],wrist=[x+.268,.750,z+.098*s]
    line([x+.058,.735,z+s*.110],elbow,.086,gold,.076,7)
    line(elbow,wrist,.086,gold,.052,7)
    line([x+.206,.696,z+s*.126],wrist,.069,cream,.060)
    gem(...wrist,.102,.100,.108,lilac)
   }
   // Excited open happy grin!
   gem(x+.196,.980,z+.068,.082,.052,.084,pupil)
   gem(x+.206,.968,z+.072,.048,.024,.052,'#ff78a8')
   // Glowing cobalt-blue Gyreway hand controller aimed straight at the portal + soft radial cyan uplight in people2!
   controller(x+.286,.780,z+.016,.110,cobalt,false)
   for(let j=0;j<10;j++){
    const a0=tau*j/10,a1=tau*(j+1)/10
    face([[x+.28,.82,z+.075],[x+.28+.18*cos(a0),.82+.18*sin(a0),z+.075],[x+.28+.18*cos(a1),.82+.18*sin(a1),z+.075]],
     aqua,1.1,[.36,0,0])
   }
  }
  // Distant coral tripod kid testing the numeral lock & tall ivory-coated attendant holding the glowing puzzle key!
  {
   const joint=(a,b,c,r)=>line(a,b,r,c,r*.78,6)
   const coral='#ff6555',x=4.403,z=-.225,y=.661
   drop(x,.172,z,.284,.406,ink,.96)
   gem(x,y,z,.298,.332,.324,coral,8)
   for(const i of [-1,0,1]){
    const foot=[x+(i?.067:-.094),.208,z+i*.291],knee=[foot[0]-.033,.399,z+.203*i]
    joint([x,y-.035,z],knee,coral,.05);joint(knee,foot,coral,.043)
    gem(...foot,.12,.066,.121,rust)
    const a=x-(i?0:.062),b=.972+.067*cos(i*2)-.043*i,d=z+.204*i
    line([x,y+.056,z],[a,b,d],.047,coral,.022)
    gem(a,b,d,.158,.154,.232,coral)
    gem(a-.066,b,d,.086,.114,.155,cream)
    gem(a-.093,b,d-.011,.058,.078,.082,pupil)
    gem(a-.119,b+.016,d-.026,.020,.026,.020,ice,4)
   }
   joint([x,y,z],[x-.064,.607,z-.224],coral,.039)
   joint([x-.064,.607,z-.224],[4.275,.733,-.785],coral,.033)
   joint([x,y,z],[x-.112,.812,.056],coral,.037)
   // Tall ivory-coated long-necked attendant demonstrating the glowing faceted golden puzzle key.
   const a=4.536,b=.912
   drop(a,.174,b,.234,.422,ink,.95)
   for(const s of S){
    joint([a,.862,b+.075*s],[a,.211,b+.121*s],navy,.083)
    gem(a-.032,.21,b+.123*s,.186,.09,.115,ink)
   }
   form([[a,.372,b,.321,.561,'#ffe6ce'],[a,.878,b,.28,.35,silver],[a,1.118,b,.186,.235,cream],
    [a,1.345,b,.261,.411,'#fff8e2'],[a,1.411,b,.177,.188,cream]],8)
   line([a,1.396,b],[a-.046,1.731,b-.081],.075,lilac,.053)
   line([a-.167,.382,b-.059],[a-.096,1.106,b],.014,coral)
   line([a-.096,1.106,b],[a-.137,1.346,b-.124],.015,coral)
   form([[a-.068,1.637,b-.109,.188,.176,mulberry],[a-.049,1.794,b-.059,.354,.520,lilac],
    [a-.023,1.895,b,.264,.332,orchidSkin]],8)
   for(const s of S){
    gem(a-.186,1.763,b-.089+s*.12,.092,.060,.125,ink)
    gem(a-.217,1.775,b-.108+s*.12,.036,.030,.062,ice)
    const e=[a-.081,1.072,b+s*.207],p=[a-.247,s<0?1.318:1.003,b-.486]
    joint([a,1.316,b+s*.149],e,cream,.064)
    joint(e,p,cream,.052)
    gem(...p,.128,.096,.098,lilac)
   }
   const kp=i=>[4.26,1.471+.136*sin(i*tau/8),.404+.136*cos(i*tau/8)]
   for(let j=0;j<8;j++)line(kp(j),kp(j+1),.025,gold)
   line([4.26,1.358,.399],[4.26,1.113,.408],.026,gold)
   box(4.257,1.161,.361,.066,.066,.092,gold)
   gem(4.26,1.47,.405,.112,.168,.168,aqua,5)
   // Radiant golden key-jewel halo (lives in people2 alpha so it hides cleanly with the attendant!).
   for(let j=0;j<10;j++){
    const a0=tau*j/10,a1=tau*(j+1)/10
    face([[4.22,1.47,.405],[4.22,1.47+.28*sin(a0),.405+.28*cos(a0)],[4.22,1.47+.28*sin(a1),.405+.28*cos(a1)]],
     gold,1.2,[.58,0,0])
   }
  }
  peopleMode=false

  // Mount merged batches: toys42 (opaque, transparent, additive) + people2 (opaque, transparent).
  const meta=[
   [g,3,false,false,'Gyreway • stepped gate and choir'],
   [g,4,true,false,'Gyreway • glass and light'],
   [g,3,true,true,'Gyreway • vortex, cyan tracks and prism glow'],
   [gPeople,3,false,false,'Gyreway • alien visitors'],
   [gPeople,4,true,false,'Gyreway • visitor shadows and uplight']
  ]
  batches.forEach(({p,c,i},layer)=>{
   if(!p.length)return
   const [rigTarget,stride,trans,addBlend,label]=meta[layer]
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(c,stride))
   geo.setIndex(i)
   const mat=addBlend
    ?new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.68,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
    :new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:trans,depthWrite:!trans})
   if(trans&&!addBlend)mat.forceSinglePass=true
   rigTarget.mesh(geo,mat,0,0,0,1,1,1).name=label
  })
  pool('night2',-33.6,F2+.02,47.0,1.8,'#9a5cff',.3);lamp('night2',-33.6,F2+1.5,47.0,'#8a6cff',3.5,5)
}
