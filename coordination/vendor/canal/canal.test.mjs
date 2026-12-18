import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {page} from './build.mjs'

test('the private toy includes real moving parts, the complete Three license and one offline script',async()=>{
  const html=await page()
  assert.ok(html.includes(readFileSync(new URL('../../../game/node_modules/three/LICENSE',import.meta.url),'utf8')))
  assert.match(html,/default-src 'none'/)
  assert.doesNotMatch(html,/<script[^>]* src=|(?:src|href)=["']https?:|research\/photos|media\/scenes|file:\/\//i)
  const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g))
  assert.equal(scripts.length,1)
  const code=scripts[0][1]
  assert.doesNotThrow(()=>new Function(code))
  for(const s of ['PULL TO RACE','Lock chamber','Bow waves and finish spray'])assert.ok(code.includes(s),s)
})
