// Toy displays that stand in three lands, built in one step. The call order is the drawing order.
import {buildAisleSigns} from '../lands/switchyard/aisle-signs.mjs'
import {buildGyrewayGate} from '../lands/cloud-garden/gyreway-gate.mjs'
import {buildMoterayRaygun} from '../lands/cloud-garden/moteray-raygun.mjs'
import {buildRelayWorks} from '../lands/switchyard/relay-works.mjs'
import {buildPhaseCore} from '../lands/switchyard/phase-core.mjs'
import {buildGlideprintsBoard} from '../lands/switchyard/glideprints-board.mjs'
import {buildTuggleToy} from '../lands/orchard-trail/tuggle-toy.mjs'

export function buildLargeToyDisplays() {
  buildAisleSigns()
  buildGyrewayGate()
  buildMoterayRaygun()
  buildRelayWorks()
  buildPhaseCore()
  buildGlideprintsBoard()
  buildTuggleToy()
}
