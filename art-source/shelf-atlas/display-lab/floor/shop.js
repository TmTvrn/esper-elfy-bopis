// Physical products used by Explore. A stock key identifies one price and
// stock pool, even if several packages are visible on the same shelf.
import {lanes,till} from './checkout.js'
import {clampPitch} from '../../../../archive/gray-store/src/game/player-state.js'

export function basket(){
  const items=new Map(),taken=[],sold=new Map()
  const available=id=>items.get(id).capacity-(sold.get(id)||0)-taken.filter(k=>k===id).length
  function ticket(){
    const rows=new Map()
    for(const id of taken){
      if(!rows.has(id)){
        const {name,price}=items.get(id)
        rows.set(id,{id,name,price,quantity:0})
      }
      rows.get(id).quantity++
    }
    const lines=[...rows.values()]
    return {lines,count:taken.length,total:lines.reduce((sum,p)=>sum+p.price*p.quantity,0)}
  }
  function refresh(id){items.get(id).show(available(id))}
  return {
    stock(id,item,show){
      if(items.has(id))throw Error('Duplicate product '+id)
      items.set(id,{...item,id,show})
      refresh(id)
    },
    available,ticket,
    get size(){return taken.length},
    take(id){
      if(!items.has(id)||available(id)<1)return false
      taken.push(id)
      refresh(id)
      return true
    },
    undo(){
      if(!taken.length)return
      const id=taken.pop()
      refresh(id)
      return items.get(id)
    },
    pay(){
      if(!taken.length)return
      const bill=ticket()
      for(const {id,quantity} of bill.lines)sold.set(id,(sold.get(id)||0)+quantity)
      taken.length=0
      return bill
    },
    restock(){
      for(const id of sold.keys()){
        sold.delete(id)
        refresh(id)
      }
    },
    reset(){
      taken.length=0
      sold.clear()
      for(const id of items.keys())refresh(id)
    }
  }
}

// Keep totals and the action prompt in view, even with an entire department
// in the basket. Start at the page containing the last item picked.
export function ticketPage(lines,focus,width,height){
  const limit=height<420?3:width<600||height<630?4:7
  const pages=Math.max(1,Math.ceil(lines.length/limit))
  const wanted=typeof focus==='string'?Math.floor(lines.findIndex(p=>p.id===focus)/limit):focus
  const page=Math.min(pages-1,Math.max(0,wanted??0))
  return {page,pages,lines:lines.slice(page*limit,(page+1)*limit)}
}

// A product bank faces local +Z. Resolve the actual shelf at eye or cart
// height and reject approaches from behind, above or far across the aisle.
export function shopTarget(banks,player,eye){
  let best
  for(const bank of banks){
    const x=player.x-bank.x,z=player.z-bank.z,y=player.y-(bank.y??0)
    // Wall fixtures can have a shared origin several aisles from a product.
    // Limit reach at the point under the crosshair, measured from the front.
    if(Math.abs(y)>.25)continue
    const c=Math.cos(bank.yaw),s=Math.sin(bank.yaw),angle=player.yaw-bank.yaw,cos=Math.cos(angle)
    if(cos<.45)continue
    const sin=Math.sin(angle),tan=Math.tan(player.pitch)
    const plane=front=>{
      const depth=x*s+z*c-front
      if(depth<.04)return
      const d=depth/cos
      if(d<=bank.reach)return {d,u:x*c-z*s-sin*d,h:y+eye+tan*d}
    }
    // Optional data, so far only on Star Post: opaque rails in front of the
    // stock, price tickets on their own plane and exact (strict) boxes.
    let occlude=Infinity
    for(const r of bank.rails??[]){
      const p=plane(r.front)
      if(p&&Math.abs(p.u-r.u)<=r.w/2&&Math.abs(p.h-r.h)<=r.height/2)occlude=Math.min(occlude,p.d)
    }
    const test=(slot,p,box)=>{
      if(!p||p.d>occlude+1e-6)return
      const dx=Math.max(0,Math.abs(p.u-box.u)-box.w/2)
      const dy=Math.max(0,Math.abs(p.h-box.h)-box.height/2)
      const miss=Math.hypot(dx,dy)
      if(miss>(bank.strict?0:.018+p.d*.009))return
      const score=miss*20+p.d
      if(!best||score<best.score)best={...slot,score,distance:p.d,bank}
    }
    const stock=plane(bank.front)
    for(const slot of bank.slots){
      test(slot,stock,slot)
      if(slot.ticket)test(slot,plane(slot.ticket.front),{u:slot.u,...slot.ticket})
    }
  }
  return best
}

// Keep the same point on the package under the crosshair when a visitor
// crouches or chooses a shelf from the tour while at cart height.
export function shelfPitch(banks,player,from,to){
  const slot=shopTarget(banks,player,from)
  if(!slot||from===to)return player.pitch
  return clampPitch(Math.atan(Math.tan(player.pitch)+(from-to)/slot.distance))
}

// Approach the counter just in front of the belt. The aisle center remains
// free for moving customers. Either lane will accept an in-person payment.
export const cashier={name:'Star Post • Register 02',x:till.x+.85,z:till.z+1.62,yaw:0,pitch:-.354}
export function atRegister(player){
  if(Math.abs(player.y)>.25)return
  for(const {side,number} of lanes){
    const x=till.x+side*.795-player.x,z=till.z-player.z
    const d=Math.hypot(x,z)
    if(d<2.1&&z<.35&&-x*Math.sin(player.yaw)-z*Math.cos(player.yaw)>.74*d&&Math.abs(player.pitch+.25)<.73)return number
  }
}
