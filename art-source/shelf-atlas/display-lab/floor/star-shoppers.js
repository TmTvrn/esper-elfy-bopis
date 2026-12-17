// Owl Post customers ride in small shopping carts. All measurements below
// are in centimetres until the parts are baked. +Z is forward.
import {
  BoxGeometry, CylinderGeometry, Group, MeshBasicMaterial, OctahedronGeometry,
  SphereGeometry, Vector3
} from 'three'
import { bake, part } from './wonder.js'

const sides=[-1,1], {sin,cos,PI}=Math
const ink=0x221838, tire=0x2a2349, plum=0x532987, violet=0x8550dc
const brass=0xd7762c, gold=0xffbe40, cream=0xfff2bc, white=0xfffcf4
const aqua=0x73ffe7, coral=0xff6173, rose=0xd5305d, navy=0x163864
const cube=new BoxGeometry(), gem=new OctahedronGeometry()
const bulb=new SphereGeometry(1,12,8), bead=new SphereGeometry(1,8,5)
const button=new SphereGeometry(1,6,4), oval=new SphereGeometry(1,10,6)
const pipe=new CylinderGeometry(1,1,1,6)
const disk=new CylinderGeometry(1,1,1,16).rotateX(PI/2)
const hub=new CylinderGeometry(1,1,1,12).rotateZ(PI/2)
// A 24-sided tire keeps the entire rotation within a millimetre of the floor.
const tread=new CylinderGeometry(1,1,1,24).rotateZ(PI/2)
const up=new Vector3(0,1,0)
const material=new MeshBasicMaterial({vertexColors:true})

function bar(g,c,a,b,r){
  const p=new Vector3(...a), q=new Vector3(...b), m=p.clone().lerp(q,.5)
  part(g,pipe,c,m.x,m.y,m.z,r,p.distanceTo(q),r).quaternion.setFromUnitVectors(up,q.sub(p).normalize())
}

function star(g,x,y,z,s,c){
  part(g,gem,c,x,y,z,s,.32*s,.22*s)
  part(g,gem,c,x,y,z,.36*s,1.2*s,.31*s)
}

function bakePart(g,name){
  const mesh=bake(g,material)
  mesh.geometry.scale(.01,.01,.01)
  mesh.name=name
  return mesh
}

const radius=11.6
function wheelset(){
  const g=new Group()
  part(g,hub,ink,0,0,0,49,3,3)
  for(const s of sides){
    part(g,tread,tire,26*s,0,0,8,radius,radius)
    part(g,hub,brass,30*s,0,0,1.1,9.7,9.7)
    part(g,hub,gold,30.6*s,0,0,.8,8.7,8.7)
    part(g,hub,plum,31.1*s,0,0,.4,7,7)
    for(let i=0;i<3;i++){
      const a=i*2*PI/3
      part(g,gem,i?gold:cream,31.5*s,4*cos(a),4*sin(a),1,3,1.5).rotation.x=a
    }
    part(g,hub,gold,32*s,0,0,1.8,2.8,2.8)
  }
  return bakePart(g,'Wheels')
}

