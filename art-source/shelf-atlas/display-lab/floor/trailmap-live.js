import {saddleOfGlass} from './three-trails-ravine.js'
import feature from './trailmap-feature.js'
import {showGear} from './fieldclub-stage.js'
import {daypack} from './trailmap-pack.js'
import {guide} from './trailmap-guide.js'
import {lamp} from './trailmap-lamp.js'

export default function trailmap(ctx){
  return showGear(feature,[daypack,guide,lamp],ctx,saddleOfGlass())
}
