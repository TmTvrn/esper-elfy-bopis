// One pause in the shopping trip on each deck. The small toys share the
// cart builder's centimetres, then turn about their own physical joints.
import {BoxGeometry, CylinderGeometry, Group, OctahedronGeometry, SphereGeometry} from 'three'
import {bake,part,strut} from './wonder.js'
import {parkedShopper} from './star-shoppers.js'
import {avoidShoppers} from './shopper-route.js'
import {STEP} from './levels.js'

const {PI,sin,cos}=Math
const sides=[-1,1],ink=0x191333,cream=0xfff8d7,gold=0xffbe28,aqua=0x59fff4
const box=new BoxGeometry(),gem=new OctahedronGeometry()
const oval=new SphereGeometry(1,10,6),bead=new SphereGeometry(1,8,5)
const wheel=new CylinderGeometry(1,1,1,8).rotateZ(PI/2)

function joint(parent,material,parts,name,x,y,z){
  const mesh=bake(parts,material)
  mesh.name=name
  mesh.position.set(x,y,z)
  mesh.scale.setScalar(.01)
  parent.add(mesh)
  return mesh
}

// Oddle's Blinking Pebbles (008-04). The Lumae parent offers the small
// stone at eye level. Its bright eye closes, then the little chime peals.
function pebbles(){
  const {group,head,child}=parkedShopper(2)
  const sleeve=new Group(),coat=0x163864,hand=0x494486
  strut(sleeve,[0,0,0],[5,9,19],6.7,coat)
  part(sleeve,bead,coat,5,9,19,6.8)
  strut(sleeve,[5,9,19],[4,12,31],6,coat)
  strut(sleeve,[4,11.1,27],[4,12,31],6.4,gold)
  part(sleeve,oval,hand,4,14,32,6,5.1,6.8)
  part(sleeve,bead,hand,8,17,31,3.6)
  const stone=new Group()
  stone.position.set(3,25.4,34)
  stone.rotation.y=.996
  sleeve.add(stone)
  part(stone,oval,0xb17a60,0,0,0,11.8,9.4,9)
  part(stone,oval,0xf5bd8f,0,.7,.6,11.4,9.5,9)
  for(const s of sides){
    part(stone,bead,0xff7273,7*s,-2,7.1,2.1,.86,.9)
    part(stone,gem,cream,s*7.2,4.8,5.5,1.5,1.8,1.6)
  }
  part(stone,bead,ink,0,-1.5,9.54,1.1,1.4,.6)
  part(stone,gem,cream,0,7,7,1.45,2,.75)
  function lens(s){
    const eye=new Group()
    part(eye,oval,cream,0,0,0,4.3,4.6,2.28)
    part(eye,oval,s>0?0x7adfff:0xab89ff,0,0,.6,3.97,4.26,2.3)
    part(eye,oval,ink,0,0,1.6,3.25,3.41,1.98)
    part(eye,bead,cream,-.88,1.2,3.41,.93)
    part(eye,bead,aqua,.95,-1.17,3.41,.52)
    return eye
  }
  const still=lens(-1)
  still.position.set(-5.04,1.24,7.9)
  still.rotation.y=-.36
  stone.add(still)
  const arm=joint(group,head.material,sleeve,'Blinking Pebble',.17,.69,-.177)
  const wink=bake(lens(1),head.material)
  wink.name='Wink'
  wink.position.set(5.04,1.24,7.9).applyMatrix4(stone.matrix)
  wink.rotation.y=stone.rotation.y+.36
  arm.add(wink)
  function pose(t){
    const a=2*PI*t/5.8,lift=cos(a),answer=Math.max(0,cos(a-.86))**5
    arm.rotation.x=-.054-.106*lift
    wink.scale.y=1-.95*Math.max(0,cos(a-.25))**98
    head.rotation.set(.33-.13*lift,.61,.072*sin(a),'YXZ')
    child.rotation.set(-.57-.08*lift+.16*answer,2.31+.09*lift,-.18*answer,'YXZ')
    child.position.y=.745+.03*answer
  }
  return {group,pose}
}

