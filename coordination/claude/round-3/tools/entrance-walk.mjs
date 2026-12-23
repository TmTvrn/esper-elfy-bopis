// node coordination/claude/round-3/tools/entrance-walk.mjs <worktree-root>  — walk out (-z) and in (+z) through the doors at 14 x offsets after 60 s and 180 s of live cart traffic
const R=process.argv[2], L=R+'/art-source/shelf-atlas/display-lab/floor/', G=R+'/archive/gray-store/src/'
const {buildFloor}=await import(L+'plan.js')
const {shopperFlow,avoidShoppers}=await import(L+'shopper-route.js')
const {PlayerState}=await import(G+'game/player-state.js')
const {EventBus}=await import(G+'core/events.js')
const {MovementSystem}=await import(G+'game/systems/movement-system.js')
const {CollisionWorld}=await import(G+'game/collision-world.js')
const {world}=buildFloor()
const r2=v=>Math.round(v*100)/100
const xs=[-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.55,0.6]
let fails=0,rows=[]
for(const dir of ['out','in'])for(const warm of [60,180])for(const x0 of xs){
  const flow=shopperFlow();for(let t=0;t<warm*60;t++)flow.step(1/60)
  const [z0,z1,yaw,dz]=dir==='out'?[11,-2,0,-1]:[-3,11,Math.PI,1]
  const player=new PlayerState({spawn:[x0,0,z0],facing_degrees:dir==='out'?0:180});const intent={x:0,z:-1,turn:0,tilt:0}
  const m=new MovementSystem({player,bus:new EventBus(),onMove:world.onMove,controls:{active:true,intent:()=>intent},collision:new CollisionWorld(world.solids.map(s=>({...s})))})
  let t=0;const done=()=>dir==='out'?player.z<=z1:player.z>=z1
  for(;t<40*60&&!done();t++){player.yaw=yaw;m.fixedUpdate(1/60);avoidShoppers(player,flow.carts);flow.step(1/60,player)}
  const ok=done(); if(!ok)fails++
  rows.push(`${dir} warm${warm} x${x0}: ${ok?'ok '+r2(t/60)+'s':'STUCK at '+[r2(player.x),r2(player.z)]}`)
}
console.log(rows.join('\n')); console.log('FAILS',fails,'of',rows.length)
