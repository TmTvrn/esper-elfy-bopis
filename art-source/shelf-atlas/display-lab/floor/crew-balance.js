// Gimbrels live on iron curls above tides of changing gravity. A hot
// stone runs across the arch of each shoulder to right the suspended
// baskets. Gauge Boiler supplied the dial, Scrollforge the bent iron.
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Group,
  MeshBasicMaterial, OctahedronGeometry, Shape, SphereGeometry, TorusGeometry,
  TubeGeometry, Vector3 } from 'three'
import { bake,part,strut } from './wonder.js'
import { hiddenByBuilding } from './visibility.js'

const {PI,sin,cos}=Math
const ink='#20193c',navy='#14314e',cream='#fff0bd',white='#ffffee',brass='#b65528'
const red='#ce3051',pink='#ff6470',gold='#ffb233',mint='#88ffe1',teal='#097a81',jade='#00bab4'
const metal=new MeshBasicMaterial({vertexColors:true}),cube=new BoxGeometry(),gem=new OctahedronGeometry(1)
const ball=new SphereGeometry(1,12,7),pin=new CylinderGeometry(1,1,1,14).rotateX(PI/2)
const bar=new CylinderGeometry(1,1,1,12)
const box=(g,c,x,y,z,w,h,d,a=0)=>{part(g,cube,c,x,y,z,w,h,d).rotation.z=a}
const oval=(g,c,x,y,z,w,h,d)=>part(g,ball,c,x,y,z,w,h,d)
const coin=(g,c,x,y,z,r,d)=>part(g,pin,c,x,y,z,r,r,d)
const stem=(g,c,x,y,z,r,h)=>part(g,bar,c,x,y,z,r,h,r)
function pipe(g,c,r,points,segments=12){
  const path=new CatmullRomCurve3(points.map(p=>new Vector3(...p)))
  part(g,new TubeGeometry(path,segments,r,6),c,0,0,0)
}
function ring(g,c,x,y,z,r,w){
  part(g,new TorusGeometry(r,w,6,24),c,x,y,z)
}

// The break room's own clock sits inside the collar. Keep both original
// hands visible. The brass foot rests on the galley.
function clock(g){
  ring(g,brass,0,-.513,.019,.455,.059)
  ring(g,gold,0,-.513,.099,.474,.042)
  ring(g,ink,0,-.513,.104,.435,.018)
  for(let i=0;i<12;i++){
    const t=i*PI/6
    box(g,i%3?brass:ink,.373*sin(t),-.513+.373*cos(t),.055,.026,i%3?.052:.091,.034,-t)
  }
  coin(g,brass,0,-.513,.078,.054,.089)
  coin(g,gold,0,-.513,.129,.031,.022)
  for(const k of [-1,1]){
    pipe(g,teal,.064,[[.297*k,-.882,.114],[.57*k,-.743,.114],[.85*k,-.859,.114],
      [.877*k,-1.036,.114],[.708*k,-1.093,.114],[.684*k,-.973,.114]],11)
    part(g,gem,gold,.684*k,-.96,.126,.097,.108,.087)
  }
  stem(g,brass,0,-1.09,.134,.098,.251)
  stem(g,gold,0,-1.198,.134,.225,.1)
}

// The younger one hangs from an iron scroll anchored to the receiving
// lintel, with a little load gauge where the older one carries the clock.
function gauge(g){
  pipe(g,brass,.061,[[-.04,-.43,.092],[-.308,-.355,.094],[-.327,-.207,.094],
    [0,-.168,.094],[.311,-.236,.094],[.224,-.406,.094],[.043,-.428,.094]])
  box(g,ink,0,-.424,-.004,.706,.064,.196)
  box(g,gold,0,-.424,.106,.853,.082,.184)
  for(const k of [-1,1])coin(g,ink,k*.329,-.432,.195,.027,.021)
  coin(g,gold,0,-.309,.211,.174,.145)
  coin(g,ink,0,-.309,.292,.151,.026)
  for(let i=-2;i<=2;i++){
    const t=i*.65
    box(g,i===2?pink:mint,.114*sin(t),-.309+.114*cos(t),.313,.021,.037,.019,-t)
  }
  box(g,cream,-.023,-.276,.314,.023,.098,.021,.607)
  coin(g,gold,0,-.309,.338,.039,.032)
}

