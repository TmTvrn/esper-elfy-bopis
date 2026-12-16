// Private, opt-in bridge for tools/gauntlet.mjs. No overlays, DOM edits,
// player teleports or synthesized order state. Screenshots include the HUD.
const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))

export function attachQA({renderer,lab,cameras,loop,views,assets,pilot,bus}){
  if(new URLSearchParams(location.search).get('qa')!=='1')return
  const loaded=Promise.allSettled([...assets,document.fonts.ready])
  const state=()=>pilot?.snapshot()??null
  async function settle(key){
    if(key){
      if(!cameras.fixed || !Object.hasOwn(views,key))throw Error('Unknown fixed shot '+key)
      const {from,to}=views[key]
      cameras.fixed.position.set(...from)
      cameras.fixed.lookAt(...to)
    }
    const results=await loaded
    for(const r of results)if(r.status==='rejected')throw r.reason
    // Allow one update to enqueue nearby stock after a move, then two
    // consecutive empty queues so the renderer sees the final upload.
    const deadline=performance.now()+45000
    await frame()
    for(let clear=0;clear<2;){
      await frame()
      if(performance.now()>deadline)throw Error('Shelf loading timed out')
      clear=lab.loading||lab.loadQueue.length ? 0 : clear+1
    }
    if(renderer.getContext().isContextLost())throw Error('Lost WebGL context')
    const {calls,triangles}=renderer.info.render
    const {textures,geometries}=renderer.info.memory
    const camera=cameras.active
    return {eye:camera.getWorldPosition(camera.position.clone()).toArray(),
      orientation:camera.getWorldQuaternion(camera.quaternion.clone()).toArray(),calls,triangles,
      textures,geometries,stock:lab.stats(),pilot:state()}
  }
  // After an actual F keypress, step the same movement, collision and
  // navigation systems at 60 Hz. Skip rendering the intervening strides.
  function stepSim(seconds){
    if(!Number.isFinite(seconds)||seconds<0||seconds>120)throw Error('Invalid simulation interval')
    const steps=Math.round(seconds/loop.step)
    for(let n=0;n<steps;n++)for(const system of loop.systems)system.fixedUpdate?.(loop.step)
    return steps
  }
  async function walk(){
    await frame()
    let steps=0
    while(state()?.auto){
      if(++steps>120/loop.step)throw Error('Assisted route exceeded two simulated minutes')
      stepSim(loop.step)
    }
    return steps
  }
  // Wall-clock sampling is separate from accelerated routes and fixed shots.
  async function pacing(){
    const times=[]
    for(let i=0;i<=45;i++)times.push(await frame())
    return times.slice(1).map((t,i)=>Number((t-times[i]).toFixed(2)))
  }
  window.floorQA={settle,state,walk,pacing,stepSim,
    turnToNeighbor:()=>bus.emit('look',{dx:-111,dy:0}),
    restoreState:()=>location.reload()}
}
