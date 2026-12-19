// A suitcase diorama. A slotted rail in the three terrain tiles carries
// the scout from the A gate to the two flagpoles on the map.
import {
  BoxGeometry,CatmullRomCurve3,CylinderGeometry,ExtrudeGeometry,Group,
  MeshPhongMaterial,Path,Shape,SphereGeometry,TorusGeometry,TubeGeometry,Vector3
} from 'three'
import {bake,part,strut} from './wonder.js'
import {terrainSite} from './terrain-feature.js'
import {terrainPlay} from './terrain-play.js'

const {PI,sin,cos,abs,min,max,sign}=Math
const ink=0x142344,navy=0x203869,blue=0x106b9c,sky=0x39b1cb,ice=0x75f2eb
const copper=0xb94323,coral=0xf64829,orange=0xff761c,gold=0xffb331
const oat=0xf4d18c,lemon=0xffed76,cream=0xfff3cf,white=0xffffff
const pine=0x074844,teal=0x079777,grass=0x72b42d,lime=0xb8ed3a,stone=0x89959a
const cube=new BoxGeometry(),sphere=new SphereGeometry(1,10,6)
const drum=new CylinderGeometry(1,1,1,16),disk=new CylinderGeometry(1,1,1,32).rotateX(PI/2)
const hoop=new TorusGeometry(1,.15,6,22)
const block=(g,c,...p)=>part(g,cube,c,...p)
const bead=(g,c,...p)=>part(g,sphere,c,...p)
const dot=(g,c,x,y,z,r,d)=>part(g,disk,c,x,y,z,r,r,d)
const loop=(g,c,...p)=>part(g,hoop,c,...p)
function relief(shape,d,b=.008){
  return new ExtrudeGeometry(shape,{depth:d-2*b,bevelSize:b,bevelThickness:b,
    bevelSegments:2,curveSegments:5}).translate(0,0,b-d/2)
}
function round(w,h,d,r){
  const s=new Shape(),a=w/2-.008,b=h/2-.008
  s.moveTo(r-a,-b)
  s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,r-b)
  s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b)
  s.lineTo(r-a,b);s.quadraticCurveTo(-a,b,-a,b-r)
  s.lineTo(-a,r-b);s.quadraticCurveTo(-a,-b,r-a,-b)
  return relief(s,d)
}
function tile(g,c,x,y,z,w,h,d,r){
  part(g,round(w,d,h,r),c,x,y,z).rotation.x=-PI/2
}
function path(points){
  return new CatmullRomCurve3(points.map(p=>new Vector3(...p)))
}

function lid(g){
  // Orange webbing wraps both edges of a navy field case.
  const handle=path([[-.43,2.69,.24],[-.35,2.954,.24],[0,2.995,.24],[.35,2.954,.24],[.43,2.69,.24]])
  part(g,new TubeGeometry(handle,20,.06,8),orange,0,0,0,1,.985,.81)
  for(const [c,w,h,z,d] of [[ink,4.135,2.15,.218,.181],[orange,4.08,2.077,.333,.063],
    [navy,4.01,2.009,.372,.036],[blue,3.826,1.86,.406,.043]]){
    part(g,round(w,h,d,.167),c,0,1.722,z)
  }
  for(const s of [-1,1]){
    for(let i=0;i<24;i++)block(g,oat,(i+.5)*s*.077,2.681,.396,.046,.015,.012)
    for(let i=0;i<19;i++)block(g,oat,s*1.962,1.097+i*.078,.398,.015,.044,.012)
    block(g,copper,s*1.91,2.619,.406,.139,.386,.071).rotation.z=-s*.712
    dot(g,gold,s*1.909,2.615,.445,.043,.014)
    dot(g,ink,s*1.909,2.615,.456,.024,.011)
  }
  // Three layers of die-cut mountains behind the stone gateway.
  dot(g,sky,0,1.81,.437,.756,.015)
  dot(g,orange,0,1.81,.45,.668,.014)
  dot(g,gold,0,1.81,.464,.625,.015)
  for(let i=-5;i<=5;i++){
    const a=.252*i
    block(g,lemon,.695*sin(a),1.81+.695*cos(a),.46,.025,.083,.019).rotation.z=-a
  }
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const x=s*(.92+.185*i),y=2.475-.063*(i%3)
      bead(g,cream,x,y,.439,.025,.026,.012)
    }
    for(let k=0;k<3;k++){
      const shape=new Shape()
      shape.moveTo(0,0)
      for(const [u,v] of [[0,.48],[.72,.973],[.94,.752],[1.318,1.162],[1.535,1.145],[1.85,.933]]){
        shape.lineTo(s*u,v+.108*sin(k*2+u*2))
      }
      shape.lineTo(s*1.85,0)
      shape.closePath()
      const tones=s<0?[oat,orange,copper]:[lime,grass,teal]
      part(g,relief(shape,.032),tones[k],0,1.085-k*.145,.504+k*.039)
    }
  }
}

