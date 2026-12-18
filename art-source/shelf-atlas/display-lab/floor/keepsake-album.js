// The collector travels with the current Explore visit. It is separate
// from the cash register, the order scanner and the 2D stamp rally.
import {shelfTrial} from './shelf-trial.js'
import {collection,findWorld} from './keepsake-stories.js'
import {pressBank,sites} from './keepsake-sites.js'

const book=shelfTrial({
  id:'keepsake-trial',title:'Nine Worlds • the enamel collection',
  css:new URL('./keepsake-book.css',import.meta.url),
  load:async()=>(await import('./keepsake-book.js')).mountBook
})

export function makeAlbum(context,visit){
  const {bus,shop}=context
  const album=collection()
  const target=slug=>{
    const site=sites.find(s=>s.item.slug===slug)
    if(!site?.stop)return
    const bank=pressBank(site)
    return {bank,slot:bank.slots[1],stop:site.stop}
  }
  bus.on('start',album.clear)
  album.open=slug=>{
    if(!findWorld(slug)||!shop)return
    book(context,{album,slug,available:id=>!!target(id),travel:id=>{
      const stop=target(id)
      if(!stop)return
      shop.dismiss()
      visit(stop)
    }})
  }
  return album
}
