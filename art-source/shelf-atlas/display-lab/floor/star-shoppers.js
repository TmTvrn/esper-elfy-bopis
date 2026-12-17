// Star Post customers ride in small shopping carts. All measurements below
// are in centimetres until the parts are baked. +Z is forward.
import {
  BoxGeometry, CylinderGeometry, Group, MeshBasicMaterial, OctahedronGeometry,
  ExtrudeGeometry, Path, Shape, SphereGeometry, Vector3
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
  return g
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

function driver(g,coat,skin,reach=false){
  part(g,oval,coat,0,64,-25,21,26,18)
  for(const s of sides){
    // Boots rest on the footboard. Hands grip the same bar as the bin.
    part(g,button,ink,11*s,44,-14,8,10,11)
    part(g,button,ink,11*s,35,-8,8,11,8)
    part(g,button,coat,11*s,32,-5,8,7,11)
    part(g,button,brass,11*s,28,-5,8,3,11)
    part(g,button,coat,17*s,69,-19,8.5,10,9)
    if(reach && s>0)continue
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

// Pellune's hearing organs are open loops. Each holds a loose soundstone
// through the narrow axis of its sail. The two sizes catch different notes.
function soundSail(head,s){
  const o=new Group()
  // One resonator crowns the brow, the second grows across the side
  // of the head. Their apertures and axes must read from the queue too.
  if(s<0){
    o.position.set(-2.6,10,-3)
    o.rotation.set(-.15,-.09,.313,'YXZ')
    o.scale.set(1.35,1,1)
  }else{
    o.position.set(8,8,-2)
    o.rotation.set(-.38,.22,-.995,'YXZ')
    o.scale.set(.976,.604,.88)
  }
  head.add(o)
  const rim=new Shape()
  rim.moveTo(0,-2)
  rim.bezierCurveTo(-2,11,-11,17,-10.5,26)
  rim.quadraticCurveTo(-10,36,0,43)
  rim.quadraticCurveTo(10,36,10.5,26)
  rim.bezierCurveTo(11,17,2,11,0,-2)
  const hollow=new Path()
  hollow.moveTo(0,12)
  hollow.quadraticCurveTo(6.35,20,6.35,26)
  hollow.quadraticCurveTo(6,33,0,37)
  hollow.quadraticCurveTo(-6,33,-6.35,26)
  hollow.quadraticCurveTo(-6.35,20,0,12)
  rim.holes.push(hollow)
  const shape=new ExtrudeGeometry(rim,{
    depth:3.9,bevelThickness:1.41,bevelSize:.8,bevelSegments:1,curveSegments:5
  }).translate(0,0,-1.95)
  part(o,shape,s<0?coral:gold,0,0,0)
  for(const face of sides){
    part(o,gem,cream,0,7,face*3,2.4,5.1,1.12)
    for(const edge of sides){
      part(o,gem,gold,edge*8.39,26,face*3,2,7,1)
      part(o,button,cream,edge*7.32,32.5,face*3.21,1.03)
    }
    part(o,gem,white,0,39.41,face*3.33,2.1,2.41,.72)
  }
  // The stones float inside the ring, edge-lit on both faces.
  part(o,gem,0x106f8c,0,25,0,5.5,8.7,4.83)
  part(o,gem,s<0?aqua:coral,0,26,0,4.87,7.16,4.91)
  for(const face of sides)part(o,gem,white,-.6,27,face*4.2,1.6,3.1,1)
}

function pellune(g,head){
  const pulp=0xff9951, amber=0xffc04b, shadow=0x722559, sea=0x008899
  driver(g,0x5544a9,pulp)
  parcel(g,aqua,rose,15.6,47,26,6)
  part(g,oval,cream,0,64,-11,12,16,6)
  // Scalloped collar flares into the disk of a single liquid eye.
  part(g,oval,sea,0,81,-25,23,9,19)
  part(g,oval,aqua,0,86,-25,22,5,21)
  part(g,button,sea,-17,77,-11,5,12,5).rotation.z=-.59
  part(g,button,ink,0,81,-5.8,5.8,5.8,2.5)
  star(g,0,81,-3.4,6,gold)
  if(!head)return
  for(const s of sides)soundSail(head,s)
  part(head,bulb,pulp,0,.5,-2,23,21,18.9)
  part(head,bulb,amber,0,3,0,21.7,19.4,19.7)
  for(const s of sides){
    // The paired curls underneath the lens point down and out.
    for(let i=0;i<3;i++){
      const x=(22.2-3*i)*s
      const curl=part(head,oval,[coral,pulp,amber][i],x,-3-i*4,1+i*2,5.1,10-i,7)
      curl.rotation.z=-s*(1.26-i*.17)
      part(head,gem,cream,x+s*(6.8-i),-5-i*5,4+i*2,3.6,2.6,2.9)
    }
    part(head,oval,cream,s*8,-1,8,12.5,15,10).rotation.z=-s*.31
    for(let j=0;j<3;j++){
      const a=.85+j*.34
      part(head,button,shadow,s*17.78*sin(a),2+16*cos(a),14.6,1.42)
    }
    // Superposed scales continue over the nape, visible in the queue.
    for(let j=0;j<3;j++){
      const a=.43+j*.40
      part(head,gem,j===1?coral:amber,s*17.3*sin(a),-.8,-18.6*cos(a),6,14,4).rotation.y=-s*a
    }
  }
  part(head,oval,shadow,0,1,13.51,16,15.1,7.3)
  part(head,bulb,sea,0,2,15.95,13.9,13.9,6.24)
  part(head,bulb,aqua,0,2.95,16.7,13.42,12.65,6.66)
  part(head,bulb,ink,0,4,18.03,10.5,10.9,6.32)
  star(head,.66,3.7,24.5,5.5,gold)
  part(head,button,white,-5.72,9.64,22.55,3.04,3.05,2)
  part(head,button,white,6.3,-.94,23.26,1.73,1.66,1.01)
  part(head,gem,cream,0,18.2,11.8,3.8,4.9,2.78)
  part(head,gem,cream,0,1,-21.27,5.4,8,1.9)
  part(head,gem,coral,0,1,-22.31,2.53,4.09,1.4)
}

// Vellu. The high curl gathers loose drops. The two pressure lenses
// beside the big sight lens read the weather in opposite directions.
function vellu(g,head){
  const tide=0x26d4bd, foam=0x96ffe0, deep=0x067e94, lemon=0xffd74a
  driver(g,lemon,tide)
  parcel(g,rose,lemon,-15.6,47,26,6)
  part(g,oval,brass,0,79,-27,24,9,22)
  part(g,oval,lemon,0,81,-26,24,8,22)
  for(const s of sides){
    bar(g,cream,[s*9,80,-7],[s*7,68,-7],1)
    part(g,button,coral,s*7,68,-7,2)
  }
  if(!head)return
  part(head,bulb,tide,0,0,0,23,22,20)
  part(head,bulb,foam,0,-11,3,18,11,17)
  // The crest rolls back over a hollow, tapering to a free tip.
  const crest=new Shape()
  crest.moveTo(-18,9)
  crest.bezierCurveTo(-27,30,-9,45,9,41)
  crest.bezierCurveTo(24,38,27,21,12,22)
  crest.quadraticCurveTo(9,23,13,26)
  crest.bezierCurveTo(20,34,1,38,-3,28)
  crest.quadraticCurveTo(-6,21,4,12)
  crest.lineTo(-18,9)
  const curl=new ExtrudeGeometry(crest,{
    depth:8.4,bevelSize:1.43,bevelThickness:2,bevelSegments:2,curveSegments:6
  }).translate(0,0,-4.2)
  part(head,curl,tide,0,0,-3)
  // A single bright vein sweeps through the crest into its spout.
  const vein=new Shape()
  vein.moveTo(-16,13)
  vein.bezierCurveTo(-23,44,17,46,19,31)
  vein.bezierCurveTo(16,41,-17,42,-13,13)
  vein.closePath()
  const ridge=new ExtrudeGeometry(vein,{depth:1.9,bevelEnabled:false,curveSegments:10})
  for(const side of sides)part(head,ridge,foam,0,0,side*6.31-3.95)
  // Three glass beads of rain in the air above the free end.
  for(const [x,y,z,r] of [[22,43,-1,3.5],[26,34,0,1.9],[10,49,-3,2.38]]){
    part(head,gem,aqua,x,y,z,r,r*1.46,r)
    part(head,button,white,x-.1*r,y+.23*r,z+.79*r,.31*r)
  }
  part(head,bulb,deep,0,2,-1,26,5,21)
  // The narrow pupil in the large lens splits as pressure rises.
  // Repeat the three marks along the back of the pressure band.
  part(head,disk,navy,0,2,-21,6.5,6.5,4)
  part(head,disk,gold,0,2,-23,5.7,5.7,2)
  part(head,disk,deep,0,2,-24,4.2,4.2,1.5)
  part(head,button,foam,0,2,-25,1.4,3,1)
  for(const s of sides){
    part(head,button,foam,2.8*s,2,-25,.7,1.75,.7)
    for(const [x,y,z,r] of [[9,3,-20,2.4],[15,1,-17,1.5],[19,3,-14,1]]){
      part(head,button,aqua,x*s,y,z,r)
    }
    part(head,bead,tide,s*19,0,1,10,12,13)
    part(head,bead,deep,s*25,1,3,4,5,8)
    part(head,button,gold,s*28.5,1,4,2.6)
    part(head,bead,coral,s*13,-9,15,4.4,2.4,2)
    part(head,bead,cream,s*17,-7,13,1.3)
    const lens=new Group()
    lens.position.set(s*21,1,12)
    lens.rotation.y=s*.63
    head.add(lens)
    part(lens,disk,navy,0,0,0,9.8,9.8,8)
    part(lens,disk,gold,0,0,4,9.2,9.2,3)
    part(lens,disk,deep,0,0,5.6,7.3,7.3,1)
    part(lens,bead,aqua,0,0,6.1,5.7,5.7,2)
    part(lens,button,ink,0,0,8,3.2,4.6,1.2)
    part(lens,button,white,-1.1,1.8,9,1.45)
  }
  part(head,disk,navy,0,5,16,15.4,15.4,9)
  part(head,disk,gold,0,5,21,14.6,14.6,4)
  part(head,disk,navy,0,5,23,12.8,12.8,2)
  part(head,disk,foam,0,5,24,11.6,11.6,1.4)
  part(head,bulb,deep,0,5,24.7,9.5,10.7,2.5)
  for(const s of sides)part(head,oval,ink,s*4.2,5,26,3,6,2)
  part(head,oval,ink,0,5,26,3,8.7,2.6)
  part(head,button,white,-2.5,9.5,28,2.6)
  part(head,button,aqua,3.1,1.7,28,1.2)
  part(head,bead,cream,-7,12,25,3.4,1,1).rotation.z=.67
  part(head,bead,ink,0,-12,19,7.5,4.9,2)
  part(head,bead,coral,0,-14,20,4.6,2.4,1.4)
  part(head,cube,cream,3,-10,21,2.8,2.9,1)
}

// Lumae. Each face hangs inside an open crystal chime. A new voice
// starts with a single prism and grows two matching chords as it matures.
function lumae(g,head,child){
  const dusk=0x494486, lilac=0xb2aaff, mint=0x4cdec5, saffron=0xff9d37
  driver(g,navy,dusk,!!child)
  part(g,oval,dusk,0,79,-25,25,10,21)
  for(let i=0;i<9;i++){
    const a=2*PI*i/9
    part(g,gem,cream,18*sin(a),82,-24+16*cos(a),8,11,8)
    part(g,gem,i?mint:gold,20*sin(a),78,-24+18*cos(a),4,7,4)
  }
  function chime(face,small){
    // The indigo facets continue around the hollow on both faces.
    for(const s of sides){
      for(const [x,y,w,h,a] of [[15,20,8,19,.94],[24,4,7,16,.1],[15,-12,8,18,-.94]]){
        part(face,gem,dusk,s*x,y,0,w,h,13).rotation.z=s*a
        for(const side of sides)
          part(face,gem,lilac,s*x,y,side*8,w*.65,h*.74,6).rotation.z=s*a
      }
      for(const side of sides)part(face,gem,mint,s*25,4,side*12,6,9,5)
      part(face,gem,mint,s*30,4,0,2.5,8,7)
      part(face,gem,cream,s*31,4,0,2,5,4.5)
      if(!small){
        bar(face,gold,[s*26,-1,10],[s*28,-12,10],.7)
        part(face,gem,saffron,s*28,-14,10,4,7,4)
        part(face,gem,cream,s*28,-13,13,1.7,3,1)
      }
    }
    part(face,gem,ink,0,28,0,12,14,9)
    for(const side of sides){
      part(face,gem,saffron,0,29,side*3,9,12,9)
      part(face,gem,cream,0,29,side*10,5,8,3)
    }
    part(face,gem,mint,0,42,4,4,6,4)
    part(face,bulb,cream,0,3,1,17.8,15,14)
    // A nested chime is visible from behind, even on the tiny rider.
    part(face,oval,dusk,0,3,-4.4,15.6,13.7,11)
    part(face,gem,mint,0,3,-14,7,11,5)
    part(face,gem,cream,0,3,-17,4,8,3)
    for(const s of sides)part(face,gem,gold,s*9,3,-13,2.5,4,3)
    part(face,bulb,ink,0,3,7,16.7,13.8,11)
    for(const s of sides){
      part(face,oval,gold,s*7,4,16,5.8,7.6,2.4).rotation.z=-s*.18
      part(face,bead,ink,s*7,4,18,3.6,5.4,1.8)
      part(face,button,white,s*7-1,6,19.6,1.85)
      part(face,bead,coral,s*10,-2,15,3,1.4,2)
    }
    part(face,bead,cream,0,-3.8,16.5,3.6,2.4,1.8)
    part(face,bead,ink,0,-2.2,17.1,4,2.1,1.7)
    star(face,0,15,14,3.4,mint)
  }
  if(head)chime(head,false)
  // A smaller rider in a striped sling, tucked beside the wrapped gift.
  const baby=new Group()
  baby.position.set(11.75,0,34)
  baby.scale.x=.88
  g.add(baby)
  part(baby,oval,ink,0,57,0,12,16,13)
  part(baby,oval,coral,0,61,0,12.6,9,13)
  part(baby,oval,saffron,0,65,0,12.5,6,13)
  const little=child??new Group()
  if(!child){
    little.position.set(0,74,4)
    little.scale.set(.4,.417,.49)
    baby.add(little)
  }
  chime(little,true)
}

const axle=bakePart(wheelset(),'Wheels')
const customers=[pellune,vellu,lumae]
const names=['Pellune','Vellu','Lumae']
const trims=[coral,aqua,gold]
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
  basket(body,trims[kind])
  customers[kind](body,head)
  const {color,ribbon,x,size}=gifts[kind]
  const wrapping=new Group()
  parcel(wrapping,color,ribbon,0,0,0,size)
  const gift=bakePart(wrapping,'Present')
  gift.geometry.computeBoundingBox()
  gift.position.set(x*.01,.42-gift.geometry.boundingBox.min.y,.34)
  return [bakePart(body,'Cart'),bakePart(head,'Head'),gift]
}

function template(kind){
  return templates[kind]??=build(kind)
}

// The parked carts need neither turning axles nor a separate parcel. Bake
// those into the chassis with the purchases, keeping only live joints free.
export function parkedShopper(kind,load){
  const body=new Group(),group=new Group()
  const small=kind===2?new Group():null
  basket(body,trims[kind])
  customers[kind](body,null,small)
  for(const s of sides){
    const pair=wheelset()
    pair.position.set(0,radius,s*34)
    body.add(pair)
  }
  if(small){
    const {color,ribbon,x,size}=gifts[kind]
    parcel(body,color,ribbon,x,42+.84*size,34,size)
  }
  load?.(body)
  const head=template(kind)[1].clone()
  head.position.set(0,1.055,-.24)
  group.name=names[kind]
  group.add(bakePart(body,'Cart'),head)
  const child=small&&bakePart(small,'Passenger')
  if(child){
    child.scale.set(.352,.417,.49)
    child.position.set(.1175,.74,.38)
    group.add(child)
  }
  return {group,head,child}
}

// Only the painted geometry is shared. Each shopper owns the angle of
// each joint, so two instances can queue independently without drift.
export function makeShopper(kind){
  if(!Number.isInteger(kind)||!customers[kind])throw RangeError('Unknown shopper '+kind)
  const [cart,driver,present]=template(kind)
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
    // Pellune bobs on the spring of its collar, with a short rebound.
    if(kind===0){
      const beat=sin(3.12*t)
      head.position.y=1.055+(paused?0:.013*beat-.005*cos(6.24*t))
    }
    front.rotation.x=rear.rotation.x=paused?0:distanceMetres/(radius*.01)
    head.rotation.set(paused?0:.029*sin(t*2.5),paused?0:.13*sin(t*1.19),paused?0:.056*sin(t*1.77),'YXZ')
  }
  group.userData.pose(0,0)
  return group
}
