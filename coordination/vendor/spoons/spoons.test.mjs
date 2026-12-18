import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {menu,recipe,round,sizes} from './flavors.mjs'
import {page} from './build.mjs'

const url=new URL('../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Group,Box3,Vector3}=await import('three')
const {sipfruit,cutGem}=await import('../../../art-source/shelf-atlas/display-lab/floor/sipfruit.js')
hooks.deregister()

test('each order uses the same six flavors once and a miss preserves the recipe',()=>{
  assert.equal(new Set(menu.map(f=>f[4])).size,6)
  for(const value of [0,.18,.51,.75,.95]){
    const order=recipe(()=>value)
    assert.deepEqual([...order].sort(),[0,1,2,3,4,5])
    for(const [level,n] of sizes.entries()){
      const turn=round(order,level)
      assert.equal(turn.answer.length,n)
      assert.deepEqual(turn.answer,order.slice(0,n))
      assert.equal(turn.attempt(order[0]),'next')
      assert.equal(turn.attempt(order[0]),'miss')
      assert.equal(turn.at,0)
      assert.equal(turn.attempt(20),'ignore')
      for(const [i,k] of turn.answer.entries())assert.equal(turn.attempt(k),i===n-1?'served':'next')
      assert.equal(turn.attempt(1),'ignore')
      turn.reset()
      assert.equal(turn.at,0)
    }
  }
})

test('each loaded spoon lifts separately and the three-eyed crest fits the sign at full reach',()=>{
  const group=new Group()
  const {spoons,pose}=sipfruit(group)
  const centers=()=>spoons.map(({tip,pivot})=>pivot.localToWorld(new Vector3(...tip)))
  let total=0
  group.traverse(obj=>{
    if(obj.isMesh)total+=(obj.geometry.index??obj.geometry.attributes.position).count/3
  })
  assert(total>3000&&total<15500,total)
  const box=new Box3()
  for(let i=0;i<6;i++){
    for(let n=0;n<=16;n++){
      const t=n*.28
      pose(t)
      const from=centers()
      pose(t,i,1)
      const to=centers()
      assert.ok(to[i].y>from[i].y+16,'lift '+i)
      assert.equal(spoons.filter(({pivot})=>pivot.scale.x>1.01).length,1)
      box.expandByObject(group,true)
    }
  }
  assert.ok(box.min.x> -650&&box.max.x<650&&box.min.y> -330&&box.max.y<620,JSON.stringify(box))
  const geo=cutGem()
  const positions=geo.attributes.position
  for(const v of positions.array)assert(Number.isFinite(v))
})

test('portable edition includes the illustrated emblem, transparent sign, and no remote assets',async()=>{
  const html=await page()
  assert.match(html,/data:image\/webp;base64,/)
  assert.match(html,/data:image\/png;base64,/)
  assert.doesNotMatch(html,/<(?:img|script) [^>]*src="(?:https?:|\/|\.\.)|@@ART@@|@@SIGN@@|\/\*TOY\*\//)
  assert.match(html,/Three\.js/)
})
