import test from 'node:test'
import assert from 'node:assert/strict'
import {buildFloor,viewPoint} from '../floor/plan.js'
import {bayShot,cartEye} from '../floor/shot-framing.js'
import {palette} from '../floor/department-signs.js'

const {bays,extras}=buildFloor()
const signs=new Map(bays.map(b=>{
  const board=extras.find(e=>e.x===b.x&&e.z===b.z&&e.level===b.level&&e.title===b.title)
  return [+b.id,board.prims]
}))

function luminance(color){
  const [r,g,b]=color.slice(1).match(/../g).map(hex=>{
    const value=parseInt(hex,16)/255
    return value<=.04045?value/12.92:((value+.055)/1.055)**2.4
  })
  return .2126*r+.7152*g+.0722*b
}
function contrast(a,b){
  const x=luminance(a)+.05,y=luminance(b)+.05
  return Math.max(x/y,y/x)
}

test('every front number has a contrasting violet pin clear of the digits',()=>{
  assert.equal(signs.size,47)
  for(const b of bays){
    const parts=signs.get(+b.id)
    const number=parts.find(p=>p.kind==='label'&&p.text===b.id&&p.ry===0&&p.z>.5)
    const pin=parts.find(p=>p.color==='#7042c1')
    const rim=parts.find(p=>p.x===pin.x&&p.z===pin.z&&p.rz===pin.rz&&p.w>pin.w)
    assert.equal(pin.x,number.x,b.id)
    assert.ok(rim.y+rim.h/2-rim.h/Math.SQRT2>number.y+number.h,b.id)
    assert.ok(contrast(pin.color,rim.color)>=4.5,b.id)
    assert.ok(parts.some(p=>p.text===b.title.toUpperCase()&&p.z>.5),b.id)
  }
})

test('paired departments differ in relief without relying on hue or left versus right mounting',()=>{
  function relief(id){
    const center=id%2?2.165:-2.165
    return signs.get(id).filter(p=>p.kind==='box'&&p.z===.42&&p.d>=.202&&Math.abs(p.x-center)<.7)
  }
  for(const pair of [[16,21],[14,27],[12,34],[1,35],[5,36],[6,46]]){
    const shapes=pair.map(id=>{
      const boxes=relief(id)
      assert.ok(boxes.length>0,id)
      const [base]=palette(id)
      assert.ok(boxes.some(p=>p.w*p.h>.04&&contrast(p.color,base)>=4.5),id)
      return boxes.map(p=>[p.w,p.h,p.rz])
    })
    assert.notDeepEqual(...shapes,pair.join('/'))
  }
})


test('all 47 front emblems fit the cart shot including close approaches 03, 14 and 19',()=>{
  const fov=75
  for(const b of bays){
    const prims=signs.get(+b.id)
    const {from,to}=bayShot(b,viewPoint(b),{prims},fov,true)
    const distance=Math.hypot(to[0]-from[0],to[2]-from[2])
    const pitch=Math.atan2(to[1]-from[1],distance)
    for(const p of prims.filter(p=>p.z>0)){
      const top=Math.atan2(p.y+(p.h||0)-cartEye,distance-p.z-(p.d||0)/2)
      assert.ok((top-pitch)*180/Math.PI<=fov/2-3.49,b.id)
    }
    assert.ok(Math.atan2(cartEye,distance)+pitch<fov*Math.PI/360,b.id+' floor edge')
  }
})
