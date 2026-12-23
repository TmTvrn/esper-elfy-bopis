// Curio and charm products, one display in each line's home: the Opal Atelier, the Goo Sluice and the Grin Theatre door.
import {useDisplayGroup} from '../props/product-display.mjs'
import {buildCharmRow} from '../lands/cloud-garden/charm-row.mjs'
import {buildScentRow} from '../lands/cloud-garden/scent-row.mjs'
import {buildMondomoldIsland} from '../lands/pipe-row/mondomold-island.mjs'
import {buildSplitGrinsLogo} from '../lands/grin/split-grins-logo.mjs'

export function buildCurioDisplays() {
  useDisplayGroup('curio2')
  buildCharmRow()
  buildScentRow()
  useDisplayGroup('curio0')
  buildMondomoldIsland()
  useDisplayGroup('curio1')
  buildSplitGrinsLogo()
}
