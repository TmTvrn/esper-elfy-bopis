import test from 'node:test'
import assert from 'node:assert/strict'
import {Euler,Matrix4,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {buildFloor} from '../floor/plan.js'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'

const lustre=castStudy('lustre_wane','collectibles')
const moss=castStudy('mendmoss','collectibles')
const countess=castStudy('countess_carbuncle','loop')
for(const [name,study] of [['Lustre Wane',lustre],['Mendmoss',moss],['Countess Carbuncle',countess]]){
  test(name+' preserves the packed origin and spans with fewer vertices and triangles',study.dimensions)
  test(name+' has closed, outward-facing shells',study.shells)
  test(name+' holds together with no folded or floating parts',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
}

test('the Countess stands in both her box and the Cabinet doorway',countess.supports)

test('the Oddle plush toys nest in the cushions on every shelf and at the blanket fort',()=>{
  const {accents,decorate}=buildFloor()
  const seats=[]
  function put(type,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
    if(type!=='bead')return
    const local=new Matrix4().makeRotationFromEuler(new Euler(rx,ry,rz,'YXZ'))
      .scale(new Vector3(w/2,h/2,d/2)).setPosition(x,y,z).invert()
    seats.push({x,y,z,local})
  }
  decorate({put,box(){},ball(){},label(){}})
  for(const [model,study] of [['lustre_wane',lustre],['mendmoss',moss]]){
    const feet=study.points.filter(p=>p.y===0)
    const mounts=accents.filter(p=>p.model===model)
    assert.ok(feet.length>2&&mounts.length>1)
    for(const {x,y,z,size,ry} of mounts){
      const below=seats.filter(p=>p.y<y&&Math.hypot(p.x-x,p.z-z)<.25)
      const world=new Matrix4().makeRotationY(ry).scale(new Vector3(size,size,size)).setPosition(x,y,z)
      for(const foot of feet){
        const point=foot.clone().applyMatrix4(world)
        assert.ok(below.some(p=>point.clone().applyMatrix4(p.local).lengthSq()<=1),
          model+' misses cushion at '+point.toArray())
      }
    }
  }
})

test('Lustre has blue denim on the cap, apron and back ties with a moon ahead of the yellow fleece',()=>{
  for(const xy of [[-.06,.8],[-.16,.22],[-.04,.3,-1]]){
    const {r,b}=lustre.surface(...xy).color
    assert.ok(b>3*r)
  }
  const fur=lustre.surface(-.19,.4),moon=lustre.surface(.15,.5)
  assert.ok(fur.color.r>.7&&fur.color.b<.1)
  assert.ok(moon.point.z>fur.point.z+.4&&moon.color.b>moon.color.r)
  assert.ok(lustre.surface(-.2,.595).color.r<.03)
})

test('the two hands cup the pink cells below Mendmoss’s three crescents',()=>{
  for(const p of [[-.12,.638],[.12,.638],[0,.602]]){
    const {r,g}=moss.surface(...p).color
    assert.ok(r>.26&&g<.08)
  }
  const belly=moss.surface(.04,.33)
  assert.ok(belly.color.r>.8&&belly.color.g<.32)
  for(const x of [-.08,.08])assert.ok(moss.surface(x,.42).point.z>belly.point.z+.09)
  assert.ok(moss.surface(0,.42).point.z<belly.point.z)
})

test('garnets span the crown, both hands and the hip below the Countess’s amber gaze',()=>{
  for(const p of [[.018,.95],[.085,.93],[-.219,.78],[.257,.65],[-.239,.321]]){
    const {r,g,b}=countess.surface(...p).color
    assert.ok(r>.15&&g<.05&&b<.12)
  }
  for(const x of [-.044,.109]){
    const {r,g,b}=countess.surface(x,.81).color
    assert.ok(r>.7&&g>.4&&b<.25)
  }
  assert.ok(countess.surface(.12,.338,-1).color.r<.02)
})
