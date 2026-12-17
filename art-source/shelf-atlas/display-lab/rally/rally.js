// The self-contained edition and the local lab share the same puzzles.
const el=id=>document.getElementById(id)
const portable=document.documentElement.hasAttribute('data-portable')||location.protocol==='file:'
const saveKey='bopis.rally.1'
const book=el('passport')
const zoom=el('closeup')
const idForKey=key=>rounds.findIndex(r=>r.key===key)
const serial=i=>String(i+1).padStart(2,'0')
const hashIndex=()=>Math.max(0,idForKey(location.hash.slice(1)))
let at=hashIndex()
let stamps=new Set()
try{
  const saved=JSON.parse(localStorage.getItem(saveKey))
  if(Array.isArray(saved))stamps=new Set(saved.filter(key=>idForKey(key)>=0))
}catch{ /* offline play still works without saved progress */ }
function save(){
  try{localStorage.setItem(saveKey,JSON.stringify([...stamps]))}catch{}
}
function button(parent,title,fn){
  const node=document.createElement('button')
  node.type='button'
  node.textContent=title
  node.onclick=fn
  parent.append(node)
  return node
}
function go(i){
  if(book.open)book.close()
  if(at!==i)location.hash=rounds[i].key
  else readPage(true)
}
window.addEventListener('hashchange',()=>readPage(true))
function step(){
  if(stamps.size===rounds.length)return showBook()
  for(let j=1;j<=rounds.length;j++){
    const i=(at+j)%rounds.length
    if(!stamps.has(rounds[i].key))return go(i)
  }
}
function focusCard(i){
  const c=rounds[at].cards[i]
  zoom.querySelector('img').src=c.src
  zoom.querySelector('img').alt=c.name
  zoom.querySelector('strong').textContent=c.name
  zoom.showModal()
}
for(const dlg of [zoom,book])dlg.addEventListener('click',event=>{
  if(event.target===dlg && !dlg.matches(':hover'))dlg.close()
})
function update(){
  const r=rounds[at],earned=stamps.has(r.key)
  el('score').textContent=stamps.size+' / '+rounds.length
  el('next').textContent=stamps.size===rounds.length?'Get souvenir →':earned?'Next clue →':'Skip for now →'
  el('trail').querySelectorAll('button').forEach((b,i)=>{
    const has=stamps.has(rounds[i].key)
    b.classList.toggle('won',has)
    b.setAttribute('aria-current',String(i===at))
    b.title=rounds[i].stop+(has?' · Stamped':'')
    b.setAttribute('aria-label',serial(i)+' '+b.title)
  })
  document.querySelector('article').classList.toggle('solved',earned)
  if(!earned)return
  const win=el('picks').children[r.right]
  win.classList.add('win')
  el('reply').textContent='✦  Stamp earned!  '+r.answer
  el('picks').querySelectorAll('.pick').forEach(b=>b.disabled=true)
}
function choose(i){
  const r=rounds[at],card=el('picks').children[i]
  if(stamps.has(r.key))return
  if(i===r.right){
    stamps.add(r.key)
    save()
    update()
    el('next').focus({preventScroll:true})
  }else{
    card.classList.add('miss')
    card.querySelector('.pick').disabled=true
    el('reply').textContent='Keep looking. Try the magnifier for a closer view.'
    el('picks').querySelector('.pick:enabled')?.focus({preventScroll:true})
  }
}
function readPage(focus=false){
  at=hashIndex()
  const r=rounds[at]
  document.documentElement.style.setProperty('--accent',r.color)
  el('number').textContent='STOP '+serial(at)
  el('place').textContent=r.stop
  el('question').textContent=r.question
  el('reply').textContent='Choose a card or press 1, 2 or 3.'
  el('hint').textContent=r.hint
  if(!portable)el('visit').href='../floor/?visit='+r.key+'&rally=1'
  el('picks').replaceChildren()
  for(const [i,c] of r.cards.entries()){
    const card=document.createElement('div')
    const pick=button(card,'',()=>choose(i))
    pick.className='pick'
    const img=document.createElement('img')
    img.src=c.src
    img.alt=''
    const name=document.createElement('strong')
    name.textContent=c.name
    const n=document.createElement('span')
    n.textContent=i+1
    pick.append(img,n,name)
    const lens=button(card,'',()=>focusCard(i))
    lens.className='lens'
    lens.setAttribute('aria-label','Enlarge '+c.name)
    el('picks').append(card)
  }
  update()
  if(focus)el('question').focus({preventScroll:true})
}
function showBook(){
  const full=stamps.size===rounds.length
  el('seals').replaceChildren()
  for(const [i,r] of rounds.entries()){
    const b=button(el('seals'),'',()=>go(i))
    const has=stamps.has(r.key)
    b.style.setProperty('--ink',r.color)
    if(has){
      const img=document.createElement('img')
      img.src=r.cards[r.right].src
      img.alt=''
      b.append(img)
    }
    const name=document.createElement('span')
    name.textContent=(has?'✦  ':serial(i)+'  ')+r.stop
    b.append(name)
    b.setAttribute('aria-label',r.stop+(has?', stamped':', still to find'))
  }
  book.querySelector('h2').textContent=full?'Keeper of the Wheel':stamps.size+' of '+rounds.length+' stamps'
  el('keepsake').textContent=full?'Your souvenir sheet is complete. Print it to keep your fourteen finds.':'Choose a stop to return to its clue.'
  el('again').hidden=!full
  if(!book.open)book.showModal()
}
rounds.forEach((r,i)=>{
  const b=button(el('trail'),serial(i),()=>go(i))
  b.style.setProperty('--ink',r.color)
})
el('again').onclick=()=>{
  if(!confirm('Start a new rally and clear these stamps?'))return
  stamps.clear()
  save()
  go(0)
}
el('next').onclick=step
el('book').onclick=showBook
el('print').onclick=()=>window.print()
document.querySelector('aside').hidden=portable
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||zoom.open||book.open)return
  if(['1','2','3'].includes(e.key))choose(Number(e.key)-1)
  if(e.key==='ArrowRight')go((at+1)%rounds.length)
  if(e.key==='ArrowLeft')go((at+rounds.length-1)%rounds.length)
})
readPage()
