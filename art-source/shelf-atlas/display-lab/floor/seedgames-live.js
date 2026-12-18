import feature from './seedgames-feature.js'
import {nursery} from './gardenbench-stage.js'
import {balanceTree} from './seedgames-balance.js'
import {bloomTurbo} from './seedgames-bloom.js'

export default function seedgames(ctx){
  return nursery(feature,[balanceTree,bloomTurbo],ctx)
}