function body(g,cafe){
  if(cafe)clock(g)
  else gauge(g)
  coin(g,ink,0,0,.19,.143,.36)
  for(const k of [-1,1]){
    // A flat spring winds from the crown into the stationary spindle.
    pipe(g,cafe?red:jade,.047,[[k*.097,-.07,.1],[k*.394,-.121,.1],
      [k*.497,.027,.1],[k*.41,.143,.1],[k*.318,.13,.1],[k*.336,.035,.1]],10)
    coin(g,cream,k*.419,.098,.144,.052,.042)
  }
  oval(g,ink,0,.039,.377,.371,.243,.045)
  oval(g,gold,0,.054,.395,.352,.212,.063)
  oval(g,cafe?teal:navy,0,.053,.435,.302,.167,.049)
  for(const k of [-1,1]){
    oval(g,white,k*.158,.059,.481,.047,.072,.021)
    oval(g,ink,k*.158,.067,.501,.024,.039,.018)
    oval(g,pink,k*.208,-.004,.466,.027,.013,.019)
    box(g,cream,k*.031,-.033,.483,.072,.018,.028,k*.351)
  }
  part(g,gem,mint,0,.136,.481,.044,.068,.026)
}

// The enamel beam pivots behind the face. Its solitary stone rides the
// same parabolic track as the raised brass rail, never through the face.
const arch=t=>.127+.326*(1-t*t)
function shoulder(span,cafe){
  const g=new Group()
  const wing=new Shape()
  wing.moveTo(0,-.072)
  wing.bezierCurveTo(.23,-.15,.65,-.302,1,-.027)
  wing.lineTo(1,.042)
  wing.bezierCurveTo(.63,-.105,.53,-.107,0,.104)
  wing.closePath()
  const casting=new ExtrudeGeometry(wing,{depth:1,bevelEnabled:false,curveSegments:8})
  const points=Array.from({length:21},(_,i)=>{
    const t=i/10-1
    return [t*span,arch(t),.245]
  })
  pipe(g,ink,.046,points,20)
  pipe(g,gold,.021,points.map(([x,y])=>[x,y,.281]),20)
  for(const k of [-1,1]){
    for(const [c,z,h] of [[gold,.171,1],[cafe?red:teal,.195,.63]]){
      const side=part(g,casting,c,0,0,z,span,h,.122)
      if(k<0){side.rotation.y=PI;side.position.z+=.122}
    }
    coin(g,ink,k*span,.034,.252,.148,.134)
    coin(g,gold,k*span,.034,.333,.109,.061)
    coin(g,cafe?teal:red,k*span,.034,.378,.063,.047)
    for(let i=1;i<5;i++){
      const t=i/6
      part(g,gem,cream,k*span*t,-.153*sin(t*2.59)+.034,.326,.047,.038,.014)
    }
    for(const t of [.421,.653,.835]){
      const x=k*span*t
      strut(g,[x,-.099,.235],[x,arch(t),.235],.017,brass)
    }
  }
  return bake(g,metal)
}

function counterweight(){
  const g=new Group()
  coin(g,ink,0,0,0,.143,.117)
  coin(g,gold,0,0,.065,.117,.039)
  part(g,gem,pink,0,0,.123,.089,.105,.089)
  part(g,gem,white,-.018,.031,.172,.021,.032,.014)
  return bake(g,metal)
}

function cup(g){
  stem(g,cream,0,.089,0,.177,.043)
  stem(g,teal,0,.209,0,.143,.204)
  ring(g,cream,.159,.221,.012,.067,.025)
  stem(g,gold,0,.312,0,.165,.041)
  stem(g,brass,0,.336,0,.121,.015)
  part(g,gem,cream,0,.199,.146,.063,.081,.016)
  for(const i of [-1,1])pipe(g,white,.012,[[i*.045,.335,0],[i*.045-.029,.418,0],[i*.045,.497,0]],6)
}

function comet(g){
  for(const k of [-1,0,1]){
    pipe(g,k?gold:pink,k?.034:.057,[[0,.173,.033],[-.129+k*.052,.255,.026],
      [-.097+k*.051,.354,.023],[.093+k*.07,.441,.014]],7)
  }
  oval(g,red,0,.221,.035,.158,.163,.139)
  oval(g,gold,.012,.215,.104,.127,.126,.089)
  part(g,gem,cream,.018,.214,.191,.068,.089,.017)
}

