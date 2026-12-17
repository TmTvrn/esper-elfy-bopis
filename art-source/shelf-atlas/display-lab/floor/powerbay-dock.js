// A demo return, never a product. The contacts lead and the green
// groove runs away from the exposed ring into the recessed intake.
import {Group,Path,Shape} from 'three'
import {beam,box,disc,merge,panel,rivet,rounded,step,ink,iron,steel} from './gearbench-parts.js'
import {cell,scale} from './powerbay-cells.js'

const {PI,sin,cos}=Math
const black=0x141819,basalt=0x232629,alloy=0x737879,sage=0xb7c485,red=0xff4f1a
function slot(s,pad){
  const x=112+pad,top=17+pad,bottom=-44-pad
  s.moveTo(-x+19,bottom)
  s.lineTo(x-19,bottom);s.quadraticCurveTo(x,bottom,x,bottom+18)
  s.lineTo(x,top-18);s.quadraticCurveTo(x,top,x-19,top)
  s.lineTo(27,top);s.bezierCurveTo(12,top+21,-12,top+21,-27,top)
  s.lineTo(-x+19,top);s.quadraticCurveTo(-x,top,-x,top-18)
  s.lineTo(-x,bottom+18);s.quadraticCurveTo(-x,bottom,-x+19,bottom)
  s.closePath()
  return s
}
function housing(g){
  box(g,ink,0,0,-284,899,348,12)
  for(const k of [-1,1]){
    box(g,basalt,k*444,0,-146,12,350,286)
    box(g,basalt,0,k*169,-146,896,12,286)
    rounded(g,basalt,k*322,0,-132,250,347,264,6)
    rounded(g,black,k*322,0,0,226,302,7)
    for(let i=0;i<9;i++){
      const x=k*(229+i*23)
      rounded(g,i%2?basalt:0x343b3d,x,0,3,8,196,6)
      box(g,alloy,x,111,6,7,9,3)
    }
    for(const y of [-140,140])rivet(g,k*420,y,4,9,steel)
    box(g,sage,k*322,-125,7,108,5,4)
    box(g,red,k*391,-125,7,12,5,4)
  }
  const face=new Shape()
  face.moveTo(-198,-167);face.lineTo(198,-167);face.lineTo(198,167);face.lineTo(-198,167)
  face.closePath()
  face.holes.push(slot(new Path(),1))
  panel(g,black,face,-5,10,0)
  const rim=slot(new Shape(),6)
  rim.holes.push(slot(new Path(),0))
  panel(g,alloy,rim,1,6,1)
  // The red button is centred above the thumb recess.
  disc(g,ink,0,59,2,21,4)
  disc(g,red,0,59,6,18,7)
  const edge=(x,y)=>Array.from({length:49},(_,j)=>{
    const a=.744+(2*PI-1.169)*j/48
    return [x*cos(a),y*sin(a)-7]
  })
  panel(g,sage,[...edge(156,113),...edge(133,95).reverse()],2,4,.7)
  panel(g,sage,[[82,56],[134,80],[125,34]],2,5,.7)
  for(const s of [-1,1]){
    box(g,iron,s*71,-27,-136,11,34,239)
    box(g,black,s*86,8,-125,29,15,218)
    box(g,alloy,s*38,-39,-134,8,7,238)
  }
}
export function dock(badge){
  const g=new Group(),root=new Group(),door=new Group(),lights=new Group()
  root.name='RESET'
  housing(g)
  const title=badge('reset',231,41),line=badge('returns',275,21),lid=badge('lid',899,289)
  title.position.set(0,137,2)
  line.position.set(0,-143,2)
  lid.rotation.x=-PI/2
  lid.position.set(0,175.5,-145)
  box(door,basalt,0,0,0,239,88,5)
  for(let j=-2;j<=2;j++)beam(door,alloy,-101,j*11,101,j*11,4,4,4)
  for(const s of [-1,1])for(let j=0;j<9;j++){
    const x=s*(229+j*23)
    box(lights,sage,x,0,9,6,174,3)
  }
  const pack=merge('Demo pack',cell()),shutter=merge('Intake shutter',door)
  const bars=merge('Return lights',lights)
  pack.scale.setScalar(scale)
  pack.rotation.set(-PI/2,0,PI,'XYZ')
  root.add(merge('Demo return',g),title,line,lid,pack,shutter,bars)
  function pose(t){
    pack.position.set(0,-12,4-156*step(0,.667,t))
    shutter.position.set(0,81-91*step(.672,.93,t),-20)
    bars.visible=t>.6
    bars.scale.y=.02+.98*step(.6,.974,t)
    bars.position.y=87*(bars.scale.y-1)
  }
  pose(0)
  return {root,pose}
}
