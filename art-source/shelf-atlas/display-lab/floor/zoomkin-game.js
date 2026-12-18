// Private mini-game entry. Include zoomkin.css and mount in an element
// with a definite height. The returned function releases all controls,
// animation work and WebGL resources for the parent app.
import {advance,gates,laneName,laneInk,length,newLap} from './zoomkin-lap.js'
import {makeStage} from './zoomkin-stage.js'

const letters={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',
  KeyW:'boost',ArrowUp:'boost',KeyS:'brake',ArrowDown:'brake'}
const sounds={
  start:[[4,0,.093,.13,830],[11,.115,.13,.15,1400]],
  miss:[[-8,0,.123,.09,320]],
  end:[[5,0,.13,.13,820],[9,.09,.17,.13,1200],[12,.19,.28,.13,1440]]
}
const arrows=['←','◆','→']
const time=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0')
const text=(node,str)=>{if(node.textContent!==str)node.textContent=str}

function face(){
  const node=document.createElement('div')
  node.className='zk'
  node.setAttribute('role','group')
  node.tabIndex=-1
  node.setAttribute('aria-label','Zoomkin Kickturn Circuit')
  node.innerHTML=`
    <header>
      <div class="zk-brand">
        <svg width="45" height="35" viewBox="0 0 45 35" aria-hidden="true">
          <path fill="#2bb5ff" d="M3 5h16l-9 10H1L9 9H2zM2 29l10-10h9L11 29z"/>
          <path fill="#ff8735" d="M21 3h23L20 25h16l-7 7H4L29 10H15z"/>
        </svg>
        <div><small>Orbit League</small><b>Zoomkin</b></div>
      </div>
      <h2>Kickturn Circuit</h2>
      <button class="zk-view" type="button" title="Switch view (C)"></button>
      <button class="zk-pause" type="button" title="Pause (P)" hidden>Pause</button>
      <button class="zk-back" type="button">Return to shelf</button>
    </header>
    <div class="zk-window">
      <canvas aria-label="Zoomkin on the banked oval"></canvas>
      <div class="zk-stats" hidden>
        <div class="zk-tally"><span>Gates <b></b></span><div></div></div>
        <div class="zk-score"><span>Points <b></b></span><time></time></div>
      </div>
      <div class="zk-award" hidden></div>
      <div class="zk-progress" hidden><div></div></div>
    </div>
    <div class="zk-footer">
      <div class="zk-message">
        <div role="status"><strong></strong><span></span></div>
        <button class="zk-restart" type="button" hidden>Restart</button>
        <button class="zk-start" type="button"></button>
      </div>
      <div class="zk-controls" hidden>
        <button data-drive="left" type="button"><b>← Inside</b><kbd>A</kbd></button>
        <button data-drive="right" type="button"><b>Outside →</b><kbd>D</kbd></button>
        <div class="zk-target" role="status"><small></small><strong></strong></div>
        <button data-drive="brake" type="button"><b>Brake</b><kbd>S</kbd></button>
        <button data-drive="boost" type="button"><b>Boost</b><kbd>W</kbd></button>
      </div>
    </div>`
  return node
}

