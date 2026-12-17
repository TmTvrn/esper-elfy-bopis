import firstcrack from './firstcrack-feature.js'
import scentbar from './scentbar-feature.js'
import sproutlab from './sproutlab-feature.js'
import foodline from './foodline-feature.js'
import traildeck from './traildeck-feature.js'
import updraft from './updraft-feature.js'
import treats from './treats-feature.js'
import gearbench from './gearbench-feature.js'
import lockworks from './lockworks-feature.js'
import frostbox from './frostbox-feature.js'
import curiopacks from './curio-feature.js'
import cooler from './cooler-feature.js'
import pocketduo from './pocket-feature.js'
import monstermaker from './monster-feature.js'
import gunkworks from './gunkworks-feature.js'
import deepglow from './deep-glow-feature.js'
import pondpals from './pondpals-feature.js'
import boatyard from './tide-feature.js'
import goowells from './goowells-feature.js'
import grins from './grins-feature.js'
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
export const features={chill,cooler,treats,frostbox,sipzip,rainfilm,canal,boatyard,pondpals,gearbench,traildeck,cradle,deepglow,milktooth,grins,curiopacks,lockworks,updraft,firstcrack,sproutlab,scentbar,goowells,gunkworks,monstermaker,zipper,pitlane,pocketduo,pour,foodline,orbitloom,terrain}
export const featureStops=Object.fromEntries(Object.entries(features)
  .filter(([,item])=>item.stop).map(([key,item])=>[key,item.stop]))
export const featurePrints=Object.values(features).flatMap(item=>item.prints??[])