function basket(g,accent){
  // Elliptical fenders, driver footboard, and a punched ticket on the back.
  part(g,cube,ink,0,17,0,43,8,92)
  part(g,cube,plum,0,22,0,43,7,102)
  for(const s of sides){
    part(g,cube,gold,s*21,21.5,0,1.8,4,99)
    for(const z of [-34,34]){
      part(g,bead,plum,s*25.5,27.8,z,7.8,3.6,17)
      part(g,cube,gold,s*25.5,27.8,z,15,1.3,28)
    }
    part(g,cube,plum,25*s,25,0,10,5,31)
    part(g,cube,accent,25*s,28,0,10,1.5,25)
  }
  part(g,oval,plum,0,32,-30,24,12,25)
  part(g,oval,ink,0,51,-46,24,26,6)
  part(g,disk,accent,0,51,-50,22,23,4)
  part(g,disk,plum,0,51,-52,20,21,2.5)
  part(g,disk,gold,0,53,-54,11,11,2)
  part(g,disk,ink,0,53,-55,9,9,1)
  star(g,0,53,-56,6.5,cream)
  // Tapered front bin and the open rail above. The gift is visible
  // through the wire cage from cart height as well as from the balcony.
  part(g,cube,plum,0,34,32,45,16,43)
  for(const y of [30,41])part(g,cube,gold,0,y,32,46,2,44)
  part(g,cube,violet,0,37,32,45.5,5,43.5)
  for(const s of sides){
    const x=s*25
    bar(g,brass,[x,61,10],[x,61,56],2)
    bar(g,gold,[x,62,10],[x,62,56],1.6)
    for(let i=0;i<=3;i++)bar(g,gold,[23.4*s,41,12+i*13],[x,61,10+i*15],1.1)
    // Headlamp and glowing tail light.
    part(g,disk,brass,s*16,35,54,5.6,5.6,3)
    part(g,bead,cream,s*16,35,55,4.6,4.6,3)
    part(g,disk,coral,s*13,22,-51,3.5,2.6,2)
    bar(g,brass,[x,27,-5],[x,66,3],1.7)
    bar(g,gold,[x,66,3],[x,61,10],1.7)
    part(g,button,accent,x,66,3,3)
  }
  for(const x of [-15,-7.5,0,7.5,15])bar(g,gold,[x,41,53],[x,61,56],1.1)
  for(const z of [10,56]){
    bar(g,brass,[-25,61,z],[25,61,z],2)
    bar(g,gold,[-25,62,z],[25,62,z],1.6)
    for(const s of sides)part(g,button,gold,25*s,62,z,2.2)
  }
  part(g,disk,ink,0,51,56,9,9,2)
  part(g,disk,accent,0,51,57,8,8,1.2)
  star(g,0,51,58,5.5,cream)
  bar(g,ink,[-25,66,3],[25,66,3],2.4)
}

function parcel(g,c,ribbon,x,y,z,size){
  const a=size
  part(g,cube,c,x,y,z,2*a,1.68*a,1.82*a)
  part(g,cube,c,x,y+.8*a,z,2.1*a,.35*a,1.92*a)
  part(g,cube,ribbon,x,y+.08*a,z,.36*a,1.84*a,1.96*a)
  part(g,cube,ribbon,x,y+.08*a,z,2.13*a,1.84*a,.36*a)
  for(const s of sides){
    const loop=part(g,button,ribbon,x+s*.46*a,y+1.2*a,z,.59*a,.25*a,.32*a)
    loop.rotation.z=s*.44
  }
  part(g,button,ribbon,x,y+a*1.13,z,.29*a)
}

function driver(g,coat,skin){
  part(g,oval,coat,0,64,-25,21,26,18)
  for(const s of sides){
    // Boots rest on the footboard. Paws grip the same bar as the bin.
    part(g,button,ink,11*s,44,-14,8,10,11)
    part(g,button,ink,11*s,35,-8,8,11,8)
    part(g,button,coat,11*s,32,-5,8,7,11)
    part(g,button,brass,11*s,28,-5,8,3,11)
    part(g,button,coat,17*s,69,-19,8.5,10,9)
    bar(g,coat,[17*s,69,-20],[21*s,60,-11],7)
    part(g,button,coat,21*s,60,-11,7)
    bar(g,coat,[21*s,60,-11],[19*s,65,-1],6)
    part(g,button,gold,19.5*s,64.2,-2,6.3,6,4)
    part(g,bead,skin,19*s,67,3,6.3,6.1,6.6)
    part(g,button,skin,15*s,68,5,3.7)
  }
}

function eye(g,x,y,z,w,h,color=ink){
  part(g,bulb,color,x,y,z,w,h,3)
  part(g,button,white,x-w*.27,y+h*.37,z+2.7,w*.31,w*.32,.88)
  part(g,button,aqua,x+w*.28,y-h*.4,z+2.7,w*.16,w*.16,.6)
}

