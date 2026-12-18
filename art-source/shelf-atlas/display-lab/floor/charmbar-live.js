import {Group,MeshPhongMaterial} from 'three'
import {group} from './toy-workshop.js'
import {corduroy} from './pogoform-cloth.js'
import feature,{back,controls,kits} from './charmbar-feature.js'
import {printRun} from './charmbar-art.js'
import {inventory} from './charmbar-stock.js'
import {blinkcase,velvetComet} from './charmbar-orbits.js'
import {clinkClub} from './charmbar-music.js'
import {charmstorm,loopie} from './charmbar-links.js'
import {staticBloom} from './charmbar-static.js'

export default function charmbar({scene,track,bus,shop,reduced,cameras,art=printRun()}){
  const root=new Group(),posed=!!cameras?.fixed
  root.name=feature.stop.name
  root.position.set(back.x,back.y,back.z)
  root.rotation.y=back.yaw
  root.scale.setScalar(.001)
  const mat=new MeshPhongMaterial({vertexColors:true,shininess:47,specular:0x704750})
  const ctx={root,mat,bus,art,reduced,posed,cloth:corduroy()}
  const show=inventory(ctx)
  const games=[blinkcase,staticBloom,clinkClub,charmstorm,loopie,velvetComet].map((make,i)=>
    make({...ctx,root:group(root,kits[i].x,916)}))
  const demos=controls.map((slot,i)=>({...slot,get label(){return games[i].label()},demo:games[i].tap}))
  shop?.register({...back,slots:[...back.slots,...demos]},kits,show,feature.stop)
  scene.add(root)
  track(root,11,.044)
  return t=>{
    if(!root.visible||reduced||posed)return
    for(const game of games)game.tick(t)
  }
}
