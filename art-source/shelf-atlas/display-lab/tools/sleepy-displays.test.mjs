import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFile} from 'node:fs/promises'
import {casting} from './casting.mjs'
import {buildFloor} from '../floor/plan.js'
import {tour} from '../floor/tour.js'
import {inspectionTarget, nearestExhibit} from '../floor/inspect.js'
import {afterlightWall} from '../floor/afterlight-wall.js'
import {nameplate} from '../floor/nameplate.js'

const rows=new Map(casting().map(r=>[r.id,r]))
const {bays,extras,accents,world}=buildFloor()
const bay=bays.find(b=>+b.id===40)
const wall=extras.find(b=>b.title===afterlightWall.name)
const display=b=>[b.level,b.x,b.z].join('/')

test('the bedtime toys stay with their ranges and the bubble harp still has a player',()=>{
  const sites=id=>rows.get(id).sites.map(s=>s.key).sort()
  assert.deepEqual(sites('dozer').sort(),['front42','patchwork'])
  assert.deepEqual(sites('nebulurk'),['front24','starline'])
  assert.deepEqual(sites('drip_harpist'),['splash'])
  assert.deepEqual(sites('orbitot'),['front43','moonport','plush'])
  assert.ok(sites('tidebauble').includes('front31'))
  assert.deepEqual(sites('nod_corker'),['front40','oddle'])
  const stock=extras.find(e=>e.title==='Oddle')
  const copies=accents.filter(a=>a.model==='nod_corker'&&a.display===display(stock))
  assert.equal(copies.length,2)
  assert.equal(stock.prims.filter(p=>p.text==='NOD CORKER').length,2)
  const {suggestion}=rows.get('nod_corker')
  assert.equal(suggestion,'Oddle')
  assert.ok(bay.prims.some(p=>p.source&&p.title?.startsWith(suggestion+' · ')))
})

test('all sixteen night lights have a matching box, including the three small prop lamps',()=>{
  const items=accents.filter(p=>p.display===display(wall))
  const lights=items.filter(p=>p.model&&p.y<wall.y+2)
  const labels=wall.prims.filter(p=>p.kind==='label'&&p.y<1.9)
  const kits=['STAR LANTERN','RAIN CHIMES','MOON PILLOW']
  assert.equal(lights.length,13)
  assert.deepEqual(labels.map(p=>p.text).sort(),[...lights.map(p=>nameplate(p.model)),...kits].sort())
  assert.equal(items.filter(p=>p.logo==='afterlight').length,17)
  assert.deepEqual(wall.prims.filter(p=>p.source).map(p=>p.source),['009-02','009-04'])

  // Look between the lid and base, ahead of the painted backing. Empty
  // cartons, a sign alone or a printed circle must not count as a lamp.
  const parts=[],ignore=()=>{}
  const put=(type,x,y,z,w,h,d,tint)=>parts.push({type,x,y,z,w,h,d,tint})
  afterlightWall.build({put,box:(...p)=>put('box',...p),ball:(x,y,z,d,c)=>put('bulb',x,y,z,d,d,d,c),
    figure:ignore,logo:ignore,art:ignore,label:ignore})
  for(const {x,y,z,text} of labels.filter(p=>kits.includes(p.text))){
    const lamp=parts.filter(p=>Math.abs(p.x-x)<.228&&p.y>y+.14&&p.y<y+.61&&Math.abs(p.z-z+.269)<.137)
    assert.ok(new Set(lamp.map(p=>p.tint)).size>=3,text+' missing from box')
  }
  const sample=parts.filter(p=>p.x>1&&p.x<2.1&&p.y>2.45&&p.y<3.96&&p.z>.78)
  assert.ok(sample.some(p=>p.type==='gem'&&p.y>3),'hanging star')
  assert.ok(sample.some(p=>p.type==='bead'&&p.w>1),'cushion')
  assert.ok(sample.every(p=>p.z+p.d/2<afterlightWall.depth),'night light overhang')
})

test('Nod fits inside the shelf and the actual reticle selects the toy at both eye heights',async()=>{
  // Use the live normalized vertex data, including the curled plume
  // beyond the figure's eye, and the same ray checks as a walking visit.
  const three=new URL('../../../../game/node_modules/three/',import.meta.url)
  const hook=registerHooks({resolve(id,ctx,next){
    if(id==='three')return {url:new URL('build/three.module.js',three).href,shortCircuit:true}
    return next(id,ctx)
  }})
  const T=await import('three')
  const {GLTFLoader}=await import(new URL('examples/jsm/loaders/GLTFLoader.js',three))
  const {createAim}=await import('../floor/figure-aim.js')
  hook.deregister()
  const id='nod_corker',stop=tour.find(t=>t.key==='front40')
  const f=extras.find(b=>b.title===stop.name)
  const p=accents.find(a=>a.model===id&&a.display===display(f))
  const data=await readFile(new URL('../scenery/attic.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
  const {geometry,material}=scene.children.find(m=>m.userData.model===id)
  const m=new T.Matrix4().makeRotationY(p.ry).scale(new T.Vector3().setScalar(p.size)).setPosition(p.x,p.y,p.z)
  const vertices=geometry.attributes.position,bounds=new T.Box3(),v=new T.Vector3()
  for(let i=0;i<vertices.count;i++)bounds.expandByPoint(v.fromBufferAttribute(vertices,i).applyMatrix4(m))
  const {min,max}=bounds,{opening:o}=bay
  const rack=world.solids.find(s=>s.area===bay.title&&s.minZ<bay.z&&s.maxZ>bay.z)
  assert.ok(min.x>=rack.minX&&max.x<rack.maxX,'protrudes into aisle')
  assert.ok(min.z>=f.z-o.w/2&&max.z<=f.z+o.w/2,'hits adjacent stock')
  assert.ok(min.y>=bay.y+o.y&&max.y<bay.y+o.y+o.h,'crosses a shelf')
  const aim=createAim(extras)
  const mesh=new T.InstancedMesh(geometry,material,1)
  mesh.setMatrixAt(0,m)
  aim.register(mesh,id,[p])
  for(const eye of [.95,1.62]){
    const view=aim.focus(stop,id,eye)
    assert.ok(view,'no direct hit from '+eye)
    const pose={...stop,...view}
    const target=nearestExhibit(inspectionTarget([...bays,...extras],pose,eye,true),aim.hit(pose,eye))
    assert.equal(target?.model,id,'packaging obscures Nod at '+eye)
  }
})
