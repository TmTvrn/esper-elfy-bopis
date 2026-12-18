const $=id=>document.getElementById(id)
const index=$('data')
const {toys,films}=JSON.parse(index.textContent)
index.remove()
const video=$('movie'),shelf=$('choices'),home=$('home'),room=$('room'),viewer=$('viewer')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const tiles=[]
const library=$('library')
let at=0,mode='browse',movieChosen=!reduced.matches,paused=reduced.matches
const unavailable=new Set()
let loaded
const canPlay=()=>Object.hasOwn(films,toys[at].id)&&!unavailable.has(toys[at].id)
const wantsFilm=()=>canPlay()&&mode==='browse'&&!library.open&&movieChosen
const image=entry=>entry.title+' on the Wonder Wheel shop floor'
const stories={
  marquee:'SipZip catches five drops of rain in a blue visor and winks.',
  boatyard:'Blueberry Current opens its carton and sails between the flags.',
  moonmilk:'Little Dipper pours a shake. Five stars rise from the paper sleeve and form a constellation.'
}
const performanceLabels=['Play film','Pause film']

function showPause(){
  const playing=!video.paused
  $('pause').setAttribute('aria-label',performanceLabels[+playing])
  $('pause').className=playing?'':'stopped'
}
function projection(){
  const enabled=wantsFilm()
  $('pause').hidden=video.hidden=!enabled
  $('alternate').hidden=!canPlay()
  if(enabled&&loaded!==toys[at].id){
    loaded=toys[at].id
    video.setAttribute('aria-label',stories[loaded])
    video.src=films[loaded]
  }
  $('alternate').textContent=enabled?'See the aisle':'Watch the film'
  if(enabled&&!paused&&!document.hidden){
    video.play().catch(()=>{if(wantsFilm())showPause()})
  }else video.pause()
  showPause()
}
video.onplay=video.onpause=showPause
video.onerror=()=>{unavailable.add(loaded);projection()}
$('alternate').onclick=()=>{
  movieChosen=!movieChosen
  if(movieChosen)paused=false
  projection()
}
$('pause').onclick=()=>{paused=!video.paused;projection()}
document.addEventListener('visibilitychange',projection)
reduced.addEventListener('change',()=>{
  if(reduced.matches){paused=true;projection()}
})

function select(i,focus=false){
  const before=at
  at=(i+toys.length)%toys.length
  if(at!==before)movieChosen=!reduced.matches
  const info=toys[at]
  document.documentElement.style.setProperty('--accent',info.accent)
  $('number').textContent=String(at+1).padStart(2,'0')
  $('title').textContent=info.title
  $('title').classList.toggle('long',info.title.length>11)
  $('subtitle').textContent=info.subtitle
  $('detail').textContent=info.detail
  $('open').firstElementChild.textContent=info.button
  $('still').alt=image(info)
  $('still').src=info.photo
  tiles.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===at)))
  const tile=tiles[at]
  if(focus)tile.focus({preventScroll:true})
  // Keep touch selection visible without moving the main page vertically.
  const {left,right}=tile.getBoundingClientRect()
  const bounds=shelf.getBoundingClientRect()
  if(shelf.scrollWidth>shelf.clientWidth&&(right>bounds.right-8||left<bounds.left+8))
    shelf.scrollTo({left:shelf.scrollLeft+left-bounds.left-(bounds.width-tile.clientWidth)/2,
      behavior:reduced.matches?'instant':'smooth'})
  projection()
}
function leave(){
  if(mode==='browse')return
  mode='browse'
  viewer.replaceChildren()
  room.hidden=true
  home.hidden=false
  select(at)
  $('open').focus({preventScroll:true})
}
function openToy(){
  mode='play'
  projection()
  home.hidden=true
  room.hidden=false
  const {title,app}=toys[at]
  $('active').textContent=title
  const frame=document.createElement('iframe')
  frame.title=title
  frame.addEventListener('load',()=>{
    // The exhibits are all trusted, local builds. An inner demo
    // may consume Escape to dismiss a portrait, carton or detail view.
    if(!frame.isConnected)return
    const inner=frame.contentWindow
    inner.addEventListener('keydown',e=>{
      if(e.key!=='Escape'||e.repeat)return
      const doc=inner.document
      if(doc.body.dataset.mode==='box'||doc.querySelector('dialog[open]'))return
      // A microtask can run between the capturing Window listener and
      // the toy's own handler. Let that handler consume Escape first.
      setTimeout(()=>{if(!e.defaultPrevented&&frame.isConnected)leave()},0)
    },true)
    inner.focus()
  })
  frame.srcdoc=app
  viewer.replaceChildren(frame)
}
function advance(by){
  select(at+by)
  if(mode==='play')openToy()
}
$('leave').onclick=leave
$('open').onclick=openToy
for(const button of document.querySelectorAll('[data-step]'))
  button.onclick=()=>advance(Number(button.dataset.step))

for(const [i,entry] of toys.entries()){
  const tile=document.createElement('button')
  const thumb=new Image()
  thumb.src=entry.photo
  thumb.alt=''
  tile.append(thumb,document.createTextNode(entry.title))
  tile.onclick=()=>{
    if(at===i)openToy()
    else select(i)
  }
  tiles.push(tile)
  shelf.append(tile)
  const card=document.createElement('button')
  const label=document.createElement('strong')
  label.textContent=entry.title
  const info=document.createElement('span')
  info.textContent=entry.subtitle
  card.style.setProperty('--tint',entry.accent)
  card.append(thumb.cloneNode(),label,info)
  card.onclick=()=>{
    select(i)
    library.close()
    openToy()
  }
  $('menu').append(card)
}
$('all').textContent='All '+toys.length
$('all').onclick=()=>{
  library.showModal()
  projection()
  const current=$('menu').children[at]
  current.focus({preventScroll:true})
  current.scrollIntoView({block:'nearest'})
}
$('dismiss').onclick=()=>library.close()
library.onclose=projection
addEventListener('keydown',e=>{
  if(library.open)return
  if(e.ctrlKey||e.metaKey||e.altKey)return
  if(e.key==='Escape')leave()
  if(mode==='play')return
  const keys={ArrowLeft:at-1,ArrowRight:at+1,Home:0,End:toys.length-1}
  if(Object.hasOwn(keys,e.key)){
    e.preventDefault()
    select(keys[e.key],true)
  }
})
// Bookmarks can open a particular exhibit's cover in the private file.
const bookmark=()=>Math.max(0,toys.findIndex(t=>t.id===location.hash.slice(1)))
select(bookmark())
addEventListener('hashchange',()=>{leave();select(bookmark())})
