// Rebuild the Marble Guild cards, cartons and demo emblems from the
// fitted package masters. There is no new reference photograph here.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {packs,stamps} from '../floor/softcourse-feature.js'

const lab=new URL('../',import.meta.url),root=new URL('studies/claude/vendor-production/derivatives/',lab)
const args=['-size','2048x1024','xc:none']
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
  const regions=[
    [[0,0,1096,2048]],
    [[0,0,1456,872],[0,872,1366,1176]],
    [[0,0,1504,2048]]
  ]
  for(const rect of regions[i]){
    const [x,y,w,h]=rect
    stamp(image,[p.ox+x/2,y/2,w/2,h/2],rect)
  }
  if(i===1)stamp(image,stamps.sole,p.bottom)
  stamp('faces/'+p.source+'/mark.png',stamps[['jelly','bramble','foam'][i]])
}
args.push('-strip','-define','webp:lossless=true',fileURLToPath(new URL('prints/vendors/softcourse.webp',lab)))
execFileSync('magick',args)
