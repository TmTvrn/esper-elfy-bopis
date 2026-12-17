// Aegis Maru, Gallery 468. A pearl cuirass grows out of a tiled shell.
// The sunbursts on the shell recur on the greaves, brow and belt.
import {v,ring,up,right,sculpt} from './cast-loft.js'

const {sin,cos,max,abs,PI}=Math
const opal=0xe7dacf,pearl=0xfff0df,lilac=0xd6cbe1,silk=0xf0e8ec,ivory=0xfff9ec
const lining=0x947f78,haze=0xb4a1ac,bronze=0x8c5d25,gold=0xd79e44,gilt=0xffd680
const metal=0x815020,shade=0x553920,reed=0xb67e36
const reef=0x18484a,deep=0x102e32,jade=0x719686,sage=0x83ac9d,pine=0x476e60
const foam=0xb7d3bc,teal=0x146568,sea=0x279087,ink=0x152324,spark=0xf1fff8

export function aegisMaruCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const yaw=.502
  let offset=v(),turn=0,tilt=0,origin=v()
  const q=(x,y,z)=>v(x,630-y,z).sub(origin).applyAxisAngle(right,tilt)
    .applyAxisAngle(up,turn).add(origin).add(offset).applyAxisAngle(up,yaw)
  const dir=(x,y,z)=>v(x,-y,z).applyAxisAngle(right,tilt).applyAxisAngle(up,yaw+turn).normalize()
  const face=dir(0,0,1)
  const gloss=(x,y,z)=>max(0,-.45*x+.58*y+.68*z)**9
  const light=(x,y,z)=>.65+.36*y-.27*x+.24*z
  const glaze=(p,n,c)=>vertex(p,c,light(n.x,n.y,n.z),.37*gloss(n.x,n.y,n.z))
  const line=(rows,n=8,u=face)=>sweep(rows.map(([x,y,z,r,c,w=r])=>[q(x,y,z),r,c,w]),n,u,glaze)
  function lathe(rows,n=11){
    loft(rows.map(([x,y,z,w,d,c,k=0,h=0])=>w?ring(n,a=>{
      const N=dir(sin(a),-.15,cos(a))
      return glaze(q(x+w*sin(a),y+k*sin(a)+h*cos(a),z+d*cos(a)),N,c)
    }):[vertex(q(x,y,z),c)]))
  }

  // A rim, a recessed field and a raised six-point star. Small studs
  // carry a simpler, three-point reflection.
  function sun(p,N,r,large=false){
    const U=(abs(N.y)>.9?face:up).clone().cross(N).normalize()
    const V=N.clone().cross(U)
    const at=(a,w,h)=>p.clone().addScaledVector(N,h*r)
      .addScaledVector(U,r*w*cos(a)).addScaledVector(V,r*w*sin(a))
    const profile=large?[[-.51,.91,metal],[.04,1,gold],[.23,.9,gilt],[.27,.72,bronze]]:
      [[-.4,.87,bronze],[.2,1,gold]]
    const n=large?12:6
    loft([[vertex(at(0,0,-1.16),shade)],...profile.map(([h,w,c])=>ring(n,a=>
      vertex(at(a,w,h),c,.89+.25*sin(a)-.21*cos(a)))),
      ring(n,(a,i)=>vertex(at(a,i%2?.27:.71,i%2?.36:.42),i%2?bronze:gilt)),
      [vertex(at(0,0,.6),gold)]])
  }
  const stud=(x,y,z,r,a=0,large=false)=>sun(q(x,y,z),dir(sin(a),-.12,cos(a)),r,large)

  // The carapace has three courses of pearly panes. Alternate the high
  // and low points of the seams to form hexagons around the dome.
  const courses=[[75,-316,4],[181,-267,12],[250,-157,-16],[260,-32,7]]
  function shell(j,i){
    const [r,z,k]=courses[j],a=i*PI/8
    const t=i%2?k:-k,h=r+(j<2?t:.23*t)
    return q(-h*sin(a),268-h*cos(a),z+(j<2?.45:1)*t+.17*h*cos(a))
  }
  const outer=(r,z,c)=>ring(16,a=>vertex(q(-r*sin(a),268-r*cos(a),z+.17*r*cos(a)),
    c,.8+.26*cos(a)+.21*sin(a)))
  loft([[vertex(q(0,268,-322),gold)],...courses.map((row,j)=>
    ring(16,(a,i)=>vertex(shell(j,i),gold,.8+.26*cos(a)+.24*sin(a)))),
    outer(256,-19,gilt),outer(248,-14,gold),outer(235,-12,opal),outer(215,-27,lilac),outer(195,-43,haze),
    outer(177,-132,bronze),[vertex(q(0,278,-144),shade)]])
  function pane(points){
    const centre=points.reduce((a,p)=>a.add(p),v()).multiplyScalar(1/points.length)
    const N=centre.clone().sub(q(0,278,-64)).normalize()
    if(points[0].clone().sub(centre).cross(points[1].clone().sub(centre)).dot(N)<0)points.reverse()
    const local=(p,k,z)=>centre.clone().lerp(p,k).addScaledVector(N,z)
    loft([[vertex(local(centre,0,-28),bronze)],...[[.995,-5,metal],[.978,6,gilt],
      [.858,7,bronze],[.78,12,opal]].map(([k,d,c],i)=>
      points.map((p,j)=>{
        const n=local(p,k,0).sub(q(0,278,-64)).normalize()
        return glaze(local(p,k,d),n,i===3?[opal,lilac,silk][j%3]:c)
      })),[glaze(local(centre,0,20),N,pearl)]])
  }
  pane(Array.from({length:16},(_,i)=>shell(0,i)))
  for(let j=0;j<3;j++)for(let k=0;k<8;k++){
    const i=k*2+j%2
    pane([shell(j,i),shell(j+1,i),shell(j+1,i+1),shell(j+1,i+2),
      shell(j,i+2),shell(j,i+1)])
    const p=shell(j+1,i),N=p.clone().sub(q(0,278,-82)).normalize()
    sun(p.clone().addScaledVector(N,9),N,16,j===2&&k%2===0)
  }
  sun(q(0,268,-345),dir(0,0,-1),30,true)

  // A soft belly behind the rigid breastplate. Curved overlapping
  // lamellae turn out at the tips, right around the hips.
  lathe([[0,509,9,0,0,pine],[0,486,6,83,93,pine],[0,445,5,151,114,jade],
    [0,385,10,177,132,pine],[0,301,16,192,138,jade],[0,232,16,168,130,sage],
    [0,187,13,105,104,pine],[0,169,4,0,0,reef]],14)
  const scale=(a,y,w,h,d,k=0)=>{
    const at=(u,t,r)=>q((199+r+w*.31*t)*sin(a+u*w*.005),y+t*h+k*u-abs(u)*h*(.18+.24*t),
      14+(d+r+22*t)*cos(a+u*w*.005))
    const tip=t=>[vertex(at(0,t,t>0?11:-6),t>0?opal:haze)]
    loft([tip(1.07),...[[.87,.71,6,lining],[.81,.8,11,pearl],
      [.32,1,11,silk],[-.15,.92,5,lilac],[-.43,.74,-2,opal]].map(([t,W,z,c])=>
      [[0,17],[.7,5],[1,-4],[.88,-13],[0,-21],[-.84,-12],[-1,1],[-.71,8]].map(([u,r],j)=>{
        const n=dir(sin(a+u*.39),t*.7-.12,cos(a+u*.39))
        return glaze(at(u*W,t,r+z),n,j>2&&j<6?haze:j===7?pearl:c)
      })),tip(-.67)])
  }
  for(const s of [-1,1]){
    scale(s*1.03,428,106,61,139,-27*s)
    scale(s*.64,427,96,76,152,-14*s)
    scale(s*.23,447,78,84,135,-18*s)
    scale(s*.71,347,92,68,132,-32*s)
    scale(s*.58,291,91,70,138,-21*s)
  }
  scale(0,305,116,61,142)
  scale(0,261,111,61,149)
  scale(0,218,83,53,158)

  // The navy sash and two stole ends have narrow gilt selvages. Repeat
  // the double chevron on the wider panel below the belt buckle.
  lathe([[0,418,14,0,0,deep],[0,415,12,186,167,bronze],
    [0,409,12,190,175,gilt],[0,401,12,193,176,deep],[0,380,12,193,177,reef],
    [0,374,12,190,175,gold],[0,368,12,188,172,bronze],[0,344,14,0,0,deep]],16)
  for(const s of [-1,0,1]){
    const rows=s?[
      [141,444,178,29],[137,426,176,29],[127,388,172,28],
      [123,321,171,27],[118,262,168,24],[108,212,151,21],[98,187,97,21]
    ]:[
      [0,552,207,51],[0,532,206,51],[0,475,201,48],[0,435,196,47],[0,390,184,49]
    ]
    const [x,y,z,w]=rows[0],H=s?19:31
    const stripe=(u,h,r)=>q(s*x+w*u,y+h+H*(abs(u)-1),z+r-s*12*u+h*.1)
    const border=[[-1,-7,bronze],[-1,4,gilt],[-.84,6,gold],[-.81,6,reef],
      [0,11,teal],[.81,6,reef],[.84,6,gold],[1,4,gilt],[1,-7,bronze],[0,-10,deep]]
    loft([[vertex(q(s*x,y-4,z-4),gold)],...rows.map(([X,Y,Z,W],i)=>
      border.map(([u,d,c])=>vertex(q(s*X+u*W,Y-(i<=1?H:0)*abs(u),Z+d-12*u*s),
        i===0?gold:c,.96-.19*u))),[vertex(q(s*rows.at(-1)[0],s?176:367,s?68:151),deep)]])
    for(const h of [-18,-35]){
      sweep([[stripe(-.77,h-2,-4),0,bronze],[stripe(-.6,h,8),3,gold,4],
        [stripe(0,h-2,12),3,gilt,5],[stripe(.6,h,8),3,gold,4],
        [stripe(.77,h-2,-4),0,bronze]],4,face)
    }
  }
  stud(0,397,204,30,0,true)
  stud(0,319,203,16,0,true)
  for(const s of [-1,1]){
    stud(78*s,224,177,15,.38*s)
    stud(119*s,468,176,16,.68*s)
    stud(186*s,411,114,16,1.14*s)
  }

  // A broad lower lip meets the smooth green face just beneath the
  // eye slots. The eyes and highlights turn with the curved cheeks.
  lathe([[0,240,105,0,0,reef],[0,216,111,68,71,pine],[0,188,112,83,77,jade],
    [0,155,111,77,73,sage],[0,140,112,0,0,pine]],12)
  offset=v(18,-12,20)
  lathe([[0,199,120,0,0,pine],[0,190,137,59,58,pine],[0,175,142,85,74,jade],
    [0,154,143,96,84,sage],[0,146,143,99,86,pine],
    [0,143,142,97,84,ink],[0,140,142,99,85,jade],
    [0,116,139,93,82,sage],[0,80,124,81,69,jade],[0,64,111,0,0,pine]],16)
  for(const s of [-1,1]){
    const eye=(u,t,z)=>q(s*61+u,123-t+.21*u*s,207+z-.74*u*s)
    loft([[vertex(eye(0,0,-26),pine)],...[
      [19,12,-5,pine],[17,10,0,reef],[14,8,2,ink],[10,7,5,teal],[6,5,7,sea]
    ].map(([w,h,d,c])=>ring(8,a=>vertex(eye(w*cos(a),h*sin(a),d),c,
      .9+.42*sin(a)-.16*cos(a)))),[vertex(eye(0,0,8),jade)]])
    sweep([[eye(-3,4,4),0,sea],[eye(-4,3,8),3,spark],[eye(-4,3,11),0,spark]],5,up)
  }
  // Three sweeps of pearl separated by gold, rising to the crest.
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const k=1-.19*i
      const brow=[[5,127,225],[21,125,230],[44,105,221],[71,99,203],
        [94,104,168],[99,110,93]]
      line(brow.map(([x,y,z],j)=>[s*x*k,y-i*(11+3*j),z-i*(8+j),
        j===0||j===5?0:10,j===1?opal:j===3?pearl:silk,j===1?18:16]),6)
      if(i<2)line([[6*s,123-i*14,213-i*8,0,bronze],[22*s*k,108-i*14,227-i*9,6,gold,9],
        [43*s*k,92-i*20,222-i*12,7,gilt,10],[66*s*k,86-i*19,196-i*13,6,gold,9],
        [96*s*k,98-i*19,107-i*11,0,metal]],5)
    }
  }
  line([[0,141,202,0,lining],[0,135,221,10,pearl,39],[0,103,220,13,opal,24],
    [0,64,184,19,pearl,26],[0,43,146,17,lilac,25],[0,30,87,0,ivory]],8)
  stud(0,108,236,20,0,true)
  offset=v()

  // Wide-set legs, three blunt toes and overlapping pearly greaves.
  for(const s of [-1,1]){
    const x=184*s,z=s<0?5:-21
    origin=v(x,0,z)
    turn=s*.121
    line([[61*s,391,0,0,pine],[100*s,431,-3,77,jade],
      [144*s,460,-4,72,sage],[164*s,511,z,64,pine],[x,556,z,60,jade],
      [x,600,z,51,reef],[x,620,z,0,pine]],10)
    lathe([[x,630,z,0,0,pine],[x,630,z,57,63,pine],
      [x,612,z+7,65,75,jade],[x,573,z+8,62,63,sage],[x,543,z,0,0,pine]],10)
    for(let i=-1;i<=1;i++){
      const u=x+37*i,h=z+(i?54:76)
      lathe([[u,630,h,0,0,pine],[u,630,h,20,24,pine],
        [u+2*i,623,h+2,23,28,jade],[u,605,h-2,23,28,sage],
        [u-i*3,583,h-12,19,22,jade],[u-i*4,570,h-19,0,0,pine]],8)
    }
    for(let j=0;j<2;j++){
      const y=556-37*j,X=x-11*j*s
      lathe([[X,y+34,z,0,0,lining],[X,y+21,z+6,73,74,lining,17*s,-3],
        [X,y+17,z+6,77,78,pearl,17*s,-3],[X,y-8,z+2,78,78,j?opal:lilac,18*s,-4],
        [X-6*s,y-27,z,75,74,pearl,15*s],[X-9*s,y-29,z,68,67,haze,11*s],
        [X,y-45,z,0,0,lining]],10)
    }
    stud(x-28*s,522,z+80,17,-s*.29,true)
  }

  turn=0
  origin=v()

  function cuff(rows,n=10){
    loft(rows.map(([x,y,z,h,c,w=h],i)=>h?ring(n,a=>{
      const N=dir(cos(a),-sin(a),i===rows.length-3?.81:.21)
      return glaze(q(x+w*cos(a),y-h*sin(a),z),N,c)
    }):[vertex(q(x,y,z),c)]))
  }

  // Arm plates cup the shoulders and curl over the rolled cuffs.
  for(const s of [-1,1]){
    const left=s<0
    const X=left?-306:257,Y=left?268:334,Z=left?208:146
    line([[s*87,233,22,0,reef],[s*152,225,42,74,pine],[s*191,230,63,78,jade],
      [left?-241:222,left?240:271,91,66,sage],[left?-279:245,left?257:309,left?136:104,61,pine],
      [X,Y,Z-24,62,jade],[X,Y,Z+14,0,pine]],10,up)
    cuff([[164*s,242,-28,0,lining],[172*s,207,-8,66,lilac,73],
      [184*s,194,28,64,pearl,89],[191*s,182,68,57,opal,93],
      [198*s,191,104,52,silk,97],[201*s,204,127,49,pearl,91],
      [201*s,211,133,41,lining,87],[192*s,224,103,0,lining]])
    stud(216*s,173,138,16,.28*s,true)
    origin=v(X,630-Y,Z)
    turn=left?-.26:.287
    tilt=left?.18:.859
    for(let i=0;i<2;i++){
      const u=X-7*s*i,h=Y-3*i,d=Z-43*i
      cuff([[u,h-14,d-62,0,haze],[u,h-7,d-42,71,lining,74],
        [u,h-4,d-37,75,pearl,76],[u,h,d-15,78,i?lilac:silk,82],
        [u,h+3,d-5,81,pearl,84],[u,h+4,d-2,78,lining,81],
        [u,h+6,d-10,61,lining,62],[u,h+7,d-28,0,haze]],11)
      stud(u-s*27,h-68,d,14,-.26*s)
    }
    cuff([[X,Y,Z-29,0,metal],[X,Y,Z-20,62,bronze],[X,Y,Z+3,62,gilt],
      [X,Y,Z+10,59,bronze],[X,Y,Z+12,53,deep],[X,Y,Z+3,0,reef]],11)
    tilt=turn=0
    origin=v()
  }

  // One hand closes into a fist. The nearer hand is held palm out,
  // with the thumb on the visitor's right and three fingers spread.
  offset=v(9,-16,33)
  lathe([[254,391,140,0,0,pine],[256,379,154,38,34,pine],
    [258,355,160,54,40,jade],[258,326,154,52,43,sage],
    [252,303,142,38,36,pine],[250,297,134,0,0,pine]],9)
  for(let i=-1;i<=1;i++){
    const x=252+i*28,y=348+8*i
    line([[x,y-15,136,0,pine],[x+4,y-23,167,16,pine],[x+6,y-5,191,16,sage],
      [x+1,y+13,190,15,jade],[x-7,y+25,174,13,pine],[x-15,y+16,159,0,reef]],7,up)
  }
  line([[216,351,133,0,pine],[212,347,168,21,jade],[217,328,181,19,sage],
    [237,314,184,15,jade],[245,322,170,0,pine]],7)
  offset=v(-70,-7,-21)
  origin=v(-255,0,271)
  turn=-.401
  lathe([[-247,314,266,0,0,pine],[-250,299,268,41,41,pine],
    [-255,269,274,72,44,jade],[-257,241,276,74,40,sage],
    [-264,212,277,68,31,jade],[-267,195,273,42,21,pine],
    [-268,186,265,0,0,pine]],10)
  for(let i=-1;i<=1;i++){
    const x=-269+i*39,y=i<0?152:119+2*i
    line([[x+4,247,243,0,pine],[x+2,224,271,22,jade],
      [x,192,281,20,pine],[x+5*i,163+max(0,-i)*20,283,21,sage],
      [x+7*i,y+12,282,20,jade],[x+8*i,y+1,280,15,sage],
      [x+8*i,y-5,277,0,foam]],9)
  }
  line([[-247,279,237,0,pine],[-224,274,271,29,jade],
    [-203,263,299,24,sage],[-182,247,308,22,jade],
    [-169,241,304,19,sage],[-160,242,293,0,pine]],9)
  return finish(.87692,.93597,1)
}
