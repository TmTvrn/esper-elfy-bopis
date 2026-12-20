// Snapshot the earlier design proxy in memory. No changes to game geometry.
import {buildFloor} from '../../../../art-source/shelf-atlas/display-lab/floor/plan.js'
import {sketch} from '../sketch.mjs'
process.stdout.write(JSON.stringify(sketch(buildFloor().world.solids)))
