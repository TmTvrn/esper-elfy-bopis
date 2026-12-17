// Preserve all six fitted panels and the alpha opening. Run with Node and
// ImageMagick 7 after regenerating Claude's atlas and its matching manifest.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {tiles} from '../floor/gunkworks-feature.js'

const dir=new URL('../studies/claude/vendor-production/derivatives/flats/jobs/toys__gunkworks-mixing-kit/',import.meta.url)
const src=fileURLToPath(new URL('atlas.png',dir))
const dst=fileURLToPath(new URL('../prints/vendors/gunkworks-kit.webp',import.meta.url))
const {faces,output}=JSON.parse(readFileSync(new URL('atlas.json',dir)))
if(createHash('sha256').update(readFileSync(src)).digest('hex')!==output.sha256)
  throw Error('Gunkworks atlas does not match its manifest. Check the LFS checkout.')
for(const [face,tile] of Object.entries(tiles)){
  if(faces[face].rect_px.join()!==tile.join())throw Error('Recheck Gunkworks '+face+' UVs before replacing the print.')
}
execFileSync('magick',[src,'-strip','-define','webp:lossless=true',dst])
