// Toy displays that stand in three lands, built in one step. The call order is the drawing order.
import {buildAisleSigns} from './switchyard/aisle-signs.mjs'
import {buildGyrewayGate} from './cloud-garden/gyreway-gate.mjs'
import {buildMoterayRaygun} from './cloud-garden/moteray-raygun.mjs'
import {buildRelayWorks} from './switchyard/relay-works.mjs'
import {buildPhaseCore} from './switchyard/phase-core.mjs'
import {buildGlideprintsBoard} from './switchyard/glideprints-board.mjs'
import {buildTuggleToy} from './orchard-trail/tuggle-toy.mjs'

export default function buildLargeToyDisplays(){
 buildAisleSigns()
 buildGyrewayGate()
 buildMoterayRaygun()
 buildRelayWorks()
 buildPhaseCore()
 buildGlideprintsBoard()
 buildTuggleToy()
}
