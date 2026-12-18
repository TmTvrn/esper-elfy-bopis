import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {labels,width,height} from '../floor/night-labels.js'
import feature,{sku,till} from '../floor/moonmilk-feature.js'

test('all five illustrated cuts, four pack faces and four tickets have separate print areas',()=>{
  const bytes=readFileSync(new URL('../prints/vendors/night-labels.webp',import.meta.url))
  assert.equal(bytes.toString('ascii',8,12),'WEBP')
  assert.equal(bytes.readUIntLE(24,3)+1,width)
  assert.equal(bytes.readUIntLE(27,3)+1,height)
  const cuts=Object.values(labels)
  assert.equal(cuts.length,13)
  for(const [i,[x,y,w,h]] of cuts.entries()){
    assert.ok(x>=4&&y>=4&&x+w<=width-4&&y+h<=height-4)
    for(const [u,v,a,b] of cuts.slice(0,i))
      assert.ok(x+w+4<=u||u+a+4<=x||y+h+4<=v||v+b+4<=y)
  }
  assert.equal(labels.sky[2],2*labels.sky[3])
})
test('the four printed price zones match the current basket prices, clear of the Moonmilk till',()=>{
  const prices=[]
  feature.build({box(){},solid(){},put(){},label(...args){prices.push(args)}})
  for(const [i,p] of sku.entries()){
    if(i===2)continue
    const u=feature.stop.x+p.u
    const [name,x,y,z,,w,h]=prices.find(([t,x])=>t.startsWith('$')&&Math.abs(x-u)<p.w/2)
    assert.equal(name,'$'+p.price)
    assert.ok(Math.abs((x-u)/.0012-260)<.001)
    assert.ok(w>=102*.0012&&h>=92*.0012&&z>1.424)
    assert.ok(y>feature.stop.y+.8&&y<feature.stop.y+.82)
    assert.ok(Math.abs(p.u-till.u)>.756/2+till.w/2)
  }
})

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:url.href,shortCircuit:true}
  if(id.startsWith('three/addons/'))
    return {url:new URL(id.replace('three/addons/','../examples/jsm/'),url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {Group}=await import('three')
const {default:serve}=await import('../floor/moonmilk-live.js')
hooks.deregister()

test('the printed sleeves, movable parts and all 24 orders use one material',()=>{
  const scene=new Group()
  serve({scene,track(){}})
  const rail=scene.getObjectByName('Moonmilk • order rail')
  function panels(name){
    const mesh=scene.getObjectByName(name)
    assert.equal(mesh.material,rail.material,name)
    const {uv}=mesh.geometry.attributes
    const keys=new Set()
    for(let i=0;i<uv.count;i++){
      const x=uv.getX(i),y=uv.getY(i)
      assert.ok(x>=0&&x<=1&&y>=0&&y<=1)
      if(y>.15)keys.add(Math.floor(x*4)+Math.floor((1-y)*1536/300)*4)
    }
    return [...keys].sort((a,b)=>a-b)
  }
  assert.deepEqual(panels(rail.name),[11,12,13,14])
  assert.deepEqual(sku.map(p=>panels(p.name)),[[0,7],[1,8],[2],[3],[4,9]])
  assert.deepEqual(panels('Icespore • cap lever'),[6])
  assert.deepEqual(panels('Embercup • engraved lid'),[7])
  assert.deepEqual(panels('Petalwhip • click lid'),[9])
  for(const k of ['western','middle','eastern'])
    assert.deepEqual(panels('Pocket sky • '+k+' fold'),[5,10])
})
