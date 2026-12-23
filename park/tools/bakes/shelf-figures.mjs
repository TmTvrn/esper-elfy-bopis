// Shelf-size copies of the Pond Pals sculpts for the Cast Parade gondola, a few hundred triangles each.
//   node tools/bakes/shelf-figures.mjs        writes assets/shelf-figures.bin.mjs
import {bakeFigures, saveFigures} from '../lib/bake-figures.mjs'
const LIST = [
  ['dewdrop_minnow', 'Dewdrop Minnow', 'art-source/shelf-atlas/display-lab/floor/dewdrop-minnow-cast.js#dewdropMinnowCast', 0.25, 420],
  ['drizzle_bead', 'Drizzle Bead', 'park/tools/bakes/drizzle-bead-source.mjs#drizzle', 0.25, 420],
]
saveFigures('assets/shelf-figures.bin.mjs', 'MINIS', 'tools/bakes/shelf-figures.mjs', await bakeFigures(LIST))
