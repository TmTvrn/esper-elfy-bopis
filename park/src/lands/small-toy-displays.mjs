// The eight small toy displays, built in this order (each in the folder of its land). Order matters: a display that picks no
// group of its own draws into the one the display before it left current.
import {createDisplayKit} from '../props/wall-display-kit.mjs'
import {buildNightcrawlerClub} from './pipe-row/nightcrawler-club.mjs'
import {buildPeppermoonCharms} from './orchard-trail/peppermoon-charms.mjs'
import {buildArchwaysRoller} from './paper-lane/archways-roller.mjs'
import {buildDoodlevoltCase} from './ink-arcade/doodlevolt-case.mjs'
import {buildGhoulPatrol} from './game-night/ghoul-patrol.mjs'
import {buildCloudStack} from './orchard-trail/pop-ops-cloud-stack.mjs'
import {buildRockDrop} from './switchyard/pop-ops-rock-drop.mjs'
import {buildOddbeanPanel} from './diggings/oddbean-letter-panel.mjs'

export default function buildSmallToyDisplays(){
 const kit=createDisplayKit()
 buildNightcrawlerClub(kit)
 buildPeppermoonCharms(kit)
 buildArchwaysRoller(kit)
 buildDoodlevoltCase(kit)
 buildGhoulPatrol(kit)
 buildCloudStack(kit)
 buildRockDrop(kit)
 buildOddbeanPanel(kit)
}
