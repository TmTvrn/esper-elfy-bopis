import {reader} from './finders-lens.js'
import {hunt,firstPage,hit,width,height} from './finders-pages.js'

const number=i=>String(i+1).padStart(2,'0')
const prints={
  'basalt-lock':new URL('../prints/vendors/finders/basalt-lock.webp',import.meta.url).href,
  'coil-tide':new URL('../prints/vendors/finders/coil-tide.webp',import.meta.url).href,
  'ember-run':new URL('../prints/vendors/finders/ember-run.webp',import.meta.url).href,
  'glass-waltz':new URL('../prints/vendors/finders/glass-waltz.webp',import.meta.url).href,
  'jelly-parade':new URL('../prints/vendors/finders/jelly-parade.webp',import.meta.url).href,
  'lint-lift':new URL('../prints/vendors/finders/lint-lift.webp',import.meta.url).href,
  'night-sweep':new URL('../prints/vendors/finders/night-sweep.webp',import.meta.url).href,
  'rain-vault':new URL('../prints/vendors/finders/rain-vault.webp',import.meta.url).href,
  'riftwick':new URL('../prints/vendors/finders/riftwick.webp',import.meta.url).href,
  'tokens':new URL('../prints/vendors/finders/tokens.webp',import.meta.url).href,
  'turn-gate':new URL('../prints/vendors/finders/turn-gate.webp',import.meta.url).href
}
const tones=[0,4,7,9,12,16,14,17,19]
const imageRef=(n,p)=>{n.style.backgroundPosition=(p.i%3)*50+'% '+Math.floor(p.i/3)*50+'%'}
const create=(host,code)=>{
  const doc=document.createElement('div')
  doc.className='ff'
  doc.innerHTML=code
  host.replaceChildren(doc)
  return doc
}

