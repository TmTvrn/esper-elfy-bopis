import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {cartEye} from '../floor/shot-framing.js'
import {buildFloor} from '../floor/plan.js'
import {basket,shopTarget} from '../floor/shop.js'
import {guideAim,guideIndex} from '../floor/product-guide.js'
import {folds} from '../floor/insert-sheets.js'
import {gunkBank} from '../floor/gunkworks-feature.js'
import {gooPrints,mixSite,sampleTin} from '../floor/goo-shelf.js'
import lockworks from '../floor/lockworks-feature.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Raycaster,Vector3}=await import('three')
const {default:locks}=await import('../floor/lockworks-live.js')
const {default:trail}=await import('../floor/trailmap-live.js')
const {gooMix}=await import('../floor/goo-mix.js')
hooks.deregister()

function shelf(make,reduced=true){
  const cart=basket(),catalog=new Map(),stops=new Map(),banks=[],sounds=[]
  const scene=new Group(),player={x:0,y:0,z:0}
  const shop={register(bank,stock,show,stop){
    banks.push(bank)
    if(stop)stops.set(bank,stop)
    for(const item of stock){
      catalog.set(item.id,item)
      cart.stock(item.id,item,n=>show(item.id,n))
    }
  }}
  const tick=make({scene,shop,player,reduced,track(){},bus:{emit:(_,notes)=>sounds.push(notes)}})
  return {scene,tick,cart,banks,sounds,stop:stops.get(banks[0]),games:banks[0].slots.filter(s=>s.demo),
    guide:()=>guideIndex({cart,catalog,stops,banks}),get:n=>scene.getObjectByName(n)}
}
const near=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' vs '+b)
const eyes=[PLAYER.eyeHeight,cartEye]
const pages=scene=>scene.getObjectsByProperty('name','vitreel-trail')

test('one cut sheet covers three inset prints with bleed and a shared material',()=>{
  const {width,height,cuts,name}=folds
  const buf=readFileSync(new URL('../prints/vendors/'+name+'.webp',import.meta.url))
  assert.equal(buf.toString('ascii',8,16),'WEBPVP8X')
  assert.deepEqual([buf.readUIntLE(24,3)+1,buf.readUIntLE(27,3)+1],[width,height])
  const prints=[shelf(locks).get('vault-iris'),shelf(gooMix).get('lagoon-depths'),...pages(shelf(trail).scene)]
  assert.equal(prints.length,4)
  assert.equal(new Set(prints.map(p=>p.material)).size,1)
  for(const item of prints){
    const [parent,x,y,w,h]=cuts[item.name],uv=item.geometry.attributes.uv
    const d='../studies/claude/vendor-production/derivatives/surfaces/'+item.name+'/'
    const plate=JSON.parse(readFileSync(new URL(d+'plate.json',import.meta.url)))
    assert.equal(plate.status,'ready')
    assert.equal(plate.parent_job,parent)
    assert(x>=8&&y>=8&&x+w<=width-8&&y+h<=height-8)
    for(let j=0;j<uv.count;j++){
      const u=uv.getX(j)*width,v=(1-uv.getY(j))*height
      assert(u>=x-.001&&u<=x+w+.001&&v>=y-.001&&v<=y+h+.001,item.name)
    }
  }
})

test('the iris travels from the amber lens to the open vault at both eye heights',()=>{
  const {scene,get,games:[,left,right],cart}=shelf(locks)
  const {stop}=lockworks,iris=get('vault-iris'),lens=get('Sector • amber glass')
  const axis=()=>iris.getWorldPosition(new Vector3())
  const center=axis()
  near(center.y,lens.getWorldPosition(new Vector3()).y)
  for(const open of [false,true,false]){
    scene.updateMatrixWorld(true)
    near(axis().y-center.y,open?.095:0)
    for(const eye of eyes){
      const from=new Vector3(stop.x,stop.y+eye,stop.z)
      const ray=new Raycaster(from,axis().sub(from).normalize())
      const hits=ray.intersectObject(scene,true)
      assert.equal(hits[0].object,open?iris:lens)
      if(!open)assert.equal(hits[1].object,iris)
    }
    if(open)right.demo()
    else{left.demo();right.demo();right.demo()}
  }
  assert.equal(cart.size,0)
})

