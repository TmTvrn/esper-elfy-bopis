// Back-of-house overhaul seat: crewfit. Called once from boh.mjs before ctx.finish().
// Use ctx helpers (group, put, box, pad, beam, tube, sign) from model.mjs. Coordinates are x, height, north (plan metres).
//
// The working crew rooms, dressed as a Google-campus-grade employee floor (guide §15: the machinery hides, the crew
// side is still a designed place). One colour per job so a new starter can read the building from the lift:
//   orange sunrise = clock in and briefing      teal / sky / indigo = lockers (standard, compact, bulky)
//   aqua = showers, washrooms, laundry          plum, rose and gold = wardrobe and the stage door
//   indigo and signal cyan = show control       hazard yellow and ink = maintenance
// Shape language (§9): the crew side is square and stepped like the west works, with round "welcome" gestures
// (sun disc, seed lanterns) so the one soft form in each room tells you where to look first.
import * as T from 'three'
import {V,ctx,cos,sin,plant} from '../core/scene-context.mjs'
import bathBrigade from '../../../art-source/shelf-atlas/display-lab/prints/logos/bath-brigade.webp?url&inline'
import {randomAt} from '../core/random.mjs'
import {times} from '../core/lists.mjs'
import {addScaled} from '../core/points.mjs'
import {requestRedraw} from '../core/redraw.mjs'

const INK='#231d40', IVORY='#fff2cd', BRASS='#f8cc73', STEEL='#e8eef2', GLASS='#d2f2fb'
const SUN='#ff964d', BUTTER='#ffd9a0', RUST='#c2552b', BLUE='#365876', MIST='#b5cfd2'
const TEAL='#2f9a98', TEAL2='#4fc0b8', TEALD='#1b6663', SKY='#bfe9f5', SKY2='#8fd2ea', SKYD='#5aa6c4', INDIGO='#4b4fa8', INDIGO2='#6a6fc9', INDIGOD='#2d2f73'
const PLUM='#6e3863', PLUM2='#8a4a7e', PLUMD='#4a2644', ROSE='#c993af', GOLD='#f6db83'
const AQUA='#6fe0d4', AQUA2='#a4e9d9', AQUAD='#297990', WHITE='#f4fbfb'
const CORAL='#ff9a73', HAZ='#ffd54a', SIG='#58e6f0', GREEN='#6dff9a', AMBER='#ffb845', RED='#ff5a5f'
const JEWEL=['#ff8063','#39c6cb','#ad73db','#f9bd44','#d84178','#4da1d9','#95dba3']