export function mountFinders(host,{
  index,found=[],returnLabel='Return to shelf',reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,
  leave=()=>{},finished=()=>{},sound=()=>{}
}={}){
  const stamps=new Set(found.filter(i=>Number.isInteger(i)&&hunt[i]))
  let active=firstPage(index,stamps),level=0,dead=false,off=false,loading=false,misses=0,prize=false
  const root=create(host,`
    <header>
      <div class="ff-brand"><b>Finders <i>&amp;</i> Keepers</b><small>Puzzle Palace</small></div>
      <button class="ff-count" aria-label="View collected tokens"></button>
      <button class="ff-back"></button>
    </header>
    <div class="ff-body">
      <div class="ff-main">
        <div class="ff-leaf">
          <canvas width="1344" height="672" tabIndex="0" role="application" aria-label="Search picture"></canvas>
          <span class="ff-wait" role="status"></span>
          <div class="ff-last" hidden><img alt="Riftwick holds a golden key with a star-shaped bow."></div>
        </div>
      </div>
      <aside>
        <div class="ff-place"><button class="ff-prev" aria-label="Previous page">‹</button><span></span><button class="ff-next" aria-label="Next page">›</button></div>
        <h2></h2>
        <div class="ff-job"><div class="ff-picture"></div><p></p></div>
        <div class="ff-clues">
          <div role="status" class="ff-clue" aria-live="polite"></div>
          <div class="ff-pair">
            <button class="ff-glass" aria-pressed="true">Lens on</button>
            <button class="ff-help">Hint</button>
          </div>
          <button class="ff-forward" hidden></button>
        </div>
      </aside>
    </div>
    <div class="ff-edition" aria-label="Pages"></div>
    <footer><span class="ff-use">Drag to magnify. Release on the object.</span><span class="ff-keys">Arrows &nbsp; Aim &nbsp; · &nbsp; Enter &nbsp; Choose &nbsp; · &nbsp; H &nbsp; Hint</span></footer>`)
  const find=s=>root.querySelector(s),scene=find('canvas'),note=find('.ff-clue'),label=find('.ff-job p')
  const glass=find('.ff-glass'),help=find('.ff-help'),go=find('.ff-forward')
  const count=find('.ff-count'),artist=find('.ff-picture'),cover=find('.ff-last')
  const rail=find('.ff-edition'),pageName=find('.ff-place span'),back=find('.ff-back')
  const title=find('h2'),wait=find('.ff-wait'),directions=find('.ff-use')
  const total=hunt.length
  const complete=()=>stamps.size===total
  root.style.setProperty('--keepsakes','url("'+prints.tokens+'")')
  back.textContent=returnLabel
  back.onclick=leave
  const say=s=>{note.textContent=s}
  const readerUI=reader(scene,{select,cue,changed(x,y){
    if(!stamps.has(active)&&level){
      say('Lens at '+Math.round(x/width*100)+'% across and '+Math.round(y/height*100)+'% down.')
    }
  }})
  const buttons=hunt.map(p=>{
    const b=document.createElement('button')
    b.type='button'
    b.innerHTML='<span></span><strong></strong>'
    b.title=p.title
    imageRef(b.firstChild,p)
    rail.append(b)
    b.onclick=()=>open(p.i)
    return b
  })
  function refresh(){
    buttons.forEach((b,i)=>{
      const p=hunt[i],done=stamps.has(i)
      b.setAttribute('aria-current',String(i===active&&!prize))
      b.classList.toggle('collected',done)
      b.lastChild.textContent=done?p.letter:number(i)
      b.setAttribute('aria-label',p.title+(done?' • '+p.letter+' collected':' • unsolved'))
    })
    count.textContent=complete()?'★  Bonus':stamps.size+' / '+total
    count.disabled=!complete()
    count.setAttribute('aria-label',complete()?'View the bonus page':stamps.size+' of '+total+' tokens found')
    count.classList.toggle('available',complete())
  }
  function pageData(p,done){
    title.textContent=p.title
    pageName.textContent='Page '+number(p.i)
    imageRef(artist,p)
    label.textContent=done?p.prize+'  ·  '+p.letter:p.ask
    glass.hidden=help.hidden=done
    go.hidden=!done
    go.textContent=complete()?'Open the bonus page':'Next picture →'
    artist.classList.toggle('collected',done)
    scene.setAttribute('aria-label',p.title+'. '+(done?p.story:p.ask+' Arrow keys aim, Enter chooses, H gives a hint.'))
    directions.textContent=done?'The letter is stamped on your token.':'Drag to magnify. Release on the object.'
    if(done)readerUI.solved()
    say(done?p.story:'')
    refresh()
  }
  function select(x,y,displayWidth){
    if(stamps.has(active)||prize||loading)return
    const p=hunt[active]
    if(!hit(p,x,y,displayWidth)){
      misses++
      sound([[-8,0,.08,.071,850]])
      if(level===0)say(misses===1?'Try another spot.':misses%2?'Press Hint for a landmark.':'Look for the shape on the token.')
      else if(level===3)assist()
      if(!reduced)artist.animate([{transform:'rotate(-6deg)'},{transform:'rotate(6deg)'},{transform:'none'}],{duration:280})
      return
    }
    stamps.add(active)
    pageData(p,true)
    if(!reduced)buttons[active].animate([{transform:'translateY(-14px)'},{transform:'none'}],{duration:440,easing:'ease-out'})
    sound((complete()?[0,4,7,12,19,24]:[0,4,7]).map((a,n)=>[a+(complete()?0:tones[active]),.085*n,.27,.16,1480]))
    finished({index:active,found:[...stamps],complete:complete()})
    if(document.activeElement===scene)go.focus({preventScroll:true})
  }
  function assist(){
    readerUI.hint(true)
    const [x,y]=hunt[active].rect
    say('Inside the gold circle, '+Math.round(x/width*100)+'% across and '+Math.round(y/height*100)+'% down.')
  }
  function cue(){
    if(loading||stamps.has(active)||prize)return
    level=Math.min(3,level+1)
    const p=hunt[active]
    if(level===3)assist()
    else say(level===1?p.hint:p.closer)
    help.textContent=['Hint','Closer','Circle it','Location'][level]
  }
  help.onclick=cue
  glass.onclick=()=>{
    off=!off
    glass.setAttribute('aria-pressed',String(!off))
    glass.textContent=off?'Lens off':'Lens on'
    readerUI.zoom(!off)
  }
  readerUI.zoom(true)
  let request=0
  function open(i){
    const p=hunt[i]
    const serial=++request
    active=i
    level=misses=0
    loading=true
    prize=false
    help.textContent='Hint'
    cover.hidden=true
    scene.hidden=false
    scene.tabIndex=0
    wait.hidden=false
    wait.textContent='Opening page '+number(i)+'…'
    readerUI.page(p,null)
    pageData(p,stamps.has(i))
    const next=new Image()
    next.onload=()=>{
      if(dead||serial!==request)return
      wait.hidden=true
      loading=false
      readerUI.page(p,next)
      if(stamps.has(i))readerUI.solved()
    }
    next.onerror=()=>{
      if(dead||serial!==request)return
      wait.textContent='Page unavailable. Choose the token below to retry.'
    }
    next.src=prints[p.place]
  }
  const nextPage=()=>{
    for(let j=1;j<=total;j++){
      const i=(active+j)%total
      if(!stamps.has(i))return i
    }
    return (active+1)%total
  }
  function celebrate(){
    if(!complete())return
    request++
    prize=true
    scene.hidden=wait.hidden=true
    cover.hidden=false
    cover.firstChild.src=prints.riftwick
    pageName.textContent='Bonus'
    title.textContent='Starstone'
    label.textContent='You found the name of Riftwick’s key.'
    say('Look for four amber panes in the slate passage. Their keeper can open a door the size of a mountain.')
    directions.textContent='All nine treasures found'
    glass.hidden=help.hidden=true
    go.hidden=false
    go.textContent='Read from the start'
    imageRef(artist,hunt[4])
    refresh()
    go.focus({preventScroll:true})
  }
  count.onclick=celebrate
  go.onclick=()=>{
    if(!prize&&complete())return celebrate()
    open(prize?0:nextPage())
    scene.focus({preventScroll:true})
  }
  find('.ff-prev').onclick=()=>open((active+total-1)%total)
  find('.ff-next').onclick=()=>open((active+1)%total)
  open(active)
  scene.focus({preventScroll:true})
  return ()=>{dead=true;readerUI.dispose();root.remove()}
}
