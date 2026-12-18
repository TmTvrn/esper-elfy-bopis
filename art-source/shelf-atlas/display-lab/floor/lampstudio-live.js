import {Group,InstancedMesh,Matrix4} from 'three'
import {box,rounded} from './gearbench-parts.js'
import {PI,group,label,finish} from './treats-parts.js'
import {smooth} from './toy-workshop.js'
import {wavePhrase} from './echo-pulse.js'
import feature,{bank,demos,lights} from './lampstudio-feature.js'
import {lampPrints,shell,ash,gold,brass,sky,night,ink,aqua} from './lampstudio-art.js'
import {halo} from './lampstudio-halo.js'
import {tree} from './lampstudio-tree.js'
import {rhythm,pulseDuration} from './lampstudio-pulse.js'

function casework(g){
  box(g,ink,0,1393,24,1368,2786,45)
  box(g,night,0,65,373,1378,130,718)
  box(g,gold,0,134,373,1376,8,718)
  box(g,ink,0,723,372,1376,203,711)
  box(g,shell,0,830,372,1378,12,719)
  box(g,gold,0,2783,70,1373,43,136)
  box(g,ink,0,2759,71,1373,8,135)
  for(let j=0;j<=3;j++){
    const x=(j-1.5)*448
    box(g,brass,x,381,375,17,493,670)
    box(g,brass,x,1788,46,21,1948,84)
  }
  for(const [i,{u}] of lights.entries()){
    const x=u*1000
    box(g,[shell,night,0x101932][i],x,1794,54,435,1920,14)
    box(g,[ash,sky,aqua][i],x,1775,66,432,12,8)
    for(const s of [-1,1])box(g,brass,x+195*s,146,351,13,25,603)
    box(g,[ash,sky,aqua][i],x,649,729,421,11,8)
    for(const s of [-1,1])box(g,gold,x+s*193,764,729,8,75,8)
    label(g,7+i,x,762,734,329,88)
    label(g,10+i,x,68,734,334,90)
  }
  rounded(g,ash,-448,2573,81,415,131,36,15)
  label(g,13,-448,2573,101,391,69)
}

function carton(i){
  const g=group()
  rounded(g,[ash,sky,night][i],0,226,0,351,452,245,11)
  box(g,[shell,0xb8dde2,0x132242][i],0,224,122,339,433,11)
  label(g,[1,3,6][i],0,258,129,[281,211,315][i],[307,318,259][i])
  label(g,[13,14,5][i],0,66,129,315,[56,54,61][i])
  for(const s of [-1,1]){
    const x=s*174
    box(g,[ash,gold,aqua][i],x,73,0,6,19,239)
    label(g,[1,3,6][i],s*177,235,0,198,[216,298,163][i]).rotation.y=s*PI/2
  }
  return g
}

function controls(root,press,g,{bus,cameras,reduced}){
  const turn=halo(root,press,g),snap=tree(root,g),pulse=rhythm(root,press,g)
  let clock=0,angle=cameras?.fixed?PI:0,lit=!!cameras?.fixed
  let wheel=null,leaves=null,beat=null
  turn(angle)
  snap(+lit)
  pulse(cameras?.fixed?Infinity:null)
  const slots=[
    {...demos[0],label:'Turn the Halo wheel',demo(){
      if(wheel!==null)return
      if(reduced){angle+=PI;turn(angle)}
      else wheel=clock
      bus?.emit('sound',[[7,0,.31,.068,1400],[14,.32,.421,.082,2800]])
    }},
    {...demos[1],get label(){return lit?'Unclip the glass leaves':'Snap on the glass leaves'},demo(){
      if(leaves!==null)return
      lit=!lit
      if(reduced)snap(+lit)
      else leaves=clock
      bus?.emit('sound',Array.from({length:5},(_,i)=>[lit?8+3*i:20-3*i,.123*i,.214,.063,3220]))
    }},
    {...demos[2],label:'Tap the Echo Pulse rhythm',demo(){
      if(beat!==null)return
      beat=clock
      if(reduced)pulse(Infinity)
      bus?.emit('sound',wavePhrase())
    }}
  ]
  return {slots,tick(t){
    clock=t
    if(wheel!==null){
      const f=Math.max(0,Math.min(1,(t-wheel)/1.02))
      turn(angle+PI*smooth(f))
      if(f===1){wheel=null;angle+=PI}
    }
    if(leaves!==null){
      const f=Math.max(0,Math.min(1,(t-leaves)/1.065))
      snap(lit?f:1-f)
      if(f===1)leaves=null
    }
    if(beat!==null){
      if(t-beat>=pulseDuration){beat=null;pulse(null)}
      else if(!reduced)pulse(t-beat)
    }
  }}
}

export default function lampstudio({scene,track,bus,shop,cameras,reduced,press=lampPrints()}){
  const root=new Group(),g=group()
  root.name=feature.stop.name
  root.position.set(bank.x,bank.y,bank.z)
  root.rotation.y=bank.yaw
  root.scale.setScalar(.001)
  casework(g)
  const samples=controls(root,press,g,{bus,cameras,reduced})
  root.add(finish(press,g,'Lamp bench'))
  const stock=new Map()
  for(const [i,{id,name,u,capacity}] of lights.entries()){
    const shelf=new InstancedMesh(press.mold(carton(i)),press.surface,capacity)
    shelf.name=name
    for(let j=0;j<capacity;j++)shelf.setMatrixAt(j,new Matrix4().makeTranslation(u*1000,138,305+j*267))
    stock.set(id,shelf)
    root.add(shelf)
  }
  const slots=[...samples.slots,...bank.slots]
  shop?.register({...bank,slots},lights,(id,n)=>{stock.get(id).count=n},feature.stop)
  scene.add(root)
  track(root,11,.15)
  return samples.tick
}
