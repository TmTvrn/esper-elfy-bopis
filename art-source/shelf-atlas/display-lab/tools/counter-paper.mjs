// A sheet for the balcony tray paper, cobalt coasters and return tickets.
// Keep the full width of each 2:1 fold before cutting the individual tags.
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const lab=new URL('../',import.meta.url)
function print(slug,job,size,x,y){
  const path=new URL('studies/claude/vendor-production/derivatives/surfaces/'+slug+'/plate.json',lab)
  const rec=JSON.parse(readFileSync(path))
  assert.equal(rec.slug,slug)
  assert.equal(rec.parent_job,'retail/'+job)
  assert.equal(rec.status,'ready')
  const source=new URL(rec.master_link_in_svg,path)
  const sha=createHash('sha256').update(readFileSync(source)).digest('hex')
  assert.equal(sha,rec.master.sha256)
  assert.equal(sha,rec.neon.neon_output_sha256)
  const crop=[]
  if(rec.crop_rect){
    const [l,t,w,h]=rec.crop_rect.band_2to1_px
    assert.equal(w,2*h)
    assert.equal(l,0)
    assert.equal(w,rec.master.pixels[0])
    crop.push('-crop',w+'x'+h+'+'+l+'+'+t,'+repage')
  }else assert.equal(rec.master.pixels[0],rec.master.pixels[1])
  return ['(',fileURLToPath(source),...crop,'-resize',String(size),')','-geometry','+'+x+'+'+y,'-composite']
}
const output=fileURLToPath(new URL('prints/vendors/counter-paper.webp',lab))
execFileSync('magick',['-size','1024x1024','xc:#142736',
  ...print('blue-coffee','daily-pour-blue-coffee',512,0,0),
  ...print('prismmilk-flight','prismmilk-nectar',512,512,0),
  ...print('riot-liner','sprout-riot-menu',1024,0,512),
  '-strip','-quality','93',output])
