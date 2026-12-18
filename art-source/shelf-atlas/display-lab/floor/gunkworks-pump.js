// One squeeze bulb for the carton and the mixer. All dimensions are in
// Claude's fit frame (mm from the foot of the front panel). The clear hose
// folds towards the window in the box and straightens out on the demo pad.
import {
  BoxGeometry,CubicBezierCurve3,CylinderGeometry,DoubleSide,ExtrudeGeometry,Group,
  LatheGeometry,MeshPhongMaterial,Path,Shape,SphereGeometry,TorusGeometry,TubeGeometry,Vector2,Vector3
} from 'three'
import {bubblepoxCast} from './bubblepox-cast.js'
import {bake,part} from './wonder.js'

const {PI,sin,cos}=Math
const berry=0x841bb1,silk=0xf792ff,ink=0x27123b,grape=0x45166c,rose=0xff5498
const lime=0xc8ff18,leaf=0x65cf00,jade=0x148e47,lemon=0xf0ff76
const gold=0xffc028,copper=0xb45833,ice=0xe7ffff
const v=(...p)=>new Vector3(...p)
const rod=new CylinderGeometry(1,1,1,12),box=new BoxGeometry()
const turn=(points,n=24)=>new LatheGeometry(points.map(([r,h])=>new Vector2(r,h)),n)
export const enamel=()=>new MeshPhongMaterial({vertexColors:true,specular:0x44344d,shininess:51})
export const plastic=()=>new MeshPhongMaterial({vertexColors:true,specular:0x93bde5,shininess:49,
  transparent:true,depthWrite:false,side:DoubleSide,opacity:.314,forceSinglePass:true})

function press(){
  // Preserve the Gallery sculpt in the mini lab while casting the printed
  // shorter, broader squeeze version in the 210 × 138 × 162 mm socket.
  const shape=bubblepoxCast()
  shape.scale(210/.95,138,162/.931)
  // Take most of the compression in the feet. Keep the cheek pads and
  // lids round enough to read through the small window from the aisle.
  const plump=y=>y<31?y*.75:y<75?23.25+1.23*(y-31):77.37+(y-75)*(60.63/63)
  const p=shape.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,plump(p.getY(i)))
  shape.computeVertexNormals()
  const mold=new Group(),pip=new SphereGeometry(1,7,4)
  part(mold,shape,null,0,0,0)
  const cream=0xffce95
  for(const [x,y,z,w,h,c,rx=0] of [
    [-24,67,74.42,1.63,1.78,ice],[16.8,66,75.2,1.63,1.78,ice],
    [-52,54,71.61,4.62,2.18,cream,-.31],[-45,52,72.5,1.7,1.5,cream],
    [42,54,72.14,4.51,2.23,cream,-.31],[50,53,71.57,1.62,1.51,cream],
    [-16,121,52.51,7,3.62,ice,-.61],[-7.4,118,55.5,2.23,2.12,ice,-.54],
    [-60,79,61.52,2.14,1.52,ice],[54,79,57.72,2.19,1.55,ice]
  ])part(mold,pip,c,x,plump(y),z,w,h,1.18).rotation.set(rx,0,.198)
  const body=bake(mold,enamel())
  body.position.set(-36,18,-89)
  body.name='Bubblepox pump'
  return body
}

function paddle(x){
  const g=new Group(),p=new Shape()
  p.moveTo(-6,69)
  p.bezierCurveTo(-6,51,-19,50,-19,30)
  p.bezierCurveTo(-19,9,-11,6,0,6)
  p.bezierCurveTo(11,6,19,9,19,30)
  p.bezierCurveTo(19,50,6,51,6,69)
  p.closePath()
  const slot=new Path()
  slot.absellipse(0,30,7.5,11,0,PI*2,true)
  p.holes.push(slot)
  const blade=new ExtrudeGeometry(p,{depth:3,bevelSize:1.2,bevelThickness:1.2,bevelSegments:1,curveSegments:5})
  part(g,blade,berry,0,0,-1.5)
  part(g,rod,grape,0,91,0,5.4,66,5.4)
  part(g,turn([[0,89],[6,89],[7,92],[7.3,124],[7.2,126],[5.4,128],[0,128]],12),berry,0,0,0)
  for(const y of [94,99,104,109,114,119,124]){
    part(g,rod,y===94?rose:0xb235e2,0,y,0,7.76,2.3,7.76)
  }
  // Lozenge-shaped grip with a ring for hanging up after play.
  const loop=new TorusGeometry(9,3.6,7,16)
  part(g,loop,grape,0,134,0)
  part(g,new TorusGeometry(9,.91,5,16),silk,0,134,3.41)
  const whisk=bake(g,enamel())
  // A single tilted axle lets the blade trace a circle clear of the cup.
  const geom=whisk.geometry
  geom.translate(-10,0,0).rotateZ(-.249)
  geom.computeBoundingBox()
  const {min,max}=geom.boundingBox
  geom.translate(0,-min.y,0).scale(1,130/(max.y-min.y),1).translate(0,10,0)
  whisk.position.set(x,18,-100)
  whisk.name='Purple paddle'
  return whisk
}

