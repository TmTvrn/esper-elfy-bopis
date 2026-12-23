// Street furniture for tide, star, pipe, dig, yard, crew and under. Each land has its own silhouettes (one file per land in
// station-furniture/); only the three sorting openings and their marker colours are the same everywhere, so people can
// find them. Registration order is the order of LAND_KEYS_A.
import {define} from '../../core/prop-kit.mjs'
import {tideFurniture} from '../station-furniture/tide.mjs'
import {starFurniture} from '../station-furniture/star.mjs'
import {pipeFurniture} from '../station-furniture/pipe.mjs'
import {digFurniture} from '../station-furniture/dig.mjs'
import {yardFurniture} from '../station-furniture/yard.mjs'
import {crewFurniture} from '../station-furniture/crew.mjs'
import {underFurniture} from '../station-furniture/under.mjs'
import {LANDS} from '../../core/lands.mjs'

const F = {
  tide: tideFurniture,
  star: starFurniture,
  pipe: pipeFurniture,
  dig: digFurniture,
  yard: yardFurniture,
  crew: crewFurniture,
  under: underFurniture,
}
const PARTS = ['bin', 'bin1', 'bench', 'perch', 'lamp', 'pendant', 'sconce', 'planter', 'tree', 'rail', 'railpost', 'queue', 'stall']
const HUNG = new Set(['pendant', 'sconce'])
for (const k in F) {
  const fam = F[k](LANDS[k])
  for (const p of PARTS) define(p + '_' + k, b => fam[p](b), HUNG.has(p) ? {ground: false} : {})
}
