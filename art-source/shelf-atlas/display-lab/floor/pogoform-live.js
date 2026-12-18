import {Group,MeshPhongMaterial} from 'three'
import feature,{demo,furniture,mat,ticket} from './pogoform-feature.js'
import {claimCards,printRun} from './pogoform-cards.js'
import {corduroy} from './pogoform-cloth.js'
import {quiltFault} from './three-trails-quilt.js'
import {six} from './pogoform-six.js'

export default function pogoform({scene,track,bus,shop,reduced,cameras,art=printRun()}){
  const root=new Group()
  root.name=feature.stop.name
  root.position.set(mat.x,mat.y,mat.z)
  root.scale.setScalar(.001)
  const paint=new MeshPhongMaterial({vertexColors:true,shininess:15,specular:0x30212c})
  const show=claimCards(root,paint,art)
  const cloth=corduroy()
  root.add(quiltFault(cloth))
  const game=six({root,cloth,bus,reduced,posed:!!cameras?.fixed})
  const slots=[ticket,{...demo,get label(){return game.label()},demo:game.tap}]
  shop?.register({...mat,slots},[furniture],show,feature.stop)
  scene.add(root)
  track(root,9,.053)
  return t=>{if(root.visible&&!reduced&&!cameras?.fixed)game.tick(t)}
}
