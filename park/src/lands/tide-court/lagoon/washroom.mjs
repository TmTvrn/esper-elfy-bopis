// The towel shelf and the washroom of the Little Lagoon (issue 201). The shelf end stands at the right of the table; its porthole side faces
// the table, the folded towels lie at its near end. Behind it, against the far wall: three brass mirrors over the stone counter.
import {Set3} from '../../../style/pbr/kit.mjs'
import {shelf} from './washroom/shelf.mjs'
import {basins} from './washroom/basins.mjs'

export const ready = true
export function build() {
  const s = new Set3('washroom')
  shelf(s)
  basins(s)
  return {group: s.finish()}
}