test('two leaves carry a single copper route across the crease after the guide opens',()=>{
  const {get,scene,games:[,guide]}=shelf(trail)
  const [left,right]=pages(scene).sort((a,b)=>a.position.x-b.position.x)
  const edge=(p,x)=>p.localToWorld(new Vector3(x,0,-2.3))
  const spread=()=>edge(left,136).distanceTo(edge(right,-136))
  const outer=()=>edge(left,-136).distanceTo(edge(right,136))
  assert(outer()<.01)
  guide.demo()
  near(spread(),0)
  near(outer(),.544)
  const u=p=>Array.from({length:p.geometry.attributes.uv.count},(_,i)=>p.geometry.attributes.uv.getX(i))
  near(Math.max(...u(left)),Math.min(...u(right)))
  near(Math.max(...u(left)),.5)
  const eye=get('Vitreel • glass eye')
  assert(eye.visible)
  guide.demo()
  assert(eye.scale.x>.9)
  near(spread(),0)
  guide.demo()
  assert(!eye.visible&&outer()<.01)
})

test('the free guide stop reaches the tin from both heights without taking a nearby product',()=>{
  const {get,cart,banks,games,guide,stop,sounds,scene}=shelf(gooMix)
  assert.equal(games.length,1)
  assert.deepEqual(gooPrints.filter(p=>p.vendor==='black-lagoon-ooze-tin').map(p=>p.w/p.h),[4/3,4/3])
  const {groups}=guide(),row=groups[0].rows[0]
  assert.equal(groups.length,1)
  assert.equal(row.name,'Open Black Lagoon tin')
  for(const solid of buildFloor().world.solids){
    if(solid.maxY>0&&solid.minY<PLAYER.height)
      assert(stop.x<solid.minX-.72||stop.x>solid.maxX+.72||
        stop.z<solid.minZ-.72||stop.z>solid.maxZ+.72,solid.area)
  }
  const chart=get('lagoon-depths')
  for(const eye of eyes){
    const player={...stop,...guideAim(row,eye)}
    const select=shopTarget([gunkBank,...banks],player,eye)
    assert.equal(select.demo,games[0].demo)
    select.demo()
    assert.match(games[0].label,/^Close/)
    scene.updateMatrixWorld(true)
    const from=new Vector3(stop.x,eye,stop.z)
    const dir=chart.getWorldPosition(new Vector3()).sub(from).normalize()
    const ray=new Raycaster(from,dir)
    const lip=ray.ray.at((mixSite.z+.65-stop.z)/dir.z,new Vector3())
    assert(lip.y<.631)
    assert.equal(ray.intersectObject(get('Black Lagoon • pocket tin'),true)[0].object,chart)
    select.demo()
    assert.match(games[0].label,/^Open/)
  }
  assert.equal(cart.size,0)
  assert.equal(sounds.length,4)
})

test('the tin stays behind the shelf lip, the three bubbles rise in order and the hinge reverses',()=>{
  const {get,tick,games:[tin],scene}=shelf(gooMix,false)
  const root=get('Black Lagoon • pocket tin'),lid=get('Black Lagoon • hinge')
  const foam=get('Black Lagoon • three gas bubbles')
  const bubbles=new Set(),m=new Matrix4()
  const z=mixSite.z,x=mixSite.x+sampleTin.x
  const bounds=new Box3()
  tin.demo()
  for(let i=0;i<=80;i++){
    tick(i/60)
    scene.updateMatrixWorld(true)
    bounds.expandByObject(root,true)
    let count=0
    for(let j=0;j<3;j++){
      foam.getMatrixAt(j,m)
      if(m.elements[0]>0)assert.equal(j,count++)
    }
    bubbles.add(count)
  }
  assert.deepEqual([...bubbles],[0,1,2,3])
  assert(bounds.min.x>x-.26&&bounds.max.x<x+.26)
  assert(bounds.min.z>z+.16&&bounds.max.z<z+.649)
  assert(bounds.min.y>.242&&bounds.max.y<.631)
  assert(lid.rotation.y<-2.96)
  tin.demo()
  tick(2.31)
  const angle=lid.rotation.y
  assert(angle<-.15&&angle>-2.8)
  tin.demo()
  near(lid.rotation.y,angle)
  tick(4)
  assert(lid.rotation.y<-2.96)
  tin.demo()
  tick(6)
  near(lid.rotation.y,0)
  assert(!foam.visible)
})
