import {packs,stamps} from '../floor/patchjam-feature.js'
import {sheet} from './noise-sheet.mjs'

// Leave the photographed red beater off the wave. A tethered physical
// striker moves between all three marks, and the rest of the print stays.
sheet('patchjam','1536x2048',packs,[
  [0,stamps.wave,'327x170+0+0'],[1,stamps.mix],[2,stamps.patch]
])