function moonRabbit(g,head){
  const fur=0xffe3ad, pink=0xff978b
  driver(g,0x6853c3,fur)
  parcel(g,aqua,rose,15.6,47,26,6)
  part(g,oval,cream,0,64,-11,12,16,6)
  // A loose red neckerchief and a star clasp.
  part(g,oval,rose,0,84,-25,23,7.6,20)
  part(g,oval,coral,0,88,-25,22,5,20)
  part(g,button,rose,-17,79,-11,5,12,5).rotation.z=-.59
  part(g,button,rose,0,83,-5.8,5.5,5.5,2.5)
  star(g,0,83,-3.4,6,gold)
  for(const s of sides){
    // Shorter ear folds back. Each pink inset follows its outer ear.
    const ear=new Group()
    ear.position.set(s*11,13,0)
    ear.rotation.set(s===1?-.45:-.1,0,-s*.25)
    head.add(ear)
    part(ear,bulb,fur,0,15,0,8.4,21,6)
    part(ear,bulb,pink,0,17,2.5,5.4,16,4.1)
    part(ear,bead,cream,-.8,20,5.25,1.9,10,1.05)
  }
  part(head,bulb,fur,0,0,0,25,21,21)
  for(const s of sides){
    part(head,bulb,fur,11*s,-5,5,15.8,12,15)
    part(head,bead,pink,17*s,-6,18,5.1,2.6,1.6)
    eye(head,s*10,2,19,4.7,6.6)
    part(head,bead,brass,s*10,10,16,4,1.2,1.35).rotation.z=-s*.2
  }
  part(head,bulb,ink,0,-11,19,4,4.5,1.6)
  part(head,cube,white,0,-10,21,4.3,4.6,1.3)
  for(const s of sides)part(head,bulb,white,4.3*s,-7,19.4,6.3,4.6,3.3)
  part(head,bead,rose,0,-4,22,3.3,2.4,2)
  star(head,0,12,17,4,gold)
}

function puddlePilot(g,head){
  const skin=0x2bd6a3, moss=0x088271, lemon=0xffd74a
  driver(g,lemon,skin)
  parcel(g,rose,lemon,-15.6,47,26,6)
  // Yellow rain slicker and a rolled hood with two drawstrings.
  part(g,oval,brass,0,79,-27,24,9,22)
  part(g,oval,lemon,0,81,-26,24,8,22)
  for(const s of sides){
    bar(g,cream,[s*9,80,-7],[s*7,68,-7],1)
    part(g,button,coral,s*7,68,-7,2)
  }
  part(head,bulb,skin,0,-2,0,28,20,21)
  part(head,bulb,0xbaf9b8,0,-10,4,24,12,18)
  part(head,bulb,moss,0,6,-3,28.7,5,20.3)
  // Twin porthole goggles. The rims sit in raised eye sockets.
  for(const s of sides){
    const x=s*13
    part(head,bulb,skin,x,12,4,15.8,16,16)
    part(head,disk,navy,x,12,15,13.8,13.8,8)
    part(head,disk,gold,x,12,19,13.3,13.3,4)
    part(head,disk,navy,x,12,21,11.6,11.6,2)
    part(head,disk,aqua,x,12,22,10.5,10.5,1.4)
    eye(head,x,12,22,6.9,8)
    part(head,bead,cream,x-5,18,23,3.4,1,1).rotation.z=.6
    part(head,bead,gold,x*1.98,6,10,3)
    part(head,bead,coral,19*s,-4,16,5,2.5,2)
    part(head,bead,moss,3*s,-.1,21.1,1,1.4,.8)
    bar(head,ink,[s*8,-10.5,21.05],[s*14,-8.5,18.7],1.15)
    part(head,bead,ink,14*s,-8.5,18.7,1.15)
    for(let i=0;i<3;i++)part(head,bead,cream,s*(21+2*i),-i*.85,14-2*i,1)
  }
  part(head,bulb,ink,0,-10.5,21,9.7,1.65,1.7)
  part(head,bead,coral,0,-12.1,21,3.8,2.3,1.9)
  part(head,cube,gold,0,12,20,6,3,2)
}

function antenna(head,s,dx,dy){
  const start=[s*7,14,0], bend=[s*10,14+dy*.67,2], tip=[dx*s,14+dy,2]
  bar(head,ink,start,bend,1.7)
  bar(head,ink,bend,tip,1.6)
  part(head,bead,gold,...tip,3.6,5,3.6).rotation.z=-s*.43
  part(head,bead,cream,dx*s,16+dy,4,1.8)
}

