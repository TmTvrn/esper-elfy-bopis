// Rebuild with node tools/personal-gifts-print.mjs from the display lab.
import {gifts,W,H} from '../floor/personal-gifts-layout.js'
import {surfaceSheet} from './product-surface-sheet.mjs'

surfaceSheet('personal-gifts',gifts,W,H)
