// Rebuild with node tools/enamel-tide-print.mjs from the display lab.
import {panels,W,H} from '../floor/enamel-tide-layout.js'
import {surfaceSheet} from './product-surface-sheet.mjs'

surfaceSheet('enamel-tide',panels,W,H)
