import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'

const {dimensions,shells,supports,surface}=castStudy('gauge_boiler','collectibles')
test('Gaugewright keeps the original footprint and a smaller mesh',dimensions)
test('the chimney, cog and three valves have closed outward surfaces',shells)
test('the steering cog rests on each card, pedestal and window plinth',supports)
test('the dial has a readable red zone, dark pivot and ivory face',()=>{
  const face=surface(-.04,.536).color
  assert.ok(face.r>.7&&face.g>.5&&face.b>.25)
  const red=surface(.093,.545).color
  assert.ok(red.r>.5&&red.g<.1)
  const pivot=surface(0,.514).color
  assert.ok(pivot.r<.35)
})