function vessel(x){
  const g=new Group()
  // The two rolled lips and foot are opaque. Give the clear wall a set
  // of graduated marks and a pair of narrow molded highlights.
  const mould=(c,pts)=>part(g,turn(pts),c,0,0,0)
  mould(jade,[[0,0],[36,0],[39,1.6],[39,6],[37,8],[0,8]])
  mould(lime,[[38,3],[40,4],[40,7],[38,9],[38,3]])
  mould(leaf,[[44,91],[46,91],[49,94],[49,102],[44,103],[44,91]])
  mould(lime,[[44,98],[52,98],[52,104],[50,106],[43,106],[43,101],[44,98]])
  mould(lemon,[[43,105],[44,106.3],[49,106.3],[50,106],[43,105]])
  for(const s of [-1,1]){
    const angle=s<0?-1.17:.89
    part(g,rod,s<0?0x82e751:lemon,43*sin(angle),50,43*cos(angle),1.35,88,1.35)
      .rotation.set(.089*cos(angle),0,-.089*sin(angle))
  }
  for(let i=0;i<9;i++){
    const y=15+8.6*i,a=-.53,r=40+.08*y
    part(g,box,i%2?leaf:lime,r*sin(a),y,r*cos(a),i%2?9:17,2.5,1.65).rotation.y=a
  }
  const cap=bake(g,enamel())
  cap.position.set(x,18,-100)
  cap.name='Lime mixing cup'
  return cap
}

function fittings(line){
  const g=new Group(),up=v(0,1,0)
  for(const start of [true,false]){
    const p=line.getPoint(start?0:1)
    const n=line.getTangent(start?0:1).multiplyScalar(start?1:-1)
    for(const [r,t,h,c] of [[10,-5,16,copper],[11,0,3,gold],[9.6,3,5,start?gold:leaf],[8.5,6,3,ink],[8.5,8,1.75,start?gold:lime]]){
      const q=p.clone().addScaledVector(n,t)
      part(g,rod,c,q.x,q.y,q.z,r,h,r).quaternion.setFromUnitVectors(up,n)
    }
  }
  const fixture=bake(g,enamel())
  fixture.name='Swivel collars'
  return fixture
}

function conduit(x,line){
  const g=new Group()
  part(g,turn([[38,7],[47,95],[44.5,95],[35.5,7],[38,7]]),0x9bff41,x,18,-100)
  part(g,new TubeGeometry(line,16,7.3,10,false),0xb3ecff,0,0,0)
  // Polished seams running along the arched tube catch the work light.
  for(const [y,z] of [[5.8,3.9],[-5.3,4.6]]){
    part(g,new TubeGeometry(line,16,1.1,4,false),ice,0,y,z)
  }
  const cover=bake(g,plastic())
  cover.name='Clear hose and graduated wall'
  return cover
}

export function linkage(dx,z){
  const x=119+dx
  const line=new CubicBezierCurve3(v(39,79,-49),v(50+dx*.33,70,z),v(80+dx*.68,72,z),v(x-31,96,-66))
  return {line,collars:fittings(line),clear:conduit(x,line),x}
}

export function mixingSet(loose=false){
  // The cup slides 41 mm to the right. The two centre lines are both
  // 102.22 mm long. The elbow joints turn in their brass ferrules.
  const hose=loose?linkage(41,-40):linkage(0,-6.369)
  return {body:press(),cup:vessel(hose.x),whisk:paddle(hose.x),...hose}
}
