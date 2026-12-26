// The rear gallery: the deck over the stocked shelf, seven turned pedestals and the hoops behind the figures.
import {Set3, block, turned, ring} from '../../../style/pbr/kit.mjs'
import {BRASS, OLD_BRASS, WINE, BAYS, DECK} from './looks.mjs'
export const ready = false
/** Where figure i stands: its feet and how large it is made. */
export const stand = i => (i === 3 ? {at: [1.5, 2.36, -6.6], tall: 2.0} : {at: [BAYS[i], 2.46, -6.75], tall: [1.35, 1.35, 1.45, 0, 1.4, 1.35, 1.2][i]})
export function build() {
  const s = new Set3('gallery') // rough boxes, to be replaced
  s.add('enamel', block(8.5, 0.16, 0.72, 0.02), {at: [1.5, 2.2, -6.92], ...WINE})
  s.add('brass', block(8.56, 0.05, 0.1, 0.02), {at: [1.5, 2.26, -6.55], ...OLD_BRASS})
  BAYS.forEach((x, i) => {
    const r = i === 3 ? 0.8 : 0.52,
      top = stand(i).at[1]
    s.add('brass', turned([[r, 0], [r, 0.04], [r * 0.92, 0.06], [r * 0.86, top - DECK - 0.02], [r * 0.8, top - DECK], [0, top - DECK]], 32), {at: [x, DECK, -6.75], size: [1, 1, 0.75], smooth: 40, ...BRASS})
    s.add('brass', ring(r * 0.95, 0.035, {n: 32}), {at: [x, DECK + 0.95, -7.05], size: [1, i === 3 ? 1.4 : 1.75, 1], smooth: 50, ...BRASS})
  })
  return {group: s.finish()}
}
