// A triptych built into the timbers of the greenhouse gable. The two
// outer panels return towards the aisle without stretching the artwork.
import {Group,LatheGeometry,Vector2} from 'three'
import {box,disc,merge,post} from './gearbench-parts.js'
import {wire} from './sproutlab-parts.js'
import {part,strut} from './wonder.js'
import {panorama} from './three-trails-art.js'

const {PI,sin,cos,abs,sign}=Math
const pine=0x063c38,emerald=0x008974,bark=0x743120,copper=0xce6826
const saffron=0xff8c0a,honey=0xffc235,citron=0xcbec36,glint=0xfff3a0
const turn=.4
function fold(x,y){
  const wing=Math.max(abs(x)-1200,0)
  return [x+sign(x)*wing*(cos(turn)-1),y,wing*sin(turn)]
}
function timber(sheet,center,w){
  const plank=new Group()
  plank.position.set(...fold(center,0))
  plank.rotation.y=-sign(center)*turn
  sheet.add(plank)
  box(plank,bark,0,0,-58,w+12,1910,99)
  for(const s of [-1,1]){
    box(plank,pine,0,928*s,-12,w+9,63,109)
    box(plank,honey,0,910*s,48,w+10,18,15)
    box(plank,copper,0,942*s,47,w+10,26,12)
    if(center)continue
    post(plank,copper,s*1200,0,0,10,1816)
    for(const y of [-728,0,728])post(plank,honey,s*1200,y,2,17,118)
  }
  if(!center)return
  const s=sign(center)
  box(plank,pine,s*328,0,-19,64,1904,103)
  box(plank,honey,s*315,0,38,17,1886,19)
  for(const y of [-923,923])disc(plank,copper,s*323,y,53,41,18)
}

// Split the low lamp across its equator. A real spring spans the
// two shells. The other lamps show the same cage snapped shut.
function lamp(frame,x,y,z,scale,open){
  const lamp=new Group()
  lamp.position.set(x,y,z)
  lamp.scale.setScalar(scale)
  frame.add(lamp)
  const r=159,lip=open?87:0
  for(const s of [-1,1]){
    const profile=[[0,-9],[r,-9],[r,0],[149,56],[108,113],[39,164],[0,168]]
    const curve=profile.map(([x,y])=>new Vector2(x,s*(y+lip)))
    if(s<0)curve.reverse()
    part(lamp,new LatheGeometry(curve,16),open?glint:honey,0,0,0)
    post(lamp,open?emerald:copper,0,s*lip,0,163,17)
    for(let j=0;j<8;j++){
      const a=j*PI/4
      const ribs=[[162,0,0],[154,53,.31],[108,116,.14],[36,166,0]]
      wire(lamp,open?pine:bark,10,ribs.map(([r,h,d])=>
        [r*sin(a+s*d),s*(lip+h),r*cos(a+s*d)]),5)
    }
    post(lamp,copper,0,s*(174+lip),0,45,37)
    post(lamp,citron,0,s*(159+lip),0,52,12)
  }
  if(open){
    const coil=Array.from({length:39},(_,i)=>{
      const t=i/38,a=5*PI*t
      return [66*cos(a),89-178*t,66*sin(a)]
    })
    wire(lamp,saffron,15,coil,42)
  }
}

export function lanternDelta(){
  const root=new Group(),frame=new Group(),sheet=new Group()
  const print=panorama('lantern-delta',3600,fold,6)
  sheet.rotation.x=.916
  sheet.position.set(-60,6760,1640)
  frame.add(sheet)
  print.rotation.copy(sheet.rotation)
  print.position.copy(sheet.position)
  timber(sheet,0,2400)
  for(const s of [-1,1]){
    timber(sheet,1500*s,600)
    const x=1810*s-60
    strut(frame,[x,4960,850],[x,6130,1130],73,bark)
    strut(frame,[x,5840,1060],[x,7260,2470],56,copper)
    wire(frame,copper,34,[[x,5920,1100],[x+s*230,6160,1280],
      [x+s*369,6135,1420],[x+s*377,5901,1440]],9)
    lamp(frame,x+s*377,5740,1440,.91,false)
  }
  wire(frame,copper,28,[[-1170,6210,929],[-950,6340,1320],
    [-830,6410,1620],[-783,6290,1730]],10)
  lamp(frame,-783,6070,1730,.82,true)
  root.add(merge('Little Wild • three seed lamps',frame,22),print)
  root.scale.setScalar(.001)
  return root
}
