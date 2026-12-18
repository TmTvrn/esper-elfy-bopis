import {basket,shopTarget,atRegister,ticketPage,shelfPitch} from './shop.js'
import {guideIndex} from './product-guide.js'

// Only the Explore inspector can take an item. Order and pickup scanners
// never join this session. Stopping to read the map preserves the basket.
export function shopView({player,cameras,bus,controls}){
  const cart=basket(),banks=[],catalog=new Map(),stops=new Map()
  const ui=document.createElement('aside')
  ui.id='post-basket'
  ui.hidden=true
  ui.setAttribute('aria-live','polite')
  ui.setAttribute('aria-label','Shopping basket')
  document.body.append(ui)
  let browsing=false,receipt,version=0,sequence=0,page=0,pages=1
  const active=()=>browsing&&controls.active&&cameras.active===cameras.eyes
  function register(bank,items,update,stop){
    banks.push(bank)
    if(stop)stops.set(bank,stop)
    for(const p of items){
      catalog.set(p.id,p)
      cart.stock(p.id,p,count=>update(p.id,count))
    }
  }
  function label(tag,text,parent=ui){
    const field=document.createElement(tag)
    field.textContent=text
    parent.append(field)
    return field
  }
  function draw(focus=page){
    version++
    ui.replaceChildren()
    ui.classList.toggle('stamped',!!receipt)
    ui.hidden=!active()||(!receipt&&!cart.size)
    if(!receipt&&!cart.size)return
    const touch=controls.pointerLook?.mode==='touch'
    const bill=receipt||cart.ticket()
    const title=receipt?(receipt.till??'Star Post   /   '+receipt.lane):'My basket   ·   '+bill.count
    label('header',title)
    const lines=label('dl','')
    const sheet=ticketPage(bill.lines,focus,window.innerWidth,window.innerHeight)
    page=sheet.page
    pages=sheet.pages
    for(const {name,quantity,price} of sheet.lines){
      label('dt',(quantity>1?quantity+' × ':'')+name,lines)
      label('dd','$'+quantity*price,lines)
    }
    if(pages>1&&!touch)label('small','PgUp / PgDn     '+(page+1)+' of '+pages).className='page'
    const total=label('strong',receipt?'Total paid':'Subtotal')
    label('span','$'+bill.total,total)
    if(receipt){
      label('b','✦  PAID  ✦')
      label('small','Wonder Wheel / Ticket '+String(sequence).padStart(3,'0'))
      if(!touch)label('small','E  Keep shopping')
    }else if(!touch)label('small','⌫  Undo   Q  Register   ⇧Q  Guide')
    if(touch&&(!receipt||pages>1)){
      const actions=label('div','')
      if(!receipt){
        const undo=label('button','↶ Undo',actions)
        undo.setAttribute('aria-label','Put last item back')
        undo.onclick=putBack
      }
      if(pages>1){
        const next=label('button',(page+1)+' / '+pages+' ›',actions)
        next.setAttribute('aria-label','Next page, showing '+(page+1)+' of '+pages)
        next.onclick=()=>changePage(1)
      }
    }
  }
  function putBack(){
    if(!active()||receipt||!cart.size)return
    const last=cart.undo()
    bus.emit('sound',[[5,0,.24,.5,1800],[0,.05,.22,.5,2200]])
    draw(last.id)
  }
  function changePage(step){
    if(!active()||(!receipt&&!cart.size))return
    // Input can arrive before the resize callback on rotation.
    const bill=receipt||cart.ticket()
    pages=ticketPage(bill.lines,page,window.innerWidth,window.innerHeight).pages
    if(pages<2)return
    draw((page+pages+step)%pages)
    return true
  }
  function finish(){
    receipt=null
    cart.restock()
    draw()
  }
  function target(){
    if(!active())return
    if(receipt)return {label:'Keep shopping',type:'finish'}
    const lane=cart.size&&atRegister(player)
    if(lane)return {label:'Pay $'+cart.ticket().total+' at register '+lane,type:'pay',lane}
    const slot=shopTarget(banks,player,cameras.eyes.position.y)
    if(!slot)return
    if(slot.till){
      if(cart.size)return {type:'pay',lane:slot.till,till:slot.till,label:'Pay $'+cart.ticket().total+' at '+slot.till}
      return
    }
    if(slot.demo)return {type:'demo',label:slot.label,demo:slot.demo}
    const {id}=slot,product=catalog.get(id)
    const label=cart.available(id)?'Take '+product.name+'  ·  $'+product.price:product.name+'  ·  Sold out'
    return {label,type:'pick',id}
  }
  function scan(hit){
    if(hit.type==='finish')return finish()
    if(hit.type==='demo'){
      // At rest the inspector reuses its last prompt until the shop changes.
      // A demo can advance its instructions without changing the basket.
      version++
      return hit.demo()
    }
    if(hit.type==='pay'){
      const bill=cart.pay()
      if(!bill)return
      receipt={...bill,lane:hit.lane,till:hit.till}
      sequence++
      bus.emit('sound','complete')
    }else if(cart.take(hit.id))bus.emit('sound','correct')
    else{bus.emit('sound','empty');return}
    draw(hit.id??0)
  }
  window.addEventListener('resize',()=>{if(receipt||cart.size)draw()})
  window.addEventListener('keydown',e=>{
    if(e.code==='PageUp'||e.code==='PageDown'){
      if(changePage(e.code==='PageUp'?-1:1))e.preventDefault()
      return
    }
    if(e.code!=='Backspace'||!active()||receipt||!cart.size||e.altKey||e.ctrlKey||e.metaKey)return
    e.preventDefault()
    if(e.repeat)return
    putBack()
  })
  bus.on('start',({mode})=>{
    browsing=mode==='browse'
    cart.reset()
    receipt=null
    draw(0)
  })
  bus.on('control:active',()=>draw())
  return {
    register,scan,target,
    guide:()=>guideIndex({banks,stops,catalog,cart}),
    eyeChange(from,to){player.pitch=shelfPitch(banks,player,from,to)},
    get version(){return version},
    get count(){return cart.size},
    dismiss(){if(receipt)finish()},
    frame(){
      const hidden=!active()||(!receipt&&!cart.size)
      if(ui.hidden!==hidden)ui.hidden=hidden
    }
  }
}
