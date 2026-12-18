// Keep each original brand in place. Only the guide-free artwork
// and its actual circular mask or wide crop belong on these fittings.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const lab=new URL('../',import.meta.url)
const plates=new URL('studies/claude/vendor-production/derivatives/surfaces/',lab)

function source(slug,id,w,h){
  const dir=new URL(slug+'/',plates)
  const plate=JSON.parse(readFileSync(new URL('plate.json',dir)))
  assert.equal(plate.status,'ready',slug)
  assert.equal(plate.slug,slug)
  assert.equal(plate.parent_job,id)
  const master=new URL('../../../'+plate.master.path,lab)
  const digest=createHash('sha256').update(readFileSync(master)).digest('hex')
  // The 05 keepsake receipts link to Neon without copying its metadata.
  const record=JSON.parse(readFileSync(new URL('metadata.json',master)))
  assert.equal(record.slug,slug)
  assert.equal(record.parent,id,slug)
  assert.equal(digest,plate.master.sha256,slug)
  assert.equal(digest,record.output_sha256,slug)
  const cut=fileURLToPath(new URL('plate-textfree.png',dir))
  const png=readFileSync(cut),a=png.readUInt32BE(16),b=png.readUInt32BE(20)
  assert(a>=w&&b>=h&&a*h===b*w,slug+' aspect or source resolution')
  if(w===2*h){
    assert.deepEqual(plate.plate_crop_px,[0,42,1344,672],slug)
    assert.deepEqual([a,b],[1344,672],slug)
  }
  return cut
}

export function surfaceSheet(name,panels,W,H){
  const args=['-size',W+'x'+H,'xc:none']
  for(const [slug,[id,x,y,w,h]] of Object.entries(panels)){
    const cut=source(slug,id,w,h)
    args.push('(',cut,'-resize',w+'x'+h,'-virtual-pixel','edge','-filter','Point',
      '-set','option:distort:viewport',(w+16)+'x'+(h+16)+'-8-8','-distort','SRT','0','+repage',')',
      '-geometry','+'+(x-8)+'+'+(y-8),'-composite')
  }
  const out=fileURLToPath(new URL('prints/vendors/'+name+'.webp',lab))
  execFileSync('magick',[...args,'-strip','-quality','90','-define','webp:method=6',out])
}
