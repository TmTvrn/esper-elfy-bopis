import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Script} from 'node:vm'
import {page} from './build.mjs'
import {minerals} from '../../../art-source/shelf-atlas/display-lab/floor/deep-glow-feature.js'

test('Deep Glow bundles the live viewer with four original paintings and two marks only',async()=>{
  const html=await page()
  const raw=html.match(/<script type="application\/json" id="art">([^<]+)<\/script>/)
  assert(raw)
  const art=JSON.parse(raw[1])
  const expected={brand:'prints/logos/deep-glow.webp',
    pin:'studies/claude/vendor-production/derivatives/game/faces/retail__plume-shard-makers/face-512.webp'}
  for(const {model} of minerals)expected[model]='casting/refs/'+model+'.jpg'
  assert.deepEqual(Object.keys(art).sort(),Object.keys(expected).sort())
  for(const [id,file] of Object.entries(expected)){
    const path=new URL('../../../art-source/shelf-atlas/display-lab/'+file,import.meta.url)
    const bytes=readFileSync(path)
    assert.equal(art[id].split(',')[1],bytes.toString('base64'))
  }
  assert.equal(html.match(/data:image\/(?:webp|jpeg);base64,/g).length,6)
  assert(!html.includes('/*CSS*/'))
  assert(!html.includes('/*TOY*/'))
  assert(!html.includes('/research/photos/'))
  assert(!html.includes('/media/scenes/'))
  assert(!/<(?:img|script|link)\b[^>]*\b(?:src|href)="(?!data:)/i.test(html))
  assert.match(html,/Content-Security-Policy.*default-src 'none'/)
  assert.match(html,/Three\.js[\s\S]*Permission is hereby granted/)
  assert.match(html,/data-mode="clasp"/)
  assert.match(html,/data-mode="pack"/)
  assert.match(html,/data-mode="stage"/)
  const code=html.match(/<script>([\s\S]+?)<\/script>/)[1]
  assert.doesNotThrow(()=>new Script(code))
})
