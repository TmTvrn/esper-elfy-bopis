const R=process.argv[2], L=R+'/art-source/shelf-atlas/display-lab/floor/', G=R+'/archive/gray-store/src/'
const {buildFloor}=await import(L+'plan.js')
const {shopperFlow,avoidShoppers}=await import(L+'shopper-route.js')
const {PlayerState}=await import(G+'game/player-state.js')
const {EventBus}=await import(G+'core/events.js')
const {MovementSystem}=await import(G+'game/systems/movement-system.js')
const {CollisionWorld}=await import(G+'game/collision-world.js')
const {world}=buildFloor()
const r2=v=>Math.round(v*100)/100
const routes={
  'station -> centre gap -> door -> back':[[2.6,-32.48],[0,-32.0],[0,2],[0,-32],[2.6,-32.48]],
  'station -> pier lane x1.85/door 1.8 -> door -> back':[[2.6,-32.48],[1.85,-31.5],[1.85,-1.8],[1.8,-1.0],[1.8,2],[1.8,-1.0],[1.85,-1.8],[1.85,-31.5],[2.6,-32.48]],
  'wayfinder -> pier lane x-1.85/door -1.8 -> door -> back':[[-2.8,-30.5],[-1.85,-29.5],[-1.85,-1.8],[-1.8,-1.0],[-1.8,2],[-1.8,-1.0],[-1.85,-1.8],[-1.85,-29.5],[-2.8,-30.5]],
  'shuttle stop (0,-25) -> crossing -> door -> back':[[0,-25],[0,2],[0,-25]],
}
for(const warm of [60,180])for(const [name,pts] of Object.entries(routes)){
  const flow=shopperFlow();for(let t=0;t<warm*60;t++)flow.step(1/60)
  const player=new PlayerState({spawn:[pts[0][0],0,pts[0][1]],facing_degrees:0});const intent={x:0,z:0,turn:0,tilt:0}
  const m=new MovementSystem({player,bus:new EventBus(),onMove:world.onMove,controls:{active:true,intent:()=>intent},collision:new CollisionWorld(world.solids.map(s=>({...s})))})
  let total=0,fail=null,minGap=9,served0=flow.carts.reduce((a,c)=>a+c.served,0)
  for(const [gx,gz] of pts.slice(1)){let k=0
    for(;k<60*60;k++){const dx=gx-player.x,dz=gz-player.z,d=Math.hypot(dx,dz);if(d<.05)break
      intent.x=dx/d*Math.min(1,d/.3);intent.z=dz/d*Math.min(1,d/.3);player.yaw=0;m.fixedUpdate(1/60);avoidShoppers(player,flow.carts);flow.step(1/60,player)
      for(const c of flow.carts){const dx=player.x-c.pose.x,dz=player.z-c.pose.z,u=Math.abs(dx*c.pose.fx+dz*c.pose.fz)-.6-.25,v=Math.abs(dx*c.pose.fz-dz*c.pose.fx)-.35-.25;const g=Math.max(u,v);if(g<minGap)minGap=g}}
    total+=k/60;if(Math.hypot(gx-player.x,gz-player.z)>=.06){fail=[gx,gz,r2(player.x),r2(player.z)];break}}
  const served=flow.carts.reduce((a,c)=>a+c.served,0)-served0
  console.log('warm',warm,name.padEnd(48),fail?'STUCK going to '+fail.slice(0,2)+' at '+fail.slice(2):'ok '+r2(total)+' s','| min cart-OBB to player gap',r2(minGap),'| services during walk',served)
}
