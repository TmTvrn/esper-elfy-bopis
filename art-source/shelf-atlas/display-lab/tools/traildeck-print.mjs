// The shelf uses one lossless texture. Keep the fitted carton panels and
// both blister faces, plus the original sign and moulded toy emblems.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {kits} from '../floor/traildeck-feature.js'
import {faces,windowRect,slotRect,stamps} from '../floor/traildeck-prints.js'

const lab=new URL('../',import.meta.url)
const root=new URL('studies/claude/vendor-production/derivatives/',lab)
const ids=['toys__to-gt-loop-hauler','toys__dirt-angel-trail-racer','gear__ponderosa-trail-ride']
const args=['-size','2048x1024','xc:none']
function stamp(path,[x,y,w,h]){
  args.push('(',fileURLToPath(new URL(path,root)),'-resize',w+'x'+h+'!',')','-geometry','+'+x+'+'+y,'-composite')
}
for(let i=0;i<2;i++){
  const path='flats/jobs/'+ids[i]+'/',{w,h,d}=kits[i]
  const atlas=JSON.parse(readFileSync(new URL(path+'atlas.json',root)))
  const flat=JSON.parse(readFileSync(new URL(path+'flat.json',root)))
  if(createHash('sha256').update(readFileSync(new URL(path+'atlas.png',root))).digest('hex')!==atlas.output.sha256)
    throw Error('Missing or stale atlas for '+ids[i])
  if(flat.package_mm.join()!==[w,h,d].join())throw Error('New pack size on '+ids[i])
  if(i===1&&(flat.window_spec.split(',').map(Number).join()!==windowRect.join()||
    flat.dieline.hang[0].bbox.join()!==slotRect.join()))throw Error('New die cut on '+ids[i])
  for(const {box_group:j,rect_px:r} of Object.values(atlas.faces))
    if(faces[i][j].join()!==r.join())throw Error('Recheck UVs for '+ids[i])
  stamp(path+'atlas.png',[i*1024,0,1024,1024])
}
for(const [label,i,kind] of [['crest',2,'mark'],['sign',2,'face'],['bolt',0,'face'],['angel',1,'mark']])
  stamp('faces/'+ids[i]+'/'+kind+'.png',stamps[label])
args.push('-strip','-define','webp:lossless=true',fileURLToPath(new URL('prints/vendors/traildeck.webp',lab)))
execFileSync('magick',args)
