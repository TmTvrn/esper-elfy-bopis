import {IcosahedronGeometry,InstancedMesh,MeshBasicMaterial,Object3D} from 'three'
import {bead,box,hoop,post,rounded} from './gearbench-parts.js'
import {group,finish,label} from './treats-parts.js'
import {smooth} from './toy-workshop.js'
import {ink,pink,brass,gold,linen,travel,twinCap,drainlight,valve,pump,minis,heart} from './scentbar-glass.js'

const {PI,sin,cos}=Math

function caps(mount){
  const tray=group(),lining=group(),bottles=group()
  rounded(tray,brass,0,11,0,402,22,185,7)
  rounded(tray,linen,0,21,0,392,9,176,4)
  // The inner sleeve telescopes up between two brass guides. Lower the
  // travel pair into their wells as the caps clear the spray heads.
  rounded(lining,brass,0,0,0,401,206,12,4)
  label(lining,10,0,0,7,392,196)
  for(const s of [-1,1]){
    box(tray,brass,s*200,90,-84,10,155,16)
    box(tray,gold,s*200,90,-75,3,155,2)
    box(lining,gold,s*199,35,6,2,126,2)
  }
  box(tray,brass,0,75,-76,393,107,6)
  box(tray,linen,0,76,-72,389,101,3)
  const card=mount(lining,'Daytide • horizon',0,174,-87)
  const pair=[]
  for(const i of [0,1]){
    const side=i?1:-1,x=side*83
    post(tray,i?0xe37c5d:0x148286,x,26,0,65,7)
    post(tray,brass,x,29,0,57,3)
    post(tray,0x563039,x,30,0,54,3)
    travel(group(bottles,x,29,0),i)
    const tip=group()
    twinCap(tip,i)
    // A brass slider enters the overhead guide behind the linen card.
    post(tip,brass,0,135,0,5,141)
    post(tip,gold,0,71,0,11,13)
    pair.push(mount(tip,i?'Blush cap':'Aqua cap',x,203,0))
  }
  mount(tray,'Daytide • case')
  const carriage=mount(bottles,'Daytide pair')
  return t=>{
    const rise=smooth(t/.57),close=smooth((t-.54)/.46)
    card.position.y=174+50*rise
    carriage.position.y=-28*rise
    for(const [i,cap] of pair.entries()){
      cap.position.set((i?1:-1)*(83-43*close),203+57*rise,0)
    }
  }
}

function mist(mount,root){
  const bottle=group(),knob=group(),head=group()
  drainlight(bottle)
  valve(knob)
  pump(head)
  mount(bottle,'Drainlight tester')
  const wheel=mount(knob,'Orange release',0,236,67)
  const cap=mount(head,'Silver pump',0,288,0)
  const spark=new InstancedMesh(new IcosahedronGeometry(1,0),new MeshBasicMaterial({color:0xacfefc}),17)
  spark.name='Aqua mist'
  spark.frustumCulled=false
  root.add(spark)
  const anchor=new Object3D()
  return (t,spray)=>{
    wheel.rotation.z=-2.52*smooth(t/.32)
    cap.position.y=288-14*(smooth((t-.31)/.1)-smooth((t-.61)/.19))
    spark.visible=spray&&t>.36&&t<.96
    if(!spark.visible)return
    for(let i=0;i<spark.count;i++){
      const a=i*2.4,r=32+11*(i%5),q=smooth((t-.36-.045*(i%4))/.464)
      anchor.position.set(cos(a)*r*q,cap.position.y+12+q*(12+sin(a)*r*.273),27+q*(105+i*2))
      anchor.scale.setScalar((4+i%3)*sin(q*PI))
      anchor.updateMatrix()
      spark.setMatrixAt(i,anchor.matrix)
    }
    spark.instanceMatrix.needsUpdate=true
  }
}

function drawer(mount){
  const casework=group(),lid=group(),tray=group(),vials=group()
  // A pair of side rails and a hinged velvet lid surround the sliding tray.
  rounded(casework,ink,0,7,-49,374,14,231,4)
  for(const s of [-1,1])rounded(casework,ink,s*180,57,-49,14,101,231,5)
  box(casework,ink,0,57,-161,360,101,11)
  rounded(lid,ink,0,0,117,371,19,236,7)
  label(lid,2,0,10,117,360,202).rotation.x=-PI/2
  rounded(lid,0x720e3b,0,-10,117,347,3,214,1)
  for(const s of [-1,1])for(let i=-4;i<=4;i++){
    box(lid,pink,i*36,-12,117+96*s,23,2,3)
  }
  for(let j=-11;j<=11;j++)for(const s of [-1,1]){
    box(lid,pink,j*15+s*3.5,0,236,3,10,2).rotation.z=s*.734
  }
  rounded(tray,0x450e26,0,19,0,337,10,211,4)
  rounded(tray,ink,0,56,102,342,89,13,5)
  label(tray,3,0,49,109,335,49)
  for(let i=0;i<4;i++)hoop(tray,gold,0,53-i*7,112+i*3,6,2).rotation.y=i%2?1.247:0
  heart(tray,0,18,122,14)
  minis(vials)
  mount(casework,'Velvet sleeve')
  const hinge=mount(lid,'Flocked lid',0,117,-161)
  const pull=mount(tray,'Heart pull',0,0,-46)
  const lift=mount(vials,'Blush, crimson and violet',0,57,11)
  return t=>{
    // Clear the stopper before the bottles rise. Run in reverse to fold them down.
    hinge.rotation.x=-1.007*smooth(t/.52)
    const slide=94*smooth((t-.08)/.58)
    pull.position.z=-46+slide
    lift.position.z=11+slide
    lift.rotation.x=-PI/2+1.419*smooth((t-.51)/.49)
    lift.position.y=24-33*sin(lift.rotation.x)
  }
}

const actions=[caps,mist,drawer]
const prompts=[
  ['Join the Daytide wave','Replace the Daytide caps'],
  ['Turn the Drainlight valve','Lock the Drainlight pump'],
  ['Pull the gold heart','Close the velvet drawer']
]
const sounds=[
  [[12,0,.22,.08,2400],[19,.4,.34,.1,2900]],
  [[15,0,.09,.08,1800],[24,.38,.32,.07,4600],[28,.49,.49,.06,5000]],
  [[7,0,.3,.1,980],[11,.17,.36,.09,1400],[18,.64,.25,.09,2700]]
]

export function sample(host,press,i,x,{bus,reduced,posed}){
  const root=group(host,x,82,800)
  root.name=['Wave guide','Mist stand','Velvet case'][i]
  function mount(parts,name,x=0,y=0,z=0){
    const m=finish(press,parts,name)
    m.position.set(x,y,z)
    root.add(m)
    return m
  }
  const pose=actions[i](mount,root)
  const duration=i===1?1.35:1.19
  let start=null,clock=0,on=false
  const display=i===1 ? .553 : 1
  pose(posed?display:0,posed)
  return {
    get label(){return prompts[i][+on]},
    demo(){
      if(start!==null)return
      on=!on
      bus?.emit('sound',sounds[i])
      if(reduced)pose(on?display:0,on)
      else start=clock
    },
    tick(t){
      clock=t
      if(start===null)return
      const progress=Math.min(1,Math.max(0,(t-start)/duration))
      pose(on?progress:1-progress,on)
      if(progress===1)start=null
    }
  }
}
