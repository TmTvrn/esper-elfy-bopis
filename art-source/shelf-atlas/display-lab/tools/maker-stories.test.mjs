import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Euler,Matrix4,Quaternion,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {buildFloor} from '../floor/plan.js'
import {buildWindow} from '../floor/show-windows.js'
import {rearShelf} from '../floor/rear-shelves.js'
import {tour} from '../floor/tour.js'
import {casting} from './casting.mjs'

const {bays,extras,world,accents}=buildFloor()
const sites=new Map(casting().map(t=>[t.id,t.sites.map(s=>s.key)]))
const bay=id=>bays.find(b=>+b.id===id)
function at(key){
  const name=tour.find(t=>t.key===key).name
  const shelf=extras.find(e=>e.title===name)
  return accents.filter(a=>a.display===shelf.level+'/'+shelf.x+'/'+shelf.z)
}

test('maker windows preview the actual sets and retain a standing, inspectable toy',()=>{
  for(const [key,id,home] of [
    ['front13','ash_cartographer_3d','forge'],
    ['front14','scrivenfang','fold'],
    ['front21','stock_still','optics'],
    ['front22','quakewright_3d','quarry']
  ]){
    const samples=at(key).filter(a=>a.model&&!a.motion)
    assert.ok(samples.some(a=>a.model===id),key)
    assert.ok(sites.get(id).includes(home),home)
  }
  assert.deepEqual(at('front13').filter(a=>a.logo).map(a=>a.logo),['lift','forge'])
  assert.ok(bay(21).prims.some(p=>p.text?.includes('Prism Play')))
  assert.ok(bay(22).prims.some(p=>p.text?.includes('Bolt Crew')))
  assert.deepEqual(at('fold').filter(a=>a.model).map(a=>a.model),['scrivenfang'])
  assert.deepEqual(at('lift').filter(a=>a.model&&!a.motion).map(a=>a.model),['dream_physician'])
  for(const [key,ids] of [
    ['front13',['windup_envoy','gauge_boiler']],
    ['front14',['papier']],
    ['front21',['thunderbell_3d']],
    ['front22',['rivet_warden','dome_mech']],
    ['lift',['slate_porter','quakewright_3d','arc_welder']]
  ])for(const id of ids)assert.ok(!sites.get(id).includes(key),id+' returned to '+key)
})

function geometry(b,build){
  const parts=[],details=[]
  build({details,accents:[],fixture:()=>({fixture:{},face(){}}),source:()=>({})},b)
  for(const draw of details)draw({put(type,x,y,z,w,h,d,color,rx,ry,rz){
    const m=new Matrix4().compose(new Vector3(x,y,z),
      new Quaternion().setFromEuler(new Euler(rx,ry,rz,'YXZ')),new Vector3(w,h,d))
    const bounds=new Box3(new Vector3(-.5,-.5,-.5),new Vector3(.5,.5,.5)).applyMatrix4(m)
    parts.push({type,color,bounds})
  }})
  return parts
}

test('the working sets fit within their shelf footprints, including both wings',()=>{
  for(const [id,build] of [[11,buildWindow],[13,buildWindow],[14,buildWindow],
    [21,buildWindow],[22,buildWindow],[14,rearShelf]]){
    const b=bay(id),parts=geometry(b,build)
    const footprint=world.solids.filter(s=>s.area===b.title&&s.minY===b.y)
    assert.ok(parts.length,b.title)
    for(const {type,bounds:{min,max}} of parts){
      for(const x of [min.x,max.x])for(const z of [min.z,max.z]){
        assert.ok(footprint.some(s=>s.minX<=x&&x<=s.maxX&&s.minZ<=z&&z<=s.maxZ),
          b.title+' '+type+' overhang at '+[x,z])
      }
    }
  }
})

test('the Buzzglow sprite repeats the two coils and waveform without another pickable copy',()=>{
  const pixels=geometry(bay(11),buildWindow).filter(p=>p.type==='box')
  assert.ok(pixels.filter(p=>p.color==='#88f7fd').length>=16)
  assert.ok(pixels.filter(p=>p.color==='#ff3ca1').length>=10)
  assert.deepEqual(at('front11').filter(a=>a.model).map(a=>a.model),['pipkin_wisp'])
})

test('the paper pinwheel sweeps clear of the tram, rooftops and front lip',()=>{
  const wheel=at('fold').find(a=>a.rotor==='pinwheel')
  const {x,y,z,radius}=wheel
  const {min,max}=new Box3().setFromCenterAndSize(new Vector3(x,y,z),
    new Vector3(2.08*radius,2.08*radius,.67*radius))
  // Only the mounting pin is allowed inside the disc. The fold faces
  // world +Z, with the blades bending forward from the flat back.
  const sweep=new Box3(new Vector3(min.x,min.y,z),max)
  const parts=geometry(bay(14),rearShelf)
  assert.ok(!parts.some(p=>p.bounds.intersectsBox(sweep)))
  const front=Math.max(...parts.map(p=>p.bounds.max.z))
  assert.ok(max.z<front)
  assert.ok(parts.some(p=>p.type==='rod'&&p.bounds.containsPoint(new Vector3(x,y,z-.015))))
})
