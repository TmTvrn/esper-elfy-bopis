// Run node tools/three-trails-print.mjs in the lab. Keep all three native
// masters intact. The wide print spans the full width of the safe band.
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {readFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {cut,width,height,trails} from '../floor/three-trails-layout.js'

const lab=new URL('../',import.meta.url)
const args=['-size',width+'x'+height,'xc:none']
for(const [slug,job] of trails){
  const folder=new URL('studies/neon/vendor-art/surfaces/05-worlds/'+slug+'/',lab)
  const meta=JSON.parse(readFileSync(new URL('metadata.json',folder)))
  const original=fileURLToPath(new URL(meta.native_master_file,folder))
  const sha=createHash('sha256').update(readFileSync(original)).digest('hex')
  if(meta.slug!==slug||meta.parent!==job||meta.output_sha256!==sha||meta.requested_aspect!=='2:1')
    throw Error('Check the master and assignment for '+slug)
  const W=meta.pixel_width,H=W/2,top=(meta.pixel_height-H)/2
  if(!Number.isInteger(top)||top<0)throw Error('Check the centre cut for '+slug)
  // The linked art in the editable plates is the untouched master.
  // Rebuild from the same source even when the plate branch is absent.
  const path=new URL('studies/claude/vendor-production/derivatives/surfaces/'+slug+'/plate.json',lab)
  if(existsSync(path)){
    const p=JSON.parse(readFileSync(path))
    if(p.status!=='ready'||p.parent_job!==job||p.master.sha256!==sha||
      p.plate_crop_px.join()!==[0,top,W,H].join())
      throw Error('Check the registered print plate for '+slug)
  }
  const [x,y,w,h]=cut(slug)
  args.push('(',original,'-crop',W+'x'+H+'+0+'+top,'+repage',
    '-resize',w+'x'+h+'!','-virtual-pixel','edge','-filter','Point',
    '-set','option:distort:viewport','1024x512-8-4','-distort','SRT','0','+repage',')',
    '-geometry','+'+(x-8)+'+'+(y-4),'-composite')
}
args.push('-strip','-quality','86','-define','webp:method=6',fileURLToPath(new URL('prints/vendors/three-trails.webp',lab)))
execFileSync('magick',args)
