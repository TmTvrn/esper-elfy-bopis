import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import { GLTFLoader } from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import { casting } from './casting.mjs'
import { packs } from '../floor/cast-packs.js'
import { charmsWall } from '../floor/charms-wall.js'
import { dressCircle } from '../floor/studio-shelves.js'
import { nameplate } from '../floor/nameplate.js'

function fixture(make){
  const toys=[],labels=[],shelves=[]
  function put(kind,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
    if(kind==='box'||kind==='rod'&&!rx&&!ry&&!rz)
      shelves.push({kind,x,y,z,w,h,d})
  }
  make({
    put,box:(...args)=>put('box',...args),ball:()=>{},logo:()=>{},art:()=>{},
    figure:(model,x,y,z,size,yaw=0)=>toys.push({model,x,y,z,size,yaw}),
    label:(text,x,y,z)=>labels.push({text,x,y,z})
  })
  return {toys,labels,shelves}
}
const palace=fixture(charmsWall.build),runway=fixture(dressCircle)
const leftToRight=(a,b)=>a.x-b.x

test('the pearl trio and Nacrelle have counter stock, while the departing guests keep their homes',()=>{
  const sites=new Map(casting().map(r=>[r.id,r.sites]))
  for(const [id,stops] of [['selene',['afterlight']],['dame_clast',['front2','geode']],['lumi_velvet',['front41','patchwork']],['tundra_belle',['front46','runway']]])
    assert.deepEqual(sites.get(id).map(s=>s.key).sort(),stops,id)
  for(const model of ['nacre','blush','nova_twinkle']){
    const pair=palace.toys.filter(p=>p.model===model)
    assert.equal(pair.length,2,model)
    assert.ok(pair.some(p=>p.size>=1)&&pair.some(p=>p.size<1),model)
    assert.deepEqual(sites.get(model).map(s=>s.key),['charms'])
  }
  const doll=palace.toys.find(p=>p.model==='nacrelle')
  assert.ok(palace.labels.some(p=>p.x===doll.x&&p.text==='NACRELLE'&&p.y<doll.y))
  assert.ok(sites.get('nacrelle').some(s=>s.key==='front8'&&+s.department===charmsWall.dept))
})

test('seven Dress Circle models stand above their own named boxes',()=>{
  const boxes=runway.toys.filter(p=>p.y<1).sort(leftToRight)
  const samples=runway.toys.filter(p=>p.y>1).sort(leftToRight)
  assert.equal(new Set(boxes.map(p=>p.model)).size,7)
  assert.deepEqual(boxes.map(p=>p.model),samples.map(p=>p.model))
  for(const [i,p] of boxes.entries()){
    assert.ok(!palace.toys.some(q=>q.model===p.model))
    assert.ok(Math.abs(samples[i].x-p.x)<.1)
    assert.ok(runway.labels.some(t=>t.x===p.x&&t.text===nameplate(p.model)&&t.y<p.y))
  }
})

// A toy can have several meshes including a clear shell. Apply the actual
// yaw to each packed vertex before measuring the fit of the window boxes.
test('all packed dolls fit the fixtures and stand on a tread, tray or box',async()=>{
  const meshes=new Map(),loader=new GLTFLoader()
  for(const pack of packs){
    const b=await readFile(new URL('../scenery/'+pack+'.glb',import.meta.url))
    const {scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
    for(const {userData,geometry} of scene.children)if(userData.baked){
      if(!meshes.has(userData.model))meshes.set(userData.model,[])
      meshes.get(userData.model).push(geometry.attributes.position)
    }
  }
  const point=new T.Vector3()
  for(const [shop,width,depth] of [[palace,charmsWall.width,charmsWall.depth],[runway,6,.68]]){
    for(const {model,x,y,z,size,yaw} of shop.toys){
      const matrix=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3().setScalar(size)).setPosition(x,y,z)
      const bounds=new T.Box3()
      for(const field of meshes.get(model))for(let j=0;j<field.count;j++)
        bounds.expandByPoint(point.fromBufferAttribute(field,j).applyMatrix4(matrix))
      const {min,max}=bounds
      assert.ok(min.z>0&&max.z<depth&&min.x>-width/2&&max.x<width/2,model)
      const support=shop.shelves.find(s=>Math.abs(s.y+s.h/2-min.y)<.005&&
        Math.abs(x-s.x)<s.w/2&&Math.abs(z-s.z)<s.d/2)
      assert.ok(support,model+' needs a base')
      if(y>=1.1)continue
      for(const s of shop.shelves)if(s.kind==='box'){
        assert.ok(max.x<=s.x-s.w/2||min.x>=s.x+s.w/2||max.y<=s.y-s.h/2||
          min.y>=s.y+s.h/2||max.z<=s.z-s.d/2||min.z>=s.z+s.d/2,model+' clips a carton')
      }
    }
  }
})
