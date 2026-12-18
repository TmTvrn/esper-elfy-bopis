import {featurePrints} from './features.js'
import {vendorPrints} from './vendor-counter.js'
import {listeningPrints} from './listening-table.js'
import {solweftPrints} from './solweft.js'
import {gooPrints} from './goo-shelf.js'
import {patchbayPrints} from './patchbay.js'
import {salvagePrints} from './salvage.js'

// The lab server and renderer share a closed list of installed print files.
export const prints=[
  ...vendorPrints,...listeningPrints,...solweftPrints,
  ...gooPrints,...patchbayPrints,...salvagePrints,...featurePrints
]
export const printIds=['post-stock','rain-sign',...new Set(prints.map(p=>p.vendor))]
