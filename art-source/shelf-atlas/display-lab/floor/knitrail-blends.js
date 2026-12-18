import {Group,Path,Shape,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {ball,group,mold,put,relief} from './toy-workshop.js'
import {control,foam} from './firstcrack-parts.js'
import {stitch} from './pogoform-cloth.js'
import {print} from './knitrail-art.js'
import {spiralClasp} from './knitrail-prism.js'
import {brass,drape,hook,ivory,orange,thread} from './knitrail-fabric.js'

const wine=0x421340,plum=0x5c1859,peach=0xffac52,magenta=0xf10772
function tagShape(){
  const s=new Shape()
  s.moveTo(-115,254)
  s.lineTo(115,254)
  s.lineTo(174,194)
  s.lineTo(174,-233)
  s.quadraticCurveTo(174,-254,153,-254)
  s.lineTo(-153,-254)
  s.quadraticCurveTo(-174,-254,-174,-233)
  s.lineTo(-174,194)
  s.lineTo(-115,254)
  return s
}

// Tie the counter tag and the oversize lintel tag through their eyelets.
// Both can be read face on, with solid card edges in the three-quarter view.
export function hangtag(root,mat,art){
  const tag=new Group()
  part(tag,relief(tagShape(),8,2),magenta,0,-211,0)
  part(tag,new TorusGeometry(20,5,6,22),brass,0,0,8)
  part(tag,new TorusGeometry(19,2,4,22,Math.PI*.73),ivory,0,0,13)
  for(const s of [-1,1]){
    const points=[[0,0,-8],[0,-6,8]]
    for(let j=0;j<=20;j++){
      const phase=j*1.24+Math.PI*s/2
      points.push([5*s+3*Math.cos(phase),j*7,14+4*Math.sin(phase)])
    }
    points.push([0,160,4],[0,160,-12],[0,151,-16])
    thread(tag,s>0?brass:0xc77221,points,5,47)
  }
  part(tag,ball,brass,0,67,15,15,12,7)
  part(tag,ball,0xe28629,0,84,15,13,9,9)
  const knot=mold(root,tag,mat,'Bohemian Blends • foil tag')
  put(knot,print(4,348,'card'),art,'Bohemian Blends • print',0,-211,7)
  return knot
}

function garment(g){
  const front=new Shape()
  front.moveTo(-180,313)
  front.bezierCurveTo(-52,318,208,373,272,226)
  front.bezierCurveTo(344,87,275,-53,281,-113)
  front.lineTo(219,-196)
  front.bezierCurveTo(223,-294,179,-367,153,-367)
  front.quadraticCurveTo(-47,-315,-255,-349)
  front.bezierCurveTo(-308,-194,-276,-146,-290,-32)
  front.bezierCurveTo(-348,168,-293,286,-180,313)
  const holes=[[-143,194,88,55,.38],[124,246,59,36,-.29]]
  for(const [x,y,w,h,a] of holes){
    const path=new Path()
    path.absellipse(x,y,w,h,0,Math.PI*2,false,a)
    front.holes.push(path)
    const pts=path.getSpacedPoints(28).slice(0,-1)
    const ellipse=(f,z)=>pts.map(p=>[x+f*(p.x-x),y+f*(p.y-y),z])
    thread(g,orange,ellipse(1,45),10,36,true)
    thread(g,peach,ellipse(.93,53),3,29,true)
  }
  part(g,foam(front,66,12),wine,0,0,0)
  const sash=new Shape()
  sash.moveTo(-182,55)
  sash.bezierCurveTo(-43,61,172,125,289,190)
  sash.quadraticCurveTo(313,133,286,28)
  sash.bezierCurveTo(181,-53,46,-127,-88,-155)
  sash.lineTo(-204,-11)
  part(g,relief(sash,31,10),plum,0,0,67)
  thread(g,orange,[[290,188,83],[134,120,95],[-24,82,91],[-172,60,90]],5)
  thread(g,magenta,[[-267,-302,47],[-84,-299,50],[49,-315,49],[176,-332,46]],10)
  thread(g,plum,[[-252,85,43],[-214,-7,83],[-196,-129,69],[-197,-311,47]],30)
  drape(g,plum,[[-173,91,42,209,51],[-148,101,49,217,51],
    [48,114,54,219,42],[153,74,36,233,1]],21)
  thread(g,magenta,[[166,110,92],[129,-18,94],[122,-140,85]],5)
  hook(g,312)
}
export function wrap(ctx){
  const {root,mat,art,knit}=ctx
  const knitwear=new Group(),lining=new Group()
  garment(knitwear)
  stitch(root,knitwear,knit,'Bohemian Blends • loop wrap',14)
  const s=new Shape()
  s.moveTo(-102,0)
  s.quadraticCurveTo(-108,82,-81,158)
  s.quadraticCurveTo(5,176,101,141)
  s.quadraticCurveTo(113,55,104,0)
  // The same piece turns right over. Show its plum face when down,
  // then curl that face toward the sleeve to expose the pink lining.
  part(lining,foam(s,17,9),magenta,0,0,7)
  part(lining,foam(s,17,9),plum,0,0,-8)
  thread(lining,orange,[[-101,29,30],[4,46,33],[111,29,30]],9)
  thread(lining,peach,[[-102,19,30],[4,36,33],[109,19,30]],3)
  thread(lining,magenta,[[-84,124,-24],[5,137,-25],[92,121,-25]],8)
  thread(lining,orange,[[-80,134,-24],[5,147,-25],[92,132,-25]],4)
  const cuff=stitch(root,lining,knit,'Bohemian Blends • lining',11)
  const fork=group(root,-87,145,115),loop=new Group()
  thread(loop,orange,[[-49,5,-74],[-9,7,-15],[0,-2,7],[6,-20,-6],[14,-42,-71]],8)
  mold(fork,loop,mat,'Bohemian Blends • loop')
  const knot=hangtag(fork,mat,art)
  knot.position.y=-122
  knot.scale.setScalar(.775)
  const tug=spiralClasp(ctx)
  return control(ctx,['Turn the Bohemian cuff','Fold the cuff down'],[[6,0,.23,.1,830],[10,.25,.2,.09,1070],[13,.48,.27,.12,1550]],.95,(f,phase)=>{
    cuff.position.set(212,-173,100+Math.sin(f*Math.PI)*31+29*f)
    cuff.rotation.set(Math.PI*(1-f),0,-.079)
    tug(f)
    knot.rotation.z=-.116+.181*f+.075*Math.sin(phase*4*Math.PI)*(1-phase)
    knot.rotation.y=.21*Math.sin(f*Math.PI)
  },1)
}
