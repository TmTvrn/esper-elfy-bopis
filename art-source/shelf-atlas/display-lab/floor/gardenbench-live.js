import feature from './gardenbench-feature.js'
import {nursery} from './gardenbench-stage.js'
import {furrow} from './gardenbench-furrow.js'
import {terrace} from './gardenbench-terrace.js'
import {clayLetters} from './gardenbench-clay.js'
import {roller} from './gardenbench-flock.js'

export default function gardenbench(ctx){
  return nursery(feature,[furrow,terrace,clayLetters,roller],ctx)
}
