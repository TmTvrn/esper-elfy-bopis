import {Group,MeshPhongMaterial,Shape,SphereGeometry,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {ball,box,group,mold,pin,pip,put,relief,smooth,star} from './toy-workshop.js'
import {control} from './firstcrack-parts.js'
import {stitch} from './pogoform-cloth.js'
import {medallion} from './personal-gifts-print.js'
import {brass,chrome,coal,cobalt,cyan,drape,hook,indigo,ivory,lime,orange,steel,teal,thread} from './knitrail-fabric.js'

const iris=0x4319a0,grape=0x881eed,silver=0xb7b3cf,night=0x1d1456,lemon=0xffd219
function jacketBody(g){
  drape(g,indigo,[[-276,197,60,0,0,7],[-223,213,74,0,0,8],
    [-178,235,89,0,0,12],[-119,219,95,0,4,10],[13,211,89,0,0,3],
    [151,216,85,0,0,6],[224,156,53],[243,79,50]],32)
  drape(g,iris,[[-293,189,57,0,0,10],[-229,218,82,0,0,11]],32)
  for(let j=-8;j<=8;j++){
    const x=j*22
    const z=64*Math.sqrt(1-x*x/(207*207))
    part(g,ball,j%2?iris:indigo,x,-257,z,12,33,17).rotation.z=.14
  }
  for(const s of [-1,1]){
    drape(g,iris,[[-151,63,51,s*278],[-92,75,69,s*276,-3,6],[-17,71,54,s*266],
      [86,79,58,s*246,0,7],[185,83,64,s*204],[216,22,13,s*159]],18)
    const cuff=group(g,273*s,-140,0)
    cuff.rotation.z=.21*s
    drape(cuff,lime,[[-80,83,69],[-61,87,72],[0,83,68,0,2,6],[31,79,72],[38,61,58]],18)
    drape(cuff,night,[[-82,85,69],[-72,87,73]],18)
    thread(cuff,ivory,[[-78,8,25],[0,7,76],[77,8,25]],3)
    // A strip of perforated midnight mesh runs above both cuffs.
    for(let j=0;j<4;j++)for(let k=-1;k<=1;k++)
      part(g,pip,coal,s*(253-j*6+k*23),j*29-53,59,6,7,5)
    const lapel=new Shape()
    lapel.moveTo(s*42,165)
    lapel.lineTo(s*145,238)
    lapel.lineTo(s*192,341)
    lapel.quadraticCurveTo(s*64,337,-s*16,182)
    part(g,relief(lapel,30,5),iris,0,0,63)
    thread(g,lime,[[s*184,335,86],[s*120,317,87],[s*63,277,87],[0,180,87]],5)
  }
  thread(g,night,[[0,181,93],[-86,145,85],[-140,83,72],[-163,-57,64],[-136,-221,66]],14)
  thread(g,chrome,[[1,185,105],[-83,142,99],[-133,83,91],[-155,-57,81],[-136,-221,81]],5)
  hook(g,184)
}

export function jacket(ctx){
  const {root,mat}=ctx
  const g=new Group(),ring=new Group()
  jacketBody(g)
  mold(root,g,mat,'Basement UFO • reversible jacket')
  const patch=group(root,35,-94,110)
  patch.rotation.z=.13
  // The silver lower lip stands forward of both the star and the blue
  // transparent dome. The top remains open for the star to slide in.
  const disc=new SphereGeometry(1,25,12)
  part(ring,disc,night,0,-47,8,164,66,64)
  part(ring,disc,lime,0,-39,13,165,57,69)
  part(ring,disc,silver,0,-26,17,169,56,83)
  part(ring,new TorusGeometry(104,10,6,30,Math.PI),chrome,0,4,5)
  part(ring,new TorusGeometry(97,5,6,28,Math.PI),iris,0,4,9)
  part(ring,ball,night,0,5,14,115,17,74)
  part(ring,ball,chrome,0,3,21,114,11,77)
  for(let i=-2;i<=2;i++){
    const x=i*58,z=102-7*i*i
    part(ring,ball,steel,x,-35,z,24,16,6)
    part(ring,ball,lime,x,-33,z+4,20,12,6)
    part(ring,pip,ivory,x-7,-28,z+9,6,3,4)
  }
  thread(ring,chrome,[[-81,45,41],[-68,61,49],[-51,73,54]],4)
  part(ring,ball,ivory,-79,48,46,5,9,4).rotation.z=-.48
  const saucer=mold(patch,ring,mat,'Basement UFO • saucer')
  const dome=new SphereGeometry(1,24,12,0,Math.PI,0,Math.PI/2)
  const glass=new MeshPhongMaterial({color:0x65afee,shininess:81,specular:0xbdddff,
    transparent:true,opacity:.23,depthWrite:false})
  put(saucer,dome,glass,'Basement UFO • clear pocket',0,4,5).scale.set(99,100,81)
  const jewel=new Group()
  part(jewel,relief(star(54),11,4),grape,0,0,0)
  part(jewel,relief(star(44),7,3),0xe456ff,0,0,9)
  part(jewel,relief(star(34),4,2),0xffceff,0,0,15)
  const sliding=mold(patch,jewel,mat,'Basement UFO • star')
  return control(ctx,['Slide the star into the saucer','Lift the star out'],[[14,0,.22,.12,1650],[17,.24,.3,.12,2150],[22,.57,.42,.11,2510]],.85,f=>{
    const approach=smooth(f/.56),dip=smooth((f-.42)/.58)
    sliding.position.set(98*(1-approach),239-63*approach-125*dip,57-34*approach)
    sliding.rotation.z=.33*(1-approach)
  },.8)
}

const rainbow=[0xf7486a,orange,lemon,0x80eb40,cyan,0x9061ea]
function cloud(){
  const s=new Shape()
  s.moveTo(-174,-141)
  s.quadraticCurveTo(-190,-72,-116,-53)
  s.bezierCurveTo(-99,-51,-78,-69,-62,-40)
  s.bezierCurveTo(-40,16,31,24,57,-22)
  s.bezierCurveTo(79,-56,83,-44,113,-46)
  s.bezierCurveTo(196,-53,218,-189,136,-204)
  s.bezierCurveTo(47,-216,30,-200,-79,-222)
  s.quadraticCurveTo(-167,-236,-174,-141)
  return s
}
function hood(g){
  drape(g,teal,[[132,149,58,0,-29],[177,206,114],[201,229,121],[278,179,99],
    [337,111,73],[366,38,23],[370,3,5]],28)
  const rim=new Shape()
  rim.moveTo(-214,195)
  rim.bezierCurveTo(-23,386,127,370,215,196)
  rim.quadraticCurveTo(13,99,-214,195)
  part(g,relief(rim,12,6),0x004854,0,-7,125)
  thread(g,lemon,[[-219,184,141],[-136,255,144],[8,316,145],[131,294,142],[218,188,144]],10)
  thread(g,cyan,[[-211,177,142],[-97,143,145],[5,137,145],[113,147,142],[212,178,144]],7)
  for(const s of [-1,1]){
    const eye=group(g,124*s,s===1?336:354,52)
    eye.rotation.z=-.51*s
    eye.rotation.x=-.36
    part(eye,new TorusGeometry(61,17,8,24),lemon,0,0,0,1,.67,1)
    part(eye,new TorusGeometry(58,9,6,24),orange,0,-9,-8,1,.55,1)
    part(eye,ball,0x004853,0,0,-10,56,34,6)
    thread(g,cyan,[[s*79,112,97],[s*94,86,93],[s*197,9,78],[s*278,-194,77]],4)
  }
  hook(g,362)
  // A miniature cloud tag hangs from the same clasp as the hood.
  part(g,pin,brass,46,126,143,13,13,18)
  thread(g,brass,[[46,124,152],[55,112,160],[63,93,160]],4)
  part(g,relief(cloud(),10,4),ivory,66,103,160,.257,.25,.44)
  for(const [j,c] of rainbow.entries())
    part(g,new TorusGeometry(25-j*3,2,5,13,Math.PI),c,65,61,166)
}

function loopPatch(root,coat){
  // The membrane follows the sloping shoulder and sits above the
  // gathered folds. Alternate the yarn at every fourth edge stitch.
  const slope=group(coat,-76,67,117)
  slope.rotation.set(-.22,-.21,0)
  part(slope,pin,teal,0,0,-25,67,67,48)
  part(slope,new TorusGeometry(65,5,6,36),0x977ae9,0,0,1)
  for(let i=0;i<44;i++){
    const a=i*Math.PI/22
    part(slope,box,i%4?ivory:lemon,65*Math.sin(a),65*Math.cos(a),6,3,8,2).rotation.z=.34-a
  }
  medallion(root,'listening-loop',125,-76,67,117).rotation.copy(slope.rotation)
}

export function cape(ctx){
  const {root,mat,cloth}=ctx
  const coat=new Group(),sewn=new Group(),rain=[]
  const rows=[[-316,340,148,0,-7,23,13],[-230,322,138,0,-1,21,12],
    [-79,256,128,0,-1,13,4],[40,202,106,0,0,8],[129,121,86],[177,102,59]]
  drape(coat,0x007685,rows,42)
  drape(coat,lemon,[[-337,349,152,0,-7,23,13],[-322,348,156,0,-7,23,13],rows[0]],42)
  hood(coat)
  loopPatch(root,coat)
  for(const [x,y,z] of [[-146,-63,109],[-226,-252,94],[194,-17,89],
    [-203,-137,103],[157,-255,121],[81,-286,150],[-67,-258,142]]){
    part(coat,ball,0x35b3c2,x,y,z,5,8,6)
    part(coat,pip,ivory,x-1,y+3,z+4,3)
  }
  mold(root,coat,mat,'Cloudberry Rain • hood and scallops')
  const patch=cloud()
  part(sewn,relief(patch,34,7),cobalt,0,-10,146)
  thread(sewn,0x79acff,patch.getSpacedPoints(39).slice(0,-1).map(p=>[p.x,p.y-10,171]),4,54,true)
  stitch(root,sewn,cloth,'Cloudberry Rain • cloud pocket',8)
  for(const [j,[x,y,span]] of [[-85,-109,81],[12,-42,118],[120,-99,66]].entries()){
    const path=group(root,x,y,174),lines=new Group(),pearl=new Group()
    path.rotation.z=.24*(j-1)
    for(const [k,c] of rainbow.entries()){
      const x=(k-2.5)*6
      const start=-x*x/25
      part(lines,box,c,x,(start-span)/2,1,6,span+start,5)
    }
    drape(pearl,0x70cbfa,[[-18,2,2],[-14,15,12],[-4,19,18],[7,15,13],
      [22,6,5,-4],[36,1,1,-9]],14)
    part(pearl,ball,chrome,4,1,13,12,10,5)
    part(pearl,ball,0xffffff,-8,9,11,5,8,5)
    rain.push({trail:mold(path,lines,mat,'Cloudberry Rain • trail'),
      drop:mold(path,pearl,mat,'Cloudberry Rain • drop'),span})
  }
  return control(ctx,['Roll the rain beads','Dry the cloud pocket'],[[12,0,.18,.11,1810],[15,.17,.23,.12,2050],[17,.35,.28,.11,2330],[22,.65,.45,.13,2540]],1.1,f=>{
    for(const [i,{trail,drop,span}] of rain.entries()){
      const d=smooth((f-i*.145)/.71)
      trail.visible=d>0
      trail.scale.y=Math.max(.001,d)
      drop.position.set(0,-d*span,19)
    }
  },1)
}
