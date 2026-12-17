// Assemble the two full-width cartons and the window card. The marks on
// the test decks come from the same three approved product studies.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {packs,stamps} from '../floor/glidebay-feature.js'

const lab=new URL('../',import.meta.url),root=new URL('studies/claude/vendor-production/derivatives/',lab)
const args=['-size','2048x1728','xc:none']
function stamp(path,[x,y,w,h],crop){
  args.push('(',fileURLToPath(new URL(path,root)))
  if(crop){
    const [u,v,a,b]=crop
    args.push('-crop',a+'x'+b+'+'+u+'+'+v,'+repage')
  }
  args.push('-resize',w+'x'+h+'!',')','-geometry','+'+x+'+'+y,'-composite')
}
for(const [i,p] of packs.entries()){
  const folder='flats/jobs/'+p.source+'/',image=folder+'atlas.png'
  const atlas=JSON.parse(readFileSync(new URL(folder+'atlas.json',root)))
  const flat=JSON.parse(readFileSync(new URL(folder+'flat.json',root)))
  if(createHash('sha256').update(readFileSync(new URL(image,root))).digest('hex')!==atlas.output.sha256)
    throw Error('Missing or stale fitted artwork for '+p.source)
  if(flat.package_mm.join()!==[p.w,p.h,p.d].join())throw Error('Recheck size of '+p.source)
  for(const [side,print] of Object.entries(atlas.faces))
    if(print.rect_px.join()!==p[side].join())throw Error('Recheck '+side+' on '+p.source)
  if(p.slot?.join()!==flat.dieline.hang[0]?.bbox.join()||
     p.window?.join()!==flat.window_spec?.split(',').map(Number).join())
    throw Error('Recheck die cut on '+p.source)
  const height=p.slot?704:1024
  stamp(image,[p.ox,p.oy??0,1024,height],[0,0,2048,height*2])
  stamp('faces/'+p.source+'/mark.png',stamps[['forge','gloss','zoom'][i]])
}
args.push('-strip','-define','webp:lossless=true',fileURLToPath(new URL('prints/vendors/glidebay.webp',lab)))
execFileSync('magick',args)
