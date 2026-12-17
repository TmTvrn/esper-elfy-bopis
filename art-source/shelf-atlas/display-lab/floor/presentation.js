import { addPreview } from './miniatures.js'
import { cabinet, stacks } from './stacks.js'
import { ORIGINAL_ITEMS } from './originals.js'
import { plushStage, prizeCounter } from './plush-playbills.js'
import { shelfAddress } from './department-signs.js'
import { collectorDisplay, families, wallPrint } from './visitor-prints.js'
import { gameShelf } from './game-shelf.js'
import { counterDisplay } from './counter-cards.js'

// A product in a stack is indexed by its crop ID. The separately painted
// boxes can share that ID, so keep those by their own image path instead.
const packages=new Map(Object.entries(ORIGINAL_ITEMS).map(([img,item])=>[item.id,img]))
const fashion=packages.get('025-05')
const replacements={
  ...families,
  // Little Wild's seed library. The orderable greenhouse is a separate
  // product. These are the illustrated seed packets and starter plants.
  '005-01':'039-08','005-02':'039-03','005-03':'039-09',
  '005-04':'039-04','005-05':'039-06','005-06':'039-05',
  '005-07':'039-07','005-08':'039-10','005-09':'039-14',
  '008-01':'008-04','009-08':'009-09',
  // Marble Falls has the counter for the printing and hand press sets.
  '025-01':'022-01','025-02':'022-02','025-03':packages.get('022-03'),
  '025-04':'022-09','025-05':'025-13',
  '032-09':packages.get('032-04'),
  '017-05':'017-08','017-06':packages.get('017-01'),'017-07':'017-04',
  // Preserve the miniature gardens, their lanterns and mushroom houses.
  '026-03':'026-02','026-04':'026-06','026-08':'026-10','026-09':'026-11',
  // The costume rack alternates capes, tower hats, horned dragon hoods
  // and the carved mask, calendar and gilt statuette from the palace.
  '036-04':'037-13','036-05':'037-11','036-06':'036-11','036-07':'036-03',
  '036-09':'037-13','036-10':'036-08','036-12':'036-03','036-13':'037-12',
  '036-14':'037-13','036-15':'036-11',
  '036-16':'020-06','036-17':'020-07','036-18':'020-08','036-19':'020-09',
  '036-20':'020-10','036-22':'019-04',
  // The opening compact comes in three studies, including its unfurled
  // garden. The cast below the mirrored showroom joins the escape game.
  'research-05-dolls-31-1':'196-01','research-05-dolls-31-2':'196-02',
  'research-05-dolls-31-3':'197-01',
  '044-01':'093-05','044-02':'083-07','044-03':'036-08','044-04':'037-13',
  '044-05':'036-03','044-06':'036-11','044-07':'062-09','044-08':packages.get('070-03'),
  '044-09':'037-11','044-10':'196-02','044-11':'197-01',
  '044-12':'120-03','044-13':'019-08','044-14':'093-01',
  '047-17':'026-02','047-42':'026-10','047-43':'026-11',
  '048-16':'026-12','049-07':'026-05',
  '090-04':'093-03','121-06':'026-11','121-07':'026-10',
}

// Order matching lots in pairs to make blocks of colour down the aisle.
// These follow the night lights, tailoring studio, sprout garden and
// pocket-sized space travellers in the four Attic windows.
const lots={
  40:['008-02','008-03','008-04','122-04','067-17','011-10','118-07'],
  41:['140-02','187-01',fashion,'191-01','189-01','119-01'],
  42:['039-11','039-12','039-13','039-19','039-18','088-12','088-10'],
  43:['088-05','088-13','134-08','134-05','134-03','134-04','060-03','060-04'],
}

// Display 07 uses the collector's stepped riser. The same storefront
// goes on the poster, the standee and the carton. Its original locket,
// dome and furniture runs already complement the two miniature rooms.
const tinyStreet={
  '05-dolls/04-1.webp':'024-05','05-dolls/04-2.webp':'024-05',
  '05-dolls/05-2.webp':'024-02','05-dolls/05-1.webp':'024-03',
  '05-dolls/18-1.webp':'093-05','05-dolls/36-1.webp':'093-04',
  '05-dolls/36-2.webp':'026-10','05-dolls/36-3.webp':'064-19',
}
function streetTicket({text,x}){
  switch(text){
    case 'Dream Castle $24.99':return 'Neighborhood Shops $24.99'
    case 'Gymkhana $12.99':return x<0?'Town Square $12.99':'Corner Café $12.99'
    case 'Oshare na Pony "Milky"  ¥1800 / $9.99':return 'Miniature dining room  $9.99'
    case 'Oshare fashion card  50¢':return x<0?'Mushroom house  $5.99':'Miniature wooden houses  $5.99'
    default:return text
  }
}

