// Level 2: the call list of everything built on the upper floor in the present plan's own coordinates, so nothing built from here
// is carried by relocate.mjs. The call order is the drawing order.
import {buildTrailGiantAndCamp} from '../lands/orchard-trail/trail-giant-and-camp.mjs'
import {buildQuietGarden} from '../lands/cloud-garden/quiet-garden.mjs'
import {buildShopPortals} from '../lands/attic/shop-portals.mjs'
import {buildChoirConductorAndWeaver} from '../lands/cloud-garden/choir-conductor-and-weaver.mjs'
import {buildBarkWallsAndRootTheatre} from '../lands/orchard-trail/bark-walls-and-root-theatre.mjs'
import {buildLivedInDetails} from '../lands/attic/lived-in-details.mjs'
import {runTidekeeper} from '../motion/tidekeeper.mjs'
import {buildSpringSurrounds} from '../building/spring-surrounds.mjs'
import {buildSpringCeiling} from '../building/spring-ceiling.mjs'
import {buildAtticTideActs} from '../lands/attic/turn-of-the-tide-acts.mjs'
import {buildWallScenes} from '../lands/attic/wall-scenes.mjs'
import {gather} from '../core/lean-builder.mjs'
import {buildGreatLamps} from '../lands/attic/great-lamps.mjs'
import {buildWallCorners} from '../lands/attic/wall-corners.mjs'
import {buildDressRunway} from '../lands/cloud-garden/dress-runway.mjs'
import {buildGeodeDoor} from '../lands/cloud-garden/geode-door.mjs'

export function buildAttic() {
  buildTrailGiantAndCamp()
  buildQuietGarden()
  buildShopPortals()
  buildChoirConductorAndWeaver()
  buildBarkWallsAndRootTheatre()
  buildSpringSurrounds()
  buildSpringCeiling()
  buildLivedInDetails()
  buildWallScenes()
  buildAtticTideActs()
  buildGreatLamps()
  buildWallCorners()
  buildGeodeDoor()
  buildDressRunway()
  gather()
  runTidekeeper()
}
