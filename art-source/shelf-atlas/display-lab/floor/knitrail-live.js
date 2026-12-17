import {Group,MeshPhongMaterial} from 'three'
import {group} from './toy-workshop.js'
import {corduroy} from './pogoform-cloth.js'
import feature,{kits,rail,samples} from './knitrail-feature.js'
import {knit} from './knitrail-fabric.js'
import {printRun} from './knitrail-art.js'
import {inventory} from './knitrail-stock.js'
import {jacket,cape} from './knitrail-weather.js'
import {sorbetKnit,heartKnit} from './knitrail-orchid.js'
import {wrap} from './knitrail-blends.js'
import {pockets} from './knitrail-zip.js'
import {expedition} from './knitrail-packier.js'

export default function knitrail({scene,track,bus,shop,reduced,cameras,art=printRun()}){
  const frame=new Group()
  frame.name=feature.stop.name
  frame.position.set(rail.x,rail.y,rail.z)
  frame.scale.setScalar(.001)
  const mat=new MeshPhongMaterial({vertexColors:true,shininess:22,specular:0x452136})
  const root=group(frame),posed=!!cameras?.fixed
  const ctx={root,bus,mat,art,cloth:corduroy(),knit:knit(),reduced,posed}
  const show=inventory(frame,ctx)
  const games=[jacket,cape,sorbetKnit,heartKnit,wrap,pockets,expedition].map((make,i)=>
    make({...ctx,root:group(root,kits[i].x,1380,635)}))
  const demos=samples.map((slot,i)=>({...slot,get label(){return games[i].label()},demo:games[i].tap}))
  shop?.register({...rail,slots:[...rail.slots,...demos]},kits,show,feature.stop)
  scene.add(frame)
  track(frame,26,.042)
  track(root,11,.12)
  return t=>{
    if(!frame.visible||!root.visible||reduced||posed)return
    for(const game of games)game.tick(t)
  }
}
