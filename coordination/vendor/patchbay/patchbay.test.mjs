import {test} from 'node:test'
import assert from 'node:assert/strict'
import {page} from './build.mjs'

test('one self-contained offline toy includes the mark, patch board, controls and stereo export',async()=>{
  const html=await page()
  assert.equal(html.match(/<script>/g)?.length,1)
  assert.equal(html.match(/data:image\/png;base64,/g)?.length,1)
  for(const text of [
    'Patchbay Loop','Moon bounce','Glass garden','Comet club','Blank loop',
    'Prism','Alien','Clap','Kick','pb-pad','pb-cords','Tempo in beats per minute','audio/wav','RIFF'
  ])assert.ok(html.includes(text),text)
  assert.doesNotMatch(html,/\/\*TOY\*\/|\/\*PANEL\*\/|<!--LICENSE-->|\/workspace\/|<script src=|<link rel="stylesheet"/)
  assert.ok(Buffer.byteLength(html)<190000)
})
