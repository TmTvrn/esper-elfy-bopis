// Outdoors: the mountain front, plaza, parking, Drive Up, pond and tram: everything modelled new for the present plan. Coordinates here are the plan's own (layout.json), so nothing in
// this file is carried by relocate.mjs. Draw with the kit in park/kit.mjs or with group()/box() from ../model.mjs.
import {buildMountain} from '../building/mountain.mjs'
import {buildCliffRooms} from './cliff-rooms.mjs'
import {buildYardScreen} from './freight-yard-screen.mjs'
import {buildSmellPosts} from '../props/smell-post.mjs'
import {buildShore} from './shore.mjs'
import {buildLake} from './lake.mjs'
import {buildLakeLife} from './lake-life.mjs'
import {buildNightCircuitBeam} from './night-circuit-beam.mjs'
import {buildBayIslands} from './bay-islands.mjs'
import {buildRoofs} from '../building/old-roof.mjs'
import {buildRailStation} from './rail-station.mjs'
import {buildCarPark} from './car-park.mjs'
import {buildBuildingFront} from './building-front.mjs'
import {buildSpiralGarden} from './spiral-garden.mjs'
import {buildGardenPaths} from './garden-paths.mjs'
import './landscape/kit.mjs'
import './story-props.mjs'

export function buildOutdoors() {
  buildMountain()
  buildCliffRooms()
  buildYardScreen()
  buildSmellPosts()
  buildRoofs()
  buildRailStation()
  buildCarPark()
  buildBuildingFront()
  buildSpiralGarden()
  buildGardenPaths()
  buildShore()
  buildLake()
  buildLakeLife()
  buildNightCircuitBeam()
  buildBayIslands()
}
