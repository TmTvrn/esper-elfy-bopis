import {forecourtSheet,forecourtCards} from './forecourt-post-layout.js'
import {postcards} from './luna-postcards.js'
import {descent} from './forecourt-lightbox.js'
import {regatta} from './forecourt-fare.js'
import {span} from './forecourt-arch.js'

export function forecourtPost({scene,track,reduced}){
  const picture=postcards(forecourtSheet,forecourtCards)
  const shuttle=descent(picture),stamp=regatta(picture),train=span(picture)
  scene.add(shuttle,stamp,train.root)
  track(shuttle,42,.08)
  track(stamp,23,.04)
  track(train.root,64,.36)
  return t=>{
    if(!reduced&&train.root.visible)train.pose(t)
  }
}
