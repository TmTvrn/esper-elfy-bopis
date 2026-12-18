// Loopwood's sign is the only print for this ride-on. Both the open
// stock and the demo use its three-loop frame, head badge and sealed hub.
import {Group} from 'three'
import {beam,box,disc,merge,panel,rivet,rounded,
  honey,ink,rubber,steel,iron} from './gearbench-parts.js'
import {tube,wheel} from './traildeck-wheels.js'

const {PI,sin,cos}=Math
const moss=0x637821,leaf=0xa7b84b,rust=0xc34a0b,orange=0xfd781b,forest=0x19391f
const ivory=0xffdda1,copper=0xb67832,leather=0x814621,tan=0xe7964b
const h=13+Math.sqrt(138**2-42**2),base=-28
function frame(g,packed){
  const stalk=(path,t=11,c=moss,z=0)=>tube(g,c,path.map(([x,y])=>[x,y,z]),t,packed?8:15)
  // The loops grow from the rear stay and merge into the step-through
  // tube at three different heights below the leather saddle.
  stalk([[-209,h],[-176,163],[-133,223],[-91,230],[-27,163]],10)
  stalk([[-154,193],[-147,256],[-114,284],[-69,273],[-48,220]],10)
  stalk([[-133,275],[-149,319],[-117,338],[-78,311],[-67,274]],10)
  stalk([[-208,h],[-161,151],[-73,172],[4,146],[76,171],[157,290]],16)
  stalk([[-206,155],[-173,165],[-70,187],[4,161],[73,183],[152,295]],3.4,leaf,5)
  stalk([[-148,270],[-127,289],[-101,291],[-76,277]],3.5,leaf,7)
  beam(g,forest,base,141,-88,333,0,26,22)
  beam(g,moss,base,141,-88,333,4,21,21)
  beam(g,copper,-80,300,-95,348,4,16,16)
  rounded(g,leather,-97,358,0,95,25,76,8)
  panel(g,0x57271a,[[-159,368],[-56,361],[-12,354],[-24,346],[-139,344]],0,59,5)
  panel(g,leather,[[-150,370],[-120,376],[-66,368],[-25,369],[-17,359],[-102,352],[-142,352]],0,65,5)
  beam(g,tan,-140,362,-27,359,39,3,4)
  if(!packed)for(let i=0;i<7;i++)box(g,ivory,-132+15*i,357,39,7,1,1)
  for(const s of [-1,1]){
    const z=s*32
    stalk([[207,h],[191,197],[171,277],[167,304]],11,moss,z)
    disc(g,copper,207,h,z,14,12)
    disc(g,steel,207,h,z+8*s,7,5)
    beam(g,copper,167,294,143,374,z*.5,11,22)
  }
  beam(g,moss,178,271,153,345,0,39,66)
  beam(g,copper,176,270,174,277,0,46,71)
  beam(g,copper,155,336,153,343,0,45,71)
  // Emboss the tree on the near side of the steering column.
  disc(g,forest,166,307,35,21,5)
  if(!packed)for(const [i,a] of [-.857,0,.857].entries()){
    const x=166+11*sin(a),y=i===1?318:310
    beam(g,ivory,166,293,x,y,39,2.8,2)
    disc(g,ivory,x,y,39,5.5,2)
    disc(g,forest,x,y,41,3.9,2)
    disc(g,orange,x,y,42.8,2.7,2)
  }
  if(packed)disc(g,orange,166,307,39,9,4)
  tube(g,iron,[[95,410,-94],[115,408,-42],[145,383,0],[115,408,42],[95,410,94]],8)
  rounded(g,copper,145,377,0,29,26,33,6)
  for(const s of [-1,1]){
    disc(g,leather,99,411,s*85,17,61)
    if(!packed)for(let j=0;j<5;j++)disc(g,tan,99,411,s*(64+j*11),18,4)
    disc(g,ivory,99,411,s*117,19,7)
    disc(g,copper,99,411,s*122,10,6)
  }
  panel(g,moss,[[-214,164],[-35,167],[1,140],[-20,110],[-209,132]],36,20,4)
  beam(g,leaf,-186,157,-36,156,47,3.2,3)
  disc(g,forest,base,139,45,35,12)
  disc(g,orange,base,139,53,29,9)
  // A double fork stand cradles the axle above the rollers.
  for(const x of [-207,207]){
    for(const s of [-1,1]){
      const z=s*55
      beam(g,forest,x,93,x,3,z,15,12)
      for(const k of [-1,1])beam(g,forest,x,89,x+46*k,4,z,9,8)
      box(g,leather,x,5,z,132,10,21)
      disc(g,copper,x,92,z,9,18)
    }
    for(const k of [-1,1])disc(g,iron,x+42*k,13,0,13,107)
  }
}
export function cycle(packed=false){
  const root=new Group(),g=new Group(),shaft=new Group()
  root.name=packed?'Stock cycle':'Loopwood Cycle'
  const front=wheel('Doubled spokes',125,ivory,copper,true,packed)
  const rear=wheel('Drive spokes',125,ivory,orange,true,packed)
  front.position.set(207,h,0)
  rear.position.set(-207,h,0)
  // One offset brass fastener and a bright index on the rotating shell.
  const shell=new Group()
  disc(shell,rust,0,0,54,41,14)
  disc(shell,orange,0,0,61,35,9)
  disc(shell,leather,0,0,68,14,9)
  disc(shell,honey,0,0,74,9,5)
  if(!packed)for(let j=0;j<5;j++){
    const a=2*PI*j/5
    disc(shell,j?copper:ivory,25*cos(a),25*sin(a),68,j?3:6,6)
  }
  rear.add(merge('Orange hub',shell))
  frame(g,packed)
  const pedals=[]
  for(const s of [-1,1]){
    const foot=new Group()
    rounded(foot,rubber,0,0,0,68,19,55,5)
    box(foot,honey,0,0,s*28,43,7,4)
    for(let j=-2;j<=2;j++)box(foot,ink,j*12,10,0,5,5,48)
    const pad=merge(s>0?'Near pedal':'Far pedal',foot)
    pad.position.set(0,-59*s,s*106)
    pedals.push(pad)
    box(shaft,copper,0,-29.5*s,s*69,16,59,12)
    disc(shaft,steel,0,-59*s,s*79,9,36)
  }
  rivet(shaft,0,0,71,13,copper)
  const crank=merge('Pedal crank',shaft)
  crank.position.set(base,139,0)
  crank.add(...pedals)
  root.add(front,rear,crank,merge('Loopwood frame',g))
  function pose(lap){
    const a=-.855-7*PI*lap
    crank.rotation.z=a
    for(const pedal of pedals)pedal.rotation.z=-a
    rear.rotation.z=-17*PI*lap
  }
  pose(0)
  return {root,pose}
}