function parcel(g){
  box(g,red,0,.212,0,.512,.301,.297)
  box(g,pink,0,.358,0,.534,.067,.313)
  box(g,gold,0,.233,0,.076,.326,.324)
  box(g,cream,-.124,.246,.152,.16,.091,.014)
  for(const x of [-.172,-.145,-.107,-.078])box(g,ink,x,.247,.164,.014,.058,.014)
}

function weights(g){
  for(const k of [-1,1]){
    const x=k*.134,h=k<0?.22:.136
    stem(g,brass,x,.075+h/2,0,.125,h)
    for(const y of [.086,h+.065])stem(g,gold,x,y,0,.132,.038)
    ring(g,gold,x,h+.128,0,.048,.024)
    part(g,gem,cream,x,.068+h/2,.118,.041,h*.287,.028)
  }
}

function pan(cafe,k){
  const g=new Group(),tray=new Group()
  tray.position.y=cafe?-.759:-.99
  tray.scale.z=cafe?.812:.567
  g.add(tray)
  const r=cafe?.332:.459
  for(const s of [-1,1]){
    const x=s*(r-.041)
    strut(g,[s*.035,-.03,-.045],[x,tray.position.y+.502,-.045],.018,gold)
    strut(g,[x,tray.position.y+.503,-.045],[x,tray.position.y,-.045],.018,cafe?ink:cream)
    part(tray,gem,gold,x,.502,-.045,.051,.086,.049)
  }
  stem(tray,ink,0,-.013,0,r,.092)
  stem(tray,gold,0,.043,0,r+.008,.049)
  stem(tray,teal,0,-.076,0,r*.781,.053)
  part(tray,gem,mint,0,-.115,0,.072,.094,.072)
  if(cafe)(k<0?cup:comet)(tray)
  else (k<0?parcel:weights)(tray)
  return bake(g,metal)
}

function gimbrel(scene,cafe){
  const g=new Group(),span=cafe?1.843:3.516
  body(g,cafe)
  const mount=bake(g,metal),beam=shoulder(span,cafe),stone=counterweight()
  mount.name=cafe?'Comet Café Gimbrel':'Receiving Gimbrel'
  beam.name='Beam'
  stone.name='Counterweight'
  mount.rotation.y=cafe?PI:-PI/2
  if(cafe)mount.position.set(-44.7,3.963,15.1)
  else mount.position.set(-30.244,4.115,31.5)
  mount.add(beam)
  beam.add(stone)
  const pans=[-1,1].map(k=>{
    const basket=pan(cafe,k)
    basket.name=cafe?(k<0?'Tea':'Comet'):(k<0?'Parcel':'Weights')
    basket.position.set(k*span,.034,.285)
    beam.add(basket)
    return basket
  })
  scene.add(mount)
  // Both mechanisms stay behind the counter edge even at full travel.
  const bounds=cafe?
    {min:{x:-47,y:2.71,z:14.43},max:{x:-42.38,y:4.62,z:15.25}}:
    {min:{x:-31,y:2.42,z:27.27},max:{x:-30.13,y:4.77,z:35.73}}
  function pose(time){
    const phase=time*2*PI/(cafe?13.2:10.8)+.46
    // The hanging baskets counter-rotate to keep the cup and package
    // level. The stone crosses the top a quarter beat ahead of the beam.
    const angle=(cafe?.096:.069)*sin(phase)
    beam.rotation.z=angle
    for(const basket of pans)basket.rotation.z=-angle
    const t=.853*cos(phase)
    stone.position.set(t*span,arch(t),.325)
  }
  pose(0) // The Explore menu paints the room before the first frame.
  return (p,time,reduced)=>{
    // The café has a solid rear wall at z=15.4. The scales are
    // behind the stock gate, out of sight from the sidewalk.
    mount.visible=p.y<5.3&&(cafe?p.z<15.5:p.z>0)&&!hiddenByBuilding(p,bounds)
    if(mount.visible)pose(reduced?0:time)
  }
}

export function crewBalance(scene){
  const clock=gimbrel(scene,true),scale=gimbrel(scene,false)
  return (p,time,reduced=false)=>{
    clock(p,time,reduced)
    scale(p,time,reduced)
  }
}
