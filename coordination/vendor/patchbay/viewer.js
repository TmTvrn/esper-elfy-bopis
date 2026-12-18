import {mountLoop} from 'floor/patchbay-loop-game.js'

const brand=new URL('../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces/gear__patchbay-mini-synth/mark.png',import.meta.url).href
mountLoop(document.querySelector('main'),{brand})
