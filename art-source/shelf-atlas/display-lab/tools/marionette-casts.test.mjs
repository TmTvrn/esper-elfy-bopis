import test from 'node:test'
import assert from 'node:assert/strict'
import {Euler,Matrix4,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {buildFloor} from '../floor/plan.js'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'

const lady=castStudy('lady_aloft','attic'),puppet=castStudy('stringfellow','attic')
for(const [name,study] of [['Lady Aloft',lady],['Stringfellow',puppet]]){
  test(name+' keeps its packed spans and origin on a smaller mesh',study.dimensions)
  test(name+' has closed, outward-facing shells',study.shells)
  test(name+' holds together with no folded or floating parts',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
}
test('Stringfellow lands on one toe at the theater and in the front window',puppet.supports)

const {accents,decorate}=buildFloor()
const rods=[]
function put(type,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
  if(type==='rod')rods.push({x,y,z,w,h,d,c,rx,ry,rz})
}
decorate({put,box(){},label(){},ball(){}})
function world({x,y,z,ry,size}){
  return new Matrix4().makeRotationY(ry).scale(new Vector3().setScalar(size)).setPosition(x,y,z)
}

test('the Manor peg fits inside the gold toe and the boxed shoe rests on its disc',()=>{
  const mounts=accents.filter(p=>p.model==='lady_aloft')
  const sole=lady.points.filter(p=>p.y===0)
  assert.equal(mounts.length,2)
  assert.ok(sole.length>3)
  for(const mount of mounts){
    const points=sole.map(p=>p.clone().applyMatrix4(world(mount)))
    const base=rods.find(({x,y,z,h})=>Math.hypot(x-mount.x,z-mount.z)<.03&&
      Math.abs(y+h/2-mount.y)<.03)
    assert.ok(base)
    if(mount.size>1){
      // The brass spindle rises a short way up into the pump.
      const insert=base.y+base.h/2-mount.y
      assert.ok(insert>0&&insert<.03)
      assert.ok(points.some(p=>Math.hypot(p.x-base.x,p.z-base.z)<base.w/3))
    }else{
      assert.ok(Math.abs(base.y+base.h/2-mount.y)<.001)
      assert.ok(points.every(p=>Math.hypot(p.x-base.x,p.z-base.z)<Math.min(base.w,base.d)/2))
    }
  }
})

test('six stage threads meet six distinct fingertips in the full Shadow Show',()=>{
  const mount=accents.find(p=>p.model==='stringfellow'&&p.size>1)
  const transform=world(mount),knots=new Set()
  const fingers=puppet.points.filter(p=>Math.abs(p.x)>.399&&p.y>.4)
    .map(p=>p.clone().applyMatrix4(transform))
  for(const {x,y,z,w,h,c,rx,ry,rz} of rods){
    if(c!=='#dc276d'||Math.hypot(x-mount.x,z-mount.z)>1.2)continue
    const top=new Vector3(0,-h/2,0).applyEuler(new Euler(rx,ry,rz,'YXZ')).add(new Vector3(x,y,z))
    const point=fingers.find(p=>p.distanceTo(top)<w*.25)
    if(point)knots.add(point)
  }
  assert.equal(knots.size,6)
})

test('a pink neck rises from Lady Aloft’s gold ruff to a porcelain face with a white bob',()=>{
  const neck=lady.surface(.035,.808),hair=lady.surface(-.032,.883,-1)
  assert.ok(neck.color.r>.7&&neck.color.b>.8)
  assert.ok(hair.color.b>.48&&hair.point.z<-.07)
  const mouth=lady.surface(-.046,.877)
  assert.ok(mouth.color.g<.04&&mouth.point.z>neck.point.z+.09)
  for(const xy of [[-.043,.615],[-.035,.65],[.201,.36]]){
    const {r,g,b}=lady.surface(...xy).color
    assert.ok(r>.8&&g>.44&&b<.26)
  }
})

test('the marionette’s jaw opens between the teeth and both faces of the train are lined',()=>{
  const jaw=puppet.surface(0,.651),mouth=puppet.surface(.004,.669)
  assert.ok(jaw.point.z>mouth.point.z+.05)
  assert.ok(jaw.color.g>.33&&mouth.color.g<.025)
  for(const p of [[-.024,.72],[-.068,.853],[-.291,.247],[-.285,.238,-1]]){
    const {r,g,b}=puppet.surface(...p).color
    assert.ok(r>5*g&&b>1.5*g)
  }
})
