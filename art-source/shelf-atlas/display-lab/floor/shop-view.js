import {basket,shopTarget,atRegister,ticketPage,shelfPitch} from './shop.js'

// Only the Explore inspector can take an item. Order and pickup scanners
// never join this session. Stopping to read the map preserves the basket.
export function shopView({player,cameras,bus,controls}){
  const cart=basket(),banks=[],catalog=new Map()
  const ui=document.createElement('aside')
  ui.id='post-basket'
  ui.hidden=true
  ui.setAttribute('aria-live','polite')
  ui.setAttribute('aria-label','Shopping basket')
  document.body.append(ui)
  let browsing=false,receipt,version=0,sequence=0,page=0,pages=1
  const active=()=>browsing&&controls.active&&cameras.active===cameras.eyes
  function register(bank,items,update){
    banks.push(bank)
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
    const bill=receipt||cart.ticket()
    const title=receipt?'Star Post   /   '+receipt.lane:'My basket   ·   '+bill.count
    label('header',title)
    const lines=label('dl','')
    const sheet=ticketPage(bill.lines,focus,window.innerWidth,window.innerHeight)
    page=sheet.page
    pages=sheet.pages
    for(const {name,quantity,price} of sheet.lines){
      label('dt',(quantity>1?quantity+' × ':'')+name,lines)
      label('dd','$'+quantity*price,lines)
    }
    if(pages>1)label('small','PgUp / PgDn     '+(page+1)+' of '+pages).className='page'
    const total=label('strong',receipt?'Total paid':'Subtotal')
    label('span','$'+bill.total,total)
    if(receipt){
      label('b','✦  PAID  ✦')
      label('small','Wonder Wheel / Ticket '+String(sequence).padStart(3,'0'))
      label('small','E  Keep shopping')
    }else{
      label('small','⌫  Put one back     Q  Register')
    }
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
    if(slot.demo)return {type:'demo',label:slot.label,demo:slot.demo}
    const {id}=slot,product=catalog.get(id)
    const label=cart.available(id)?'Take '+product.name+'  ·  $'+product.price:product.name+'  ·  Sold out'
    return {label,type:'pick',id}
  }
  function scan(hit){
    if(hit.type==='finish')return finish()
    if(hit.type==='demo')return hit.demo()
    if(hit.type==='pay'){
      const bill=cart.pay()
      if(!bill)return
      receipt={...bill,lane:hit.lane}
      sequence++
      bus.emit('sound','complete')
    }else if(cart.take(hit.id))bus.emit('sound','correct')
    else{bus.emit('sound','empty');return}
    draw(hit.id??0)
  }
  window.addEventListener('resize',()=>{if(receipt||cart.size)draw()})
  window.addEventListener('keydown',e=>{
    if((e.code==='PageUp'||e.code==='PageDown')&&active()&&(receipt||cart.size)){
      // The first key event can land before the resize callback on rotation.
      const bill=receipt||cart.ticket()
      pages=ticketPage(bill.lines,page,window.innerWidth,window.innerHeight).pages
      if(pages<2)return
      e.preventDefault()
      return draw((page+pages+(e.code==='PageUp'?-1:1))%pages)
    }
    if(e.code!=='Backspace'||!active()||receipt||!cart.size||e.altKey||e.ctrlKey||e.metaKey)return
    e.preventDefault()
    if(e.repeat)return
    const last=cart.undo()
    bus.emit('sound',[[5,0,.24,.5,1800],[0,.05,.22,.5,2200]])
    draw(last.id)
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
