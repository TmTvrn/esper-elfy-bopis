// The clock-in room on floor G, west of the crew side (x -70..-63, z 27..42): orange sunrise.
import {PI,BLUE,INK,SUN,TEAL,IVORY,TEALD,INDIGOD,RED,BRASS,PLUM2,TEAL2,GREEN,BUTTER,WHITE,ROSE,RUST,AMBER,SIG,PLUM,GOLD,HAZ,INDIGO} from './room-kit.mjs'
import * as T from 'three'
import {cos,sin} from '../core/scene-context.mjs'
import {times} from '../core/lists.mjs'
import {addScaled} from '../core/points.mjs'
import {randomAt} from '../core/random.mjs'

export function buildClockInRoom({group,bx,sign,box,put,discX,beam,rect,chevron}){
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
}
