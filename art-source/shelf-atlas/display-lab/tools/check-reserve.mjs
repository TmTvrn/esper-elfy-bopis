import fs from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from '../../../../park/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {fileURLToPath} from 'node:url'
const dir=fileURLToPath(new URL('../scenery/',import.meta.url))
const packages=new Set(fs.readFileSync(new URL('../../../nvidia.csv',import.meta.url),'utf8').trim().split('\n').slice(1).map(l=>l.split(',')[2]))
assert.equal(packages.size,102)
for(const pack of ['operations','reserve']){
 const data=fs.readFileSync(dir+pack+'.glb')
 const doc=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)))
 for(const n of doc.nodes)assert(packages.delete(n.extras.package),n.name)
 if(pack==='operations')continue
 const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
 assert.equal(scene.children.length,77)
 let sum=0
 for(const node of scene.children){
   const g=node.geometry,p=g.attributes.position,c=g.attributes.color
   assert(p.count>2 && c.count===p.count && c.itemSize===4 && g.index.count%3===0 && g.index.count>0)
   assert(p.array.every(Number.isFinite)&&g.index.array.every(i=>i<p.count))
   g.computeBoundingBox()
   const {min,max}=g.boundingBox
   assert(min.y===0 && max.y>0 && min.x<max.x && min.z<max.z,node.name)
   sum+=g.index.count/3
   console.log(node.name,g.index.count/3,max.y.toFixed(3),new Set(new Uint32Array(c.array.buffer,c.array.byteOffset,c.count)).size)
 }
 console.log('Triangles',sum)
}
assert.equal(packages.size,0)
