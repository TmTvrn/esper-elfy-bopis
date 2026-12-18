import {Group} from 'three'
import {artLayer} from './peg-display.js'
import {carton} from './fitted-box.js'
import feature,{bank,colors,packs,stages,stamps} from './pocketjam-feature.js'
import {crown,crownGame} from './pocketjam-crown.js'
import {vase} from './pocketjam-vase.js'
import {rift} from './pocketjam-rift.js'
import {pod} from './pocketjam-pod.js'
import {beat,beats,noiseBand,playBand,pluck,stroke} from './noise-band.js'

function display(){
  const rack=new Group()
  rack.name=feature.stop.name
  rack.position.set(bank.x,bank.y,bank.z)
  rack.rotation.y=bank.yaw
  const url=new URL('../prints/vendors/pocketjam.webp',import.meta.url)
  // The three live pads replace the top of the Rift master.
  const [x,y,w,h]=stamps.rift
  const marks={...stamps,rift:[x,y+94,w,h-94]}
  const layer=artLayer(rack,url,marks,[2048,2048])
  for(const p of packs)layer.stock(p,{carton:carton(p,layer)},p.u,p.base>.9?.927:.267,.064)
  const models=[crown,vase,rift,pod].map((build,i)=>{
    const toy=build(layer.badge),stage=stages[i]
    toy.root.position.set(stage.u,stage.y,-.116)
    toy.root.name=packs[i].name+' trial'
    toy.root.scale.setScalar(.001)
    rack.add(toy.root)
    return toy
  })
  return {rack,models,show:layer.show}
}
export default function pocketjam({scene,track,shop,bus,reduced}){
  const {rack,models:[bells,flowers,drums,pixel],show}=display()
  const band=noiseBand(bus)
  let game=crownGame(band),time=0,until=-1,events=[]
  function pose(t){
    while(events.length&&events[0].at<=t){
      const {at,fire}=events.shift()
      fire(at)
    }
    bells.pose(t,game.state,reduced)
    flowers.pose(t,reduced)
    drums.pose(t,reduced)
    pixel.pose(t,band,reduced)
  }
  function cue(dt,fire){if(!reduced)events.push({at:time+dt,fire})}
  function beadLights(offset){
    for(const [i,key] of band.pods.entries())
      cue((i+offset)*beats[band.speed],t=>pixel.tap(key,t,i))
  }
  function rhythm(){
    beadLights(0)
    return band.pods.flatMap((key,i)=>beat(key,i*beats[band.speed]))
  }
  function ensemble(){
    const d=beats[band.speed]
    flowers.press(time)
    for(const [i,key] of band.crown.entries())cue((1+i)*d,t=>bells.strike(key,i%2,t))
    cue(4*d,t=>drums.hit(band.rift,t))
    beadLights(4)
    for(const [i,key] of band.strings.entries())cue((5+i)*d,t=>flowers.pluck(key,t))
    return playBand(band)
  }
  function play(slot){
    let notes
    const {kind,key}=slot
    const state=game.state
    events=[]
    bells.cancel()
    until=time+4.1
    if(kind==='challenge'){
      notes=game.start()
      if(!reduced)bells.sequence(state.keys,state.hand,time)
    }else if(kind==='crown'){
      const result=game.hit(key)
      notes=result.notes
      bells.strike(key,result.hand,time,result.ok===false)
      if(!reduced&&state.playing&&result.hand!==state.hand)
        bells.sequence(state.keys,state.hand,time+.43)
    }else if(kind==='flower'){
      band.strings=[...band.strings.slice(1),key]
      flowers.pluck(key,time)
      notes=pluck(key)
    }else if(kind==='drum'){
      band.rift=key
      drums.hit(key,time)
      notes=stroke(key)
    }else if(kind==='bead'){
      const first=band.pods.length<4
      band.pods=[...band.pods,key].slice(-4)
      pixel.tap(key,time,3,first)
      notes=beat(key)
    }else if(kind==='tempo'){
      pixel.turn(time,band.speed)
      band.speed=(band.speed+1)%beats.length
      slot.label=['Steady','Quick','Slow'][band.speed]+' · Turn the tempo dial'
      notes=rhythm()
    }else if(kind==='rhythm'){
      pixel.press(time)
      notes=rhythm()
    }else if(kind==='band')notes=ensemble()
    if(state.playing){
      const hand=state.hand?'Gold':'Blue'
      slots[0].label=hand+' · '+colors[state.keys[state.index]]+' next · Replay'
    }else if(state.won)slots[0].label='Both matched · Play again'
    else slots[0].label=bank.slots[0].label
    events.sort((a,b)=>a.at-b.at)
    pose(time)
    bus?.emit('sound',notes)
  }
  const slots=bank.slots.map(original=>{
    if(original.id)return original
    const slot={...original,demo:()=>play(slot)}
    return slot
  })
  if(shop){
    shop.register({...bank,slots},packs,show)
    bus?.on?.('start',()=>{
      events=[]
      until=-1
      for(const toy of [bells,flowers,drums,pixel])toy.reset()
      game=crownGame(band)
      for(const [i,slot] of slots.entries())if(!slot.id)slot.label=bank.slots[i].label
      pose(time)
    })
  }
  pose(0)
  scene.add(rack)
  track(rack,8,.075)
  return t=>{
    time=t
    if(!rack.visible||!shop||reduced||until<0)return
    pose(t)
    if(t>=until)until=-1
  }
}
