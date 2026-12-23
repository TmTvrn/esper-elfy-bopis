// The Sector 13 Lava Cube, a cracked basalt cube with a glowing top, its expedition kits and the crystal gondolas on the rail
// overhead. Product sheet #329; the logo on sheet #330 is not used.
import * as T from 'three'
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {mixPoints} from '../../core/points.mjs'
import {FY,add,enamel} from './lava-kit.mjs'
import {tau} from '../../core/math.mjs'

// Where the cube stands. u runs right of its front face, w out of it.
export const CX=18.6, CZ=34.2
const TH=64.6*Math.PI/180            // front faces east-south-east, toward the walk and the A4 threshold
const SC=1.22
export const loc=(u,w)=>[CX+SC*(u*cos(TH)+w*sin(TH)),CZ+SC*(u*sin(TH)-w*cos(TH))]   // u right of the front face, w out of it
export const BY=.5
export const [tx,tz]=loc(0,0)

export function buildLavaCube(){
 const {sign}=ctx
 {
  // The unmarked vault keeps the same local axes, half-metre rock and
  // 1.55 × 1.20 × 1.30 m shell (zero letters/logos on the vault). Everything shares one baked enamel batch.
  const {loop,quad,tri,join,lid,rod,gem,shade,mix,finish}=enamel('Sector 13 · basalt vault and expedition kits')
  const dark='#180e24',iron='#353349',steel='#73839e',silver='#e1edff',copper='#aa4726',gold='#ffab37',cream='#fff3bb'
  const fire='#ff4306',sun='#ffb00d',lemon='#fff589',green='#afed19',jade='#195349',lav='#9d68a8'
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
  function spurGear(f,x,y,z0,z1,rIn,rOut,teeth,lo,hi,phase=0){
   const gRing=d=>loop(teeth*4,(t,i)=>{const r=i%4<2?rOut:rIn;return f(x+r*cos(t+phase),y+r*sin(t+phase),d)})
   join(gRing(z0),gRing(z1),lo,hi,true)
   for(const d of [z0,z1])lid(gRing(d),f(x,y,d),hi,lo)
  }
  // Tapering incandescent magma cracks with dark charred basalt lips and white-hot cores.
  function vein(f,pts,w=.012,c=fire,lip=true){
   let prev
   pts.forEach(([x,y,z],i)=>{
    const l=pts[Math.max(0,i-1)],h=pts[Math.min(pts.length-1,i+1)],a=Math.atan2(h[1]-l[1],h[0]-l[0])
    const r=w*(i===0||i===pts.length-1?.32:.84+.46*randomAt(i+3))
    const ks=lip?[-2.25,-1.55,-.72,0,.72,1.55,2.25]:[-1.6,-.72,0,.72,1.6]
    const row=ks.map((k,j)=>{
     const mid=lip?3:2,edge=lip&&(j===1||j===5)
     return f(x-k*r*sin(a),y+k*r*cos(a),z+.002+(j===mid?.004:edge?.005:0))
    })
    const inks=lip?['#21102a','#5e1a32',c,'#fff9b8',c,'#6e182c','#21102a']:['#7c2038',c,'#fff8b0',c,'#9b1c27']
    if(prev)for(let j=0;j<ks.length-1;j++)quad(prev[j],row[j],row[j+1],prev[j+1],inks[j],inks[j],inks[j+1],inks[j+1])
    prev=row
   })
  }
  // Multi-faceted charred-basalt shell catching lavender skylight above and molten bounce below.
  const shell=(v,r)=>rect(top(F),0,0,v,.635-r,.533-r,.119-r*.63)
  const layers=[[0,.065,'#572136'],[.072,0,'#22132e'],[.44,-.006,'#381e46'],[.90,0,'#543060'],[.962,.034,'#8b5692'],[.985,.081,'#bc77a4']]
  let last
  for(const [y,r,c] of layers){
   const edge=shell(y,r)
   if(last)join(last[0],edge,last[1],c,true)
   last=[edge,c]
  }
  lid(last[0],F(0,.985,0),'#65365e','#ff6d2e')
  lid(shell(0,.065),F(0,0,0),dark)
  // Craggy chiseled volcanic rock cheek facets hugging the four vertical chamfered corners and crown shoulders.
  for(const sx of [-1,1])for(const sz of [-1,1]){
   for(let k=0;k<3;k++){
    const yy=.17+k*.33+(randomAt(sx*7+sz*11+k)-.5)*.05
    const s=.058+.026*randomAt(k*5+sx+sz*3)
    gem(F(sx*.592,yy,sz*.492),s*1.1,s*1.55,s*1.05,k===0?'#2a142d':'#3c204a',k===2?lav:'#78457c',sx*.016)
   }
   gem(F(sx*.48,.968,sz*.39),.115,.046,.105,'#4d2652','#b36ea0',sx*.012)
  }
  for(const [f,z] of [[F,.533],[B,.533],[R,.635],[L,.635]]){
   for(const [x,y,r] of [[-.421,.835,.035],[-.346,.925,.013],[.424,.15,.025],[.391,.084,.013],[.353,.899,.031],[.298,.89,.014],[-.465,.22,.022],[.47,.79,.024]]){
    const u=x*(z>.6?.79:1)
    const pit=loop(6,t=>f(u+r*cos(t),y+r*.82*sin(t),z+.003)),rim=loop(6,t=>f(u+r*1.28*cos(t),y+r*sin(t),z+.002))
    join(pit,rim,'#9d5d7e','#442146',true);lid(pit,f(u,y,z+.001),dark,'#2d1330')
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
   vein(f,[[.18,.006,z],[.14,.079,z],[.17,.143,z],[.134,.19,z+.026]],.009)
   vein(f,[[-.26,.953,z-.027],[-.179,.884,z],[-.04,.905,z],[.061,.866,z],[.106,.957,z-.028],[.165,.984,z-.075]],.011)
  }
  // Dramatic branching incandescent fissures wrapping over front, top and right volcanic edges.
  vein(F,[[-.22,.981,.459],[-.18,.956,.507],[-.15,.9,.533],[-.244,.874,.533],[-.283,.803,.538]],.011)
  vein(F,[[-.53,.74,.51],[-.47,.79,.533],[-.37,.84,.533],[-.244,.874,.533]],.008)
  vein(F,[[.098,.82,.552],[.143,.884,.533],[.12,.925,.521],[.18,.962,.5],[.201,.984,.456]],.013)
  vein(F,[[.416,.609,.553],[.472,.626,.533],[.516,.68,.533],[.567,.707,.482],[.635,.768,.414]],.015)
  vein(F,[[.472,.626,.533],[.495,.52,.533],[.53,.43,.52],[.585,.35,.46]],.010)
  vein(R,[[-.414,.768,.635],[-.31,.817,.635],[-.27,.892,.635],[-.186,.961,.603],[-.165,.985,.558]],.014)
  vein(R,[[-.414,.768,.635],[-.384,.54,.635],[-.41,.426,.635],[-.372,.274,.635],[-.4,.107,.635]],.011)
  vein(R,[[-.384,.54,.635],[-.29,.59,.635],[-.22,.66,.635]],.008)
  vein(F,[[.117,.01,.477],[.081,.068,.533],[.112,.131,.533],[.181,.169,.54]],.015)
  vein(F,[[-.18,.02,.48],[-.14,.09,.533],[-.09,.15,.536]],.010)
  vein(B,[[-.484,.085,.533],[-.46,.278,.533],[-.49,.377,.533],[-.465,.604,.533],[-.507,.825,.533],[-.446,.951,.506]],.012)
  // Countersunk titanium hatch, perimeter hex bolts, copper spring hinge, interlocking cutaway gears & crossed pressure lock.
  plate(F,0,.49,.544,.453,.365,.064,.023,dark,dark)
  plate(F,0,.49,.56,.436,.347,.052,.019,'#36405a','#9baec6')
  plate(F,0,.49,.571,.384,.3,.057,.016,'#1a142b','#44374d')
  plate(F,0,.329,.578,.352,.126,.044,.014,dark,'#2c1524')
  // Perimeter hex rivets framing the bolted titanium faceplate.
  for(const u of [-.34,-.17,0,.17,.34])for(const s of [-1,1])dial(F,u,.49+s*.316,.564,.013,iron,silver,6,.01)
  for(const v of [-.14,.14])for(const s of [-1,1])dial(F,s*.402,.49+v,.564,.013,iron,silver,6,.01)
  // Recessed dark cutaway bay behind the X-lock revealing interlocking brass & steel spur gears.
  plate(F,0,.628,.582,.345,.152,.042,.012,dark,'#23142e')
  spurGear(F,0,.628,.584,.604,.168,.196,16,'#6e341c',gold,.12)
  for(const sx of [-1,1])for(const sy of [-1,1]){
   spurGear(F,sx*.228,.628+sy*.088,.585,.603,.054,.074,9,sx>0?copper:iron,sx>0?cream:silver,sy*.4)
   dial(F,sx*.228,.628+sy*.088,.608,.024,dark,gold,6,.008)
  }
  for(const s of [-1,1]){
   for(const t of [-1,1])dial(F,s*.383,.49+t*.293,.564,.018,dark,gold,6)
   plate(F,s*.282,.628,.592,.073,.106,.024,.027,iron,steel)
   plate(F,s*.285,.63,.604,.044,.064,.016,.018,dark,iron)
   plate(F,s*.204,.63,.62,.086,.023,.009,.03,'#66444a',silver)
   plate(F,-.458,.49+s*.172,.59,.074,.054,.012,.076,copper,gold)
   for(const n of [-1,1])rod(F(-.466,.49+s*.172+n*.033,.598),F(-.466,.49+s*.172+n*.033+.024,.598),.044,copper,8,.044,gold)
   dial(F,-.424,.49+s*.172,.594,.014,dark,cream,6,.009)
  }
  rod(F(-.466,.344,.594),F(-.466,.642,.594),.022,copper,8)
  for(let i=0;i<9;i++)rod(F(-.466,.362+i*.029,.595),F(-.466,.375+i*.029,.595),.033,'#d36320',8,.034,'#ffe7a0')
  for(const [r,w,c,h] of [[.162,.616,dark,steel],[.141,.625,steel,silver],[.132,.628,dark,copper],[.096,.638,iron,steel]])dial(F,0,.628,w,r,c,h,18)
  for(const s of [-1,1])for(const t of [-1,1]){
   const arm=(u,v,w)=>F(s*(u-v)*.707,.628+t*(u+v)*.707,w)
   plate(arm,.104,0,.665,.103,.038,.012,.045,'#554451','#c0cfea')
   plate(arm,.111,0,.668,.041,.014,.008,.009,dark,iron)
   plate(arm,.191,0,.678,.029,.051,.01,.041,iron,silver)
   dial(arm,.191,0,.683,.012,copper,cream,6)
  }
  button(F,0,.628,.675,.072,sun)
  gem(F(0,.628,.706),.042,.042,.024,fire,'#fffee0')
  // Two bare rollers. Model only the visible half of each knurled collar + emerald jewel bearings.
  rod(F(-.319,.329,.568),F(.319,.329,.568),.06,dark,10)
  for(const s of [-1,1]){
   button(F,s*.302,.329,.605,.052,green)
   const barrel=(x,r,a)=>F(s*x,.329+r*sin(a),.568+r*cos(a))
   const stripe=['#5b3142','#76434d','#564157','#726583','#b8aad1','#fff4fd','#c6bdd4','#655775','#544960','#9b8ca4','#635267']
   for(let j=0;j<10;j++){
    const a=(j-5)*.324,b=a+.324,lo=stripe[j],hi=stripe[j+1]
    quad(barrel(.014,.108,a),barrel(.194,.108,a),barrel(.194,.108,b),barrel(.014,.108,b),lo,shade(lo,.8),shade(hi,.8),hi)
    for(const x of [.012,.193,.235]){
     quad(barrel(x,.113,a),barrel(x+.009,.113,a),barrel(x+.009,.113,b),barrel(x,.113,b),dark,hi,lo,dark)
     quad(barrel(x,.113,a),barrel(x,.113,b),barrel(x,.055,b),barrel(x,.055,a),iron,dark,dark,iron)
    }
   }
   for(let i=0;i<24;i++){
    const a=(i-12)*.133,b=a+.133,r=i%2?.108:.118,q=i%2?.118:.108
    quad(barrel(.201,r,a),barrel(.237,r,a),barrel(.237,q,b),barrel(.201,q,b),i%2?steel:dark,i%2?silver:iron,i%2?iron:dark,i%2?steel:iron)
   }
  }
  // Sliding cheek cutaway on R: twin copper guide pins, interlocking brass flywheel & side valve gear-wheel,
  // faceted glowing cyan coolant disc, cyan/amber core piston and hot tangerine energy seed.
  dial(R,0,.49,.654,.215,dark,'#5c1d28',14,.012)
  dial(R,0,.49,.657,.125,fire,sun,12,.006)
  for(const s of [-1,1]){
   rod(R(-.205,.49+s*.238,.651),R(-.205,.49+s*.238,1.016),.020,copper,7,.020,gold)
   rod(R(-.205,.49+s*.238,.656),R(-.205,.49+s*.238,.706),.036,copper,7,.036,gold)
   rod(R(-.205,.49+s*.238,.919),R(-.205,.49+s*.238,.968),.035,copper,7,.035,cream)
  }
  // Central stepped glowing cyan/amber core piston axle.
  rod(R(0,.49,.65),R(0,.49,.81),.052,copper,10,.046,gold)
  rod(R(0,.49,.81),R(0,.49,.93),.038,'#068ca3',10,.042,'#b8fff8')
  rod(R(0,.49,.92),R(0,.49,1.006),.034,fire,8,.030,lemon)
  // Main toothed brass flywheel + interlocking smaller brass/copper side valve gear-wheel.
  spurGear(R,0,.49,.704,.766,.143,.176,12,copper,gold,0)
  dial(R,0,.49,.770,.118,'#74301e',gold,12)
  dial(R,0,.49,.782,.068,gold,cream)
  for(let j=0;j<6;j++)dial(R,.091*cos(j*tau/6),.49+.091*sin(j*tau/6),.780,.019,dark,copper,6)
  spurGear(R,-.162,.312,.682,.734,.076,.098,9,'#8c381c','#ffd268',.25)
  dial(R,-.162,.312,.740,.046,copper,cream,8,.01)
  rod(R(-.162,.312,.64),R(-.162,.312,.758),.020,dark,6,.020,gold)
  // Secondary upper-rear meshing pinion for crisp interlocking mechanical depth.
  spurGear(R,.168,.632,.678,.722,.058,.076,8,iron,steel,.18)
  dial(R,.168,.632,.728,.028,copper,gold,6,.008)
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
  join(glass(.806,.148),glass(.851,.164),'#00768d','#96fff2',true)
  for(let i=0;i<12;i++){
   const a=glass(.851,.164),b=glass(.879,.084),j=(i+1)%12
   quad(a[i],a[j],b[j],b[i],i%2?'#e8fffd':'#82ffea','#2ee6f2','#007c9e','#b8ffff')
   if(i%2===0)rod(R(.086*cos(i*tau/12),.49+.086*sin(i*tau/12),.878),R(.158*cos(i*tau/12),.49+.158*sin(i*tau/12),.852),.007,'#ffffff',4)
  }
  dial(R,0,.49,.888,.084,'#008491','#c2fffb')
  gem(R(0,.49,.932),.096,.098,.094,fire,'#fff9b2')
  // Glowing radial energy corona petals framing the hot core seed.
  for(let i=0;i<6;i++){
   const a=i*tau/6+.3
   gem(R(.078*cos(a),.49+.078*sin(a),.935),.032,.032,.022,fire,lemon)
  }
  plate(R,0,.49,1.049,.251,.305,.057,.075,iron,'#99698d')
  lid(rect(R,0,.49,.973,.247,.3,.057),R(0,.49,.973),'#3a1426','#d9551e')
  dial(R,0,.49,.978,.112,'#822414','#ffab2e',10,.008)
  plate(R,0,.49,1.059,.205,.269,.048,.018,dark,steel)
  for(const s of [-1,1])dial(R,-.205,.49+s*.238,1.061,.025,copper,cream,6)
  for(const x of [-.096,0,.096])plate(R,x,.49,1.071,.027,.17,.02,.02,iron,silver)
  // Molten bubbling fire caldera crown, central incandescent amber crystal and floating mint refraction ring.
  const ring=(r,h)=>loop(18,t=>F(r*cos(t),h+.009*sin(5*t),r*.83*sin(t)))
  join(ring(.435,.984),ring(.352,1.036),'#d6280c',fire,true)
  join(ring(.352,1.036),ring(.235,1.076),fire,sun)
  lid(ring(.235,1.076),F(0,1.116,0),sun,'#ffffe4')
  // Glossy bubbling molten lava domes & droplets around the caldera pool.
  for(let i=0;i<10;i++){
   const a=i*tau/10+.25,rr=.15+.18*randomAt(i+21),sz=.026+.024*randomAt(i+37)
   const bp=F(rr*cos(a),1.052+(1-rr)*.045,rr*.82*sin(a))
   gem(bp,sz*1.15,sz*.82,sz*1.15,fire,'#fffac4')
  }
  crystal(F,0,1.052,0,.128,.282,'#ff4800',sun,'#ffffdb')
  // Flanking small glowing amber crystal splinters emerging beside the heart crystal.
  for(const [ox,oz,rr,hh] of [[-.11,.05,.046,.13],[.12,-.04,.042,.12],[.03,.11,.038,.105]]){
   crystal(F,ox,1.055,oz,rr,hh,fire,sun,'#fff9c2')
  }
  for(let i=0;i<24;i++){
   const r=.18+randomAt(57+i)*.26,t=i*2.4,h=1.08+randomAt(i+88)*.86,s=.013+randomAt(i+66)*.014
   gem(F(r*cos(t),h,r*sin(t)),s,s*1.6,s,fire,'#fffab5',.009)
  }
  // Crisp double-rimmed hovering mint-aqua refraction ring above the caldera.
  join(ring(.255,1.674),ring(.255,1.694),'#4afce8','#f0fffb')
  join(ring(.278,1.682),ring(.255,1.694),'#20d8d8','#ccfff8')
  // Wispy translucent rising smoke-glow plumes (2 merged vertex-colored translucent meshes = 0 extra draw calls vs Pass 1).
  {
   function plumeBatch(name,opacity,blending,ribbons){
    const pxyz=[],prgb=[],pidx=[]
    const colOf=h=>new T.Color(h)
    for(const {ox,oy,oz,h,w0,w1,twist,sway,phase,cLo,cMid,cHi} of ribbons){
     const steps=14,a0=colOf(cLo),a1=colOf(cMid),a2=colOf(cHi),base=pxyz.length/3
     for(let i=0;i<=steps;i++){
      const t=i/steps,yy=oy+h*t
      const env=Math.sin(t*Math.PI)*.85+(1-t)*.28
      const hw=(w0*(1-t)+w1*t)*env
      const ang=phase+t*twist
      const sx=sin(t*5.4+phase)*sway*(.35+t),sz=cos(t*4.6+phase)*sway*(.35+t)
      const cx=ox+sx,cz=oz+sz,dx=cos(ang)*hw,dz=sin(ang)*hw
      const c=t<.45?a0.clone().lerp(a1,t/.45):a1.clone().lerp(a2,(t-.45)/.55)
      const cr=Math.round(c.r*255),cg=Math.round(c.g*255),cb=Math.round(c.b*255)
      pxyz.push(cx-dx,yy,-(cz-dz),cx,yy,-cz,cx+dx,yy,-(cz+dz))
      prgb.push(Math.round(cr*.72),Math.round(cg*.62),Math.round(cb*.58),cr,cg,cb,Math.round(cr*.72),Math.round(cg*.62),Math.round(cb*.58))
      if(i<steps){
       const k=base+i*3,n=k+3
       pidx.push(k,k+1,n+1,k,n+1,n,k+1,k+2,n+2,k+1,n+2,n+1)
      }
     }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pxyz,3))
    g.setAttribute('color',new T.Uint8BufferAttribute(prgb,3,true))
    g.setIndex(pidx)
    const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,blending}))
    m.name=name;add('volcano2',m)
   }
   const py0=FY+BY+1.06*SC
   plumeBatch('Sector 13 · smoke glow outer',.24,T.NormalBlending,[
    {ox:tx,oy:py0,oz:tz,h:2.55,w0:.34,w1:.56,twist:3.2,sway:.16,phase:0.3,cLo:'#ff8938',cMid:'#ffb574',cHi:'#ffd8b8'},
    {ox:tx,oy:py0,oz:tz,h:2.35,w0:.29,w1:.48,twist:-2.9,sway:.14,phase:1.9,cLo:'#ff7326',cMid:'#ffaa6b',cHi:'#ffcca8'},
    {ox:tx,oy:py0+.12,oz:tz,h:2.10,w0:.26,w1:.42,twist:2.4,sway:.12,phase:3.4,cLo:'#ff9c42',cMid:'#ffc48a',cHi:'#ffe1c8'},
    {ox:17.45,oy:FY+.22,oz:31.45,h:1.05,w0:.14,w1:.24,twist:2.6,sway:.06,phase:0.8,cLo:'#ffa354',cMid:'#ffd4ae',cHi:'#fff0e2'}
   ])
   plumeBatch('Sector 13 · smoke glow core',.28,T.AdditiveBlending,[
    {ox:tx,oy:py0-.04,oz:tz,h:1.45,w0:.24,w1:.14,twist:2.2,sway:.07,phase:0.9,cLo:'#ffbb38',cMid:'#ff8c24',cHi:'#ff621c'},
    {ox:tx,oy:py0-.04,oz:tz,h:1.30,w0:.21,w1:.12,twist:-2.0,sway:.06,phase:2.5,cLo:'#ffe26e',cMid:'#ff9e34',cHi:'#ff6e20'}
   ])
  }
  // Basalt colonnade, clutch console and grounded terracotta flagstones in deck coordinates.
  const FL=-.044
  const P=frame(CX,0,CZ,TH)
  const ground=(r,y)=>loop(20,t=>P(r*cos(t),y,r*sin(t)))
  join(ground(1.24,FL+.002),ground(.82,FL+.004),'#8a474c','#240e24')
  join(ground(.803,FL-.002),ground(.84,.501),'#24132a','#58203a',true)
  lid(ground(.84,.501),P(0,.501,0),dark)
  for(let i=0;i<18;i++){
   const t=tau*i/18,x=.84*cos(t),z=.84*sin(t),h=z>.54?.172+.07*randomAt(i):.297+.193*randomAt(i+5)
   const lip=(s,v)=>loop(6,a=>P(x+s*cos(a+t),v,z+s*sin(a+t)))
   join(lip(.224,FL),lip(.182,h-.053),'#22122c','#6b3464',true)
   join(lip(.182,h-.053),lip(.144,h),'#71315e','#b97196',true)
   lid(lip(.144,h),P(x,h+.015,z),'#944f7e','#d18096')
   if(i%3===0)rod(P(x*.82,FL+.012,z*.82),P(x*1.04,FL+.012,z*1.04),.016,fire,4,.011,lemon)
  }
  // Scalloped jade enamel plunger console with brass trim, lime palm plunger & 3 glass-domed orange energy cells.
  const consoleEdge=y=>[[-.481,.587],[.481,.587],[.507,.78],[.354,.96],[0,1.027],[-.354,.96],[-.507,.78]].map(([x,z])=>P(x,y-.19*(z-.7),z))
  join(consoleEdge(.14),consoleEdge(.34),dark,copper,true)
  join(consoleEdge(.34),consoleEdge(.372),gold,cream,true)
  lid(consoleEdge(.372),P(0,.352,.8),jade,'#4c8868')
  const consoleTop=(x,y,z)=>P(x,z-.19*(-y-.7),-y)
  button(consoleTop,-.297,-.815,.404,.114,green)
  for(let i=0;i<3;i++){
   const x=-.081+.17*i,z=.841-.025*i,y=.369-.19*(z-.7),h=.062+i*.045
   dial(consoleTop,x,-z,.380,.076,copper,gold)
   dial(consoleTop,x,-z,.386,.064,dark,copper)
   rod(P(x,y+.019,z),P(x,y+h,z),.052,fire,8,.054,lemon)
   gem(P(x,y+h,z),.058,.048,.058,sun,'#ffffd4')
   // Crisp translucent-look glass cloche cap & specular highlight stripe.
   rod(P(x,y+h+.002,z),P(x,y+h+.026,z),.056,'#ffe9a8',8,.042,'#ffffff')
   rod(P(x-.038,y+.024,z+.038),P(x-.038,y+h+.018,z+.038),.007,'#ffffff',4)
  }
  // Beveled terracotta & dusty-rose flagstones with baked radial magma glow and deep base contact shadow.
  const tile=(x,z,dy=0)=>[x,FL+dy,z]
  function tone(x,z,v=0){
   const r=Math.hypot(x-CX,z-CZ)
   let c=mix('#b9736b','#ffae54',Math.max(0,1-r*.40))
   if(r<1.55)c=mix(c,'#542336',Math.max(0,1-(r-.75)/.80)*.48)
   return shade(c,.93+.13*v)
  }
  for(let i=0;i<9;i++)for(let j=0;j<8;j++){
   const x=14.995+i*.93,z=29.8+j*.94,u=x+.916,v=z+.926,vv=randomAt(i*17+j*29)
   const c=[tone(x,z,vv),tone(u,z,vv),tone(u,v,vv),tone(x,v,vv)]
   const mx=(x+u)/2,mz=(z+v)/2,mc=tone(mx,mz,vv+.15)
   tri(tile(x,z),tile(u,z),tile(mx,mz,.002),c[0],c[1],mc)
   tri(tile(u,z),tile(u,v),tile(mx,mz,.002),c[1],c[2],mc)
   tri(tile(u,v),tile(x,v),tile(mx,mz,.002),c[2],c[3],mc)
   tri(tile(x,v),tile(x,z),tile(mx,mz,.002),c[3],c[0],mc)
   quad(tile(x,z),tile(u,z),tile(u,z+.020,.001),tile(x,z+.020,.001),'#7e3d47','#8a464e',c[1],c[0])
   quad(tile(x,z),tile(x+.020,z,.001),tile(x+.020,v,.001),tile(x,v),'#6e3442',c[0],c[3],'#7c3d49')
  }
  // Glowing lava veins inlaid directly into the basalt/terracotta flagstones, radiating from the vault base.
  for(const points of [
   [[.47,.42],[.9,.28],[1.29,.35],[1.56,.19],[1.826,.29],[2.08,.16]],
   [[1.56,.19],[1.645,-.085],[1.98,-.238],[2.31,-.65]],
   [[.72,-.31],[1.2,-.48],[1.32,-.79],[1.84,-1.04],[2.16,-1.24]],
   [[.0,-.53],[.12,-.95],[-.084,-1.31],[.02,-1.55],[.25,-1.76]],
   [[-.084,-1.31],[-.49,-1.408],[-.66,-1.64]],
   [[-.58,.11],[-1.02,.42],[-1.35,.35],[-1.62,.66]],
   [[.65,.78],[1.12,1.02],[1.48,1.18],[1.82,1.04]]
  ])vein((u,v,w)=>[CX+u,w,CZ+v],points.map(([u,v])=>[u,v,FL+.003]),.030,fire,true)
  // Low round charred-basalt ember-vent brazier on the left plaza beside the path bend.
  {
   const Bz=frame(17.45,FL,31.45,0)
   const br=(r,y)=>loop(10,t=>Bz(r*cos(t),y,r*sin(t)))
   lid(br(.42,.003),Bz(0,.004,0),'#2a1226',dark)
   join(br(.34,0),br(.30,.14),'#26142e','#66345d',true)
   join(br(.30,.14),br(.24,.18),'#753a64','#b8698c',true)
   lid(br(.24,.18),Bz(0,.15,0),fire,'#fff390')
   for(let i=0;i<6;i++){
    const a=i*tau/6+.2
    gem(Bz(.13*cos(a),.18,.13*sin(a)),.052,.038,.052,'#2a132b','#ff7a14')
   }
   crystal(Bz,0,.16,0,.075,.16,fire,sun,'#fffcd0')
  }
  // Magma-crawler creatures: faceted basalt shells split by glowing fiery cracks, golden eyes, stubby clawed legs.
  function boulder(f,role){
   const tech=role==='tuner',nap=role==='sleep',baby=role==='baby',h=tech?.193:.169
   const belly=(r,y)=>loop(9,t=>f(r*sin(t),y,r*.876*cos(t)))
   // Grounded dark contact shadow directly under the creature.
   lid(belly(.215,.003),f(0,.003,0),'#261024',dark)
   // Four stubby faceted basalt legs with tiny clawed wedge toes (baby in a joyful mid-trot stride!).
   for(const x of [-1,1])for(const z of [-1,1]){
    const stride=baby?(x*z>0?.026:0):0
    const swing=baby?(x*z>0?.028:-.022):0
    const foot=(r,v)=>loop(5,t=>f(x*(.106-v*.22)+r*sin(t),v+stride,z*.082+swing+r*cos(t)))
    join(foot(.056,.010),foot(.063,.048),'#2e1428','#934455',true)
    join(foot(.063,.048),foot(.036,.106),'#573149','#ba695b',true)
    lid(foot(.056,.010),f(x*.106,stride+.008,z*.082+swing),dark)
    // Tiny sculpted basalt wedge claws on the front of each stubby foot.
    for(const c of [-1,0,1]){
     const cl=f(x*.106+c*.022,stride+.016,z*.082+swing+(z>0?.056:.042))
     gem(cl,.011,.011,.018,'#261228','#b56768')
    }
   }
   const jaw=belly(.126,.064),girth=belly(.172,h),brow=belly(.148,h+.086),scalp=belly(.092,h+.140)
   for(let j=0;j<9;j++){
    girth[j][1]+=.029*sin(j*4.1)*(tech?1.14:1)
    const k=(j+1)%9
    if(j===8)girth[0][1]=f(0,h,0)[1]
    const a=girth[j],b=girth[k]
    const p=mixPoints(a,jaw[j],.105),q=mixPoints(b,jaw[k],.105)
    quad(jaw[j],jaw[k],q,p,'#31152b','#432038','#8e405c','#54223f')
    quad(p,q,b,a,fire,sun,'#fff6a0',fire)
    quad(a,b,brow[k],brow[j],j%2?'#4d213c':'#401a3a','#52263f','#98536a','#753754')
    quad(brow[j],brow[k],scalp[k],scalp[j],'#7d3755','#a85263','#e89284','#8e4764')
    // Bright fiery vertical plate-seam cracks bisecting selected stone facets.
    if(j===1||j===3||j===6||j===7){
     const m0=mixPoints(a,b,.46),m1=mixPoints(a,b,.54),u0=mixPoints(brow[j],brow[k],.47),u1=mixPoints(brow[j],brow[k],.53)
     quad(m0,m1,u1,u0,fire,sun,'#fff6a0',fire)
    }
   }
   lid(scalp,f(0,h+.156,0),'#a45769','#ffad42')
   // Glossy three-drip molten orange-gold topknot on baby & sleepy magma-crawlers.
   if(!tech)for(let k=-1;k<=1;k++){
    const t=f(k*.104,h+.148-Math.abs(k)*.026,.060),q=f(k*.036,h+.198,.012)
    rod(q,t,.027,sun,6,.016,fire);gem(t,.029,.042,.025,fire,'#fff49e')
   }
   for(const s of [-1,1]){
    const eye=(x,y,z)=>f(s*.07+x,h+.042+y+s*(tech?.013:0),.131+z-x*s*.39)
    if(nap)rod(eye(-.034,.004,.014),eye(.034,.009,.014),.010,dark,5)
    else{
     dial(eye,0,0,.015,.055,dark,copper)
     dial(eye,0,0,.022,.044,'#ff8f05','#fff69e')
     dial(eye,.004,.008,.028,.026,dark,'#512833')
     dial(eye,.012,.019,.034,.010,'#ffffff',cream,6)
     dial(eye,-.011,-.010,.033,.005,'#ffffff',cream,5)
    }
    if(tech){
     dial(eye,0,.074,.014,.071,copper,gold)
     dial(eye,0,.074,.023,.058,'#437424','#d6ff33')
     dial(eye,-.016,.094,.031,.013,cream,'#ffffff',5)
    }
   }
   const lips=(r,y,z)=>loop(10,t=>f(r*cos(t),h+y+r*.61*sin(t),z))
   lid(lips(.082,-.033,.156),f(0,h-.041,.161),dark,'#7a0e18')
   lid(lips(.050,-.053,.163),f(0,h-.065,.166),fire,'#ffea66')
   for(const s of [-1,1])quad(f(s*.018,h+.004,.163),f(s*.040,.001+h,.163),f(s*.036,h-.021,.163),f(s*.017,h-.019,.163),cream)
   if(tech){
    rod(f(-.199,.089,.117),f(-.221,.296,.114),.016,copper,6,.014,gold)
    rod(f(-.248,.295,.114),f(-.194,.295,.114),.010,gold,5)
    for(const s of [-1,1])rod(f(-.221+s*.026,.290,.114),f(-.227+s*.026,.398,.114),.008,steel,5,.009,silver)
    gem(f(-.177,.177,.11),.056,.044,.056,'#572037','#c47066')
   }
  }
  // Tuner magma-crawler perched on the right shoulder of the plinth, inspecting the exposed brass gear.
  const shoulder=frame(19.16,.265,34.96,1.416,1.06)
  rod([19.16,FL,34.96],[19.16,.265,34.96],.275,dark,7,.23,'#9d5a7e')
  boulder(shoulder,'tuner')
  // Adorable baby magma-crawler trotting happily along the inner edge of the left curving lava stepping-stone path
  // (hugs the north curb so the full walking lane stays completely clear and navigable).
  boulder(frame(19.92,.024,32.56,1.88,1.24),'baby')
  // Flush glowing 3-toed magma footprints trailing along the dark stepping stones.
  for(const [px,pz,pa,fade] of [
   [19.50,32.32,1.65,.15],[19.72,32.45,1.76,.05],[20.16,32.63,1.84,.12],
   [20.42,32.72,1.88,.28],[20.68,32.78,1.92,.48],[20.94,32.83,1.95,.68]
  ]){
   const f=top(frame(px,.026,pz,pa))
   const glow=mix('#fff9a6',fire,fade)
   lid(loop(7,t=>f(.049*cos(t),.060*sin(t),0)),f(0,0,.002),fire,glow)
   for(let j=-1;j<=1;j++)lid(loop(5,t=>f(.042*j+.018*cos(t),.080+.017*sin(t),0)),f(.042*j,.080,.002),sun,glow)
  }
  // Right foreground LAVA CUBE retail shelving bay fitted to the narrow south end of the Ridge screen.
  const K=frame(20.92,0,36,0)
  // Artichoke-green stepped sheet-metal cabinet with warm amber back-wash and copper cornice.
  plate(K,0,1.44,.054,.382,1.355,.065,.077,'#163235','#477346')
  quad(K(-.33,2.52,.058),K(.33,2.52,.058),K(.33,1.82,.058),K(-.33,1.82,.058),'#5e4b2e','#665030','#2a3e38','#283c36')
  quad(K(-.33,1.73,.058),K(.33,1.73,.058),K(.33,1.02,.058),K(-.33,1.02,.058),'#5e4b2e','#665030','#283c36','#263834')
  quad(K(-.33,.94,.058),K(.33,.94,.058),K(.33,.59,.058),K(-.33,.59,.058),'#5a4228','#644a2c','#243532','#223230')
  for(const s of [-1,1]){
   plate(K,s*.364,1.47,.306,.034,1.34,.024,.322,'#1d4c3e','#719c5c')
   rod(K(s*.382,.52,.44),K(s*.382,2.62,.44),.014,copper,5,.014,gold)
  }
  plate(K,0,2.64,.36,.425,.055,.03,.42,copper,gold)
  for(const y of [.55,.97,1.767,2.554]){
   plate(K,0,y,.424,.418,.044,.021,.46,copper,cream)
   // Warm glowing golden shelf top surface & crisp cast shadow band immediately beneath each shelf lip.
   quad(K(-.33,y+.044,.412),K(.33,y+.044,.412),K(.33,y+.044,.05),K(-.33,y+.044,.05),'#b86e34','#e38c46','#241624','#201420')
   if(y>.6){
    quad(K(-.33,y-.045,.410),K(.33,y-.045,.410),K(.33,y-.045,.055),K(-.33,y-.045,.055),'#ffb944','#ffd96e','#6e3c24','#663620')
    quad(K(-.33,y-.046,.058),K(.33,y-.046,.058),K(.33,y-.135,.058),K(-.33,y-.135,.058),dark,dark,'#263835','#263835')
    rod(K(-.28,y-.046,.34),K(.28,y-.046,.34),.014,sun,5,.014,'#fff7b8')
    for(const x of [-.167,.167])dial(top(K),x,-.225,y-.054,.074,sun,'#fffac4',8)
   }
  }
  function pack(x,y,a,refill=false,rear=false){
   const dHalf=rear?.052:refill?.098:.105
   const f=frame(20.92+x,y,rear?35.885:refill?35.79:35.72,a),h=refill?.228:.554,w=refill?.092:.150
   const base=refill?'#9e2a18':'#4e2168',tip=refill?'#ff8c3a':'#c558dd'
   const outline=(v,u,d)=>[f(-u,v,d),f(u,v,d),f(u,v,-d),f(-u,v,-d)]
   join(outline(0,w,dHalf),outline(h,w,dHalf),base,tip)
   join(outline(h,w,dHalf),outline(h+.054,w*.88,.024),tip,refill?gold:'#92dc22',true)
   lid(outline(h+.054,w*.88,.024),f(0,h+.055,0),base)
   // Die-cut cream carry-handle arch with dark slot cutout.
   for(const s of [-1,1])rod(f(s*w*.54,h+.044,0),f(s*w*.48,h+.100,0),.016,cream,5)
   rod(f(-w*.54,h+.100,0),f(w*.54,h+.100,0),.017,cream,5)
   quad(f(-w*.42,h+.054,.014),f(w*.42,h+.054,.014),f(w*.38,h+.086,.014),f(-w*.38,h+.086,.014),dark)
   if(rear)return
   if(refill){
    // Chunky orange/copper collector tin with beveled copper clasp bezel & glowing multi-hue crystal cluster inside.
    plate(f,0,.114,dHalf+.004,.080,.094,.024,.012,copper,gold)
    plate(f,0,.114,dHalf+.009,.068,.081,.020,.008,'#4f142a','#9e3336')
    for(const s of [-1,1])dial(f,s*.070,.196,dHalf+.006,.011,copper,cream,5,.006)
    for(const [i,c0,c1] of [[-1,fire,sun],[0,'#ff6a08','#fff9a8'],[1,'#ff279f','#ff9be4']]){
     crystal(f,i*.033,.044,dHalf+.024,.022,.146-.044*Math.abs(i),c0,c1,'#ffffff')
    }
    return
   }
   // Crisp electric-lime side gusset with three miniature step-by-step assembly illustrations.
   for(const s of [-1,1]){
    const side=(u,v,d)=>f(s*(w+d),v,-s*u)
    quad(side(-dHalf,0,.001),side(dHalf,0,.001),side(dHalf,h,.001),side(-dHalf,h,.001),'#6b9914','#bce01c','#eeff8c',green)
    for(let i=0;i<3;i++){
     const v=.447-.16*i
     plate(side,0,v,.004,.054,.049,.012,.004,base,tip)
     if(i>0)dial(side,0,v,.008,.029,copper,cream,7,.005)
     if(i===1)dial(side,.044,v,.008,.017,'#068ca3','#a8fff8',6,.005)
     if(i<2)tri(side(-.017,v-.064,.006),side(.017,v-.064,.006),side(0,v-.091,.006),base)
     if(i===2)for(const j of [-1,1])rod(side(j*.025,v-.025,.009),side(-j*.025,v+.025,.009),.006,cream,4)
    }
   }
   // Glowing jagged volcanic crater cutout framing the detailed miniature mechanical Lava Cube front.
   plate(f,0,.19,dHalf+.009,.136,.168,.038,.019,fire,'#fff39c')
   plate(f,0,.19,dHalf+.015,.126,.157,.032,.010,dark,'#6b2844')
   plate(f,0,.195,dHalf+.043,.108,.128,.025,.056,iron,steel)
   dial(f,0,.235,dHalf+.051,.069,dark,iron)
   for(const s of [-1,1]){
    rod(f(s*.055,.178,dHalf+.066),f(-s*.055,.292,dHalf+.066),.014,'#695366',5,.014,silver)
    rod(f(s*.006,.124,dHalf+.051),f(s*.080,.124,dHalf+.051),.037,steel,8,.038,silver)
    dial(f,s*.084,.124,dHalf+.065,.016,jade,green,6,.006)
   }
   dial(f,0,.235,dHalf+.082,.028,sun,'#fffcd0',8)
   // Preserved LAVA CUBE retail carton branding (front-row hero packs only, zero extra sign calls).
   for(const [line,v] of [['Lava',.494],['Cube',.407]]){
    const [px,py,pz]=f(0,v,dHalf+.003)
    sign(line,px,FY+py,pz,.269,.079,'#702989',a,cream)
   }
   // Cute round drooling magma-rock mascot medallion badge on the lower right of the box.
   dial(f,.088,.064,dHalf+.082,.049,cream,cream)
   dial(f,.088,.064,dHalf+.090,.040,dark,'#854765')
   for(const s of [-1,1])dial(f,.088+s*.014,.071,dHalf+.098,.009,lemon,cream,5,.005)
   gem(f(.097,.036,dHalf+.102),.008,.021,.007,'#14bbca','#c1ffff')
  }
  // Upper shelf: 2 hero LAVA CUBE boxes + 1 depth-staggered rear stock box cleanly inside shelf depth.
  pack(-.155,1.811,.02);pack(.17,1.811,.278);pack(-.17,1.811,.02,false,true)
  // Middle shelf: 1 hero LAVA CUBE box + rear stock box + sleepy baby magma-crawler in a straw-lined pink display tray.
  pack(-.15,1.013,.081);pack(-.17,1.013,.03,false,true)
  const tray=frame(21.09,1.018,35.75,.15,.838)
  boulder(tray,'sleep')
  plate(tray,0,.054,.191,.192,.062,.015,.068,'#782553','#e86ea2')
  // Golden shredded-straw nest lip peeking along the top rim of the cutout display tray.
  for(let i=-4;i<=4;i++)gem(tray(i*.036,.116,.168),.026,.016,.022,'#d99530','#fff39c',i*.004)
  // Lower shelf: 3 chunky burnt-orange/copper collector tins + 2 miniature volcanic ember-lantern collectibles up front.
  for(const tx0 of [-.235,-.015,.205])pack(tx0,.595,.064,true)
  for(const [lx,lz] of [[-.125,35.635],[.305,35.665]]){
   const ml=frame(20.92+lx,.595,lz,0)
   rod(ml(0,0,0),ml(0,.024,0),.044,copper,8,.038,gold)
   rod(ml(0,.134,0),ml(0,.172,0),.052,copper,8,.018,gold)
   gem(ml(0,.080,0),.037,.054,.037,fire,'#fffab5')
   for(let k=0;k<4;k++){
    const aa=k*tau/4+.4
    rod(ml(.039*cos(aa),.024,.039*sin(aa)),ml(.043*cos(aa),.136,.043*sin(aa)),.006,copper,4,.006,gold)
   }
  }
  // Left pavilion post (north return of PL-E1): hanging rolled trail map & hiker's olive backpack with twin coral clips.
  const packWall=frame(20.72,0,31.433,Math.PI)
  for(const v of [1.595,2.864]){
   for(const s of [-1,1])rod(packWall(.183*s,v-.219,.067),packWall(0,v,.057),.012,copper,5,.011,gold)
   dial(packWall,0,v,.067,.033,copper,gold)
  }
  plate(packWall,0,2.238,.082,.218,.356,.01,.034,'#e4b572','#fff5c4')
  for(const v of [1.882,2.594]){
   rod(packWall(-.258,v,.082),packWall(.258,v,.082),.034,copper,8,.034,cream)
   for(const s of [-1,1])gem(packWall(s*.268,v,.082),.022,.024,.022,copper,gold)
  }
  for(let i=0;i<4;i++){
   const x=.081*cos(i*3.1),v=2.002+i*.148
   if(i)rod(packWall(x,v,.086),packWall(.081*cos((i-1)*3.1),v-.148,.086),.010,copper,4)
   tri(packWall(x-.076,v-.009,.093),packWall(x+.071,v-.009,.093),packWall(x-.012,v+.088,.093),jade,'#60ab69',green)
   dial(packWall,x,v-.024,.099,.020,fire,gold,6,.005)
  }
  // Olive hiker's backpack with dark wall contact shadow, twin coral straps, brass buckles, side pockets & amber diamond badge.
  plate(packWall,0,1.028,.060,.224,.328,.078,.024,dark,'#1b2e2e')
  plate(packWall,0,1.032,.186,.206,.310,.074,.180,'#223937','#8d9e49')
  plate(packWall,0,.922,.226,.172,.120,.042,.064,'#334b38','#7f934b')
  plate(packWall,0,1.230,.235,.210,.140,.048,.105,'#4f6c34','#b2c45c')
  for(const s of [-1,1])plate(packWall,s*.218,.94,.162,.038,.115,.026,.095,'#294035','#708242')
  for(const x of [-.108,.108]){
   plate(packWall,x,1.023,.256,.024,.124,.012,.040,'#9e392a','#ff6c55')
   plate(packWall,x,1.049,.272,.041,.028,.009,.028,copper,cream)
  }
  gem(packWall(0,1.240,.248),.062,.092,.025,fire,'#fff8a8')
  finish()
 }
 // Twin crystal gondolas & warm hanging copper-crater ember-lanterns along the Sector 13 overhead pavilion beams.
 // All attachments sit on the roof layer so the deck cutaway opens cleanly.
 {
  const {loop,join,lid,tri,rod,gem,finish}=enamel('Sector 13 · crystal gondola','roof')
  // Twin hanging emerald-teal crystal gondola baskets on the curved overhead brass rail.
  for(const [a,trail] of [[.52,true],[.67,false]]){
   const u=7.7*sin(a),v=7.7*cos(a)-3.1
   const basket=(x,h,z)=>[17.2+.503*u-.864*v+x,5.58+h,22+.864*u+.503*v+z]
   const tier=(r,h)=>loop(8,t=>basket(r*sin(t),h,r*cos(t)))
   join(tier(.252,-.912),tier(.366,-.609),'#09505a','#2ec4ab',true)
   join(tier(.368,-.628),tier(.368,-.576),'#ab592e','#ffe099',true)
   lid(tier(.252,-.912),basket(0,-.948,0),'#104047')
   lid(tier(.358,-.591),basket(0,-.591,0),'#1c4255')
   for(const s of [-1,1]){
    rod(basket(.282*s,-.602,.102*s),basket(.068*s,-.107,0),.019,'#ce7036',5,.024,'#ffe678')
    gem(basket(.068*s,-.07,0),.048,.048,.032,'#824222','#ffdb7a')
   }
   for(let i=0;i<5;i++){
    const t=i*2.42
    gem(basket(.18*sin(t),-.552,.18*cos(t)),.122,.192,.112,i%2?'#e8289a':'#ff560f',i%2?'#ffc6f0':'#fffb92',.054*sin(t))
   }
   if(trail)for(let i=0;i<7;i++){
    const x=.297+.038*sin(i),h=-.61-.104*i,p=basket(x,h,.188),q=basket(x+.025,h-.13,.218)
    rod(p,q,.014,'#4b6734',4)
    const tip=basket(x+.162*(i%2?1:-1),h-.17,.199)
    tri(p,tip,q,'#608833','#cafd4b','#80b01d')
   }
  }
  // Warm hanging copper-crater ember-lanterns suspended from timber/oxblood pavilion beams overhead.
  function emberLantern(x,y,z,ax,az){
   // Dark oxblood-timber pavilion drop-hanger + horizontal timber/brass cross-arm tying cleanly to ceiling (y=7.32).
   rod([x+ax,7.32,z+az],[x+ax,y+.58,z+az],.065,'#4c2648',6,.056,'#7a4168')
   rod([x+ax,y+.58,z+az],[x,y+.54,z],.036,'#8c4226',5,.032,'#f2a84b')
   rod([x+ax,y+.22,z+az],[x+ax*.35,y+.55,z+az*.35],.020,'#9e4e2a',4,.018,'#ffcf6e')
   rod([x,y+.54,z],[x,y+.24,z],.018,'#cc7a32',5,.018,'#ffe391')
   // Inverted copper crater hood + glowing warm amber concave diffuser + blazing golden ember bulb.
   const shadeRing=(r,h)=>loop(10,t=>[x+r*cos(t),y+h,z+r*sin(t)])
   join(shadeRing(.07,.24),shadeRing(.28,.06),'#7a3122','#d97838',true)
   join(shadeRing(.28,.06),shadeRing(.30,.02),'#cc6e2e','#ffe491',true)
   join(shadeRing(.28,.02),shadeRing(.15,.08),'#ff9d36','#fff3a6')
   lid(shadeRing(.15,.08),[x,y+.12,z],'#ffb944','#fffde0')
   gem([x,y-.03,z],.112,.115,.112,'#ff6e14','#fffce0')
   gem([x,y-.15,z],.032,.048,.032,'#9c4724','#ffd97a')
  }
  emberLantern(18.0,3.88,32.0,-.65,-.45)
  emberLantern(16.1,4.22,31.7,-.55,-.40)
  emberLantern(18.0,3.88,36.1,-.65,.45)
  emberLantern(16.1,4.22,36.1,-.55,.40)
  finish()
 }
}
