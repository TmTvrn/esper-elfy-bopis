import feature from './fieldclub-feature.js'
import {showGear} from './fieldclub-stage.js'
import {shelter} from './fieldclub-shelter.js'
import {flask} from './fieldclub-flask.js'
import {cook} from './fieldclub-cook.js'
import {beacon} from './fieldclub-beacon.js'

export default function fieldclub(ctx){
  return showGear(feature,[shelter,flask,cook,beacon],ctx)
}
