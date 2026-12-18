import {featureStops} from './features.js'
import {levels,levelOf} from './levels.js'

// A stop may offer a whole series, a free station and a stamp on one counter.
// These tags travel with the authored stop, never a product's changing label.
const keys=new Map(Object.entries(featureStops).map(([key,stop])=>[stop.name,key]))
const shelves={
  toys:'gearbench firstcrack updraft glidebay traildeck softcourse boatyard pondpals cradle deepglow grins curiopacks gunkworks goowells monstermaker pogoform reelroom pillowforts sproutlab gardenbench seedgames terrain',
  games:'riftwick finders glidebay reelroom pocketduo canal lockworks workshop seedgames powerbay softcourse vitratrack turboshift ridecharge inkmaze',
  music:'patchjam pocketjam patchloop',
  make:'monstermaker waxworks coatroom gearbench workshop gunkworks goowells sproutlab gardenbench terrain windveil inkmaze',
  treats:'treats frostbox moonmilk chill cooler pour jarbar foodline',
  puzzle:'lockworks workshop riftwick finders inkmaze',
  art:'coatroom waxworks windveil inkmaze',
  rides:'traildeck glidebay ridecharge turboshift vitratrack',
  garden:'sproutlab gardenbench seedgames stillgrove lunarvine readingroom lampstudio climatehatch terrain',
  fashion:'knitrail charmbar scentbar atomizers',
  adventure:'trailmap fieldclub terrain',
  collectibles:'cradle deepglow grins curiopacks pondpals'
}
const tags=new Map()
for(const [tag,locations] of Object.entries(shelves)){
  for(const [rank,key] of locations.split(' ').entries()){
    if(!tags.has(key))tags.set(key,new Map())
    tags.get(key).set(tag,rank)
  }
}

const aliases={
  toys:'toy toys',games:'game games',music:'music instrument instruments',
  make:'make maker craft crafts',treats:'treat treats food',stamps:'stamps stamp keepsakes keepsake album',
  puzzle:'puzzle puzzles',art:'art painting drawing',rides:'ride rides racing',
  garden:'garden gardening plants',fashion:'fashion clothing clothes',
  adventure:'adventure camping',collectibles:'collectibles figures'
}
const terms=new Map(Object.entries(aliases).flatMap(([tag,names])=>names.split(' ').map(word=>[word,tag])))
const floors=levels.map(level=>level.name.replace(/^The /,'').toLowerCase())

// Parse once per query. Keep substring matching for edition names, including
// numbers, but compare a dollar amount to the full price on the ticket.
export function guideSearch(query){
  const words=query.trim().toLowerCase().split(/\s+/)
  const tests=[]
  for(let i=0;i<words.length;i++){
    const word=words[i]
    if(!word)continue
    const under=['under','below'].includes(word)&&/^\$?\d+(\.\d+)?$/.test(words[i+1])
    if(under||/^\$\d+(\.\d+)?$/.test(word)){
      const price=Number((under?words[++i]:word).replace('$',''))
      tests.push(row=>!row.demo&&(under?row.price<price:row.price===price))
    }else if(['free','try','trial','trials','demo','demos'].includes(word)){
      tests.push(row=>row.demo)
    }else if(words.length===1&&floors.includes(word)){
      tests.push((row,stop)=>levelOf(stop)===floors.indexOf(word))
    }else{
      const tag=terms.get(word)
      tests.push((row,stop,text,tags)=>text.includes(word)||tag&&tags?.has(tag))
    }
  }
  return (row,stop)=>{
    if(!tests.length)return true
    const stamp=row.demo&&row.name?.startsWith('Stamp ')
    const tagsHere=stamp?stampTags:tags.get(keys.get(stop.name))
    const text=[stop.name,row.name,row.keywords,row.demo?'free demo':'$'+row.price,floors[levelOf(stop)]]
      .join(' ').toLowerCase()
    return tests.every(test=>test(row,stop,text,tagsHere))
  }
}
const stampTags=new Set(['stamps'])

// A named edition can still match “music”, but lead with the instruments.
export function ticketOrder(query){
  const topic=terms.get(query.trim().toLowerCase())
  if(!topic)return
  const rank=({stop})=>tags.get(keys.get(stop.name))?.get(topic)??Number.MAX_SAFE_INTEGER
  return (a,b)=>rank(a)-rank(b)
}

// Tiny painted counter signs share the ink and cream of the store map.
export const guideTickets=[
  ['Toys','#ffb7cf','<path fill="#fff3ca" d="M4 19q0-7 5-9L8 3q7 0 9 6l8-4-1 8q6 8 1 13-3 4-13 3-8-1-8-10Z"/><path d="M11 16v3m10-3v3m-8 4q3 3 6 0"/><path fill="#ff8751" d="m7 21-4-1 1 5 4 2m18-6 4-2-1 6-4 2"/>'],
  ['Games','#85e6d0','<path fill="#fff6ce" d="M3 19 6 9q2-5 10-2 8-3 10 2l3 10q2 13-9 3h-8Q1 32 3 19Z"/><path d="M11 11v7m-3.5-3.5h7"/><circle cx="22" cy="12" r="2" fill="#ff7f78"/><circle cx="19" cy="17" r="2" fill="#ffcc4f"/>'],
  ['Music','#b9bcff','<path fill="#ffcc54" d="M11 22V8l16-4v15h-3V12l-10 3v7Z"/><ellipse cx="9" cy="24" rx="5" ry="4" fill="#fff6ce"/><ellipse cx="22" cy="21" rx="5" ry="4" fill="#fff6ce"/>'],
  ['Make','#ffcf69','<path fill="#fff6ce" d="M12 18Q7 12 2 26q13 3 14-5Z"/><path fill="#ff8862" d="M11 15 25 3q6-1 4 5L17 21Z"/><path fill="#a7e4db" d="m11 15 3-3 6 6-3 3Z"/><path d="M19 27h8m-6-3h2"/>'],
  ['Treats','#ffa790','<path fill="#fff6ce" d="m9 14 6 15h2l6-15Z"/><path fill="#9ee5db" d="M6 15q-1-4 3-5 1-8 7-7 6 0 7 7 5 2 3 6-2 3-5 0-5 4-9 0-5 3-6-1Z"/><path d="m13 11 2-2m4 2 1 1m-6 8 4 3"/>'],
  ['Stamps','#a8ddff','<path fill="#fff6ce" d="M6 18h20l2 6H4Z"/><path fill="#ff8c91" d="M12 18v-5C3 0 29 0 20 13v5Z"/><path d="M8 28h16"/>']
]
