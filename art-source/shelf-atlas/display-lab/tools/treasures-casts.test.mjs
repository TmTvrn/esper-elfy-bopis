import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Euler,Matrix4,Triangle,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {mineralCase} from '../floor/mineral-case.js'
import {thimbleWall} from '../floor/thimble-wall.js'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'

const geode=castStudy('vug','station')
const keeper=castStudy('lucky_sevenfold','attic')
const collector=castStudy('amber_spile','attic')
for(const [name,study] of [['Vug',geode],['Lucky Sevenfold',keeper],['Amber Spile',collector]]){
  test(name+' has the original spans and origin with fewer triangles and vertices',study.dimensions)
  test(name+' has closed, outward-facing shells',study.shells)
  test(name+' has no folded surfaces or floating details',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
  test(name+' touches the base at every size',study.supports)
}

test('each mineral case figure has one exposed top disc above a recessed drum',()=>{
  const details=[],accents=[],rods=[]
  mineralCase({details,accents,fixture:()=>({fixture:{},label(){},face(){}}),source:()=>({}),solid(){}})
  for(const draw of details)draw({
    put(kind,x,y,z,w,h,d){
      if(kind==='rod')rods.push({x,z,w,d,top:y+h/2,bottom:y-h/2})
    }
  })
  for(const id of ['deepvein_kol','lumen_dabb','vug']){
    const figure=accents.find(a=>a.model===id)
    const levels=rods.filter(r=>r.x===figure.x&&r.z===figure.z).sort((a,b)=>b.top-a.top)
    assert.equal(levels.length,3)
    const [rim,band,drum]=levels
    assert.ok(Math.abs(rim.top-figure.y)<1e-6)
    assert.ok(Math.abs(rim.bottom-band.top)<1e-6)
    assert.ok(drum.top>band.bottom&&drum.top<rim.bottom)
    assert.ok(drum.w<band.w&&drum.d<band.d)
  }
})

test('the two sparks in Vug’s face and the violet cleft read from the aisle',()=>{
  for(const p of [[-.159,.682],[-.08,.730]]){
    const {r,g,b}=geode.surface(...p).color
    assert.ok(r>.78&&g>.55&&b>.78)
  }
  assert.ok(geode.surface(-.11,.658).color.r<.04)
  for(const side of [-1,1]){
    const {r,g,b}=geode.surface(.011,.805,side).color
    assert.ok(b>r&&b>2*g)
  }
})

test('seven slit pupils and a gold grin remain distinct, with the chip over the right hand',()=>{
  for(const [x,y,offset=.006] of [[-.108,.891],[-.062,.861],[.004,.907,.012],[.068,.868],
    [.086,.934],[.119,.894],[.145,.931]]){
    assert.ok(keeper.surface(x,y).color.r<.02)
    assert.ok(keeper.surface(x-offset,y).color.r>.6)
  }
  for(const p of [[-.073,.818],[-.014,.811],[.016,.817],[.343,.915]]){
    const {r,g,b}=keeper.surface(...p).color
    assert.ok(r>g&&g>2*b)
  }
})

test('Amber Spile has four bright eyes and a bead of sap above the tongue',()=>{
  for(const [x,y] of [[-.121,.602],[-.06,.616],[-.104,.57],[-.027,.585]]){
    assert.ok(collector.surface(x,y).color.r<.1)
    assert.ok(collector.surface(x+.01,y).color.r>.63)
  }
  for(const y of [.637,.549]){
    const {r,g,b}=collector.surface(.093,y).color
    assert.ok(r>g&&g>.23&&b<.03)
  }
  assert.equal(collector.surface(.093,.59),undefined)
  assert.ok(collector.surface(.093,.508).color.b>.26)
})

test('both Amber Spile casts clear the leaves of the Thimblewood display',async()=>{
  const leaves=[]
  let display
  function figure(id,x,y,z,size,yaw){
    if(id==='amber_spile'&&size>1)display={x,y,z,size,yaw}
  }
  function put(type,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
    if(type==='bead'){
      const matrix=new Matrix4().makeRotationFromEuler(new Euler(rx,ry,rz,'YXZ'))
      leaves.push(matrix.scale(new Vector3(w,h,d)).setPosition(x,y,z))
    }
  }
  thimbleWall.build({figure,put,box(){},ball(){},art(){},logo(){},label(){}})
  const {x,y,z,size,yaw}=display
  const placement=new Matrix4().makeRotationY(yaw).scale(new Vector3().setScalar(size)).setPosition(x,y,z)
  const file=readFileSync(new URL('../scenery/attic.glb',import.meta.url))
  const loader=new GLTFLoader().register(()=>({name:'meshOnly',loadTexture:async()=>null}))
  const {scene}=await loader.parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
  const packed=scene.getObjectByName('amber_spile').geometry,pos=packed.attributes.position
  const original={indices:packed.index.array,points:Array.from({length:pos.count},(_,i)=>new Vector3().fromBufferAttribute(pos,i))}
  for(const {points:source,indices} of [original,collector]){
    const points=source.map(p=>p.clone().applyMatrix4(placement))
    const bounds=new Box3().setFromPoints(points),unit=new Box3(new Vector3(-.5,-.5,-.5),new Vector3(.5,.5,.5))
    const origin=new Vector3(),nearest=new Vector3()
    let checked=0
    for(const matrix of leaves){
      if(!bounds.intersectsBox(unit.clone().applyMatrix4(matrix)))continue
      // In leaf space the enclosing ellipsoid is a sphere of radius .5.
      const inverse=matrix.clone().invert()
      const local=points.map(p=>p.clone().applyMatrix4(inverse))
      for(let i=0;i<indices.length;i+=3){
        const tri=new Triangle(local[indices[i]],local[indices[i+1]],local[indices[i+2]])
        tri.closestPointToPoint(origin,nearest)
        assert.ok(nearest.length()>.5,'leaf overlaps triangle '+i/3)
      }
      checked++
    }
    assert.ok(checked>0)
  }
})
