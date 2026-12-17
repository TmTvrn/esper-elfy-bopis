import {Group,MeshPhongMaterial} from 'three'
import {group} from './toy-workshop.js'
import {corduroy} from './pogoform-cloth.js'
import feature,{controls,deck,kits,wall} from './pillowforts-feature.js'
import {printRun} from './pillowforts-art.js'
import {inventory} from './pillowforts-stock.js'
import {picnic} from './pillowforts-picnic.js'
import {plushtosh,snugbug} from './pillowforts-cushions.js'
import {peppermoon} from './pillowforts-peppermoon.js'
import {bloblight} from './pillowforts-bloblight.js'

export default function pillowforts({scene,track,bus,shop,reduced,cameras,art=printRun()}){
  const root=new Group()
  root.name=feature.stop.name
  root.position.set(wall.x,wall.y,wall.z)
  root.scale.setScalar(.001)
  const mat=new MeshPhongMaterial({vertexColors:true,shininess:14,specular:0x38242d})
  const show=inventory(root,mat,art)
  const ctx={root:group(root,0,deck),mat,cloth:corduroy(),bus,art,reduced,posed:!!cameras?.fixed}
  const games=[picnic(ctx),plushtosh(ctx),snugbug(ctx),peppermoon(ctx),bloblight(ctx)]
  const samples=controls.map(({i,j,...slot})=>{
    const game=games[i][j]
    return {...slot,get label(){return game.label()},demo:game.tap}
  })
  shop?.register({...wall,slots:[...wall.slots,...samples]},kits,show,feature.stop)
  scene.add(root)
  track(root,10,.042)
  return t=>{
    if(!root.visible||reduced||ctx.posed)return
    for(const row of games)for(const game of row)game.tick(t)
  }
}
