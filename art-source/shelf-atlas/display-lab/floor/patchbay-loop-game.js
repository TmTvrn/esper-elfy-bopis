import {
  cap,colors,demos,duplicate,editLane,hit,lanes,phrase,pitch,ranges,rewire,rotate,stepAt,
  steps,timing,toggle,voices
} from './patchbay-notes.js'
import {panel,icon} from './patchbay-panel.js'
import {deck} from './patchbay-audio.js'
import {render,waveFile} from './patchbay-wave.js'
import {cables} from './patchbay-jacks.js'

const help='Choose a lane, then a voice. Tap or drag across the steps.'
export function mountLoop(host,{brand,atlas=false,start=phrase(),change=()=>{},muted=false,
  leave,returnLabel='Return to shelf',reduced=matchMedia('(prefers-reduced-motion: reduce)').matches}={}){
  const root=panel()
  host.replaceChildren(root)
  const get=s=>root.querySelector('.pb-'+s),all=s=>[...root.querySelectorAll(s)]
  const selector=get('load').querySelector('select')
  const hint=message=>{get('hint').textContent=message}
  get('logo').style.backgroundImage='url("'+brand+'")'
  get('logo').classList.toggle('pb-atlas',atlas)
  const back=get('back')
  back.hidden=!leave
  back.onclick=leave
  back.querySelector('span').textContent=returnLabel
  back.setAttribute('aria-label',returnLabel)

  const audio=deck({muted,fail:()=>hint('Audio unavailable. You can still edit and save a WAV.')})
  const jacks=cables(root,{select,connect})
  const history=[],pads=all('.pb-pad'),numbers=all('.pb-number'),inputs=all('.pb-lane')
  const brushes=all('[data-note]'),pages=all('[data-bank]'),osc=get('scope')
  const brush=[4,5,1,1]
  let song=start,demo=demos.findIndex((_,i)=>JSON.stringify(phrase(i))===JSON.stringify(start))
  let lane=0,first=0,accent=false,frame=0,wave,dirty=true,drag,file,dead=false,last=-1

  function memory(){
    history.push({song,demo})
    if(history.length>64)history.shift()
  }
  function commit(next,{save=true,example=-1}={}){
    if(song===next)return
    if(save)memory()
    song=next
    demo=example
    dirty=true
    change(song)
    appear()
    request()
  }
  function mix(){
    if(dirty){
      wave=render(song)
      dirty=false
      if(audio.playing())audio.run(wave)
      paintScope(osc.querySelector('canvas'),wave)
    }
    return wave
  }
  function request(){
    if(!frame&&!dead)frame=requestAnimationFrame(draw)
  }
  function draw(){
    frame=0
    mix()
    const t=audio.phase(),k=stepAt(song,t),play=audio.playing()
    osc.querySelector('i').style.left=((reduced?k/steps:t)*100)+'%'
    if(k!==last){
      for(const [n,el] of numbers.entries())el.classList.toggle('pb-current',n===k)
      for(const [n,el] of pads.entries())el.classList.toggle('pb-current',n%steps===k)
      for(const [i,p] of pages.entries())p.classList.toggle('pb-current',i===(k>>3))
      last=k
    }
    for(const [i,row] of song.rows.entries()){
      const duration=1+(k%2?-1:1)*song.swing/100
      const within=(t*steps-k-(k%2)*song.swing/100)/duration
      const live=play&&!song.mute[i]&&!!row[k]
      inputs[i].classList.toggle('pb-pulse',live)
      jacks.flash(i,live&&!reduced?1-cap(within):null)
    }
    if(play)request()
  }
  function appear(){
    root.style.setProperty('--active',colors[lane])
    root.dataset.page=first/8
    selector.value=demo<0?'custom':String(demo)
    get('undo').disabled=!history.length
    const playing=audio.playing(),quiet=audio.muted()
    get('run').innerHTML=icon(playing?'pause':'play')+(playing?'Pause':'Play')
    get('run').setAttribute('aria-pressed',String(playing))
    get('speaker').innerHTML=icon(quiet?'silent':'sound')
    get('speaker').setAttribute('aria-label',quiet?'Unmute monitor':'Mute monitor')
    get('speaker').setAttribute('aria-pressed',String(quiet))
    for(const [key,[lo,hi]] of Object.entries(ranges)){
      const knob=get(key),value=song[key]
      knob.querySelector('input').value=value
      knob.querySelector('b').textContent=value+(key==='swing'?'%':'')
      knob.style.setProperty('--spin',(-133+266*(value-lo)/(hi-lo))+'deg')
    }
    jacks.set(song,lane)
    for(const [i,button] of inputs.entries()){
      const name=voices[song.route[i]]
      button.querySelector('span').textContent=name
      button.setAttribute('aria-pressed',String(i===lane))
      button.setAttribute('aria-label','Lane '+lanes[i]+' · '+name+(song.mute[i]?' · muted':''))
      button.parentElement.classList.toggle('pb-selected',i===lane)
      button.parentElement.classList.toggle('pb-muted',song.mute[i])
      for(const [step,n] of song.rows[i].entries()){
        const pad=pads[i*steps+step],note=n?pitch[Math.abs(n)-1]:''
        pad.setAttribute('aria-pressed',String(!!n))
        pad.setAttribute('aria-label',name+' · step '+(step+1)+(n?' · '+note:' · rest')+(n<0?' · accent':''))
        pad.querySelector('span').textContent=note
        pad.classList.toggle('pb-hard',n<0)
      }
    }
    for(const [i,b] of brushes.entries())b.setAttribute('aria-pressed',String(i+1===brush[lane]))
    for(const b of pages)b.setAttribute('aria-pressed',String(+b.dataset.bank===first))
    get('copy').querySelector('span').textContent=first?'9–16 → 1–8':'1–8 → 9–16'
    get('solo').textContent=(song.mute[lane]?'Unmute ':'Mute ')+lanes[lane]
    get('solo').setAttribute('aria-pressed',String(song.mute[lane]))
    get('accent').setAttribute('aria-pressed',String(accent))
  }
  function hear(){
    if(!song.mute[lane])audio.audition(song.route[lane],brush[lane])
  }
  function select(i){
    lane=i
    appear()
    hear()
    hint('Lane '+lanes[i]+' · Tap a voice to move the cable.')
  }
  function connect(voice,i=lane){
    lane=i
    const old=song.route.indexOf(voice),next=rewire(song,lane,voice)
    if(song!==next)commit(next)
    else appear()
    hear()
    hint(voices[voice]+' on '+lanes[lane]+(old>=0&&old!==lane?' · Swapped with '+lanes[old]:' · Tap a step to place a note.'))
  }
  function note(n){
    brush[lane]=n
    appear()
    hear()
    hint('Paint '+pitch[n-1]+' on the pads. Tap the same pitch again to clear it.')
  }
  function erase(){
    commit(editLane(song,lane,row=>row.fill(0)))
    hint('Lane '+lanes[lane]+' cleared. Undo brings it back.')
  }
  function startStroke(button){
    lane=+button.dataset.track
    const step=+button.dataset.step
    const current=song.rows[lane][step],p=brush[lane]
    const value=accent?current===-p?p:-p:Math.abs(current)===p?0:p
    commit(hit(song,lane,step,value))
    if(value)hear()
    hint(lanes[lane]+' · Step '+(step+1)+' · '+(value?(value<0?'Accented ':'')+pitch[Math.abs(value)-1]:'Rest'))
    return {lane,step,value}
  }
  function paint(button,state){
    if(!button||+button.dataset.track!==state.lane)return
    const step=+button.dataset.step
    if(step===state.step)return
    const lo=Math.min(step,state.step),hi=Math.max(step,state.step)
    commit(editLane(song,lane,row=>row.fill(state.value,lo,hi+1)),{save:false})
    state.step=step
  }
  for(const b of pads){
    b.onpointerdown=e=>{
      if(drag||e.button!==0)return
      b.setPointerCapture(e.pointerId)
      drag={id:e.pointerId,...startStroke(b)}
    }
    b.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return
      paint(document.elementFromPoint(e.clientX,e.clientY)?.closest('.pb-pad'),drag)
    }
    b.onpointerup=b.onlostpointercapture=b.onpointercancel=e=>{
      if(drag?.id===e.pointerId)drag=null
    }
    b.onclick=e=>{if(!e.detail)startStroke(b)}
  }
  for(const [i,b] of inputs.entries())b.onclick=()=>select(i)
  for(const [i,b] of brushes.entries())b.onclick=()=>note(i+1)
  for(const b of pages)b.onclick=()=>{first=+b.dataset.bank;appear()}
  for(const key of Object.keys(ranges)){
    const control=get(key).querySelector('input'),nut=get(key).querySelector('.pb-nut')
    const [lo,hi]=ranges[key]
    let changing=false,dial
    control.oninput=()=>{
      commit(timing(song,key,+control.value),{save:!changing})
      changing=true
      hint(key==='swing'?'Swing delays every second step.':'Tempo changes the beat and the length of the WAV.')
    }
    control.onchange=()=>{changing=false}
    nut.onpointerdown=e=>{
      if(dial||e.button!==0)return
      e.preventDefault()
      nut.setPointerCapture(e.pointerId)
      dial={id:e.pointerId,x:e.clientX,y:e.clientY,start:song[key]}
    }
    nut.onpointermove=e=>{
      if(e.pointerId!==dial?.id)return
      const delta=(e.clientX-dial.x)-(e.clientY-dial.y)
      const value=cap(dial.start+Math.round(delta*(hi-lo)/128),lo,hi)
      if(value===song[key])return
      control.value=value
      control.oninput()
    }
    nut.onpointerup=nut.onpointercancel=nut.onlostpointercapture=e=>{
      if(e.pointerId===dial?.id){dial=null;changing=false}
    }
  }
  selector.onchange=()=>{
    const d=+selector.value
    audio.stop()
    first=lane=0
    accent=false
    commit(phrase(d),{example:d})
    hint(demos[d].name+' · Press Play or tap a step to edit.')
  }
  get('solo').onclick=()=>{commit(toggle(song,lane));hint('Lane '+lanes[lane]+(song.mute[lane]?' muted.':' restored.'))}
  get('clear').onclick=erase
  get('prev').onclick=()=>commit(rotate(song,lane,-1))
  get('next').onclick=()=>commit(rotate(song,lane,1))
  get('copy').onclick=()=>{commit(duplicate(song,lane,first));hint('Copied eight steps on lane '+lanes[lane]+'.')}
  get('accent').onclick=()=>{
    accent=!accent
    appear()
    hint(accent?'Accent on · Tap a pad to add a stronger note.':'Accent off · Tap a pad to paint a normal note.')
  }
  get('undo').onclick=()=>{
    const previous=history.pop()
    if(previous){commit(previous.song,{save:false,example:previous.demo});hint('Last edit undone.')}
  }
  function stop(pause){
    audio.stop(pause)
    appear()
    request()
  }
  get('run').onclick=()=>{
    if(audio.playing())stop(true)
    else if(audio.run(mix())){
      appear()
      request()
      hint(audio.muted()?'Monitor muted · Tap the speaker to listen.':'Keep editing while the loop plays.')
    }
  }
  get('stop').onclick=()=>{stop(false);hint('Back at the first step.')}
  get('speaker').onclick=()=>{
    audio.mute(!audio.muted())
    appear()
    hint(audio.muted()?'Monitor off. Lane mutes still control the WAV.':'Monitor on.')
  }
  get('download').onclick=()=>{
    if(file)URL.revokeObjectURL(file)
    const bytes=waveFile(mix())
    file=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}))
    const link=document.createElement('a')
    link.href=file
    link.download='Patchbay-'+song.tempo+'bpm.wav'
    root.append(link)
    link.click()
    link.remove()
    hint('One bar · Stereo WAV · '+song.tempo+' BPM')
  }
  function idle(){if(document.hidden)stop(true)}
  document.addEventListener('visibilitychange',idle)
  const shortcuts={KeyM:'speaker',KeyS:'stop',KeyX:'accent'}
  root.onkeydown=e=>{
    if(e.repeat||e.altKey||e.target.matches('select'))return
    if(e.metaKey||e.ctrlKey){
      if(e.code!=='KeyZ')return
      get('undo').click()
    }else if(e.code==='Space'&&!e.target.matches('button:focus-visible'))get('run').click()
    else if(/^Digit[1-8]$/.test(e.code))note(+e.code.slice(-1))
    else if(Object.hasOwn(shortcuts,e.code))get(shortcuts[e.code]).click()
    else return
    e.preventDefault()
  }
  hint(help)
  appear()
  request()
  root.focus({preventScroll:true})
  return ()=>{
    dead=true
    cancelAnimationFrame(frame)
    audio.dispose()
    jacks.dispose()
    if(file)URL.revokeObjectURL(file)
    document.removeEventListener('visibilitychange',idle)
    root.remove()
  }
}

function paintScope(canvas,wave){
  const c=canvas.getContext('2d'),{width:w,height:h}=canvas
  c.clearRect(0,0,w,h)
  for(let x=0;x<w;x+=3){
    const a=Math.floor(x*wave.length/w),b=Math.min(wave.length,Math.floor((x+3)*wave.length/w))
    let peak=0
    for(let i=a;i<b;i++)peak=Math.max(peak,Math.abs(wave.left[i]),Math.abs(wave.right[i]))
    const y=cap(peak*1.14,.018,1)*h*.49
    c.fillStyle=x%(w/4)<25?'#daff9e':'#71f9c5'
    c.fillRect(x,h*.5-y,2,y*2)
  }
}
