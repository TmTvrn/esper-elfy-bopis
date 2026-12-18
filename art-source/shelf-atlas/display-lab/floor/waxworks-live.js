import feature from './waxworks-feature.js'
import {studio} from './coatroom-stage.js'
import {pens} from './waxworks-pens.js'
import {pods} from './waxworks-pods.js'
import {stars} from './waxworks-stars.js'

export default function waxworks(ctx){
  return studio(feature,[pens,pods,stars],ctx)
}