// A boxed-in miniature of Bolt Crew's quarry crane. Its upper deck
// swivels with the grabber, keeping the cut crystal vertical.
function crane(){
  const orange=0xff681a,iron=0x444563,blue=0x0d799f
  const {group,head}=parkedShopper(1,body=>{
    const truck=new Group()
    truck.position.set(3.5,42,32)
    body.add(truck)
    part(truck,box,iron,0,6,0,15,6,35)
    part(truck,box,orange,0,10,0,19,7,36)
    for(const s of sides){
      for(const z of [-11,0,11]){
        part(truck,wheel,ink,s*9.2,5,z,4,5,5)
        part(truck,wheel,gold,s*11.25,5,z,.6,3,3)
        part(truck,gem,iron,s*11.62,5,z,.56,1.85,1.85)
      }
      part(truck,box,cream,s*6,10,18.1,4,3,1)
    }
    part(truck,box,gold,0,16.5,8,17,7,16)
    part(truck,box,ink,0,23,9,15,8,14)
    part(truck,box,blue,0,24,10,15.4,6,13)
    part(truck,box,aqua,0,25,12,16,2,9)
    part(truck,box,orange,0,28,9,17,3,16)
    part(truck,box,gold,0,15,-9,17,4,17)
    for(let z=-15;z<0;z+=4)
      part(truck,box,ink,0,15,z,17.5,4,2).rotation.x=-.38
  })
  const arm=new Group()
  part(arm,box,iron,0,13,0,7,27,7)
  for(const s of sides){
    part(arm,box,orange,s*3.5,13,0,2,27,7)
    part(arm,wheel,ink,s*4,25,0,3,5,5)
    part(arm,wheel,gold,s*5.55,25,0,1,2.6,2.6)
  }
  part(arm,box,iron,0,23.5,-6,2.6,21,2.6).rotation.x=-.615
  part(arm,box,gold,0,30.5,-11,5.6,24.6,5.6).rotation.x=-1.107
  part(arm,wheel,orange,0,36,-22,8,4,4)
  part(arm,wheel,ink,0,36,-22,9,2,2)
  part(arm,box,ink,0,31,-22,2,8,2)
  part(arm,box,iron,0,27,-22,5,4,10)
  for(const s of sides){
    strut(arm,[0,27,-22+4*s],[0,22,-22+6*s],1.7,gold)
    strut(arm,[0,22,-22+6*s],[0,18,-22+3*s],1.4,orange)
  }
  part(arm,gem,blue,0,17,-22,5,9,6)
  part(arm,gem,aqua,-2,18,-22,4,8,5)
  part(arm,gem,cream,-4.5,19,-22,2,4,2)
  const boom=joint(group,head.material,arm,'Crystal crane',.035,.714,.41)
  function pose(t){
    boom.rotation.y=.16+.39*sin(t*1.1)
    head.rotation.set(.33+.08*cos(t*1.1),-.56-.2*sin(t*1.1-.26),.076*sin(t),'YXZ')
  }
  return {group,pose}
}

// Pocket Arcade's co-op cabinet fits on a trolley. A pixel heart rises
// from the score bar and the Pellune's spring collar answers the beat.
function arcade(){
  const pink=0xff3378,blue=0x2858e2,purple=0x6026ab
  const {group,head}=parkedShopper(0,body=>{
    const game=new Group()
    game.position.set(-4,42,34)
    game.rotation.y=-2.22
    body.add(game)
    part(game,box,purple,0,17,0,18,34,13)
    part(game,box,blue,0,8,0,19,16,16)
    part(game,box,ink,0,9,8,17,11,1)
    part(game,box,pink,0,9,8.4,12,1.8,1)
    part(game,box,ink,0,21,9,19,4,7)
    part(game,box,gold,0,21,12.6,18,1,1)
    part(game,box,ink,0,30,5,18,15,5)
    part(game,box,purple,0,38,2,21,4,17)
    for(const s of sides){
      const trim=s<0?aqua:pink
      part(game,box,trim,s*9.5,30,1,1.6,16,12)
      part(game,box,trim,s*9.5,18,7,1.8,6,11)
      part(game,box,cream,s*6,24.4,10.3,.9,3,.9)
      part(game,bead,trim,s*6,26,10.3,1.66)
      part(game,bead,trim,s*2,23,11,1)
      for(let i=0;i<3;i++)part(game,box,i===2?gold:trim,s*(1.55+i*3),38,10.6,2.5,1.85,.5)
    }
    // The Redline diamond and its two stepped fins.
    part(game,gem,pink,0,30,8,4,5.1,1.6)
    part(game,gem,ink,0,30,8.5,2.6,3.8,1.7)
    part(game,gem,cream,0,30,9.2,1.43,2.5,1.7)
    for(const s of sides){
      for(let i=0;i<3;i++)part(game,box,pink,(4.2+i)*s,30+i,8,1.2,3,1)
    }
  })
  const pixels=new Group()
  for(const [i,w] of [1,3,5,5].entries())part(pixels,box,pink,0,i*2.4,0,w*2.4,2.4,2.4)
  for(const s of sides)part(pixels,box,pink,3.6*s,9.6,0,4.8,2.4,2.4)
  part(pixels,box,cream,-2.4,7.2,0,2.4,2.4,2.6)
  const heart=joint(group,head.material,pixels,'Extra life',-.04,.86,.34)
  heart.rotation.y=-2.22
  function pose(t){
    const a=t*2.26,rise=((1+sin(a))/2)**3
    heart.position.y=.86+.112*rise
    head.position.y=1.055+.029*((1+sin(a-.62))/2)**3
    head.rotation.set(.275-.18*rise,-.6+.082*sin(a),.114*cos(a-.62),'YXZ')
  }
  return {group,pose}
}

export const browsingStops=[
  {level:2,x:18.26,z:8.24,angle:PI-.17,make:pebbles},
  {level:1,x:-18.05,z:16.96,angle:PI-.15,make:arcade},
  {level:0,x:18.13,z:13.99,angle:-.15,make:crane},
]

export function browsing(root,reduced,track){
  const parties=browsingStops.map(({level,x,z,angle,make})=>{
    const {group,pose}=make()
    const y=level*STEP
    group.position.set(x,y,z)
    group.rotation.y=angle
    root.add(group)
    pose(0)
    track?.(group,14)
    return {group,pose,y,carts:[{pose:{x,z,fx:sin(angle),fz:cos(angle)}}]}
  })
  return {
    groups:parties.map(p=>p.group),
    step(player){
      for(const party of parties)avoidShoppers(player,party.carts,party.y)
    },
    draw(t){
      if(!reduced)for(const party of parties)party.pose(t)
    }
  }
}
