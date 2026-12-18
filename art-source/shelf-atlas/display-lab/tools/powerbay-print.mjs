// Rebuild the two pressure-formed peg cards. The reference for RESET
// has the contacts outside the slot. Use only its approved lettering and
// top panel, with the corrected moving cartridge constructed in the scene.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {packs,dock,stamps} from '../floor/powerbay-feature.js'

const lab=new URL('../',import.meta.url),root=new URL('studies/claude/vendor-production/derivatives/',lab)
const args=['-size','2048x1024','xc:none']
function stamp(path,[x,y,w,h],crop){
  args.push('(',fileURLToPath(new URL(path,root)))
  if(crop)args.push('-crop',crop,'+repage')
  args.push('-resize',w+'x'+h+'!',')','-geometry','+'+x+'+'+y,'-composite')
}
for(const [i,p] of [...packs,dock].entries()){
  const folder='flats/jobs/'+p.source+'/'
  const atlas=JSON.parse(readFileSync(new URL(folder+'atlas.json',root)))
  const flat=JSON.parse(readFileSync(new URL(folder+'flat.json',root)))
  if(createHash('sha256').update(readFileSync(new URL(folder+'atlas.png',root))).digest('hex')!==atlas.output.sha256)
    throw Error('Missing or stale fitted artwork for '+p.source)
  if(flat.package_mm.join()!==[p.w,p.h,p.d].join())throw Error('Recheck size of '+p.source)
  for(const side of i===2?['top']:['front','back'])
    if(atlas.faces[side].rect_px.join()!==p[side].join())throw Error('Recheck '+side+' on '+p.source)
  if(i===2){
    const [x,y,w,h]=p.top
    stamp(folder+'atlas.png',stamps.lid,w+'x'+h+'+'+x+'+'+y)
  }else{
    if(p.slot.join()!==flat.dieline.hang[0].bbox.join()||p.window?.join()!==flat.window_spec?.split(',').map(Number).join())
      throw Error('Recheck die cut on '+p.source)
    stamp(folder+'atlas.png',[i*1024,0,1024,1024])
  }
}
stamp('faces/'+packs[0].source+'/face-2.png',stamps.phase)
stamp('faces/'+packs[1].source+'/mark-459x93.png',stamps.cell)
stamp('faces/'+dock.source+'/mark.png',stamps.reset)
stamp('faces/'+dock.source+'/face.png',stamps.returns,'810x62+74+738')
args.push('-strip','-define','webp:lossless=true',fileURLToPath(new URL('prints/vendors/powerbay.webp',lab)))
execFileSync('magick',args)
