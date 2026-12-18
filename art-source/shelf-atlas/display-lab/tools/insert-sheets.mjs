// Run node tools/insert-sheets.mjs from display-lab to rebuild both.
import {folds,currents} from '../floor/insert-sheets.js'
import {surfaceSheet} from './product-surface-sheet.mjs'

for(const {name,cuts,width,height} of [folds,currents])surfaceSheet(name,cuts,width,height)
