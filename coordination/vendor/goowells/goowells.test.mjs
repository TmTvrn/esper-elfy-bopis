import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {page} from './build.mjs'

test('the private turntable embeds the real seals, vector logo, wells, sound and Three license',async()=>{
  const html=await page()
  const asset=(dir,encoding)=>readFileSync(new URL('../../../'+dir,import.meta.url),encoding)
  const lab='art-source/shelf-atlas/display-lab/'
  assert.ok(html.includes(asset('game/node_modules/three/LICENSE','utf8')))
  assert.ok(html.includes('data:image/svg+xml;base64,'+asset(lab+'studies/astra/finishing/wink/wink.svg','base64')))
  assert.match(html,/default-src 'none'; img-src data:/)
  assert.doesNotMatch(html,/<script[^>]* src=|(?:src|href)=["']https?:|research\/photos|media\/scenes|file:\/\/|\/workspace\/|\/Users\//i)
  const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g))
  assert.equal(scripts.length,1)
  const code=scripts[0][1]
  assert.doesNotThrow(()=>new Function(code))
  assert.ok(code.includes('data:image/webp;base64,'+asset(lab+'prints/vendors/goowells-kit.webp','base64')))
  for(const s of ['Twin wells','Wet ooze','Dry beads','Wink plush','AudioContext'])assert.ok(code.includes(s),s)
})
