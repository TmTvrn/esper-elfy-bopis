import feature from './stillgrove-feature.js'
import {nursery} from './gardenbench-stage.js'
import {eden} from './stillgrove-eden.js'
import {turningTree} from './stillgrove-tree.js'
import {windowSprout} from './stillgrove-window.js'
import {mist} from './stillgrove-mist.js'

export default function stillgrove(ctx){
  return nursery(feature,[eden,turningTree,windowSprout,mist],ctx)
}
