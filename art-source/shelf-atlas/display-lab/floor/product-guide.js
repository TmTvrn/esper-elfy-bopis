import {PLAYER} from '../../../../game/src/game/player-state.js'
import {featureStops} from './features.js'
import {shopTarget} from './shop.js'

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

export function guideMatches(groups,query,filter){
  const words=query.trim().toLowerCase().split(/\s+/)
  return groups.map(({stop,rows})=>({stop,rows:rows.filter(row=>{
    if(filter==='demo'&&!row.demo||filter==='stock'&&row.demo||filter==='held'&&!row.held)return false
    const haystack=[stop.name,row.name,row.keywords,row.demo?'free demo':'$'+row.price]
      .join(' ').toLowerCase()
    return words.every(word=>haystack.includes(word))
  })})).filter(group=>group.rows.length)
}

function make(parent,tag,text){
  const el=document.createElement(tag)
  if(text!=null)el.textContent=text
  parent.append(el)
  return el
}

export function productGuide({pointer,shop,visit}){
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
    '<button class="guide-close" aria-label="Close guide">×</button></header>'+
    '<div class="guide-tools" role="search">'+
    '<input type="search" aria-label="Find a product or aisle" placeholder="Search aisles" autocomplete="off">'+
    '<select aria-label="Show"><option value="">All</option><option value="stock">Products</option>'+
    '<option value="demo">Free demos</option><option value="held">In basket</option></select></div>'+
    '<div class="guide-list" role="region" aria-label="Aisles"></div>'+
    '<footer><span></span><button class="guide-back">← Return</button>'+
    '<div class="guide-tills" role="group" aria-labelledby="guide-total"><b id="guide-total"></b><div></div></div></footer>'
  const find=key=>dialog.querySelector(key)
  const input=find('input'),filter=find('select'),list=find('.guide-list')
  const close=find('.guide-close'),back=find('.guide-back'),tills=find('.guide-tills'),hint=find('footer span')
  let groups
  function leave(target){
    dialog.close()
    if(target)visit(target)
    pointer.capture()
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();leave()})
  // Keep game shortcuts out of search. Escape also closes after typing,
  // when a native search input would otherwise clear only its own value.
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation()
    if(e.key==='Escape'&&!e.isComposing){
      e.preventDefault()
      leave()
    }
  })
  close.onclick=()=>leave()
  back.onclick=()=>leave('back')

  function render(){
    const matches=guideMatches(groups,input.value,filter.value)
    list.replaceChildren()
    let products=0,demos=0
    for(const {stop,rows} of matches){
      const section=make(list,'section')
      make(section,'h3',stop.name)
      for(const row of rows){
        const item=make(section,'button')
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
      }
    }
    const count=(n,what)=>n+' '+what+(n===1?'':'s')
    find('[role=status]').textContent=[products&&count(products,'product'),demos&&count(demos,products?'demo':'free demo')]
      .filter(Boolean).join('  ·  ')||'No matches'
    if(!matches.length){
      make(list,'p',filter.value==='held'&&!shop.count?'Your basket is empty.':'No matches here.')
      const reset=make(list,'button','Show all aisles')
      reset.onclick=()=>{input.value=filter.value='';render();input.focus()}
    }
    list.scrollTop=0
  }
  input.oninput=filter.onchange=render
  input.onkeydown=e=>{
    if(e.key!=='Enter'||e.isComposing)return
    e.preventDefault()
    list.querySelector('button')?.click()
  }
  return function open(canReturn){
    const touch=pointer.mode==='touch'
    pointer.release()
    const index=shop.guide()
    groups=index.groups
    input.value=filter.value=''
    render()
    tills.hidden=!index.bill.count
    if(index.bill.count){
      find('#guide-total').textContent='Visit a register  ·  $'+index.bill.total
      const choices=find('.guide-tills div')
      choices.replaceChildren()
      const main=make(choices,'button','Star Post')
      main.className='guide-pay'
      main.onclick=()=>leave('checkout')
      for(const till of index.tills)make(choices,'button',till.name).onclick=()=>leave(till)
    }
    back.hidden=!canReturn
    hint.hidden=canReturn||index.bill.count>0
    hint.textContent=touch?'Visit a shelf, then tap the gold button.':'Visit a shelf, then press E to interact.'
    dialog.showModal()
    const first=touch?close:input
    first.focus({preventScroll:true})
  }
}
