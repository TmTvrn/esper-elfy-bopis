import {Group,MeshPhongMaterial} from 'three'
import {group} from './toy-workshop.js'
import {deck,kits,controls,nursery} from './firstcrack-feature.js'
import {printRun} from './firstcrack-art.js'
import {inventory} from './firstcrack-stock.js'
import {plush} from './firstcrack-plush.js'
import {rattle} from './firstcrack-rattle.js'
import {rocker} from './firstcrack-rocker.js'
import {panel} from './firstcrack-panel.js'

export default function firstcrack({scene,track,shop,bus,reduced,cameras,art=printRun()}){
  const mat=new MeshPhongMaterial({vertexColors:true,shininess:21,specular:0x443141})
  const root=new Group()
  root.name='Oddle • The First Crack'
  root.position.set(nursery.x,nursery.y,nursery.z)
  root.rotation.y=nursery.yaw
  root.scale.setScalar(.001)
  const show=inventory(root,mat,art)
  const ctx={root:group(root,0,deck),mat,art,bus,reduced,posed:!!cameras?.fixed}
  const games=[plush(ctx),rattle(ctx),rocker(ctx),panel(ctx)]
  const samples=controls.map(({i,j,...slot})=>{
    const toy=games[i][j]
    return {...slot,get label(){return toy.label()},demo:toy.tap}
  })
  shop?.register({...nursery,slots:[...nursery.slots,...samples]},kits,show)
  scene.add(root)
  track(root,10,.042)
  return t=>{
    if(!root.visible||reduced||ctx.posed)return
    for(const row of games)for(const game of row)game.tick(t)
  }
}
