import {test} from 'node:test'
import assert from 'node:assert/strict'
import {page} from './build.mjs'

test('one offline pocket edition embeds the same six hinges, controls, stylesheet and licensed engine',async()=>{
  const html=await page()
  assert.equal(html.match(/<script>/g)?.length,1)
  for(const token of [
    'Three.js','MIT License','Calyx Orbit','Moonstone','Rose gold setting','Chime hand',
    'Sunburst','Pearl tide','Night bow','Sound off','Wear ring','ArrowRight','cx-stage'
  ])assert.ok(html.includes(token),token)
  assert.doesNotMatch(html,/\/\*TOY\*\/|\/\*CASE\*\/|<!--LICENSE-->|\/workspace\/|<script src=|<link rel="stylesheet"/)
  assert.ok(Buffer.byteLength(html)<900000)
})
