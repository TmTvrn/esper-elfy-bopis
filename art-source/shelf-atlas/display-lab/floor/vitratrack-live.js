import {Group} from 'three'
import {smooth} from './toy-workshop.js'
import feature,{action,corner} from './vitratrack-feature.js'
import {glow,stonePrints,tiles} from './vitratrack-stone.js'

const turnTime=.547,pulseTime=1.063
export default function vitratrack({scene,track,bus,shop,cameras,reduced,press=stonePrints()}){
  const root=new Group(),{paving,disc}=tiles(press),{current,pulse,light}=glow()
  root.name=feature.stop.name
  root.scale.setScalar(.001)
  root.position.set(corner.x,corner.y,corner.z)
  root.add(paving,disc,current,pulse)
  let turns=cameras?.fixed?0:-2,clock=0,start=null
  const pose=n=>{disc.rotation.y=-n*Math.PI/2}
  const linked=()=>turns%4===0
  function arrive(){
    light(1)
    bus?.emit('vitra-charge')
    bus?.emit('sound',[[11,0,.197,.05,1770],[18,.081,.201,.044,2300]])
  }
  pose(turns)
  light(linked()?1:0)
  const slot={...action,
    get label(){return linked()?'Break the copper circuit':'Turn the Vitra corner'},
    demo(){
      if(start!==null)return
      if(linked())bus?.emit('vitra-open')
      turns++
      light(0)
      bus?.emit('sound',[[-7,0,.132,.058,900],[2,.36,.114,.045,1280]])
      if(!reduced){start=clock;return}
      pose(turns)
      if(linked())arrive()
    }
  }
  shop?.register({...corner,slots:[slot]},[],()=>{},feature.stop)
  scene.add(root)
  track(root,10,.031)
  return t=>{
    clock=t
    if(start===null)return
    const elapsed=Math.max(0,t-start)
    pose(turns-1+smooth(Math.min(1,elapsed/turnTime)))
    if(elapsed<turnTime)return
    if(linked()){
      const progress=(elapsed-turnTime)/pulseTime
      if(progress<1){light(progress);return}
      arrive()
    }
    start=null
  }
}
