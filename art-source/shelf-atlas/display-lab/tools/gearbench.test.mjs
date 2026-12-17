import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {inventWall} from '../floor/invent-wall.js'
import feature,{aperture,bank,badges,columns,demoY,kits,panels,stockY} from '../floor/gearbench-feature.js'
import {cartEye} from '../floor/shot-framing.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {guideAim,guideIndex,guideMatches} from '../floor/product-guide.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Mesh,Raycaster,Vector3}=await import('three')
const {default:build}=await import('../floor/gearbench-live.js')
hooks.deregister()

const read=p=>readFileSync(new URL(p,import.meta.url))
const near=(a,b,d=.001)=>assert.ok(Math.abs(a-b)<d,a+' should be near '+b)
function display({fixed=false,reduced=false}={}){
  const scene=new Group(),banks=[],sounds=[],cart=basket(),catalog=new Map()
  const shop=fixed?null:{register(bank,items,update){
    banks.push(bank)
    for(const item of items){
      cart.stock(item.id,item,n=>update(item.id,n))
      catalog.set(item.id,item)
    }
  }}
  const draw=build({scene,track(){},shop,reduced,bus:{emit(type,notes){
    assert.equal(type,'sound')
    sounds.push(notes)
  }}})
  const get=name=>scene.getObjectByName(name)
  const part=name=>new Mesh(get(name).geometry,get(name).material)
  const guide=()=>guideIndex({banks,stops:new Map(),catalog,cart})
  return {scene,get,part,draw,banks,cart,guide,sounds,play:i=>banks[0].slots[i].demo()}
}

test('retain both original 023 boxes, the four peg cards and the two tall perches above the samples',()=>{
  const prints=[],titles=[],figures=[]
  inventWall.build({put(){},box(){},ball(){},logo(){},label:t=>titles.push(t),
    art:(id,x,y)=>prints.push({id,x,y}),figure:(...f)=>figures.push(f)})
  assert.equal(inventWall.x,bank.x)
  assert.equal(inventWall.z,bank.z)
  assert.equal(inventWall.level,0)
  assert.deepEqual(prints.map(p=>p.id),['023-02','023-03'])
  assert(prints.every(p=>p.x-.149>kits[3].u+.2&&p.y<demoY))
  assert.equal(figures.length,6)
  assert.deepEqual(figures.slice(-2),[
    ['goggle_strider',-2.114,1.607,.897,1.734,.292],
    ['gauge_boiler',2.151,1.607,.897,1.566,.129]])
  for(const title of ['BUILD YOUR OWN','TIP','PINCH','LIFT','OPEN','BOLT CREW',
    ...kits.map(k=>k.name.toUpperCase()+'  $'+k.price)])assert(titles.includes(title),title)
})

test('four real carton sizes and all 24 UV rectangles agree with the fitted masters',()=>{
  const webp=read('../prints/vendors/gearbench.webp')
  assert.equal(webp.toString('ascii',8,16),'WEBPVP8L')
  const n=webp.readUInt32LE(21)
  assert.deepEqual([(n&16383)+1,((n>>>14)&16383)+1],[2048,2048])
  const ids=['gear__break-form-block-wall','toys__clickle-lab-grabber',
    'toys__lk-automotive-link-kit','toys__mobile-mechanic-bench']
  const {part,get}=display()
  const check=(x,y,[l,t,w,h])=>x>=l-.01&&x<=l+w+.01&&y>=t-.01&&y<=t+h+.01
  for(const [i,{name,w,h,d}] of kits.entries()){
    const atlas=JSON.parse(read('../studies/claude/vendor-production/derivatives/flats/jobs/'+ids[i]+'/atlas.json'))
    const {W,H,D,window}=atlas.source_dieline.params
    assert.deepEqual([w,h,d],[W,H,D])
    if(i===3)assert.deepEqual(aperture,window.split(',').map(Number))
    const print=part(name+' print')
    assert.deepEqual(new Box3().setFromObject(print).getSize(new Vector3()).toArray(),[w,h,d])
    const faces=Object.values(atlas.faces).sort((a,b)=>a.box_group-b.box_group).map(f=>f.rect_px)
    assert.deepEqual(panels[i],faces)
    const {position:p,uv:t}=print.geometry.attributes
    const hits=new Set()
    for(let j=0;j<t.count;j++){
      const px=t.getX(j)*4096-i%2*2048,py=(1-t.getY(j))*4096-(i>1?2048:0)
      const f=faces.findIndex(rect=>check(px,py,rect))
      assert(f!==-1)
      hits.add(f)
      near([p.getX(j),p.getY(j),p.getZ(j)][f>>1],[w/2,-w/2,h,0,d/2,-d/2][f])
    }
    assert.equal(hits.size,6)
  }
  for(const [key,rect] of Object.entries(badges)){
    const {uv:t}=get(key+' badge').geometry.attributes
    for(let j=0;j<t.count;j++)assert(check(t.getX(j)*2048,(1-t.getY(j))*2048,rect))
  }
})

