// node coordination/claude/round-3/tools/frontwalk-noise.mjs <worktree-root>: Codex front-walk cases (3 warm-ups x 14 x x walk/run x in/out = 168) under 4 steering profiles; exact player-to-cart OBB gap, excluding overlaps present at spawn
const R=process.argv[2], L=R+'/art-source/shelf-atlas/display-lab/floor/', G=R+'/archive/gray-store/src/'
const {buildFloor}=await import(L+'plan.js')
const {shopperFlow,avoidShoppers}=await import(L+'shopper-route.js')
const {PLAYER,PlayerState}=await import(G+'game/player-state.js')
const {EventBus}=await import(G+'core/events.js')
const {MovementSystem}=await import(G+'game/systems/movement-system.js')
const {CollisionWorld}=await import(G+'game/collision-world.js')
const {world}=buildFloor(), collision=new CollisionWorld(world.solids.map(s=>({...s}))), dt=1/60, hw=PLAYER.halfWidth
function gap(p,c){const {x,z,fx,fz}=c.pose,dx=p.x-x,dz=p.z-z
  const ax=[[fx,fz,.6,hw*(Math.abs(fx)+Math.abs(fz))],[fz,-fx,.35,hw*(Math.abs(fx)+Math.abs(fz))],
    [1,0,hw,.6*Math.abs(fx)+.35*Math.abs(fz)],[0,1,hw,.6*Math.abs(fz)+.35*Math.abs(fx)]]
  return Math.max(...ax.map(([a,b,e1,e2])=>Math.abs(dx*a+dz*b)-e1-e2))}
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
const prof={none:()=>0,drift:()=>.03,weave:t=>.06*Math.sin(Math.PI*t),jitter:()=>.08*(2*rnd()-1)}
const out={}
for(const [name,fn] of Object.entries(prof)){let cases=0,blocked=[],minGap=9,worst,spawnOverlaps=0
  for(const time of [0,60,180]){const sim=shopperFlow();for(let i=0;i<time*60;i++)sim.step(dt);const snap=sim.carts.map(c=>({...c}))
    for(const x of [-.6,-.47,-.42,-.14,0,.1,.14,.2,.4,.42,.47,.5,.55,.6])for(const run of [false,true])for(const z of [-1,1]){
      seed=7;cases++
      const player=new PlayerState({spawn:[x,0,z<0?11:-2],facing_degrees:0}),intent={x:0,z,run}
      const move=new MovementSystem({player,collision,controls:{active:true,intent:()=>intent},bus:new EventBus(),onMove:world.onMove})
      snap.forEach((c,i)=>Object.assign(sim.carts[i],c))
      const end=z<0?-2:11;let k=0;const spawnIn=new Set(sim.carts.filter(c=>gap(player,c)<0));let spawnCases=0
      for(;z*(end-player.z)>0&&k<40*60;k++){intent.x=fn(k*dt);move.fixedUpdate(dt);avoidShoppers(player,sim.carts);sim.step(dt,player)
        for(const c of sim.carts){const g=gap(player,c);if(spawnIn.has(c)){if(g>=0)spawnIn.delete(c);else continue}if(g<minGap){minGap=g;worst=[time,x,run,z,k,+player.x.toFixed(3),+player.z.toFixed(3),+c.pose.x.toFixed(2),+c.pose.z.toFixed(2),c.service>0]}}}
      spawnOverlaps+=0;if(z*(end-player.z)>0)blocked.push([time,x,run?'run':'walk',z<0?'out':'in'].join('/'))
    }}
  out[name]={cases,blocked:blocked.length,minGap:+minGap.toFixed(3),examples:blocked.slice(0,6),worst}
}
console.log(JSON.stringify(out,null,1))