const mixc=(p,q,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(p.slice(i,i+2),16)*(1-t)+parseInt(q.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
const PI=Math.PI

export default function build(){
 const {put,box,beam,tube,sign,group}=ctx
 // extents box: x0..x1, y0..y1, z0..z1 (absolute), optional lit and yaw
 const bx=(x0,x1,y0,y1,z0,z1,c,lit=false,ry=0)=>box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,c,0,ry,0,lit)
 const cyl=(x,y0,y1,z,r,c,lit=false)=>put('post',x,(y0+y1)/2,z,r,y1-y0,r,c,0,0,0,lit)
 const dot=(x,y,z,r,c,lit=false)=>put('seed',x,y,z,r,r,r,c,0,0,0,lit)
 const discX=(x,y,z,r,t,c,lit=false)=>put('post',x,y,z,r,t,r,c,0,0,PI/2,lit)   // flat disc, face on x
 const discZ=(x,y,z,r,t,c,lit=false)=>put('post',x,y,z,r,t,r,c,PI/2,0,0,lit)   // flat disc, face on z
 
 // chevron lying on the floor and pointing east (+x) when dir=1, west when dir=-1
 const chevron=(x,y,z,len,wid,c,dir=1,lit=false)=>put('tri',x+(dir>0?0:0),y,z,wid,len,.014,c,PI/2,0,dir>0?-PI/2:PI/2,lit)
 const rect=(a,b,y,c,h=.012,lit=false)=>bx(a[0],b[0],y,y+h,a[1],b[1],c,lit)
 // wall mirror facing north or south with brass frame and dressing-room bulbs
 function mirror(x0,x1,y0,y1,z,face,bulbs=true){
    const s=face>0?1:-1
    bx(x0-.07,x1+.07,y0-.07,y1+.07,Math.min(z,z+s*.06),Math.max(z,z+s*.06),BRASS)
    bx(x0,x1,y0,y1,Math.min(z+s*.06,z+s*.075),Math.max(z+s*.06,z+s*.075),GLASS,true)
    // two soft diagonal reflection streaks, flat colour
    for(const k of [.3,.62]){
       box((x0+x1)/2+(x1-x0)*(k-.5),(y0+y1)/2,z+s*.08,.12,y1-y0,.004,'#eefcff',0,0,.5)
    }
    if(bulbs){
       const n=Math.max(4,Math.round((x1-x0)/.5))
       for(let i=0;i<=n;i++)dot(x0+(x1-x0)*i/n,y1+.14,z+s*.1,.065,'#ffe9b4',true)
    }
 }


 // the same, on a wall that faces east (face=1) or west (face=-1)
 function mirrorX(z0,z1,y0,y1,x,face){
    const s=face>0?1:-1
    bx(Math.min(x,x+s*.06),Math.max(x,x+s*.06),y0-.06,y1+.06,z0-.06,z1+.06,BRASS)
    bx(Math.min(x+s*.06,x+s*.075),Math.max(x+s*.06,x+s*.075),y0,y1,z0,z1,GLASS,true)
    box(x+s*.08,(y0+y1)/2,(z0+z1)/2,.004,y1-y0,.1,'#eefcff',0,0,0)
    for(let i=0;i<=3;i++)dot(x+s*.1,y1+.12,z0+(z1-z0)*i/3,.055,'#ffe9b4',true)
 }
 // =====================================================================================================
 // STATION: CRW0 CLOCK IN  (x -70..-63, z 27..42)    orange sunrise
 // Squeeze at the door (low soffit between two jambs), then the room opens to 5.2 m (§2 squeeze-and-reveal).
 // =====================================================================================================
 group('crewfit0')
 {
  const S=.08
  // Front faces point west. The two bays either side of 8 are the yard's
  // cart return. The badge releases one swinging rail at a time, never a
  // barrier across the pedestrian approach. All dimensions in plan metres.
  const ink='#231635',night='#332253',cobalt='#574894',blue='#8078da',plum='#683564',
    ochre='#b75927',gold='#ffae33',lemon='#ffe679',cream='#fff4cd',jade='#24dcc0',ice='#befff2'
  const TAU=2*PI
  
  const tone=new Map(),xyz=[],rgb=[]
  function vertex(p,c,k){
    if(!tone.has(c))tone.set(c,new T.Color(c))
    const t=tone.get(c)
    xyz.push(p[0],p[1],-p[2]);rgb.push(t.r*k,t.g*k,t.b*k)
  }
  function tri(p,q,r,a,b=a,c=a,k=1){vertex(p,a,k);vertex(q,b,k);vertex(r,c,k)}
  function quad(p,q,r,t,a,b=a,k=1){tri(p,q,r,a,a,b,k);tri(p,r,t,a,b,b,k)}
  function flush(name,layer){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
    m.name=name;group(layer).add(m);xyz.length=rgb.length=0
  }
  // Loft two polygonal rings. Single-point rows are tips or cap centres.
  function loft(rows){
    let prev,base
    for(const [rim,c] of rows){
      if(prev){
        const n=Math.max(prev.length,rim.length)
        for(let i=0;i<n;i++){
          const j=(i+1)%n,k=.85+.17*cos((i+.5)*TAU/n-.68)
          if(rim.length>1)tri(rim[i],rim[j],prev[i%prev.length],c,c,base,k)
          if(prev.length>1)tri(prev[i],prev[j],rim[j%rim.length],base,base,c,k)
        }
      }
      prev=rim;base=c
    }
  }
  const oval=(n,f)=>times(n,i=>f(cos(i*TAU/n),sin(i*TAU/n)))
  function rod(p,q,r,a,b=a,d=r,n=5){
    const axis=new T.Vector3(...q).sub(new T.Vector3(...p)).normalize()
    const v=new T.Vector3(0,0,1)
    if(Math.abs(axis.z)>.95)v.set(1,0,0)
    v.cross(axis).normalize()
    const w=v.clone().cross(axis)
    const ring=(o,s)=>oval(n,(x,y)=>addScaled(addScaled(o,v.toArray(),x*s),w.toArray(),y*s))
    loft([[ring(p,r),a],[ring(q,d),b]])
  }
  function profile(p,rows,n=7){
    loft(rows.map(([y,r,d,c,dx=0,dz=0])=>[r?oval(n,(u,v)=>addScaled(p,[dx-u*r,y,dz+v*d])):[addScaled(p,[dx,y,dz])],c]))
  }
  function gem(p,w,h,d,a,b,n=6){
    profile(p,[[-h,0,0,a],[-.17*h,w,d,a],[.48*h,.83*w,.83*d,b],[h,0,0,b]],n)
  }
  function slab([x,y,z],w,h,d,a,b=a){
    const corners=dy=>[[x-w,y+dy,z-d],[x-w,y+dy,z+d],[x+w,y+dy,z+d],[x+w,y+dy,z-d]]
    const l=corners(-h),u=corners(h)
    loft([[l,a],[u,b]]);quad(...l,a);quad(...u,b)
  }
  function halo([x,y,z],w,d,a,b){
    loft([[[[x,y,z]],a],[oval(10,(u,v)=>[x+u*w,y,z+v*d]),b]])
  }
  function sun(x,y,z,s){
    const at=(u,v)=>[x,y+v*s,z-u*s]
    quad(at(-1,0),at(1,0),at(1,.08),at(-1,.08),ochre,lemon)
    for(let i=0;i<9;i++){
      const a=i*PI/9,b=a+PI/9
      tri(at(0,.08),at(.48*cos(a),.08+.48*sin(a)),at(.48*cos(b),.08+.48*sin(b)),gold,lemon,lemon)
      if(i%2===0)tri(at(.58*cos(a),.58*sin(a)),at(.58*cos(b),.58*sin(b)),at(cos((a+b)/2),sin((a+b)/2)),gold,lemon,cream)
    }
  }

  // Glazed vestibule. Pull the sign in front of the structural bracket.
  bx(-70,-67.4,2.8,3.1,33.6,38.4,BLUE)
  for(const z of [33.85,38.15]){
    slab([-68.7,1.44,z],1.3,1.36,.25,'#502554','#ce5537')
    for(const x of [-69.98,-69.3,-67.5]){
      slab([x,1.44,z],.052,1.36,.28,ochre,gold)
      slab([x-.02,1.44,z],.018,1.36,.288,gold,cream)
    }
  }
  for(const x of [-69.78,-68.9,-68.02]){
    slab([x,2.785,36],.21,.015,1.85,'#fa7932',gold)
    slab([x,2.765,36],.135,.01,1.62,cream)
  }
  slab([-70.35,3.66,36],.4,.88,2.8,'#a63824','#ffac32')
  slab([-70.51,3.18,36],.27,.39,2.82,'#ee5c26',gold)
  slab([-70.8,3.21,36],.04,.335,1.77,ochre,lemon)
  sign('Clock in',-70.845,3.21,36,3.46,.60,INK,-PI/2,cream)
  for(const side of [-1,1]){
    const z=36+side*1.78
    slab([-70.84,3.21,z],.048,.335,.062,ochre,lemon)
    for(const y of [2.98,3.44])gem([-70.89,y,z],.032,.035,.035,ochre,cream,4)
  }
  slab([-70.77,2.82,36],.06,.035,2.72,'#ff8833',cream)

  // The escapement is canted toward approaching staff: its crown bolts
  // into the underside of the hood, the foot seats on the door beam.
  const dial=(u,v,t=0)=>[-71.62+.56*u-.69*v-.46*t,4.08+.55*v-.835*t,35.48-.83*u-.465*v-.31*t]
  const radial=(a,r,t,w=0)=>dial(r*sin(a)+w*cos(a),r*cos(a)-w*sin(a),t)
  const ring=(r,t,n=12)=>times(n,i=>radial((i+.5)*TAU/n,r,t))
  loft([[[dial(0,0,-.12)],ink],[ring(1.01,-.12),night],[ring(1.07,-.06),ochre],
        [ring(1.07,.012),gold],[ring(1.02,.045),cream],[ring(.98,.045),ochre],
        [ring(.965,.04),ink],[ring(.54,.04),'#493671'],[ring(.51,.085),'#163456'],
        [ring(.43,.13),'#237e89'],[[dial(0,0,.14)],'#55d2b2']])
  for(let i=0;i<24;i++){
    const a=i*TAU/24,A=(r,w,t)=>radial(a,r,t,w)
    // Cut teeth and their lit leading edges.
    quad(A(1.03,-.085,-.085),A(1.03,.085,-.085),A(1.17,.071,-.085),A(1.17,-.071,-.085),ochre,SUN)
    quad(A(1.17,-.071,-.085),A(1.17,.071,-.085),A(1.17,.071,-.13),A(1.17,-.071,-.13),gold,ochre)
    if(i%2)continue
    const hi=i===0?ice:cream,lo=i===0?jade:gold
    const p=A(.61,0,.055),q=A(.78,-.098,.055),r=A(.925,0,.055),s=A(.78,.098,.055)
    tri(p,q,r,lo,hi,hi);tri(p,s,r,hi,hi,hi)
  }
  for(let i=0;i<6;i++){
    const a=-.11-i*.105
    quad(radial(a,.93,.066,-.021),radial(a,.93,.066,.021),radial(a,1.005,.066,.027),radial(a,1.005,.066,-.027),TEAL,ice)
  }
  // Shutter vanes spread behind the gear and wrap onto the ceiling.
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const a=s*(.79+i*.34),r=[1.4,1.97,2.34,2.11,1.65][i]
    const p=radial(a,.91,-.14,-.14),q=radial(a,.91,-.14,.14),m=radial(a,r,-.15,-.18),n=radial(a,r,-.15,.18)
    const k=radial(a,r+.12,-.05),day=s>0||i===0
    tri(p,q,k,day?ochre:ink,day?gold:cobalt,day?lemon:blue)
    tri(p,m,k,day?gold:plum,day?cream:'#bb75da',day?lemon:cobalt)
    tri(q,n,k,day?ochre:night,day?SUN:plum,day?gold:blue)
  }
  for(let i=0;i<16;i++){
    const a=i*TAU/16,P=(r,w)=>[-71.87+r*cos(a)-w*sin(a),4.725,35.27+r*sin(a)+w*cos(a)]
    tri(P(.2,0),P(1.42,-.25),P(1.42,.25),i%2?gold:SUN,i%2?plum:night,night)
  }
  // 07:58 on both the west face and the reader.
  for(const [a,r,c,t] of [[-TAU/30,.99,ice,.16],[7.97*TAU/12,.704,gold,.183]]){
    const A=(l,w)=>radial(a,l,t,w)
    quad(A(-.22,-.046),A(-.22,.046),A(r-.16,.026),A(r-.16,-.026),ochre,c)
    tri(A(r-.24,-.083),A(r-.24,.083),A(r,0),c,cream,c)
  }
  for(let i=0;i<8;i++){
    const a=.15+i*PI/4,r=i%2?.36:.545
    for(const s of [-1,1])tri(dial(0,0,.32),radial(a,r,.2),radial(a+s*PI/8,.134,.21),s>0?cream:gold,s>0?lemon:gold,s>0?gold:ochre)
  }

  // Brass shoe plates, tap mat and the continuous Jade Way. The last
  // dogleg skirts the basalt foot centred at z=34.5.
  for(let i=0;i<6;i++)for(let j=0;j<7;j++){
    const x=-77.95+i*1.36,z=32.18+j*1.38
    quad([x,.009,z],[x,.009,z+1.369],[x+1.348,.009,z+1.369],[x+1.348,.009,z],
      ['#91728c','#886388','#876986'][i%3],['#42355d','#534065','#564868'][j%3])
  }
  for(let j=0;j<6;j++){
    const z=33.1+j*1.38
    quad([-77,.012,z],[-77,.012,z+.09],[-70.7,.012,z+2.1],[-70.7,.012,z+2],plum,night)
  }
  quad([-72.13,.058,34.168],[-72.13,.058,34.832],[-70.95,.058,34.832],[-70.95,.058,34.168],'#72587b','#4e3c66')
  const way=[[-77.95,34.5],[-72.13,34.5],[-71.27,35.91],[-70.01,35.91]]
  for(let i=1;i<way.length;i++){
    const edge=(j,s)=>[way[j][0],.061,way[j][1]+s]
    quad(edge(i-1,-.31),edge(i-1,.31),edge(i,.31),edge(i,-.31),jade,'#14bcac')
    for(const s of [-1,1])quad(edge(i-1,s*.31),edge(i-1,s*.335),edge(i,s*.335),edge(i,s*.31),TEAL,ice)
  }
  // Lift the existing route chevron's top face above the new inlay.
  for(const s of [-1,1])box(-72.382,.075,34.5+s*.322,1,.012,.2,IVORY,0,-s*.7,0,true)
  bx(-69.98,-68.4,S,S+.02,34.2,37.8,'#2b2f4a')
  for(let i=0;i<12;i++)bx(-69.9+i*.127,-69.86+i*.127,S+.02,S+.026,34.3,37.7,'#514f79')
  for(const x of [-70.67,-70.27]){
    slab([x,.072,35.895],.099,.013,.916,ochre,gold)
    for(let j=0;j<13;j++)slab([x,.088,35.07+j*.137],.066,.004,.03,gold,cream)
  }

  // Pivot capitals, enamel plinths and a few suspended split seed lamps.
  for(const [x,z,w,h] of [[-73.1,40.2,.158,4.74],[-70.25,40.5,.235,4.72],[-70.25,34.5,.235,4.72],[-70.25,28.5,.235,4.72]]){
    const foot=w>.2?1.4:.19
    slab([x,foot/2,z],w*2,foot/2,w*2,'#351c47',plum)
    slab([x,foot+.045,z],w*2,.045,w*2,ochre,gold)
    slab([x,.5*(foot+h-.88),z],w,.5*(h-.88-foot),w,'#a4768c','#fff0c9')
    slab([x,h-.85,z],w+.065,.058,w+.065,ochre,lemon)
    if(foot>1)sun(x-w*2-.003,.694,z,.32)
    for(const s of [-1,1]){
      const X=x-w-.02
      rod([x,h-.82,z+s*.076],[x,h-.06,z+s*.48],w*.55,cobalt,blue,w*1.23,5)
      rod([X,h-.83,z+s*.1],[X,h-.28,z+s*.42],.034,ochre,gold,.068)
      gem([X-.08,h-.28,z+s*.42],.116,.13,.13,ochre,lemon)
    }
  }
  function lantern(x,y,z,h,s){
    rod([x,y,z],[x,h,z],.021,ochre,gold)
    gem([x,y,z],s*.63,s,s*.63,gold,cream)
    for(const k of [-1,1]){
      const tip=[x,y+s*.92,z+k*s*.78],p=[x,y-s*1.11,z]
      const m=[x-s*.53,y,z+k*s*.65],n=[x+s*.53,y,z+k*s*.65],t=[x,y,z+k*s*1.13]
      for(const q of [m,n]){
        tri(p,q,t,ochre,'#b963cf',night);tri(q,t,tip,blue,plum,'#f4a1ff')
      }
    }
  }
  for(const [x,y,z] of [[-73,3.93,38.57],[-72.8,3.8,41],[-71.54,3.85,32.91]])
    lantern(x,y,z,4.74,.28)
  for(const z of [35.3,36.47,37.66])lantern(-65.42,3.66+.23*sin(z*4),z,5.2,.28)
  // Detail the two long strips already suspended in the near bay roof.
  for(const x of [-74.2,-71.6]){
    for(const s of [-1,1])slab([x+s*.265,3.168,30.27],.025,.037,1.615,ochre,gold)
    for(let i=0;i<17;i++){
      const z=31.83-i*.19
      quad([x-.23,3.18,z],[x+.23,3.18,z],[x+.23,3.157,z-.036],[x-.23,3.157,z-.036],lemon,ochre)
    }
  }
  for(let i=0;i<4;i++){
    const x=-73.69+i*.52
    quad([x,3.226,31.9],[x,3.226,28.6],[x+.36,3.153,28.6],[x+.36,3.153,31.9],night,'#47315e')
    quad([x+.36,3.153,31.9],[x+.36,3.153,28.6],[x+.52,3.226,28.6],[x+.52,3.226,31.9],plum,ink)
  }
  // Swallowtails above the reception ledge. Embossed key, coat hanger,
  // transceiver and sunrise, on a single suspended rail.
  rod([-73.5,5.07,37.03],[-73.5,5.07,40.88],.038,ochre,gold)
  for(let i=0;i<4;i++){
    const z=40.4-.91*i,c=[TEALD,'#b5319d',INDIGOD,'#e54e21'][i]
    const P=(u,v,t=0)=>[-73.51-t-(i===1?.32:.06)*u,4.5+v,z-u],wire=(a,b)=>rod(P(...a,.035),P(...b,.035),.024,gold,lemon)
    for(const s of [-1,1]){
      quad(P(0,-.34),P(s*.378,-.55),P(s*.378,.545),P(0,.545),gold,ochre)
      quad(P(0,-.29,.012),P(s*.35,-.48,.012),P(s*.35,.51,.012),P(0,.51,.012),c,night)
      rod(P(s*.25,.45),P(s*.25,.61),.041,gold,lemon)
    }
    if(!i){
      for(let j=0;j<7;j++)wire([.09+.108*cos(TAU*j/7),.18+.108*sin(TAU*j/7)],[.09+.108*cos(TAU*(j+1)/7),.18+.108*sin(TAU*(j+1)/7)])
      wire([.03,.1],[-.18,-.19]);wire([-.15,-.15],[-.075,-.2])
    }else if(i===1){
      wire([0,.137],[.06,.25]);wire([.06,.25],[0,.3]);wire([-.23,-.1],[.23,-.1])
      for(const s of [-1,1])wire([0,.137],[s*.23,-.1])
    }else if(i===2){
      slab(P(0,0,.055),.022,.17,.127,gold,lemon)
      wire([-.08,.1],[-.08,.32])
      for(let j=0;j<3;j++)slab(P(0,.08-.075*j,.09),.013,.014,.085,ink)
    }else sun(-73.59,4.38,z,.28)
  }

  // Notice case outside, and a repeat of the interior directory through the glass.
  slab([-70.26,1.59,39.24],.14,1.09,.71,ink,ochre)
  slab([-70.412,1.59,39.24],.024,1.034,.66,plum,night)
  sign('Today',-70.445,2.37,39.24,1.21,.39,night,-PI/2,cream)
  for(let i=0;i<3;i++){
    const z=39.24+(i-1)*.39
    for(const d of [-1,1])rod([-70.482,1.49,z+d*.072],[-70.474,.982,z],.014,gold,SUN)
    slab([-70.484,.891,z],.014,.129,.093,gold,cream)
    gem([-70.5,.92,z],.022,.059,.063,night,[jade,RED,blue][i],5)
  }
  slab([-70.46,1.831,38.954],.016,.29,.244,BRASS,cream)
  for(let i=0;i<4;i++)slab([-70.48,2.02-.12*i,38.94],.009,.02,.141,TEALD)
  slab([-70.46,1.831,39.55],.016,.298,.254,ochre,lemon)
  gem([-70.503,1.748,39.55],.061,.21,.154,night,cobalt)
  gem([-70.532,1.926,39.55],.05,.151,.192,PLUM2,'#fda4ff')
  for(const s of [-1,1])gem([-70.581,1.923,39.55+s*.073],.018,.05,.038,ink,night)
  for(const [i,[txt,c]] of [['Lockers',TEALD],['Wardrobe',plum],['Show control',INDIGOD],['Briefing',night]].entries()){
    const y=2.666-i*.407
    slab([-69.74,y,32.75],.083,.192,1.007,ochre,gold)
    sign(txt,-69.83,y,32.88,1.69,.35,c,-PI/2,cream)
    tri([-69.836,y-.089,31.996],[-69.836,y+.089,31.996],[-69.836,y,31.828],ochre,lemon,gold)
  }
  for(const z of [32,33.5])rod([-69.67,1.37,z],[-69.67,4.34,z],.037,ochre,gold)
  for(const x of [-68.67,-66.68,-64.65])for(const z of [30.32,32.34,34.25,36.29,38.4]){
    slab([x,4.22,z],.86,.065,.85,plum,ochre)
    slab([x,4.145,z],.637,.015,.575,gold,cream)
    slab([x,4.116,z],.561,.015,.498,'#ffdd86',cream)
  }

  // Cut emerald sprays with luminous pink flowers. Folded leaves replace
  // the row of dense spherical buds against the living wall.
  function spray(x,y,z,s){
    for(let j=0;j<8;j++){
      const a=j*2.4,dx=cos(a)*s,dz=sin(a)*s
      const p=[x,y,z],tip=[x+dx,y+s*(1.4+.68*sin(j*4)),z+dz]
      const mid=[x+dx*.52,y+s*(1.03+.44*sin(j*4)),z+dz*.52]
      for(const k of [-1,1]){
        const m=addScaled(mid,[dz*.28,-.167*s,-dx*.28],k)
        tri(p,m,mid,ink,TEALD,TEAL);tri(mid,m,tip,TEAL,k>0?TEALD:TEAL2,k>0?jade:'#b4de56')
      }
    }
    rod([x,y,z],[x,y+2.12*s,z],.027,TEALD,GREEN)
    gem([x,y+2.18*s,z],s*.22,s*.42,s*.22,'#db1482','#ffcffb',5)
    for(const d of [-1,1])gem([x,y+1.941*s,z+d*.236*s],s*.13,s*.29,s*.15,'#a41979','#ff86ed',4)
  }
  for(let i=0;i<4;i++)spray(-72.01+i*.171,1.31+i*.51,41.25,.56)
  for(let i=0;i<6;i++)spray(-64.12,S+.6,35.06+i*.562,.48+.165*sin(i*4))
  for(const z of [34.89,37.91]){
    quad([-70,.087,z-.45],[-70,.087,z+.45],[-64.74,.087,z+.61],[-64.74,.087,z-.61],'#91424f','#f4a859')
  }

  // The tap panels share a tilted face, a brass bezel and a green tick.
  function pad(x,y,z,s,side,large){
    const P=(u,v,t=0)=>[x+side*s*(t-.34*v),y+s*(v+.34*t),z+s*u*side]
    for(const [t,w,h,c,d] of [[-.032,.251,.175,ink,night],[0,.239,.16,ochre,lemon],[.01,.217,.141,ink,'#394060']]){
      quad(P(-w,-h,t),P(w,-h,t),P(w,h,t),P(-w,h,t),c,d)
      for(const k of [-1,1])quad(P(w*k,-h,t),P(w*k,h,t),P(w*k,h,t-.05),P(w*k,-h,t-.05),d,ochre)
      quad(P(w,h,t),P(-w,h,t),P(-w,h,t-.05),P(w,h,t-.05),d,ochre)
      quad(P(w,-h,t),P(-w,-h,t),P(-w,-h,t-.05),P(w,-h,t-.05),c,ink)
    }
    for(const [w,t,c] of [[.018,.014,'#008254'],[.01,.027,'#81ff91']]){
      const line=(u,v,p,q)=>rod(P(u,v,t),P(p,q,t),w*s,c,c,w*s,4)
      line(-.081,-.031,-.026,-.088);line(-.026,-.088,.071,-.006)
    }
    if(large)for(const k of [-1,1])for(const r of [.042,.066,.09]){
      const pt=a=>P(k*r*cos(a),.067+r*.68*sin(a),.021)
      for(let i=-2;i<2;i++)rod(pt(i*.45),pt((i+1)*.45),.005,IVORY,ice,.005,4)
    }
  }
  for(const z of [34.65,37.35]){
    slab([-66.9,.625,z],.183,.545,.175,ink,cobalt)
    for(const x of [-67.09,-66.71])sun(x,.57,z,.15)
    for(const y of [.111,1.037])slab([-66.9,y,z],.248,.042,.215,ochre,gold)
    for(const side of [-1,1]){
      rod([-66.9,1.052,z],[-66.9+side*.232,1.254,z],.102,ink,blue)
      pad(-66.90+side*.292,1.272,z,.85,side,false)
    }
  }
  // Number 8 still works as the hand-off post on the opposite side.
  const post=-72.66
  slab([post,.75,30],.106,.75,.283,'#26336e','#689be6')
  slab([post,.09,30],.131,.09,.289,night,cobalt)
  for(const d of [-1,1]){
    slab([post-.111,.846,30+d*.257],.022,.659,.027,INDIGOD,'#99cafa')
    // Swing arms on separate vertical pivots ahead of each bank of carts.
    const z=30+d*.384,X=-73.037
    slab([-.5*(73.037+72.645),.776,z-d*.084],.22,.092,.067,ink,blue)
    rod([X,.209,z],[X,1.49,z],.056,night,'#a9afd4',.056,7)
    for(const h of [.43,.756,1.128,1.422]){
      const p=[X,h,z],q=[X,h,z+d*1.003]
      rod(p,q,.035,'#8f89ac','#e5e1f2',.035,7)
      rod([X,h-.053,z],[X,h+.053,z],.073,ochre,lemon,.073,7)
      gem(q,.054,.056,.067,ochre,gold)
    }
    slab([X,1.488,z+d*.508],.061,.032,.536,ochre,gold)
  }
  slab([post-.125,.575,30],.021,.201,.223,ochre,lemon)
  slab([post-.15,.575,30],.005,.181,.209,ink,night)
  slab([post-.126,1.34,30],.019,.117,.213,ochre,lemon)
  slab([post-.152,1.34,30],.005,.097,.194,ink,night)
  // Seven-segment porcelain inlays stay readable across the narrow panel
  // without stretching a generic sign texture. The bay number is permanent.
  function digit(n,y,z,s){
    const at=(u,v)=>[post-.16,y+s*v,z+s*u]
    for(const i of ({0:[0,1,2,3,4,5],7:[0,1,2],5:[0,2,3,5,6],8:[0,1,2,3,4,5,6]})[n]){
      const [u,v,p,q]=[[0,1,1,0],[-.55,.5,0,1],[-.55,-.5,0,1],[0,-1,1,0],[.55,-.5,0,1],[.55,.5,0,1],[0,0,1,0]][i]
      const P=(a,b)=>at(u+a*p-b*q,v+b*p+a*q)
      quad(P(-.46,-.123),P(.46,-.123),P(.46,.123),P(-.46,.123),BRASS,cream)
      for(const e of [-1,1])tri(P(e*.46,-.123),P(e*.546,0),P(e*.46,.123),BRASS,cream,cream)
    }
  }
  digit(8,.575,30,.126)
  for(const [i,n] of [0,7,5,8].entries())digit(n,1.34,30+(1.5-i)*.079+(i<2?.014:-.014),.045)
  for(const k of [-1,1])gem([post-.161,1.34+k*.021,30],.004,.008,.008,BRASS,cream,4)
  slab([post-.19,.956,30],.084,.118,.165,ink,cobalt)
  pad(post-.266,1.003,30,.937,-1,true)
  profile([-72.5,1.5,30],[[0,.184,.201,ochre],[.047,.199,.211,gold],[.077,.18,.181,lemon],[.143,.203,.197,jade],[.238,.143,.143,ice],[.272,0,0,cream]],8)
  slab([post-.116,.284,29.742],.044,.064,.034,RED,SUN)
  rod([post-.124,.28,29.739],[-72.869,.146,29.679],.028,ink,cobalt)
  rod([-72.869,.146,29.679],[-72.869,.021,29.679],.028,cobalt,night)
  gem([post-.115,.261,30],.017,.077,.124,ochre,lemon)
  for(const k of [-1,0,1])gem([post-.134,.268,30+k*.056],.01,.029,.022,ink,night,5)
  flush('Clock in · arrival instrument, return gates and vestibule','crewfit0')

  // Crew share the park's people switch, including their kit and shadows.
  // Local u is shoulder width, f is forward. The greeter is off the sill.
  function employee(x,z,s,dx,dz,job){
    const scan=job==='tap',run=job==='run',wave=job==='wave'
    const [dark,skin,light]=scan?['#087285','#48e2d0','#cdffdf']:run?
      ['#a52b66','#ff5d70','#ffbc76']:['#568449','#c8ea55','#fffa91']
    const P=(u,y,f)=>[x+s*(dz*u+dx*f),.02+s*y,z+s*(-dx*u+dz*f)]
    const jewel=(u,y,f,w,h,a,b,d=w,n=6)=>gem(P(u,y,f),w*s,h*s,d*s,a,b,n)
    const link=(a,b,r,c,t=c,d=r)=>rod(P(...a),P(...b),s*r,c,t,s*d)
    const roll=(rows,n=8)=>loft(rows.map(([y,w,d,c,f=0])=>[w?oval(n,(a,b)=>P(w*a,y,f+d*b)):[P(0,y,f)],c]))
    halo([x,.021,z],s*.51,s*.45,ink,'#635479')
    for(const k of [-1,1]){
      const lift=run&&k===1,knee=[.127*k,lift?.317:.342,run?-.061*k:.017]
      const foot=[.152*k,lift?.264:.082,run?-.355*k:.066*k]
      link([k*.105,.687,0],knee,.094,night,cobalt,.081)
      link(knee,foot,.078,night,ink,.073)
      jewel(...foot,.097,.082,ink,night,.109)
      jewel(foot[0],foot[1],foot[2]+.074,.108,.079,ink,plum,.117)
      link(foot,addScaled(foot,[0,.077,lift?.072:0]),.09,ochre,lemon)
      if(!lift){
        const [a,,b]=P(...foot)
        halo([a,.026,b],s*.17,s*.18,ink,night)
      }
    }
    roll([[.51,0,0,ink],[.52,.287,.172,night],[.55,.287,.172,gold],[.559,.289,.173,cobalt],
      [.739,.203,.137,night],[.751,.221,.154,ochre],[.804,.222,.154,gold],
      [.814,.202,.142,night],[1.05,.248,.154,cobalt],[1.109,.242,.155,gold],
      [1.142,.161,.126,lemon],[1.18,.119,.109,dark],[1.31,.117,.099,skin]])
    for(const k of [-1,1]){
      tri(P(0,1.046,.174),P(.168*k,1.137,.107),P(.108*k,.981,.155),cream,gold,ochre)
      jewel(k*.081,.768,.159,.025,.023,ochre,cream)
    }
    link([-.182,.767,.124],[.173,1.112,.138],.023,ochre,gold,.039)
    jewel(-.105,.978,.154,.043,.052,ochre,lemon)
    const arm=(k,e,h)=>{
      const sh=[k*.214,1.051,.012]
      link(sh,e,.105,cobalt,night,.073);jewel(...sh,.107,.094,cobalt,blue)
      const cuff=addScaled(e,addScaled(h,e,-1),.62)
      link(e,cuff,.082,night,blue,.066);jewel(...e,.08,.088,night,cobalt)
      link(cuff,addScaled(e,addScaled(h,e,-1),.73),.084,run?cream:gold,run?BUTTER:lemon,.081)
      link(addScaled(e,addScaled(h,e,-1),.71),h,.06,dark,skin,.049)
      jewel(...h,.061,.078,skin,light)
    }
    if(scan){
      arm(1,[.289,.824,.052],[.207,.727,-.02])
      arm(-1,[-.232,.868,.196],[-.519,.886,.262])
      // A transit pin on the high sleeve and a clipped transceiver.
      slab(P(.315,1.049,.021),.009,.047,.062,ochre,gold)
      for(const t of [-1,0,1])slab(P(.327,1.055,.018+t*.03),.008,.022,.012,ink,night)
      slab(P(.267,.69,-.068),.061,.121,.069,ink,cobalt)
      link([.28,.78,-.071],[.28,.997,-.085],.013,ink,night)
      slab(P(.328,.729,-.068),.007,.024,.044,gold,lemon)
      jewel(.325,.779,-.037,.009,.011,GREEN,ice)
    }else if(run){
      arm(1,[.327,.887,-.088],[.341,.673,-.107])
      arm(-1,[-.27,.866,.174],[-.251,1.008,.349])
      const [a,b,c]=P(.341,.415,-.107),handle=P(.341,.673,-.107)
      slab([a,b,c],.227*s,.151*s,.126*s,TEALD,jade)
      slab([a,b+.14*s,c],.23*s,.023*s,.13*s,ochre,gold)
      for(const k of [-1,1]){
        rod(handle,[a+k*.096*s,b+.158*s,c],.018,ochre,gold)
        gem([a+k*.11*s,b,c-.13*s],.063*s,.071*s,.018*s,k===1?RED:gold,cream,5)
      }
    }else if(wave){
      arm(-1,[-.299,1.189,.152],[-.419,1.448,.24])
      arm(1,[.275,.84,0],[.289,.632,.02])
      for(let j=-1;j<=1;j++)link([-.42+j*.037,1.473,.24],[-.42+j*.074,1.593-.028*j*j,.24],.021,skin,light,.014)
    }

    // A cut chin, swept brow, two lacquer eyes with bright catchlights.
    const h=1.451
    roll([[1.176,0,0,dark,.129],[1.238,.157,.145,skin,.106],[1.352,.296,.242,skin,.068],
      [1.519,.319,.25,skin,.037],[1.634,.247,.19,light,.022],[1.695,0,0,light,.014]],10)
    for(const k of [-1,1]){
      const face=(u,v,d)=>P(k*(.143+u+.48*d),h+v,.273-.438*u+.88*d)
      const iris=(a,b,w,r,t,c,d)=>{
        loft([[[face(a,b,t+.019)],c],[oval(10,(p,q)=>face(a+w*p,b+r*q,t)),d]])
      }
      tri(face(.068,.079,.026),face(.132,.117,.007),face(.087,.017,.027),ink)
      iris(0,0,.111,.116,.017,ink,ink)
      iris(0,-.007,.105,.102,.024,cream,IVORY)
      iris(-.017,-.011,.085,.095,.031,ink,'#401949')
      iris(-.02,-.019,.073,.082,.04,ink,'#160e27')
      iris(-.027,-.073,.045,.018,.054,TEAL,jade)
      iris(-.041,.031,.027,.032,.059,WHITE,cream)
      iris(.006,-.009,.011,.013,.061,ice,WHITE)
      tri(P(0,1.351,.324),P(k*.079,1.368,.308),P(0,1.272,.283),ink,ink,plum)
      tri(P(0,1.306,.311),P(k*.031,1.308,.3),P(0,1.277,.293),RED,RED,ROSE)
      if(!wave)for(let i=0;i<(run?3:1);i++){
        const tip=P(k*(run?.374:.336),run?1.412+i*.168:1.918,-.421+i*.052)
        const a=P(k*.092,1.531+i*.027,.069),b=P(k*.221,1.394+i*.072,-.043)
        const mid=P(k*.298,run?1.391+i*.126:1.668,-.145),back=P(k*.13,1.479+i*.056,-.216)
        tri(a,b,mid,skin,dark,scan?'#e285ff':SUN)
        tri(a,mid,tip,light,scan?'#ab70ef':RED,cream)
        tri(b,mid,tip,dark,scan?'#b2adff':gold,scan?'#ffa7ff':lemon)
        tri(a,back,tip,dark,skin,light);tri(b,back,tip,dark,plum,light)
      }
    }
    if(wave){
      roll([[1.553,.27,.244,ink,.053],[1.583,.303,.317,ink,.101],[1.605,.289,.232,gold,.033],
        [1.636,.283,.233,lemon,.034],[1.69,.326,.247,night,.042],[1.762,0,0,blue,.055]])
      jewel(0,1.66,.296,.042,.066,gold,lemon)
    }
  }
  employee(-73.724,29.564,1.15,0,1,'tap')
  employee(-73.849,36.367,.873,.797,-.604,'run')
  employee(-70.969,37.98,1.083,-.854,-.52,'wave')
  // The portrait hangs at the outside edge of the glass so that both
  // the check and the flip display remain visible to an approaching eye.
  const badge=[-73.028,1.059,29.854]
  rod([-73.127,1.036,29.865],badge,.039,TEAL,jade,.029)
  slab(badge,.013,.119,.084,ochre,lemon)
  slab([-73.046,1.059,29.854],.008,.095,.067,plum,'#f197c7')
  gem([-73.054,1.024,29.854],.011,.039,.045,night,cobalt)
  gem([-73.059,1.087,29.854],.014,.046,.058,TEAL,ice)
  for(const k of [-1,1]){
    gem([-73.071,1.088,29.854+k*.021],.007,.017,.011,ink,night,5)
    gem([-73.066,1.022+k*.023,29.785],.021,.018,.035,TEAL,jade)
  }
  const strap=[[-73.026,.945,29.825],[-73.06,.802,29.747],[-73.137,.796,29.748],[-73.174,.853,29.809],[-73.139,1,29.849]]
  for(let i=1;i<strap.length;i++)rod(strap[i-1],strap[i],.009,plum,'#fc69ac',.009,4)
  flush('Clock in · first shift','people0')
  group('crewfit0')

  // ---- Welcome grove wall: the first thing the door sees. Living wall, planter, sun disc, hanging lanterns.
  bx(-63.78,-63.56,S,4.5,34.85,38.15,'#2b6f5e')
  bx(-64.6,-63.56,S,S+.55,34.65,38.35,SUN)
  bx(-64.66,-63.5,S+.55,S+.6,34.6,38.4,BUTTER)
  for(let i=0;i<22;i++){
     const gz=34.95+3.0*randomAt(i*3)+.1, gy=S+.9+1.3*randomAt(i*7+1)
     put('stone',-63.9,gy,gz,.12,.2+.12*randomAt(i),.26+.1*randomAt(i+4),['#245656','#47a67c','#aace60','#75d9b4'][i%4],randomAt(i)*3,0,randomAt(i+9)*3)
  }
  sign('Welcome in',-64.62,S+.3,36.5,2.6,.4,INK,-PI/2,'#ffdf94')
  discX(-63.8,S+3.15,36.5,1.0,.05,RUST);discX(-63.83,S+3.15,36.5,.86,.05,SUN);discX(-63.86,S+3.15,36.5,.6,.05,BUTTER);discX(-63.89,S+3.15,36.5,.28,.05,'#fff1c4',true)
  for(let i=0;i<16;i++){
     const a=i*PI/8
     box(-63.82,S+3.15+cos(a)*1.22,36.5+sin(a)*1.22,.05,.46,.12,i%2?SUN:BUTTER,a,0,0)
  }
  for(let i=0;i<7;i++){
     const z=34.9+.5*i, y=3.3+.38*sin(i*1.7)+.5, x=-65.1-.28*(i%3)
     beam([x,5.2,z],[x,y+.2,z],.012,INK);put('stone',x,y,z,.15,.24,.15,i%2?BUTTER:SUN,0,0,0,true)
  }

  // ---- Notice wall (faces north), rota grid, notes, shout-outs
  bx(-69.6,-63.6,S+.25,S+2.95,27.1,27.24,BLUE)
  bx(-69.6,-63.6,S+2.95,S+3.32,27.05,27.28,SUN)
  bx(-69.62,-69.5,S,S+3.32,27.05,27.3,BLUE);bx(-63.7,-63.58,S,S+3.32,27.05,27.3,BLUE)
  sign('Notices',-67.5,S+3.13,27.3,2.3,.54,INK,PI,'#ffdf94')
  for(let c=0;c<7;c++)for(let r=0;r<5;r++){
     const col=[SUN,TEAL2,PLUM2,'#2c3550',BUTTER][(c*2+r*3)%5]
     bx(-69.4+c*.27,-69.4+c*.27+.23,S+1.1+r*.34,S+1.1+r*.34+.28,27.24,27.265,col)
  }
  bx(-69.44,-67.5,S+2.8,S+2.85,27.24,27.27,IVORY)
  for(let i=0;i<14;i++){
     const x=-67.3+1.95*randomAt(i*2+1), y=S+.5+2.0*randomAt(i*5+2), w=.22+.18*randomAt(i), h=.26+.14*randomAt(i+3)
     box(x,y,27.27,w,h,.02,['#fff1c4','#ffd9a0','#ffb6c8','#b6f0e6','#cfd8ff'][i%5],0,0,(randomAt(i+6)-.5)*.3)
     put('stone',x,y+h*.4,27.29,.022,.022,.022,RED)
  }
  // radio charging rack: two rows of six cradles, one LED each, charge bar underneath
  bx(-66.3,-64.9,S+.2,S+2.1,27.24,27.85,INK)
  bx(-66.3,-64.9,S+.2,S+.28,27.24,27.9,SUN)
  sign('Radios',-65.6,S+2.3,27.88,1.3,.4,SUN,PI,INK)
  for(let r=0;r<2;r++)for(let c=0;c<6;c++){
     const x=-66.15+c*.23, y=S+1.2+r*.55
     bx(x-.09,x+.09,y-.2,y+.22,27.85,27.9,'#11101f')
     box(x,y,27.905,.11,.24,.05,randomAt(c+r*7)>.5?'#46506e':'#2c3550')
     beam([x+.03,y+.12,27.905],[x+.03,y+.3,27.905],.01,'#46506e')
     put('stone',x,y+.16,27.935,.022,.022,.022,(c+r)%3?GREEN:AMBER,0,0,0,true)
  }
  bx(-66.25,-64.95,S+.78,S+.82,27.9,27.93,SIG,true)
  // lanyard and key shelf under the notices
  bx(-69.5,-67.4,S+.8,S+.86,27.25,27.62,'#e7c9a0')

  // ---- Directory totem at the lift mouth (reads from the entry, from the lift and from the stair)
  bx(-64.7,-63.25,S,S+2.9,30.2,30.6,INK)
  bx(-64.78,-63.17,S+2.9,S+3.0,30.14,30.66,SUN)
  put('stone',-63.97,S+3.2,30.4,.13,.13,.13,'#fff1c4',0,0,0,true)
  for(const [i,[txt,bg,fg]] of [['Lockers',TEAL,IVORY],['Wardrobe',PLUM,GOLD],['Show control',INDIGOD,SIG],['Freight dock',HAZ,INK],['Laundry, Fix-it','#2c6b4a','#c2f7bf'],['Team briefing','#ffc247',INK]].entries()){
     const y=S+2.5-i*.46
     sign(txt,-63.975,y,30.625,1.28,.38,bg,PI,fg);sign(txt,-64.72,y,30.4,.78,.38,bg,-PI/2,fg)
     bx(-64.7,-63.25,y-.21,y-.19,30.2,30.6,'#8a96a8')
  }
  // route bundle: four colour stripes, one per destination, door to lift. Left-offset of each stripe d.
  for(const [i,c] of [SUN,TEAL,PLUM2,INDIGO].entries()){
     const d=-.3+i*.2
     rect([-69.7,36+d-.07],[-65.8+d+.07,36+d+.07],S,c)
     rect([-65.8+d-.07,28.8+d-.07],[-65.8+d+.07,36+d+.07],S,c)
     rect([-65.8+d-.07,28.8+d-.07],[-59.6,28.8+d+.07],S,c)
  }
  for(let i=0;i<3;i++)chevron(-68.6+i*1.1,S+.012,36,.5,.32,SUN,1)

  // ---- Today corner: the screen shows the shift, a bench and poufs for a quiet minute. The full team briefing is in BRIEF.
  bx(-69.9,-63.6,S,S+3.6,41.6,41.8,BLUE)
  bx(-69.0,-65.1,S+.9,S+3.2,41.48,41.6,INK)
  bx(-68.9,-65.2,S+1.0,S+3.1,41.45,41.48,'#7fe8ff',true)
  bx(-68.8,-65.3,S+2.75,S+3.0,41.43,41.45,SUN,true)
  for(let i=0;i<4;i++)bx(-68.8+i*.95,-68.8+i*.95+.82,S+1.15,S+2.5,41.43,41.45,[WHITE,AMBER,'#ff9ab8',GREEN][i],true)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)bx(-68.7+i*.95,-68.7+i*.95+.5-j*.07,S+1.35+j*.28,S+1.42+j*.28,41.42,41.43,'#2c3550',true)
  sign('Today',-67.05,S+3.42,41.45,1.6,.42,SUN,0,INK)
  rect([-69.5,39.1],[-63.8,41.6],S,BUTTER,.02)
  rect([-69.5,39.1],[-63.8,39.2],S+.02,SUN,.006);rect([-69.5,41.5],[-63.8,41.6],S+.02,SUN,.006)
  bx(-69.2,-66.2,S+.4,S+.46,39.4,39.95,BUTTER);for(const x of [-69.1,-67.7,-66.3])bx(x,x+.06,S,S+.4,39.45,39.9,'#8a96a8')
  for(let i=0;i<3;i++)bx(-69.0+i*1.0,-69.0+i*1.0+.7,S+.46,S+.55,39.45,39.9,[SUN,TEAL2,PLUM2][i])
  for(let i=0;i<9;i++)bx(-69.4+.72*i,-69.4+.72*i+.06,S+3.7,S+5.1,39.2,41.4,[SUN,BUTTER,BLUE,TEAL2][i%4])
  for(let i=0;i<3;i++)put('round',-65.6+.9*i,S+.22,40.3,.3,.22,.3,[SUN,TEAL2,PLUM2][i])
  // amber route stripe to BRIEF (team briefing) along the east edge, then east and north
  const AMB='#ffc247'
  rect([-63.85,38.6],[-63.75,43.55],S,AMB);rect([-63.85,43.45],[-58.4,43.55],S,AMB);rect([-58.5,43.45],[-58.4,44.6],S,AMB)
  for(let i=0;i<3;i++)chevron(-62.8+i*1.4,S+.012,43.5,.45,.28,AMB,1)
 }

