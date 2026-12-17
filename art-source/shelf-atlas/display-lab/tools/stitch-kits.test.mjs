import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Euler,Matrix4,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {STOCK} from '../catalog/catalog.js'
import {buildFloor} from '../floor/plan.js'
import {stitchKit} from '../floor/stitch-kits.js'
import {frostWall} from '../floor/frost-wall.js'
import {workshopWalls} from '../floor/workshop-walls.js'

const {bays,extras}=buildFloor()
const packs=fixture=>fixture.prims.filter(p=>p.source)
const live=extras.flatMap(packs)

test('the catalogue keeps the source studies, the shop orders the new lots',()=>{
  const archived=new Set(bays.flatMap(packs).map(p=>p.source))
  const retired=STOCK.map(p=>p.id).filter(id=>/^025-(0[1-9]|1[012789]|2[0-3])$|^017-(0[5679]|1[01])$|^032-09$/.test(id))
  assert.ok(retired.includes('025-01')&&retired.includes('032-09')&&retired.includes('017-06'))
  for(const id of retired){
    assert.ok(archived.has(id),id+' missing in source rack')
    assert.ok(!live.some(p=>p.source===id),id+' repeated on a customer fixture')
  }
  for(const [title,refills] of [
    ['Plush Theater',['014-07','014-08']],['Cuddle Corner',['008-02','008-03','008-04','008-05']],
    ['Hero Hall',['017-04','017-08']],['Frostfire',['017-04','017-08']],['Icebox',['017-01','017-03']],
  ]){
    const ids=packs(extras.find(e=>e.title===title)).map(p=>p.source)
    for(const id of refills)assert.ok(ids.includes(id),title+' needs '+id)
  }
})

test('all three Soft Studio stations stock fitted project cards beside the loose packets',()=>{
  const studio=extras.filter(e=>e.title.startsWith('Soft Studio'))
  assert.equal(studio.length,3)
  const packets=studio.flatMap(packs)
  assert.ok(packets.every(p=>p.source==='025-13'))
  const pockets=packets.filter(p=>p.w<.11)
  assert.equal(pockets.length,11+39+6)
  const [,,w,h]=STOCK.find(p=>p.id==='025-13').crop
  for(const p of pockets)assert.ok(Math.abs(p.w/p.h-w/h)<1e-6)
})

function sample(build){
  const parts=[],art=[],cast=[]
  function put(kind,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
    const m=new Matrix4().makeRotationFromEuler(new Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z)
    const size=new Vector3(w,h,d).multiplyScalar(.5)
    const bounds=new Box3(size.clone().negate(),size).applyMatrix4(m)
    parts.push({kind,x,y,z,color,...bounds})
  }
  build({put,box:(...p)=>put('box',...p),ball:(x,y,z,d,c)=>put('bulb',x,y,z,d,d,d,c),
    figure:id=>cast.push(id),logo(){},label(){},art:(id,x,y,z,a,w,h)=>art.push({id,x,y,z,w,h})})
  return {parts,art,cast}
}

test('the sewn samples fit the smallest tray, both bobbin faces and the long wall',()=>{
  // Work in the local face plane. The margin is the distance to the lip.
  for(const [w,h,margin] of [
    [1.706/6-.024,.339,.55-.487],[.705*.852,.688,1.058-.98],[.61*.852,.593,1.058-.98],
    [5.234/11-.04,.638,.08],[5.053/8-.04,.749,.08],[5.053/9-.04,.789,.08],
  ]){
    const palettes=new Set()
    for(const name of ['loom','tuft','zip','curl']){
      const {parts,art}=sample(api=>stitchKit(api,name,0,0,0,0,w,h))
      assert.equal(art.length,1)
      const [swatch]=art
      assert.ok(swatch.x-swatch.w/2>-w/2&&swatch.h<h)
      palettes.add([...new Set(parts.map(p=>p.color))].sort().join())
      for(const {min,max} of parts){
        assert.ok(min.x>=-w/2&&max.x<=w/2&&min.y>=-h/2&&max.y<=h/2,name+' beyond tray')
        assert.ok(max.z<=margin,name+' hits lip')
        if(max.z>=swatch.z)assert.ok(min.x>swatch.x+swatch.w/2||
          min.y>swatch.h/2||max.y<-swatch.h/2,name+' blocks notions')
      }
    }
    assert.equal(palettes.size,4)
  }
})

test('field trays and brass winders stay inside their individual openings',()=>{
  const frost=sample(frostWall.build)
  assert.deepEqual(frost.cast.filter(id=>id==='thunderbud'||id==='frost_puff').sort(),
    [...Array(4).fill('frost_puff'),...Array(3).fill('thunderbud')])
  const wind=sample(workshopWalls.find(w=>w.key==='clockshop').build)
  assert.equal(wind.art.filter(p=>p.id==='032-04'&&p.y>.777&&p.y<1.155).length,4)
  for(const [parts,centers,half,bottom,top,back,lip] of [
    [frost.parts,[1.12,1.864,2.608],.372,.256,.9195,1.415,1.531],
    [wind.parts,[-1.605,-.091,1.423],.3785,.777,1.174,1.36,1.434],
  ]){
    for(const x of centers){
      const relief=parts.filter(p=>Math.abs(p.x-x)<half&&p.y>bottom&&p.y<top&&p.z>back)
      assert.ok(relief.length>6,'empty tray at '+x)
      for(const {min,max} of relief){
        assert.ok(min.x>x-half&&max.x<x+half,'neighbor at '+x)
        assert.ok(min.y>=bottom&&max.y<=top&&max.z<=lip,'outside opening at '+x)
      }
    }
  }
})
