// The visiting counter alone gets the Night Market printing. The single-file
// Moonmilk game still paints its own numbered sleeve without a network call.
import {pantryPrints} from './pantry.js'
import {nightInks,nightPrint} from './moonmilk-press.js'
import {labels} from './night-labels.js'
import {sku} from './moonmilk-feature.js'
import {group,label,finish} from './treats-parts.js'

const sides=[0,1,3,4]
const cells=['cocoa','seed','sky','ice','whip',null,'tap','lid','drop','pot',null,
  'cocoaTag','seedTag','iceTag','whipTag']
const reverse=10
export function nightMarket(){
  const press=pantryPrints([...nightInks,...sides],(c,key,i)=>{
    if(i<nightInks.length)return nightPrint(c,i===reverse?'chart':key)
    c.fillStyle='#181342'
    c.fillRect(0,0,384,300)
    c.fillStyle='#fff0ce'
    c.textAlign='center'
    c.font='900 56px sans-serif'
    c.fillText(sku[key].short,158,172,293)
  })
  press.reverse=reverse
  const map=press.surface.map
  if(!map)return press
  press.surface.alphaTest=.35
  const art=new Image()
  art.onload=()=>{
    const ctx=map.image.getContext('2d')
    ctx.imageSmoothingQuality='high'
    for(const [i,key] of cells.entries()){
      if(!key)continue
      const x=384*(i%4),y=300*Math.floor(i/4)
      ctx.clearRect(x,y,384,300)
      ctx.drawImage(art,...labels[key],x+4,y+4,376,292)
    }
    // Both starry side flaps frame the full-width pour on the reverse.
    // A 369 × 91 mm fold has room for a central 182 × 91 mm illustration.
    const w=376*182/369
    ctx.drawImage(art,...labels.sky,2*384+(384-w)/2,604,w,292)
    map.needsUpdate=true
  }
  art.src=new URL('../prints/vendors/night-labels.webp',import.meta.url).href
  return press
}
export function nightRail(press){
  const cards=group()
  for(const [i,index] of sides.entries())
    label(cards,nightInks.length+i,sku[index].u,.81,1.424,.756,.12)
  return finish(press,cards,'Moonmilk • order rail')
}
