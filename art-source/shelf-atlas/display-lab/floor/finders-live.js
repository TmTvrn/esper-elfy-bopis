import {Group} from 'three'
import {smooth} from './toy-workshop.js'
import feature,{bank,book,buttons,pages,sale,spread} from './finders-feature.js'
import {binding} from './finders-binding.js'
import {bookPress} from './finders-press.js'
import {openFinders} from './finders-launch.js'

// All progress belongs to this visit, even if the visitor closes the
// book and comes back from a different department. The hunt and the
// cover stock never affect one another.
export default function finders(context,launch=openFinders){
  const {scene,shop,track,bus,reduced}=context
  const root=new Group()
  root.name=feature.stop.name
  root.position.set(bank.x,bank.y,bank.z)
  root.rotation.y=bank.yaw
  root.scale.setScalar(.001)
  const {ring,slide,light,show}=binding(root,bookPress())
  const found=new Set()
  let clock=0,move
  function choose(i){
    const x=buttons[i].u*1000
    if(reduced)slide(x)
    else move={start:clock,from:ring.position.x,to:x}
  }
  function finished(result){
    for(const i of result.found)if(buttons[i])found.add(i)
    light(Array.from(found))
    if(buttons[result.index])choose(result.index)
  }
  function read(index){
    if(index!=null)choose(index)
    launch(context,{index,found:Array.from(found),finished,returnLabel:'Return to shelf'})
  }
  const slots=[{
    ...spread,get label(){
      if(!found.size)return 'Open Finders and Keepers'
      if(found.size===pages.length)return 'Read the complete collection'
      return 'Resume the hunt · '+found.size+' / '+pages.length
    },
    demo:()=>read()
  },...buttons.map((button,i)=>({
    ...button,get label(){return (found.has(i)?'Found · ':'Find · ')+pages[i]},
    demo:()=>read(i)
  })),sale]
  bus?.on?.('start',()=>{
    found.clear()
    light([])
    move=null
    slide(buttons[1].u*1000)
  })
  shop?.register({...bank,slots},[book],show,feature.stop)
  scene.add(root)
  track(root,10,.1)
  return t=>{
    clock=t
    if(!move)return
    const f=smooth((t-move.start)/.57)
    slide(move.from+(move.to-move.from)*f)
    if(f===1)move=null
  }
}
