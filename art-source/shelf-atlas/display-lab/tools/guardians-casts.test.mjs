import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const fleece=castStudy('fleece_cumula','attic')
const maru=castStudy('aegis_maru','loop')
for(const [name,id,pack,study] of [
  ['Fleece Cumula','fleece_cumula','attic',fleece],
  ['Aegis Maru','aegis_maru','loop',maru]
]){
  test(name+' keeps the original pivot and span with fewer triangles and vertices',study.dimensions)
  test(name+' is made of closed, outward-facing shells',study.shells)
  test(name+' is one assembly without folded surfaces',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
  test('both editions of '+name+' stand on every base and clear the display',()=>checkMounts(id,pack,study))
}

test('the bright visor sits over a tiny mouth, the shears cut three falling curls',()=>{
  assert.ok(fleece.surface(-.094,.915).color.r>.9)
  assert.ok(fleece.surface(-.095,.893).color.r<.05)
  for(const y of [.563,.51]){
    const {point,color}=fleece.surface(-.076,y)
    assert.ok(point.z>.21&&color.r<.4&&color.b>color.r)
  }
  for(const p of [[-.039,.517],[-.115,.374],[-.003,.257]]){
    const {point,color}=fleece.surface(...p)
    assert.ok(point.z>.22&&color.r>.75)
  }
})

test("Maru's open palm and four fingers reach forward of both eyes",()=>{
  for(const p of [[.044,.729],[.184,.732]]){
    const {point,color}=maru.surface(...p)
    assert.ok(point.z<.26&&color.g>.8)
  }
  for(const p of [[-.324,.625],[-.271,.649],[-.218,.647],[-.257,.547],[-.188,.529]]){
    const {point,color:{r,g,b}}=maru.surface(...p)
    assert.ok(point.z>.46&&g>b&&b>r)
  }
})

test('matching suns stand proud on the brow, breastplate, belt and tiled shell',()=>{
  for(const p of [[.129,.748],[.077,.456],[.077,.342],[-.252,.531,-1]]){
    const {point,color:{r,g,b}}=maru.surface(...p)
    assert.ok(r>.5&&r>g&&g>2*b)
    assert.ok(p[2]===-1?point.z<-.47:point.z>.18)
  }
  const pane=maru.surface(-.19,.726,-1)
  assert.ok(pane.point.z<-.38&&pane.color.b>.5)
})
