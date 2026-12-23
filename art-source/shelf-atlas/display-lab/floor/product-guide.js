import {PLAYER} from '../../../../archive/gray-store/src/game/player-state.js'
import {featureStops} from './features.js'
import {shopTarget} from './shop.js'
import {levels,levelOf} from './levels.js'
import {guideSearch,guideTickets,ticketOrder} from './guide-topics.js'

// Match an existing visit by what its crosshair actually hits. Several
// Splashworks shelves share an origin, so distance alone is ambiguous.
// A new bank can also supply its stop directly when registering.
export function guideIndex({banks,stops,catalog,cart}){
  const grouped=new Map(),seen=new Set(),tills=[]
  const bill=cart.ticket()
  const quantities=new Map(bill.lines.map(line=>[line.id,line.quantity]))
  for(const bank of banks){
    const stop=stops.get(bank)??Object.values(featureStops)
      .find(place=>shopTarget([bank],{y:0,...place},PLAYER.eyeHeight))
    if(!stop)continue
    for(const slot of bank.slots){
      // Multiple pressure points on one lever share a guide entry.
      if(slot.hideInGuide)continue
      if(slot.till){
        if(bill.count)tills.push({bank,slot,stop,name:slot.till})
        continue
      }
      if(!slot.demo&&(!slot.id||seen.has(slot.id)))continue
      const row={bank,slot,stop,demo:!!slot.demo}
      if(slot.demo)row.name=slot.label
      else{
        const {id}=slot
        const {name,price,label='',keywords=''}=catalog.get(id)
        row.keywords=label+' '+keywords
        seen.add(id)
        Object.assign(row,{id,name,price,left:cart.available(id),held:quantities.get(id)??0})
      }
      if(!grouped.has(stop))grouped.set(stop,[])
      grouped.get(stop).push(row)
    }
  }
  return {bill,tills,groups:Array.from(grouped,([stop,rows])=>({stop,rows}))}
}

// The visitor stands at the ordinary tour stop. Aim at the center of
// the selected facing at the current eye height, without taking the item.
export function guideAim({bank,slot,stop},eye){
  const c=Math.cos(bank.yaw),s=Math.sin(bank.yaw)
  const dx=stop.x-(bank.x+c*slot.u+s*bank.front)
  const dz=stop.z-(bank.z-s*slot.u+c*bank.front)
  const rise=(bank.y??0)+slot.h-(stop.y??0)-eye
  return {yaw:Math.atan2(dx,dz),pitch:Math.atan2(rise,Math.hypot(dx,dz))}
}

// The slot itself stays registered while a demo changes its prompt.
const identity=row=>row.id??row.slot

export function guideMatches(groups,query,filter,{floor,saved}={}){
  const match=guideSearch(query)
  const found=groups.filter(({stop})=>floor==null||levelOf(stop)===floor)
    .map(({stop,rows})=>({stop,rows:rows.filter(row=>{
      if(filter==='demo'&&!row.demo||filter==='stock'&&row.demo||filter==='held'&&!row.held)return false
      return (!saved||saved.has(identity(row)))&&match(row,stop)
    })})).filter(group=>group.rows.length)
  const order=ticketOrder(query)
  return order?found.sort(order):found
}

function make(parent,tag,text){
  const el=document.createElement(tag)
  if(text!=null)el.textContent=text
  parent.append(el)
  return el
}

const shortLevel=level=>level.mark+' '+level.name.replace(/^The /,'')
const starIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-linejoin="round" stroke-width="1.8" d="m12 2 3 6.5 7 .8-5.2 4.9 1.4 7L12 18l-6.2 3.2 1.4-7L2 9.3l7-.8Z"/></svg>'

