import {BufferGeometry,CatmullRomCurve3,DoubleSide,Float32BufferAttribute,Group,
  MeshPhongMaterial,Shape,Vector3} from 'three'
import {part} from './wonder.js'
import {box,pin,put,relief,smooth} from './toy-workshop.js'
import {control,tile} from './firstcrack-parts.js'
import {stitch} from './pogoform-cloth.js'
import {chrome,coal,cobalt,indigo,ivory,lead,lime,orange,steel,tacks,thread} from './knitrail-fabric.js'
import {print} from './knitrail-art.js'

function pattern(){
  const s=new Shape()
  s.moveTo(-184,-299)
  s.lineTo(-184,173)
  s.quadraticCurveTo(-184,290,-84,290)
  s.lineTo(50,290)
  s.bezierCurveTo(276,290,284,-21,98,-53)
  s.lineTo(-5,-53)
  s.lineTo(-5,-294)
  s.quadraticCurveTo(-5,-331,-45,-331)
  s.lineTo(-147,-331)
  s.quadraticCurveTo(-184,-331,-184,-299)
  const cut=new Shape()
  cut.moveTo(-52,19)
  cut.lineTo(-52,198)
  cut.lineTo(25,198)
  cut.bezierCurveTo(133,198,126,19,25,19)
  cut.lineTo(-52,19)
  s.holes.push(cut)
  return s
}

function buckle(g,x,y,z){
  tile(g,coal,x,y,z,52,52,20,6)
  part(g,box,lead,x,y-15,z+11,41,14,3)
  for(const s of [-1,1])part(g,box,steel,x+19*s,y+4,z+11,6,20,5)
}

export function backpack(g,sample=true){
  const p=pattern()
  part(g,relief(p,109,13),coal,0,0,0)
  part(g,relief(p,77,8),cobalt,0,0,36)
  thread(g,coal,[[-84,274,-9],[-60,338,-4],[2,354,-10],[57,339,-2],[82,284,2]],19,18)
  const seam=p.getPoints(6).slice(0,-1).map(v=>[v.x,v.y,82])
  thread(g,indigo,seam,13,41,true)
  thread(g,coal,seam,8,41,true)
  const flag=new Shape()
  flag.moveTo(36,206)
  flag.lineTo(56,251)
  flag.lineTo(145,210)
  flag.lineTo(73,193)
  part(g,relief(flag,8,5),lime,0,0,87)
  tile(g,coal,-114,73,83,32,260,15,11)
  part(g,box,steel,-114,79,94,7,225,7)
  for(const [x,y] of [[-114,164],[197,147],[-182,215]]){
    tile(g,chrome,x,y,99,18,31,15,6)
    thread(g,orange,[[x,y-5,112],[x-22,y-68,124],[x-15,y-86,127],[x+6,y-79,128],[x,y-9,110]],7)
  }
  tile(g,coal,-93,-276,89,184,108,18,23)
  if(sample){
    tacks(g,steel,-161,-262,101,9)
    part(g,box,coal,-90,-80,92,34,82,13)
    buckle(g,-90,-99,110)
  }else{
    tile(g,orange,-92,-176,105,173,159,34,22)
    buckle(g,-90,-139,128)
  }
}

function trailPouch(g){
  tile(g,coal,0,-74,0,154,153,64,20)
  tile(g,orange,0,-76,26,144,131,34,24)
  tile(g,orange,0,-5,29,138,36,38,10)
  part(g,box,coal,0,-78,42,27,125,8)
  tacks(g,ivory,-55,-17,48,8,16)
  tile(g,coal,0,-16,50,43,20,15,6)
  for(const s of [-1,1]){
    tile(g,lead,14*s,2,51,11,34,11,4)
    tile(g,coal,15*s,19,51,12,13,14,5)
  }
}

// One length of webbing comes through the open counter of the P. Keep
// its start hidden behind the left seam and the other end sewn to the
// pouch, including when a shopper reverses the move halfway through.
function webbing(parent){
  const path=new CatmullRomCurve3([
    new Vector3(-65,75,-5),new Vector3(44,61,26),new Vector3(42,43,137),
    new Vector3(-44,-11,155),new Vector3(),new Vector3()
  ])
  const g=new BufferGeometry(),ix=[],steps=27
  const points=new Float32BufferAttribute(new Float32Array((steps+1)*6),3)
  g.setAttribute('position',points)
  for(let j=0;j<steps;j++){
    const i=j*2
    ix.push(i,i+1,i+3,i,i+3,i+2)
  }
  g.setIndex(ix)
  const mat=new MeshPhongMaterial({color:orange,side:DoubleSide,shininess:6})
  put(parent,g,mat,'Packier • webbing')
  const at=new Vector3(),dir=new Vector3(),edge=new Vector3(),normal=new Vector3()
  return ({x,y,z})=>{
    path.points[4].set(x-22,y+68,z+8)
    path.points[5].set(x-29,y+7,z+6)
    for(let j=0;j<=steps;j++){
      const t=j/steps
      path.getPoint(t,at)
      path.getTangent(t,dir)
      normal.set(.5-t,0,.25+t)
      edge.crossVectors(normal,dir).setLength(11)
      for(const s of [0,1])points.setXYZ(j*2+s,at.x+(s*2-1)*edge.x,at.y+(s*2-1)*edge.y,at.z+(s*2-1)*edge.z)
    }
    points.needsUpdate=true
    g.computeVertexNormals()
    g.computeBoundingSphere()
    g.computeBoundingBox()
  }
}

export function expedition(ctx){
  const {root,art,cloth}=ctx
  const bag=new Group(),satchel=new Group()
  backpack(bag)
  trailPouch(satchel)
  // The P is pegged through its handle. The small orange backer is the
  // corrected seven-letter card, with a separate zip on each letter.
  part(bag,pin,steel,0,322,-163,19,19,383)
  part(bag,pin,chrome,0,322,33,24,24,17)
  tile(bag,orange,142,-248,51,254,131,20,14)
  thread(bag,steel,[[0,-92,40],[11,-139,46],[61,-167,71],[100,-186,58]],5)
  const sample=stitch(root,bag,cloth,'Packier • P backpack',8)
  put(sample,print(6,247,'card'),art,'Packier • card',142,-248,63)
  const pack=stitch(root,satchel,cloth,'Packier • trail pouch',8)
  const guide=webbing(root)
  let last
  return control(ctx,['Buckle the trail pouch','Detach the trail pouch'],[[9,0,.16,.12,1040],[14,.64,.14,.17,1990]],.91,f=>{
    if(f===last)return
    last=f
    const swing=smooth(f/.79)
    pack.position.set(-214+124*swing,-276+153*f,92+42*Math.sin(Math.PI*f))
    pack.rotation.z=.06*(1-swing)
    guide(pack.position)
  },0)
}