test('the Mobile Mechanic cutout frames the open cabinet and grabber under the PET',()=>{
  const {part}=display()
  const card=part('Mobile Mechanic print'),film=part('Mobile Mechanic film'),tray=part('Mobile Mechanic tray')
  const [x,y,w,h]=aperture
  const box=new Box3().setFromObject(film)
  near(box.min.x,x-200)
  near(box.max.y,300-y)
  near(box.max.x-box.min.x,w)
  near(box.max.y-box.min.y,h)
  const hit=(m,u,v)=>new Raycaster(new Vector3(u,v,120),new Vector3(0,0,-1)).intersectObject(m)[0]?.point.z
  for(const [u,v] of [[23,149],[71,151],[142,116],[12,191]]){
    assert.equal(hit(card,u,v),undefined)
    near(hit(film,u,v),79)
    const depth=hit(tray,u,v)
    assert(depth> -36&&depth<74,depth)
  }
  for(const [u,v] of [[-33,153],[165,130],[98,243],[42,110]]){
    near(hit(card,u,v),80)
    assert.equal(hit(film,u,v),undefined)
  }
  const trayBox=new Box3().setFromObject(tray,true)
  assert(trayBox.min.z> -80&&trayBox.max.z<80&&trayBox.max.y>320)
})

test('all eight targets work at standing and cart height with free demos separate from products',()=>{
  const {banks,guide,scene,get}=display(),{stop}=feature
  scene.updateMatrixWorld(true)
  const ball=get('Clickle ball').getWorldPosition(new Vector3())
  const toBall=ball.sub(new Vector3(stop.x,PLAYER.eyeHeight,stop.z)).normalize()
  near(toBall.x,-Math.sin(stop.yaw)*Math.cos(stop.pitch))
  near(toBall.y,Math.sin(stop.pitch))
  near(toBall.z,-Math.cos(stop.yaw)*Math.cos(stop.pitch))
  for(const s of buildFloor().world.solids)if(s.maxY>0&&s.minY<PLAYER.height)
    assert.ok(stop.x<s.minX-.71||stop.x>s.maxX+.71||stop.z<s.minZ-.71||stop.z>s.maxZ+.71,s.area)
  const {groups}=guide()
  assert.equal(groups[0].rows.length,8)
  assert.equal(shopTarget(banks,stop,PLAYER.eyeHeight).label,'Pinch the ball')
  for(const [i,query] of ['excavator','Clickle Lab','piston','Bolt Crew'].entries())
    assert.equal(guideMatches(groups,query,'stock')[0].rows[0].id,kits[i].id)
  for(const row of groups[0].rows)for(const eye of [PLAYER.eyeHeight,cartEye]){
    const aim={...stop,...guideAim(row,eye)}
    const hit=shopTarget(banks,aim,eye)
    assert.equal(hit.u,row.slot.u)
    assert.equal(hit.h,row.slot.h)
    assert.equal(hit.id,row.id)
    assert.equal(typeof hit.demo==='function',row.demo)
    const pitch=shelfPitch(banks,aim,eye,cartEye)
    assert.equal(shopTarget(banks,{...aim,pitch},cartEye).h,row.slot.h)
    assert.equal(shopTarget(banks,{...aim,z:stop.z+2.2},eye),undefined)
    assert.equal(shopTarget(banks,{...aim,z:stop.z-3},eye),undefined)
  }
})

test('all 21 packs sit on separate feet, come off front first, sell out, undo and restock',()=>{
  const {get,cart}=display()
  const boxes=[]
  let total=0
  for(const {id,name,w,h,d,capacity,copies,price} of kits){
    const parts=id==='mobile-mechanic'?['print','tray','film']:['print']
    const check=n=>{for(const layer of [...parts,'stock'])assert.equal(get(name+' '+layer).count,n)}
    for(const [j,p] of copies.entries()){
      const pose=new Matrix4().makeScale(.001,.001,.001).setPosition(...p)
      const m=new Matrix4()
      for(const layer of parts){
        get(name+' '+layer).getMatrixAt(j,m)
        for(let k=0;k<16;k++)near(m.elements[k],pose.elements[k])
      }
      const [x,y,z]=p
      near(y,stockY)
      if(j)assert(z>=copies[j-1][2])
      const box=new Box3(new Vector3(x-w/2000,y,z-d/2000),new Vector3(x+w/2000,y+h/1000,z+d/2000))
      assert(boxes.every(other=>!other.intersectsBox(box)))
      assert(box.min.z>.739&&box.max.z<=bank.front&&box.max.y<.682)
      boxes.push(box)
    }
    for(let n=capacity;n>0;n--){check(n);assert(cart.take(id))}
    check(0)
    assert(!cart.take(id))
    assert.equal(cart.undo().id,id)
    check(1)
    total+=(capacity-1)*price
  }
  assert.equal(boxes.length,21)
  assert.equal(cart.pay().total,total)
  cart.restock()
  for(const {name,capacity} of kits)assert.equal(get(name+' print').count,capacity)
})

