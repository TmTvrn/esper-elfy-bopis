import {Group,Shape} from 'three'
import {bead,disc,merge,panel,step} from './gearbench-parts.js'
import {amber,cocoa,copper,jade,lime,pale,pine,ribbon,spring,wire} from './sproutlab-parts.js'

const pink=0xff308c,blush=0xffbde1,earth=0x593023
const track=y=>-186+.00078*(y-253)**2
function shell(){
  const g=new Group(),s=new Shape()
  // The clear half is an actual opening. The growing stem and branches
  // meet at the gold collar in the middle of the soil line.
  s.moveTo(-169,257)
  s.bezierCurveTo(-169,-26,169,-26,169,257)
  s.closePath()
  panel(g,earth,s,-5,82,5)
  const arc=[[0,608],[-133,477],[-202,314],[-183,137],[-113,45],[0,36],
    [113,45],[183,137],[202,314],[133,477],[0,608]]
  wire(g,pine,36,arc,38)
  wire(g,lime,6,arc.map(([x,y])=>[x*.93,259+(y-259)*.93,33]),37)
  for(const side of [-1,1]){
    for(const [x,y,a] of [[84,6,1.08],[162,48,.68],[202,146,.45],[212,248,.06],
      [190,358,-.21],[149,440,-.49],[85,518,-.68]]){
      const b=bead(g,jade,x*side,y+44,9,36,70,23)
      b.rotation.z=-a*side
      bead(g,lime,x*side,y+50,31,7,33,7).rotation.z=-a*side
    }
    bead(g,pine,side*85,13,0,87,13,89)
    bead(g,amber,side*85,21,21,70,6,65)
  }
  for(let i=0;i<48;i++){
    const a=i*2.4,r=Math.sqrt(i/48)
    bead(g,[0x7b472e,0x985335,cocoa,0x492039][i%4],Math.sin(a)*r*152,
      244-Math.abs(Math.cos(a))*r*186,36,5+i%7,4+i%5,4)
  }
  wire(g,copper,7,[[-170,252,33],[-62,254,33],[66,253,33],[168,253,33]])
  wire(g,lime,10,[[0,254,39],[-9,325,32],[11,362,35],[0,415,40]])
  ribbon(g,jade,spring,2,299,46,54,105,-1.05)
  ribbon(g,lime,spring,-5,312,46,50,98,1.17)
  for(const [z,r,c] of [[64,15,amber],[74,8,cocoa]])
    wire(g,c,r,[122,190,256,322,385].map(y=>[track(y),y,z]))
  for(const y of [134,214,294,374])disc(g,pale,track(y)+20,y,75,8,12)
  disc(g,amber,0,256,54,19,12)
  disc(g,copper,0,413,82,33,13)
  for(let i=0;i<7;i++)
    bead(g,amber,23*Math.sin(i*2*Math.PI/7),413+23*Math.cos(i*2*Math.PI/7),95,13)
  bead(g,pale,0,413,98,18)
  return merge('Rootlight • soil window',g)
}
function branch(index){
  const g=new Group(),reach=[-108,108,0][index]
  const trunk=reach?[[0,0],[reach*.21,-28],[reach*.82,-58],[reach,-108]]:
    [[0,0],[-8,-43],[12,-99],[-5,-162]]
  wire(g,amber,6.4,trunk)
  for(const s of [-1,1]){
    const [x,y]=trunk[s<0?1:2]
    const end=reach?[x+reach*.29,y-(s<0?48:6)]:[x+s*46,y-64]
    wire(g,pale,3.8,[[x,y],[(x+end[0])/2+5,(y+end[1])/2-3],end])
    bead(g,amber,...end,1,5)
  }
  const mesh=merge('Rootlight • branch '+(index+1),g)
  mesh.position.set(0,255,49+index)
  return mesh
}
function tool(){
  const g=new Group()
  disc(g,cocoa,0,0,-13,17,38)
  wire(g,earth,14,[[-5,0],[-37,48],[-54,72]])
  bead(g,copper,-55,76,0,20,17,18)
  wire(g,pale,10,[[-9,12],[0,0],[17,-22]])
  panel(g,amber,[[1,-34],[12,-11],[34,-9],[62,-39],[68,-75],[38,-69]],0,17,4)
  wire(g,pale,4,[[16,-19,9],[33,-39,12],[52,-56,9]])
  return merge('Rootlight • trowel',g)
}
export function rootlight(){
  const root=new Group(),trowel=tool()
  root.add(shell(),trowel)
  const branches=[0,1,2].map(branch)
  const petals=[1.99,-1.99,.095].map((a,i)=>{
    const g=new Group()
    ribbon(g,pink,blush,0,0,0,96,129,0)
    bead(g,blush,34,74,13,8)
    const part=merge('Rootlight • petal '+(i+1),g)
    part.rotation.z=a
    part.position.set(0,413,62+i*5)
    return part
  })
  root.add(...branches,...petals)
  function pose(stage,t){
    const f=step(0,.36,t),y=374-80*(stage?stage-1+f:3*(1-f))
    trowel.position.set(track(y),y,104)
    trowel.rotation.z=.15*(1-f)
    for(const [i,b] of branches.entries()){
      const p=stage?i<stage-1?1:i===stage-1?step(.128,.495,t):0:1-step(0,.46,t)
      b.visible=p>0
      b.scale.setScalar(Math.max(.001,p))
      petals[i].scale.set(.53+.47*p,.66+.34*p,1)
      petals[i].rotation.x=.968*(1-p)
    }
  }
  return {root,pose,steps:3,duration:()=>.51}
}