// The garden's nursery has eight different box sizes. One long box holds
// four actual seed packets, while the little window boxes behind the
// figures keep their single backdrop. Keep the labels below the shelf lip.
function seedTray(p,fit){
  const kits={
    '005-01':['Galaxy Blooms','#245d69','039-08'],
    '005-03':['Plant a garden','#18564e','039-03','039-09','039-07','039-06'],
    '005-04':['Moon Beet','#963750','039-04'],
    '005-05':['Meteor Radish','#8b4424','039-06'],
    '005-06':p.x< -2?['Garden greens','#265537','039-05','039-09']:
      ['Moon roots','#963750','039-04','039-03'],
    '005-08':['Comet Corn','#855520','039-10'],
    '005-09':['First sprouts','#245d69','039-14'],
  }
  const [name,color,...ids]=kits[p.source],pitch=p.w/ids.length
  const {x,y,z,w,h,rx,ry,rz}=p
  const holder={x,w,h,rx,ry,rz}
  return [
    {...holder,kind:'box',y,z:z+.008,d:.012,color},
    {...holder,kind:'label',y:y+h*.809,z:z+.019,w:w*.931,h:h*.152,
      text:name.toUpperCase(),bg:color,fg:'#fff2c9',bold:true},
    ...ids.map((id,j)=>{
      const face=fit({...p,w:pitch*.908,h:h*.712},id)
      return {...face,x:x+(j+.5-ids.length/2)*pitch,y:y+h*.409-face.h/2,z:z+.017}
    }),
  ]
}

// The two clipped end sheets have the same archived crop. Leave their
// mount and sighting ID intact, with an even ivory mat above and below.
const stampPrints=[
  {title:'Thumbsquish',gallery:44,img:'display-lab/casting/refs/thumbsquish.jpg'},
  {title:'Vitreel',gallery:47,img:'display-lab/casting/refs/vitreel.jpg'}
]

export function addStampPreviews(tiles){
  stampPrints.forEach(({img},i)=>addPreview(tiles,img,1680+160*i,1888,160))
}

function stampBar(e){
  const sheets=e.prims.filter(p=>p.source==='022-08'&&p.mounted).sort((a,b)=>a.x-b.x)
  const editions=new Map(sheets.map((p,i)=>[p,stampPrints[i]]))
  const prims=e.prims.map(p=>{
    const print=editions.get(p)
    if(!print)return p
    const size=Math.min(p.w,p.h)
    return {...p,...print,crop:undefined,uv:[0,0,1,1],w:size,h:size,y:p.y+(p.h-size)/2}
  })
  return {...e,prims}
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
  function fit(p,id){
    const {crop}=product(id),axis=p.face==='top'?'d':'h'
    const ratio=crop[2]/crop[3],w=Math.min(p.w,p[axis]*ratio)
    return {...p,...prints.get(id),w,[axis]:w/ratio}
  }
  const bays=archive.bays.map(b=>{
    if(b.id==='07'){
      const prims=b.prims.map(p=>{
        if(p.kind==='label')return {...p,text:streetTicket(p)}
        const id=tinyStreet[p.img]
        return id?fit(p,id):p
      })
      return {...b,prims}
    }
    if(b.id==='10')return gameShelf(b)
    if(b.id==='18')return {...b,prims:plushStage(b.prims,fit)}
    if(b.id==='19')return {...b,prims:prizeCounter(b.prims,fit)}
    const stack=stacks.find(s=>s.id===b.id),lot=lots[b.id]
    if(!stack)return collectorDisplay(b,fit)
    if(!lot&&!stack.items.some(p=>Object.hasOwn(replacements,p.id)))return b
    const order=stack.items.map((p,i)=>{
      const item=lot?refill(lot,i):Object.hasOwn(replacements,p.id)?product(replacements[p.id]):p
      // The general ticket formatter trims some long catalogue names.
      if(item.id==='134-05')return {...item,title:'Moon Buddies trio'}
      if(item.id==='088-13')return {...item,title:'Space figure capsule'}
      return item
    })
    // Let the cabinet fit each new width, recut the trays, and write its
    // ticket. Rebind the faces to the *source* tiles after it does so.
    const {prims}=cabinet({...stack,items:order})
    for(const p of prims)if(p.source)Object.assign(p,prints.get(p.source))
    const rebuilt={...b,prims}
    shelfAddress(rebuilt)
    return rebuilt
  })
  const extras=archive.extras.map(e=>{
    if(e.title==='Ink Parade')return stampBar(e)
    // Plain return racks use their department lot. Authored displays
    // keep their placements and exchange only the specified products.
    const lot=e.title===bays.find(b=>b.id===e.id)?.title&&lots[e.id]
    if(!lot&&!e.prims.some(p=>Object.hasOwn(replacements,p.source)))return e
    let i=0
    const prims=e.prims.flatMap(p=>{
      if(e.title==='Abyss Club'&&p.text==='CORAL HABITAT')return {...p,text:'REEF RESEARCH'}
      if(!p.source)return p
      if(e.title==='Little Wild'&&p.source.startsWith('005-')&&p.z>1)
        return seedTray(p,fit)
      if(lot)return lot.includes(p.source)?p:fit(p,refill(lot,i++).id)
      if(!Object.hasOwn(replacements,p.source))return p
      const face=fit(p,wallPrint(e.title,p.source,replacements[p.source]))
      // Art on a shaped case sits at the centre of its painted insert.
      return p.d<=.012?{...face,y:p.y+(p.h-face.h)/2}:face
    })
    return {...e,prims}
  })
  // Resolve printed jackets after the fixtures have placed their stock.
  // A return rack and a shaped island inset can share a source but need
  // different editions for their individual departments.
  return {...archive,bays:bays.map(counterDisplay),extras:extras.map(counterDisplay)}
}
