import {CircleGeometry,Group,InstancedMesh,Matrix4} from 'three'
import {part} from './wonder.js'
import {bead,box,disc,hoop,post,rounded} from './gearbench-parts.js'
import {PI,group,label,finish} from './treats-parts.js'
import {smooth} from './toy-workshop.js'
import feature,{bank,goods,samples} from './windveil-feature.js'
import {accessoryPrints,aqua,beech,chalk,gold,ink,jade,night,ochre,teal,velvet} from './windveil-art.js'
import {fan} from './windveil-fan.js'
import {brooch} from './windveil-brooch.js'

function sleeve(){
  const g=group()
  rounded(g,night,0,198,0,304,396,191,14)
  box(g,ink,0,228,0,282,384,176)
  for(const s of [-1,1]){
    box(g,beech,s*41,417,0,17,86,41).rotation.z=-s*.071
    box(g,ochre,s*137,194,96,5,341,4)
  }
  box(g,beech,0,429,0,46,124,46)
  for(let j=0;j<5;j++)post(g,j%2?ochre:chalk,0,433+j*9,0,33,10)
  // A half-print remains visible when the cloth itself is folded.
  part(g,new CircleGeometry(118,30,0,PI),0xffffff,0,218,98).panel=2
  box(g,aqua,0,214,99,240,6,4)
  label(g,1,0,109,98,247,87)
  return g
}
function casebox(){
  const g=group()
  rounded(g,ink,0,209,0,386,418,201,16)
  box(g,ochre,0,208,0,391,19,202)
  rounded(g,velvet,0,209,106,364,397,16,7)
  label(g,4,0,253,116,325,262)
  label(g,10,0,73,116,336,58)
  return g
}

function cabinet(g){
  box(g,ink,0,59,0,2356,118,1204)
  box(g,gold,0,126,0,2358,16,1212)
  box(g,night,0,736,0,2354,133,1212)
  box(g,ochre,0,807,0,2361,10,1217)
  box(g,ink,0,1298,-12,2324,2367,111)
  box(g,jade,0,2492,0,2358,46,311)
  box(g,gold,0,2470,0,2354,8,318)
  for(const x of [-1158,174,1158]){
    box(g,night,x,399,0,37,546,1204)
    box(g,teal,x,1625,0,39,1683,226)
    box(g,beech,x,1632,117,14,1648,11)
  }
  for(const [i,{u}] of goods.entries()){
    const x=u*1000
    box(g,i?jade:teal,x,1641,47,i?934:1286,1641,8)
    label(g,6+i,x,737,608,540,101)
    label(g,8+i,x,60,605,468,87)
    for(const s of [-1,1])disc(g,gold,x+304*s,736,609,15,7)
  }
  // Stitch the silk seam colors across the metal nameplate.
  const plaque=group(g,-490,2115,128)
  rounded(plaque,ochre,0,0,-38,1115,485,93,42)
  rounded(plaque,ink,0,0,15,1084,462,37,17)
  label(plaque,1,0,0,36,935,329)
  for(const s of [-1,1]){
    for(let j=0;j<6;j++)box(g,aqua,-490+s*(443+21*j),1818,84,7,159-j*17,18).rotation.z=-.38*s
    box(g,ochre,-490+s*348,1819,76,233,7,29)
  }
  // The returning aisle gets two framed studies and a line of pegs.
  const back=group(g)
  back.rotation.y=PI
  box(back,ink,0,399,425,2342,531,333)
  // A folded sample and a velvet clasp tray show the closed shapes.
  rounded(back,teal,490,853,338,1072,82,428,36)
  rounded(back,beech,490,939,373,924,74,95,36)
  box(back,night,603,941,435,626,122,55)
  for(let i=-2;i<=2;i++)
    box(back,i%2?ink:teal,603,941+21*i,466,612,12,13)
  for(let i=0;i<11;i++)
    box(back,i%2?ochre:chalk,92+15*i,941,430,14,94,43).rotation.z=.104
  rounded(back,velvet,-667,868,334,816,112,429,46)
  for(let i=-1;i<=1;i++){
    const clasp=group(back,-667+237*i,968,381)
    clasp.rotation.x=-1.019
    disc(clasp,ink,0,0,0,95,32)
    disc(clasp,gold,0,0,16,84,14)
    label(clasp,5,5,0,25,158,155)
  }
  for(const [i,u] of [490,-667].entries()){
    const w=i?876:1198,h=i?520:880
    rounded(back,i?gold:beech,u,1659,102,w+50,h+52,51,24)
    label(back,i?3:0,u,1659,131,w,h)
    rounded(back,i?velvet:ink,u,i?2216:2244,102,i?441:636,i?356:244,51,21)
    if(!i)label(back,1,u,2244,131,596,210)
    else label(back,4,u,2216,131,409,329)
    for(let j=-2;j<=2;j++){
      const x=u+j*(i?169:228)
      disc(back,ochre,x,442,596,41,15)
      disc(back,gold,x,442,609,29,14)
      hoop(back,i?gold:beech,x,360,606,71,7)
      bead(back,i?aqua:velvet,x,273,609,16,27,9)
    }
  }
}

export default function windveil({scene,track,bus,shop,cameras,reduced,press=accessoryPrints()}){
  const root=new Group(),g=group()
  root.name=feature.stop.name
  root.position.set(bank.x,bank.y,bank.z)
  root.rotation.y=bank.yaw
  root.scale.setScalar(.001)
  cabinet(g)
  const unfold=fan(root,press,g),turn=brooch(root,press,g)
  root.add(finish(press,g,'Accessory cabinet'))
  const stock=new Map()
  for(const [i,{name,id,capacity,u}] of goods.entries()){
    const shelf=new InstancedMesh(press.mold(i?casebox():sleeve()),press.surface,capacity)
    shelf.name=name
    const copies=capacity/2
    for(let j=0;j<capacity;j++){
      const dx=(j%copies-(copies-1)/2)*(i?434:392)
      shelf.setMatrixAt(j,new Matrix4().makeTranslation(u*1000+dx,134,j<copies?204:465))
    }
    stock.set(id,shelf)
    root.add(shelf)
  }
  let clock=0,start=null,twist=null,open=!!cameras?.fixed,ring=open?3:0
  unfold(+open)
  turn(ring)
  const slots=[
    {...samples[0],get label(){return open?'Fold Windveil':'Open Windveil'},demo(){
      if(start!==null)return
      open=!open
      if(reduced)unfold(+open)
      else start=clock
      bus?.emit('sound',[3,6,9,14].map((n,j)=>[open?n:17-n,.082*j,.214,.051,2670]))
    }},
    {...samples[1],get label(){return ['Light the inner ring','Light the middle ring','Light the outer ring','Dim the brooch'][ring]},demo(){
      if(twist!==null)return
      ring=(ring+1)%4
      if(reduced)turn(ring)
      else twist=clock
      bus?.emit('sound',[[8+ring*4,0,.33,.077,1310],[14+ring*4,.19,.32,.071,2470]])
    }},
    ...bank.slots
  ]
  shop?.register({...bank,slots},goods,(id,n)=>{stock.get(id).count=n},feature.stop)
  scene.add(root)
  track(root,11,.17)
  return t=>{
    clock=t
    if(start!==null){
      const f=Math.min(1,Math.max(0,(t-start)/.925))
      unfold(smooth(open?f:1-f))
      if(f===1)start=null
    }
    if(twist!==null){
      const f=Math.min(1,Math.max(0,(t-twist)/.63))
      turn((ring||4)-1+smooth(f))
      if(f===1)twist=null
    }
  }
}
