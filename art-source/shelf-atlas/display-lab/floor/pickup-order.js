import { items } from './pickup-route.js'

export const pin='7316'
// Single dry order. Only a confirmed drop counts toward the tote.
export class PickupOrder {
  phase='cart'
  picked=0
  mistakes=0
  entry=''
  elapsed=0
  arrival=null
  get index(){ return Math.min(this.picked,items.length-1) }
  get item(){ return items[this.index] }
  get destination(){
    if(this.phase==='item')return this.item.key
    if(this.phase==='verify'||this.phase==='handoff')return 'bay'
    if(this.phase==='stage'||this.phase==='retrieve')return this.phase
  }
  type(key){
    const size=this.phase==='verify'?4:this.phase==='count'?1:0
    if(!size)return
    if(key==='Backspace')this.entry=this.entry.slice(0,-1)
    else if(/^\d$/.test(key))this.entry=(this.entry.length===size?'':this.entry)+key
  }
  confirm(hit){
    const reject=message=>{this.mistakes++;return message}
    if(this.destination && hit!==this.destination){
      if(hit==='wrongBay')return reject('That’s 06. Look for the gold car at 03.')
      if(this.phase==='item')return reject(hit?'Different package. Match the picture.':'Move closer and aim at the package.')
      if(this.phase==='retrieve')return reject('Find bag 1 on the right of the rack.')
      return reject(this.phase==='stage'?'Scan the rack location first.':'Stand at bay 03 and face the gold car.')
    }
    switch(this.phase){
      case 'cart':
        if(hit!=='tote03')return reject('Center the tote label first.')
        this.phase='item'
        break
      case 'item': this.phase='tote'; break
      case 'tote':
        if(hit!=='tote03')return reject('Scan the tote label to confirm placement.')
        this.phase=++this.picked===items.length?'count':'item'
        break
      case 'count':
        if(this.entry!=='1')return reject('One bag holds all three. Type 1 to correct.')
        this.entry=''
        this.phase='tag'
        break
      case 'tag': this.phase='stage'; break
      case 'stage': this.arrival=this.elapsed; this.phase='retrieve'; break
      case 'retrieve': this.phase='verify'; break
      case 'verify':
        if(this.entry!==pin){
          this.entry=''
          return reject('Code mismatch. Read the driver’s four digits again.')
        }
        this.entry=''
        this.phase='handoff'
        break
      case 'handoff': this.phase='complete'; break
    }
  }
}
