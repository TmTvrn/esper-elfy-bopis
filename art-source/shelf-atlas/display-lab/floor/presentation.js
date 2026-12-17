import { cabinet, stacks } from './stacks.js'
import { ORIGINAL_ITEMS } from './originals.js'

// A product in a stack is indexed by its crop ID. The separately painted
// boxes can share that ID, so keep those by their own image path instead.
const packages=new Map(Object.entries(ORIGINAL_ITEMS).map(([img,item])=>[item.id,img]))
const fashion=packages.get('025-05')
const replacements={
  // Marble Falls has the counter for the printing and hand press sets.
  '025-01':'022-01','025-02':'022-02','025-03':packages.get('022-03'),
  '025-04':'022-09','025-05':'025-13',
  '032-09':packages.get('032-04'),
  '017-05':'017-08','017-06':packages.get('017-01'),'017-07':'017-04',
}

// Order matching lots in pairs to make blocks of colour down the aisle.
// These follow the night lights, tailoring studio, sprout garden and
// pocket-sized space travellers in the four Attic windows.
const lots={
  40:['008-02','008-03','008-04','122-04','067-17','008-05','118-07'],
  41:['140-02','187-01',fashion,'191-01','189-01','025-13'],
  42:['039-11','039-12','039-13','039-19','039-18','088-12','088-10'],
  43:['088-05','105-01','134-08','134-05','134-03','134-04','060-03','060-04'],
}

// Display 07 uses the collector's stepped riser. The same manor cutout
// goes on the poster, the standee and the carton. Its original locket,
// dome and furniture runs already complement the two miniature rooms.
const tinyStreet={
  '05-dolls/04-1.webp':'093-01','05-dolls/04-2.webp':'093-01',
  '05-dolls/05-2.webp':'024-02','05-dolls/05-1.webp':'024-03',
  '05-dolls/18-1.webp':'093-05','05-dolls/36-1.webp':'093-04',
  '05-dolls/36-2.webp':'026-10','05-dolls/36-3.webp':'064-19',
}
function streetTicket({text,x}){
  switch(text){
    case 'Dream Castle $24.99':return 'Heritage Manor $24.99'
    case 'Gymkhana $12.99':return x<0?'Town Square $12.99':'Corner Café $12.99'
    case 'Oshare na Pony "Milky"  ¥1800 / $9.99':return 'Miniature dining room  $9.99'
    case 'Oshare fashion card  50¢':return x<0?'Mushroom house  50¢':'Miniature wooden houses  50¢'
    default:return text
  }
}

// Rendering and inspection share the returned records. The archive keeps
// its own tickets and its original, complete index for the miniature sheet.
export function presentStock(archive){
  const prints=new Map()
  for(const b of archive.bays)for(const {source,img,uv,crop,title} of b.prims){
    if(source)prints.set(source,{source,img,uv,crop,title})
  }
  const items=new Map(stacks.flatMap(s=>s.items.map(p=>[p.id,p])))
  for(const [img,{title,w,h}] of Object.entries(ORIGINAL_ITEMS)){
    items.set(img,{id:img,title,crop:[0,0,w,h]})
    // The inspector identifies a fully painted package from its path.
    prints.set(img,{img,title,uv:[0,0,1,1],source:undefined,crop:undefined})
  }
  function product(id){
    if(!items.has(id)||!prints.has(id))throw Error('Unregistered shelf print '+id)
    return items.get(id)
  }
  function refill(lot,i){
    return product(lot[Math.floor(i/2)%lot.length])
  }
  function fit(p,{id,crop}){
    const ratio=crop[2]/crop[3],w=Math.min(p.w,p.h*ratio)
    return {...p,...prints.get(id),w,h:w/ratio}
  }
  const bays=archive.bays.map(b=>{
    if(b.id==='07'){
      const prims=b.prims.map(p=>{
        if(p.kind==='label')return {...p,text:streetTicket(p)}
        const id=tinyStreet[p.img]
        return id?fit(p,product(id)):p
      })
      return {...b,prims}
    }
    const stack=stacks.find(s=>s.id===b.id),lot=lots[b.id]
    if(!stack||(!lot&&!stack.items.some(p=>Object.hasOwn(replacements,p.id))))return b
    const order=stack.items.map((p,i)=>{
      const item=lot?refill(lot,i):Object.hasOwn(replacements,p.id)?product(replacements[p.id]):p
      // The general ticket formatter stops at a comma in a long title.
      // Keep all three colourways together under their shared name.
      return item.id==='134-05'?{...item,title:'Moon Buddies trio'}:item
    })
    // Let the cabinet fit each new width, recut the trays, and write its
    // ticket. Rebind the faces to the *source* tiles after it does so.
    const {prims}=cabinet({...stack,items:order})
    for(const p of prims)if(p.source)Object.assign(p,prints.get(p.source))
    return {...b,prims}
  })
  const extras=archive.extras.map(e=>{
    const lot=lots[e.id]
    // Only the plain return racks use the department title. Authored
    // windows, islands and peg walls have their own stock and casts.
    if(!lot||e.title!==bays.find(b=>b.id===e.id)?.title)return e
    let i=0
    const prims=e.prims.map(p=>{
      if(!p.source||lot.includes(p.source))return p
      return fit(p,refill(lot,i++))
    })
    return {...e,prims}
  })
  return {...archive,bays,extras}
}
