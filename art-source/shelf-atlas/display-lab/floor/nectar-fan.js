// Thrum’s organ. The left bell repeats the pollinator's folded wings.
// On the right, three fluted measures hang free beneath a brass arch.
import {Group,LatheGeometry,MeshPhongMaterial,Shape,Vector2} from 'three'
import {part,strut} from './wonder.js'
import {ball,cyl,group,mold,pin,pip,pipe,relief} from './toy-workshop.js'
import {pollinator} from './vendor-counter.js'
import {panorama} from './sky-nectar-window.js'

const plum=0x450838,berry=0x931249,mint=0x90ffdc,teal=0x007267
const brass=0xad4b1c,gold=0xffae31,lemon=0xffe46c,cream=0xfff4ad,honey=0xef5c04

function flask(g,x,y,high,scale){
  const body=group(g,x,y,0)
  body.scale.setScalar(scale)
  const points=[[1,-2],[22,19],[63,66],[70,117],[57,143],[34,171],
    [15,232],[16,287],[24,295],[24,307],[0,308]]
  const bulb=new LatheGeometry(points.map(p=>new Vector2(...p)),24)
  const pos=bulb.attributes.position
  for(let i=0;i<pos.count;i++){
    const k=Math.floor(i/points.length),flute=k%3===0?.82:1
    pos.setX(i,pos.getX(i)*flute)
    pos.setZ(i,pos.getZ(i)*flute)
  }
  bulb.computeVertexNormals()
  part(body,bulb,honey,0,0,0)
  for(let n=-1;n<=1;n++){
    const glint=points.slice(1,8).map(([r,h])=>[Math.sin(.785*n)*r,h,Math.cos(.785*n)*r])
    part(body,pipe(glint,7,12),gold,0,0,0)
  }
  for(const [r,h,height,c] of [[15,11,46,gold],[25,287,27,brass],[36,303,14,gold],[20,318,17,lemon]]){
    part(body,cyl,c,0,h,0,r,height,r)
  }
  part(body,ball,lemon,-21,104,55,16,44,12)
  part(body,pip,cream,-30,119,62,9,22,7)
  part(body,pip,gold,0,-19,0,12,26,12)
  strut(g,[x,y+323*scale,0],[x,high,0],6,lemon)
  part(g,pip,gold,x,high,0,20)
}

function organ(g){
  const arc=[[784,434,-62],[928,468,-40],[1147,404,0],[1336,279,0],[1458,199,0]]
  part(g,pipe(arc,35,20),brass,0,0,0)
  part(g,pipe(arc.map(([x,y,z])=>[x,y+4,z+26]),13,20),lemon,0,0,0)
  part(g,ball,gold,1458,199,0,44)
  flask(g,979,-282,452,.971)
  flask(g,1153,-464,405,1.21)
  flask(g,1330,-335,288,.88)
  for(let i=-4;i<=4;i++){
    const x=i*186,y=516-11*i*i
    part(g,cyl,i%2?plum:berry,x,y-182,-192,104,398,64)
    part(g,ball,gold,x,y+18,-192,104,58,64)
    part(g,ball,lemon,x-21,y+49,-157,36,17,17)
  }
}

function wings(g){
  const petal=new Shape()
  petal.moveTo(0,0)
  petal.bezierCurveTo(93,-96,418,-144,638,48)
  petal.bezierCurveTo(434,164,192,108,0,0)
  const reliefs=relief(petal,24,4)
  for(let i=-1;i<=1;i++){
    const wing=group(g,-817,-69,-104+25*i)
    wing.rotation.z=Math.PI+i*.619
    wing.scale.setScalar(1-.096*Math.abs(i))
    part(wing,reliefs,gold,0,0,0)
    part(wing,reliefs,teal,28,3,14,.906,.783,.992)
    part(wing,pipe([[3,0,15],[189,28,32],[470,47,35],[592,52,22]],9),mint,0,0,0)
    part(wing,ball,cream,457,13,33,43,12,12)
  }
  part(g,pin,brass,-885,-76,-41,104,104,72)
  part(g,pin,gold,-885,-76,0,84,84,22)
  part(g,ball,berry,-885,-76,21,61,61,44)
  part(g,pip,cream,-909,-52,58,15,22,8)
}

export function nectarFan(scene,track){
  const root=group(scene,pollinator.x,4.205,.918)
  root.name='Thrum • Three Chambers'
  root.scale.setScalar(.001)
  const cast=new Group(),trim=group(cast),glass=group(root)
  trim.rotation.x=glass.rotation.x=.415
  const at=panorama(glass,trim,'three-chambers',1678,.512,plum,gold)
  for(const s of [-1,1]){
    const [x,y,z]=at(s*852,0)
    part(trim,cyl,brass,x,y,z,34,882,36)
    part(trim,cyl,lemon,x,y,z+27,11,877,11)
    for(const k of [-1,1])part(trim,ball,gold,x,k*433,z,47,49,43)
    strut(cast,[s*431,-574,-568],[s*620,-219,-211],37,brass)
    strut(cast,[s*431,-574,-568],[s*814,-367,-306],23,gold)
  }
  organ(cast)
  wings(cast)
  mold(root,cast,new MeshPhongMaterial({vertexColors:true,shininess:49}),'Fluted nectar measures')
  track(root,28,.014)
  return root
}
