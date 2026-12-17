import {vendorPrints} from './vendor-counter.js'
import {listeningPrints} from './listening-table.js'
import {solweftPrints} from './solweft.js'

// The lab server and renderer share a closed list of installed print files.
export const prints=[...vendorPrints,...listeningPrints,...solweftPrints]
export const printIds=[...new Set(prints.map(p=>p.vendor))]
