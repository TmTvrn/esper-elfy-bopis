import feature from './coatroom-feature.js'
import {studio} from './coatroom-stage.js'
import {room} from './coatroom-wall.js'
import {airbrush} from './coatroom-airbrush.js'
import {lantern} from './coatroom-lantern.js'

export default function coatroom(ctx){
  return studio(feature,[room,airbrush,lantern],ctx)
}
