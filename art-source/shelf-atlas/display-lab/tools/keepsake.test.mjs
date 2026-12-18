import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {cartEye} from '../floor/shot-framing.js'
import {buildFloor} from '../floor/plan.js'
import {basket,shopTarget,shelfPitch} from '../floor/shop.js'
import {guideAim,guideIndex} from '../floor/product-guide.js'
import {sites,pressBank} from '../floor/keepsake-sites.js'
import {keepsakes,W,H} from '../floor/keepsake-items.js'
import {collection} from '../floor/keepsake-stories.js'
import {bank as garden} from '../floor/sproutlab-feature.js'
import trailmap from '../floor/trailmap-feature.js'
import {grinsBank} from '../floor/grins-feature.js'
import {gunkBank} from '../floor/gunkworks-feature.js'
import {bottleBank,catcher} from '../floor/sipzip-feature.js'
import {bank as stadium} from '../floor/glidebay-feature.js'
import {mat,ticket,demo} from '../floor/pogoform-feature.js'
import {cradleBank,sample} from '../floor/cradle-feature.js'

const hooks=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {handPress,impact,cycle}=await import('../floor/keepsake-press.js')
const {keepsakePresses}=await import('../floor/keepsake-live.js')
const {default:cradle}=await import('../floor/cradle-live.js')
hooks.deregister()

const {solids}=buildFloor().world
const models=sites.map(handPress)
const products=[garden,trailmap.bank,grinsBank,gunkBank,stadium,{...cradleBank,slots:[...cradleBank.slots,sample]},
  {...bottleBank,slots:[...bottleBank.slots,catcher]},{...mat,slots:[demo,ticket]}]
const close=(a,b,tolerance=.001)=>assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b)
const at=(stop,bank,slot,eye)=>({...stop,...guideAim({stop,bank,slot},eye)})

test('nine unique masked cuts, one shared texture and a matching disc at each press',()=>{
  const file=readFileSync(new URL('../prints/vendors/keepsakes.webp',import.meta.url))
  assert.equal(file.toString('ascii',8,16),'WEBPVP8X')
  assert.ok(file[20]&16)
  assert.deepEqual([file.readUIntLE(24,3)+1,file.readUIntLE(27,3)+1],[W,H])
  assert.equal(new Set(keepsakes.map(k=>k.slug)).size,9)
  const ink=models[0].root.getObjectByName('Pattern').material
  for(const [i,{x,y,size,lane,slug}] of keepsakes.entries()){
    const dir='../studies/claude/vendor-production/derivatives/surfaces/'+slug+'/'
    const plate=JSON.parse(readFileSync(new URL(dir+'plate.json',import.meta.url)))
    assert.equal(plate.status,'ready')
    assert.equal(+plate.pair.lane,lane)
    assert.equal(plate.pair.collectible,slug)
    assert.equal(i+1,lane)
    assert.ok(x>=8&&y>=8&&x+size<=W-8&&y+size<=H-8)
    for(const name of ['Prize','Pattern']){
      const face=models[i].root.getObjectByName(name)
      assert.equal(face.material,ink)
      const {uv,position}=face.geometry.attributes
      for(let j=0;j<uv.count;j++){
        close(uv.getX(j)*W,x+(1+position.getX(j))*size/2)
        close((1-uv.getY(j))*H,y+(1-position.getY(j))*size/2)
      }
    }
  }
})