function mothFamily(g,head){
  const fur=0x494486, mint=0x4cdec5, saffron=0xff9d37
  driver(g,navy,fur)
  // Narrow, folded wings fan around the seat. Each reverse bears the
  // same eyespot the baby has between its antennae.
  for(const s of sides){
    for(const upper of [false,true]){
      const a=s*(upper?-.26:.33), y=upper?92:68
      part(g,disk,ink,s*20,y,-41,12,upper?24:18,8).rotation.z=a
      for(const face of [-1,1]){
        part(g,disk,mint,s*20,y,-41+4*face,10.5,upper?22:16,2).rotation.z=a
        part(g,disk,fur,s*20,y,-41+5*face,8.5,upper?20:14,2).rotation.z=a
      }
      if(upper)part(g,button,gold,s*28,y+9,-35,2,5,2).rotation.z=a
      part(g,button,coral,s*21,y,-47,7,9,4)
      part(g,button,ink,s*21,y,-49,5,6.8,4)
      star(g,s*21,y,-53,4,gold)
    }
    antenna(head,s,18,18)
  }
  // A fluffy round collar, a mask of pale velvet and a soft tuft.
  for(let i=0;i<10;i++){
    const a=i*PI/5
    part(g,bead,cream,16*sin(a),84,-24+14*cos(a),8,9,8)
  }
  part(head,bulb,fur,0,0,0,25,21,20)
  part(head,bead,0xb2aaff,0,15,8,11,9,8)
  for(const s of sides){
    part(head,bulb,cream,10*s,-2,13,13.5,15,9).rotation.z=-s*.21
    eye(head,11*s,0,21,6,9.4)
    part(head,bead,saffron,16*s,-10,19,4,2,1.6)
  }
  part(head,gem,gold,0,-6,22,3.6,4.5,3.2)
  star(head,0,13,16,4.3,mint)
  // A smaller passenger peeks above the bin rail in a striped cocoon.
  const baby=new Group()
  baby.position.set(11.75,0,34)
  baby.scale.x=.88
  g.add(baby)
  part(baby,oval,ink,0,57,0,12,16,13)
  part(baby,oval,coral,0,61,0,12.6,9,13)
  part(baby,oval,saffron,0,65,0,12.5,6,13)
  part(baby,bulb,fur,0,75,0,13,12,12)
  for(const s of sides){
    const x=5*s
    part(baby,bead,cream,x,74,8,6.3,7.5,5)
    eye(baby,x,75,12,3,4.3)
    bar(baby,ink,[x,82,0],[x+s*3,91,0],1)
    part(baby,button,gold,x+s*3,91,0,2.5)
  }
  part(baby,gem,gold,0,71,13,2,2,2)
  star(baby,0,83,8,2.7,mint)
}

const axle=wheelset()
const customers=[moonRabbit,puddlePilot,mothFamily]
const names=['Moon Rabbit','Puddle Pilot','Moth Family']
// One removable present per cart. The box sits on the 42 cm shelf,
// clear of the rails, smaller purchases and the passenger beside it.
const gifts=[
  {color:coral, ribbon:cream, x:-6, size:14},
  {color:violet, ribbon:aqua, x:6, size:14},
  {color:0x27ac99, ribbon:cream, x:-11.5, size:10}
]
const templates=[]

function build(kind){
  const body=new Group(), head=new Group()
  basket(body,[coral,aqua,gold][kind])
  customers[kind](body,head)
  const {color,ribbon,x,size}=gifts[kind]
  const wrapping=new Group()
  parcel(wrapping,color,ribbon,0,0,0,size)
  const gift=bakePart(wrapping,'Present')
  gift.geometry.computeBoundingBox()
  gift.position.set(x*.01,.42-gift.geometry.boundingBox.min.y,.34)
  return [bakePart(body,'Cart'),bakePart(head,'Head'),gift]
}

// Only the painted geometry is shared. Each shopper owns the angle of
// each joint, so two instances can queue independently without drift.
export function makeShopper(kind){
  if(!Number.isInteger(kind)||!customers[kind])throw RangeError('Unknown shopper '+kind)
  const [cart,driver,present]=templates[kind]??=build(kind)
  const group=new Group(), head=driver.clone()
  group.name=names[kind]
  head.position.set(0,1.055,-.24)
  const front=axle.clone(), rear=axle.clone()
  front.position.set(0,radius*.01,.34)
  rear.position.set(0,radius*.01,-.34)
  const gift=present.clone()
  group.add(cart.clone(),head,front,rear,gift)
  group.userData.gift=gift
  group.userData.pose=(distanceMetres,seconds,paused=false)=>{
    const t=seconds+kind*1.46
    front.rotation.x=rear.rotation.x=paused?0:distanceMetres/(radius*.01)
    head.rotation.set(paused?0:.029*sin(t*2.5),paused?0:.13*sin(t*1.19),paused?0:.056*sin(t*1.77),'YXZ')
  }
  group.userData.pose(0,0)
  return group
}
