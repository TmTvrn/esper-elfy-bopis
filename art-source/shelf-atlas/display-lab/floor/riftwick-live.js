import {Group,MeshBasicMaterial} from 'three'
import {apron,lock,stop,switches} from './riftwick-feature.js'
import {riftwickStock} from './riftwick-pack.js'
import {workLight} from './riftwick-case.js'
import {makeRiftwick} from './riftwick.js'
import {openRiftwick} from './riftwick-launch.js'
import {opening,position,rotate,tools} from './riftwick-lock.js'

// Instant changes in the pocket puzzle are reflected here when it closes.
// A quarter turn on the case can be made at any point between visits.
export default function riftwick(context,launch=openRiftwick){
  const {scene,shop,bus,track,reduced,cameras}=context
  const still=reduced||!!cameras?.fixed
  const root=new Group()
  root.name=stop.name
  root.position.set(apron.x,apron.y,apron.z)
  root.scale.setScalar(.001)
  const stock=riftwickStock(root)
  const wheels=workLight(root,new MeshBasicMaterial({map:stock.map}))
  const toy=makeRiftwick()
  toy.root.scale.setScalar(1280)
  toy.root.position.set(0,1189,675)
  root.add(toy.root)
  let state=position(opening),selected=1,time=0,strike=-10
  const angles=[...state.pins]
  function pose(age,dt){
    const {lights,open}=state
    const t=still?0:time
    const wave=age<.69?Math.sin(Math.PI*age/.69)**2:0
    toy.root.rotation.y=still?-.103:Math.sin(t*.78)*.148
    toy.pose({panes:lights,time:t,turn:open?1:wave,wind:wave,aim:-.43*wave,
      look:(selected-1.5)*.5+.16*Math.sin(t*1.7),
      blink:still?0:Math.max(0,Math.cos(t*1.84+.83))**234})
    for(const [i,{dial,lens}] of wheels.entries()){
      const angle=-Math.PI*.5*angles[i]
      const target=angle-dial.rotation.z
      dial.rotation.z=still||Math.abs(target)<.001?angle:angle-target*Math.exp(-15*dt)
      lens.visible=!!lights[i]
    }
  }
  function set({pins,index},hit=true){
    state=position(pins)
    selected=Math.min(index,3)
    for(const [i,pin] of pins.entries()){
      const diff=(pin-angles[i])%4
      angles[i]+=diff>2?diff-4:diff< -2?diff+4:diff
    }
    strike=hit?time:-10
    pose(10,still||!hit?1:0)
  }
  function play(){
    launch(context,{pins:state.pins,changed:set,returnLabel:'Return to shelf'})
  }
  function click(i){
    if(state.open){play();return}
    const next=rotate(state.pins,i)
    set({pins:next.pins,index:i})
    const notes=next.open?[2,7,11,14,19,23]:next.lights[i]?[4+i*3,11+i*3]:[-8,1]
    bus?.emit('sound',notes.map((n,j)=>[n,.113*j,.19,.2,1680]))
  }
  const slots=[
    {...lock,label:'Play Riftwick and the four catches',demo:play},
    ...switches.map((u,i)=>({u,w:.3,h:.914,height:.293,
      get label(){return state.open?'Open the mountain':'Turn the '+tools[i].name.toLowerCase()},
      demo:()=>click(i)}))
  ]
  shop?.register({...apron,slots},[],()=>{},stop)
  const {product,bank}=stock
  shop?.register({...apron,front:bank.front/1000,reach:bank.reach/1000,
    slots:bank.slots.map(({u,h,w,height,id})=>({id,u:u/1000,h:h/1000,w:w/1000,height:height/1000}))},
    [product],stock.show,stop)
  bus?.on('start',()=>set({pins:opening,index:1},false))
  pose(10,1)
  scene.add(root)
  track(root,16,.071)
  return now=>{
    const dt=Math.max(0,Math.min(.15,now-time))
    time=now
    if(!still&&root.visible)pose(now-strike,dt)
  }
}
