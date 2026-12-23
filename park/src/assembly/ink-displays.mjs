// The print counter of the Ink Arcade, the Riftwick mineral stand and the Rotten Glitch figure, built in one step.
import {buildPrintCounter} from '../lands/ink-arcade/print-counter.mjs'
import {buildRiftwickMineralStand} from '../lands/diggings/riftwick-mineral-stand.mjs'
import {buildRottenGlitchFigure} from '../lands/grin/rotten-glitch-figure.mjs'

export function buildInkDisplays() {
  buildPrintCounter()
  buildRiftwickMineralStand()
  buildRottenGlitchFigure()
}
