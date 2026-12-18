import test from 'node:test'
import assert from 'node:assert/strict'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {cartEye} from '../floor/shot-framing.js'
import {canTurn} from '../lab/api.js'
import {buildFloor} from '../floor/plan.js'
import {presentStock} from '../floor/presentation.js'
import {describePrint,inspectionTarget} from '../floor/inspect.js'
import {games,gameSheet} from '../floor/game-shelf.js'
import {addArcade} from '../floor/arcade.js'

const near=(a,b,d=.0001)=>assert.ok(Math.abs(a-b)<d,a+' should be near '+b)
const archive=buildFloor()
const releases=plan=>plan.extras.filter(e=>e.title==='Video Games'&&e.z===31)
const owners=releases(presentStock(archive))
test('all 93 kiosk facings use Z-Pix artwork across the terminal, release and handheld rows',()=>{
  for(const shelves of [releases(archive),owners]){
    const gamesOn=shelves.find(e=>e.x>0).prims.filter(p=>p.img)
    const controllers=shelves.find(e=>e.x<0).prims.filter(p=>p.img)
    const front=gamesOn.filter(p=>p.ry===Math.PI)
    const reverse=gamesOn.filter(p=>p.ry===0)
    assert.deepEqual([front.length,reverse.length,controllers.length],[30,41,22])
    const all=[...front,...reverse,...controllers]
    assert.equal(all.length,93)
    assert.equal(all.filter(p=>p.isSpine).length,11)
    for(const section of [front,reverse,controllers]){
      assert.equal(new Set(section.map(p=>p.game.key)).size,games.length)
      for(const p of section){
        const stage=p.isSpine?p.game.spine:p.game.cover
        assert.equal(p.img,gameSheet)
        assert.equal(p.source,undefined)
        assert(!canTurn(p))
        assert.deepEqual(p.crop,stage.crop)
        assert.deepEqual(p.uv,stage.uv)
        near(p.w/p.h,stage.crop[2]/stage.crop[3])
        assert.deepEqual(describePrint(p),{
          title:p.game.title,kind:'Z-PIX 64',detail:p.game.publisher,uv:p.game.cover.uv
        })
      }
    }
  }
})

test('each mounted Z-Pix panel retains its own shell and the release row leaves the power rail clear',()=>{
  const bodies=[],boxes=[],editions=[]
  addArcade({box:(...p)=>boxes.push(p),put(){},ball(){},label(){},figure(){},solid(){},
    face(x,y,z,yaw,w,h,id,cover){
      const [u,v,d,a,b,c]=boxes.at(-2)
      near(x,u)
      near(y,v)
      near(z,d+Math.cos(yaw)*(c*.5+.0015))
      near(w,a-.008)
      near(h,b-.008)
      assert.equal(cover.img,gameSheet)
      editions.push(id)
      const l=u-a*.5,r=u+a*.5,f=d-c*.5,g=d+c*.5
      assert(bodies.every(o=>r<=o.l||l>=o.r||g<=o.f||f>=o.g||Math.abs(y-o.y)>=(b+o.b)*.5),id)
      if(yaw===0){
        assert(f>=31.569&&g<=31.937)
        if(id===43||id===55)assert(r<4.75-1.588||l>4.75+1.588)
      }
      bodies.push({l,r,f,g,y,b})
    }
  })
  assert.equal(editions.length,93)
  assert.equal(new Set(editions).size,93)
})

test('standing and cart inspection present the illustrated cover even on a spine',()=>{
  let count=0
  for(const bay of owners)for(const p of bay.prims)if(p.img){
    const distance=1.58
    for(const eye of [PLAYER.eyeHeight,cartEye]){
      const visitor={x:bay.x+p.x,y:bay.y,z:bay.z+p.z+distance*Math.cos(p.ry),
        yaw:p.ry,pitch:Math.atan2(p.y+.5*p.h-eye,distance-p.d/2)}
      const seen=inspectionTarget(owners,visitor,eye,true)
      assert.equal(seen?.p,p)
      near(seen.miss,0)
      count++
    }
  }
  assert.equal(count,186)
})
