import {worlds,findWorld} from './keepsake-stories.js'

const medals=new URL('../prints/vendors/keepsakes.webp',import.meta.url).href
const panoramas=new URL('../prints/vendors/keepsake-scenes.webp',import.meta.url).href
const n=x=>String(x).padStart(2,'0')
const pos=i=>(i%3*50)+'% '+(Math.floor(i/3)*50)+'%'
const notes=worlds.map(w=>w.item.note)

export function mountBook(host,{album,slug,available,travel,leave,reduced,sound,table=false}){
  const page=document.createElement('div')
  page.className='kb'
  page.style.setProperty('--medals','url("'+medals+'")')
  page.style.setProperty('--views','url("'+panoramas+'")')
  page.innerHTML=`
    <div class="kb-top">
      <b>Wonder Wheel</b><span class="kb-stats" role="status"></span>
      <button class="kb-close">${table?'Sound off':'Back to store'}</button>
    </div>
    <div class="kb-bind">
      <div class="kb-paper">
        <div class="kb-enamel">Nine Worlds</div>
        <div class="kb-scene" role="img"></div>
        <div class="kb-folio">
          <button class="kb-prev" aria-label="Previous souvenir">‹</button>
          <strong class="kb-world"></strong>
          <button class="kb-next" aria-label="Next souvenir">›</button>
        </div>
        <div class="kb-text" aria-live="polite"><h2></h2><p></p></div>
        <button class="kb-action"></button>
      </div>
      <div class="kb-cabinet">
        <div class="kb-title">Enamel collection</div>
        <div class="kb-tray"></div>
        <span class="kb-bottom"></span>
      </div>
    </div>
  `
  host.replaceChildren(page)
  const pick=k=>page.querySelector('.kb-'+k)
  const close=pick('close'),action=pick('action'),caption=pick('text'),scene=pick('scene')
  close.onclick=leave
  const slots=worlds.map(({item},i)=>{
    const button=document.createElement('button')
    button.setAttribute('type','button')
    button.innerHTML='<span class="kb-pocket"><span></span></span><span class="kb-name"></span>'
    button.firstChild.firstChild.style.backgroundPosition=pos(i)
    button.onclick=()=>select(i)
    pick('tray').append(button)
    return button
  })
  let index=0,matching=false,message=''
  function tune(i,win=false){
    const seq=win?notes:[notes[i]]
    sound(seq.map((note,j)=>[note,j*.122,.29,.19,1670]))
  }
  function star(){
    if(!reduced)slots[index].firstChild.animate([
      {transform:'translateY(-15%) scale(.72) rotateY(-90deg)'},
      {transform:'translateY(5%) scale(1.13) rotateY(24deg)',offset:.74},
      {transform:'none'}
    ],{duration:530,easing:'ease-out'})
  }
  function draw(){
    const {item,title,story,where}=worlds[index],claimed=album.has(item.slug)
    const next=album.next(item.slug)
    const numbered=n(item.lane)
    pick('stats').textContent=album.finished?'✦  Complete set':album.count+' / '+worlds.length+' collected'
    pick('world').textContent=matching?'World '+n(album.count+1):numbered+'   ·   '+item.place
    scene.style.backgroundPosition=pos(index)
    scene.setAttribute('aria-label',matching?item.hint:title)
    caption.firstChild.textContent=matching?'Which medal belongs here?':title
    caption.lastChild.textContent=matching?(message||item.hint+'. Choose the matching piece in the tray.'):claimed?story:where
    slots.forEach((b,i)=>{
      const t=worlds[i].item,done=album.has(t.slug)
      b.setAttribute('aria-pressed',String(!matching&&i===index))
      b.setAttribute('aria-label',n(t.lane)+' '+t.name+(done?', collected':', missing'))
      b.classList.toggle('filled',done)
      b.classList.toggle('choice',matching&&!done)
      b.disabled=table&&(matching?done:!done)
      b.lastChild.textContent=done||matching?t.name:n(t.lane)+' · '+t.place
    })
    pick('bottom').textContent=matching?'Choose a design · Keys 1–9':album.finished?'All nine stamps · Play the chime':table?'Choose a medal to read its story':'Select a space to find its press'
    pick('prev').hidden=pick('next').hidden=matching
    action.hidden=false
    if(album.finished){
      action.textContent='Play the nine notes'
      action.onclick=()=>tune(index,true)
    }else if(table){
      action.hidden=matching
      action.textContent='Next world →'
      action.onclick=advance
    }else{
      const to=claimed?next.item:item
      const can=available(to.slug)
      action.hidden=!can&&claimed
      action.textContent=can?'Visit '+to.place+' →':'Next press'
      action.onclick=()=>{
        if(available(to.slug)){leave();travel(to.slug)}
        else{index=next.item.lane-1;draw()}
      }
    }
  }
  // The table edition takes the medals out and lets the player find
  // their scenes in a new order. The store always uses its real levers.
  const order=[5,2,8,1,6,0,3,7,4]
  function advance(){
    if(album.finished)return
    index=order.find(i=>!album.has(worlds[i].item.slug))
    matching=true
    message=''
    draw()
    slots.find(b=>!b.disabled)?.focus({preventScroll:true})
  }
  function select(i){
    if(table&&!matching&&!album.has(worlds[i].item.slug))return
    if(matching){
      if(album.has(worlds[i].item.slug))return
      if(index!==i){
        sound([[-6,0,.09,.08,580]])
        message='Try another piece. Look for '+worlds[index].item.hint.toLocaleLowerCase()+'.'
        draw()
        return
      }
      album.stamp(worlds[i].item.slug)
      matching=false
      message=''
      star()
      if(!album.finished)requestAnimationFrame(()=>action.focus({preventScroll:true}))
    }
    index=i
    draw()
    tune(i,album.finished)
  }
  const step=d=>{
    if(matching)return
    let i=index
    for(let k=0;k<worlds.length;k++){
      i=(i+d+worlds.length)%worlds.length
      if(!table||album.has(worlds[i].item.slug)){select(i);break}
    }
  }
  pick('prev').onclick=()=>step(-1)
  pick('next').onclick=()=>step(1)
  function keys(e){
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')step(e.key==='ArrowLeft'?-1:1)
    else if(/^[1-9]$/.test(e.key))select(Number(e.key)-1)
    else return
    e.preventDefault()
  }
  const keyboard=table?document:page
  keyboard.addEventListener('keydown',keys)
  if(table)advance()
  else{
    index=worlds.indexOf(findWorld(slug))
    draw()
    if(album.has(slug))star()
  }
  close.focus({preventScroll:true})
  return ()=>{keyboard.removeEventListener('keydown',keys);page.remove()}
}
