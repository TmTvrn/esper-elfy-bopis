import {passage} from './workshop-passage.js'
import {nooks} from './workshop-nook.js'
import {makeRiftwick} from './riftwick.js'
export default function workshop(context){
  passage(context)
  return nooks(context,makeRiftwick)
}
