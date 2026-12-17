import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'

const {dimensions,shells,supports,surface}=castStudy('settee_snarl','attic')
test('Settee Snarl keeps the packed footprint with fewer triangles',dimensions)
test('the scrolls, tufted back, upholstery and bullion fringe are solid',shells)
test('the cabriole legs balance on both the upper gallery and miniature stands',supports)
test('both pearl eyes and the pink embroidered tongue are legible from the aisle',()=>{
  for(const x of [-.12,.12]){
    const pearl=surface(x,.681).color
    assert.ok(Math.min(pearl.r,pearl.g,pearl.b)>.45)
  }
  const tongue=surface(.02,.317),tip=surface(.046,.245),leaf=surface(.05,.317)
  for(const p of [tongue,tip]){
    assert.ok(p.color.r>.55&&p.color.b>p.color.g)
    assert.ok(p.point.z>.21)
  }
  assert.ok(leaf.color.r>.7&&leaf.color.g>.4&&leaf.color.b<.3)
})
