import {Group} from 'three'
import feature,{axis,bank,kits,side,site} from './inkmaze-feature.js'
import {maze} from './inkmaze-board.js'
import {wheels} from './inkmaze-wheel.js'
import {puzzlePrints} from './inkmaze-packs.js'

export default function inkmaze({scene,track,shop,reduced,bus}){
  const group=new Group()
  group.name=feature.stop.name
  group.position.set(site.x,site.y,site.z)
  group.rotation.y=bank.yaw
  scene.add(group)
  const {plate,show}=puzzlePrints(group)
  const games=[maze,wheels].map((make,i)=>{
    const root=new Group()
    root.name=kits[i].name+' puzzle'
    root.position.set((i?side:-side),axis,.212)
    root.scale.setScalar(.001)
    group.add(root)
    return make(root,plate,!shop)
  })
  let clock=0
  function activate({key,i}){
    const lane=key==='maze'||key==='arrow'?0:1,game=games[lane]
    if(game.action&&clock<game.end)return
    const action=game.play(i)
    game.action=reduced?null:action
    game.start=clock
    game.end=clock+action.duration
    slots[lane].label=game.label()
    action.pose(reduced?3:0)
    bus?.emit('sound',action.notes)
  }
  const slots=bank.slots.map(s=>s.id?s:{...s,demo:()=>activate(s)})
  shop?.register({...bank,slots},kits,show,feature.stop)
  track(group,10,.13)
  return t=>{
    clock=t
    if(!shop||reduced||!group.visible)return
    for(const game of games)if(game.action){
      game.action.pose(t-game.start)
      if(t>=game.end)game.action=null
    }
  }
}