function gateway(g){
  // One solid A with a pierced counter and a second walk-through opening.
  const a=new Shape()
  a.moveTo(-.812,0)
  for(const [x,y] of [[-.228,1.326],[.228,1.326],[.812,0],[.461,0],[.24,.55],[-.24,.55],[-.461,0]])a.lineTo(x,y)
  a.closePath()
  const cutout=new Path()
  cutout.moveTo(-.154,.815);cutout.lineTo(0,1.173);cutout.lineTo(.154,.815);cutout.closePath()
  a.holes.push(cutout)
  for(const [c,z,d,r] of [[ink,.774,.275,.05],[stone,.926,.055,.026],[cream,.956,.03,.012]]){
    part(g,relief(a,d,r),c,0,1.021,z)
  }
  for(const s of [-1,1]){
    for(let i=0;i<8;i++){
      const h=.058+i*.151
      dot(g,oat,(.735-.433*h)*s,1.021+h,.976,.019,.009)
    }
    for(let i=0;i<3;i++)bead(g,i%2?grass:teal,(.655+i*.104)*s,1.049,.979,.114,.072+i*.035,.089)
  }
}

function campsite(g){
  // Piped tent seams, an open doorway, a wrapped bedroll and a canteen.
  const x=-1.311
  const flap=new Shape()
  flap.moveTo(-.48,0);flap.lineTo(0,.757);flap.lineTo(.48,0);flap.closePath()
  part(g,relief(flap,.39,.026),orange,x,1.05,.821)
  part(g,relief(flap,.025),gold,x,1.04,1.032,.892,.92,1)
  part(g,relief(flap,.027),ink,x,1.031,1.055,.603,.767,1)
  for(const s of [-1,1]){
    strut(g,[x,1.611,1.078],[x+s*.292,1.019,1.078],.022,cream)
    strut(g,[x,1.81,1.018],[x+s*.478,1.029,1.018],.031,navy)
    for(let i=1;i<9;i++){
      block(g,gold,x+s*i*.05,1.81-i*.081,1.049,.012,.041,.008).rotation.z=s*.536
    }
  }
  dot(g,coral,x,1.687,1.049,.049,.025)
  dot(g,cream,x,1.687,1.071,.024,.023)
}

function canteen(g){
  for(const [h,r,c] of [[1.113,.087,teal],[1.209,.049,gold],[1.249,.063,navy]]){
    const height=c===teal?.178:.038
    part(g,drum,c,-1.633,h,1.162,r,height,r)
  }
}

function grove(g){
  const x=1.286
  for(const [h,r,c] of [[1.061,.39,pine],[1.106,.412,copper],[1.156,.436,orange],[1.196,.414,gold]]){
    part(g,drum,c,x,h,.865,r,.057,r*.627)
  }
  for(let i=0;i<9;i++)bead(g,i%2?grass:pine,x+.33*cos(i*1.7),1.218,.866+.13*sin(i*1.7),.086,.082,.072)
  // A hollow band gathers a single mist bead in each opening.
  for(const [dx,h,a,c] of [[-.31,.447,.4,grass],[0,.657,-.12,teal],[.326,.389,-.59,grass]]){
    const plant=new Group()
    plant.position.set(x+dx,1.241+h,.886)
    plant.rotation.z=a
    g.add(plant)
    strut(g,[x+dx*.4,1.21,.852],[x+dx+.201*sin(a),1.241+h-.201*cos(a),.886],.037,pine)
    loop(plant,pine,0,0,0,.144,.231,.452)
    loop(plant,c,0,0,.046,.141,.229,.301)
    loop(plant,lime,0,0,.09,.145,.231,.09)
    bead(plant,gold,0,.061,.084,.066,.089,.064)
    bead(plant,cream,-.017,.082,.136,.023,.032,.019)
  }
}

function wall(g){
  const x=1.286
  for(let k=0;k<6;k++){
    const xx=x+.129*(k-2.5)
    block(g,stone,xx,1.09,1.166-.022*abs(k-2.5),.124,.134,.084)
    block(g,oat,xx,1.16,1.166-.022*abs(k-2.5),.12,.024,.097)
  }
}

// The roller and the molded tracks use the same spline through the fork.
const fork=path([[0,0,.56],[0,0,1.116],[.171,0,1.387],[.491,0,1.506],
  [.877,0,1.353],[1.185,0,1.491],[1.591,0,1.437]])
