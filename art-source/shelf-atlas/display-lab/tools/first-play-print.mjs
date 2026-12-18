// Rebuild with node tools/first-play-print.mjs from the lab. Only the
// text-free art layer goes on these toys. Keep each original brand mark
// on the cabinet, carton or backing card where it was approved.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {cut,products,patches,W,H} from '../floor/first-play-layout.js'

const lab=new URL('../',import.meta.url)
const plates=new URL('studies/claude/vendor-production/derivatives/surfaces/',lab)
function artOnly(slug,product){
  const path=new URL(slug+'/plate.json',plates)
  const plate=JSON.parse(readFileSync(path))
  const {master,neon,crop_rect}=plate
  if(plate.status!=='ready'||plate.slug!==slug||plate.parent_job!==product)
    throw Error('Check the product and cut for '+slug)
  const original=fileURLToPath(new URL(plate.master_link_in_svg,path))
  const hash=createHash('sha256').update(readFileSync(original)).digest('hex')
  if(hash!==master.sha256||hash!==neon.neon_output_sha256)throw Error('Check the master for '+slug)
  const [left,top,width,height]=crop_rect.band_2to1_px
  if(width!==2*height||left<0||top<0||left+width>master.pixels[0]||top+height>master.pixels[1])
    throw Error('Check the full-width art cut for '+slug)
  // Keep Pocket Twins as one band. The left die extends 8 px past
  // the nominal centre to retain the last stitch on the larger patch.
  if(slug==='pocket-twins'&&(width!==1344||patches[0][0]+patches[0][2]!==width/2+8))
    throw Error('Check the left patch before dividing Pocket Twins')
  // Bloom and Campoodle include manufacturing bleed or a glue overlap
  // in the preview. Use their editable art layer's full band. The others
  // have a registered text-free cut already at the exact band resolution.
  if(slug==='bloom-finish'||slug==='nesting-sky')
    return [original,'-crop',width+'x'+height+'+'+left+'+'+top,'+repage']
  const cutout=fileURLToPath(new URL('plate-textfree.png',path))
  const png=readFileSync(cutout)
  if(png.readUInt32BE(16)!==width||png.readUInt32BE(20)!==height)
    throw Error('Check the text-free plate for '+slug)
  return [cutout]
}

const args=['-size',W+'x'+H,'xc:none']
for(const [slug,product] of Object.entries(products)){
  const [x,y,w,h]=cut(slug)
  args.push('(',...artOnly(slug,product),
    '-resize',w+'x'+h+'!','-virtual-pixel','edge','-filter','Point',
    '-set','option:distort:viewport','512x256-8-4','-distort','SRT','0','+repage',')',
    '-geometry','+'+(x-8)+'+'+(y-4),'-composite')
}
args.push('-strip','-quality','86','-define','webp:method=6',fileURLToPath(new URL('prints/vendors/first-play.webp',lab)))
execFileSync('magick',args)
