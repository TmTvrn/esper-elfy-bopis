// Scale the approved panels into one runtime WebP. All source files stay
// untouched. The dough label's corrected lettering is modeled separately.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {tiles,cartonTiles} from '../floor/monster-feature.js'

const lab=new URL('../',import.meta.url)
const root=new URL('studies/claude/vendor-production/derivatives/',lab)
const args=['-size','2048x2048','xc:none']
function atlas(name){
  const folder=new URL('flats/jobs/toys__'+name+'/',root)
  const {faces,output}=JSON.parse(readFileSync(new URL('atlas.json',folder)))
  const path=fileURLToPath(new URL('atlas.png',folder))
  if(createHash('sha256').update(readFileSync(path)).digest('hex')!==output.sha256)
    throw Error('Fetch the matching Git LFS atlas for '+name)
  return {path,faces}
}
function piece(key,src,rect){
  const [x,y,w,h]=tiles[key]
  args.push('(',src)
  if(rect){
    const [a,b,W,H]=rect
    args.push('-crop',W+'x'+H+'+'+a+'+'+b,'+repage')
  }
  args.push('-resize',w+'x'+h+'!',')','-geometry','+'+x+'+'+y,'-composite')
}
const letter=atlas('mutation-station-letter-kit')
for(const [side,expected] of Object.entries(cartonTiles))
  if(letter.faces[side].rect_px.join()!==expected.join())throw Error('Check the '+side+' UVs')
piece('sleeve',letter.path,[0,0,2048,1752])
const tub=atlas('mondomold-spiral-mold'),swamp=atlas('swamp-club-local-life')
for(const k of ['top','back'])piece(k,tub.path,tub.faces[k].rect_px)
for(const [k,id] of [['bag','front'],['reverse','back'],['gusset','bottom']])
  piece(k,swamp.path,swamp.faces[id].rect_px)
piece('mark',fileURLToPath(new URL('faces/toys__swamp-club-local-life/face.png',root)))
piece('title',fileURLToPath(new URL('faces/toys__mutation-station-letter-kit/mark.png',root)))
args.push('-strip','-define','webp:lossless=true',fileURLToPath(new URL('prints/vendors/monster-maker.webp',lab)))
execFileSync('magick',args)
