// Two clockwork moons share a picture suspended from the Attic soffit.
// Position the frame over the aisle so the rose awning stays visible.
import {Group,Mesh,MeshPhongMaterial,PlaneGeometry} from 'three'
import {bake} from './wonder.js'
import {bean,block,group,line,loop,rod,scale,PI,cos,sin} from './treats-parts.js'
import {crescent,star} from './dipper.js'
import {STEP} from './curve.js'
import {projector} from './rainfilm-live.js'
import {theatre} from './moonfilm-feature.js'

const {x,y,z,w,h}=theatre
const coral=0xcf4a62,cream=0xffedc1,brass=0xd57738,pearl=0xffca79,ink=0x20133e,rose=0xff9e98
function proscenium(){
  const g=group()
  block(g,ink,0,0,0,2728,1760,143)
  block(g,coral,0,0,0,2742,1671,144)
  for(const k of [-1,1]){
    const u=k*948
    for(const [r,top,bottom,c] of [[74,1296,1260,ink],[58,1261,1217,pearl],[32,1218,1151,coral],
      [19,1154,915,brass],[49,918,866,pearl]]){
      rod(g,c,u,(top+bottom)/2,0,r,top-bottom)
    }
    bean(g,rose,u,1002,0,59,65,59)
    block(g,pearl,0,k*821,0,2632,25,205)
    block(g,rose,0,k*861,0,2656,39,176)
    block(g,pearl,k*1300,0,0,24,1660,202)
    block(g,brass,k*1350,0,0,27,1784,155)
    // Hinges carry two strings of glass bubbles above a crescent.
    const edge=k*1455
    for(const j of [-1,1]){
      const a=group(g,edge,j*632,0)
      a.rotation.z=-k*j*.162
      block(a,brass,-k*47,0,0,132,56,76)
      bean(a,ink,0,0,0,136,135,83)
      for(const d of [-1,1]){
        loop(a,pearl,0,0,36*d,124,11)
        const moon=group(a,0,0,d*84)
        moon.rotation.y=d<0?PI:0
        crescent(moon,cream,0,-7,0,91,-.58)
        star(moon,pearl,18,27,0,33)
      }
    }
    // A fine brass orbit runs behind the pearl beads.
    const arc=Array.from({length:25},(_,i)=>{
      const a=PI*(i/24-.5)
      return [k*(1456+156*cos(a)),628*sin(a),36*cos(2*a)]
    })
    line(g,brass,13,arc)
    for(const [i,tone] of [[4,rose],[8,cream],[12,pearl],[16,rose],[20,cream]]){
      const [a,b,c]=arc[i]
      bean(g,tone,a,b,c,i===12?66:37)
      bean(g,cream,a-k*7,b+9,c+(i===12?47:26),12)
    }
    for(const d of [-1,1])for(let i=0;i<6;i++)
      star(g,i%2?cream:pearl,k*(163+i*181),-858,d*92,26,.18*k)
  }
  const seal=group(g,0,-869,0)
  bean(seal,ink,0,0,0,112,107,112)
  for(const d of [-1,1]){
    loop(seal,pearl,0,0,50*d,99,8)
    star(seal,cream,0,-9,115*d,81)
  }
  const frame=bake(scale(g),new MeshPhongMaterial({vertexColors:true,specular:0x6a473f,shininess:41}))
  frame.name='Moonmilk • the four crescents'
  return frame
}
export function lounge(material){
  const root=new Group(),face=new PlaneGeometry(w,h)
  root.name='Balcony cinema'
  root.position.set(x,y,z)
  root.rotation.y=PI/2
  root.add(proscenium())
  for(const k of [-1,1]){
    const panel=new Mesh(face,material)
    panel.position.z=.096*k
    panel.rotation.y=k<0?PI:0
    panel.name=k<0?'Moonmilk • Western screen':'Moonmilk • Eastern screen'
    root.add(panel)
  }
  return root
}
export const inView=eye=>eye.y>STEP&&eye.y<2*STEP-.4775&&Math.abs(eye.x-x)>.38
export default function moonfilm(ctx){
  return projector(ctx,{
    paint:new URL('../prints/vendors/moon-sign.webp',import.meta.url).href,
    installed:'lab-moonfilm',frame:lounge,inView,
    first:new URL('../prints/motion/moonmilk.webm',import.meta.url).href
  })
}
