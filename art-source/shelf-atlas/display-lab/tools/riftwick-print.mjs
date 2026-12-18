import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {files,tools,panorama} from '../floor/riftwick-lock.js'

const path=s=>fileURLToPath(new URL('../'+s,import.meta.url))
const out=path('prints/vendors/riftwick/')
mkdirSync(out,{recursive:true})
const magick=(...argv)=>execFileSync('magick',argv)
const sha=path=>createHash('sha256').update(readFileSync(path)).digest('hex')
const original=sha(path('studies/astra/production/workshop/riftwick.png'))
for(const [index,key] of files.entries()){
  const dir=path('studies/neon/vendor-art/surfaces/10-locksmith/'+key+'/')
  const src=dir+key+'.jpg',r=JSON.parse(readFileSync(dir+'metadata.json','utf8'))
  assert.equal(sha(src),r.output_sha256)
  assert.equal(original,r.input_sha256)
  assert.equal(index+1,r.lane)
  const wide=index>=tools.length
  assert.deepEqual([r.pixel_width,r.pixel_height],wide?[1344,756]:[1024,1024])
  const crop=wide?['-crop','1344x672+0+42','+repage']:[]
  magick(src,...crop,'-resize',wide?'1152x576':'384x384','-strip','-quality','92',out+key+'.webp')
}
// The stage shares one low-cost print across both sides of its counter.
// Crop each scene before imposing the plate to avoid filtering its edges.
const toolRow=magick('montage',...tools.map(t=>out+t.tool+'.webp'),'-tile','4x1','-geometry','256x256+0+0','png:-')
execFileSync('magick',['(',out+panorama+'.webp','-resize','1024x512',')','png:-','-append','-strip','-quality','95',out+'bench.webp'],{input:toolRow})
