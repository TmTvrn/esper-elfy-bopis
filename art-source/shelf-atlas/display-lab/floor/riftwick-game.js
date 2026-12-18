import {position,opening,advice,rotate,tools} from './riftwick-lock.js'
import {mountStage} from './riftwick-stage.js'

const icons=[
  new URL('../prints/vendors/riftwick/hammer-pulse.webp',import.meta.url).href,
  new URL('../prints/vendors/riftwick/star-key.webp',import.meta.url).href,
  new URL('../prints/vendors/riftwick/violet-point.webp',import.meta.url).href,
  new URL('../prints/vendors/riftwick/spring-compass.webp',import.meta.url).href
]
const views=[
  new URL('../prints/vendors/riftwick/amber-forge.webp',import.meta.url).href,
  new URL('../prints/vendors/riftwick/star-cutting.webp',import.meta.url).href,
  new URL('../prints/vendors/riftwick/geode-stair.webp',import.meta.url).href,
  new URL('../prints/vendors/riftwick/clock-bath.webp',import.meta.url).href,
  new URL('../prints/vendors/riftwick/coil-room.webp',import.meta.url).href
]
const places=[...tools,{
  place:'The heart of the mountain',
  story:'Under the workshop, the mountain uncoils. A new spring has begun.'
}]
const ticks=['12','3','6','9']
const notes=[2,7,11,14]