for(const [i,{item,stop}] of sites.entries()){
  test(item.name+' crank and ram stay connected, strike the blank and lift the prize within the fixture',()=>{
    const {root,pose}=models[i],part=name=>root.getObjectByName(name)
    const crank=part('Hand crank'),rod=part('Connecting rod'),ram=part('Punch')
    const box=new T.Box3(),prize=part('Prize'),rim=part('Stamped rim')
    let draws=0,triangles=0
    root.traverse(o=>{if(o.isMesh){
      draws++
      triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3
    }})
    assert.ok(draws<=7&&triangles<5800)
    ram.geometry.computeBoundingBox()
    for(const t of [impact,...Array.from({length:29},(_,i)=>cycle*i/28)]){
      pose(t,t>=impact)
      box.expandByObject(root,true)
      const a=crank.rotation.z
      close(rod.position.x,crank.position.x-32*Math.sin(a))
      close(rod.position.y,crank.position.y+32*Math.cos(a))
      close(rod.position.x+106*Math.sin(rod.rotation.z),ram.position.x)
      close(rod.position.y-106*Math.cos(rod.rotation.z),ram.position.y)
      const face=ram.position.y+ram.geometry.boundingBox.min.y
      const d=rim.parent.rotation.x,center=rim.parent.position.y
      const span=33*Math.cos(d)-3*Math.sin(d)
      close(center-span,-132.5)
      assert.ok(face>=center+span-.003)
      if(t===impact)close(face,center+span,.003)
      assert.equal(prize.visible,t>=impact)
    }
    assert.ok(solids.some(s=>box.min.x>=s.minX&&box.max.x<=s.maxX&&
      box.min.z>=s.minZ&&box.max.z<=s.maxZ&&box.min.y>=s.minY&&box.max.y<=s.maxY))
  })
  test(item.name+' uses a walkable stop with working book, crest and handle from either height',()=>{
    const banks=sites.map(site=>pressBank(site))
    const all=[...products,...banks],bank=banks[i]
    const {x,y,z}=stop,r=PLAYER.halfWidth
    assert.ok(!solids.some(s=>x+r>s.minX&&x-r<s.maxX&&z+r>s.minZ&&z-r<s.maxZ&&
      y+PLAYER.height>s.minY&&y+.05<s.maxY))
    const {root,pose}=models[i]
    pose(cycle,true)
    root.updateMatrixWorld(true)
    for(const eye of [PLAYER.eyeHeight,cartEye]){
      // A returned lever must not obscure the pattern or its small copy.
      const from=new T.Vector3(x,y+eye,z)
      for(const name of ['Pattern','Prize']){
        const face=root.getObjectByName(name)
        const toward=face.getWorldPosition(new T.Vector3()).sub(from).normalize()
        const [hit]=new T.Raycaster(from,toward).intersectObject(root,true)
        assert.equal(hit?.object.name,name)
      }
      for(const slot of bank.slots){
        const player=at(stop,bank,slot,eye)
        assert.ok(Math.abs(player.pitch)<PLAYER.maxPitch)
        const target=shopTarget(all,player,eye)
        assert.equal(target?.bank,bank)
        assert.equal(target.u,slot.u)
        player.pitch=shelfPitch(all,player,eye,cartEye)
        assert.equal(shopTarget(all,player,cartEye)?.u,slot.u)
      }
      // Check familiar product and demonstration centers at the same stop.
      for(const b of products)for(const slot of b.slots){
        const player=at(stop,b,slot,eye)
        const before=shopTarget(products,player,eye)
        if(before)assert.equal(shopTarget(all,player,eye)?.bank,before.bank)
      }
    }
  })
}

test('Aftertone clears the three stepped rows and the loose prism on the actual listening table',()=>{
  const i=sites.findIndex(site=>site.item.slug==='aftertone')
  const {root,pose}=models[i],{stop}=sites[i]
  const display=new T.Group()
  cradle({scene:display,track(){},reduced:true})
  display.updateMatrixWorld(true)
  const stock=new T.Box3().setFromObject(display,true).expandByScalar(.009)
  const tri=new T.Triangle()
  pose(cycle,true)
  root.updateMatrixWorld(true)
  root.traverse(mesh=>{
    if(!mesh.isMesh)return
    const {attributes:{position},index}=mesh.geometry
    for(let j=0;j<(index?.count??position.count);j+=3){
      for(const [k,v] of [tri.a,tri.b,tri.c].entries())
        v.fromBufferAttribute(position,index?index.getX(j+k):j+k).applyMatrix4(mesh.matrixWorld)
      assert.ok(!stock.intersectsTriangle(tri),mesh.name)
    }
  })
  for(const eye of [cartEye,PLAYER.eyeHeight]){
    const from=new T.Vector3(stop.x,eye,stop.z)
    for(const slot of pressBank(sites[i]).slots){
      const point=new T.Vector3(sites[i].x-slot.u,slot.h,sites[i].z-sites[i].front)
      const ray=new T.Raycaster(from,point.clone().sub(from).normalize(),0,from.distanceTo(point))
      assert.equal(ray.intersectObject(display,true).length,0)
    }
  }
})

