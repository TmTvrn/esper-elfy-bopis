// Fuzzy Theory. Both sizes use one continuous wrapping pattern. The
// little vinyl one replaces the velvet pull tab with a blue pile patch.
import {Group,ShapeGeometry,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {ball,box,chrome,group,mold,pin,pipe,put,star,steel,tau} from './toy-workshop.js'
import {emblem} from './firstcrack-art.js'
import {kits} from './firstcrack-feature.js'
import {chalk,control,cream,ink,navy,orange,plum,rose,smoothBall,tile} from './firstcrack-parts.js'
import {ribbon} from './firstcrack-ribbon.js'
import {flockPair} from './firstcrack-flock.js'
import {pocketPatch} from './first-play-threads.js'

const blueberry=0x124697,blackberry=0x631d57,pear=0xd8e02c
const tip=0xff9ea5
function wrapping(g,vinyl){
  function wrap(path,c,fabric,n,k){
    const strip=vinyl?ribbon(path,pear,'',18,10):ribbon(path,c,fabric,n,k)
    part(g,strip,null,0,0,0)
  }
  part(g,ball,vinyl?pear:plum,0,56,-2,200,55,108)
  part(g,ball,vinyl?pear:blueberry,0,202,-46,156,173,56)
  wrap([[-154,102,-24,51],[-143,254,-38,58],[-124,367,-32,58],
    [-50,422,-20,62],[30,426,0,58],[109,385,14,61],[143,310,13,58],
    [143,151,-16,58],[114,71,-18,51]],blueberry,'rib',34,48)
  part(g,smoothBall,cream,0,302,23,134,127,76)
  for(const s of [-1,1]){
    const x=47*s,y=s<0?309:313
    part(g,ball,ink,x,y,94,19,22,12)
    part(g,new ShapeGeometry(star(s<0?9:6)),chalk,x-4,y+4,106).rotation.z=s*.18
    part(g,ball,cream,x+6,y-7,104,2.6)
  }
  wrap([[-166,319,-14,34],[-166,256,48,49],[-94,215,82,47],[0,173,95,44],
    [109,136,95,42],[146,126,31,31]],orange,'curl',37,32)
  wrap([[-176,112,-27,47],[-141,72,63,47],[-31,52,93,48],[69,54,97,47],
    [150,92,70,46],[169,176,-38,42]],blackberry,'pile',29,24)
  wrap([[-173,112,-8,43],[-127,108,82,52],[-22,157,130,53],[85,217,122,51],
    [164,284,69,54],[168,335,-24,30]],blackberry,'pile',34,28)
  if(vinyl){
    part(g,ribbon([[49,149,118,43],[94,122,133,44],[137,94,138,38]],
      blueberry,'pile',11,16,.48),null,0,0,0)
  }
}

export function plush(ctx){
  const {root,mat,art}=ctx
  const room=group(root,kits[0].x,4,1460),body=new Group(),display=new Group()
  wrapping(body,false)
  const largePatch=pocketPatch(body)
  mold(room,body,mat,'Fuzzy Theory • plush',-121).add(largePatch)
  const tab=new Group()
  tile(tab,tip,63,0,0,144,83,52,29)
  for(let j=-2;j<=2;j++)part(tab,box,rose,111,j*12,25,4,6,3)
  const tuck=mold(room,tab,mat,'Fuzzy Theory • velvet tip',-75,153,125)
  // The stock card on the right stays fixed. The real clasp pivots
  // around the steel peg and carries the small loop, body and patch.
  tile(display,navy,232,319,-93,243,526,39,28)
  part(display,box,navy,232,378,-126,66,284,32)
  part(display,pin,steel,232,419,-4,11,11,203)
  part(display,pin,chrome,232,419,107,19,19,15)
  const meet=flockPair(room,mat,display)
  mold(room,display,mat,'Fuzzy Theory • peg')
  put(room,emblem(0,184),art,'Fuzzy Theory • card',232,524,-72)
  const clasp=new Group()
  const curve=[[-7,-88,0],[22,-51,0],[18,2,0],[-4,14,0],[-24,0,0],[-23,-57,0],[-7,-88,0]]
  part(clasp,pipe(curve,5,23),steel,0,0,0)
  part(clasp,box,chrome,-20,-39,5,8,36,11)
  part(clasp,pin,steel,-19,-57,13,6,6,4)
  for(const [y,c] of [[-98,chrome],[-125,pear]])part(clasp,new TorusGeometry(16,5,6,16),c,0,y,0)
  const vinyl=group(clasp,0,-292,0)
  vinyl.scale.setScalar(1/3)
  wrapping(vinyl,true)
  const smallPatch=pocketPatch(clasp,true)
  const clip=mold(room,clasp,mat,'Fuzzy Theory • clip',232,419,92)
  clip.add(smallPatch)
  clip.scale.setScalar(.59)
  const velvet=control(ctx,['Tuck the velvet tip','Pull the pink tip out'],
    [[12,0,.16,.12,790],[18,.14,.24,.1,1050]],.63,f=>{
      tuck.rotation.z=-.56+.89*f
      tuck.scale.x=1-.61*f
      tuck.position.z=125-38*f
    })
  const charm=control(ctx,['Swing the clips together','Swing the clips apart'],
    [[16,0,.24,.09,2250],[23,.47,.28,.08,1820]],1.78,(f,t,to)=>{
      const arc=Math.sin(t*tau*2.3)*Math.sin(Math.PI*t)*(1-t*.66)
      clip.rotation.z=.096*(.5-f)+(to?.245:-.245)*arc
      clip.rotation.y=.085*Math.sin(t*tau*2.3)*Math.sin(Math.PI*t)
      meet(f,arc)
    },1)
  return [velvet,charm]
}
