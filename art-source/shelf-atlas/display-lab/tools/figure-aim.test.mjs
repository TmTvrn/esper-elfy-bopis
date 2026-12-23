import { casting } from './casting.mjs'
import { inspectionTarget, nearestExhibit } from '../floor/inspect.js'
import { cartEye } from '../floor/shot-framing.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFile} from 'node:fs/promises'
const root=new URL('../',import.meta.url)
const floor=new URL('floor/',root)
const three=new URL('../../../archive/gray-store/node_modules/three/',root)
const hook=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('build/three.module.js',three).href,shortCircuit:true}
  return next(id,ctx)
}})
const T=await import('three')
const {GLTFLoader}=await import(new URL('examples/jsm/loaders/GLTFLoader.js',three))
const {createAim}=await import('../floor/figure-aim.js')
const {buildFloor}=await import(new URL('plan.js',floor))
const {tour}=await import(new URL('tour.js',floor))
const {packs}=await import(new URL('cast-packs.js',floor))
const {castGeometry}=await import(new URL('drippet.js',floor))
const {shardling}=await import(new URL('shardling.js',floor))
hook.deregister()

const origin={x:0,y:0,z:0,yaw:0,pitch:0}
function at(x,z,size=.25,extra={}){
  return {x,y:1.62,z,ry:0,size,...extra}
}
function batch(aim,items,model='shardling',geometry=new T.BoxGeometry()){
  const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial(),items.length)
  for(const [i,p] of items.entries()){
    const m=new T.Matrix4().makeRotationY(p.ry).scale(new T.Vector3().setScalar(p.size))
    mesh.setMatrixAt(i,m.setPosition(p.x,p.y,p.z))
  }
  aim.register(mesh,model,items)
  return mesh
}
test('returns the nearest copy and the original ID for a shell or Shardling',()=>{
  const aim=createAim()
  const items=[at(0,-4),at(.1,-2,.25,{model:'glim'}),at(0,-1,.1,{motion:{}})]
  const mesh=batch(aim,items,'glim_shell')
  const near=aim.hit(origin,1.62)
  assert.equal(near.placement,items[1])
  assert.equal(near.model,'glim')
  assert.equal(near.mesh,mesh)
  assert.equal(near.distance,1.875)
  const other=batch(aim,[at(0,-1)])
  assert.equal(aim.hit(origin,1.62).model,'shardling')
  mesh.visible=other.visible=false
  batch(aim,[at(0,-1)],'bonk')
  assert.equal(aim.hit(origin,1.62),undefined)
})
test('sensitivity around small figures, direct hits win, reach limited to the visible surface',()=>{
  const aim=createAim()
  batch(aim,[at(.09,-4,.1)],'glim')
  const soft=aim.hit(origin,1.62)
  assert.ok(Math.abs(soft.miss-.04)<1e-5)
  assert.equal(aim.hit({...origin,x:-.023},1.62),undefined)
  batch(aim,[at(0,-6.41,.1)],'far')
  assert.equal(aim.hit(origin,1.62).model,'glim')
  batch(aim,[at(0,-6.39,.1)],'inside')
  assert.equal(aim.hit(origin,1.62).model,'inside')
})
test('the large Shardling can be picked up from the full-wall view',()=>{
  const aim=createAim()
  batch(aim,[at(0,-7.3,1.61)])
  assert.equal(aim.hit(origin,1.62).model,'shardling')
})

