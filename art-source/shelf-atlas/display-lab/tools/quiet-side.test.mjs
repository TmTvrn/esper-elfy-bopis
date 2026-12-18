import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {listeningSite,listeningStop} from '../floor/listening-table.js'
const three=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url:three,shortCircuit:true}:next(id,ctx)})
const {Box3,Color,Group,Raycaster,Vector3}=await import('three')
const {listeningSong}=await import('../floor/listening-table-song.js')
hooks.deregister()
const box=m=>new Box3().setFromObject(m,true)
const near=(a,b,d=.0001)=>assert(Math.abs(a-b)<d,a+' should be near '+b)

function setup(reduced=false){
  const scene=new Group(),events={},sounds=[],eyes={}
  const bus={on:(key,f)=>{events[key]=f},emit:(key,notes)=>sounds.push(notes[0][0])}
  const player={...listeningStop,y:0}
  const tick=listeningSong({scene,track(){},bus,player,controls:{active:true},cameras:{active:eyes,eyes},reduced})
  const table=scene.children[0],get=name=>scene.getObjectByName(name)
  near(table.position.x,listeningSite.x)
  near(table.position.z,listeningSite.z)
  table.position.set(0,0,0);table.rotation.y=0
  const draw=t=>{tick(t);scene.updateMatrixWorld(true)}
  events.start({mode:'browse'})
  draw(0)
  return {table,draw,get,sounds,player}
}

test('the second impression faces the opposite aisle. Neither has reversed lettering or a centre seam',()=>{
  const {table,get}=setup(),front=get('Aster lining'),rear=get('quiet-side')
  const file=readFileSync(new URL('../prints/vendors/duetprints.webp',import.meta.url))
  assert.equal(file.toString('ascii',8,12),'WEBP')
  assert.equal(front.material,rear.material)
  const ray=new Raycaster(new Vector3(),new Vector3(0,0,1))
  for(const [i,layer] of [front,rear].entries()){
    const {width,height}=layer.geometry.parameters
    near(width/height,2)
    const {position,uv}=layer.geometry.attributes
    const p=j=>layer.localToWorld(new Vector3().fromBufferAttribute(position,j))
    near(uv.getX(0),0);near(uv.getX(48),1)
    assert(i?p(48).x<p(0).x:p(48).x>p(0).x)
    assert(p(0).z<p(24).z-.11)
  }
  // The complete print remains visible from the reverse aisle.
  for(const x of [-1.1,-.6,0,.6,1.1])for(const y of [1.03,1.51,2.12]){
    ray.ray.origin.set(x,y,-2.14)
    assert.equal(ray.intersectObject(table,true)[0]?.object.name,'quiet-side')
  }
})

test('the curved shell sits on the counter, inside its footprint and clear of the wand and Calyx through two passes',()=>{
  const {table,draw,get}=setup(),shell=box(get('Quiet Side shell'))
  assert(shell.min.x>-1.37&&shell.max.x<1.37&&shell.min.z>-.616&&shell.max.z<-.37)
  assert(shell.max.y<2.22)
  near(shell.min.y,.854,.001)
  const [stand,wand,orrery,lights]=table.children
  const v=stand.geometry.attributes.position
  for(let i=0;i<v.count;i++)if(v.getY(i)>.966){
    const inner=-.408+Math.sqrt(5.5**2-v.getX(i)**2)-5.5
    assert(v.getZ(i)>inner+.032)
  }
  for(let i=0;i<=120;i++){
    draw(i*.1)
    assert(box(wand).min.z>shell.max.z)
    assert(box(orrery).min.z>shell.max.z)
    assert(box(lights).min.z>shell.max.z)
  }
})

test('the crest follows write, hold and lift at both ends. Both aisles hear the same six-beat phrase',()=>{
  const {get,draw,sounds}=setup(),jewels=get('Duet jewels')
  const gem=k=>{const c=new Color();jewels.getColorAt(k,c);return c.getHex()}
  assert.equal(jewels.count,6)
  assert.equal(gem(4),0x561982)
  draw(.65)
  assert.equal(gem(4),0xff6515)
  draw(2.26)
  assert.equal(gem(4),0xffb241)
  draw(3.65)
  assert.equal(gem(2),0x56ffdd)
  draw(5.02)
  assert.equal(gem(2),0x561982)
  assert.equal(sounds.length,0)
  for(const behind of [false,true]){
    const f=setup()
    if(behind){f.player.z=listeningSite.z+2.26;f.player.yaw=0}
    for(let i=1;i<=480;i++)f.draw(i/40)
    assert.deepEqual(f.sounds,[3,10,15,3,15,3,10,15,3,10])
  }
  const quiet=setup(true),ink=quiet.get('Duet jewels').instanceColor
  const start=ink.array.slice()
  quiet.draw(.65)
  assert.deepEqual(ink.array,start)
})
