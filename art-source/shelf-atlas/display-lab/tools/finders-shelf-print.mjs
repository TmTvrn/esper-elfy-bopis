// Run node tools/finders-shelf-print.mjs from the lab. Shelf only,
// leaving the large search illustrations for the game to request.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync,existsSync,statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {slugs,plates,sheetWidth,sheetHeight} from '../floor/finders-shelf-layout.js'

const lab=new URL('../',import.meta.url)
const jobs=readFileSync(new URL('../../../coordination/vendor/nano/surfaces/briefs.tsv',lab),'utf8')
  .split('\n').map(line=>line.split('\t'))
const args=['-size',sheetWidth+'x'+sheetHeight,'xc:white']
for(const [i,slug] of slugs.entries()){
  const wave=i?'09-keepers':'08-finders'
  const folder=new URL('studies/neon/vendor-art/surfaces/'+wave+'/'+slug+'/',lab)
  const meta=JSON.parse(readFileSync(new URL('metadata.json',folder)))
  const original=fileURLToPath(new URL(meta.native_master_file,folder))
  const sha=createHash('sha256').update(readFileSync(original)).digest('hex')
  assert.equal(meta.slug,slug)
  assert.equal(meta.output_sha256,sha,slug)
  assert.equal(meta.wave,wave)
  const row=jobs.find(([edition,,name])=>edition===wave&&name===slug)
  assert.equal(meta.parent,row[3],slug)
  assert.equal(meta.lane,+row[1],slug)
  assert.equal(meta.lane,i||1)
  // Both halves come from a single centre band. None of the token
  // shadows or outer glints are masked away on the nine square keys.
  const crop=i?[0,0,1024,1024]:[0,42,1344,672]
  const [left,top,W,H]=crop
  assert.deepEqual([meta.pixel_width,meta.pixel_height],[W,H+top*2],slug)
  const path=new URL('studies/claude/vendor-production/derivatives/surfaces/'+slug+'/plate.json',lab)
  if(existsSync(path)){
    const p=JSON.parse(readFileSync(path))
    assert.equal(p.master.sha256,sha,slug)
    assert.equal(p.parent_job,meta.parent,slug)
    assert.deepEqual(p.plate_crop_px,crop,slug)
  }
  const [x,y,w,h]=plates[i]
  assert.equal(W*h,H*w,slug)
  args.push('(',original,'-crop',W+'x'+H+'+'+left+'+'+top,'+repage',
    '-resize',w+'x'+h,'-virtual-pixel','edge','-filter','Point',
    '-set','option:distort:viewport',(w+16)+'x'+(h+16)+'-8-8','-distort','SRT','0','+repage',')',
    '-geometry','+'+(x-8)+'+'+(y-8),'-composite')
}
const output=fileURLToPath(new URL('prints/vendors/finders-shelf.webp',lab))
execFileSync('magick',[...args,'-strip','-quality','87','-define','webp:method=6',output])
console.log(slugs.length+' verified shelf prints, '+statSync(output).size+' bytes')
