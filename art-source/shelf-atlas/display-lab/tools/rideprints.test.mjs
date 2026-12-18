import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {sheet,rectangles} from '../floor/rideprints-layout.js'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  const path=id==='three'?'build/three.module.js':id.startsWith('three/addons/')?'examples/jsm/'+id.slice(13):null
  return path?{url:new URL(path,three).href,shortCircuit:true}:next(id,ctx)
}})
const {Group,Vector3,Box3,Raycaster}=await import('three')
const {default:trail}=await import('../floor/traildeck-live.js')
const {default:power}=await import('../floor/powerbay-live.js')
const {default:pocket}=await import('../floor/pocketjam-live.js')
const {default:charge}=await import('../floor/ridecharge-live.js')
hooks.deregister()
const near=(a,b,d=.0001)=>assert(Math.abs(a-b)<d,a+' should be near '+b)
const box=m=>new Box3().setFromObject(m,true)

function fixtures(){
  const scene=new Group(),controls=[],ids=[]
  const shop={register({slots},items){
    for(const p of items)ids.push(p.id)
    controls.push(...slots.filter(s=>s.demo))
  }}
  const ticks=[trail,power,pocket,charge].map(build=>build({scene,shop,track(){}}))
  const draw=t=>{for(const tick of ticks)tick(t);scene.updateMatrixWorld(true)}
  function all(name){
    const layers=[]
    scene.traverse(m=>{if(m.name===name||m.material?.name===name)layers.push(m)})
    return layers
  }
  function play(text){
    const slot=controls.find(s=>s.label.includes(text))
    assert(slot,text)
    slot.demo()
  }
  const get=name=>scene.getObjectByName(name)
  draw(0)
  return {get,play,ids,all,draw}
}
function coord(name,layer,i){
  const [x,y,w,h]=rectangles[name],uv=layer.geometry.attributes.uv
  return [(sheet[0]*uv.getX(i)-x)/w,1-(sheet[1]*(1-uv.getY(i))-y)/h]
}

test('six cuts retain their aspect, gutters and full UV extents. Four existing stops still stock the same nine products',()=>{
  const {all,ids}=fixtures()
  assert.equal(ids.length,9)
  assert.equal(new Set(ids).size,9)
  const webp=readFileSync(new URL('../prints/vendors/rideprints.webp',import.meta.url))
  assert.equal(webp.toString('ascii',8,12),'WEBP')
  const rects=Object.values(rectangles),shared=all('dirt-angel-track')[0].material
  assert.equal(rects.length,6)
  for(const [key,r] of Object.entries(rectangles)){
    const [x,y,w,h]=r
    assert.equal(w/h,['dirt-angel-track','dock-run'].includes(key)?2:1)
    assert(x>=8&&x+w<=sheet[0]-8&&y>=8&&y+h<=sheet[1]-8)
    for(const q of rects)if(q!==r){
      const [a,b,c,d]=q
      assert(a+c<=x-8||b+d<=y-8||a>=x+w+8||b>=y+h+8)
    }
    const layers=all(key)
    assert.equal(layers.length,key.startsWith('pocket-volts')||key==='dock-run'?2:1)
    for(const layer of layers){
      if(key!=='rift-echo')assert.equal(layer.material,shared)
      const points=Array.from({length:layer.geometry.attributes.uv.count},(_,i)=>coord(key,layer,i))
      for(const j of [0,1]){
        near(Math.min(...points.map(p=>p[j])),0)
        near(Math.max(...points.map(p=>p[j])),1)
      }
    }
  }
})

test('the sunset clears the wheelie. Phase ink and the live seam share a pivot while both cell polarities stay with their rails',()=>{
  const {get,all,play,draw}=fixtures()
  const cliff=get('dirt-angel-track'),bike=get('Number 14'),dial=get('fuzion-phase')
  assert.equal(cliff.parent,get('Dirt Angel'))
  assert.equal(dial.parent,get('Split dial'))
  assert.equal(dial.parent,get('S seam').parent)
  assert(dial.position.z>18&&dial.position.z<19)
  const marker=()=>new Vector3(0,76,0).applyMatrix4(dial.matrixWorld)
  const notch=marker()
  const cells=[1,2].map(i=>all('pocket-volts/field-'+i))
  for(const [i,layers] of cells.entries()){
    const [a,b]=layers
    assert.equal(a.parent,get(i?'Rail pack':'Ring pack'))
    assert.equal(a.parent,b.parent)
    assert(a.position.z>14.7&&a.position.y+a.geometry.parameters.height/2<6)
    assert(b.position.z<-11.5&&b.geometry.parameters.width<17)
    near(b.rotation.y,Math.PI)
  }
  for(const label of ['Launch number 14','Turn the Phase Core','Flip the power packs'])play(label)
  for(let j=0;j<=50;j++){
    draw(j*.04)
    assert(!box(cliff).intersectsBox(box(bike)))
  }
  near(marker().distanceTo(notch),Math.SQRT2*.076)
  near(cells[0][0].parent.rotation.y,-Math.PI)
  near(cells[1][0].parent.rotation.y,2*Math.PI)
})

test('the electric strike flexes with its membrane and stays registered on release',()=>{
  const {all,get,play,draw}=fixtures()
  const [skin]=all('rift-echo')
  assert.equal(skin,get('Rift membrane 2'))
  const {position,uv}=skin.geometry.attributes,old=uv.array.slice()
  const [u,v]=coord('rift-echo',skin,0)
  near(u,.5);near(v,.5)
  const z=position.getZ(0)
  const shell=get('Rift chassis'),ray=new Raycaster()
  function visible(){
    for(const [x,y] of [[1,2],[30,17],[-23,-49],[36,-39],[-55,52]]){
      ray.ray.origin.copy(skin.localToWorld(new Vector3(x,y,86)))
      ray.ray.direction.set(0,0,-1).transformDirection(skin.matrixWorld)
      assert.equal(ray.intersectObjects([skin,shell])[0]?.object.name,skin.name)
    }
  }
  visible()
  play('Center echo')
  for(let i=1;i<23;i++){draw(.002*i);visible()}
  draw(.046)
  assert(position.getZ(0)<z-17)
  near(position.getZ(position.count-1),0)
  assert.deepEqual(uv.array,old)
  draw(1.32)
  near(position.getZ(0),z)
})

test('the sockets are centred under the emblem, above the sliding jaws, with an undistorted middle print',()=>{
  const {all,get,play,draw}=fixtures()
  const [a,b]=all('dock-run')
  assert.equal(a.geometry,b.geometry)
  const {position}=a.geometry.attributes
  near((position.getX(3)-position.getX(2))/(position.getY(2)-position.getY(8)),2)
  near(coord('dock-run',a,2)[0],0)
  near(coord('dock-run',a,3)[0],1)
  const logo=box(get('Power Pro’s medallion'))
  for(const [i,strip] of [a,b].entries()){
    const bounds=box(strip)
    assert(bounds.max.y<logo.min.y)
    assert(bounds.min.y>box(get('Grip '+(i+1)+' left')).max.y)
    near(strip.position.x,i?390:-390)
  }
  const rider=get('Zoomkin return')
  assert(box(rider).max.z<box(a).max.z)
  play('Dock Zoomkin on the right')
  draw(3.8)
  assert(box(rider).max.z<box(a).min.z)
  assert(box(rider).min.x>box(b).max.x)
})
