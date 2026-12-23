// The eight small toy displays, built in this order (each in the folder of its land). Order matters: a display that picks no
// group of its own draws into the one the display before it left current.
import {createDisplayKit} from '../props/wall-display-kit.mjs'
import {buildNightcrawlerClub} from '../lands/pipe-row/nightcrawler-club.mjs'
import {buildPeppermoonCharms} from '../lands/orchard-trail/peppermoon-charms.mjs'
import {buildArchwaysRoller} from '../lands/paper-lane/archways-roller.mjs'
import {buildDoodlevoltCase} from '../lands/ink-arcade/doodlevolt-case.mjs'
import {buildGhoulPatrol} from '../lands/game-night/ghoul-patrol.mjs'
import {buildCloudStack} from '../lands/orchard-trail/pop-ops-cloud-stack.mjs'
import {buildRockDrop} from '../lands/switchyard/pop-ops-rock-drop.mjs'
import {buildOddbeanPanel} from '../lands/diggings/oddbean-letter-panel.mjs'

export function buildSmallToyDisplays() {
  const kit = createDisplayKit()
  buildNightcrawlerClub(kit)
  buildPeppermoonCharms(kit)
  buildArchwaysRoller(kit)
  buildDoodlevoltCase(kit)
  buildGhoulPatrol(kit)
  buildCloudStack(kit)
  buildRockDrop(kit)
  buildOddbeanPanel(kit)
}
