// Rebuild with node tools/keepsake-print.mjs from the display lab.
// Keep Claude's circular cuts intact. Their transparent corners and
// the straight gutter prevent adjacent medals from bleeding together.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {W,H,keepsakes} from '../floor/keepsake-items.js'

const lab=new URL('../',import.meta.url)
const read=url=>JSON.parse(readFileSync(url))
const args=['-size',W+'x'+H,'xc:none']
for(const {slug,lane,x,y,size} of keepsakes){
  const dir=new URL('studies/claude/vendor-production/derivatives/surfaces/'+slug+'/',lab)
  const plate=read(new URL('plate.json',dir))
  const master=new URL('../../../'+plate.master.path,lab)
  const metadata=read(new URL('metadata.json',master))
  assert.equal(plate.status,'ready',slug)
  assert.equal(plate.mode,'keepsake')
  assert.equal(plate.pair.collectible,slug)
  assert.equal(+plate.pair.lane,lane)
  assert.equal(metadata.slug,slug)
  assert.equal(metadata.parent,plate.parent_job)
  const hash=createHash('sha256').update(readFileSync(master)).digest('hex')
  assert.equal(hash,metadata.output_sha256)
  assert.equal(hash,plate.master.sha256)
  assert.deepEqual(plate.round.px,[922,922])
  assert.equal(plate.round.diameter_frac_of_side,.9)
  const image=new URL('round.png',dir),bytes=readFileSync(image)
  assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],plate.round.px)
  assert.equal(bytes[25],6,slug+' needs its RGBA mask')
  args.push('(',fileURLToPath(image),'-filter','Lanczos','-resize',size+'x'+size,')',
    '-geometry','+'+x+'+'+y,'-composite')
}
args.push('-strip','-quality','91','-define','webp:method=6',
  fileURLToPath(new URL('prints/vendors/keepsakes.webp',lab)))
execFileSync('magick',args)
