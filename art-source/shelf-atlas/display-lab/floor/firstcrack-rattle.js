// A single molded loop. Three pads make the curled fist and three more
// mark the bicep. The little local has two open eyes and a reversible lid.
import {Group,Shape,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {ball,box,group,mold,pin,pipe,put,relief,tau} from './toy-workshop.js'
import {emblem} from './firstcrack-art.js'
import {kits} from './firstcrack-feature.js'
import {chalk,control,cream,ink,navy,purple,rose,smoothBall,tile} from './firstcrack-parts.js'
import {ribbon} from './firstcrack-ribbon.js'

const lime=0xc0dc3c,high=0xd4ed4c,violet=0x753787
function grip(g){
  const cloth=(points,c=lime)=>part(g,ribbon(points,c,'',25,16,.92),null,0,0,0)
  cloth([[-157,207,0,34],[-158,135,1,39],[-114,68,2,35],
    [-48,39,2,34],[53,41,1,34],[127,87,0,36],[151,140,0,36],[140,201,0,36]])
  cloth([[-167,427,0,46],[-167,383,0,46],[-177,292,0,58],
    [-143,212,0,60],[-47,190,0,63],[57,201,0,48],[111,213,0,55]])
  part(g,smoothBall,lime,-60,227,12,101,61,60)
  for(let j=-1;j<=1;j++)part(g,ball,high,-60+j*29,267-j*j*4,52,10,23,13)
  part(g,ball,lime,-168,428,0,63,60,51)
  // The three rounded pads curl into the center of the closed grip.
  for(let j=-1;j<=1;j++){
    const y=459+9*j
    part(g,smoothBall,high,-166+j*36,y,25,24,42,36).rotation.z=.18
    part(g,ball,lime,-171+j*36,y-22,47,22,27,19).rotation.z=.18
  }
  part(g,ball,high,-119,433,48,38,24,28).rotation.z=.24
}

function face(g){
  part(g,smoothBall,lime,98,208,4,105,77,65)
  for(const [i,[x,y]] of [[37,309],[111,331],[190,281]].entries()){
    const stalk=[[102+(x-102)*.41,242,6,21],[94+(x-94)*.79,y-31,10,17],[x,y,12,21]]
    part(g,ribbon(stalk,lime,'',8,10),null,0,0,0)
    part(g,ball,lime,x,y,13,34)
    part(g,new TorusGeometry(26,3,6,19),violet,x,y,35)
    if(!i)continue
    part(g,ball,cream,x,y,37,25,24,12)
    part(g,ball,ink,x-8,y+7,47,12,14,7)
    part(g,ball,chalk,x-12,y+13,53,5)
  }
  const mouth=new Shape()
  mouth.moveTo(-39,18)
  mouth.quadraticCurveTo(0,0,39,18)
  mouth.bezierCurveTo(35,-33,-33,-35,-39,18)
  part(g,relief(mouth,5,1),0x395010,107,198,71).rotation.z=-.13
  part(g,ball,high,113,185,75,18,7,1).rotation.z=-.19
  for(const s of [-1,1])part(g,ball,high,107+57*s,206,62,13,7,5)
}

export function rattle(ctx){
  const {root,mat,art}=ctx
  const room=group(root,kits[1].x,0,1493),front=new Group(),stand=new Group()
  part(stand,pin,navy,0,294,-89,20,20,147)
  tile(stand,cream,193,526,-108,388,211,64,31)
  part(stand,box,cream,193,526,-154,159,88,37)
  for(const s of [-1,1])part(stand,pin,rose,193+s*179,526,-67,10,10,24)
  const base=mold(room,stand,mat,'Baby Muscles • hub')
  put(base,emblem(1,339),art,'Baby Muscles • name',193,526,-74)
  const pivot=group(room,0,300)
  grip(front)
  face(front)
  for(let j=-1;j<=1;j++){
    const a=.81+j*.44
    part(front,box,purple,37-67*Math.sin(a),309+67*Math.cos(a),25,6,21,7).rotation.z=a
  }
  const body=mold(pivot,front,mat,'Baby Muscles • loop',0,-259)
  const lid=new Group(),eye=new Group()
  part(lid,ball,high,0,0,0,25,24,10)
  part(lid,pipe([[-14,-4,9],[0,5,10],[14,-4,9]],2.5,9),ink,0,0,0)
  part(eye,ball,cream,0,0,0,25,24,12)
  part(eye,ball,ink,-10,8,9,12,14,7)
  part(eye,ball,chalk,-14,14,15,5)
  const shut=mold(body,lid,mat,'Baby Muscles • wink',37,309,37)
  const open=mold(body,eye,mat,'Baby Muscles • pupil',37,309,37)
  const notes=Array.from({length:6},(_,j)=>[j%2?22:7,j*.105,.075,.13,1900-j*152])
  return [control(ctx,['Shake the loop rattle','Shake for a wink'],notes,1.21,(f,t)=>{
    const jiggle=Math.sin(t*tau*3)*Math.sin(Math.PI*t)
    pivot.rotation.z=.033*(1-2*f)+.18*jiggle
    pivot.rotation.y=.13*jiggle
    open.visible=f>.5
    shut.visible=!open.visible
  })]
}
