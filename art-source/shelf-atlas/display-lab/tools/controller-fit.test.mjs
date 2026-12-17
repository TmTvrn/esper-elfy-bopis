import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {consoles} from '../floor/electro-fronts.js'
import {buildFloor} from '../floor/plan.js'
import {casting} from './casting.mjs'

const figures=[],parts=[],logos=[]
consoles({
  box(){},
  put(kind,x,y,z,w,h,d,color,rx,ry,rz){parts.push({kind,x,y,z,w,h,d,rx,ry,rz})},
  figure(model,x,y,z,size,ry){figures.push({model,x,y,z,size,ry})},
  logo(key,x,y,z,w,h){logos.push({key,x,y,z,w,h})}
})

test('both halves of the split controller preview their own Signal Club stock',()=>{
  const ids=figures.sort((a,b)=>a.x-b.x).map(f=>f.model)
  assert.deepEqual(ids,['tracewalker','ion_gremlin_3d'])
  assert.deepEqual(logos.map(l=>l.key),['signal','signal'])
  const rows=casting()
  for(const id of ids){
    const {sites}=rows.find(r=>r.id===id)
    assert.deepEqual(sites.map(s=>s.key).sort(),['front9','signal'])
  }
})

function local(p,x,z){
  const c=Math.cos(p.ry),s=Math.sin(p.ry)
  return [c*(x-p.x)-s*(z-p.z),s*(x-p.x)+c*(z-p.z)]
}
function point(p,u,v){
  const c=Math.cos(p.ry),s=Math.sin(p.ry)
  return [p.x+c*u+s*v,p.z-s*u+c*v]
}

test('the packed meshes stand on their buttons and clear the socket, sign and aisle',async()=>{
  const bytes=await readFile(new URL('../scenery/loop.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  const {bays,world}=buildFloor(),bay=bays.find(b=>+b.id===9)
  const solids=world.solids.filter(s=>s.area===bay.title)
  for(const f of figures){
    const side=parts.filter(p=>p.x*f.x>0)
    const pad=side.find(p=>p.kind==='box'&&p.w>.5&&p.d>.3&&p.h<.06)
    const logo=logos.find(l=>l.x*f.x>0)
    const socket=side.filter(p=>p.kind==='rod'&&p.y>f.y&&p.rx===Math.PI/2)
    const p=scene.children.find(m=>m.userData.model===f.model).geometry.attributes.position
    assert.ok(socket.length&&p.count>0)
    let bottom=Infinity
    for(let i=0;i<p.count;i++){
      const y=f.y+f.size*p.getY(i)
      const [x,z]=point(f,f.size*p.getX(i),f.size*p.getZ(i))
      const [u,v]=local(pad,x,z)
      bottom=Math.min(bottom,y)
      // Include the coil and toes, even vertices well above the contact patch.
      assert.ok(Math.abs(u)<pad.w/2-.005&&Math.abs(v)<pad.d/2-.005,f.model+' overhang')
      for(const disc of socket)assert.ok(local(disc,x,z)[1]>disc.h/2+.005,f.model+' rear clearance')
      assert.ok(y<logo.y-logo.h/2-.02,f.model+' sign clearance')
    }
    assert.ok(Math.abs(bottom-pad.y-pad.h/2)<.0001,f.model+' grounding')
    for(const i of [-1,1])for(const j of [-1,1]){
      const [x,z]=point(bay,...point(pad,i*pad.w/2,j*pad.d/2))
      assert.ok(solids.some(s=>x>=s.minX&&x<=s.maxX&&z>=s.minZ&&z<=s.maxZ),f.model+' outside bay')
    }
  }
})
