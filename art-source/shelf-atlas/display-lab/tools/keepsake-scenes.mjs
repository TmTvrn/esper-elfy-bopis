// The facing pages of the collector's book use the editorial cuts of
// the very same scenes mounted in the store. Keep them off the hot path.
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {worlds} from '../floor/keepsake-stories.js'
const file=name=>fileURLToPath(new URL('../'+name,import.meta.url))
const pics=worlds.map(({scene,item})=>{
  const root='studies/claude/vendor-production/derivatives/surfaces/'+scene+'/'
  const data=JSON.parse(readFileSync(file('studies/neon/vendor-art/surfaces/05-worlds/'+scene+'/metadata.json')))
  assert.equal(data.lane,item.lane)
  const src=file(root+'plate-game.webp')
  const shape=execFileSync('magick',['identify','-ping','-format','%w %h',src],{encoding:'utf8'})
  const [w,h]=shape.split(' ').map(Number)
  assert.equal(w,2*h)
  return src
})
execFileSync('magick',['montage',...pics,'-tile','3x3','-geometry','816x408+0+0','-strip','-quality','91',file('prints/vendors/keepsake-scenes.webp')])
