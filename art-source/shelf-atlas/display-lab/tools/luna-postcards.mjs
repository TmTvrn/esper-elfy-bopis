// Each maker calls pack('sheet-name', ['slug-a','slug-b','slug-c'])
// with the same ordered list passed to postcards() in the floor.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {gutter,postcardRect,rowHeight,sheetWidth} from '../floor/luna-postcard-layout.js'

const lab=new URL('../',import.meta.url)
const rows=readFileSync(new URL('../../../coordination/vendor/nano/surfaces/briefs.tsv',lab),'utf8')
const visits=new Map(rows.split('\n').filter(row=>row.startsWith('07-luna-line\t')).map(row=>{
  const [,,slug,job]=row.split('\t')
  return [slug,job]
}))

function master(slug){
  const folder=new URL('studies/neon/vendor-art/surfaces/07-luna-line/'+slug+'/',lab)
  const meta=JSON.parse(readFileSync(new URL('metadata.json',folder)))
  const file=fileURLToPath(new URL(meta.native_master_file,folder))
  const sha=createHash('sha256').update(readFileSync(file)).digest('hex')
  assert(visits.has(slug),'No visit assigned to '+slug)
  assert.equal(meta.slug,slug)
  assert.equal(meta.parent,visits.get(slug),slug)
  assert.equal(meta.output_sha256,sha,slug)
  assert.equal(meta.requested_aspect,'2:1',slug)
  const W=meta.pixel_width,H=W/2,y=(meta.pixel_height-H)/2
  assert(Number.isInteger(y)&&y>=0,'Check the centre cut for '+slug)
  // Keep one deterministic source in every checkout. Compare its band
  // to the editable plate whenever the matching print branch is present.
  const linked=new URL('studies/claude/vendor-production/derivatives/surfaces/'+slug+'/plate.json',lab)
  if(existsSync(linked)){
    const plate=JSON.parse(readFileSync(linked))
    assert.equal(plate.status,'ready',slug)
    assert.equal(plate.parent_job,meta.parent,slug)
    assert.equal(plate.master.sha256,sha,slug)
    assert.deepEqual(plate.plate_crop_px,[0,y,W,H],slug)
  }
  return [file,'-crop',W+'x'+H+'+0+'+y,'+repage']
}

export function pack(name,slugs){
  assert.equal(new Set(slugs).size,slugs.length)
  const args=['-size',sheetWidth+'x'+rowHeight*slugs.length,'xc:none']
  for(const slug of slugs){
    const [x,y,w,h]=postcardRect(slugs,slug)
    args.push('(',...master(slug),'-resize',w+'x'+h+'!','-virtual-pixel','edge','-filter','Point',
      '-set','option:distort:viewport',sheetWidth+'x'+rowHeight+'-'+gutter+'-'+gutter,
      '-distort','SRT','0','+repage',')','-geometry','+'+(x-gutter)+'+'+(y-gutter),'-composite')
  }
  const out=fileURLToPath(new URL('prints/vendors/'+name+'.webp',lab))
  execFileSync('magick',[...args,'-strip','-quality','86','-define','webp:method=6',out])
}