test('four bored sockets accept the wall pegs and the excavator bucket reaches the release',()=>{
  const {part,get,draw,play}=display()
  const block=part('Tip block')
  const depth=(x,z)=>new Raycaster(new Vector3(x,-10,z),new Vector3(0,1,0)).intersectObject(block)[0].point.y
  for(const x of [26,142])for(const z of [-37,-113]){
    for(const dx of [-14,0,14])assert(depth(x+dx,z)>15)
    near(depth(x+26,z),2)
  }
  play(0)
  draw(.9)
  assert(get('Orange release').position.x< -121)
  assert(get('Bucket').position.x< -80)
  assert(get('Tip block').rotation.z>.13)
})

test('the boom, scissors and crank linkage maintain their pin spacing throughout both strokes',()=>{
  const {scene,draw,get,play,sounds,cart}=display()
  const loc=name=>get(name).position
  const pin=(name,len=0)=>new Vector3(len,0,0).applyEuler(get(name).rotation).add(loc(name))
  const gap=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
  const fixtures=scene.children[0]
  scene.updateMatrixWorld(true)
  const toys=fixtures.children.filter(c=>c.isGroup)
  assert.equal(toys.length,4)
  for(let pass=0;pass<2;pass++){
    for(let i=0;i<4;i++){play(i);play(i)}
    assert.equal(sounds.length,4*(pass+1))
    for(let i=0;i<=90;i++){
      draw(1.8*pass+i/50)
      near(gap(pin('Boom',201),loc('Stick')),0)
      near(gap(pin('Stick',161),loc('Bucket')),0)
      near(gap(pin('Bronze crank',22),loc('Piston rod')),0)
      near(gap(pin('Piston rod',132),loc('Slide')),0)
      near(gap(pin('K linkage',108),pin('Upper K',68)),0)
      for(let j=0;j<2;j++){
        near(gap(pin('Cross link '+j,139),loc('Cross link '+(3-j))),0)
        near(gap(pin('Cross link '+(2+j),139),loc(j?'Right jaw':'Left jaw')),0)
      }
      // The two jaw pads are 11 mm in radius. As soon as the 36.8 mm
      // ball leaves the cradle each pad stays in contact with it.
      if(loc('Clickle ball').y>59)for(const name of ['Left jaw','Right jaw']){
        const tip=new Vector3(0,-98,0).applyEuler(get(name).rotation).add(loc(name))
        near(tip.distanceTo(loc('Clickle ball')),47.8,.7)
      }
      if(i%5===0)for(const [j,m] of toys.entries()){
        const {min,max}=new Box3().setFromObject(m,true)
        assert(min.x>bank.x-columns[j]-.363&&max.x<bank.x-columns[j]+.363)
        assert(min.y>=demoY-.001&&max.y<1.258)
        assert(min.z>bank.z-1.49&&max.z<bank.z-.803)
      }
      if(!pass&&i===40)assert(loc('Twin Claws').z<33&&get('Fold-out bench').rotation.x>1.57)
    }
    assert.equal(loc('Clickle ball').y>160,!pass)
    assert.equal(loc('Slide').y>80,!pass)
    assert.equal(loc('Twin Claws').z>180,!pass)
    assert.equal(get('Tip block').rotation.z>.3,!pass)
  }
  for(const score of sounds)for(const note of score)assert(note.length===5&&note.every(Number.isFinite)&&note[3]<.3)
  assert.equal(cart.size,0)
})

test('reduced motion snaps to each new state and the fixed camera keeps its showcase pose',()=>{
  const {get,draw,play,banks}=display({reduced:true})
  for(let i=0;i<4;i++){
    play(i)
    assert.notEqual(banks[0].slots[i].label,bank.slots[i].label)
  }
  draw(40)
  assert(get('Clickle ball').position.y>160)
  near(get('Fold-out bench').rotation.x,Math.PI/2)
  for(let i=0;i<4;i++){
    play(i)
    assert.equal(banks[0].slots[i].label,bank.slots[i].label)
  }
  near(get('Fold-out bench').rotation.x,0)
  const fixed=display({fixed:true})
  fixed.draw(60)
  assert(fixed.get('Tip block').rotation.z>.21)
  near(fixed.get('Fold-out bench').rotation.x,Math.PI/2)
  assert.equal(fixed.banks.length,0)
  assert.equal(fixed.sounds.length,0)
})
