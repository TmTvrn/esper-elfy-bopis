// A wheel-free hover scooter. Three concentric blue rings sit under each
// pad. Their reflections stay on the plinth as the machine leaves it.
import {Group,Mesh,PlaneGeometry,Shape,Vector3} from 'three'
import {strut} from './wonder.js'
import {beam,box,disc,hoop,ink,merge,panel,post,rounded,steel,step} from './gearbench-parts.js'

const navy=0x121734,black=0x0a0f20,cobalt=0x1147d0,sky=0x3199ff,ice=0xdde6ff
const orange=0xff6119,alloy=0x52657d,track=0x182962
const {PI,sin}=Math
function shell(frame){
  const foot=new Shape()
  foot.moveTo(-272,8)
  foot.bezierCurveTo(-260,57,-197,59,-158,59)
  foot.bezierCurveTo(-139,59,-154,22,-88,22)
  foot.lineTo(183,22)
  foot.bezierCurveTo(235,22,231,68,257,75)
  foot.lineTo(269,62)
  foot.quadraticCurveTo(255,11,238,0)
  foot.lineTo(-241,0)
  foot.closePath()
  panel(frame,alloy,foot,0,106,6)
  for(const k of [-1,1]){
    panel(frame,black,foot,k*53,6,2)
    for(const [x,y,u,v] of [[-166,53,-147,31],[-147,31,-123,18],[-123,18,207,18],
      [207,18,235,32],[235,32,253,64]]){
      beam(frame,orange,x,y,u,v,k*57,5,3)
    }
    for(const x of [-206,192])disc(frame,steel,x,8,k*56,4,4)
    rounded(frame,alloy,-234,28,k*54,60,18,8,3)
    beam(frame,sky,-255,28,-211,28,k*59,7,3)
  }
  rounded(frame,ink,43,24,0,290,13,95,5)
  for(let j=0;j<15;j++)box(frame,alloy,43+(j-7)*18,31,0,5,3,84)
}
function pad(frame,lights,x){
  post(frame,alloy,x,-4,0,75,22)
  post(frame,ink,x,-14,0,72,14)
  post(frame,steel,x,-22,0,23,6)
  for(const r of [33,49,66])hoop(lights,cobalt,x,-22,0,r,5).rotation.x=-PI/2
  post(lights,cobalt,x,-8,0,76,7)
  for(const s of [-1,1])box(frame,ice,x,-8,s*75,17,4,3)
}
function bars(g,lights){
  // Main stem, orange pinstripe, grip stops and lamp. The beam is paired
  // with a slimmer highlight down the shopper's side of the silver shroud.
  const stem=(x,y,z,r,c)=>strut(g,[x-160,y+43,z],[x-91,y+338,z],r,c)
  stem(0,0,0,22,alloy)
  stem(0,0,10,18,navy)
  stem(0,0,27,4,orange)
  stem(-14,0,14,3,steel)
  strut(g,[-159,49,0],[-149,91,0],27,black)
  strut(g,[-104,287,0],[-92,340,0],25,cobalt)
  rounded(g,ink,-91,338,0,55,58,80,9)
  rounded(g,steel,-115,339,0,25,46,72,7)
  rounded(lights,ice,-127,339,0,9,31,57,4)
  rounded(lights,ice,-110,340,38,33,24,5,2)
  disc(g,ink,-91,338,0,13,241)
  for(const k of [-1,1]){
    disc(g,cobalt,-91,338,k*93,19,76)
    for(let j=0;j<7;j++)disc(g,sky,-91,338,k*(64+9*j),20,3)
    disc(g,steel,-91,338,k*55,23,6)
    disc(g,navy,-91,338,k*130,22,8)
    disc(g,cobalt,-91,338,k*135,16,3)
  }
}
// The shelf and the miniature circuit use the same mould. Each has
// its own paint so charging a pad never lights another machine.
export function scooterModel(){
  const frame=new Group(),light=new Group()
  shell(frame);bars(frame,light)
  rounded(frame,ink,-261,28,0,13,24,88,4).rotation.z=-.527
  rounded(light,ice,-267,31,0,7,15,73,3).rotation.z=-.527
  for(const x of [-185,185])pad(frame,light,x)
  const machine=merge('Hover scooter',frame,55),rings=merge('Lift pads and lamp',light,65)
  return {machine,rings}
}

export function hover(badge,turn){
  const root=new Group(),stand=new Group(),car=new Group()
  rounded(stand,track,0,8,0,737,16,352,6)
  rounded(stand,cobalt,0,15,0,723,5,340,2)
  rounded(stand,navy,0,19,0,705,5,331,2)
  for(const k of [-1,1])for(let j=0;j<4;j++)box(stand,sky,k*325,23,j*69-104,17,3,33)
  rounded(stand,black,0,263,-171,718,476,16,6)
  // A second impression sits below the signature. This cut uses the
  // same ink as the bank overhead, with no rider or stadium in front.
  const inset=new Mesh(new PlaneGeometry(648,324),turn.ink)
  inset.name='Kickturn inset'
  inset.position.set(0,229,-158)
  for(const s of [-1,1]){
    box(stand,alloy,s*328,229,-159,6,340,7)
    box(stand,s>0?sky:orange,0,229+s*168,-159,661,6,7)
  }
  const mark=badge('zoom',321,75)
  mark.position.set(153,446,-158)
  const {machine,rings}=scooterModel()
  const floor=new Group(),reflection=new Group()
  const shadow=disc(floor,black,0,23,0,1,2)
  shadow.scale.set(286,74,2)
  shadow.rotation.x=-PI/2
  for(const x of [-185,185]){
    post(reflection,cobalt,x,25,0,73,2)
    post(reflection,track,x,26,0,57,2)
    hoop(reflection,sky,x,28,0,47,4).rotation.x=-PI/2
    post(reflection,cobalt,x,28,0,32,2)
  }
  const marks=merge('Pad reflections',reflection,55)
  const trackShadow=merge('Scooter shadow',floor,17)
  car.name='Zoomkin lift'
  const body=new Group(),edge=new Vector3(185,-22,-66),point=new Vector3()
  body.name='Zoomkin bank'
  body.add(machine,rings)
  car.add(body)
  root.add(merge('Zoomkin plinth',stand,38),mark,inset,trackShadow,marks,car)
  function pose(t){
    const lit=step(.023,.244,t),lift=step(.179,.887,t)
    const float=sin(PI*step(.421,1,t))
    // First lift both pads clear, then roll about the long axis and
    // pitch down into the corner above. The plinth stays horizontal.
    const lean=step(.327,.932,t)
    car.rotation.y=.325+.07*lift
    body.rotation.set(-.177*lean,0,-.124*lean)
    // Regulate the lift at the low edge of the rear induction ring.
    // The high side can rise without reducing clearance on the low one.
    body.position.y=edge.y-point.copy(edge).applyQuaternion(body.quaternion).y
    // Carry the reflected circles forward by the same 18 mm as the
    // stem tips back. The far grip clears the plaque behind the plinth.
    car.position.z=marks.position.z=trackShadow.position.z=18*lean
    turn.pose(lean,t)
    car.position.y=77+65*lift+9*float
    trackShadow.rotation.y=marks.rotation.y=car.rotation.y
    trackShadow.scale.z=.86+.16*lift
    rings.material.emissive.setHex(cobalt).multiplyScalar(.2+.97*lit)
    marks.material.emissive.setHex(cobalt).multiplyScalar(.069+.642*lit)
  }
  pose(0)
  return {root,pose}
}