function trial(reduced=false){
  const scene=new T.Group(),listeners=new Map(),stops=new Map(),opens=[],tracks=[],stamps=[]
  const cart=basket(),album=collection(),sounds=[]
  const bus={on:(key,action)=>listeners.set(key,action),emit:(key,arg)=>{
    if(key==='sound')sounds.push(arg)
    else listeners.get(key)?.(arg)
  }}
  const shop={register(bank,items,update,stop){
    assert.equal(items.length,0)
    stops.set(bank,stop)
  }}
  const tick=keepsakePresses({scene,shop,bus,reduced,track:o=>tracks.push(o),
    album:{has:album.has,stamp:s=>{stamps.push(s);album.stamp(s)},open:s=>opens.push(s)}})
  assert.deepEqual(tracks,scene.children)
  const banks=[...stops.keys()]
  const rows=guideIndex({banks,stops,cart,catalog:new Map()}).groups.flatMap(g=>g.rows)
  assert.equal(rows.length,9)
  for(const [i,row] of rows.entries()){
    assert.equal(row.stop,sites[i].stop)
    assert.equal(row.slot,banks[i].slots[1])
    assert.equal(row.name,'Stamp '+sites[i].item.name)
  }
  return {scene,banks,bus,tick,cart,stamps,album,opens,sounds}
}

test('real time strike is atomic, repeatable, interruptible and independent of shopping',()=>{
  const {scene,banks,bus,tick,cart,stamps,album,opens}=trial()
  const prize=scene.children[0].getObjectByName('Prize')
  const [book,pull]=banks[0].slots
  book.demo()
  assert.equal(opens.pop(),keepsakes[0].slug)
  assert.equal(album.count,0)
  pull.demo()
  tick(impact-.01)
  bus.emit('control:active',false)
  tick(2)
  assert.ok(!prize.visible)
  assert.equal(album.count,0)
  pull.demo()
  banks[1].slots[1].demo()
  book.demo()
  tick(2+impact+.001)
  assert.equal(album.count,1)
  assert.equal(opens.length,0)
  bus.emit('control:active',false)
  assert.ok(prize.visible)
  tick(4)
  assert.equal(opens.length,0)
  for(const [i,bank] of banks.entries()){
    bank.slots[2].demo()
    tick(6+2*i)
    assert.equal(opens.pop(),keepsakes[i].slug)
  }
  assert.deepEqual(stamps,keepsakes.map(k=>k.slug))
  assert.ok(album.finished)
  assert.equal(cart.size,0)
  album.clear()
  bus.emit('start')
  assert.ok(!prize.visible)
})

test('reduced motion delivers every stamp instantly with only one award per world',()=>{
  const {banks,stamps,album,opens,sounds}=trial(true)
  for(const bank of banks)for(const slot of bank.slots)slot.demo()
  assert.equal(stamps.length,9)
  assert.equal(opens.length,27)
  assert.ok(album.finished&&sounds.length>0)
  assert.deepEqual(sounds.filter(chord=>chord.length===3).map(([,note])=>note[0]),
    keepsakes.flatMap(k=>[k.note,k.note]))
})

test('fixed cameras without a shop still get the same nine unclaimed presses',()=>{
  const scene=new T.Group(),bus={on(){}}
  const tick=keepsakePresses({scene,bus,track(){}})
  tick(cycle*4)
  assert.equal(scene.children.length,9)
  for(const root of scene.children)assert.equal(root.getObjectByName('Prize').visible,false)
})