export function productGuide({pointer,shop,visit,bus}){
  const saved=new Set()
  bus?.on('start',()=>saved.clear())
  const css=make(document.head,'link')
  css.rel='stylesheet'
  css.href=new URL('product-guide.css',import.meta.url)
  const dialog=make(document.body,'dialog')
  dialog.id='product-guide'
  dialog.setAttribute('aria-labelledby','guide-title')
  dialog.innerHTML=
    '<header><svg aria-hidden="true" viewBox="0 0 48 48" stroke-width="2" stroke-linejoin="round">'+
    '<path fill="#93f5de" stroke="#20193b" d="M3 14l14-5 14 6 14-5v27l-14 5-14-6-14 5Z"/>'+
    '<path fill="#35b9b8" d="M17 10l14 6v25l-14-6Z"/>'+
    '<path fill="none" stroke="#20193b" stroke-dasharray="3 2" d="M7 31q5-12 12-5t12 4l6-6"/>'+
    '<path fill="#ffcf59" stroke="#20193b" d="M35 2l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z"/>'+
    '<circle cx="8" cy="31" r="3" fill="#ff659b" stroke="#20193b"/></svg>'+
    '<div><h2 id="guide-title">Shop guide</h2><div role="status"></div></div>'+
    '<button class="guide-stars" aria-pressed="false">'+starIcon+'<b></b></button>'+
    '<button class="guide-close" aria-label="Close guide">×</button></header>'+
    '<div class="guide-tools" role="search">'+
    '<input type="search" aria-label="Find a product or aisle" placeholder="Search aisles" autocomplete="off">'+
    '<select aria-label="Show"><option value="">All</option><option value="stock">Products</option>'+
    '<option value="demo">Free demos</option><option value="held">In basket</option></select></div>'+
    '<div class="guide-list" role="region" aria-label="Aisles">'+
    '<div class="guide-topics" role="group" aria-label="Browse by topic"></div>'+
    '<div class="guide-floors" role="group" aria-label="Browse by floor">'+
    '<button class="guide-reset" aria-label="All aisles">← All</button></div>'+
    '<div class="guide-results"></div></div>'+
    '<footer><span></span><button class="guide-back">← Return</button>'+
    '<button class="guide-lucky">✦ Surprise me <b>Free</b></button>'+
    '<div class="guide-tills" role="group" aria-labelledby="guide-total"><b id="guide-total"></b><div></div></div></footer>'
  const find=key=>dialog.querySelector(key)
  const input=find('input'),filter=find('select'),list=find('.guide-list')
  const close=find('.guide-close'),back=find('.guide-back'),tills=find('.guide-tills'),hint=find('footer span')
  const stars=find('.guide-stars'),lucky=find('.guide-lucky'),results=find('.guide-results')
  const topics=find('.guide-topics'),floors=find('.guide-floors'),reset=find('.guide-reset')
  const firstRow=()=>results.querySelector('button')
  let groups,floor,here,starred
  for(const [name,color,art] of guideTickets){
    const button=make(topics,'button')
    button.style.setProperty('--ticket',color)
    button.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round">'+art+'</svg>'+name
    button.onclick=()=>{
      input.value=name
      if(name==='Stamps'&&!filter.value)filter.value='demo'
      render()
      firstRow()?.focus({preventScroll:true})
    }
  }
  const stops=levels.map((level,i)=>{
    const button=make(floors,'button',shortLevel(level))
    button.style.setProperty('--level',level.light)
    make(button,'small','You’re here')
    button.onclick=()=>{
      floor=floor===i?undefined:i
      render()
    }
    return button
  })
  function showAll(){
    input.value=filter.value=''
    floor=undefined
    starred=false
    render()
    const first=pointer.mode==='touch'?close:input
    first.focus({preventScroll:true})
  }
  reset.onclick=showAll
  stars.onclick=()=>{
    starred=!starred
    input.value=filter.value=''
    floor=undefined
    render()
  }
  function leave(target){
    dialog.close()
    if(target)visit(target)
    pointer.capture()
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();leave()})
  dialog.addEventListener('keydown',e=>{
    // No game shortcuts while searching. Escape always resumes the visit.
    e.stopPropagation()
    if(e.isComposing)return
    if(e.key==='Escape'){
      e.preventDefault()
      leave()
    }else if(e.target===input&&e.key==='Enter'){
      e.preventDefault()
      firstRow()?.click()
    }else if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key.startsWith('Arrow')){
      if(e.target===input&&e.key==='ArrowDown'){
        e.preventDefault()
        const next=topics.hidden?firstRow():topics.firstChild
        next?.focus()
      }else if(list.contains(e.target)&&e.target.tagName==='BUTTON'){
        e.preventDefault()
        const next=stepThrough(list,e.target,e.key)
        const up=e.key==='ArrowUp'||e.key==='ArrowLeft'
        const edge=up?input:back.hidden?close:back
        const destination=next??edge
        destination.focus()
      }
    }
  })
  close.onclick=()=>leave()
  back.onclick=()=>leave('back')

  function updateStars(){
    stars.setAttribute('aria-pressed',starred)
    stars.setAttribute('aria-label','Favorites ('+saved.size+')')
    stars.title=starred?'Show all aisles':'Show favorites'
    stars.lastChild.textContent=saved.size||''
  }
  function render(){
    const matches=guideMatches(groups,input.value,filter.value,{floor,saved:starred?saved:null})
    if(here!=null&&!input.value.trim()&&floor==null&&!starred&&filter.value!=='held'){
      matches.sort((a,b)=>Number(levelOf(b.stop)===here)-Number(levelOf(a.stop)===here))
    }
    topics.hidden=!!input.value.trim()||starred||filter.value==='held'
    floors.hidden=!matches.length||starred||filter.value==='held'
    reset.hidden=!topics.hidden
    stops.forEach((button,i)=>{
      button.setAttribute('aria-pressed',i===floor)
      button.lastChild.hidden=i!==here
    })
    updateStars()
    find('#guide-title').textContent=starred?'Favorites':'Shop guide'
    results.replaceChildren()
    let products=0,demos=0
    const trials=[]
    for(const {stop,rows} of matches){
      const section=make(results,'section')
      const title=make(section,'h3')
      const level=levels[levelOf(stop)]
      const badge=make(title,'span',shortLevel(level))
      badge.style.color=level.light
      make(title,'b',stop.name)
      const trial=rows.find(row=>row.demo)
      if(trial)trials.push(trial)
      for(const row of rows){
        const pick=make(section,'div')
        pick.className='guide-pick'
        const item=make(pick,'button')
        item.className=row.demo?'demo':row.left?'stock':'sold'
        const line=make(item,'span')
        make(line,'b',row.name)
        if(row.demo)demos++
        else{
          products++
          const count=row.left?row.left+' left':'Sold out'
          make(line,'span',count+(row.held?'  ·  '+row.held+' in basket':''))
        }
        make(item,'em',row.demo?'Free':'$'+row.price)
        item.onclick=()=>leave(row)
        const star=make(pick,'button')
        const id=identity(row)
        star.className='guide-star'
        star.innerHTML=starIcon
        star.setAttribute('aria-label','Favorite '+row.name)
        star.setAttribute('aria-pressed',saved.has(id))
        star.onclick=()=>{
          if(saved.has(id))saved.delete(id)
          else saved.add(id)
          star.setAttribute('aria-pressed',saved.has(id))
          updateStars()
          if(starred){
            render()
            const next=firstRow()??stars
            next.focus()
          }
        }
      }
    }
    // Draw by stop so an instrument with twenty controls gets one ticket.
    lucky.hidden=!trials.length||!tills.hidden
    lucky.onclick=()=>leave(trials[Math.floor(Math.random()*trials.length)])
    const count=(n,what)=>n+' '+what+(n===1?'':'s')
    find('[role=status]').textContent=[products&&count(products,'product'),demos&&count(demos,products?'demo':'free demo')]
      .filter(Boolean).join('  ·  ')||'No matches'
    if(!matches.length){
      make(results,'p',starred&&!saved.size?'Tap a star beside a toy or demo to save it for this visit.':
        filter.value==='held'&&!shop.count?'Your basket is empty.':'No matches here.')
      make(results,'button','Show all aisles').onclick=showAll
    }
    list.scrollTop=0
  }
  input.oninput=render
  filter.onchange=()=>{
    if(filter.value==='held'){
      input.value=''
      floor=undefined
      starred=false
    }
    render()
  }
  return function open(canReturn,currentFloor,origin){
    const touch=pointer.mode==='touch'
    pointer.release()
    const index=shop.guide()
    groups=index.groups
    input.value=filter.value=''
    floor=undefined
    starred=false
    here=currentFloor
    tills.hidden=!index.bill.count
    render()
    if(index.bill.count){
      find('#guide-total').textContent=index.bill.count+' in basket · $'+index.bill.total+' · Visit a till'
      const choices=find('.guide-tills div')
      choices.replaceChildren()
      const main=make(choices,'button','Star Post')
      main.className='guide-pay'
      main.onclick=()=>leave('checkout')
      for(const till of index.tills)make(choices,'button',till.name).onclick=()=>leave(till)
    }
    back.hidden=!canReturn
    back.textContent='← Return'
    if(canReturn&&origin!=null)make(back,'small',shortLevel(levels[origin]))
    hint.hidden=canReturn||index.bill.count>0
    hint.textContent=touch?'Visit a shelf, then tap the gold button.':'Visit a shelf, then press E to interact.'
    dialog.showModal()
    const first=touch?close:input
    first.focus({preventScroll:true})
  }
}

// Lists change from one to two columns, tickets from three to six.
// Step sideways in reading order or vertically to the nearest column.
function stepThrough(list,target,key){
  const items=[...list.querySelectorAll('button:not(.guide-star)')].filter(el=>el.offsetWidth)
  const at=target.closest('.guide-pick')?.firstChild??target
  const i=items.indexOf(at)
  const d=key==='ArrowUp'||key==='ArrowLeft'?-1:1
  if(key==='ArrowLeft'||key==='ArrowRight')return items[i+d]
  const box=at.getBoundingClientRect()
  const distance=rect=>Math.abs(rect.x+rect.width/2-box.x-box.width/2)
  let row,best=Infinity,next
  for(let j=i+d;items[j];j+=d){
    const rect=items[j].getBoundingClientRect()
    if(rect.top===box.top)continue
    if(row!=null&&rect.top!==row)break
    row=rect.top
    if(distance(rect)<best){best=distance(rect);next=items[j]}
  }
  return next
}
