import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3} from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {buildFloor} from '../floor/plan.js'
import {companionCasts} from '../floor/companion-casts.js'

const read=path=>readFileSync(new URL('../'+path,import.meta.url))
const packs=new Map()
async function load(path){
  if(!packs.has(path)){
    const data=read(path)
    const {scene}=await new GLTFLoader().parseAsync(
      data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
    packs.set(path,scene.children)
  }
  return packs.get(path)
}

const water='bishop_bubblegulp_3d',lady='lady_gloss_3d',reflection='lady_gloss_glass_3d'
const models=['mother_drain_3d',water,'quakewright_3d','gale_warden_3d','drain_wyrm_3d',lady,reflection]
for(const id of models)test(id+' keeps the authored pose envelope across both tiers',async()=>{
  const {shelf,full}=companionCasts[id]
  const {pack,bounds}=JSON.parse(read(shelf.replace(/shelf.glb$/,'metrics.json')))
  const original=(await load('scenery/'+pack+'.glb')).filter(node=>node.userData.model===id)
  for(const parts of [original,await load(shelf),await load(full)]){
    const box=new Box3()
    for(const part of parts)box.expandByObject(part,true)
    assert.deepEqual(box.min.toArray(),bounds.min)
    assert.deepEqual(box.max.toArray(),bounds.max)
    // The streams are a separate alpha draw. The silver mirror is a
    // different opaque figure, even though its model name says glass.
    assert.deepEqual(parts.map(p=>p.userData.glass),id===water?[false,true]:[false])
    if(id!==water)continue
    const a=original[1].geometry,b=parts[1].geometry
    assert.deepEqual(b.index.array,a.index.array)
    for(const attr of ['position','color'])assert.deepEqual(b.attributes[attr].array,a.attributes[attr].array)
  }
})

test('the vanity has two independent poses with distinct origins, sizes and angles',()=>{
  const {accents}=buildFloor()
  const at=id=>accents.find(item=>item.model===id)
  const figure=at(lady),image=at(reflection)
  assert.equal(figure.display,image.display)
  assert.ok(figure.size>image.size)
  assert.ok(Math.hypot(figure.x-image.x,figure.z-image.z)>.55)
  assert.ok(Math.abs(figure.ry-image.ry)>1)
})
