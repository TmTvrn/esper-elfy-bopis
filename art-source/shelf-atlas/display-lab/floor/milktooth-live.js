import {Group} from 'three'
import {mab} from './milktooth-feature.js'
import {liner,crown} from './enamel-crown.js'

export default function milktoothLive({scene,track}){
  // The original concertina and miniature sit behind the new blister
  // opening. There is only one clear film in front of her face.
  const room=new Group()
  room.name='Mab Milktooth • folded window'
  room.position.set(mab.x,mab.y,mab.z)
  room.rotation.y=Math.PI
  liner(room)
  scene.add(room)
  track(room,16)
  crown(scene,track)
}
