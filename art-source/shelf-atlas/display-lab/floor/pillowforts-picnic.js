// One open pouch and two actual translucent plates. The two halves
// of the smiling guest are printed on the plates. The silver eye is
// sewn onto the mat underneath, visible even after they move away.
import {Group,MeshPhongMaterial,Shape,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {box,group,mold,pin,put,relief,smooth,star} from './toy-workshop.js'
import {cream,ink,ivory,navy,tile} from './firstcrack-parts.js'
import {welt} from './pogoform-cloth.js'
import {kits} from './pillowforts-feature.js'
import {badge} from './pillowforts-art.js'

const violet=0x854eb1,lilac=0xc89ced,pearl=0xffeadf
function glint(){
  const s=new Shape()
  s.moveTo(0,42)
  for(const [x,y,a,b] of [[8,10,38,0],[8,-10,0,-42],[-8,-10,-38,0],[-8,10,0,42]])
    s.quadraticCurveTo(x,y,a,b)
  return relief(s,4,1.8)
}
function panel(side){
  const g=new Group(),x=side*149
  tile(g,ink,x,0,-72,296,344,62,52)
  tile(g,violet,x,0,-52,282,330,35,46)
  tile(g,0x5f214a,x,0,-36,271,318,15,44)
  for(let i=-3;i<=3;i++)for(let j=-4;j<=4;j++){
    const c=[0xa6567b,0x73375d,0x371839][Math.abs(i%2)+Math.abs(j%2)]
    const n=Math.abs(i)===3&&Math.abs(j)===4
    if(!n)part(g,box,c,x+37*i,34*j,-28,37,34,4)
  }
  for(let j=-5;j<=5;j++)for(const s of [-1,1])
    part(g,box,lilac,x+j*18,156*s,-32,11,4,3)
  part(g,glint(),0xe8edff,x+34,12,-22,.59,.59,.83)
  welt(g,violet,[[286*side,-72,-74],[335*side,-46,-72],[338*side,45,-72],
    [286*side,72,-74]],12,19)
  // On the outside of the shut bag the thick edge of the check
  // binding is still visible around the lower half of the crest.
  tile(g,navy,x,0,-102,278,323,15,40)
  if(side>0){
    for(let j=-2;j<=2;j++)
      part(g,relief(star(13),3),j%2?cream:lilac,x+j*45,-97,-112)
    for(let j=-2;j<=2;j++)part(g,box,lilac,x+j*37,100,-111,21,4,3)
  }
  return g
}

function plate(parent,mat,side){
  const g=group(parent),print=new Group(),top=side>0
  const material=new MeshPhongMaterial({transparent:true,opacity:.33,depthWrite:false,
    color:lilac,shininess:43,specular:0xd6caed})
  const dish=put(g,pin,material,top?'Picnic • top saucer':'Picnic • first saucer')
  dish.scale.set(111,111,12)
  part(print,new TorusGeometry(104,6,6,32),lilac,0,0,3)
  const curve=top?
    [[-83,-21],[-85,36],[-53,52],[-12,43],[19,62],[55,55],[74,32],[76,-11]]:
    [[76,13],[70,-24],[51,-45],[19,-51],[-32,-31],[-61,-40],[-54,-62],[-83,-46],[-84,8]]
  const pearlLine=(points,r)=>welt(print,pearl,points.map(([x,y])=>[x,y,9]),r,25)
  pearlLine(curve,7)
  if(top){
    pearlLine([[-13,49],[19,83],[22,62]],4)
    pearlLine([[-85,27],[-65,39],[-55,33]],3)
  }else{
    pearlLine([[23,-18],[36,-26],[52,-17]],4)
    pearlLine([[-18,-40],[-31,-58],[-1,-43]],3.5)
  }
  mold(g,print,mat,top?'Picnic • crest':'Picnic • smile')
  return g
}

export function picnic(ctx){
  const {art,mat,root,reduced,posed,bus}=ctx
  const bay=group(root,kits[0].x)
  const rack=new Group()
  tile(rack,navy,0,302,279,644,459,34,58)
  for(const s of [-1,1])tile(rack,navy,s*177,64,326,64,132,157,11)
  mold(bay,rack,mat,'Picnic • support')
  put(bay,badge(0,379),art,'Picnic • name',0,611,249)
  const bag=group(bay,0,289,435)
  bag.rotation.x=-.239
  mold(bag,panel(-1),mat,'Picnic • left mat')
  const lid=mold(bag,panel(1),mat,'Picnic • folding mat')
  put(lid,badge(0,257),art,'Picnic • pouch',149,4,-114).rotation.y=Math.PI
  const pull=new Group()
  part(pull,box,cream,0,-165,-22,13,82,9)
  part(pull,relief(star(31),7),ivory,0,-206,-9)
  mold(bag,pull,mat,'Picnic • zipper')
  const lower=plate(bag,mat,-1),upper=plate(bag,mat,1)
  const labels=['Stack the saucers for a guest','Zip the picnic pouch','Unzip the picnic mat']
  let stage=posed?1:0,clock=0,start=-2,fold=0,stack=stage,source=0,cover=0
  function tick(t){
    clock=t
    const elapsed=posed||reduced?2:t-start
    const raise=cover>0&&stage!==2?.64:0
    fold=cover+((stage===2?1:0)-cover)*smooth((elapsed-(stage===2?.08:0))/.64)
    stack=source+((stage?1:0)-source)*smooth((elapsed-raise)/.69)
    lid.rotation.y=-Math.PI*fold
    bag.position.x=149*fold
    lower.position.set(-149,-43*(1-stack),-14)
    upper.position.set(149-298*stack,43*(1-stack)+72*Math.sin(stack*Math.PI),
      -14+17*stack+71*Math.sin(stack*Math.PI))
  }
  function tap(){
    stage=(stage+1)%3
    source=stack
    cover=fold
    start=clock
    tick(clock)
    bus.emit('sound',stage===1?[[10,0,.31,.12,1820],[17,.36,.33,.16,2090]]:
      [[-2,0,.144,.11,980],[1,.05,.121,.13,1050],[6,.103,.127,.151,1241],[7,.227,.164,.158,1720]])
  }
  tick(0)
  return [{tick,tap,label:()=>labels[stage]}]
}
