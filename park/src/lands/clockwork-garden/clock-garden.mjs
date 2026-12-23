// The Clock Garden (floor 1, x -35.5..-26, z 39..52, ceiling 4.7 m): a brass chime post strikes one note and a marble runs
// past wind-up toy stations to a catch bowl. Groups: 'clock1' by day, 'night1' for the Night button.
import {clockGardenKit} from './clock-garden-kit.mjs'
import {buildGalleryPanels,buildMarbleTrack} from './marble-run.mjs'
import {buildWallGears} from './clock-wall-gears.mjs'
import {buildMarbleLaunch} from './marble-launch.mjs'
import {buildWindUpStations,buildGearBloomStation} from './wind-up-stations.mjs'
import {buildClockCounters} from './clock-counters.mjs'
import {buildPocketGardens,buildFloorLightAndVault} from './clock-garden-room.mjs'
import {finishAndLightClockGarden} from './clock-garden-night.mjs'
export default function buildClockGarden(){
 const kit=clockGardenKit()
 buildGalleryPanels(kit);buildWallGears(kit);buildMarbleLaunch(kit);buildMarbleTrack(kit);buildWindUpStations(kit);buildClockCounters(kit);buildPocketGardens(kit);buildFloorLightAndVault(kit);buildGearBloomStation(kit);finishAndLightClockGarden(kit)
}
export {marbleRuns} from './clock-garden-kit.mjs'
