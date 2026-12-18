// Local prints for the hidden-object book. Source originals stay unmodified.
import {execFileSync} from 'node:child_process'
import {readFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {hunt,width,height} from '../floor/finders-pages.js'
const base=new URL('../',import.meta.url)
const path=s=>fileURLToPath(new URL(s,base))
const into=path('prints/vendors/finders/')
mkdirSync(into,{recursive:true})
const generate=args=>execFileSync('magick',args)
function source(wave,name,i){
  const dir=path('studies/neon/vendor-art/surfaces/'+wave+'/'+name+'/')
  const obj=JSON.parse(readFileSync(dir+'metadata.json','utf8'))
  const file=dir+name+'.jpg'
  assert.equal(obj.lane,i+1)
  assert.equal(obj.slug,name)
  assert.equal(obj.output_sha256,createHash('sha256').update(readFileSync(file)).digest('hex'))
  return file
}
const medallions=[]
for(const {place,token,i} of hunt){
  const scene=source('08-finders',place,i)
  const dims=generate(['identify','-ping','-format','%w %h',scene]).toString()
  assert.equal(dims,'1344 756')
  generate([scene,'-crop',width+'x'+height+'+0+42','+repage','-strip','-quality','93',into+place+'.webp'])
  medallions.push(source('09-keepers',token,i))
}
generate(['montage',...medallions,'-tile','3x3','-geometry','320x320+0+0','-strip','-quality','93',into+'tokens.webp'])
generate([path('studies/astra/production/workshop/riftwick.png'),'-resize','768x768','-strip','-quality','92',into+'riftwick.webp'])
