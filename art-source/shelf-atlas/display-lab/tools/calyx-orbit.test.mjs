import {test} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {prisms,sample} from '../floor/cradle-feature.js'
import {families,initial,matches,move,chime,index,target} from '../floor/calyx-score.js'
import {basket} from '../floor/shop.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Group,Vector3,Box3}=await import('three')
const {orbit}=await import('../floor/calyx-orbit.js')
const {default:cradle}=await import('../floor/cradle-live.js')
hooks.deregister()

test('three shelf prisms have three different keyways with a single solution apiece',()=>{
  const tunes=[]
  let s=initial()
  for(const [i,f] of families.entries()){
    assert.equal(f.id,prisms[i].id)
    assert.equal(f.tips.length,3)
    assert.equal(new Set(f.tips).size,3)
    s=move(s,'choose',i)
    const plain=chime(s)
    assert.equal(plain.length,3)
    if(i===1)assert.deepEqual(plain.map(n=>Math.round((n[1]-.09)/f.beat)+1),[1,3,6])
    const solutions=[]
    for(let j=0;j<6;j++){
      if(matches(s)===3)solutions.push(j)
      s=move(s,'turn',1)
    }
    assert.deepEqual(solutions,[index(f.phase)])
    assert.ok(s.found[i])
    assert.equal(s.ring,false)
    s=move(s,'wear')
    assert.equal(move(s,'turn',1),s)
    const notes=chime(s,true)
    assert.equal(notes.length,i===2?10:7)
    assert.ok(notes.every(n=>n.length===5&&n.every(Number.isFinite)&&n[2]>0&&n[3]<.5))
    tunes.push(notes.map(n=>n[0]).join())
  }
  assert.equal(new Set(tunes).size,3)
  assert.deepEqual(s.found,[true,true,true])
  assert.deepEqual(move(s,'reset'),initial())
})

test('each bevel, gemstone setting and wire remains inside its own sixty-degree sector through the fold',()=>{
  const toy=orbit(),point=new Vector3()
  for(const [id,f] of families.entries()){
    const {body,petals,moons}=toy.dress(id)
    assert.equal(petals.length,6)
    assert.equal(body.children.filter(m=>m.name.startsWith('Pivot ')).length,6)
    assert.equal(moons.children.filter(m=>m.material.uniforms.tint.value.getHex()===f.glow).length,3)
    for(let step=0;step<=10;step++){
      const fold=step/10
      toy.pose({id,rotation:f.phase,open:1,fold,rise:fold,pulse:()=>.5})
      toy.root.updateMatrixWorld(true)
      for(const [k,{leaf,inner,gem}] of petals.entries()){
        assert.equal(inner.visible,step<10)
        assert.equal(gem.material.transparent,f.tips.includes(k))
        assert.equal(target(f,k+f.phase),f.tips.includes(k))
        const basis=leaf.parent.matrixWorld.clone().invert()
        leaf.traverse(m=>{
          if(!m.geometry)return
          const p=m.geometry.attributes.position
          const mat=basis.clone().multiply(m.matrixWorld)
          let sector=Infinity,rMin=Infinity,rMax=-Infinity
          for(let i=0;i<p.count;i++){
            point.fromBufferAttribute(p,i).applyMatrix4(mat)
            const {x,z}=point,r=Math.hypot(x,z)
            sector=Math.min(sector,z*.5-Math.abs(x)*Math.cos(Math.PI/6))
            rMin=Math.min(r,rMin)
            rMax=Math.max(r,rMax)
          }
          assert.ok(sector>.24,'leave room between the neighbouring bezels')
          assert.ok(rMin>7.51&&rMax<25.9,'clear the stone and both orbit rails')
        })
      }
    }
    assert.equal(toy.box.root.visible,false)
    assert.ok(toy.globe.getWorldPosition(point).y>18)
    const shank=new Box3().setFromObject(toy.root.getObjectByName('Ring shank'),true)
    assert.ok(shank.max.x>10.53&&shank.min.y< -15.92)
    toy.pose({id,fold:0})
    toy.root.updateMatrixWorld(true)
    assert.equal(toy.box.root.visible,true)
    assert.equal(toy.globe.getWorldPosition(point).y,4.08)
    assert.ok(petals.every(p=>!p.inner.visible))
    assert.ok(toy.box.root.getObjectByName('Chime hand'))
  }
})

test('returning to Cradle remembers the jewel, preserves the free resonator and leaves all nine cartons purchasable',()=>{
  const scene=new Group(),cart=basket(),songs=[],launches=[]
  let bank,reset
  const context={scene,track(){},reduced:true,bus:{
    on(key,fn){if(key==='start')reset=fn},
    emit(key,notes){if(key==='sound')songs.push(notes)}
  },shop:{register(key,products,show){
    bank=key
    for(const p of products)cart.stock(p.id,p,n=>show(p.id,n))
  }}}
  cradle(context,(env,opts)=>{assert.equal(env,context);launches.push(opts)})
  const action=bank.slots.find(slot=>slot.label===sample.label)
  const colors=scene.getObjectByName('Listening prism').geometry.attributes.color
  action.demo()
  assert.deepEqual(launches[0].start,initial())
  assert.equal(songs[0].length,6)
  const play=move(move(launches[0].start,'choose',2),'turn',1)
  launches[0].change(play)
  assert.deepEqual(colors.array,scene.getObjectByName('calyx-dusk').geometry.attributes.color.array)
  action.demo()
  assert.deepEqual(launches[1].start,play)
  assert.equal(cart.size,0)
  for(const p of prisms)for(let i=0;i<3;i++)assert.ok(cart.take(p.id))
  assert.equal(cart.pay().total,162)
  reset()
  assert.deepEqual(colors.array,scene.getObjectByName('calyx-tide').geometry.attributes.color.array)
})
