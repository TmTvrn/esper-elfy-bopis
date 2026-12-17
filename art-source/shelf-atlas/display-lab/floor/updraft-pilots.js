// Wingman. The blister badges and the pilot seats use the same two
// castings. Each rider has its own path through the over-and-under loop.
import {Group,Path,Shape,TorusGeometry} from 'three'
import {bake,part,strut} from './wonder.js'
import {badge} from './updraft-art.js'
import {centers} from './updraft-feature.js'
import {
  ball,blue,box,chrome,coal,cream,cyl,gold,group,ink,mold,orange,pin,pipe,
  pip,put,red,relief,smooth,steel,tau
} from './updraft-parts.js'

const ivory=0xf5d8a5,copper=0xb55918,suit=0x111426
const sight=new TorusGeometry(16,2.5,5,16)
function jacket(g,dusk){
  const c=dusk?suit:blue
  part(g,ball,c,0,36,0,71,43,42)
  part(g,cyl,ink,0,5,0,67,10,39)
  for(const s of [-1,1]){
    part(g,ball,c,s*51,35,3,31,34,35).rotation.z=s*.39
    part(g,ball,dusk?steel:ivory,s*24,59,21,39,14,16).rotation.z=s*.57
    part(g,box,orange,s*46,40,38,21,6,4).rotation.z=s*.46
  }
  part(g,box,steel,0,22,41,4,35,5)
  part(g,box,chrome,0,34,44,6,9,4)
  part(g,cyl,orange,0,64,0,39,10,35)
}

function scout(){
  const g=new Group()
  jacket(g,false)
  for(let i=0;i<4;i++){
    const x=-i*2,y=73+i*12,r=25-i*1.2
    part(g,cyl,ivory,x,y,1,r,14,r)
    part(g,cyl,cream,x,y-5,1,r+1,4,r+1)
    part(g,pip,copper,x+12,y+2,r-3,2)
  }
  const head=group(g,-9,138,5)
  head.rotation.z=.19
  // One curved sight bar. The brass flight goggles sit above the three
  // optics so the last lid can wink independently of the dark glass.
  const s=new Shape()
  s.moveTo(-80,25)
  s.quadraticCurveTo(0,14,80,25)
  s.bezierCurveTo(103,27,107,-10,79,-15)
  s.quadraticCurveTo(0,-36,-79,-15)
  s.bezierCurveTo(-107,-10,-103,27,-80,25)
  part(head,relief(s,29,3),ivory,0,0,0)
  for(const k of [-1,1])for(const x of [74,83])
    part(head,ball,red,k*x,5,1,4,21,19).rotation.z=-k*.13
  for(let j=-1;j<=1;j++){
    const x=j*47,y=j?1:-4
    part(head,pin,copper,x,y,18,21,21,5)
    part(head,ball,cream,x,y,22,18,17,10)
    if(j<1){
      part(head,ball,copper,x+4,y+1,29,12,13,6)
      part(head,ball,ink,x+5,y+2,33,8,10,4)
      part(head,pip,0xfffef2,x+8,y+7,36,3)
    }else{
      part(head,pipe([[-12,-2,0],[0,5,3],[12,-1,0]],2.4,9),ink,x,y,30)
    }
    part(head,box,copper,x,23,1,18,19,12)
    const lens=group(head,x,34+j*j*3,7)
    lens.rotation.x=-.69
    part(lens,pin,ink,0,0,0,19,19,10)
    part(lens,sight,copper,0,0,6)
    part(lens,ball,0x572744,0,0,6,15,15,5)
    part(lens,ball,gold,-5,5,10,6,2,1).rotation.z=.33
  }
  for(const side of [-1,1]){
    const arm=group(g,side*18,25,side<0?45:66)
    arm.rotation.z=side*.29
    part(arm,ball,blue,side*11,0,0,36,16,12)
    part(arm,ball,chrome,-side*15,0,0,8,15,13)
    part(arm,ball,cream,-side*27,0,0,13,12,10)
    for(let j=-1;j<=1;j++)part(arm,ball,ivory,-side*31,j*6,7,9,4,5)
  }
  return bake(g).geometry
}