const pole=1.873
function terrain(g){
  tile(g,navy,0,.844,1.06,4.144,.064,1.426,.158)
  tile(g,gold,0,.893,1.06,4.089,.044,1.397,.137)
  for(let i=-1;i<=1;i++){
    tile(g,pine,i*1.34,.943,1.079,1.325,.07,1.292,.107)
    tile(g,grass,i*1.34,.991,1.079,1.301,.032,1.265,.092)
  }
  for(const s of [-1,1]){
    const edge=new CatmullRomCurve3(fork.points.map(v=>new Vector3(s*v.x,v.y,v.z)))
    for(const [r,c,h] of [[.173,pine,.999],[.152,cream,1.005],[.019,copper,1.016]]){
      const way=new TubeGeometry(edge,45,r,8)
      way.scale(1,.014/r,1)
      part(g,way,c,0,h+s*.0003,0)
    }
    for(const [c,h,r] of [[navy,1.069,.086],[gold,1.14,.065],[pine,1.602,.018]]){
      part(g,drum,c,s*pole,h,1.329,r,c===pine?1.025:.101,r)
    }
    bead(g,gold,s*pole,2.151,1.329,.058)
    for(let i=0;i<8;i++){
      const t=i/7
      bead(g, i%2?pine:lime, s*(.243+1.56*t),1.012,1.683,.064,.026+.017*sin(i),.032)
    }
  }
}

function scout(g){
  // Three soft rollers on each side, a warm orange shell and a blue lens.
  tile(g,ink,0,.091,0,.274,.113,.347,.071)
  for(const s of [-1,1])for(let k=-1;k<=1;k++){
    for(const [r,x,c] of [[.064,.134,navy],[.044,.167,gold],[.02,.192,copper]]){
      part(g,drum,c,s*x,.066,k*.123,r,.045,r).rotation.z=PI/2
    }
  }
  bead(g,gold,0,.22,0,.174,.166,.168)
  bead(g,orange,0,.232,.026,.163,.146,.171)
  dot(g,copper,0,.24,.155,.129,.121)
  dot(g,gold,0,.24,.221,.115,.045)
  dot(g,ink,0,.24,.25,.102,.026)
  bead(g,blue,0,.24,.263,.084,.084,.049)
  bead(g,ice,-.016,.237,.285,.057,.057,.032)
  bead(g,white,-.037,.267,.311,.018)
  loop(g,pine,0,.398,-.062,.041,.063,.069)
  bead(g,lemon,0,.401,-.052,.023)
}

function flag(g,s){
  const shape=new Shape()
  for(const [x,y] of [[0,0],[.278,0],[.214,.088],[.278,.183],[0,.183]])shape.lineTo(-s*x,y)
  shape.closePath()
  part(g,relief(shape,.026),s<0?coral:blue,0,0,0)
  dot(g,lemon,-s*.098,.092,.015,.051,.017)
  for(const y of [.021,.165])part(g,drum,gold,0,y,0,.036,.028,.036)
}

export default function terrainLive(ctx){
  const {scene,track,player,reduced}=ctx
  const group=new Group(),paint=new MeshPhongMaterial({vertexColors:true,shininess:12})
  group.name='Archways • The fork in the trail'
  group.position.set(terrainSite.x,terrainSite.y,0)
  function cast(draw){
    const parts=new Group()
    draw(parts)
    const batch=bake(parts,paint)
    group.add(batch)
    return batch
  }
  cast(g=>{lid(g);terrain(g);gateway(g);canteen(g);wall(g)})
  const tent=cast(campsite),bowl=cast(grove)
  tent.name='ZipZap • pocket tent'
  bowl.name='Lantern Terrace • loop bowl'
  const play=terrainPlay(group,tent,bowl,ctx)
  const rover=cast(scout),signals=[-1,1].map(s=>cast(g=>flag(g,s)))
  rover.name='Archways • orange scout'
  const p=new Vector3(),dir=new Vector3()
  let last=0,travel=0
  function update(t){
    const dt=min(.1,max(0,t-last))
    last=t
    const trip=play(t)
    if(!group.visible)return
    const dx=player.x-terrainSite.x
    const nearby=abs(player.y-terrainSite.y)<.4 && abs(dx)<2.86 && player.z<5.57
    const target=trip?(travel>.338?1:-1):nearby?max(-1,min(1,dx/1.14)):reduced?0:sin(t*.775)*1.14
    const delta=max(-1,min(1,target))-travel
    travel+=reduced?delta:sign(delta)*min(abs(delta),dt*.876)
    const u=.288+.712*abs(travel)
    fork.getPointAt(u,p)
    fork.getTangentAt(u,dir)
    rover.position.set(sign(travel)*p.x,1.034,p.z)
    rover.rotation.y=sign(travel)*min(1,abs(travel)*9)*Math.atan2(dir.x,dir.z)
    for(let i=0;i<2;i++){
      const s=i*2-1,raise=max(0,min(1,(s*travel-.69)/.25))
      signals[i].position.set(s*pole,1.202+.68*raise*raise*(3-2*raise),1.329)
    }
  }
  update(0)
  scene.add(group)
  track(group,23,.18)
  return update
}
