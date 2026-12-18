// Rebuild with node tools/sky-nectar-print.mjs from the display lab.
import {panels,W,H} from '../floor/sky-nectar-layout.js'
import {surfaceSheet} from './product-surface-sheet.mjs'

surfaceSheet('sky-nectar',panels,W,H)