test('a direct package hit beats a near miss, and the nearest of two direct hits wins',()=>{
  const pack={miss:0,distance:2},figure={miss:0,distance:3}
  assert.equal(nearestExhibit(pack,figure),pack)
  pack.distance=4
  assert.equal(nearestExhibit(pack,figure),figure)
  figure.miss=.012
  assert.equal(nearestExhibit(pack,figure),pack)
  pack.miss=.036
  assert.equal(nearestExhibit(pack,figure),figure)
  assert.equal(nearestExhibit(undefined,figure),figure)
  assert.equal(nearestExhibit(pack,undefined),pack)
  assert.equal(nearestExhibit(undefined,undefined),undefined)
})
test('separate floors, pitch, yaw, and behind the display',()=>{
  const aim=createAim(),high={y:5.4,yaw:Math.PI/2,pitch:Math.PI/4}
  batch(aim,[at(-2,0,.3,{y:5.4+1.62+2,ry:Math.PI/2})])
  assert.equal(aim.hit(origin,1.62),undefined)
  assert.ok(aim.hit({...origin,...high},1.62))
  assert.equal(aim.hit({...origin,...high,x:-4,yaw:-Math.PI/2},1.62),undefined)
  const lower=createAim()
  batch(lower,[at(0,-2,.2,{y:5.4+.12})])
  assert.equal(lower.hit({...origin,pitch:Math.atan2(4,2)},1.52),undefined)
})
test('sheet spine occlusion uses the actual point, even when a figure straddles a corner',()=>{
  const spine={level:0,x:0,y:0,z:-2,ry:0,prims:[{kind:'box',x:0,y:.1,z:0,w:6.1,h:2.7,d:.08}]}
  const aim=createAim([spine])
  batch(aim,[at(3,-3,.6)])
  assert.equal(aim.hit({...origin,x:2.94},1.62),undefined)
  assert.ok(aim.hit({...origin,x:3.11},1.62))
})
test('the hole through a silhouette does not mask another object',()=>{
  const aim=createAim()
  batch(aim,[at(0,-2,1)],'ring',new T.TorusGeometry(.3,.04,8,24))
  assert.equal(aim.hit(origin,1.62),undefined)
  batch(aim,[at(0,-4)],'glim')
  assert.equal(aim.hit(origin,1.62).model,'glim')
  assert.equal(aim.hit({...origin,x:.3},1.62).model,'ring')
})
test('the mount faces the aisle even if the character looks elsewhere',()=>{
  const front={x:0,y:0,z:-4,level:0,prims:[],ry:0}
  const aim=createAim([front])
  const p=at(0,-4,1,{display:'0/0/-4',ry:Math.PI})
  batch(aim,[p],'glim_shell',new T.BoxGeometry(.3,.3,.3).translate(1,0,0))
  assert.equal(aim.hit(origin,1.62),undefined)
  assert.equal(aim.hit({...origin,x:-1},1.62).model,'glim')
  assert.equal(aim.hit({...origin,x:-1,yaw:Math.PI,z:-7},1.62),undefined)
})
test('turning across a grid boundary still finds a precisely aimed miniature',()=>{
  const aim=createAim(),p=at(3.006,-3.003,.02)
  batch(aim,[p],'small')
  assert.equal(aim.hit({...origin,x:2.995},1.62).placement,p)
})

