import {CylinderGeometry,Group,Mesh,MeshBasicMaterial} from 'three'
import feature,{bank,dial,drum,packs} from './patchjam-feature.js'
import {studioPacks} from './patchjam-packs.js'
import {mixer} from './patchjam-mix.js'
import {drumHead} from './patchjam-wave.js'
import {jackAim} from './patchbay-synth.js'
import {loopDesk} from './patchbay-desk.js'
import {openLoop} from './patchbay-loop-launch.js'
import {waveBeat,waveColors} from './echo-pulse.js'
import {effects,noiseBand,patchChord,playWave,tapWave,turnMix} from './noise-band.js'

export default function patchjam(context,launch=openLoop){
  const {scene,track,player,cameras,shop,bus,reduced}=context
  const rack=new Group()
  rack.name=feature.stop.name
  rack.position.set(bank.x,bank.y,bank.z)
  rack.rotation.y=bank.yaw
  const {badge,show}=studioPacks(rack)
  const head=drumHead(badge),panel=mixer(badge)
  for(const [toy,x,z] of [[head,drum,.47],[panel,dial,.46]]){
    toy.root.position.set(x,.388,z)
    toy.root.scale.setScalar(.001)
    rack.add(toy.root)
  }
  const title=badge('patch',.319,.063)
  title.position.set(1.124,.557,.569)
  rack.add(title)
  const band=noiseBand(bus)
  const lens=new CylinderGeometry(.032,.032,.02,18).rotateX(Math.PI/2)
  const memory=band.wave.map((_,i)=>{
    const lamp=new Mesh(lens,new MeshBasicMaterial())
    lamp.name='Wave memory '+(i+1)
    lamp.position.set(.795,.5-i*.111,.597)
    rack.add(lamp)
    return lamp
  })
  let time=0,recorded=-1,step=0,until=-1
  function pose(t){
    const count=reduced?3:Math.floor((t-recorded)/waveBeat)+1
    while(recorded>=0&&step<3&&step<count){
      head.tap(band.wave[step],recorded+step*waveBeat)
      step++
    }
    for(const [i,lamp] of memory.entries()){
      lamp.material.color.set(waveColors[band.wave[i]])
      lamp.scale.setScalar(!reduced&&recorded>=0&&count===i+1?1.25:1)
    }
    head.pose(t,reduced)
    panel.pose(t,band.mode,reduced)
  }
  function play(i){
    let cue
    until=time+1.34
    recorded=-1
    if(i<3){
      head.tap(i,time)
      cue=tapWave(band,i)
    }else if(i===3){
      panel.affect(time)
      cue=turnMix(band)
      slots[i].label=effects[band.mode]+' · Turn the effects dial'
    }else if(i===4){
      panel.playback(time)
      recorded=time
      step=0
      cue=playWave(band)
    }else{
      const {socket,bend}=jackAim(player,cameras.eyes.position.y)
      cue=patchChord(band,socket,bend)
      slots[i].label='Patch '+band.sockets.map(n=>n+1).join(' + ')+' · Step to bend'
    }
    pose(time)
    bus?.emit('sound',cue)
  }
  const slots=bank.slots.map((slot,i)=>slot.id?slot:{...slot,demo:()=>play(i)})
  if(shop){
    band.attached=true
    shop.register({...bank,slots},packs,show)
    bus?.on?.('start',()=>{
      recorded=-1
      for(const [i,slot] of slots.entries())if(!slot.id)slot.label=bank.slots[i].label
      pose(time)
    })
  }
  loopDesk(rack,context,launch)
  pose(0)
  scene.add(rack)
  track(rack,8,.061)
  return t=>{
    time=t
    if(!rack.visible||!shop||reduced||until<0)return
    pose(t)
    if(t>=until)until=-1
  }
}
