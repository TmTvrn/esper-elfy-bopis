import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {page} from '../../../../coordination/vendor/reelroom/build.mjs'

test('the standalone toy embeds the two full print sheets, controls, renderer and styles',async()=>{
  const html=await page()
  assert.ok(html.includes('Three.js'))
  assert.ok(html.includes('Rooms on a Reel'))
  assert.ok(html.includes('prefers-reduced-motion'))
  assert.ok(html.includes('Sound off'))
  assert.ok(html.includes('Sound on'))
  assert.ok(html.includes('.rr-play'))
  assert.doesNotMatch(html,/<script[^>]*\bsrc=|<link[^>]*\bhref="https?:|import\.meta\.url/)
  for(const key of ['windows','textiles','shelf']){
    const data=readFileSync(new URL('../prints/vendors/reelroom/'+key+'.webp',import.meta.url))
    assert.equal(html.includes(data.toString('base64')),key!=='shelf')
  }
})