function ace(){
  const g=new Group()
  jacket(g,true)
  const head=group(g,-16,118,1)
  head.rotation.z=-.09
  const hood=new Shape(),window=new Path()
  hood.moveTo(-70,-22)
  hood.lineTo(-17,61)
  hood.quadraticCurveTo(0,83,17,61)
  hood.lineTo(70,-22)
  hood.quadraticCurveTo(86,-55,49,-55)
  hood.lineTo(-49,-55)
  hood.quadraticCurveTo(-86,-55,-70,-22)
  window.moveTo(-46,-17)
  window.quadraticCurveTo(0,62,46,-17)
  window.quadraticCurveTo(0,-37,-46,-17)
  hood.holes.push(window)
  part(head,relief(hood,44,5),suit,0,0,0)
  const arc=[[-45,22,25],[-15,50,29],[0,54,30],[15,50,29],[45,22,25]]
  part(head,pipe(arc,8),chrome,0,0,1)
  part(head,pipe(arc,3),steel,0,-7,0)
  for(const s of [-1,1]){
    part(head,ball,chrome,s*45,22,26,8)
    part(head,pip,steel,s*45,22,33,3)
  }
  // A concave blue diaphragm is stretched on three pins in the hood.
  const sail=new Shape()
  sail.moveTo(0,37)
  sail.quadraticCurveTo(0,7,46,-16)
  sail.quadraticCurveTo(0,-38,-46,-16)
  sail.quadraticCurveTo(0,7,0,37)
  part(head,relief(sail,5,2),0x167dfa,0,0,20)
  for(const [x,y] of [[0,37],[-46,-16],[46,-16]])part(head,pip,chrome,x,y,25,4)
  part(head,ball,orange,0,-6,25,22,20,7)
  part(head,ball,gold,0,-2,27,21,16,6)
  for(const s of [-1,1])part(head,pipe([[-6,0,0],[0,4,1],[6,0,0]],2,8),ink,s*10,-1,32)
  part(head,ball,0x5e1420,0,-12,32,9,8,3)
  part(head,ball,0xff4763,1,-16,34,6,4,1)
  for(let i=0;i<2;i++){
    const x=66+31*i,y=127-i*25
    strut(g,[63,41,9],[x,y,25],7,steel)
    const wrist=group(g,x,y,25)
    wrist.rotation.z=-.18-.51*i
    for(let j=0;j<3;j++)part(wrist,cyl,j===1?orange:chrome,0,-23+j*5,0,10,4,10)
    part(wrist,ball,ink,0,0,0,13,16,12)
    for(const s of [-1,1])part(wrist,ball,coal,7*s,19,1,6,18,6).rotation.z=-s*.26
  }
  return bake(g).geometry
}

export function casts(){return [scout(),ace()]}

function rail(a){
  return [194*Math.cos(a),176+57*Math.sin(2*a),1455+81*Math.sin(a)]
}
export function wingman({root,mat,art,bus,reduced,posed},models){
  const room=group(root,centers[3])
  const g=new Group()
  const curve=Array.from({length:48},(_,i)=>rail(tau*i/48))
  for(const [y,r,c] of [[-7,12,blue],[4,7,chrome],[11,3,orange]])
    part(g,pipe(curve,r,64,true),c,0,y,0)
  for(const s of [-1,1]){
    part(g,box,blue,s*194,84,1452,22,168,22)
    part(g,box,chrome,s*194,73,1465,8,140,5)
  }
  part(g,box,ink,0,9,1450,520,18,241)
  part(g,box,blue,0,15,1450,531,6,251)
  part(g,box,ink,0,62,1565,182,90,17)
  mold(room,g,mat,'Wingman • flight track')
  put(room,badge(3,0,62,1575,165),art,'Wingman • badge')
  const seats=models.map((geo,i)=>{
    const seat=group(room)
    put(seat,geo,mat,i?'Wingman • Ace':'Wingman • Scout',0,8,0)
    const pin=new Group()
    part(pin,cyl,ink,0,1,0,77,15,49)
    part(pin,cyl,i?orange:blue,0,6,0,78,5,50)
    part(pin,cyl,steel,0,-32,0,10,53,10)
    part(pin,cyl,chrome,0,-44,0,13,10,13)
    mold(seat,pin,mat,'Wingman • mount')
    return seat
  })
  let clock=0,start=-5,angle=0,from=0,target=0,swap=false
  function tick(t){
    clock=t
    const f=posed||reduced?1:smooth((t-start)/1.9)
    angle=from+(target-from)*f
    for(const [i,seat] of seats.entries()){
      const a=angle+(i?0:Math.PI)
      seat.position.set(...rail(a))
      seat.position.y+=69
      seat.rotation.z=-.1*Math.sin(a)
      seat.rotation.y=.11*Math.cos(a)
    }
  }
  tick(0)
  function tap(){
    swap=!swap
    from=angle%tau
    target=swap?Math.PI:from>Math.PI/2?tau:0
    start=clock
    tick(clock)
    bus.emit('sound',[[8,0,.4,.12,760],[15,.23,.35,.15,1650],[23,.59,.59,.14,2890],[20,1,.5,.13,1650]])
  }
  return {tap,tick,label:()=>swap?'Complete the loop':'Loop the Wingman pilots'}
}
