import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cards,cut,sheetSize} from '../floor/reelroom-cards.js'
import {editions} from '../floor/reelroom-edition.js'
import {initial,roomState,same} from '../floor/reelroom-state.js'

test('both ratchets wrap independently and every combination stays available',()=>{
  for(const count of [3,6,9]){
    const s=roomState({count,still:true})
    const rooms=new Set()
    for(let i=0;i<count;i++){
      for(let j=0;j<count;j++){
        s.turn(1,-1)
        const {furniture,window}=s.state()
        assert.equal(furniture,i)
        assert.equal(window,(count-j)%count)
        rooms.add(furniture+' '+window)
      }
      s.turn(0)
    }
    assert.equal(rooms.size,count*count)
    assert.deepEqual(s.state().found,Array.from({length:count},(_,i)=>i))
    s.set(initial())
    assert.deepEqual(s.state(),initial())
  }
})

test('a momentary match while the second wheel is turning cannot win a lamp',()=>{
  const changes=[]
  const s=roomState({change:(state,earned)=>changes.push([state,earned])})
  s.turn(0)
  s.turn(1,-1)
  s.step(.54)
  assert.equal(changes.length,0)
  s.step(.12)
  assert.equal(changes[0][1],false)
  s.turn(0,-1)
  s.turn(0)
  s.step(.65)
  assert.equal(changes.length,1)
  s.step(.65)
  assert.deepEqual(s.state().found,[])
  s.turn(1)
  s.step(.53)
  assert.ok(same(s.state()))
  assert.equal(changes.at(-1)[1],true)
  const resumed=roomState({start:s.state(),still:true})
  resumed.turn(1)
  resumed.turn(1,-1)
  assert.deepEqual(resumed.state().found,[1])
})

test('only complete pairs are offered, with separate clear trims at both resolutions',()=>{
  assert.ok([3,6,9].includes(editions))
  assert.equal(cards.length,9)
  for(const key of ['shelf','windows','textiles']){
    const data=readFileSync(new URL('../prints/vendors/reelroom/'+key+'.webp',import.meta.url))
    assert.equal(data.toString('ascii',8,12),'WEBP')
    const [W,H]=sheetSize(key,editions)
    assert.deepEqual([data.readUInt16LE(26)&16383,data.readUInt16LE(28)&16383],[W,H])
    const cells=[]
    for(let i=0;i<editions;i++)for(const world of [true,false]){
      if(key!=='shelf'&&world!==(key==='windows'))continue
      const [x,y,w,h]=cut(key,i,world)
      assert.equal(w/h,world?2:1)
      assert.ok(x>=4&&y>=4&&x+w<=W-4&&y+h<=H-4)
      for(const [a,b,c,d] of cells)assert.ok(x+w+8<=a||a+c+8<=x||y+h+8<=b||b+d+8<=y)
      cells.push([x,y,w,h])
    }
  }
})

test('closing during two pending clicks returns the intended pair once',()=>{
  const changes=[]
  const s=roomState({change:state=>changes.push(state)})
  s.turn(0)
  s.turn(0)
  s.turn(1)
  s.step(.2)
  s.finish()
  assert.equal(s.active(),false)
  assert.deepEqual(changes,[{furniture:2,window:2,found:[2]}])
})