test('packed geometry, registered against the live store layout',async t=>{
  const {accents,extras,bays,world}=buildFloor(),aim=createAim(extras),loader=new GLTFLoader()
  const byModel=Map.groupBy(accents.filter(p=>p.model&&!p.motion),p=>p.model)
  const models=new Set(),samples=[]
  const add=(id,geometry,name=id)=>{
    const items=byModel.get(id)
    if(!items?.length)return
    batch(aim,items,name,geometry)
    if(models.has(id))return
    models.add(id)
    for(const p of items){
      const fixture=extras.findLast(b=>b.level+'/'+b.x+'/'+b.z===p.display)
      const assigned=p.reverse||p.stop
      const stop=tour.find(v=>assigned?v.key===assigned:v.name===fixture?.title&&v.level===fixture.level)
      if(!stop)continue
      const center=geometry.boundingBox.getCenter(new T.Vector3())
      center.multiplyScalar(p.size).applyAxisAngle(new T.Vector3(0,1,0),p.ry)
      const x=stop.x-p.x-center.x,z=stop.z-p.z-center.z,y=p.y+center.y-stop.y-1.62
      if(Math.hypot(x,y,z)>(p.size>=.8||fixture?.radius>4.5?8.25:6.35))continue
      samples.push({p,pose:{...stop,yaw:Math.atan2(x,z),pitch:Math.atan2(y,Math.hypot(x,z))}})
    }
  }
  add('shardling',shardling().geometry)
  for(const pack of packs){
    const b=await readFile(new URL('scenery/'+pack+'.glb',root))
    const {scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
    for(const mesh of scene.children)if(mesh.userData.baked){
      const g=castGeometry(mesh)
      if(g===null)assert.ok(mesh.userData.glass,mesh.name)
      else add(mesh.userData.model,g,mesh.name)
    }
  }
  assert.ok(models.size>390)
  // For every deployed design, at least one walk-in link must give
  // the visitor an inspectable copy, including behind the two islands.
  const displays=[...bays,...extras],roster=casting()
  const stops=new Map(tour.map(t=>[t.key,t]))
  const parade=roster.find(r=>r.id==='scoreblaze').sites
  assert.equal(parade.find(s=>s.key==='orchestra')?.pickable,2)
  assert.equal(parade.find(s=>s.key==='synth')?.pickable,1)
  // See the rear passenger and the far side of the bobbin from their
  // aisles. At the book carousel step closer to the side pocket light.
  const approaches=new Map()
  for(const [key,x,z,yaw] of [
    ['plush',-4.25,35.35,.216],
    ['studio',27.25,21.98,Math.PI/2],
    ['island-bookhouse',13.08,5.54,stops.get('island-bookhouse').yaw]
  ]){
    const stop=stops.get(key)
    assert.ok(!world.solids.some(s=>s.minY<stop.y+1.8&&s.maxY>stop.y+.01&&
      s.minX<x+.35&&s.maxX>x-.35&&s.minZ<z+.35&&s.maxZ>z-.35),key+' side approach')
    approaches.set(key,{...stop,x,z,yaw})
  }
  // A high, distant figure can fall just outside the reach of the lower
  // eye. Check each location at both heights, even for a multi-stop toy.
  for(const eye of [cartEye,1.65]){
    const visible=(pose,h)=>nearestExhibit(inspectionTarget(displays,pose,eye,true),h)===h
    const unreachable=[]
    for(const r of roster)for(const s of r.sites){
      const copies=byModel.get(r.id==='amethyst_crawler'?'shardling':r.id)??[]
      const seen=new Set()
      function inspect(stop){
        for(const p of copies){
          if(!seen.has(p)&&aim.focus(stop,r.id,eye,(pose,h)=>h.placement===p&&visible(pose,h)))seen.add(p)
        }
      }
      inspect(stops.get(s.key))
      if(!seen.size)unreachable.push([r.id,s.key])
      if(approaches.has(s.key))inspect(approaches.get(s.key))
      assert.equal(seen.size,s.pickable,[r.id,s.key,eye].join(' '))
    }
    // This one copy moves with the lift. Its standing twin is at Rampart.
    assert.deepEqual(unreachable,[['hazard_ogre','lift']],'eye at '+eye+' m')
  }
  const misses=[]
  const matches=samples.filter(({p,pose})=>{
    const result=aim.hit(pose,1.62)
    if(result?.placement!==p){
      let nudge
      for(const step of [.018,.03,.06,.10,.14]){
        for(let j=0;j<8;j++){
          const yaw=pose.yaw+step*Math.sin(j*Math.PI/4),pitch=pose.pitch+step*Math.cos(j*Math.PI/4)
          if(aim.hit({...pose,yaw,pitch},1.62)?.placement===p){nudge=step;break}
        }
        if(nudge)break
      }
      if(!nudge)misses.push([pose.key,p.model])
    }
    return result?.placement===p
  })
  assert.ok(matches.length>samples.length*.95)
  assert.deepEqual(misses,[])
  t.diagnostic(models.size+' models and '+samples.length+' in-range candidates')
})