export function mountZoomkin(host,{
  reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  url=new URL('../prints/vendors/glideprints.webp',import.meta.url).href,
  leave=()=>{},returnLabel='Return to shelf',sound=()=>{},finished=()=>{}
}={}){
  const root=face(),find=s=>root.querySelector(s)
  const windowArea=find('.zk-window'),canvas=find('canvas'),message=find('.zk-message')
  const controls=find('.zk-controls'),start=find('.zk-start'),back=find('.zk-back')
  const view=find('.zk-view'),pause=find('.zk-pause'),restart=find('.zk-restart')
  const title=find('.zk-message strong'),caption=find('.zk-message span')
  const tally=find('.zk-tally b'),score=find('.zk-score b'),clock=find('time')
  const target=find('.zk-target strong'),next=find('.zk-target small')
  const award=find('.zk-award'),progress=find('.zk-progress div')
  const dots=gates.map(()=>find('.zk-tally div').appendChild(document.createElement('i')))
  const buttons=Array.from(root.querySelectorAll('[data-drive]')),sources=new Map()
  let lap=newLap(),table=reduced,preview=false,frame=0,last=0,best=0,closed=false
  host.replaceChildren(root)
  back.textContent=returnLabel
  const stage=makeStage(canvas,{reduced,url,refresh:schedule})
  const resize=new ResizeObserver(schedule)
  resize.observe(windowArea)
  function schedule(){
    if(!closed&&!frame)frame=requestAnimationFrame(draw)
  }
  function drive(){
    const held=new Set(sources.values()),input={}
    for(const b of buttons){
      const key=b.dataset.drive,pressed=held.has(key)
      b.classList.toggle('zk-held',pressed)
      input[key]=pressed
    }
    return input
  }
  function details(){
    text(tally,lap.hits+'/'+gates.length)
    text(score,String(lap.points))
    text(clock,time(lap.time))
    const n=lap.results.length,goal=gates[n]
    text(next,goal?'Gate '+(n+1)+' / '+gates.length:'Finish')
    text(target,goal?arrows[goal.lane+1]+' '+laneName(goal.lane):'Home')
    const tint='#'+laneInk(goal?.lane??0).toString(16).padStart(6,'0')
    if(target.dataset.tint!==tint){
      target.dataset.tint=tint
      target.style.color=tint
    }
    for(const [i,dot] of dots.entries()){
      const state=i<n?(lap.results[i]?'hit':'miss'):i===n?'next':''
      if(dot.className!==state)dot.className=state
    }
    progress.style.transform='scaleX('+lap.distance/length+')'
    award.hidden=lap.flash<=0||lap.phase!=='running'
    if(!award.hidden)text(award,lap.results[n-1]?'+'+lap.results[n-1]:'Miss')
  }
  function panel(){
    const running=lap.phase==='running',ready=lap.phase==='ready',paused=lap.phase==='paused'
    message.hidden=running
    controls.hidden=!running
    pause.hidden=!running
    restart.hidden=!paused
    find('.zk-stats').hidden=ready
    find('.zk-progress').hidden=ready
    text(view,table?'Chase view':'Table view')
    if(!running){
      text(start,ready?'Start lap':paused?'Resume':'Ride again')
      text(title,ready?'Light up eight gates':paused?'Lap paused':
        (lap.hits===gates.length?'Perfect lap! ':lap.hits+' of '+gates.length+' gates  ·  ')+lap.points+' points')
      text(caption,ready?'Hold left or right to steer. Release for the centre lane.':
        paused?'Boost through a gate for extra points. Brake for a tighter turn.':
        time(lap.time)+'  ·  Best score this session  '+best)
    }
    details()
    schedule()
  }
  function draw(now){
    frame=0
    if(closed)return
    if(lap.phase==='running'){
      const before=lap.results.length
      // Cap a long frame so returning from a slow shader compile never
      // sends the rider past a gate without a chance to steer.
      if(last)advance(lap,drive(),Math.min(.1,(now-last)/1000))
      last=now
      if(lap.results.length>before){
        const clear=lap.results[before]
        sound(clear?[[7+Math.min(8,lap.streak),0,.116,.13,1320]]:sounds.miss)
      }
      if(lap.phase==='finished'){
        preview=false
        best=Math.max(best,lap.points)
        sources.clear()
        panel()
        sound(sounds.end)
        start.focus({preventScroll:true})
        finished({points:lap.points,gates:lap.hits,time:lap.time})
      }else{
        details()
        schedule()
      }
    }
    if(!closed)stage.draw(lap,table,preview)
  }
  function begin(){
    if(lap.phase==='running')return
    if(lap.phase!=='paused')lap=newLap()
    sources.clear()
    last=0
    lap.phase='running'
    panel()
    sound(sounds.start)
    root.focus({preventScroll:true})
  }
  function freeze(){
    sources.clear()
    if(lap.phase!=='running')return
    lap.phase='paused'
    panel()
    start.focus({preventScroll:true})
  }
  start.onclick=begin
  back.onclick=leave
  view.onclick=()=>{
    table=!table
    preview=true
    panel()
    root.focus({preventScroll:true})
  }
  pause.onclick=freeze
  restart.onclick=()=>{lap=newLap();begin()}
  for(const b of buttons){
    b.onpointerdown=e=>{
      if(e.button!==0||lap.phase!=='running')return
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      sources.set(e.pointerId,b.dataset.drive)
      drive()
    }
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{sources.delete(e.pointerId);drive()}
    b.oncontextmenu=e=>e.preventDefault()
  }
  root.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey)return
    if(e.code in letters){
      e.preventDefault()
      if(lap.phase==='running')sources.set(e.code,letters[e.code])
      return
    }
    if(e.repeat)return
    if(e.code==='KeyC')view.click()
    if(e.code==='KeyP')lap.phase==='running'?freeze():lap.phase==='paused'&&begin()
    if(e.code==='Space'&&e.target===root){e.preventDefault();begin()}
  })
  root.addEventListener('keyup',e=>sources.delete(e.code))
  const hidden=()=>{if(document.hidden)freeze()}
  window.addEventListener('blur',freeze)
  document.addEventListener('visibilitychange',hidden)
  panel()
  start.focus({preventScroll:true})
  return ()=>{
    closed=true
    cancelAnimationFrame(frame)
    resize.disconnect()
    window.removeEventListener('blur',freeze)
    document.removeEventListener('visibilitychange',hidden)
    stage.dispose()
    root.remove()
  }
}
