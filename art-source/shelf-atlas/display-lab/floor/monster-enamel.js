// Mutation Station. The lower blue petals are capped at the crest joint.
// The same three split lines are struck into both small As on the carton.
import {
  BoxGeometry,CircleGeometry,Color,CylinderGeometry,ExtrudeGeometry,Float32BufferAttribute,
  Group,LatheGeometry,PlaneGeometry,Shape,Vector2
} from 'three'
import {part} from './wonder.js'

const bronze=0x792717,gold=0xffb31d,cream=0xffeda8
const navy=0x081441,azure=0x3aa8fe,blue=0x064dd0
const bar=new BoxGeometry(),foil=new PlaneGeometry(),disc=new CircleGeometry(1,10)
const pin=new CylinderGeometry(1,1,1,10).rotateX(Math.PI/2)

// Turn in the two edges before applying the enamel. The recess continues
// around the back of the loose cap, visible in the inverted spare.
function petal(color){
  const rings=[
    [0,-1,navy],[.61,-.79,blue],[.9,-.435,blue],[.967,-.25,blue],
    [.892,-.202,navy],[.902,-.136,navy],[.998,-.107,azure],
    [1,.038,color],[.88,.475,color],[.61,.79,color],[0,1,color]
  ]
  const shell=new LatheGeometry(rings.map(([x,y])=>new Vector2(x,y)),12)
  const paint=[]
  for(let i=0;i<shell.attributes.position.count;i++)
    paint.push(...new Color(rings[i%rings.length][2]).toArray())
  shell.setAttribute('color',new Float32BufferAttribute(paint,3))
  return shell
}
const side=petal(0x034cac),center=petal(0x0b7bea)
export function crestPanel(g,s){
  const lobe=part(g,s?side:center,null,s*30,s?33:44,0,s?17:20,s?19:28,19)
  lobe.rotation.z=-s*.561
  if(s){
    part(g,pin,navy,34*s,31.5,18.3,3,3,1.6)
    part(g,disc,azure,34*s,31.5,19.21,1.6)
  }
}

function inlay(g,shape){
  return (color,x,y,u,v,h,z)=>{
    const o=part(g,shape,color,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+.84,h,.64)
    o.rotation.z=Math.atan2(v-y,u-x)
  }
}

function seams(line){
  line(bronze,0,66,0,75,2.4,33.26)
  for(const s of [-1,1]){
    // Join the socket ring and the knee to the two outer shoulder plates.
    for(const [x,y,u,v] of [[31,92,55,92],[24,82,34,77],[34,77,45,75],[45,75,61,63]]){
      line(bronze,s*x,y,s*u,v,2.4,33.26)
      line(0xffbf61,s*x,y-1.43,s*u,v-1.43,.81,33.5)
    }
  }
}

const cuff=new Shape()
cuff.moveTo(-22,-4)
cuff.quadraticCurveTo(0,.1,22,-4)
cuff.lineTo(19,5)
cuff.quadraticCurveTo(0,10,-20,5)
cuff.closePath()
const band=new ExtrudeGeometry(cuff,{depth:2.3,bevelSegments:1,bevelThickness:1,bevelSize:1.7,curveSegments:4})
function rivet(g,x,y,z,r){
  part(g,pin,bronze,x,y,z,r,r,2.4)
  part(g,disc,gold,x,y,z+1.32,r*.78)
  part(g,disc,bronze,x,y,z+1.44,r*.446)
  part(g,disc,cream,x-.28*r,y+.32*r,z+1.56,r*.217,r*.147,1)
}

export function anklePlates(g){
  seams(inlay(g,bar))
  for(const s of [-1,1]){
    part(g,band,bronze,s*61,27,32.7,1.048,1.27,1)
    part(g,band,gold,s*61,27,34.44)
    rivet(g,s*61,28,37.91,5.64)
    rivet(g,s*47,73,34.15,5.9)
  }
}

export function cartonSeams(g){
  // Millimetres on the existing 417 × 538 front. Cosmetics are part of
  // the rigid carton so they come off the shelf with its window and tray.
  for(const [x,y] of [[-1.7,426],[-45.5,324]]){
    const stamp=new Group(),line=inlay(stamp,foil)
    seams(line)
    for(const s of [-1,1]){
      line(bronze,39*s,30,82*s,29,11,33.32)
      line(gold,40*s,30,81*s,29,8,34.51)
      part(stamp,disc,bronze,61*s,30,35.8,4)
      line(navy,17*s,203,41*s,191,3.4,33.3)
    }
    line(navy,-17,208,17,208,3.4,33.3)
    stamp.scale.set(.35,.39,.052)
    stamp.position.set(x,y,-1.44)
    g.add(stamp)
  }
}
