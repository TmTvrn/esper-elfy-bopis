import cradle from './cradle-feature.js'
import canal from './canal-feature.js'
import rainfilm from './rainfilm-feature.js'
import sipzip from './sipzip-feature.js'
import chill from './chill-feature.js'
import milktooth from './milktooth-feature.js'
import zipper from './zipper-feature.js'
import pitlane from './pitlane-feature.js'
import pour from './pour-feature.js'
import orbitloom from './orbitloom-feature.js'
import terrain from './terrain-feature.js'

// Art, geometry and camera share a key. This file is also used in Node
// to serve the list of prints and to reconstruct the walkable plan.
export const features={chill,sipzip,rainfilm,canal,cradle,milktooth,zipper,pitlane,pour,orbitloom,terrain}
export const featureStops=Object.fromEntries(Object.entries(features)
  .filter(([,item])=>item.stop).map(([key,item])=>[key,item.stop]))
export const featurePrints=Object.values(features).flatMap(item=>item.prints??[])
