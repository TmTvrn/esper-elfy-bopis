// A hand crank drives a slider through a fixed-length connecting rod.
// All pieces here are in millimetres. The plate sits on the existing case.
import {
  CircleGeometry,Group,MeshBasicMaterial,MeshPhongMaterial,SRGBColorSpace,
  SphereGeometry,TextureLoader,TorusGeometry
} from 'three'
import {part,strut} from './wonder.js'
import {box,cyl,group,mold,pin,pip,put,relief,rounded,smooth,star} from './toy-workshop.js'
import {W,H} from './keepsake-items.js'
import {crown,finishes} from './keepsake-crowns.js'
import {mount} from './keepsake-mounts.js'

const gold=0xffb12b,ochre=0xb9691b,copper=0xba592f,ivory=0xfff4c4
const wine=0xb62948,ink=0x180f30,steel=0xa7bfd0
const lacquer=new MeshPhongMaterial({vertexColors:true,shininess:62,specular:0x614340})
const dome=new SphereGeometry(1,10,6),pipStar=relief(star(1),.32,0)
const die=new CircleGeometry(1,42)
const back=relief(rounded(-10,-2,347,385,47),24,4)
const inset=relief(rounded(-10,-2,327,366,37),10,3)
const slot=relief(rounded(35,-97,121,165,17),7,2)
const arc=new TorusGeometry(103,4,4,20,2.39).rotateZ(-1.07)
let print

function face(g,item,name,r,x,y,z){
  if(!print){
    print=new MeshBasicMaterial({alphaTest:.45})
    if(typeof document!=='undefined'){
      const path=new URL('../prints/vendors/keepsakes.webp',import.meta.url)
      print.map=new TextureLoader().load(path.href)
      print.map.colorSpace=SRGBColorSpace
      print.map.anisotropy=4
    }
  }
  const geometry=die.clone(),{uv}=geometry.attributes
  for(let i=0;i<uv.count;i++)uv.setXY(i,(item.x+uv.getX(i)*item.size)/W,1-(item.y+(1-uv.getY(i))*item.size)/H)
  const m=put(g,geometry,print,name,x,y,z)
  m.scale.setScalar(r)
  return m
}

// A bowed spine, a red bookmark and three rows of little recesses.
function book(parts,edge){
  const g=group(parts,-108,-111,38)
  part(g,box,ink,0,0,-8,133,115,14)
  for(const s of [-1,1]){
    const page=group(g,0,0,0)
    page.rotation.y=s*.213
    part(page,box,wine,s*31,0,0,65,101,14)
    part(page,box,ivory,s*29,0,10,55,88,10)
    if(s<0){
      part(page,pipStar,copper,-30,7,16,20,20,6)
      part(page,box,gold,-30,-21,16,34,5,4)
    }else{
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
        part(page,pip,i===j?edge:ink,30+14*i,18*j,16,6,6,3)
    }
  }
  part(g,box,gold,0,0,7,6,93,16)
  part(g,box,wine,13,-39,16,10,36,4)
}

function housing(g,item){
  const [base,edge]=finishes[item.lane-1]
  part(g,back,ochre,0,0,0)
  part(g,inset,base,0,0,16)
  part(g,slot,ink,0,0,23)
  crown(g,item)
  book(g,edge)
  for(const x of [116,140])part(g,box,edge,x,-127,26,11,57,9)
  for(const x of [-154,140]){
    for(const y of [-168,158])part(g,pip,ivory,x,y,26,8,8,6)
  }
  // A relief arrow around the hinge shows where the handle travels.
  part(g,arc,gold,74,68,27)
  part(g,box,gold,125,-15,27,15,31,9).rotation.z=.67
  part(g,pin,copper,74,68,27,54,54,10)
  part(g,pin,ink,74,68,34,50,50,8)
  for(const x of [-10,80]){
    part(g,cyl,steel,x,-48,41,6,127,6)
    part(g,cyl,gold,x,-74,41,9,22,9)
  }
  part(g,box,copper,35,-161,48,108,30,62)
  part(g,box,gold,35,-145,49,114,10,67)
  part(g,cyl,ink,35,-139,51,40,7,40)
  part(g,cyl,gold,35,-135,51,36,5,36)
}

function lever(grip){
  const g=new Group()
  part(g,pin,gold,0,0,0,44,44,13)
  part(g,pin,copper,0,0,7,35,35,6)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    part(g,box,gold,44*Math.sin(a),44*Math.cos(a),0,14,13,12).rotation.z=-a
  }
  strut(g,[0,0,2],[0,94,2],10,gold)
  part(g,pin,steel,0,0,12,13,13,9)
  part(g,pin,steel,0,32,16,8,8,17)
  part(g,pin,gold,0,96,11,17,17,27)
  part(g,dome,grip,0,96,29,23,23,18)
  part(g,pip,ivory,-6,103,45,7,7,3)
  return g
}

function link(){
  const g=new Group()
  part(g,box,steel,0,-53,0,16,106,9)
  for(const y of [0,-106]){
    part(g,pin,gold,0,y,0,13,13,11)
    part(g,pin,copper,0,y,8,8,8,8)
  }
  return g
}

function hammer(){
  const g=new Group()
  part(g,box,steel,0,0,0,95,16,19)
  part(g,pin,steel,0,0,15,8,8,18)
  part(g,cyl,gold,0,-22,0,16,41,16)
  part(g,cyl,copper,0,-43,0,31,19,31)
  part(g,cyl,steel,0,-58.55,0,35,17,35)
  return g
}

export const impact=.39,cycle=1.12

export function handPress(site){
  const {item,x,y,z,h,yaw,scale}=site
  const root=new Group(),cast=new Group()
  root.name='Keepsake • '+item.name
  root.position.set(x,y+h,z)
  root.scale.setScalar(.001*scale)
  root.rotation.y=yaw
  mount(cast,item.lane)
  housing(cast,item)
  mold(root,cast,lacquer,'Enamel press')
  face(root,item,'Pattern',73,-68,80,43)
  const crank=mold(root,lever(finishes[item.lane-1][2]),lacquer,'Hand crank',74,68,49)
  const rod=mold(root,link(),lacquer,'Connecting rod',0,0,74)
  const ram=mold(root,hammer(),lacquer,'Punch',35,0,48)
  const prize=group(root,35,-130,51)
  const disc=new Group()
  part(disc,pin,ivory,0,0,0,33,33,6)
  mold(prize,disc,lacquer,'Stamped rim')
  const mint=face(prize,item,'Prize',31,0,0,3.12)

  function pose(t,earned){
    const pull=smooth(t/impact)-smooth((t-impact-.089)/.389)
    const a=.165+2.79*pull
    crank.rotation.z=-a
    rod.position.x=74+32*Math.sin(a)
    rod.position.y=68+32*Math.cos(a)
    const dx=35-rod.position.x
    rod.rotation.z=Math.asin(dx/106)
    ram.position.y=rod.position.y-Math.sqrt(106**2-dx**2)
    // The blank stays flat until the die lifts. Its low edge touches
    // the platen throughout the turn, including the thickness of the rim.
    mint.visible=earned&&t>=impact
    const rise=mint.visible?smooth((t-.745)/.335):0
    const tilt=1.493*rise
    prize.rotation.x=-Math.PI/2+tilt
    prize.position.y=-132.5+33*Math.sin(tilt)+3*Math.cos(tilt)
    prize.position.z=51+12*rise
  }
  return {root,pose}
}
