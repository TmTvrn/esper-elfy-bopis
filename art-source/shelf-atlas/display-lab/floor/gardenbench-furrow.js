import {Group,Shape} from 'three'
import {bead,disc,merge,panel,rounded,step} from './gearbench-parts.js'
import {amber,cocoa,cup,pale,pine,wire} from './sproutlab-parts.js'
import {bronze,chime,easel,soil} from './gardenbench-parts.js'

const red=0xe31829,steel=0xbacde1,light=0xf7fbff
function hood(){
  const g=new Group(),s=new Shape()
  s.moveTo(-51,67)
  s.bezierCurveTo(-19,117,67,105,88,9)
  s.lineTo(68,4)
  s.bezierCurveTo(48,76,-18,87,-38,53)
  s.closePath()
  const cover=new Group()
  cover.rotation.y=Math.PI/2
  g.add(cover)
  panel(cover,red,s,0,294,6)
  for(const x of [-142,142]){
    wire(g,red,13,[[x,1,4],[x,42,-17],[x,68,-45],[x,96,-101]])
    bead(g,steel,x,5,0,17)
    bead(g,pale,x,68,-45,9)
  }
  wire(g,cocoa,19,[[-146,96,-101],[146,96,-101]],5)
  wire(g,0xff8784,5,[[-131,69,53],[0,69,53],[131,69,53]],5)
  return merge('Furrow • red hood',g)
}
function drum(){
  const g=new Group(),s=new Shape()
  // The broad curved tips have a rounded end and no cutting edge.
  s.moveTo(-39,-27)
  s.bezierCurveTo(-64,24,4,67,41,26)
  s.quadraticCurveTo(46,16,33,15)
  s.bezierCurveTo(-1,31,-30,8,-25,-20)
  s.quadraticCurveTo(-26,-34,-39,-27)
  wire(g,steel,13,[[-145,0],[145,0]],4)
  for(const x of [-93,0,93]){
    const hub=new Group()
    hub.position.x=x
    hub.rotation.y=Math.PI/2
    g.add(hub)
    disc(hub,steel,0,0,0,29,38)
    for(let i=0;i<3;i++)panel(hub,i===0?light:steel,s,0,25,5).rotation.z=i*2*Math.PI/3
    for(const z of [-19,19])disc(hub,bronze,0,0,z,15,7)
  }
  return merge('Furrow • silver crescents',g)
}
export function furrow(){
  const root=new Group(),bed=new Group(),tray=new Group(),rake=drum(),push=hood(),soilLines=new Group()
  // The tray is supported at both ends of the slope.
  const stand=new Group()
  for(const [z,h] of [[-161,269],[155,76]])
    rounded(stand,pine,0,h/2,z,359,h,44,8)
  root.add(merge('Furrow • feet',stand))
  bed.position.set(0,155,7)
  bed.rotation.x=.531
  root.add(bed)
  easel(tray,472,445,44)
  for(const x of [-93,0,93]){
    cup(tray,x,47,170,39,50,bronze,amber)
    rounded(tray,0x783f2c,x,49,-17,69,9,289,4)
    rounded(soilLines,cocoa,x,0,133,41,5,266,2)
    for(const side of [-1,1])rounded(soilLines,0xa05833,x+side*23,1,133,8,7,266,3)
    for(let j=0;j<6;j++)bead(tray,soil,x+33,51,j*42-146,5,6,7)
  }
  const lines=merge('Furrow • three grooves',soilLines)
  lines.position.set(0,54,-136)
  bed.add(merge('Furrow • landing cups',tray),lines,push,rake)
  function pose(stage,t){
    const f=stage?step(0,1.16,t):1-step(0,.91,t)
    lines.scale.z=Math.max(.001,f)
    lines.visible=f>0
    push.position.set(0,103,-136+240*f)
    rake.position.copy(push.position)
    rake.rotation.x=f*5.4
  }
  return {root,pose,preview:[1,.827,0],duration:stage=>stage?1.17:.92,
    notes:stage=>chime(stage?[-7,-6,-5,-4,-3,-2,-1,6]:[4,3,2,1,0,-1],.148,880)}
}
