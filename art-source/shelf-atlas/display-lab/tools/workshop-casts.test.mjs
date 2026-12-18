import test from 'node:test'
import assert from 'node:assert/strict'
import {buildFloor} from '../floor/plan.js'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'

const painter=castStudy('gloaming_daub','collectibles')
const giant=castStudy('mountain_pell','attic')
for(const [name,study] of [['Gloaming Daub',painter],['Mountain Pell',giant]]){
  test(name+' retains the packed origin and spans with fewer triangles and vertices',study.dimensions)
  test(name+' has closed, outward-facing shells',study.shells)
  test(name+' holds together with no folded or floating parts',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
  test(name+' fits each display base',study.supports)
}

test('the coil rests exactly on the stamp, roller and window palette',()=>{
  const {accents,decorate}=buildFloor()
  const mounts=accents.filter(m=>m.model==='gloaming_daub')
  const pads=[]
  function put(type,x,y,z,w,h,d,c,rx,ry,rz){
    if((type==='rod'||type==='box')&&!rx&&!rz)pads.push({x,y:y+h/2,z})
  }
  decorate({put,box:(...a)=>put('box',...a),label(){},ball(){},face(){}})
  assert.equal(mounts.length,3)
  for(const m of mounts){
    const near=pads.filter(p=>Math.hypot(p.x-m.x,p.z-m.z)<.1&&Math.abs(p.y-m.y)<.05)
    const top=Math.max(...near.map(p=>p.y))
    assert.ok(Math.abs(top-m.y)<1e-6,'coil tip '+m.y+' vs display top '+top)
  }
})

test('violet covers the eye, five drips and five brush marks above the ivory hem',()=>{
  const drops=[[-.401,.679],[-.346,.746],[-.26,.802],[-.163,.837],[-.07,.859]]
  const marks=[[-.034,.485],[-.097,.437],[.032,.446],[-.052,.422],[.033,.388]]
  for(const p of [[-.042,.755],...drops,...marks]){
    const {r,g,b}=painter.surface(...p).color
    assert.ok(b>r&&r>5*g)
  }
  const grin=painter.surface(-.05,.704)
  assert.ok(grin.color.r>.8&&grin.color.g>.7)
})

test('Pell peers through blue eyes framed by lilac flowers on opposite shoulders',()=>{
  for(const p of [[.012,.675],[.1,.69]]){
    const {r,g,b}=giant.surface(...p).color
    assert.ok(b>g&&g>2*r)
  }
  for(const p of [[-.426,.591],[-.434,.509],[-.393,.402],[.371,.759]]){
    const {r,g,b}=giant.surface(...p).color
    assert.ok(r>2*g&&b>2*g)
  }
  const sash=giant.surface(.014,.264)
  assert.ok(sash.color.r>5*sash.color.b)
})

test('the open palm reaches past the knee and the four curled fingers resting on it',()=>{
  const near=[[-.263,.127],[-.191,.133],[-.121,.153],[-.045,.171]]
  const far=[[.26,.478],[.32,.475],[.363,.482],[.423,.475]]
  for(const p of near)assert.ok(giant.surface(...p).point.z>.37)
  for(const p of far){
    const depth=giant.surface(...p).point.z
    assert.ok(depth>.23&&depth<.27)
  }
})