export function mountRiftwick(host,{pins=opening,reduced=false,leave,sound=()=>{},changed=()=>{},returnLabel='Back to store',audio}={}){
  const ui=document.createElement('section')
  ui.className='rw'
  ui.innerHTML=`
    <header>
      <div class="rw-title"><span>Starstone works</span><h1>Riftwick</h1></div>
      <div class="rw-actions">
        <button class="rw-hint" aria-pressed="false">Hint</button>
        <button class="rw-reset">Reset</button>
        <button class="rw-audio" hidden>Sound off</button>
        <button class="rw-leave" hidden></button>
      </div>
    </header>
    <div class="rw-main">
      <div class="rw-stand">
        <div class="rw-orrery" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        <canvas aria-label="Riftwick, the spring locksmith. Drag to turn or use the arrow keys."></canvas>
        <div class="rw-turn">
          <button aria-label="Turn left" class="rw-left">‹</button>
          <button aria-label="Face forward" class="rw-face">Drag to turn</button>
          <button aria-label="Turn right" class="rw-right">›</button>
        </div>
      </div>
      <div class="rw-console">
        <div class="rw-entry">
          <button class="rw-peek" aria-label="Enlarge illustration"><img alt=""><span aria-hidden="true">⤢</span></button>
          <div class="rw-copy"><h2></h2><p></p></div>
        </div>
        <div class="rw-lock">
          <div class="rw-rule"><b>Four catches</b><i></i><span class="rw-count"></span></div>
          <div class="rw-dials"></div>
          <p class="rw-prompt" aria-live="polite"></p>
        </div>
      </div>
    </div>
    <div class="rw-closeup" role="group" aria-label="Workshop illustrations" hidden>
      <button class="rw-close">Back to lock</button>
      <div class="rw-card"><img alt=""><h2></h2><p></p></div>
      <div class="rw-pages"><button aria-label="Previous scene">‹</button><span></span><button aria-label="Next scene">›</button></div>
    </div>`
  host.replaceChildren(ui)
  const get=key=>ui.querySelector('.rw-'+key)
  const main=get('main'),header=ui.querySelector('header')
  const hint=get('hint'),peek=get('peek'),details=get('closeup'),output=get('prompt')
  const dials=get('dials')
  let state=position(pins),index=state.open?4:0,rotations=[...state.pins]
  const stage=mountStage(ui.querySelector('canvas'),{reduced,lights:state.lights,index})
  const controls=tools.map(({name},i)=>{
    const b=document.createElement('button')
    b.innerHTML=`<i class="rw-pilot"></i><span class="rw-socket"><span class="rw-disc"><img alt=""><i></i></span></span><span class="rw-label"><small></small><b></b></span>`
    b.querySelector('img').src=icons[i]
    b.querySelector('small').textContent=i+1
    b.querySelector('b').textContent=name
    b.onclick=()=>spin(i)
    dials.append(b)
    return b
  })
  const prompt=()=>{
    if(state.open)return 'Unlocked! Choose a tool to look inside its workshop. Reset to play again.'
    if(hint.getAttribute('aria-pressed')==='true')return advice(state.pins)
    return 'Point all four diamonds up. Each turn nudges the next dial back one click.'
  }
  function draw(strike=false){
    const {open,pins,lights}=state,match=lights.reduce((n,v)=>n+v,0)
    ui.classList.toggle('rw-win',open)
    get('count').textContent=open?'Open':match+' of 4 aligned'
    hint.disabled=open
    output.textContent=prompt()
    for(const [i,b] of controls.entries()){
      b.classList.toggle('rw-lit',!!lights[i])
      b.setAttribute('aria-label',tools[i].name+(open?' • view scene':', '+ticks[pins[i]]+' o’clock'+(lights[i]?', aligned':'')+', turn clockwise'))
      const ring=b.querySelector('.rw-disc')
      ring.style.setProperty('--angle',rotations[i]*90+'deg')
    }
    peek.firstChild.src=views[index]
    peek.firstChild.alt=places[index].place
    get('copy').firstChild.textContent=places[index].place
    get('copy').lastChild.textContent=places[index].story
    stage.update(lights,index,strike)
    if(strike)changed({pins:[...pins],index,open})
  }
  function spin(i){
    if(state.open){show(i,controls[i]);return}
    state=rotate(state.pins,i)
    rotations[i]++
    if(i<3)rotations[i+1]--
    index=state.open?4:i
    const chime=state.open?[...notes,19,23]:state.lights[i]?[notes[i],notes[i]+7]:[]
    sound([[-9,0,.064,.18,780],...chime.map((v,j)=>[v,.06+j*.108,.31,.19,1640])])
    draw(true)
  }
  function reset(){
    state=position(opening)
    // Keep each brass disc moving by its shortest path on a reset.
    rotations=rotations.map((t,i)=>t+((opening[i]-t)%4+6)%4-2)
    index=0
    hint.setAttribute('aria-pressed','false')
    draw(true)
  }
  hint.onclick=()=>{
    hint.setAttribute('aria-pressed',String(hint.getAttribute('aria-pressed')!=='true'))
    output.textContent=prompt()
  }
  if(audio){
    const b=get('audio')
    b.hidden=false
    b.setAttribute('aria-pressed','false')
    b.onclick=()=>{
      const on=b.getAttribute('aria-pressed')==='false'
      b.textContent=on?'Sound on':'Sound off'
      b.setAttribute('aria-pressed',String(on))
      audio(on)
      sound([[7,0,.16,.14,1250],[14,.1,.21,.17,1400]])
    }
  }
  get('left').onclick=()=>stage.orbit(-1)
  get('right').onclick=()=>stage.orbit(1)
  get('face').onclick=()=>stage.orbit(0)
  get('reset').onclick=reset
  if(leave){
    const b=get('leave')
    b.hidden=false
    b.textContent=returnLabel
    b.onclick=leave
  }
  let selected=0,anchor
  const pages=get('pages')
  function show(i,button){
    if(button)anchor=button
    selected=(i+places.length)%places.length
    const {place,story}=places[selected],card=get('card')
    card.firstChild.src=views[selected]
    card.firstChild.alt=place
    card.querySelector('h2').textContent=place
    card.lastChild.textContent=story
    pages.querySelector('span').textContent=(selected+1)+' / '+places.length
    pages.hidden=!state.open
    main.inert=header.inert=true
    details.hidden=false
    if(button)get('close').focus({preventScroll:true})
  }
  function close(){
    details.hidden=true
    main.inert=header.inert=false
    anchor.focus({preventScroll:true})
  }
  peek.onclick=()=>show(index,peek)
  get('close').onclick=close
  pages.firstChild.onclick=()=>show(selected-1)
  pages.lastChild.onclick=()=>show(selected+1)
  function keys(e){
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.isComposing)return
    const step=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
    if(!details.hidden){
      if(e.key==='Escape')close()
      else if(step&&state.open)show(selected+step)
      else return
    }else if(/^[1-4]$/.test(e.key))spin(Number(e.key)-1)
    else if(step)stage.orbit(step)
    else return
    e.preventDefault()
    e.stopPropagation()
  }
  // Capture Escape for the enlarged picture before the shop dialog sees it.
  const keyboard=leave?ui:document
  keyboard.addEventListener('keydown',keys,true)
  draw()
  controls[0].focus({preventScroll:true})
  return ()=>{
    keyboard.removeEventListener('keydown',keys,true)
    stage.dispose()
    ui.remove()
  }
}
