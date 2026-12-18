// Regenerate the one shared shelf texture. All masters remain untouched.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {kits,panels,aperture,badges} from '../floor/gearbench-feature.js'

const lab=new URL('../',import.meta.url)
const root=new URL('studies/claude/vendor-production/derivatives/',lab)
const ids=['gear__break-form-block-wall','toys__clickle-lab-grabber',
  'toys__lk-automotive-link-kit','toys__mobile-mechanic-bench']
const sides=['right','left','top','bottom','front','back']
const args=['-size','2048x2048','xc:none']
function stamp(path,[x,y,w,h],crop){
  args.push('(',fileURLToPath(new URL(path,root)))
  if(crop)args.push('-crop',crop,'+repage')
  args.push('-resize',w+'x'+h+'!',')','-geometry','+'+x+'+'+y,'-composite')
}
for(const [i,id] of ids.entries()){
  const folder='flats/jobs/'+id+'/'
  const meta=JSON.parse(readFileSync(new URL(folder+'atlas.json',root)))
  const art=readFileSync(new URL(folder+'atlas.png',root))
  if(createHash('sha256').update(art).digest('hex')!==meta.output.sha256)
    throw Error('Check the Git LFS atlas for '+id)
  const {W,H,D,window}=meta.source_dieline.params,{w,h,d}=kits[i]
  if(W!==w||H!==h||D!==d||i===3&&window.split(',').map(Number).join()!==aperture.join())
    throw Error('Check dimensions on '+id)
  for(const [j,side] of sides.entries()){
    if(panels[i][j].join()!==meta.faces[side].rect_px.join())throw Error('Check '+side+' of '+id)
  }
  stamp(folder+'atlas.png',[(i%2)*1024,i>1?1024:0,1024,1024])
}
// Use the fitted art's empty gutters for the reusable C cradle, the
// bolted metal nameplate on the shield and the service bay badge.
stamp('faces/'+ids[1]+'/face-2.png',badges.cradle)
stamp('faces/'+ids[2]+'/face.png',badges.shield,'740x112+20+517')
stamp('faces/'+ids[3]+'/mark.png',badges.bolt)
args.push('-strip','-define','webp:lossless=true',fileURLToPath(new URL('prints/vendors/gearbench.webp',lab)))
execFileSync('magick',args)