// =====================================================================================================
 // STATION: MEP POWER (x -70..-66, z 14..26)    switchgear behind hazard tape, cable tray overhead
 // =====================================================================================================
 {
  const S=.08
  for(let i=0;i<4;i++){
     const z=14.8+i*2.4
     bx(-69.9,-69.2,S,S+2.3,z,z+2.1,i%2?'#3a4a8c':INK)
     bx(-69.2,-69.17,S+.1,S+2.2,z+.05,z+2.05,'#46506e')
     for(let k=0;k<5;k++)dot(-69.15,S+1.9-k*.12,z+.3,.03,[GREEN,GREEN,AMBER,GREEN,RED][(k+i)%5],true)
     bx(-69.17,-69.14,S+1.0,S+1.3,z+.7,z+1.7,'#11101f');bx(-69.14,-69.12,S+1.05,S+1.25,z+.75,z+1.65,SIG,true)
     put('tri',-69.13,S+1.6,z+1.6,.34,.3,.02,HAZ,0,PI/2,0)
  }
  rect([-69.9,14.4],[-66.4,14.5],S,HAZ,.01);rect([-66.5,14.4],[-66.4,25.6],S,HAZ,.01);rect([-69.9,25.5],[-66.4,25.6],S,HAZ,.01)
  tube([[-69.5,4.35,14.3],[-69.5,4.35,25.6]],.14,'#8a96a8');tube([[-68.9,4.35,14.3],[-68.9,4.35,25.6]],.14,HAZ);tube([[-68.3,4.35,14.3],[-68.3,4.35,25.6]],.14,'#8a96a8')
  sign('Power',-68,S+3.4,14.4,1.4,.42,INK,0,HAZ)
 }

 // =====================================================================================================
 // LOOP: LOCK CHANGING (x -70..-42, z 19.6..31)    lockers in three sizes, showers, ready walk
 // =====================================================================================================
 group('crewfit1')
 const Y=6.08
 const XB=[-68,-65.1,-62.2,-59.3,-56.4,-53.5], KIND=['bulky','bulky','std','std','compact','compact']
 const ZON={bulky:[INDIGO,INDIGO2,INDIGOD],std:[TEAL,TEAL2,TEALD],compact:[SKY,SKY2,SKYD]}
 const ZNAME={bulky:'Bulky gear',std:'Standard',compact:'Compact'}
 {
  // drying cupboards for bulky gear, west wall (boots, helmets, rain capes)
  bx(-69.95,-69.1,Y,Y+2.3,21.2,29.6,INDIGOD)
  for(let i=0;i<4;i++){
     const z=21.2+i*2.1
     bx(-69.1,-69.06,Y+.08,Y+2.2,z+.06,z+2.04,i%2?INDIGO:INDIGO2)
     for(let k=0;k<5;k++)bx(-69.06,-69.03,Y+1.6+.08*k,Y+1.64+.08*k,z+.4,z+1.7,INK)
     bx(-69.06,-69.03,Y+1.0,Y+1.04,z+.3,z+1.8,AMBER,true)
     bx(-69.03,-69.0,Y+.9,Y+1.2,z+.15,z+.22,STEEL)
  }
  sign('Drying',-69.04,Y+2.55,25.4,2.2,.4,INDIGOD,PI/2,SIG)
  // All measurements below use the finished floor as datum. Bake the light on the
  // enamel, cloth and translucent leaves into one double-sided room mesh plus one
  // people1 mesh for the attendant so Hide guests toggles staff cleanly (+1 draw call).
  const hallBuf={pos:[],rgb:[],idx:[]},crewBuf={pos:[],rgb:[],idx:[]}
  let cur=hallBuf
  const colours=new Map(),numbers=[],uv=[]
  function vertex([x,y,z],c){
    let colour=colours.get(c)
    if(!colour){colour=new T.Color(c);colours.set(c,colour)}
    cur.rgb.push(colour.r,colour.g,colour.b)
    return cur.pos.push(x,Y+y,-z)/3-1
  }
  function facet(points,...c){
    const ids=points.map((p,i)=>vertex(p,c[i]||c[0]))
    for(let i=2;i<ids.length;i++)cur.idx.push(ids[0],ids[i-1],ids[i])
  }
  const panel=(x,y,z,w,h,a,b=a)=>facet([[x,y-h/2,z-w/2],[x,y-h/2,z+w/2],[x,y+h/2,z+w/2],[x,y+h/2,z-w/2]],a,a,b,b)
  // A folded strip along a path, or a pipe with a square section for stamps and piping.
  function line(path,r,c,axis=[1,0,0],depth=1){
    let prev
    for(const [i,p] of path.entries()){
      const v=new T.Vector3(...p),dir=new T.Vector3(...path[Math.min(path.length-1,i+1)]).sub(new T.Vector3(...path[Math.max(0,i-1)])).normalize()
      const n=new T.Vector3(...axis)
      if(Math.abs(n.dot(dir))>.95)n.set(0,0,1)
      const side=n.cross(dir).normalize(),up=dir.clone().cross(side)
      const next=[side,up.multiplyScalar(depth),side.clone().negate(),up.clone().negate()].map(w=>v.clone().addScaledVector(w,r).toArray())
      if(prev)for(let j=0;j<4;j++){
        const t=(j+1)%4
        facet([prev[j],prev[t],next[t],next[j]],Array.isArray(c)?c[j]:c)
      }
      prev=next
    }
  }
  const bronze=['#ffe694','#ec9931','#b96830','#ffb740']
  // Spun facets. Horizontal sections may shift vertically and laterally between rings.
  function spin(x,z,rings,n=8){
    let last
    for(const [y,rx,rz,c,dx=0,dz=0] of rings){
      const ring=times(n,j=>{
        const a=j*2*PI/n,h=.12*(1+sin(a-.62))
        return vertex([x+dx+rx*cos(a),y,z+dz+rz*sin(a)],mixc(c,INK,h))
      })
      if(last)for(let j=0;j<n;j++){
        const k=(j+1)%n
        if(rx&&rz)cur.idx.push(last[j],ring[j],ring[k])
        if(last.full)cur.idx.push(last[j],ring[k],last[k])
      }
      last=ring;last.full=!!(rx&&rz)
    }
  }
  function jewel(x,y,z,rx,ry,rz,c,glint=IVORY,n=7){
    spin(x,z,[[y-ry,0,0,mixc(c,INK,.48)],[y-.21*ry,rx,rz,c],[y+.62*ry,.78*rx,.78*rz,mixc(c,glint,.27)],[y+ry,0,0,glint]],n)
  }
  function bloom(x,y,z,size,a,b){
    for(const s of [-1,1,0]){
      const h=size*(s?.68:1),w=.29*size
      const mid=[x+.005,y+h*.5,z+s*h*.4],tip=[x,y+h,z+s*h*.82]
      for(const k of [-1,1])facet([[x,y,z],[x,y+h*(.48-.22*k*s),mid[2]+w*k],tip,mid],a,b,b,a)
    }
  }
  const atlas=document.createElement('canvas')
  atlas.width=1024;atlas.height=512
  const marks=atlas.getContext('2d')
  marks.textAlign='center';marks.font='900 29px sans-serif'
  function ID(id,x,y,z,w,plate=false){
    const u=(id-1)%16*64,v=Math.floor((id-1)/16)*39,h=w*39/64
    const str=String(id).padStart(3,'0')
    marks.fillStyle='#1f102c';marks.fillText(str,u+33,v+25)
    marks.fillStyle='#fff0ba';marks.fillText(str,u+32,v+23)
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      // Two-by-two numeric Braille cells.
      if([14,1,5,3,11,9,7,15,13,6][+str[j]]&(1<<i))marks.fillRect(u+15+j*13+i%2*5,v+27+Math.floor(i/2)*5,3,3)
    }
    if(plate){
      panel(x-.002,y,z,w+.024,h+.018,'#9c5d26',GOLD)
      panel(x-.001,y,z,w+.01,h+.006,'#0c3b46','#1c686e')
    }
    for(const j of [0,1,2,0,2,3]){
      const a=[0,1,1,0][j],b=[0,0,1,1][j]
      numbers.push(x,Y+y+(.5-b)*h,-z+(.5-a)*w)
      uv.push((u+64*a)/1024,1-(v+39*b)/512)
    }
  }
  const cx=-57.5
  // Deep 3D recessed interior for the open two-tier locker (doors 027 & 041) on the hero bank.
  // Both bins keep separate rolled shutters, number plates, brass sills and rich personal kit.
  function workKit(x,z,y,t,id){
    const back=x+.39,front=x+.755,halfZ=.296
    // Warm honey-lit recessed cavity back, ceiling, floor and beveled side jambs.
    panel(back,y,z,halfZ*2,.99,t?'#7b3d2b':'#502736',t?'#ffd173':'#e08a42')
    facet([[back,y-.49,z-halfZ],[back,y-.49,z+halfZ],[front,y-.49,z+halfZ],[front,y-.49,z-halfZ]],'#3f2238','#3f2238','#a86936','#a86936')
    facet([[back,y+.49,z-halfZ],[front,y+.49,z-halfZ],[front,y+.49,z+halfZ],[back,y+.49,z+halfZ]],'#ffc866','#ffefb0','#ffefb0','#ffc866')
    for(const s of [-1,1]){
      facet([[back,y-.49,z+s*halfZ],[back,y+.49,z+s*halfZ],[front,y+.49,z+s*halfZ],[front,y-.49,z+s*halfZ]],'#5c2d31','#ffd67a','#c67c35','#3d2236')
      box(x+.758,Y+y,z+s*.304,.04,.99,.026,TEALD)
    }
    // Rolled-up ribbed teal shutter slats + brass bottom rail + warm interior strip light.
    const slats=t?5:2
    for(let j=0;j<slats;j++){
      const b=y+.472-.034*j
      panel(x+.768,b,z,.58,.029,'#14505e','#52dcc0')
      panel(x+.762,b-.016,z,.58,.006,INK)
    }
    const barY=y+.472-slats*.034
    box(x+.765,Y+barY,z,.034,.024,.58,BRASS)
    box(x+.776,Y+barY,z,.018,.012,.09,GOLD,true)
    panel(x+.72,barY-.012,z,.54,.018,'#ffdf8a','#fffce0')
    box(x+.745,Y+y-.474,z,.06,.032,.604,BRASS)
    ID(id,x+.779,y+.442,z,.142,true)
    if(t){
      // Upper wood-and-brass shelf holding split-crest helmet & crew canteen.
      const shelf=y+.09
      facet([[back,shelf,z-halfZ],[front-.02,shelf,z-halfZ],[front-.02,shelf,z+halfZ],[back,shelf,z+halfZ]],'#9c572b','#f2b05c','#f2b05c','#9c572b')
      box(x+.73,Y+shelf-.008,z,.042,.024,.58,BRASS)
      // 3D sculpted ivory crew helmet with dark glossy visor & twin aqua-gold crest fins.
      const hx=x+.58,hz=z+.055
      spin(hx,hz,[[shelf+.008,.11,.13,INK],[shelf+.04,.132,.152,'#ffb45a'],[shelf+.095,.134,.152,IVORY],[shelf+.165,.104,.118,WHITE],[shelf+.198,0,0,WHITE]],10)
      facet([[hx+.122,shelf+.045,hz-.11],[hx+.128,shelf+.09,hz-.095],[hx+.132,shelf+.09,hz+.095],[hx+.122,shelf+.045,hz+.11]],INK,'#3b598a','#3b598a',INK)
      panel(hx+.135,shelf+.072,hz+.035,.055,.018,SIG,WHITE)
      for(const s of [-1,1]){
        facet([[hx-.03,shelf+.14,hz],[hx+.08,shelf+.15,hz+s*.02],[hx+.04,shelf+.235,hz+s*.075],[hx-.04,shelf+.21,hz+s*.055]],TEALD,AQUA2,AMBER,TEAL)
        jewel(hx+.02,shelf+.07,hz+s*.148,.022,.024,.014,BRASS,IVORY,6)
      }
      // Compact turquoise & coral crew canteen beside helmet.
      spin(x+.56,z-.18,[[shelf+.006,.056,.056,TEALD],[shelf+.02,.064,.064,TEAL2],[shelf+.115,.062,.062,AQUA],[shelf+.145,.034,.034,SUN],[shelf+.175,.028,.028,BRASS],[shelf+.185,0,0,GOLD]],8)
      // Brass hanging rail & three 3D layered indigo crew jackets with bright orange cuffs & collars.
      line([[x+.56,y+.02,z-.28],[x+.56,y+.02,z+.28]],.013,bronze,[0,1,0])
      for(const [ji,jz] of [z-.17,z,z+.17].entries()){
        const jx=x+.57+.015*(ji===1?1:0)
        // Brass coat hanger
        line([[jx,y+.035,jz],[jx,y-.012,jz],[jx-.075,y-.055,jz],[jx+.075,y-.055,jz],[jx,y-.012,jz]],.008,bronze)
        // Jacket body + orange collar + chest gold leaf + layered sleeves with orange cuffs
        spin(jx,jz,[[y-.42,.088,.062,INDIGOD],[y-.395,.092,.065,SUN],[y-.375,.09,.064,INDIGO],[y-.12,.082,.058,'#35316d'],[y-.055,.068,.048,INDIGO2],[y-.032,.042,.038,SUN],[y-.02,0,0,INK]],8)
        for(const s of [-1,1]){
          const sy=y-.36-.02*(ji%2)
          spin(jx+.055,jz+s*.048,[[sy,.032,.026,INK],[sy+.015,.036,.028,SUN],[sy+.042,.035,.027,AMBER],[y-.11,.034,.028,'#2e2c64'],[y-.065,.028,.024,INDIGO2]],6)
        }
        bloom(jx+.095,y-.19,jz,.042,GOLD,SUN)
      }
    }else{
      // Lower tier: mid shelf with tangerine/teal crew lunchbox & folded towel stack,
      // plus ribbed bottom boot drip tray holding 4 chunky 3D apricot work boots toe-out.
      const midY=y+.07
      facet([[back,midY,z-halfZ],[front-.02,midY,z-halfZ],[front-.02,midY,z+halfZ],[back,midY,z+halfZ]],'#73402c','#d9914b','#d9914b','#73402c')
      box(x+.73,Y+midY-.008,z,.04,.022,.58,BRASS)
      // Enameled tangerine & teal lunchbox with brass latch and top handle
      box(x+.57,Y+midY+.085,z+.11,.17,.145,.22,'#ef6e36')
      box(x+.57,Y+midY+.095,z+.11,.176,.038,.226,TEAL2)
      box(x+.658,Y+midY+.105,z+.11,.014,.045,.04,GOLD,true)
      line([[x+.57,midY+.16,z+.05],[x+.57,midY+.205,z+.065],[x+.57,midY+.205,z+.155],[x+.57,midY+.16,z+.17]],.01,bronze)
      // Folded spare striped towels beside the lunchbox
      for(let j=0;j<3;j++){
        const ty=midY+.034+j*.042
        box(x+.57,Y+ty,z-.13,.19,.036,.22,IVORY)
        box(x+.572,Y+ty,z-.13,.194,.038,.055,j%2?TEAL:SUN)
      }
      // Ribbed bottom steel drip tray
      for(let j=-5;j<=5;j++){
        const rz=z+.05*j
        facet([[back+.02,y-.465,rz-.012],[front-.01,y-.465,rz-.012],[front-.01,y-.452,rz],[back+.02,y-.452,rz]],'#28344c','#7c97ad','#9ab5c9','#384a68')
        facet([[back+.02,y-.452,rz],[front-.01,y-.452,rz],[front-.01,y-.465,rz+.012],[back+.02,y-.465,rz+.012]],'#384a68','#9ab5c9','#28344c','#1b2236')
      }
      // Four chunky 3D apricot work boots lined up toe-out toward the aisle
      for(let j=0;j<4;j++){
        const bz=z-.195+j*.13,bxp=x+.585
        // Dark charcoal lug sole + apricot rounded toe vamp projecting toward +x
        spin(bxp+.032,bz,[[y-.452,.118,.048,INK],[y-.422,.122,.05,'#3c3450'],[y-.40,.114,.048,RUST],[y-.355,.102,.044,SUN],[y-.325,.058,.038,AMBER]],8)
        // Tall boot shaft + padded honey collar + dark hollow
        spin(bxp-.018,bz,[[y-.36,.056,.045,RUST],[y-.29,.058,.046,SUN],[y-.23,.058,.047,AMBER],[y-.205,.063,.05,BUTTER],[y-.19,.042,.034,INK]],7)
        // Cream lace rungs on the front face
        for(let l=0;l<3;l++)panel(bxp+.042,y-.32+l*.036,bz,.036,.01,IVORY)
      }
    }
  }
  for(const [k,x] of XB.entries()){
     const kind=KIND[k], [a,b,dk]=ZON[kind], fx=x+.755
     const bulky=kind==='bulky',small=kind==='compact',n=bulky?7:small?22:14,tiers=bulky?1:small?3:2
     const pitch=8.8/n,th=2/tiers
     // Shadow reveal closes every sliver between doors; split around hero open locker i=11 for real 3D depth.
     if(k===3){
       bx(x+.736,x+.741,Y+.06,Y+2.105,21,27.92,'#192745')
       bx(x+.736,x+.741,Y+.06,Y+2.105,28.54,29.8,'#192745')
     }else bx(x+.736,x+.741,Y+.06,Y+2.105,21,29.8,'#192745')
     for(let i=0;i<n;i++){
        const z=21+pitch*(i+.5),hero=k===3
        for(let t=0;t<tiers;t++){
           const y=.06+th*(t+.5)
           // Exact bijection of all 202 unique IDs (1..202): hero bank top tier ends at 042 & 043 matching 01.png.
           const id=k===2?(i===0&&t===0?15:43+i*2+t):k===3?(t?30+i:16+i):[1,8,15,43,71,137][k]+i*tiers+t
           if(hero&&i===11){workKit(x,z,y,t,id);continue}
           const shade=(i+t)%2,indigoBay=hero&&i===8,skyBay=hero&&i===9
           const low=bulky||indigoBay?'#292252':small||skyBay?'#436f9c':shade?'#074352':'#0e4e59'
           const top=bulky||indigoBay?'#7479c4':small||skyBay?(shade?'#a5d8f7':'#cde5ff'):shade?'#39c598':'#39aec2'
           const w=pitch-.021,h=th-.019
           panel(fx,y,z,w,h,low,top)
           panel(fx+.002,y+h/2-.007,z,w,.013,top,IVORY)
           panel(fx+.002,y-h/2+.006,z,w,.011,INK,low)
           if(!small&&!skyBay){
             const grain=indigoBay?'#2b275c':shade?'#085056':'#104566',glow=indigoBay?'#a3a8ea':shade?'#b6f47e':'#6ee3ec'
             const edge=(v,d)=>[fx+.004,y+h*v,z+d*w]
             if(!bulky&&!indigoBay){
               // Paired mirrored botanical leaf husk relief: adjacent doors kiss along their shared seam.
               const pair=i%2?1:-1
               const mid=[fx+.015,y-.05,z+pair*w*.06]
               for(const s of [-1,1]){
                 const bias=s===pair?.47:.36
                 const outline=[edge(-.485,s*.16),edge(-.34,s*bias*.86),edge(-.05,s*bias),edge(.26,s*bias*.9),edge(.43,s*.24),edge(.485,-s*.05)]
                 const shades=[glow,shade?'#4cc871':'#25949f',grain,shade?'#1c7d6e':'#186680',top,glow]
                 for(let j=0;j<5;j++)facet([mid,outline[j],outline[j+1]],shade?'#1b7a69':'#145b74',shades[j],shades[j+1])
                 facet([edge(-.485,s*.16),edge(-.485,-s*.16),mid],low,low,grain)
                 facet([edge(.485,-s*.05),edge(.485,s*.05),mid],glow,glow,grain)
                 if(hero)for(let j=0;j<5;j++){
                   const p=outline[j],q=outline[j+1]
                   facet([p,q,[q[0]+.002,q[1],q[2]-.008*s],[p[0]+.002,p[1],p[2]-.008*s]],'#d8f58a','#8ce08e','#8ce08e','#d8f58a')
                 }
               }
             }else{
               panel(fx+.004,y-(bulky?.73:.32),z,bulky?.97:w*.82,bulky?.336:.21,INDIGOD,INDIGO2)
               for(let j=0;j<3;j++)panel(fx+.004,y+(bulky?.46:.28)+j*.052,z,bulky?.66:w*.66,.038,INK,'#444275')
             }
             // Recessed dark seed-petal vents framed in gleaming brass bevels.
             bloom(fx+.01,y+h*.282,z,bulky?.25:.155,GOLD,'#a86e22')
             bloom(fx+.016,y+h*.294,z,bulky?.205:.122,INK,'#4e2e44')
             if(hero)for(const sy of [-1,1])panel(fx+.012,y+sy*.364,z-w*.478,.024,.118,PLUMD,GOLD)
           }else if(skyBay){
             // Crisp sky-blue beveled inset panel echoing 01.png's compact rhythm accent.
             panel(fx+.005,y,z,w*.84,h*.86,'#5b8ec4','#b8e2ff')
             panel(fx+.007,y,z,w*.78,h*.8,'#6c9fd3','#95c9f0')
           }
           // Chunky glove-friendly recessed brass finger-cup latch + cast shadow.
           const pull=z+w*(i%2?-.245:.245),lockY=y-(small?.085:.095),width=small?.066:.088
           panel(fx+.013,lockY-.012,pull-.005,width+.028,.216,INK,low)
           panel(fx+.016,lockY,pull,width,.184,'#9e5e2e',GOLD)
           panel(fx+.018,lockY,pull,width*.56,.146,'#592e33',INK)
           if(small||hero||bulky)box(fx+.029,Y+lockY,pull+width*.37,.019,.138,.017,BRASS,true)
           if(id%5===1||id%9===0)panel(fx+.016,y+.024,z+w*.415,.033,.118,'#bf2958','#ff7d73')
           ID(id,fx+.018,y+(small?.115:bulky?.216:.152),z,small?.152:bulky?.305:.228,hero&&!skyBay)
           // Personal foreground locker stories matching 01.png (042 mascot+lotus pins, 043 postcard+woven patch).
           if(hero&&t===1&&i===12){
             // Door 042: smiling lime sprout mascot enamel pin & coral-pink lotus pin.
             const u=z+.15
             panel(fx+.015,y-.012,u-.006,.126,.126,'#093b44')
             jewel(fx+.022,y-.005,u,.01,.058,.056,'#9ee056',IVORY,8)
             for(const d of [-1,1])jewel(fx+.033,y+.002,u+d*.018,.004,.012,.009,INK,WHITE,5)
             line([[fx+.031,y-.022,u-.018],[fx+.031,y-.03,u],[fx+.031,y-.022,u+.018]],.004,INK)
             bloom(fx+.023,y+.048,u,.042,BRASS,GREEN)
             // Pink blooming lotus enamel pin directly underneath
             bloom(fx+.022,y-.135,u-.035,.095,'#ff6c8d','#ffe196')
             jewel(fx+.028,y-.105,u-.035,.008,.024,.022,GOLD,WHITE,6)
           }
           if(hero&&t===1&&i===13){
             // Door 043: tilted Wonder Wheel sunset postcard with magnet tacks + mended woven badge.
             const u=z-.04
             panel(fx+.014,y-.098,u-.012,.228,.16,'#0a3642')
             facet([[fx+.017,y-.168,u-.108],[fx+.017,y-.155,u+.106],[fx+.017,y-.018,u+.098],[fx+.017,y-.031,u-.116]],IVORY,IVORY,'#fff8dc','#fff8dc')
             facet([[fx+.019,y-.156,u-.096],[fx+.019,y-.145,u+.094],[fx+.019,y-.03,u+.087],[fx+.019,y-.041,u-.103]],'#ff9950','#ffb662','#4c3f8a','#6a50a8')
             jewel(fx+.023,y-.078,u+.032,.005,.029,.029,GOLD,WHITE,6)
             for(let j=0;j<3;j++)facet([[fx+.023,y-.148,u-.09+j*.055],[fx+.023,y-.075-j*.016,u-.048+j*.055],[fx+.023,y-.145,u-.005+j*.055]],PLUMD,INDIGO,PLUMD)
             for(const s of [-1,1])jewel(fx+.024,y-.033+s*.006,u+s*.085,.007,.014,.014,s>0?CORAL:GOLD,IVORY,6)
             // Much-mended woven turquoise & tangerine badge with stitched fringe
             const bu=u-.01,by=y-.275
             panel(fx+.014,by-.008,bu-.008,.175,.12,'#093640')
             facet([[fx+.017,by-.055,bu-.082],[fx+.017,by-.045,bu+.08],[fx+.017,by+.058,bu+.074],[fx+.017,by+.048,bu-.088]],'#27798a','#40b8a8','#e87938','#b84836')
             for(let j=0;j<7;j++)panel(fx+.02,by-.058,bu-.066+.022*j,.009,.026,RUST,GOLD)
             for(let j=0;j<5;j++)panel(fx+.02,by-.038+.02*j,bu+.082,.022,.008,AMBER,IVORY)
             bloom(fx+.023,by-.024,bu,.052,GOLD,'#ff835c')
           }
           if(hero&&t===1&&[5,7,10].includes(i)){
             const s=i%2?1:-1,u=z+s*.105
             jewel(fx+.021,y-.01,u,.009,.05,.052,i===10?'#ff8652':'#b4e058',IVORY,7)
             for(const d of [-1,1])jewel(fx+.03,y-.006,u+d*.016,.003,.011,.008,INK,WHITE,5)
             bloom(fx+.022,y+.032,u,.038,BRASS,AQUA2)
           }
        }
        // Sculpted brass gooseneck botanical sconces with glowing lotus-cupped amber lanterns.
        if(i%(small?3:bulky?1:2)===0){
          const ly=2.105
          panel(fx+.012,ly-.015,z,pitch*.72,.042,'#d47a2e','#ffe99e')
          // Wall mount medallion + curved brass gooseneck arm
          jewel(fx+.015,ly+.01,z,.016,.042,.042,BRASS,GOLD,6)
          line([[fx+.015,ly+.01,z],[fx+.075,ly+.065,z],[fx+.115,ly+.035,z]],.016,bronze,[0,0,1])
          // Glowing warm peach-amber faceted lotus orb + 4 cupped coral-gold petals
          jewel(fx+.115,ly-.028,z,.076,.082,.076,'#ffca78','#fffbe0',8)
          for(let p=0;p<4;p++){
            const pa=p*PI/2+PI/4,px=fx+.115+.068*cos(pa),pz=z+.068*sin(pa)
            facet([[fx+.115,ly-.105,z],[px,ly-.038,pz],[fx+.115+.042*cos(pa+.5),ly+.015,z+.042*sin(pa+.5)]],'#e06e3a','#ff9f64','#fff0b8')
          }
          // Subtle warm sconce highlight wash directly below on upper lintel edge
          panel(fx+.009,ly-.07,z,.32,.055,'#195e66','#ffd78a')
        }
     }
     // Stepped lintel cornice with brass molding strip & dark shadow reveal.
     bx(x-.03,x+.775,Y+2.1,Y+2.18,20.97,29.83,dk)
     panel(x+.778,2.14,25.4,8.84,.044,'#b0652c','#ffe38e')
     bx(x-.03,x+.78,Y,Y+.07,20.97,29.83,INK)
     panel(x+.782,.048,25.4,8.82,.034,'#a85d2e','#ffda7d')
     const back=k>0?ZON[KIND[k-1]][0]:INDIGO
     bx(x-.05,x-.012,Y+.05,Y+2.06,21,29.8,back)
     panel(x-.051,.931,25.4,8.8,1.385,'#1f4d5e',k===4?'#319489':back)
     if(k===4){
       // Hero left wall: crisp beveled pearl-ivory fascia peg rail + dark cast shadow + chunky brass hooks.
       bx(x-.112,x-.05,Y+1.585,Y+1.675,21.15,29.65,'#eef7f8')
       panel(x-.114,1.662,25.4,8.5,.024,'#dceef2',WHITE)
       panel(x-.052,1.545,25.4,8.5,.075,'#12414c','#1e5964')
       for(let i=0;i<19;i++){
         const z=21.32+i*.44
         bx(x-.135,x-.095,Y+1.535,Y+1.655,z-.026,z+.026,'#e89c30')
         box(x-.142,Y+1.555,z,.024,.042,.046,GOLD,true)
       }
     }else{
       beam([x-.07,Y+1.62,21.2],[x-.07,Y+1.62,29.6],.025,STEEL)
       for(let i=0;i<19;i++){
         const z=21.32+i*.44
         bx(x-.12,x-.06,Y+1.57,Y+1.62,z-.02,z+.02,AMBER)
       }
       for(let i=0;i<5;i++){
         const z=21.32+(i*4+k%3)*.44,c=JEWEL[(i+k)%7]
         line([[x-.09,1.411,z-.053],[x-.1,1.615,z],[x-.09,1.411,z+.053]],.012,INK)
         spin(x-.14,z,[[.99,.042,.092,INK],[1.042,.075,.139,c],[1.35,.07,.124,c],[1.428,.04,.08,BUTTER],[1.44,0,0,c]],6)
         panel(x-.216,1.15,z,.126,.058,PLUMD,AMBER)
       }
     }
     bx(x-.22,x-.05,Y+.08,Y+.12,21.2,29.6,'#46506e')
  }
  // The aisle rail. The nearest hooks have kit hung on them, rather than centred
  // on the bench, so all the gear stays inside the existing shoe-tray profile.
  {
    const x=-56.4,hook=i=>21.32+.44*i
    const loop=(z,w,y,c=bronze)=>line([[x-.142,y,z+w],[x-.125,1.568,z+.032],[x-.106,1.602,z],[x-.125,1.568,z-.032],[x-.142,y,z-w]],.015,c)
    const shadow=(z,w,y,h)=>facet(times(10,i=>[x-.053,y+h*cos(i*PI/5),z+w*sin(i*PI/5)]),'#154652')
    const z=hook(18),u=hook(17)
    shadow(z,.204,1.19,.302);shadow(u,.232,1.11,.355)
    // Open raspberry Bath Brigade wash capsule. Lid, hinge, brass clasp, soap pearls, bar soap & three combs.
    loop(z,.024,1.43,INK)
    const rose='#ff3c74',wine='#7d0939'
    spin(x-.148,z,[[.932,0,0,PLUMD],[.964,.068,.116,wine],[1.076,.09,.188,'#b50e51'],[1.224,.082,.182,rose],[1.26,.074,.168,'#ff9db0'],[1.242,.064,.156,'#a30e3d'],[1.212,0,0,wine]],12)
    line([[x-.102,1.252,z-.146],[x-.102,1.252,z+.146]],.018,bronze)
    // Open concave lid angled upward + gleaming brass latch tab
    spin(x-.102,z,[[1.256,.028,.15,wine],[1.326,.05,.182,'#c21756'],[1.41,.052,.132,rose],[1.462,0,0,'#ff9a80']],10)
    jewel(x-.144,1.346,z,.014,.08,.142,'#891242',rose)
    jewel(x-.148,1.432,z,.014,.02,.028,GOLD,IVORY)
    // Peach bar soap + glowing iridescent pearl bubble inside open rim
    box(x-.168,Y+1.258,z+.015,.052,.048,.092,'#ffc391')
    jewel(x-.176,1.268,z+.105,.048,.048,.048,'#9bc2ff',WHITE,8)
    jewel(x-.214,1.288,z+.114,.011,.013,.013,WHITE)
    // Three colorful spiral-tipped grooming combs peeking out
    for(const [i,c] of [AQUA,'#ffab3f','#ffefa8'].entries()){
      const a=z-.018-i*.046,y=1.378+.026*sin(i*PI/2)
      line([[x-.182,1.23,a+.022],[x-.18,y,a],[x-.18,y+.016,a-.022],[x-.18,y+.003,a-.04],[x-.18,y-.012,a-.024]],.009,c)
      for(let j=0;j<6;j++)line([[x-.181,y-.024-j*.013,a+.005+j*.002],[x-.181,y-.028-j*.013,a-.029+j*.002]],.0035,c)
    }
    // Use the supplied wordmark only on the physical name patch. Vite embeds
    // the source in the offline build. Downsample on decode for a tiny GPU map.
    const patch=document.createElement('canvas')
    patch.width=256;patch.height=84
    const tex=new T.CanvasTexture(patch);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    const patchArt=new Image()
    patchArt.onload=()=>{
      patch.getContext('2d').drawImage(patchArt,0,0,256,84)
      tex.needsUpdate=true;requestRedraw()
    }
    patchArt.src=bathBrigade
    const badge=new T.Mesh(new T.PlaneGeometry(.296,.097),new T.MeshBasicMaterial({map:tex,alphaTest:.2,transparent:true}))
    badge.position.copy(V(x-.244,Y+1.124,z+.006));badge.rotation.y=-PI/2
    group('crewfit1').add(badge)
    // Ravine Club trail pack: three strata of sandstone, stitched canyon arch,
    // glowing turquoise river zip, olive side pouches with brass buckles & dangling straps.
    const ochre='#fc7824',olive='#8a722a',ox='#8c2628'
    loop(u,.058,1.42,olive)
    spin(x-.144,u,[[.84,.058,.118,'#3e2235'],[.878,.084,.174,olive],[.94,.09,.196,'#a3402d'],[1.232,.088,.192,'#d64419'],[1.348,.078,.158,ochre],[1.408,.052,.09,'#ffb53b'],[1.428,0,0,AMBER]],10)
    for(const s of [-1,1]){
      const h=u+s*.17
      line([[x-.134,1.342,h-s*.054],[x-.104,1.324,h],[x-.094,1.16,h+.028*s],[x-.086,.935,h],[x-.145,.885,h-s*.026],[x-.152,.785,h-s*.018]],.024,olive)
      jewel(x-.156,1.052,h,.064,.124,.055,olive)
      line([[x-.115,1.195,h+.03*s],[x-.184,1.195,h+.036*s],[x-.214,1.192,h-.058*s]],.016,bronze)
      box(x-.15,Y+1.192,h+.038*s,.038,.066,.026,INK)
      box(x-.15,Y+1.192,h+.053*s,.024,.044,.008,GOLD,true)
    }
    const stitch=(a,r,c,dx=.232)=>line(a.map(([v,h])=>[x-dx,h,u+v]),r,c)
    stitch([[.148,1.144],[.135,1.262],[.092,1.344],[.044,1.375],[-.058,1.38],[-.133,1.302],[-.148,1.245]],.015,bronze,.212)
    for(const [i,c] of [ox,'#c63d21',ochre].entries()){
      const h=1.006+.082*i
      stitch([[.136,h-.022],[.088,h+.026],[.035,h+.042],[-.06,h+.004],[-.108,h+.022],[-.142,h-.002]],.035,c,.218)
      stitch([[.136,h-.008],[.088,h+.047],[.035,h+.062],[-.06,h+.025],[-.108,h+.043],[-.142,h+.019]],.006,AMBER,.248)
    }
    jewel(x-.222,1.272,u+.058,.017,.054,.052,'#441a2e',ox)
    stitch([[.122,1.216],[.118,1.282],[.095,1.324],[.056,1.336],[.022,1.321],[.004,1.281],[.003,1.234]],.017,bronze,.234)
    const river=[[.068,1.26],[.051,1.24],[-.007,1.216],[-.017,1.188],[.034,1.14],[.012,1.112],[-.098,1.076],[-.14,1.036]]
    stitch(river,.023,'#082657',.251);stitch(river,.015,'#00c8f5',.26)
    stitch(river,.004,SKY,.274)
    stitch([[-.137,1.04],[-.142,1.004],[-.124,.986]],.01,bronze,.256)
    jewel(x-.228,.952,u,.022,.058,.136,ox,RED)
    stitch([[.036,.984],[-.006,.971],[.024,.954],[.042,.948],[.005,.93]],.014,AMBER,.25)
    stitch([[.036,.984],[-.006,.971],[.024,.954],[.042,.948],[.005,.93]],.008,AQUAD,.258)
    // Trioptic brass-rimmed alien goggles on leather strap with buckle.
    const g=hook(16)
    loop(g,.06,1.356,'#8d5228')
    box(x-.136,Y+1.47,g-.048,.02,.042,.034,GOLD,true)
    shadow(g,.175,1.268,.154)
    line([[x-.145,1.332,g-.088],[x-.145,1.248,g],[x-.145,1.332,g+.088]],.018,bronze)
    for(const s of [-1,0,1]){
      const h=1.248+.086*Math.abs(s),p=g+.089*s
      jewel(x-.134,h,p,.074,.09,.088,INK,BLUE,8)
      jewel(x-.198,h,p,.024,.076,.078,GOLD,IVORY,8)
      jewel(x-.215,h,p,.017,.058,.058,'#2534b0',SIG,8)
      jewel(x-.233,h+.025,p+.019,.004,.015,.016,WHITE)
    }
    // Folded striped work towel right beside goggles (hook 15), plus forked rain capes & extra towels along the rail.
    for(const [i,a] of [[15,true],[12,false],[9,true],[6,false],[2,true]]){
      const p=hook(i),h=a?.835:.58
      shadow(p,.178,1.045,a?.312:.512)
      line(times(13,j=>[x-.116,1.51+.09*cos(j*PI/6),p+.086*sin(j*PI/6)]),.014,bronze)
      for(let j=0;j<6;j++){
        const edge=(l,r)=>{
           const bot=h+(a?.028*sin(l):.216*(1-Math.abs(l-3)/3)),spread=.068+.118*r
           return [x-.144-(l%2)*.044,1.474*(1-r)+bot*r,p+(l-3)*spread/3]
        }
        const c=a?IVORY:INDIGO2
        for(const [v,w,t] of [[0,.65,c],[.65,.75,a?SUN:PLUM],[.75,.83,c],[.83,.925,a?TEAL:INDIGO],[.925,.975,c],[.975,1,BRASS]]){
          const d=mixc(t,INK,.44)
          facet([edge(j,v),edge(j+1,v),edge(j+1,w),edge(j,w)],...((j%2)?[t,d,d,t]:[d,t,t,d]))
        }
      }
    }
    // Constellation of punched shift tokens dangling from a brass ring (hook 14).
    const tk=hook(14)
    line(times(11,j=>[x-.116,1.515+.072*cos(j*PI/5),tk+.068*sin(j*PI/5)]),.012,bronze)
    for(const [j,c] of [SUN,TEAL,RED].entries()){
       const p=tk+.072*(j-1),y=1.355-.086*j
       line([[x-.124,1.47,tk],[x-.124,y,p]],.008,bronze)
       jewel(x-.128,y,p,.022,.074,.073,c,IVORY,8)
       for(let i=0;i<3;i++)jewel(x-.15,y+.024*sin(i*2.1),p+.024*cos(i*2.1),.003,.009,.009,INK,INK,5)
    }
    // Carved botanical dado band + gleaming twin-bar brass shoe rack + neatly paired alien shoes (fixed strap alignment).
    panel(x-.054,.255,25.4,8.7,.43,'#1b4554','#2c7874')
    panel(x-.057,.478,25.4,8.7,.028,'#9d6332',GOLD)
    for(let i=0;i<25;i++){
      const lz=21.43+i*.332
      line([[x-.058,.08,lz-.15],[x-.058,.29,lz-.12],[x-.058,.44,lz],[x-.058,.29,lz+.12],[x-.058,.08,lz+.15]],.007,bronze)
      bloom(x-.061,.178,lz,.168,'#e59268',IVORY)
    }
    // Twin-bar curved brass shoe rail with wall standoffs
    line([[x-.058,.176,21.25],[x-.215,.176,21.25],[x-.215,.176,29.55],[x-.058,.176,29.55]],.019,bronze)
    line([[x-.058,.125,21.25],[x-.19,.125,21.25],[x-.19,.125,29.55],[x-.058,.125,29.55]],.014,bronze)
    for(const sz of [22.2,24.6,26.8,28.8])line([[x-.058,.176,sz],[x-.215,.176,sz]],.014,bronze)
    for(const [j,p] of [27.92,27.46,27.22,26.96,25.88,25.64].entries()){
      const s=j===0?1:.52,xc=x-.145
      // Contact shadow under sole
      facet([[xc-.08*s,.121,p-.2*s],[xc+.08*s,.121,p-.2*s],[xc+.08*s,.121,p+.2*s],[xc-.08*s,.121,p+.2*s]],'#122c38')
      spin(xc,p,[[.122,.075*s,.195*s,INK],[.122+.046*s,.08*s,.205*s,SUN],[.122+.072*s,.074*s,.196*s,IVORY],[.122+.122*s,.058*s,.18*s,j>3?INDIGO:TEAL],[.122+.16*s,.038*s,.116*s,j>3?INDIGOD:TEALD],[.122+.17*s,0,0,INK]],10)
      line([[xc-.052*s,.122+.095*s,p+.136*s],[xc-.01*s,.122+.204*s,p+.056*s],[xc+.026*s,.122+.198*s,p-.134*s],[xc-.042*s,.122+.084*s,p-.134*s]],s*.019,IVORY)
    }
  }
  // Benches retain their 460 mm footprint, half-metre seat and clear 1.4 m break.
  for(const k of [0,1,2,3,4]){
     const [a,b,dk]=ZON[KIND[k]], bx0=XB[k]+2
     for(const [z0,z1] of [[21.5,25.0],[26.4,29.2]]){
        // Warm persimmon beveled frame + amber top chamfer
        bx(bx0-.23,bx0+.23,Y+.416,Y+.492,z0,z1,'#ef733d')
        bx(bx0-.2,bx0+.2,Y+.12,Y+.145,z0+.1,z1-.1,dk)
        // 5 sculpted beveled emerald-mint seat slats with dark shadow grooves between them
        for(let j=0;j<5;j++){
          const sx=bx0-.208+j*.084
          facet([[sx,.503,z0+.028],[sx+.077,.503,z0+.028],[sx+.077,.503,z1-.028],[sx,.503,z1-.028]],'#70ceb8','#8fe3c9','#c7fad8','#7cdac7')
          if(j<4)facet([[sx+.077,.496,z0+.028],[sx+.084,.496,z0+.028],[sx+.084,.496,z1-.028],[sx+.077,.496,z1-.028]],'#174f4c')
        }
        for(const z of [z0+.2,z1-.2]){
          bx(bx0-.2,bx0+.2,Y,Y+.43,z-.042,z+.042,dk)
          bx(bx0-.184,bx0+.184,Y+.12,Y+.31,z-.046,z+.046,INK)
          box(bx0,Y+.356,z,.315,.022,.102,BRASS,true)
          // Brass-capped feet on each bench leg
          for(const sx of [-1,1])box(bx0+sx*.16,Y+.028,z,.075,.056,.092,GOLD,true)
        }
        // Sculpted lotus emblem medallion on bench ends facing the camera (matching 01.png lower-left!)
        if(k===3){
          for(const [ez,dir] of [[z1,1],[z0,-1]]){
            const fz=ez+dir*.004
            facet([[bx0-.17,.42,fz],[bx0+.17,.42,fz],[bx0+.14,.482,fz],[bx0-.14,.482,fz]],'#291a3d','#291a3d','#422a5a','#422a5a')
            // Glowing 3-petal apricot-gold lotus relief on bench end
            for(const s of [-1,0,1]){
              const h=s?.055:.075,dx=s*.078
              facet([[bx0,.426,fz+dir*.003],[bx0+dx*.5-.024,.426+h*.52,fz+dir*.003],[bx0+dx,.426+h,fz+dir*.003],[bx0+dx*.5+.024,.426+h*.52,fz+dir*.003]],'#ff904d','#ffd77d','#fff7cc','#ff904d')
            }
          }
        }
        for(const s of [-1,1])panel(bx0+s*.202,.369,(z0+z1)/2,z1-z0-.39,.094,'#884430','#ffda6d')
        if(k===3){
          // Neatly tucked striped alien gym duffels inside the recessed under-seat bag cradle
          for(const s of [-1,1]){
            const z=s>0?z1-.54:z0+.54
            spin(bx0,z,[[.146,.145,.202,INK],[.208,.178,.228,INDIGO],[.326,.144,.194,INDIGOD],[.348,.112,.18,AMBER]],8)
            for(const d of [-1,1])panel(bx0+d*.181,.246,z,.074,.178,RUST,SUN)
          }
        }
     }
     rect([bx0+.35,20.4],[bx0+.65,30.2],Y,a)
     bx(bx0+.35,bx0+.65,Y+.012,Y+.02,20.4,20.46,dk)
  }
  // The dry lane: pale sea-glass terrazzo with crisp baked plinth/bench shadows,
  // sweeping teal-and-dual-gold inlaid stripes and dappled warm/aqua skylight pools.
  {
    const floor=(x,z)=>[x,.009,z],lo=-58.518,hi=-56.67
    const xs=[lo,lo+.155,-57.96,-57.64,-57.504,-57.03,hi]
    for(let j=0;j<19;j++){
      const z=21+j*.46
      const tile=(i,t)=>{
        const gap=t>=9&&t<=11
        return [i===0?'#9e5b34':i===1?'#ffdf9e':i<4?'#b4d8d4':gap?'#a2c9c2':i===4?'#4d546d':i===5?'#352c4b':'#6da396','#bddad8'][i===2&&t%2?1:0]
      }
      for(let i=0;i<6;i++)facet([floor(xs[i],z),floor(xs[i+1],z),floor(xs[i+1],z+.46),floor(xs[i],z+.46)],tile(i,j),tile(i+1,j),tile(i+1,j+1),tile(i,j+1))
      // Sweeping turquoise inlaid ribbon flanked by crisp golden brass edge seams
      for(const s of [0,1]){
        const at=(t,r)=>[lo+.13+s*.75+.032*sin(.98*t)+r,.012,21+.46*t]
        for(const [l,h,c] of [[-.012,0,BRASS],[0,.052,TEALD],[.052,.065,GOLD]])facet([at(j,l),at(j,h),at(j+1,h),at(j+1,l)],c)
      }
      // Clean terrazzo mineral chips (trimmed count, crisper readable scale)
      for(let i=0;i<7;i++){
        const x=lo+.21+randomAt(j*33+i)*.59,p=z+.43*randomAt(j*17+i+52),r=.008+.011*randomAt(j*64+i)
        facet([[x,.011,p-r],[x+r,.011,p],[x,.011,p+r]],i%3?'#8eb6b8':'#fff8cf')
      }
      // Dappled warm apricot & swimming aqua light pools cast from the skylight baffles
      const x=lo+.33+.21*sin(j*1.63),c=j%2?'#ffedb8':'#9afef0'
      for(let i=0;i<8;i++){
        const p=t=>[x+.128*sin(t*PI/4),.011,z+.19+.185*cos(t*PI/4)+.05*sin(t*PI/4)]
        facet([[x,.011,z+.19],p(i),p(i+1)],c,'#bad9d7','#bad9d7')
      }
    }
  }
  // Folded striped towel stack on the far bench + framed aqua "← SHOWERS" blade sign with brass hangers & droplet emblem.
  {
    for(let j=0;j<3;j++){
      const y=.536+j*.068
      box(-57.3,Y+y,24.75,.34,.062,.38,IVORY)
      for(let i=0;i<3;i++)box(-57.24-.038*i,Y+y,24.75,.025,.065,.388,[SUN,TEAL,SUN][i])
    }
    // Physical beveled casing, twin brass suspension rods & sculpted water-droplet emblem for "← SHOWERS"
    const sx=-56.736,sy=1.934,sz=21.15
    bx(sx-.86,sx+.86,Y+sy-.195,Y+sy+.195,sz-.032,sz-.004,'#065d68')
    for(const rx of [sx-.62,sx+.62])line([[rx,sy+.195,sz-.018],[rx,3.92,sz-.018]],.014,bronze)
    // Brass border trim around sign face + sculpted glowing droplet icon at left/right end
    line([[sx-.86,sy-.195,sz],[sx+.86,sy-.195,sz],[sx+.86,sy+.195,sz],[sx-.86,sy+.195,sz],[sx-.86,sy-.195,sz]],.016,bronze,[0,0,1])
    jewel(sx-.76,sy-.025,sz+.018,.048,.052,.016,AQUA2,WHITE,7)
    facet([[sx-.8,sy-.01,sz+.022],[sx-.72,sy-.01,sz+.022],[sx-.76,sy+.09,sz+.022]],AQUA2,AQUA2,WHITE)
    sign('←  Showers',sx+.04,Y+sy,sz+.004,1.52,.31,'#087f87',PI,IVORY)
  }
  // Friendly four-handed periwinkle alien attendant sorting towels at the far bench.
  // Built in crewBuf and added to group('people1') so Hide people toggles staff cleanly.
  {
    cur=crewBuf
    const x=-56.835,z=24.58,skin='#a99ff0',skinHi='#d1cbff',navy='#323272',lime='#d8fa3d'
    // Painted contact shadow disc under grounded boots
    facet(times(10,i=>[x-.01+.22*cos(i*PI/5),.014,z+.24*sin(i*PI/5)]),'#2c2647')
    for(const s of [-1,1]){
      const p=z+s*.104
      // Chunky orange work boots with dark charcoal lug soles & cream lace highlights
      jewel(x-.03,.076,p,.168,.076,.084,SUN,AMBER,8)
      facet([[x-.18,.018,p-.07],[x+.11,.018,p-.07],[x+.11,.018,p+.07],[x-.18,.018,p+.07]],INK)
      panel(x-.115,.1,p,.042,.012,IVORY)
      // Indigo coverall legs with orange boot cuffs & side cargo-pocket stripes
      spin(x,p,[[.112,.092,.08,RUST],[.146,.104,.085,SUN],[.182,.085,.079,navy],[.38,.094,.088,INDIGO],[.575,.118,.086,INDIGOD]],8)
      facet([[x-.05,.31,p+s*.09],[x+.04,.31,p+s*.09],[x+.04,.37,p+s*.09],[x-.05,.37,p+s*.09]],SUN,SUN,AMBER,AMBER)
    }
    // Tailored indigo coveralls torso with tangerine waist belt, gold buckle, collar & chest badge
    spin(x,z,[[.455,.12,.176,navy],[.535,.142,.184,INDIGO],[.585,.138,.168,SUN],[.628,.12,.148,INDIGOD],[.84,.15,.18,navy,-.052],[.905,.122,.142,SUN,-.086],[.932,.086,.082,skin,-.092]],9)
    jewel(x-.135,.585,z,.022,.038,.048,GOLD,IVORY,6)
    jewel(x-.07,.81,z+.164,.054,.048,.018,GOLD,IVORY,6)
    // Four expressive arms (upper & lower pairs) with orange cuffs reaching onto the towel stack
    for(const s of [-1,1])for(const j of [0,1]){
      const p=z+s*.138,h=.835-j*.152,d=-57.21-j*.14
      const elbow=[-57.105,h+.03,p+.078*s]
      line([[x-.058,h,p],elbow],.072,[INDIGO,navy,INDIGOD,INDIGO])
      line([elbow,[-57.14,h+.024,p+.065*s]],.07,SUN)
      line([elbow,[d,.742,p+.078]],.04,skin)
      jewel(d,.728,p+.078,.064,.038,.052,skin,skinHi,7)
    }
    // Expressive angled periwinkle head, 3 plump swept-back soft crown fins, big glossy eyes & lime spectacles
    const f=x-.132
    jewel(f,1.085,z,.176,.198,.178,skin,skinHi,9)
    for(const s of [-1,0,1]){
      const p=z+s*.088
      spin(f,p,[[1.19,.054,.054,INDIGO],[1.292,.068,.065,skin,.024,s*.038],[1.39+.06*(1-Math.abs(s)),.066,.058,skinHi,.086,s*.064],[1.442+.05*(1-Math.abs(s)),0,0,WHITE,.135,s*.084]],8)
    }
    for(const s of [-1,1]){
      const p=z+.114+s*.05,u=f-.118+s*.05
      jewel(u,1.1,p,.048,.06,.045,INK,BLUE,8)
      jewel(u-.025,1.116,p+.032,.015,.019,.015,WHITE)
      jewel(u-.014,1.09,p+.036,.007,.009,.007,SIG)
      // Chunky lime-green round glasses rim
      line(times(13,j=>[u-.032+.054*sin(j*PI/6),1.098+.07*cos(j*PI/6),p+.032+.054*sin(j*PI/6)]),.013,lime)
    }
    // Glasses nose bridge + cheerful smile
    line([[f-.15,1.102,z+.12],[f-.12,1.102,z+.15]],.011,lime)
    line([[f-.178,.992,z+.052],[f-.14,.974,z+.098],[f-.088,.994,z+.14]],.009,PLUMD)
    cur=hallBuf
  }
  // An opening seedpod skylight. Backlit pink/peach/lime petals follow the four amber rails,
  // surrounding a glowing aquamarine caustic light well with a pointed golden cusp and the
  // upright little golden Pond pilot riding the curled pink leaf boat.
  {
    const x=cx,z=25.883
    for(const s of [-1,1]){
      for(const r of [1.27,2.19]){
        box(x+s*r,Y+3.966,25.4,.105,.142,8.8,PLUMD)
        box(x+s*r,Y+3.891,25.4,.053,.01,8.8,AMBER,true)
        for(const p of [21.27,27.97,29.51])box(x+s*r,Y+4.565,p,.052,1.22,.062,PLUMD)
      }
      // Graduated pearl lamp strings following both curving bronze seams
      for(let i=0;i<15;i++){
        const t=i/14,p=21.365+t*7.353,u=x+s*(.29+1.231*sin(t*PI*.763)),h=3.38+.33*t
        if(i<14)line([[u,h,p],[x+s*(.29+1.231*sin((t+1/14)*PI*.763)),h+.024,p+.526]],.036,bronze)
        jewel(u,h-.02,p,.028,.025,.028,BRASS,GOLD,6)
        jewel(u,h-.086,p,.07,.086,.07,'#ffdda8','#fffdf0',8)
      }
    }
    // Deep mulberry vaulted ventilation fins / ceiling coffers behind the canopy
    for(let i=0;i<16;i++)box(x,Y+4.109,21.25+i*.553,5.6,.211,.216,i%2?PLUMD:'#3c224c')
    // Luminous aquamarine caustic light well + sculpted golden rim + iconic downward-pointing finial cusp
    const well=(a,r)=>[x+1.42*r*cos(a),3.542+.138*(1-r*r),z+3.52*r*sin(a)]
    for(let j=0;j<32;j++){
      const a=j*PI/16,b=a+PI/16
      facet([well(a,0),well(a,.54),well(b,.54)],'#5ff2ff','#0d99cc','#22c4dc')
      facet([well(a,.54),well(b,.54),well(b,1),well(a,1)],'#0d99cc','#22c4dc','#73ffe2','#06b8c4')
      line([well(a,1),well(b,1)],.054,bronze,[0,1,0])
      // Layered swimming caustic web polygons suspended slightly below the glowing well
      const p=(ang,rad)=>{const q=well(ang,rad);q[1]-=.026;return q}
      const r1=.32+.19*sin(5*a),r2=.62+.16*cos(7*a)
      facet([p(a,r1),p(b,.32+.19*sin(5*b)),p(a,r1+.058)],'#92fcff',WHITE,SIG)
      facet([p(a,r2),p(b,.62+.16*cos(7*b)),p(a,r2+.046)],AQUA,'#d9ffff',SIG)
      if(j%2===0)facet([p(a,r1+.04),p(b,r2),p(a+.075,r1+.11)],'#7ef8ff',WHITE,AQUA)
    }
    // Iconic pointed golden lotus finial cusp at the near (+z) tip of the medallion
    const cuspZ=z+3.52
    facet([[x-.26,3.53,cuspZ-.16],[x+.26,3.53,cuspZ-.16],[x,3.26,cuspZ+.18]],GOLD,GOLD,'#fff3b0')
    facet([[x-.16,3.54,cuspZ-.12],[x+.16,3.54,cuspZ-.12],[x,3.34,cuspZ+.14]],AMBER,AMBER,IVORY)
    // Radiant backlit poppy-pink, peach & lime-emerald faceted canopy petals with raised bronze vein ribs
    for(const s of [-1,1])for(let j=0;j<7;j++){
      const pt=(i,k)=>{
        const t=i/7,f=sin(t*PI),d=k*.5
        return [x+s*(.08+1.34*f+.11*j+(j>2?.55:.28)*d*f),3.475-.16*f+.045*j+.16*d*f,z-3.6+7.2*t-.19*j+.44*d*f]
      }
      const tones=[['#ffca74','#ff4484','#ffb275'],['#ff9164','#dc2d78','#ffe09c'],['#ff7266','#ea2d7a','#ffe082'],['#fed65e','#62bf7e','#6cf0c2'],['#68e0bc','#137d8c','#b8ffd0'],['#9bc23e','#107a84','#4be69c'],['#36798a','#0c425e','#90e5ac']][j]
      for(let i=0;i<7;i++)for(const k of [0,1])facet([pt(i,k),pt(i,k+1),pt(i+1,k+1),pt(i+1,k)],tones[k],tones[k+1],tones[k+1],tones[k])
      line(times(8,i=>pt(i,0)),.022,bronze,[0,1,0])
    }
    // Curled poppy-pink & gold leaf boat suspended in relief inside the turquoise light well
    for(const s of [-1,1]){
      const p=(t,h)=>[x+s*.7*t,3.18+.28*t*t+.075*h,z+.1+.38*h+.12*t]
      for(let i=0;i<6;i++){
        const a=i/6,b=(i+1)/6
        for(const d of [-1,1])facet([p(a,0),p(b,0),p(b,d*(1-b)),p(a,d*(1-a))],'#ff9d78','#fff2ac','#f22972','#ff5c87')
        line([p(a,1-a),p(b,1-b)],.022,bronze)
      }
    }
    // Sweeping golden stern tendril curling up on the right (-x) tip of the leaf boat
    line([[x-.68,3.44,z+.22],[x-.82,3.56,z+.18],[x-.88,3.68,z+.12],[x-.78,3.72,z+.1]],.018,bronze)
    // Upright little golden Pond drop pilot seated inside the curled pink leaf boat, facing +z toward viewer
    jewel(x,3.33,z+.12,.118,.125,.11,AMBER,GOLD,8)
    jewel(x,3.49,z+.14,.112,.132,.106,'#ffd963',IVORY,8)
    for(const s of [-1,1]){
      jewel(x+s*.064,3.595,z+.13,.028,.056,.024,GOLD,IVORY,6)
      jewel(x+s*.044,3.5,z+.236,.022,.029,.014,INK,WHITE,6)
      jewel(x+s*.05,3.51,z+.246,.007,.009,.006,WHITE,WHITE,5)
    }
    // Lush overhanging botanical leaf cornice, reed fins & glowing faceted peach-rose fruits on left partition.
    bx(-56.486,-56.219,Y+2.063,Y+2.165,21,29.8,TEALD)
    for(let i=0;i<47;i++){
      const p=21.15+i*.182,s=i%2?1:-1,h=.32+randomAt(52+i)*.54
      const c=[TEAL,'#a9e354','#8f3e84','#1f88a3','#52c7a8'][i%5]
      const root=[-56.353,2.125,p],mid=[-56.51,2.14+h*.52,p+s*.075],tip=[-56.59,2.18+h,p+s*.24]
      for(const d of [-1,1]){
        const e=[-56.42,2.135+h*.53,p+s*.072+d*.172]
        facet([root,e,mid],INK,c,TEALD)
        facet([mid,e,tip],TEALD,c,d>0?'#c7f776':GOLD)
      }
      // Curved bronze stems suspending glowing faceted peach-rose seed drops (+ paired smaller buddy bud!)
      if(i%5===1){
        const end=[-56.76,2.24,p+.16]
        line([root,[-56.53,2.47,p+.045],[-56.71,2.39,p+.12],end],.016,bronze)
        jewel(end[0],end[1]-.095,end[2],.085,.124,.086,'#f53576','#ffe391',7)
        jewel(end[0]+.09,end[1]-.02,end[2]-.12,.042,.062,.042,'#ff668c','#ffea9f',6)
      }
    }
  }
  const coloursGeo=new T.BufferGeometry()
  coloursGeo.setAttribute('position',new T.Float32BufferAttribute(hallBuf.pos,3))
  coloursGeo.setAttribute('color',new T.Float32BufferAttribute(hallBuf.rgb,3))
  coloursGeo.setIndex(hallBuf.idx)
  const hall=new T.Mesh(coloursGeo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  hall.name='Changing Hall · Pond enamel and fittings'
  const crewGeo=new T.BufferGeometry()
  crewGeo.setAttribute('position',new T.Float32BufferAttribute(crewBuf.pos,3))
  crewGeo.setAttribute('color',new T.Float32BufferAttribute(crewBuf.rgb,3))
  crewGeo.setIndex(crewBuf.idx)
  const crewMesh=new T.Mesh(crewGeo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  crewMesh.name='Changing Hall · locker attendant'
  const ids=new T.BufferGeometry(),map=new T.CanvasTexture(atlas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  ids.setAttribute('position',new T.Float32BufferAttribute(numbers,3))
  ids.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  group('people1').add(crewMesh)
  group('crewfit1').add(hall,new T.Mesh(ids,new T.MeshBasicMaterial({map,alphaTest:.32,side:T.DoubleSide})))
  // zone blades above the pairs, both faces
  for(const [x,kind] of [[-64.74,'bulky'],[-58.94,'std'],[-53.14,'compact']]){
     const [a,b,dk]=ZON[kind], fg=kind==='compact'?INK:IVORY
     for(const sx of [-.9,.9])beam([x+sx,11.2,30.3],[x+sx,Y+4.1,30.3],.02,INK)
     bx(x-1.1,x+1.1,Y+3.5,Y+4.12,30.22,30.38,dk)
     sign(ZNAME[kind],x,Y+3.81,30.4,2.0,.56,a,PI,fg);sign(ZNAME[kind],x,Y+3.81,30.2,2.0,.56,a,0,fg)
  }
  // full-length mirrors at the south ends of the aisles
  for(const x of [-66.19,-60.39,-54.59]){
     mirror(x-.5,x+.5,Y+.2,Y+2.2,20.5,1,false)
     bx(x-.45,x-.38,Y,Y+.2,20.35,20.7,BRASS);bx(x+.38,x+.45,Y,Y+.2,20.35,20.7,BRASS)
  }
  // lobby between the lockers and the showers: wet/dry mat, towel return bins, drying bench, universal change room
  bx(-52.6,-50.2,Y,Y+.02,23.7,26.4,'#2b2f4a')
  for(let i=0;i<7;i++)bx(-52.5+i*.33,-52.4+i*.33,Y+.02,Y+.03,23.8,26.3,'#3b4064')
  for(let i=0;i<3;i++){bx(-51.7+i*.5,-51.3+i*.5,Y,Y+.7,29.0,29.5,[AQUA,AQUA2,WHITE][i]);bx(-51.72+i*.5,-51.28+i*.5,Y+.7,Y+.74,28.98,29.52,AQUAD)}
  // each towel bin gets a dark return slot, a colour band and a header that reads from both sides
  for(let i=0;i<3;i++){
     const xc=-51.5+i*.5
     bx(xc-.14,xc+.14,Y+.745,Y+.76,29.1,29.4,INK)
     for(const [zf,d] of [[28.98,-1],[29.52,1]])bx(xc-.17,xc+.17,Y+.36,Y+.5,zf+(d>0?0:-.01),zf+(d>0?.01:0),[SUN,CORAL,TEAL2][i])
  }
  for(const x of [-51.75,-50.15])bx(x-.02,x+.02,Y+.74,Y+.98,29.2,29.3,STEEL)
  bx(-51.6,-50.3,Y+.9,Y+1.0,29.18,29.32,AQUAD)
  sign('Towels in',-50.95,Y+.95,29.17,1.2,.18,AQUAD,0,WHITE);sign('Towels in',-50.95,Y+.95,29.33,1.2,.18,AQUAD,PI,WHITE)
  // modesty baffle inside the shower entrance: frosted panel on feet, 2.1 m clear on both sides of the open door
  bx(-49.55,-49.5,Y+.2,Y+1.75,24.5,25.7,MIST);bx(-49.58,-49.47,Y+1.75,Y+1.8,24.45,25.75,AQUAD);bx(-49.58,-49.47,Y+.15,Y+.2,24.45,25.75,AQUAD)
  for(const z of [24.48,25.72])bx(-49.7,-49.35,Y,Y+.04,z-.05,z+.05,AQUAD),bx(-49.57,-49.48,Y,Y+1.8,z-.03,z+.03,AQUAD)
  bx(-52.6,-52.2,Y+.43,Y+.5,26.8,28.6,AQUA2);for(const z of [26.9,28.5])bx(-52.55,-52.5,Y,Y+.43,z,z+.05,AQUAD)
  // universal change room (blue wheel badge, fold-down bench, hoist track, open door leaf)
  bx(-52.12,-52.04,Y,Y+2.5,20.1,22.5,MIST);bx(-50.2,-50.12,Y,Y+2.5,20.1,22.5,MIST);bx(-52.12,-50.12,Y,Y+2.5,20.04,20.12,MIST)
  bx(-52.12,-50.12,Y+2.5,Y+2.56,20.04,22.5,AQUAD)
  bx(-52.04,-51.4,Y+.46,Y+.52,20.12,21.6,AQUA2)
  beam([-51.8,Y+2.4,20.2],[-51.8,Y+2.4,22.2],.03,STEEL);beam([-51.8,Y+2.4,21.2],[-51.0,Y+2.4,21.2],.03,STEEL)
  for(const z of [20.8,21.7])beam([-52.0,Y+1.0,z],[-52.0,Y+1.65,z],.015,STEEL)
  bx(-51.6,-51.0,Y,Y+.012,20.2,22.4,'#d7e6ea')
  box(-50.2+.45,Y+1.1,22.5+.4,.04,2.0,.9,AQUA,0,.9,0)
  discZ(-51.1,Y+2.2,22.46,.2,.03,'#2f6fe0',true);discZ(-51.1,Y+2.2,22.48,.15,.03,WHITE,true);discZ(-51.1,Y+2.2,22.5,.09,.03,'#2f6fe0',true);dot(-51.1,Y+2.2,22.53,.03,WHITE,true)
  sign('Universal change',-51.1,Y+2.0,22.55,1.7,.34,AQUAD,PI,WHITE)
 }

 // ---- Showers and washrooms inside the Showers suite (x -50..-42.2, z 20..30), step-free, one roll-in stall
 {
  const W=3.0, WH=Y+2.77
  rect([-50,20],[-42.2,30],Y,AQUA2,.012)
  rect([-49.95,27.4],[-42.3,30],Y+.012,'#5db9c9',.006)
  // perimeter, the west side open for the door
  bx(-50,-42.2,Y,WH,29.98,30.1,AQUA2);bx(-50,-42.2,Y,Y+.18,30.1,30.14,AQUAD)
  bx(-42.3,-42.18,Y,WH,20,30,AQUA2)
  bx(-50,-42.2,Y,WH,20,20.12,AQUA2)
  bx(-50.1,-49.97,Y,WH,20,22.6,AQUA2);bx(-50.1,-49.97,Y,WH,27.4,30,AQUA2)
  bx(-50.1,-49.97,Y+2.2,WH,22.6,27.4,AQUAD)
  bx(-50.12,-49.95,Y+2.17,Y+2.2,22.6,27.4,'#ffe2a8',true)
  sign('Showers and WC',-50.14,Y+2.5,25,2.7,.5,AQUAD,-PI/2,WHITE)
  // shower stalls along the north wall; stall A is the roll-in
  const stalls=[[-49.9,-47.7,'A'],[-47.6,-45.95,'S'],[-45.85,-44.2,'S'],[-44.1,-42.45,'S']]
  for(const [i,[x0,x1,t]] of stalls.entries()){
     bx(x1+.05-.04,x1+.05+.04,Y,Y+2.1,27.4,29.98,AQUAD)
     const xc=(x0+x1)/2
     cyl(xc+.35,Y+1.6,Y+2.1,29.82,.025,STEEL);beam([xc+.35,Y+2.05,29.82],[xc+.35,Y+2.1,29.5],.025,STEEL)
     put('post',xc+.35,Y+2.05,29.45,.14,.03,.14,STEEL)
     bx(xc-.12,xc+.12,Y+.002,Y+.02,29.45,29.7,INK)
     dot(xc-.4,Y+1.1,29.95,.04,SUN);dot(xc-.7,Y+1.1,29.95,.04,TEAL2)
     if(t==='S'){
        // curtain closed, half drawn, open and gathered
        const cw=[x1-x0-.1,(x1-x0)*.5,.3][Math.min(i-1,2)]
        const cxp=i===1?xc:i===2?x0+.05+cw/2:x1-.2
        if(i===1||!ctx.P.streets)bx(cxp-cw/2,cxp+cw/2,Y+.28,Y+2.05,27.5,27.54,[ '#ff9a73','#7bd2e8','#ffd35a'][i-1])
        bx(x0,x1,Y+2.05,Y+2.1,27.48,27.56,AQUAD)
        for(let k=0;k<5;k++)bx(x0+.1+k*(x1-x0-.2)/4,x0+.14+k*(x1-x0-.2)/4,Y+2.0,Y+2.06,27.5,27.53,STEEL)
     }
  }
  // roll-in stall A: flush floor, fold-down seat, L grab rails, lowered handset, wheel badge, lit pull cord
  bx(-49.9,-49.4,Y+.46,Y+.52,28.15,29.35,WHITE);for(const z of [28.3,29.2])bx(-49.88,-49.82,Y+.2,Y+.46,z-.02,z+.02,STEEL)
  beam([-49.3,Y+.85,29.9],[-48.0,Y+.85,29.9],.025,STEEL);beam([-48.05,Y+.85,29.9],[-48.05,Y+1.5,29.9],.025,STEEL)
  beam([-49.85,Y+.85,28.1],[-49.85,Y+.85,29.4],.025,STEEL)
  beam([-48.9,Y+.9,29.9],[-48.9,Y+1.8,29.9],.018,STEEL);box(-48.9,Y+1.2,29.84,.06,.15,.07,INK)
  // Privacy curtain half drawn on its rail: pleated panel from the seat side, 1.15 m clear to roll in, rings and a weighted leading edge.
  bx(-49.9,-47.7,Y+2.05,Y+2.1,27.44,27.52,AQUAD)
  if(!ctx.P.streets)for(let k=0;k<7;k++){const xa=-49.88+k*.14; // now woven cloth, park/skin-crew.mjs
   bx(xa,xa+.13,Y+.18,Y+2.05,27.46+(k%2)*.04,27.5+(k%2)*.04,k%2?'#f3dba0':IVORY)}
  if(!ctx.P.streets)bx(-48.9,-48.86,Y+.18,Y+2.05,27.45,27.55,AQUAD)
  for(let k=0;k<7;k++)bx(-49.86+k*.14,-49.82+k*.14,Y+2.0,Y+2.06,27.5,27.53,STEEL)
  // pull cord at the seat's front corner, hanging to 0.12 m with a red ring
  beam([-49.3,Y+2.05,28.0],[-49.3,Y+.14,28.0],.008,RED);discZ(-49.3,Y+.14,28.0,.05,.015,RED,true);dot(-49.3,Y+1.0,28.0,.035,RED,true)
  discZ(-48.8,Y+2.3,27.4,.22,.03,'#2f6fe0',true);discZ(-48.8,Y+2.3,27.38,.16,.03,WHITE,true);discZ(-48.8,Y+2.3,27.36,.1,.03,'#2f6fe0',true);dot(-48.8,Y+2.3,27.33,.03,WHITE,true)
  // dry-off bench
  bx(-47.4,-44.2,Y+.43,Y+.5,24.9,25.4,AQUA);for(const x of [-47.3,-44.3])bx(x-.03,x+.03,Y,Y+.43,24.95,25.35,AQUAD)
  // accessible WC (wide, lit pull cord, drop-down rail, door leaf swung open)
  bx(-47.55,-47.47,Y,Y+2.1,20.12,22.4,AQUAD);bx(-49.95,-48.95,Y,Y+2.1,22.35,22.43,AQUAD);bx(-48.0,-47.5,Y,Y+2.1,22.35,22.43,AQUAD)
  box(-48.0+.0,Y+1.0,23.0,.04,2.0,.95,CORAL,0,-.9,0)
  put('round',-48.6,Y+.24,20.8,.22,.2,.34,IVORY);bx(-48.9,-48.3,Y+.35,Y+1.0,20.14,20.34,IVORY);bx(-48.8,-48.4,Y+.3,Y+.34,20.4,21,IVORY)
  beam([-49.8,Y+.78,20.2],[-49.8,Y+.78,21.6],.025,STEEL);beam([-49.0,Y+.75,20.7],[-49.0,Y+.75,21.5],.025,STEEL);beam([-48.0,Y+.75,20.2],[-48.0,Y+.75,21.6],.025,STEEL)
  beam([-47.7,Y+2.7,21.6],[-47.7,Y+.25,21.6],.008,RED);dot(-47.7,Y+.22,21.6,.04,RED,true)
  put('round',-49.6,Y+.78,22.1,.17,.08,.14,IVORY);cyl(-49.6,Y,Y+.7,22.1,.04,STEEL)
  discZ(-48.45,Y+2.2,22.46,.2,.03,'#2f6fe0',true);discZ(-48.45,Y+2.2,22.48,.15,.03,WHITE,true);dot(-48.45,Y+2.2,22.52,.04,'#2f6fe0',true)
  // three standard cubicles
  for(let i=0;i<3;i++){
     const x0=-47.4+i*.95, x1=x0+.95
     bx(x1-.04,x1+.04,Y,Y+2.1,20.12,22.1,AQUAD)
     bx(x0+.06,x1-.06,Y+.15,Y+2.0,22.06,22.12,[CORAL,'#7bd2e8',CORAL][i])
     dot(x0+.2,Y+1.55,22.14,.035,i===1?RED:GREEN,true)
     put('round',(x0+x1)/2,Y+.24,20.75,.2,.2,.3,IVORY);bx((x0+x1)/2-.2,(x0+x1)/2+.2,Y+.4,Y+.95,20.14,20.3,IVORY)
  }
  bx(-44.4,-44.32,Y,Y+2.1,20.12,22.1,AQUAD)
  // basin run on the east wall with three bowls, the middle at wheelchair height with knee space
  for(const [z,acc] of [[23.1,false],[24.55,true],[26.0,false]]){
     if(!acc){bx(-43.4,-42.4,Y,Y+.85,z-.5,z+.5,AQUA);bx(-43.42,-42.38,Y+.85,Y+.9,z-.52,z+.52,WHITE)}
     else{bx(-43.4,-42.4,Y+.74,Y+.8,z-.5,z+.5,WHITE);for(const s of [-1,1])bx(-43.0,-42.4,Y,Y+.74,z+s*.5-.03,z+s*.5+.03,AQUA)}
     const yy=acc?Y+.8:Y+.9
     put('round',-42.95,yy+.03,z,.22,.07,.2,IVORY);beam([-42.5,yy,z],[-42.5,yy+.3,z],.018,STEEL);beam([-42.5,yy+.3,z],[-42.78,yy+.3,z],.018,STEEL)
     bx(-42.5,-42.4,yy+.12,yy+.22,z-.1,z+.1,WHITE)
  }
  for(const z of [23.1,24.55,26.0])mirrorX(z-.55,z+.55,Y+(z===24.55?1.05:1.2),Y+2.5,-42.3,-1)
 }

 // =====================================================================================================
 // THE READY WALK: lockers to the floor. A gradient ribbon (teal to gold) on the cross aisle, the dressing-room
 // mirror ("ready to go on stage") on the suite wall, then the stage-door threshold into the park (§2, §14).
 // =====================================================================================================
 group('crewfit1')
 {
  // destination stripes from the lift door: indigo to show control, plum to wardrobe
  rect([-61.3,30.25],[-55.8,30.33],Y,INDIGO,.016);rect([-55.88,30.25],[-55.78,31.4],Y,INDIGO,.016)
  rect([-61.3,30.39],[-49.6,30.49],Y,PLUM2,.016);rect([-49.66,30.39],[-49.56,33.2],Y,PLUM2,.016)
  // the ribbon itself
  for(let i=0;i<25;i++){
     const t=i/24, c=t<.5?mixc('#2fb59f',AMBER,t*2):mixc(AMBER,'#fff1c4',(t-.5)*2)
     bx(-61.2+i*.8,-61.2+i*.8+.78,Y,Y+.012,30.6,30.9,c,i>16)
  }
  rect([-41.45,30.6],[-41.15,33.65],Y,'#fff1c4',.012,true)
  rect([-41.45,33.35],[-39.6,33.65],Y,'#ffe2a8',.012,true)
  for(let i=0;i<8;i++)chevron(-60+i*2.6,Y+.013,30.75,.5,.28,mixc('#1b8f86',AMBER,i/8),1)
  chevron(-41.3,Y+.013,31.6,.5,.26,'#fff1c4',1)
  // the mirror: three panels, brass mullions, bulbs on the top edge, a floor marker to stand on
  mirror(-49.4,-43.0,Y+.35,Y+2.25,30.12,1,true)
  for(const x of [-47.27,-45.13])bx(x-.04,x+.04,Y+.3,Y+2.3,30.12,30.2,BRASS)
  sign('Ready to go on stage',-46.2,Y+2.68,30.2,4.6,.34,PLUM,PI,GOLD)
  put('post',-46.2,Y+.012,31.2,.72,.02,.72,BRASS);put('post',-46.2,Y+.02,31.2,.6,.02,.6,'#fff1c4',0,0,0,true)
  put('post',-46.2,Y+.026,31.2,.45,.02,.45,BRASS)
  // wardrobe-colour runner to the doorway
  rect([-43.6,31.4],[-40.6,35.6],Y,PLUMD,.008)
  // stage door: plum jambs, brass edge, lintel, crest, curtains tied back, swags, sill that lights
  for(const [z0,z1] of [[30.85,31.4],[35.6,36.15]]){
     bx(-40.6,-39.7,Y,Y+3.3,z0,z1,PLUM);bx(-40.64,-40.6,Y,Y+3.3,z0,z1,BRASS)
  }
  bx(-40.6,-39.7,Y+3.3,Y+3.85,30.85,36.15,PLUM2);bx(-40.64,-40.6,Y+3.3,Y+3.85,30.85,36.15,BRASS)
  bx(-40.5,-39.8,Y+3.27,Y+3.3,31.4,35.6,'#ffe2a8',true)
  put('half',-40.15,Y+3.85,33.5,5.0,.9,.5,PLUM2,0,PI/2,0);put('half',-40.15,Y+3.85,33.5,3.8,.62,.56,GOLD,0,PI/2,0)
  for(let i=0;i<7;i++)dot(-40.64,Y+4.0+.28*sin(PI*i/6),32.2+i*.52,.07,'#ffe9b4',true)
  sign('Showtime',-40.66,Y+3.57,33.5,3.2,.44,PLUM,-PI/2,GOLD)
  for(const [z,s] of [[31.68,1],[35.32,-1]]){
     put('flute',-40.28,Y+1.65,z,.32,3.3,.26,PLUM)
     put('flute',-40.3,Y+2.6,z+s*.12,.2,1.5,.18,PLUM2)
     put('band',-40.28,Y+1.3,z,.3,.3,.3,GOLD,PI/2,0,0)
     put('seed',-40.28,Y+1.0,z+s*.16,.07,.14,.07,GOLD,0,0,0,true)
  }
  for(let i=0;i<5;i++)put('half',-40.68,Y+3.3,32.0+i*.78,.76,.3,.1,i%2?ROSE:GOLD,0,PI/2,PI)
  bx(-40.5,-39.8,Y,Y+.02,31.4,35.6,'#ffd27a',true)
  for(const z of [32.2,34.8]){beam([-43.4,11.2,z],[-43.4,Y+3.3,z],.012,INK);put('seed',-43.4,Y+3.1,z,.17,.22,.17,GOLD,0,0,0,true)}
  for(const z of [31.9,35.1]){bx(-43.2,-42.2,Y,Y+.45,z-.3,z+.3,PLUM);bx(-43.25,-42.15,Y+.45,Y+.5,z-.35,z+.35,GOLD);plant(-42.7,Y+.5,z,.45,z<33?2:0)}
 }

 // =====================================================================================================
 // LOOP: PERF WARDROBE (x -54..-44.2, z 32..56)    plum, rose and gold; costume care in the north end
 // =====================================================================================================
 {
  // fitting area: dais, three-panel mirror with dressing bulbs, folding screen, stool, pin table, steamer
  put('post',-49.6,Y+.1,34.6,1.2,.2,1.2,PLUM2);put('post',-49.6,Y+.205,34.6,1.05,.012,1.05,GOLD)
  mirror(-50.35,-48.85,Y+.25,Y+2.3,32.5,1,true)
  for(const s of [-1,1]){
     const a=s*.61, cx=-49.6+s*1.364, cz=32.98
     box(cx,Y+1.3,cz,1.12,2.2,.07,BRASS,0,a,0)
     box(cx-Math.sin(a)*.045,Y+1.3,cz+Math.cos(a)*.045,1.0,2.1,.03,GLASS,0,a,0,true)
     for(let i=0;i<4;i++)dot(cx+(i-1.5)*.26*Math.cos(a),Y+2.5,cz+(i-1.5)*.26*Math.sin(a),.05,'#ffe9b4',true)
  }
  sign('Fitting',-49.6,Y+3.4,33.0,1.9,.46,PLUM,0,GOLD)
  for(const x of [-50.4,-48.8])beam([x,11.2,33.0],[x,Y+3.65,33.0],.012,INK)
  for(const [i,[x,z]] of [[-46.2,33.2],[-45.6,33.55],[-45.0,33.2]].entries())box(x,Y+.97,z,.6,1.9,.05,i%2?PLUM2:ROSE,0,i%2?-.5:.5,0)
  for(const [i,[x,z]] of [[-46.2,33.2],[-45.6,33.55],[-45.0,33.2]].entries())box(x,Y+1.93,z,.62,.04,.07,GOLD,0,i%2?-.5:.5,0)
  put('post',-47.8,Y+.52,34.5,.2,.04,.2,PLUM);cyl(-47.8,Y,Y+.5,34.5,.03,BRASS);put('post',-47.8,Y+.04,34.5,.2,.03,.2,BRASS)
  bx(-52.2,-50.8,Y+.84,Y+.9,33.2,34.2,'#e7c9a0');for(const [x,z] of [[-52.1,33.3],[-50.9,33.3],[-52.1,34.1],[-50.9,34.1]])bx(x-.03,x+.03,Y,Y+.84,z-.03,z+.03,PLUMD)
  put('round',-51.9,Y+.93,33.5,.07,.05,.07,RED);box(-51.4,Y+.92,33.9,.3,.025,.1,GOLD);for(let i=0;i<4;i++)box(-51.2+i*.07,Y+.96,33.4,.2,.05,.14,JEWEL[i])
  cyl(-52.5,Y,Y+1.5,34.9,.03,STEEL);put('round',-52.5,Y+1.58,34.9,.12,.14,.12,STEEL);tube([[-52.5,Y+1.5,34.9],[-52.3,Y+.95,34.9],[-52.0,Y+.75,34.7]],.025,INK,false,true)
  // costume lockers: plum, rose and gold doors with crests, hat boxes and plumes on top
  for(const x of [-53,-48.5]){
     const fx=x+.8+.035
     for(let i=0;i<6;i++){
        const z=36+1.067*(i+.5)
        box(fx,Y+1.15,z,.04,2.0,1.0,[PLUM2,ROSE,GOLD][i%3])
        put('half',fx+.03,Y+1.95,z,.6,.18,.04,[GOLD,PLUMD,PLUMD][i%3],0,PI/2,0)
        box(fx+.03,Y+1.1,z+.36,.03,.34,.04,IVORY);dot(fx+.04,Y+1.5,z,.03,GOLD,true)
     }
     bx(x-.03,x+.84,Y+2.2,Y+2.26,35.97,42.43,PLUMD)
     for(let i=0;i<4;i++){
        const z=36.6+i*1.55
        cyl(x+.4,Y+2.26,Y+2.5,z,.22,[PLUM2,ROSE,GOLD,JEWEL[i]][i]);cyl(x+.4,Y+2.4,Y+2.44,z,.235,BRASS)
        if(i%2)put('spire',x+.4,Y+2.9,z,.07,.7,.07,JEWEL[(i+3)%7],0,0,.2)
     }
  }
  sign('Costume lockers',-50.7,Y+3.45,35.85,2.6,.46,PLUM,0,GOLD)
  for(const x of [-51.6,-49.8])beam([x,11.2,35.85],[x,Y+3.7,35.85],.012,INK)
  // three garment rails (quick-change show A, B, C), brass bars, gowns, coats and bells on hangers
  if(!ctx.P.streets)for(const [r,z] of [44,45.8,47.6].entries()){ // the present rails are in park/crew-wardrobe.mjs
     const pal=[[ '#2fb59f','#4da1d9','#95dba3','#39c6cb'],[PLUM2,ROSE,GOLD,'#d84178'],['#ff8063','#f9bd44','#ff9ab8','#ad73db']][r]
     for(const x of [-53.2,-49.9,-46.6]){cyl(x,Y,Y+1.88,z,.035,BRASS);bx(x-.3,x+.3,Y,Y+.04,z-.05,z+.05,BRASS)}
     beam([-53.2,Y+1.86,z],[-46.6,Y+1.86,z],.03,BRASS)
     dot(-53.2,Y+1.92,z,.06,pal[0],true);dot(-46.6,Y+1.92,z,.06,pal[1],true)
     for(let i=0;i<15;i++){
        const x=-53.0+.44*i, c=pal[(i+Math.floor(randomAt(r*40+i)*3))%4], k=(i+r)%3
        box(x,Y+1.84,z,.05,.05,.03,BRASS)
        if(k===0)put('flute',x,Y+1.18,z,.2,1.3,.18,c)
        if(k===1){box(x,Y+1.3,z,.3,.9,.12,c);box(x,Y+1.0,z+.01,.32,.07,.14,mixc(c,'#ffffff',.4))}
        if(k===2){put('spire',x,Y+1.14,z,.2,1.4,.18,c)}
     }
  }
  bx(-53.64,-53.6,Y+.1,Y+2.5,43.3,48.3,PLUMD)
  sign('Quick change',-53.58,Y+2.2,45.8,2.5,.44,PLUM,PI/2,GOLD)
  // wig wall and prop wall along the east edge, back panel in deep plum, shelves in rose
  bx(-44.5,-44.42,Y,Y+3.5,36.2,47.6,PLUMD)
  for(const t of [.5,1.15,1.8,2.45])bx(-45.1,-44.5,Y+t,Y+t+.05,36.2,47.6,ROSE)
  for(let i=0;i<=8;i++)bx(-45.1,-44.5,Y,Y+2.5,36.2+i*1.425-.03,36.2+i*1.425+.03,PLUM2)
  for(let t=0;t<3;t++)for(let i=0;i<12;i++){
     const z=36.55+i*.43, y=Y+.55+.65*t, c=['#ff8063','#39c6cb','#ad73db','#f9bd44','#d84178','#4da1d9','#95dba3','#fff1c4'][Math.floor(randomAt(i*5+t)*8)]
     put('round',-44.85,y+.12,z,.09,.12,.09,'#d8c7e6')
     const k=(i+t)%4
     if(k===0)put('round',-44.85,y+.2,z,.14,.14,.14,c)
     if(k===1)put('spire',-44.85,y+.32,z,.12,.38,.12,c)
     if(k===2){put('round',-44.85,y+.19,z,.13,.12,.13,c);put('flute',-44.84,y+.0,z,.1,.2,.1,c)}
     if(k===3){put('round',-44.85,y+.22,z,.12,.2,.12,c);put('seed',-44.85,y+.4,z,.07,.07,.07,mixc(c,'#ffffff',.5))}
  }
  sign('Wigs',-44.54,Y+3.1,39,1.8,.5,PLUM,-PI/2,GOLD)
  for(let t=0;t<3;t++)for(let i=0;i<7;i++){
     const z=42.5+i*.7, y=Y+.55+.65*t, k=(i*2+t)%6, c=JEWEL[(i+t*2)%7]
     if(k===0){put('band',-44.85,y+.1,z,.17,.17,.17,GOLD,PI/2);for(let s=0;s<5;s++)put('spire',-44.85+.17*cos(s*1.25),y+.2,z+.17*sin(s*1.25),.03,.14,.03,GOLD)}
     if(k===1){beam([-44.95,y,z-.15],[-44.7,y+.5,z+.15],.015,c);dot(-44.7,y+.52,z+.15,.04,c,true)}
     if(k===2)dot(-44.85,y+.14,z,.13,c,i%2===0)
     if(k===3){put('half',-44.85,y,z,.3,.25,.1,c,0,0,0);put('spire',-44.85,y+.3,z-.1,.04,.2,.04,IVORY);put('spire',-44.85,y+.3,z+.1,.04,.2,.04,IVORY)}
     if(k===4){put('band',-44.84,y+.22,z,.18,.18,.18,c,0,PI/2,0);put('band',-44.85,y+.22,z,.12,.12,.12,GOLD,0,PI/2,0)}
     if(k===5)put('stone',-44.85,y+.13,z,.15,.12,.15,c,randomAt(i)*3,0,0)
  }
  sign('Props',-44.54,Y+3.1,45,1.8,.5,PLUM,-PI/2,GOLD)
  for(const z of [39,45])bx(-44.52,-44.46,Y+2.88,Y+3.34,z-1.0,z+1.0,PLUM2)
  // costume care, north end: rose floor and a folding table for show linens, spare rail, chute hatch to the Laundry below
  rect([-54,49.4],[-44.2,55.9],Y,mixc(ROSE,'#ffffff',.3),.01);rect([-54,49.35],[-44.2,49.45],Y+.01,GOLD,.01)
  bx(-49.6,-44.2,Y,Y+2.8,55.76,55.9,PLUM2);bx(-49.6,-44.2,Y,Y+.15,55.7,55.9,PLUMD)
  if(!ctx.P.streets){ // the costume wall stands here now, park/crew-wardrobe.mjs
  bx(-53.8,-45.0,Y+1.65,Y+1.71,55.1,55.8,'#e7c9a0')
  for(let i=0;i<14;i++)bx(-53.6+.55*i,-53.6+.55*i+.4,Y+1.71,Y+1.74+.1*randomAt(i),55.2,55.7,[PLUM2,GOLD,ROSE,'#d84178',WHITE][i%5])}
  for(const [x,z] of [[-52.6,52.0],[-49.4,52.0],[-52.6,52.9],[-49.4,52.9]])bx(x-.03,x+.03,Y,Y+.88,z-.03,z+.03,'#8a96a8')
  bx(-52.7,-49.3,Y+.88,Y+.94,51.9,53.0,WHITE)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)bx(-52.55+i*.78,-52.55+i*.78+.5,Y+.94+j*.07,Y+1.0+j*.07,52.2,52.7,[PLUM2,GOLD,ROSE,AQUA,WHITE,'#d84178'][(i+j*2)%6])
  // spare-costume rail along the west edge
  if(!ctx.P.streets){cyl(-53.7,Y,Y+1.8,53.2,.035,BRASS);cyl(-53.7,Y,Y+1.8,55.4,.035,BRASS);beam([-53.7,Y+1.78,53.2],[-53.7,Y+1.78,55.4],.03,BRASS)
  for(let i=0;i<5;i++)put('flute',-53.7,Y+1.12,53.45+.4*i,.18,1.2,.16,JEWEL[(i*2)%7])}
  // chute hatch: a down-arrow hatch to the Laundry at level B
  bx(-47.4,-45.4,Y+.2,Y+1.4,55.62,55.78,AQUAD);bx(-47.3,-45.5,Y+.3,Y+1.3,55.58,55.62,AQUA)
  put('tri',-46.4,Y+.8,55.56,.5,.5,.02,WHITE,0,0,PI)
  sign('To laundry',-46.4,Y+1.62,55.56,1.4,.3,AQUAD,PI,WHITE)
  // repair desk with sewing machine, spools and a blank dress form
  if(!ctx.P.streets){bx(-49.0,-46.9,Y+.78,Y+.84,50.0,50.9,'#e7c9a0');for(const [x,z] of [[-48.95,50.05],[-46.95,50.05],[-48.95,50.85],[-46.95,50.85]])bx(x-.03,x+.03,Y,Y+.78,z-.03,z+.03,'#8a96a8')
  bx(-48.4,-47.8,Y+.84,Y+1.0,50.3,50.6,INK);bx(-48.4,-48.3,Y+1.0,Y+1.3,50.3,50.6,INK);bx(-48.4,-47.8,Y+1.25,Y+1.32,50.3,50.6,INK)
  dot(-48.05,Y+1.1,50.45,.05,SIG,true);for(let i=0;i<5;i++)put('post',-47.3+.12*i,Y+.9,50.7,.04,.12,.04,JEWEL[i])
  put('flute',-47.3,Y+1.13,50.3,.2,.3,.16,GOLD)
  cyl(-46.4,Y,Y+1.1,50.5,.03,STEEL);put('flute',-46.4,Y+1.35,50.5,.2,.5,.15,'#d8c7e6');put('round',-46.4,Y+1.7,50.5,.09,.09,.09,'#d8c7e6')
  bx(-46.55,-46.25,Y,Y+.03,50.35,50.65,STEEL)}
  sign('Costume care',-49.1,Y+3.25,49.5,2.6,.5,PLUM,0,GOLD)
  for(const x of [-50.4,-47.8])beam([x,11.2,49.5],[x,Y+3.5,49.5],.012,INK)
 }

 // =====================================================================================================
 // LOOP: CTRL SHOW CONTROL (x -57.5..-54, z 31..37)    indigo and signal cyan
 // =====================================================================================================
 if(!ctx.P.streets){ // the present plan draws this room in park/crew-show.mjs
  rect([-57.5,31],[-54,37],Y,'#2c3550',.012)
  rect([-57.4,31],[-57.0,37],Y+.012,INK,.006)
  // monitor wall: backing, 3 rows by 5 columns of lit screens, the centre pair joined into one big overview
  bx(-57.5,-57.36,Y+.6,Y+3.95,31.3,36.7,INK)
  for(let r=0;r<3;r++)for(let c=0;c<5;c++){
     const z0=31.4+c*1.0, y0=Y+.8+r*.84
     const big=(r===1&&(c===2))
     if(r===1&&c===3)continue
     const zz1=z0+.93+(big?1.0:0)
     bx(-57.36,-57.3,y0,y0+.74,z0,zz1,'#11101f')
     const col=[SIG,GREEN,AMBER,'#ff6fb3','#9aa8ff',SIG][Math.floor(randomAt(r*7+c*3)*6)]
     bx(-57.3,-57.275,y0+.05,y0+.69,z0+.05,zz1-.05,big?'#1f3a58':mixc(col,'#102030',.45),true)
     if(big){
        for(let k=0;k<5;k++)bx(-57.275,-57.26,y0+.12+.1*k,y0+.17+.1*k,z0+.2,z0+.2+.4+.3*randomAt(k+3),k%2?SIG:AMBER,true)
        for(let k=0;k<4;k++)bx(-57.275,-57.26,y0+.1,y0+.58,z0+1.1+.2*k,z0+1.15+.2*k,GREEN,true)
     }else for(let k=0;k<3;k++)bx(-57.275,-57.26,y0+.1+.18*k,y0+.14+.18*k,z0+.12,z0+.12+.3+.45*randomAt(r*11+c*5+k),col,true)
  }
  // status lights across the top, a stack tower, on-air lamp
  const stat=[GREEN,GREEN,GREEN,AMBER,GREEN,GREEN,RED,GREEN,GREEN,AMBER,GREEN,GREEN,GREEN,SIG,GREEN]
  stat.forEach((c,i)=>dot(-57.28,Y+3.7,31.5+i*.3,.07,c,true))
  cyl(-54.35,Y,Y+1.5,31.4,.03,STEEL);bx(-54.5,-54.2,Y,Y+.05,31.25,31.55,INK)
  for(const [i,c] of [GREEN,AMBER,RED].entries())put('seed',-54.35,Y+1.62+.2*i,31.4,.1,.1,.1,c,0,0,0,true)
  bx(-55.2,-53.9,Y+3.0,Y+3.35,31.05,31.15,INK);sign('Show live',-54.55,Y+3.18,31.04,1.1,.28,'#7a1d2f',0,'#ffe3d0')
  // console desk: centre bank plus two angled wings, fader bank, buttons, two desk screens
  bx(-56.2,-55.3,Y+.7,Y+.76,32.3,35.7,'#3a4a8c');bx(-56.2,-55.68,Y,Y+.7,32.3,35.7,INK);for(const z of [32.36,35.64])bx(-55.68,-55.34,Y,Y+.7,z-.04,z+.04,INK)
  bx(-56.24,-56.2,Y+.12,Y+.62,32.4,35.6,'#1b1a33');bx(-56.26,-56.2,Y+.62,Y+.7,32.3,35.7,SIG,true)
  for(const s of [-1,1]){
     const cz=s<0?31.9:36.1
     box(-55.75,Y+.35,cz,.9,.7,.9,INK,0,s*.5,0);box(-55.75,Y+.73,cz,.9,.06,.9,'#3a4a8c',0,s*.5,0)
  }
  for(let i=0;i<12;i++){
     const z=32.5+i*.26;bx(-55.95,-55.5,Y+.76,Y+.775,z-.02,z+.02,'#11101f')
     bx(-55.84+.28*((i*5)%3)*.3-.1,-55.8+.28*((i*5)%3)*.3-.1,Y+.775,Y+.83,z-.04,z+.04,i%4===0?AMBER:IVORY)
  }
  for(let i=0;i<4;i++)for(let j=0;j<8;j++)bx(-55.42-i*.1,-55.37-i*.1,Y+.76,Y+.79,32.5+j*.35,32.5+j*.35+.2,[SIG,GREEN,AMBER,RED][(i+j)%4],true)
  put('seed',-55.55,Y+.82,35.45,.06,.04,.06,INK);put('seed',-55.55,Y+.82,32.4,.06,.04,.06,INK)
  for(const z of [33.1,34.9]){bx(-56.12,-56.08,Y+.76,Y+1.3,z-.3,z+.3,INK);bx(-56.08,-56.06,Y+.8,Y+1.26,z-.26,z+.26,'#1f3a58',true)}
  for(const z of [32.9,34.0,35.1]){
     cyl(-55.36,Y,Y+.4,z,.03,STEEL);put('post',-55.36,Y+.42,z,.24,.07,.24,PLUM2);bx(-55.16,-55.08,Y+.5,Y+.95,z-.2,z+.2,PLUM2)
     for(let k=0;k<5;k++)beam([-55.36,Y+.04,z],[-55.36+.22*cos(k*1.26),Y+.01,z+.22*sin(k*1.26)],.014,STEEL)
  }
  // glazed gallery wall on the east, with a clear door opening at the south end
  const glassM=new T.MeshBasicMaterial({color:'#9eeee4',transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide})
  const gl=new T.Mesh(new T.BoxGeometry(.04,2.2,2.7),glassM);gl.position.copy(V(-54.04,Y+1.9,35.35));ctx.group('crewfit1').add(gl)
  for(const z of [34,36.7])bx(-54.08,-54.0,Y+.8,Y+3.0,z-.03,z+.03,SIG)
  bx(-54.08,-54.0,Y+.78,Y+.82,34,36.7,SIG);bx(-54.08,-54.0,Y+2.98,Y+3.02,34,36.7,SIG)
 }


 // =====================================================================================================
 // STATION: BRIEF TEAM BRIEFING (x -65.5..-57, z 44..55.5)    amber and slate blue
 // Screen and dais at the south end, benches facing it, perch rail behind, radio wall, drinks station.
 // =====================================================================================================
 group('crewfit0')
 {
  const S=.08, AMB='#ffc247', SL='#3b4f7c', PALE='#d9deea'
  // screen wall (west part of the south edge, entrance stays open on the east) facing north
  bx(-65.0,-59.6,S,S+3.9,44.12,44.3,SL)
  bx(-64.6,-60.0,S+.95,S+3.55,44.3,44.4,INK)
  bx(-64.5,-60.1,S+1.05,S+3.45,44.4,44.43,'#7fe8ff',true)
  bx(-64.4,-60.2,S+3.05,S+3.3,44.43,44.45,AMB,true)
  for(let i=0;i<4;i++)bx(-64.4+i*1.1,-64.4+i*1.1+.95,S+1.25,S+2.8,44.43,44.45,[WHITE,AMBER,'#ff9ab8',GREEN][i],true)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)bx(-64.3+i*1.1,-64.3+i*1.1+.55-j*.05,S+1.45+j*.3,S+1.52+j*.3,44.45,44.46,'#2c3550',true)
  discZ(-64.1,S+3.18,44.5,.09,.02,IVORY,true)
  sign('Team briefing',-62.3,S+3.7,44.46,3.0,.46,AMB,PI,INK)
  // presenter dais, lectern with a lit mark, mic on a boom
  bx(-64.6,-59.4,S,S+.14,44.4,46.3,SL);bx(-64.6,-59.4,S+.14,S+.17,44.4,46.3,AMB)
  bx(-61.0,-60.4,S+.17,S+1.2,45.3,45.9,SL);bx(-61.04,-60.36,S+1.2,S+1.25,45.26,45.94,AMB)
  // Mark faces the benches to the north. Mic reaches the presenter on the screen side.
  discZ(-60.7,S+.8,45.91,.14,.03,AMB,true)
  cyl(-60.5,S+1.25,S+1.49,45.7,.018,STEEL)
  beam([-60.5,S+1.49,45.7],[-60.7,S+1.65,45.3],.018,STEEL)
  dot(-60.7,S+1.65,45.3,.055,INK)
  // radio wall: overlay the Radios locker with cradles, LEDs and a charge bar
  for(let r=0;r<2;r++)for(let c=0;c<13;c++){
     const z=45.7+c*.49, y=S+.95+r*.7
     bx(-64.69,-64.65,y-.2,y+.3,z-.17,z+.17,'#11101f')
     box(-64.63,y,z,.04,.3,.12,randomAt(c+r*9)>.5?'#46506e':'#2c3550')
     dot(-64.61,y+.2,z+.07,.022,(c+r)%3?GREEN:AMBER,true)
  }
  bx(-64.66,-64.62,S+.62,S+.66,45.6,52,SIG,true)
  sign('Radios',-64.64,S+2.42,48.8,1.6,.4,AMB,PI/2,INK)
  // bench cushions in amber and blue, plus a little lamp on each bench end
  for(const bz of [47.4,49.6,51.8])for(const bxx of [-64.2,-59.7])for(let k=0;k<2;k++)
     bx(bxx+.1+k*1.1,bxx+1.2+k*1.1,S+.58,S+.64,bz+.05,bz+.55,(k+(bz>49?1:0))%2?AMB:'#6d86c4')
  rect([-61.3,46.6],[-60.2,53],S,AMB,.012)
  for(let i=0;i<6;i++)dot(-60.75,S+.03,47.2+i*1.0,.045,'#fff1c4',true)
  // perch rail behind the last row, aisle left open
  for(const [x0,x1] of [[-64.2,-61.9],[-59.6,-57.5]]){
     const n=Math.ceil((x1-x0)/1.1)
     for(let i=0;i<=n;i++)cyl(x0+(x1-x0)*i/n,S,S+.9,53.3,.035,'#8a96a8')
     bx(x0-.05,x1+.05,S+.9,S+.96,53.25,53.35,AMB);bx(x0,x1,S+.2,S+.23,53.27,53.33,'#8a96a8')
  }
  // rota cards over the briefing board
  bx(-63.6,-58.2,S+2.3,S+3.9,55.36,55.46,SL)
  for(let c=0;c<12;c++)for(let r=0;r<4;r++)bx(-63.5+c*.44,-63.5+c*.44+.38,S+2.4+r*.36,S+2.4+r*.36+.3,55.32,55.36,[AMB,TEAL2,'#ff9ab8','#2c3550',PALE][(c*2+r*3)%5])
  sign('Rota',-60.9,S+4.1,55.3,1.4,.34,AMB,0,INK)
  // acoustic baffles and pendants, planters, drinks station by the door
  for(let i=0;i<8;i++)bx(-64.3+.9*i,-64.3+.9*i+.06,S+3.9,S+5.1,46.4,53.2,[AMB,PALE,SL,'#6d86c4'][i%4])
  for(const [x,z] of [[-62.8,46.2],[-58.6,46.2],[-62.8,52.9],[-58.6,52.9]]){beam([x,5.2,z],[x,S+3.7,z],.012,INK);put('seed',x,S+3.5,z,.2,.26,.2,AMB,0,0,0,true)}
  for(const [x,z,h] of [[-57.7,54.7,0],[-65.1,54.3,1]]){bx(x-.45,x+.45,S,S+.5,z-.45,z+.45,SL);bx(x-.5,x+.5,S+.5,S+.55,z-.5,z+.5,AMB);plant(x,S+.55,z,.5,h+1)}
  bx(-58.5,-57.2,S,S+.95,44.7,46.4,SL);bx(-58.55,-57.15,S+.95,S+1.0,44.65,46.45,PALE)
  put('post',-57.75,S+1.25,45.0,.12,.5,.12,STEEL);put('round',-57.75,S+1.55,45.0,.14,.1,.14,AMB)
  for(let i=0;i<4;i++)put('post',-58.3+.12*i,S+1.07,45.9,.045,.1,.045,[AMB,WHITE,'#ff9ab8',TEAL2][i])
  sign('Tea and coffee',-57.85,S+2.0,44.62,1.3,.3,SL,0,AMB)
  sign('Welcome',-58.8,S+2.6,43.95,1.5,.36,AMB,0,INK)
  bx(-59.9,-57.6,S+2.4,S+2.8,43.9,44.0,AMB)
 }

 // =====================================================================================================
 // LEVEL B: LAUN LAUNDRY (x -70..-63.6, z 31..41)    laundry aqua, bubble wall
 // Washers and dryers face each other across a drained aisle; clean costume rail by the lift.
 // =====================================================================================================
 group('crewfitB')
 const SB=-4.42, CB=-.52
 if(!ctx.P.streets){ // the present plan draws this room in park/crew-laundry.mjs
  rect([-70,31],[-63.6,41],SB,AQUA2,.01)
  rect([-69.6,38.45],[-64,38.6],SB+.01,'#3a4a5c',.008)
  bx(-70,-63.6,SB,SB+.15,40.9,41,AQUAD)
  // bubble wall on the north end
  bx(-70,-63.6,SB+.15,SB+3.7,40.9,41,mixc(AQUAD,'#ffffff',.12))
  for(let i=0;i<22;i++){
     const x=-69.7+6.0*randomAt(i*3+1), y=SB+.6+2.9*randomAt(i*5+2), r=.12+.34*randomAt(i*7+3)
     discZ(x,y,40.88,r,.03,[AQUA,WHITE,'#9edff0',AQUA2,'#b9a8e8'][i%5]);discZ(x-r*.3,y+r*.3,40.86,r*.28,.03,WHITE,true)
  }
  // washers (south faces) and dryers (north faces) as full fronts
  for(let i=0;i<6;i++){
     const x=-69.13+.93*i
     discZ(x,SB+.58,39.16,.29,.05,AQUAD);discZ(x,SB+.58,39.13,.23,.03,'#9edff0');discZ(x,SB+.58,39.11,.14,.03,mixc('#9edff0',['#ff8063','#ad73db','#f9bd44','#39c6cb','#d84178','#95dba3'][i],.65))
     bx(x-.38,x+.38,SB+1.0,SB+1.25,39.13,39.16,INK);dot(x-.22,SB+1.12,39.12,.022,i%2?GREEN:AMBER,true);dot(x-.1,SB+1.12,39.12,.022,SIG,true)
     discZ(x,SB+.58,38.04,.29,.05,AQUAD);discZ(x,SB+.58,38.07,.23,.03,i%2?'#ffd9a0':'#ffb36a',i%2===0)
     bx(x-.38,x+.38,SB+1.0,SB+1.25,38.04,38.07,INK);dot(x-.22,SB+1.12,38.08,.022,AMBER,true)
  }
  // folding table: stacks of towels and costume linen, plus a clean rail by the lift side
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)bx(-68.4+i*.95,-68.4+i*.95+.6,SB+1.38+j*.07,SB+1.44+j*.07,33.2,33.9,[AQUA,WHITE,PLUM2,GOLD,'#d84178'][(i+j*2)%5])
  for(const x of [-69.3,-66.5,-64.1])cyl(x,SB,SB+1.9,31.5,.035,BRASS);beam([-69.3,SB+1.88,31.5],[-64.1,SB+1.88,31.5],.03,BRASS)
  for(let i=0;i<12;i++){const x=-69.1+.42*i;const c=JEWEL[(i*3)%7];if(i%2)put('flute',x,SB+1.2,31.5,.18,1.3,.16,c);else put('spire',x,SB+1.18,31.5,.18,1.3,.16,c)}
  // sorting trolleys at the south edge, costume chute from the Wardrobe above
  for(const [i,x] of [-69.2,-68.3,-67.4].entries()){
     bx(x-.3,x+.3,SB+.2,SB+.8,32.0,32.6,[AQUA,PLUM2,GOLD][i]);bx(x-.32,x+.32,SB+.8,SB+.84,31.98,32.62,AQUAD)
     put('round',x,SB+.9,32.3,.25,.12,.22,[WHITE,ROSE,'#fff1c4'][i])
     for(const [dx,dz] of [[-.25,-.2],[.25,-.2],[-.25,.2],[.25,.2]])dot(x+dx,SB+.1,32.3+dz,.06,INK)
  }
  put('post',-64.6,(SB+1.2+CB)/2,35.2,.34,CB-SB-1.2,.34,'#8a96a8');put('post',-64.6,SB+1.2,35.2,.45,.06,.45,AQUAD)
  bx(-65.1,-64.1,SB,SB+1.0,34.7,35.7,AQUA);bx(-65.15,-64.05,SB+1.0,SB+1.05,34.65,35.75,AQUAD)
  sign('From wardrobe',-64.6,SB+2.9,34.6,1.5,.3,AQUAD,0,WHITE)
  for(const x of [-65.2,-64.0])beam([x,CB,34.6],[x,SB+3.05,34.6],.012,INK)
  // overhead: duct and pipes, hanging sign
  tube([[-69.8,CB-.25,31.3],[-69.8,CB-.25,40.7]],.17,'#8a96a8');tube([[-68.3,CB-.2,31.3],[-68.3,CB-.2,40.7]],.1,AQUA);tube([[-66.0,CB-.2,31.3],[-66.0,CB-.2,40.7]],.1,AQUAD)
  sign('Laundry',-66.8,SB+3.2,31.1,2.2,.5,AQUAD,0,WHITE)
  for(const x of [-67.6,-66.0])beam([x,CB,31.1],[x,SB+3.45,31.1],.012,INK)
  for(const z of [34.5,37.5])bx(-69.9,-63.8,CB-.1,CB,z,z+.2,'#fffbe8',true)
 }

 // =====================================================================================================
 // LEVEL B: MAINT MAINTENANCE (x -59.4..-48, z 31..41)    hazard yellow and ink
 // Hoist over the machine, shadow boards over the benches, a tugger cart on stands, eyewash by the door.
 // =====================================================================================================
 if(!ctx.P.streets){ // the present plan draws this room in park/crew-workshop.mjs
  rect([-59.4,31],[-48,41],SB,'#3a3f58',.01)
  for(const [a,b] of [[[-59.4,31],[-59.3,41]],[[-48.1,31],[-48,41]],[[-59.4,31],[-48,31.1]],[[-59.4,40.9],[-48,41]]])rect(a,b,SB+.01,HAZ,.008)
  rect([-51.4,31.6],[-48.2,36.2],SB+.01,'#2c3550',.006)
  for(const [a,b] of [[[-51.4,31.6],[-51.3,36.2]],[[-51.4,31.6],[-48.2,31.7]],[[-51.4,36.1],[-48.2,36.2]]])rect(a,b,SB+.016,HAZ,.008)
  for(let i=0;i<6;i++)box(-51.1+i*.5,SB+.02,36.0,.2,.008,.12,INK,0,.78)
  // shadow boards above the two benches (benches sit at z 37.4..38.8)
  const board=(x0,x1)=>{
     bx(x0,x1,SB+1.55,SB+2.95,38.78,38.86,'#2c3550')
     for(let i=0;i<Math.floor((x1-x0)/.4);i++)bx(x0+i*.4,x0+i*.4+.02,SB+1.55,SB+2.95,38.76,38.78,'#3b4064')
     const tool=(kind,x,y)=>{
        const z=38.745
        if(kind==='wrench'){box(x,y,z,.07,.62,.014,HAZ);box(x,y,z-.012,.045,.56,.014,INK);put('post',x,y+.34,z,.1,.02,.1,HAZ,PI/2)}
        if(kind==='hammer'){box(x,y,z,.09,.5,.014,HAZ);box(x,y-.06,z-.012,.045,.44,.014,INK);box(x,y+.25,z,.3,.14,.014,HAZ);box(x,y+.25,z-.012,.26,.1,.014,INK)}
        if(kind==='pliers'){box(x-.04,y,z,.08,.5,.014,HAZ,0,0,.12);box(x+.04,y,z,.08,.5,.014,HAZ,0,0,-.12);box(x-.04,y,z-.012,.05,.46,.014,INK,0,0,.12);box(x+.04,y,z-.012,.05,.46,.014,INK,0,0,-.12)}
        if(kind==='saw'){box(x,y,z,.3,.6,.014,HAZ);box(x,y,z-.012,.25,.54,.014,'#8a96a8');box(x,y-.34,z-.012,.1,.16,.02,INK)}
        if(kind==='tape'){put('post',x,y,z,.14,.02,.14,HAZ,PI/2);put('post',x,y,z-.012,.115,.02,.115,AMBER,PI/2)}
        if(kind==='driver'){box(x,y,z,.05,.55,.014,HAZ);box(x,y-.05,z-.012,.03,.5,.014,SUN);box(x,y-.25,z-.012,.07,.16,.014,INK)}
     }
     const kinds=['wrench','hammer','pliers','saw','tape','driver','wrench','hammer','pliers','tape','saw']
     for(let i=0;i<Math.floor((x1-x0)/.4);i++){tool(kinds[(i*3)%11],x0+.25+i*.4,SB+2.55+(i%2?-.04:.04));tool(kinds[(i*5+2)%11],x0+.25+i*.4,SB+1.85+(i%2?.05:-.02))}
     sign('Tools',(x0+x1)/2,SB+3.1,38.74,1.2,.3,HAZ,0,INK)
  }
  board(-58.6,-54.2);board(-53.4,-49)
  // bench dressing: vice, mat, bins, task lamps (benches z 37.4..38.8, tops at 1.1 + trays)
  for(const x0 of [-58.6,-53.4]){
     bx(x0+.2,x0+.5,SB+1.5,SB+1.6,37.5,37.9,'#8a96a8')
     for(let i=0;i<3;i++)beam([x0+1.2+i*1.1,SB+1.5,38.55],[x0+1.2+i*1.1,SB+2.0,38.4],.02,'#8a96a8')
     for(let i=0;i<3;i++)put('spire',x0+1.2+i*1.1,SB+2.0,38.3,.14,.16,.14,HAZ,PI,0,0,true)
  }
  // parts: bins on top of the lockers and a shelving run on the west wall
  for(let i=0;i<4;i++)bx(-59.15,-58.6,SB+2.28,SB+2.5,32.1+i*1.2,32.1+i*1.2+1.0,[HAZ,SUN,TEAL2,'#ff9ab8'][i])
  for(let s=0;s<4;s++)bx(-59.4,-58.8,SB+.4+s*.7,SB+.45+s*.7,36.0,40.8,'#46506e')
  for(const z of [36.0,37.6,39.2,40.77])bx(-59.4,-58.8,SB,SB+2.9,z-.03,z+.03,'#46506e')
  if(!ctx.P.streets)for(let s=0;s<3;s++)for(let i=0;i<5;i++){const z=36.15+i*.92;bx(-59.35,-58.9,SB+.45+s*.7,SB+.45+s*.7+.3+.1*randomAt(i+s*9),z,z+.7,[HAZ,SUN,TEAL2,'#ff9ab8',SKY,'#8a96a8'][(i+s*2)%6])}
  sign('Parts',-59.0,SB+3.1,38.4,1.4,.34,HAZ,PI/2,INK)
  // E-stop and a lit status on the machine, yellow guard posts at its corners
  dot(-55.2,SB+1.3,32.55,.06,RED,true);bx(-55.5,-51.5,SB+1.8,SB+1.88,32.6,34.6,HAZ)
  for(const [x,z] of [[-55.45,32.65],[-51.55,32.65],[-55.45,34.55],[-51.55,34.55]])cyl(x,SB+1.8,SB+2.6,z,.04,HAZ)
  // overhead hoist: yellow beam on a rail, block, chain and hook, over the machine and the cart bay
  bx(-58.0,-48.6,CB-.45,CB-.3,33.5,33.8,HAZ);for(const x of [-58,-48.6])bx(x-.05,x+.05,CB-.45,CB,33.5,33.8,INK)
  bx(-52.8,-51.8,CB-.85,CB-.45,33.45,33.85,INK);bx(-52.8,-51.8,CB-.55,CB-.5,33.4,33.9,HAZ)
  beam([-52.3,CB-.85,33.65],[-52.3,SB+1.6,33.65],.025,'#8a96a8');dot(-52.3,SB+1.55,33.65,.07,HAZ)
  // tugger cart on jack stands in the marked bay, cones either side
  bx(-50.9,-48.7,SB+.55,SB+.65,32.3,35.6,'#46506e');bx(-50.9,-48.7,SB+.65,SB+1.05,32.3,33.6,SUN);bx(-50.9,-48.7,SB+1.05,SB+1.12,32.3,33.6,INK)
  bx(-50.7,-48.9,SB+.65,SB+.9,34.0,35.5,'#da8976')
  for(const [x,z] of [[-51.0,32.9],[-48.6,32.9],[-51.0,34.9],[-48.6,34.9]])put('post',x,SB+.34,z,.32,.12,.32,INK,0,0,PI/2)
  for(const [x,z] of [[-50.6,32.4],[-49.0,35.5]]){bx(x-.08,x+.08,SB,SB+.55,z-.08,z+.08,HAZ);bx(x-.15,x+.15,SB+.55,SB+.6,z-.15,z+.15,HAZ)}
  for(const [x,z] of [[-51.7,31.5],[-47.8,36.4]]){put('spire',x,SB+.28,z,.12,.56,.12,SUN);bx(x-.13,x+.13,SB,SB+.03,z-.13,z+.13,INK)}
  // red tool chests behind the benches, eyewash and extinguisher beside the door
  for(const x of [-57.5,-52.0]){bx(x-.4,x+.4,SB,SB+1.1,39.4,40.1,'#d9433f');bx(x-.42,x+.42,SB+1.1,SB+1.15,39.37,40.13,'#3a3f58');for(let i=0;i<5;i++)bx(x-.35,x+.35,SB+.1+i*.2,SB+.28+i*.2,39.35,39.38,mixc('#d9433f','#ffffff',.12*(i%2)))}
  cyl(-48.7,SB,SB+1.0,31.8,.09,RED);put('seed',-48.7,SB+1.04,31.8,.085,.07,.085,INK)
  cyl(-48.4,SB,SB+1.1,32.5,.035,'#3b8f6c');bx(-48.6,-48.2,SB+1.1,SB+1.5,32.45,32.55,'#2c6b4a')
  bx(-48.42,-48.38,SB+1.2,SB+1.4,32.4,32.45,WHITE);bx(-48.5,-48.3,SB+1.28,SB+1.32,32.4,32.45,WHITE)
  // east doorway: hazard-striped jambs and a yellow lintel signed for the Underway side
  for(const [z0,z1] of [[31.9,32.3],[35.7,36.1]]){bx(-48.2,-47.95,SB,SB+3.2,z0,z1,INK);for(let k=0;k<6;k++)bx(-48.22,-47.93,SB+.2+k*.5,SB+.4+k*.5,z0,z1,HAZ)}
  bx(-48.2,-47.95,SB+3.2,SB+3.7,31.9,36.1,HAZ)
  sign('Maintenance',-47.92,SB+3.45,34,3.0,.44,HAZ,PI/2,INK)
  sign('Maintenance',-55.0,SB+3.35,31.1,2.6,.46,HAZ,0,INK)
  for(const x of [-56.2,-53.8])beam([x,CB,31.1],[x,SB+3.6,31.1],.012,INK)
  for(const z of [34.0,39.0])bx(-58.6,-49.5,CB-.1,CB,z,z+.2,'#fffbe8',true)
 }

 // =====================================================================================================
 // THE WORKING ROOMS, second pass (Art Room crew2 seat). One identity piece per room, plus clutter that tells you the job.
 //   OPS stock control : receiving desk with scanners, an RFID scan gate over the cart route, a taped cage bay, pallet jack
 //   FIRE pumps        : two red fire pumps on a skid line, controllers, riser pipework, jockey pump, red keep-clear floor
 //   MEP power         : cable drops from the tray into the switchgear, insulating mat, lockout locker, cable drums
 //   CTRL show control : a lit show clock over the monitor wall, flight cases
 //   LAUN laundry      : the costume rail gets a hat shelf, garment covers and a sign; pressing counter and ironing board
 //   MAINT maintenance : work-order board, tyre stacks, a rolling parts cart
 // Aisles stay 1.2 m or more; the cart route (x -58 to -45.25 along z 42, 1.8 m swept) and the fire lane (x -45..-43, z 0..4) stay open.
 // =====================================================================================================
 const SLATE='#2c3550', STEELD='#8a96a8', FIREQ='#d9433f', FIREQD='#9a2a28', WATER='#2f78e6', PAPER='#eef3f2'
 // roll cage: wire sides, a base deck, four castors, a coloured tote load and a yellow label card on the +z (aisle) face
 const rollCage=(x,z,col,y0,lh=.6)=>{
    const w=.4,d=.35,hh=1.7
    bx(x-w,x+w,y0+.1,y0+.16,z-d,z+d,STEELD)
    for(const sx of [-1,1])for(const sz of [-1,1]){
       cyl(x+sx*w,y0+.16,y0+hh,z+sz*d,.02,STEELD)
       discX(x+sx*(w-.06),y0+.06,z+sz*(d-.06),.06,.05,INK)
    }
    for(const yy of [.55,1.05,1.5,hh-.02]){
       bx(x-w,x+w,y0+yy,y0+yy+.02,z-d,z-d+.02,STEELD);bx(x-w,x+w,y0+yy,y0+yy+.02,z+d-.02,z+d,STEELD)
       bx(x-w,x-w+.02,y0+yy,y0+yy+.02,z-d,z+d,STEELD);bx(x+w-.02,x+w,y0+yy,y0+yy+.02,z-d,z+d,STEELD)
    }
    for(let i=0;i<6;i++)bx(x-w+.1+i*.12,x-w+.11+i*.12,y0+.2,y0+hh-.02,z+d-.012,z+d-.004,'#b9c3d0')
    bx(x-w+.04,x+w-.04,y0+.18,y0+.18+lh,z-d+.04,z+d-.04,col)
    bx(x-w+.04,x+w-.04,y0+.18+lh,y0+.22+lh,z-d+.04,z+d-.04,mixc(col,'#ffffff',.35))
    bx(x-.13,x+.13,y0+1.02,y0+1.24,z+d,z+d+.02,HAZ);bx(x-.1,x+.1,y0+1.1,y0+1.14,z+d+.02,z+d+.03,INK);bx(x-.1,x+.02,y0+1.17,y0+1.19,z+d+.02,z+d+.03,INK)
 }
 // ---------------------------------------------------------------------------------------------------
 // OPS STOCK CONTROL (L0, x -57..-44.2): slate and hazard yellow
 // ---------------------------------------------------------------------------------------------------
 group('crewfit0')
 {
  const F=0
  // the 1.8 m cart route, marked: dashed edge lines and east-pointing chevrons (route z 41.1..42.9, x -58 to -45.25)
  for(let x=-57.6;x<-45.6;x+=1.6){rect([x,41.04],[x+.8,41.12],F,HAZ,.012);rect([x,42.88],[x+.8,42.96],F,HAZ,.012)}
  for(let x=-56.6;x<-46;x+=2.6)chevron(x,F+.012,42,.5,.36,HAZ,1)
  // scan gate: an RFID arch over the route, hazard feet, reader faces, lit cyan scan strip, "Scan in" both ways
  {
   const gx=-55.2
   // The new reader boots line up with the columns. Their north foot's inside edge stays past 42.9 m.
   for(const z of [40.155,43.132]){
      bx(gx-.15,gx+.15,F,3.3,z-.15,z+.15,SLATE)
      bx(gx-.2,gx+.2,F,F+.28,z-.2,z+.2,HAZ);bx(gx-.205,gx+.205,F+.09,F+.14,z-.205,z+.205,INK)
      bx(gx-.1,gx+.1,F+1.1,F+1.55,z+(z<41?.15:-.15)-.01,z+(z<41?.15:-.15)+.01,INK)
      bx(gx-.07,gx+.07,F+1.15,F+1.5,z+(z<41?.16:-.16)-.005,z+(z<41?.16:-.16)+.005,SIG,true)
   }
   bx(gx-.2,gx+.2,3.3,3.78,39.94,43.35,SLATE);bx(gx-.205,gx+.205,3.74,3.78,39.94,43.35,HAZ)
   bx(gx-.06,gx+.06,3.27,3.3,40.36,42.93,SIG,true)
   sign('Scan in',gx-.22,3.54,41.645,2.2,.36,HAZ,-PI/2,INK);sign('Scan in',gx+.22,3.54,41.645,2.2,.36,HAZ,PI/2,INK)
   for(const z of [40.155,43.132])chevron(gx,F+.014,z,.3,.24,INK,1)
  }
  // receiving desk against the QA block: scanners in cradles, label printer, two monitors, the heading plate above
  {
   bx(-53.4,-49.8,F,F+1.04,37.62,38.45,SLATE);bx(-53.4,-49.8,F+.62,F+.66,38.45,38.5,HAZ)
   bx(-53.46,-49.74,F+1.04,F+1.1,37.62,38.52,'#d9dee6');bx(-53.46,-49.74,F+1.04,F+1.1,38.5,38.55,HAZ)
   for(const [x,z0] of [[-52.7,0],[-51.3,0]]){
      bx(x-.04,x+.04,F+1.1,F+1.2,37.95,38.03,INK);bx(x-.3,x+.3,F+1.2,F+1.62,38.03,38.09,INK)
      bx(x-.27,x+.27,F+1.23,F+1.59,38.09,38.1,'#1f3a58',true)
      for(let k=0;k<3;k++)bx(x-.22,x-.22+.2+.14*k,F+1.3+.09*k,F+1.33+.09*k,38.1,38.11,k%2?SIG:AMBER,true)
   }
   for(const x of [-50.5,-50.2,-49.9]){
      bx(x-.04,x+.04,F+1.1,F+1.22,38.2,38.32,INK)
      put('box',x,F+1.3,38.26,.045,.2,.05,HAZ,.5,0,0);dot(x,F+1.35,38.2,.014,RED,true)
   }
   bx(-50.95,-50.6,F+1.1,F+1.3,38.12,38.36,PAPER);bx(-50.9,-50.65,F+1.1,F+1.12,38.36,38.58,'#ffffff');dot(-50.7,F+1.25,38.37,.014,GREEN,true)
   put('post',-52.0,F+1.12,38.25,.16,.04,.16,INK);put('post',-52.0,F+1.15,38.25,.13,.02,.13,HAZ)
   sign('Stock control',-51.6,F+1.8,37.64,3.3,.34,HAZ,PI,INK)
  }
  // tote scale beside the desk
  bx(-49.7,-48.8,F,F+.12,37.95,38.85,STEELD);bx(-49.7,-48.8,F+.12,F+.15,37.95,38.85,HAZ)
  bx(-49.7,-49.6,F+.15,F+1.15,38.7,38.8,INK);bx(-49.78,-49.55,F+1.15,F+1.4,38.6,38.9,INK);bx(-49.77,-49.56,F+1.2,F+1.35,38.6,38.61,AMBER,true)
  bx(-49.5,-49.0,F+.15,F+.45,38.1,38.6,SUN);bx(-49.52,-48.98,F+.45,F+.48,38.08,38.62,mixc(SUN,'#ffffff',.3))
  // blade sign hung over the desk aisle, readable down the cross aisle from both ends
  for(const z of [38.4,40.0])beam([-51.6,5.1,z],[-51.6,4.05,z],.012,INK)
  bx(-51.66,-51.54,3.55,4.05,38.2,40.2,SLATE);bx(-51.67,-51.53,3.55,3.58,38.2,40.2,HAZ)
  sign('Stock control',-51.68,3.8,39.2,1.9,.4,HAZ,-PI/2,INK);sign('Stock control',-51.52,3.8,39.2,1.9,.4,HAZ,PI/2,INK)
  // cage bay: taped outline, four loaded cages in a row against the Totes block, two nested empties by the cold block
  rect([-48.5,37.75],[-48.42,39.2],F,HAZ,.012);rect([-44.8,37.75],[-44.72,39.2],F,HAZ,.012);rect([-48.5,39.12],[-44.72,39.2],F,HAZ,.012)
  rollCage(-48.0,38.45,TEAL2,F,.9);rollCage(-47.1,38.45,SUN,F,.5);rollCage(-46.2,38.45,PLUM2,F,1.0);rollCage(-45.3,38.45,SKY2,F,.7)
  sign('Cage bay',-46.65,F+1.78,37.64,1.7,.3,SLATE,PI,HAZ)
  rollCage(-56.3,38.45,'#8a96a8',F,.0);rollCage(-56.15,38.65,'#8a96a8',F,.0)
 }

 // ---------------------------------------------------------------------------------------------------
 // FIRE PUMPS (L0, x -49.5..-40.15, z 0..11): fire red and water blue. Pumps on the east partition (z 0..9), lane x -45..-43 kept clear
 // ---------------------------------------------------------------------------------------------------
 group('crewfit0')
 {
  const F=0, XW=-40.15
  // floor: red keep-clear border round the pump zone and a hatched lane edge
  rect([-44.7,3.95],[-44.6,9.9],F,FIREQ,.012);rect([-44.7,3.95],[-40.2,4.05],F,FIREQ,.012);rect([-44.7,9.8],[-40.2,9.9],F,FIREQ,.012)
  for(let z=4.2;z<9.7;z+=.55)put('box',-44.65,F+.014,z+.2,.12,.01,.45,PAPER,0,.6,0)
  // controllers: two tall red enclosures on the wall, lamps and a window
  for(const z0 of [.5,1.45]){
     bx(XW-.45,XW,F,F+1.95,z0,z0+.85,FIREQ);bx(XW-.47,XW-.45,F+.1,F+1.85,z0+.05,z0+.8,FIREQD)
     bx(XW-.48,XW-.47,F+1.3,F+1.7,z0+.15,z0+.7,'#1f3a58',true);bx(XW-.485,XW-.48,F+1.4,F+1.45,z0+.2,z0+.55,SIG,true)
     dot(XW-.49,F+1.1,z0+.2,.03,GREEN,true);dot(XW-.49,F+1.1,z0+.34,.03,AMBER,true);dot(XW-.49,F+1.1,z0+.48,.03,RED,true)
     bx(XW-.5,XW-.47,F+.8,F+.95,z0+.7,z0+.76,STEEL)
  }
  // hose reel cabinet
  bx(XW-.35,XW,F+.8,F+1.95,3.05,3.95,FIREQ);bx(XW-.37,XW-.35,F+.95,F+1.8,3.12,3.88,GLASS);discX(XW-.4,F+1.37,3.5,.3,.05,FIREQD);discX(XW-.43,F+1.37,3.5,.18,.05,'#ffe0b0')
  bx(XW-.4,XW-.35,F+1.82,F+1.92,3.3,3.7,IVORY)
  // two fire pumps on skids, water supply header from the west
  for(const [zc,tag] of [[5.0,'Pump 1'],[7.0,'Pump 2']]){
     bx(-43.05,XW-.1,F,F+.14,zc-.55,zc+.55,'#3a3f58')
     put('post',-41.5,F+.55,zc,.34,1.1,.34,FIREQ,0,0,PI/2)
     for(let k=0;k<6;k++)discX(-41.95+k*.18,F+.55,zc,.365,.04,FIREQD)
     discX(-40.62,F+.55,zc,.3,.05,STEELD)
     discX(-42.5,F+.55,zc,.5,.3,FIREQ);discX(-42.7,F+.55,zc,.35,.06,FIREQD)
     discZ(-42.5,F+.75,zc-.32,.1,.03,PAPER);discZ(-42.5,F+.75,zc-.335,.075,.02,INK)
     beam([-42.5,F+.9,zc],[-42.5,2.2,zc],.11,FIREQ);for(const y of [F+1.5]){discX(-42.5,y,zc,.17,.05,STEELD)}
     beam([-44.3,F+.55,zc],[-42.65,F+.55,zc],.13,WATER);discX(-43.05,F+.55,zc,.2,.06,STEELD);discX(-43.9,F+.55,zc,.17,.05,STEELD)
     sign(tag,-43.07,F+.38,zc,.85,.2,FIREQD,-PI/2,IVORY)
  }
  beam([-42.5,2.2,4.9],[-42.5,2.2,7.1],.12,FIREQ);beam([-42.5,2.2,7.1],[-42.5,4.1,7.1],.12,FIREQ);beam([-42.5,4.1,.6],[-42.5,4.1,9.6],.12,FIREQ)
  for(const z of [.6,2.6,4.6,6.6,8.6])beam([-42.5,4.1,z],[-42.5,5.0,z],.015,INK)
  beam([-44.3,F+.55,4.4],[-44.3,F+.55,9.0],.2,WATER);beam([-44.3,F+.55,9.0],[-44.3,4.6,9.0],.18,WATER);beam([-44.3,4.6,9.0],[-42.6,4.1,9.0],.18,WATER)
  for(const z of [4.4,9.0])discZ(-44.3,F+.55,z+(z<5?-.05:.05),.24,.06,STEELD)
  for(const y of [1.2,2.2]){discZ(-44.3,y,9.0-.0,.14,.04,FIREQ);discZ(-44.3,y,9.04,.05,.05,STEELD)}
  // jockey pump and a pressure vessel at the end of the wall
  bx(-42.4,XW-.1,F,F+.1,8.25,8.95,'#3a3f58');put('post',-41.3,F+.35,8.6,.17,.7,.17,WATER,0,0,PI/2);discX(-42.0,F+.35,8.6,.26,.2,WATER)
  // heading plates: on the wall over the pumps, and a blade over the lane that the south door sees first
  sign('Fire pumps',XW-.05,F+1.95,5.95,1.9,.4,FIREQ,-PI/2,IVORY)
  for(const x of [-44.7,-43.3])beam([x,5.1,3.6],[x,4.0,3.6],.012,INK)
  bx(-45.1,-42.9,3.45,3.95,3.54,3.66,FIREQD);sign('Fire pumps',-44,3.7,3.52,2.1,.4,FIREQ,0,IVORY);sign('Fire pumps',-44,3.7,3.68,2.1,.4,FIREQ,PI,IVORY)
 }

 // ---------------------------------------------------------------------------------------------------
 // MEP POWER (L0, x -70..-66): the switchgear gets its feeds, a mat, a lockout locker and cable drums
 // ---------------------------------------------------------------------------------------------------
 group('crewfit0')
 {
  const S=.08
  rect([-69.1,14.9],[-67.9,25.1],S,'#1b1a33',.012);rect([-67.96,14.9],[-67.9,25.1],S+.012,HAZ,.006)
  for(const zc of [15.85,18.25,20.65,23.05]){
     tube([[-69.55,4.2,zc],[-69.55,3.4,zc],[-69.55,2.45,zc]],.06,INK)
     for(const y of [2.6,3.5])bx(-69.64,-69.46,y,y+.06,zc-.09,zc+.09,HAZ)
  }
  // lockout locker with padlocks and an arc-flash hood, extinguisher at the south end
  bx(-69.9,-69.4,S,S+1.9,24.35,25.15,FIREQ);bx(-69.4,-69.38,S+.1,S+1.8,24.4,25.1,FIREQD)
  bx(-69.38,-69.34,S+1.45,S+1.5,24.4,25.1,STEEL);for(let i=0;i<6;i++)bx(-69.36,-69.32,S+1.32,S+1.45,24.45+.11*i,24.49+.11*i,i%2?HAZ:RED)
  sign('Lockout',-69.33,S+1.7,24.75,.7,.2,INK,PI/2,HAZ)
  put('dome',-69.65,S+1.9,24.75,.24,.16,.24,HAZ)
  cyl(-69.7,S,S+.55,14.55,.09,FIREQ);put('seed',-69.7,S+.57,14.55,.08,.06,.08,INK);bx(-69.6,-69.58,S+.6,S+.9,14.5,14.6,PAPER)
  for(const [x,z] of [[-67.5,24.75],[-66.8,24.8]]){
     put('post',x,S+.04,z,.42,.08,.42,'#5a6577');put('post',x,S+.52,z,.42,.08,.42,'#5a6577');put('post',x,S+.28,z,.24,.48,.24,'#e06a1f')
     for(let k=0;k<3;k++)put('post',x,S+.14+k*.14,z,.27,.03,.27,'#c25517')
  }
 }

 // ---------------------------------------------------------------------------------------------------
 // CTRL SHOW CONTROL (L1): a show clock hung over the monitor wall and flight cases in the corner
 // ---------------------------------------------------------------------------------------------------
 group('crewfit1')
 if(!ctx.P.streets){
  const Yc=6.08
  bx(-57.5,-57.3,Yc+3.98,Yc+4.72,32.7,35.3,INK);bx(-57.3,-57.28,Yc+4.0,Yc+4.7,32.75,35.25,'#11101f')
  const seg={0:'abcdef',1:'bc',2:'abdeg',3:'abcdg',4:'bcfg',5:'acdfg',6:'acdefg',7:'abc',8:'abcdefg',9:'abcdfg'}
  const yb=Yc+4.12,t=.04,h=.2,w=.22,p=h+t
  const digit=(d,zc)=>{
     const P={a:[0,yb+2*p,1],g:[0,yb+p,1],d:[0,yb,1],f:[-w/2,yb+1.5*p,0],b:[w/2,yb+1.5*p,0],e:[-w/2,yb+.5*p,0],c:[w/2,yb+.5*p,0]}
     for(const k of seg[d]){const [dz,y,hor]=P[k];bx(-57.28,-57.265,y-(hor?t/2:p/2),y+(hor?t/2:p/2),zc+dz-(hor?w/2+t/2:t/2),zc+dz+(hor?w/2+t/2:t/2),AMBER,true)}
  }
  digit(1,33.35);digit(9,33.72);digit(3,34.38);digit(0,34.75);dot(-57.268,yb+.5*p,34.05,.026,AMBER,true);dot(-57.268,yb+1.5*p,34.05,.026,AMBER,true)
  sign('Show clock',-57.28,Yc+4.82,34.0,1.1,.2,INK,PI/2,SIG)
  beam([-57.42,Yc+4.72,32.8],[-57.42,Yc+5.2,32.8],.012,INK);beam([-57.42,Yc+4.72,35.2],[-57.42,Yc+5.2,35.2],.012,INK)
  // flight cases: black with chrome corners and a yellow stencil bar, stacked in the south-west corner
  for(const [x,z,y,w,d,h] of [[-56.85,31.55,0,.9,.55,.6],[-56.8,31.55,.6,.8,.5,.45],[-57.05,32.2,0,.45,.55,.5]]){
     bx(x-w/2,x+w/2,Yc+y,Yc+y+h,z-d/2,z+d/2,'#1d1c2c')
     for(const sx of [-1,1])for(const sz of [-1,1])bx(x+sx*(w/2)-.03,x+sx*(w/2)+.03,Yc+y,Yc+y+h,z+sz*d/2-.03,z+sz*d/2+.03,'#c9d0da')
     bx(x-w/2+.06,x+w/2-.06,Yc+y+h*.45,Yc+y+h*.45+.05,z+d/2,z+d/2+.012,HAZ)
  }
 }

 // ---------------------------------------------------------------------------------------------------
 // LAUN LAUNDRY (B, x -70..-63.6): the costume rail becomes a landmark; a pressing counter, an ironing board and baskets
 // ---------------------------------------------------------------------------------------------------
 group('crewfitB')
 if(!ctx.P.streets){
  // hat shelf over the rail, hat boxes, and a plate for the rail
  bx(-69.4,-64.0,SB+2.14,SB+2.2,31.15,31.85,'#46506e')
  for(let i=0;i<9;i++){const x=-69.1+.56*i,r=.14+.04*(i%3);put('post',x,SB+2.2+.1,31.5,r,.2,r,[PLUM2,GOLD,ROSE,TEAL2,'#d84178'][i%5]);put('post',x,SB+2.31,31.5,r+.01,.03,r+.01,IVORY)}
  for(const x of [-67.6,-65.8])bx(x-.03,x+.03,SB+2.2,SB+2.32,31.82,31.88,'#46506e')
  sign('Costume rail',-66.7,SB+2.47,31.9,2.0,.3,PLUM,PI,GOLD)
  for(let k=0;k<6;k++){const x=-68.89+.84*k;bx(x-.1,x+.1,SB+.4,SB+1.7,31.4,31.6,'#e8f3f2');bx(x-.01,x+.01,SB+.4,SB+1.7,31.6,31.61,'#b8d0d0')}
  // pressing counter: steam press head, ironing board, and a laundry basket by the folding table
  bx(-69.6,-67.9,SB,SB+.9,35.95,36.65,SLATE);bx(-69.65,-67.85,SB+.9,SB+.94,35.9,36.7,'#e8f3f2')
  bx(-69.4,-68.4,SB+.94,SB+1.2,36.05,36.55,STEELD);bx(-69.4,-68.4,SB+1.2,SB+1.26,36.05,36.55,INK);beam([-68.4,SB+1.1,36.3],[-68.0,SB+1.35,36.3],.03,HAZ)
  for(let i=0;i<4;i++)dot(-69.45+.1*i,SB+.94+.14,36.58,.02,i%2?AQUA:AMBER,true)
  bx(-67.6,-66.0,SB+.88,SB+.93,35.85,36.25,'#fff1c4');for(const x of [-67.4,-66.2])beam([x,SB+.88,36.05],[x+.15,SB,36.05],.02,STEELD)
  for(const z of [33.2,33.85]){bx(-69.35,-68.8,SB,SB+.42,z-.27,z+.27,'#c58f5a');bx(-69.37,-68.78,SB+.42,SB+.45,z-.29,z+.29,'#8a5a30');bx(-69.3,-68.85,SB+.45,SB+.58,z-.22,z+.22,[WHITE,AQUA][z>33.5?1:0])}
 }

 // ---------------------------------------------------------------------------------------------------
 // MAINT MAINTENANCE (B): a work-order board on the parts locker, tyre stacks in the south-west corner, a rolling parts cart
 // ---------------------------------------------------------------------------------------------------
 group('crewfitB')
 if(!ctx.P.streets){
  // work-order board on the east face of the parts locker, where the walk from the door ends; header plate over it
  bx(-58.5,-58.44,SB+1.1,SB+2.1,33.0,35.6,SLATE);bx(-58.5,-58.43,SB+2.1,SB+2.15,32.95,35.65,HAZ);bx(-58.5,-58.43,SB+1.05,SB+1.1,32.95,35.65,HAZ)
  sign('Work orders',-58.4,SB+2.3,34.3,1.5,.24,INK,PI/2,HAZ)
  for(const [i,[t,c]] of [['To do',HAZ],['Doing',SUN],['Done',GREEN]].entries()){
     const z=33.45+i*.85
     sign(t,-58.41,SB+1.95,z,.7,.16,INK,PI/2,c)
     for(let k=0;k<4;k++)if(randomAt(i*9+k)>.3-.12*i)box(-58.4,SB+1.7-k*.17,z+(randomAt(k*4+i)-.5)*.05,.012,.13,.4,[IVORY,'#ffd9a0','#cfd8ff','#ffb6c8'][(i+k)%4],(randomAt(i+k*7)-.5)*.08,0,0)
  }
  // tyre stacks in the south-west corner, a spare wheel on top of one
  for(const [x,n] of [[-58.0,4],[-57.35,3]]){
     for(let i=0;i<n;i++){put('post',x,SB+.12+i*.22,31.65,.36,.2,.36,'#1c1d23');put('post',x,SB+.12+i*.22,31.65,.2,.21,.2,'#5a6577')}
  }
  bx(-56.9,-56.0,SB+.12,SB+.16,35.6,36.2,'#46506e');bx(-56.9,-56.0,SB+.16,SB+.55,35.6,35.65,HAZ);bx(-56.9,-56.0,SB+.16,SB+.55,36.15,36.2,HAZ)
  bx(-56.86,-56.56,SB+.16,SB+.5,35.65,36.15,SUN);bx(-56.32,-56.02,SB+.16,SB+.5,35.65,36.15,TEAL2)
  beam([-56.9,SB+.5,35.62],[-57.15,SB+1.05,35.62],.02,STEELD);beam([-56.9,SB+.5,36.18],[-57.15,SB+1.05,36.18],.02,STEELD);bx(-57.2,-57.1,SB+1.0,SB+1.08,35.6,36.2,HAZ)
  for(const [x,z] of [[-56.85,35.7],[-56.05,35.7],[-56.85,36.1],[-56.05,36.1]])discX(x,SB+.08,z,.05,.04,INK)
 }

 // =====================================================================================================
 // NIGHT: a different mood, not a dimmer (guide §12). One coloured pool per zone, hidden by day.
 // =====================================================================================================
 {
  const lamp=(g,c,i,d,x,y,z)=>{const p=new T.PointLight(c,i,d,2);p.position.copy(V(x,y,z));g.add(p)}
  let g=group('nightcrewfit0')
  lamp(g,'#ffb070',38,16,-66.2,3.8,35.5);lamp(g,'#ffc247',34,15,-61,3.9,49.5);lamp(g,'#ffe9a0',20,10,-68,3.2,20);lamp(g,'#d8ecff',26,11,-51.6,3.0,39.4);lamp(g,'#ff9a80',28,10,-43.4,3.2,6.2)
  g=group('nightcrewfit1')
  lamp(g,'#ffe3bc',44,22,-60,9.6,25.5);lamp(g,'#a8fff0',26,13,-46,9.0,25);lamp(g,'#ffb8e8',40,18,-49,9.8,41)
  lamp(g,'#8ff4ff',24,11,-55.7,9.3,34);lamp(g,'#ffb8e8',22,12,-49,9.6,53);lamp(g,'#ffcf7a',32,14,-41.8,9.2,33.5)
  g=group('nightcrewfitB')
  lamp(g,'#a8fff0',28,14,-66.5,-1.6,36);lamp(g,'#fff0a8',34,16,-53.5,-1.5,36)
 }
}
