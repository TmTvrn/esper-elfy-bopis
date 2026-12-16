import { styleFor, palette } from './stock.js'
import { shopWindow, shelfRuns } from './shop-windows.js'
import { STOCK } from '../catalog/catalog.js'
import { createApi } from '../lab/api.js'

// Each shelf gets one tiled texture. Preserve the source key on every carton.
// Order here also defines the immutable index into the generated spine sheets.
const collections = [
  ['wheels', 'Motor Pool', 'Cloud Racers'],
  ['construction', 'Brickworks', 'Marble Falls', 'Little Inventors'],
  ['touch', 'Tumble Yard', 'Bubbleworks'],
  ['archives', 'Wind-up Wonders'],
  ['digital', 'Bit Parade', 'Pocket Pixels'],
  ['figures', 'Hero Hall', 'Tiny Titans', 'Adventure Club'],
  ['sofubi', 'Vinyl Vault', 'Odd Squad'],
  ['plush', 'Cuddle Corner', 'Fluff Parade', 'Soft Friends', 'Pocket Pals'],
  ['tabletop', 'Game Night', 'Puzzle Palace'],
  ['dolls', 'Dress Circle', 'Little Homes'],
]
export const stacks = []
for (const [family, ...titles] of collections) {
  const stock = STOCK.filter(p => p.department === family)
  titles.forEach((title, i) => {
    const items = stock.slice(Math.floor(i * stock.length / titles.length), Math.floor((i + 1) * stock.length / titles.length))
    if (items.length > 64 || !items.length) throw Error('Invalid texture count for ' + title)
    const id = String(25 + stacks.length)
    stacks.push({id, title, items, img: 'display-lab/prints/' + id + '.webp'})
  })
}

// The atlas title includes catalogue notes, often an entire description of
// the packaging. The ticket names the toy. Inspection keeps the full title.
function shelfName(title){
  let name=title.length<=18?title:title.replace(/^[^·]+ · /,'')
  if(name.length>25)name=name.replace(/ catalog '.+$/,' catalog')
    .split(/ \(|, | with | on | in |: | box naming | blister/)[0]
  if(name.length>31)name=name
    .replace(/ (?:trade |rotating |stackable |transitional |yellow tournament |Spiegel |TV commercial|and Rice's ).*$/,'')
    .replace(/(?:clear-shell |Multi Screen |505\/905 |Series |picture-card |Collector's |Trail Blazing |illustrated )/g,'')
  if(name.length>33){
    // Keep both halves of long collector names. Wrap at a word boundary.
    const spaces=[...name.matchAll(/ /g)].map(m=>m.index)
    const mid=spaces.reduce((a,b)=>Math.abs(b-name.length/2)<Math.abs(a-name.length/2)?b:a,0)
    if(mid)name=name.slice(0,mid)+'\n'+name.slice(mid+1)
  }
  return name[0].toUpperCase()+name.slice(1)
}

export function cabinet({items,id,img}) {
  const [color,accent,trim] = palette(id), type=styleFor(id)
  const peg=type==='peg', games=type==='stack', tray=type==='open', windowed=type==='jewel'
  const milk='#fff2cf', ink='#191933'
  const size = 1536, side = size / 8
  const { api, prims } = createApi(id, { [img]: { w: size, h: size } })
  const box = (x, y, z, w, h, d, color) => api.box({ x, y, z, w, h, d, color })
  const rows = Math.ceil(items.length / (games?9:peg?13:11))
  const dy = 2.49 / rows
  box(0, 0, -0.36, 6.04, 2.83, 0.3, color)
  box(0, 0, 0.02, 6.06, 0.22, 0.86, color)
  box(0, 2.76, 0.02, 6.08, 0.09, 0.97, accent)
  for (const x of [-2.975, 2.975]) box(x, 0, 0, 0.13, 2.79, 0.89, color)
  const opening=shopWindow(id,rows)
  for(const {start,end,row,lo,hi} of shelfRuns(items.length,rows,opening)){
    const middle=(lo+hi)/2,span=hi-lo
    const y = 0.21 + row * dy
    const edge = games ? .43 - row*.024 : tray ? .46 - row*.042 : .42
    const dx=span/(end-start)
    if(!peg || !row)box(middle,y,(edge-.21)/2,span,.051,edge+.21,games&&row%2?color:milk)
    if(peg)box(middle,y+dy-.022,-.148,span,.043,.15,trim)
    box(middle,y,edge,span,.045,.035,row%2?accent:trim)
    for (let i = start; i < end; i++) {
      const item = items[i], ratio = item.crop[2] / item.crop[3]
      const x = (i - start + 0.5) * dx + lo
      const pile=games && i%4===1
      const w = Math.min(dx*(peg?.82:.916), (dy-(peg?.162:pile?.18:.085))*ratio)
      const h = w/ratio
      const crop = [side * (i % 8) + 4, side * Math.floor(i / 8) + 4, side - 8, side - 8]
      const bg = i%3===0?trim:i%3===1?color:accent
      const bottom = peg ? y+dy-h-.103 : y+(pile?.157:.055)
      const front = edge-.045
      const d = peg?.03:games?.37:type==='game'?.096:.227
      // Hold the source's real aspect ratio. Put matching narrow cartons
      // side by side under one ticket instead of stretching their art.
      const count=peg?1:Math.max(1,Math.min(4,Math.floor((dx-(tray||windowed?.056:.021))/(w+.019))))
      if (peg) {
        // Card tab, post, raised head and a second card behind the first.
        box(x,bottom-.008,front-.061,w+.042,h+.088,.088,bg)
        box(x,y+dy-.057,.118,.018,.019,.55,ink)
        box(x,y+dy-.07,.39,.048,.046,.032,milk)
      } else if(pile) {
        for(let j=0;j<2;j++){
          box(x,y+.054+j*.051,front-.2,dx*.94,.049,.4,j?accent:bg)
          box(x,y+.071+j*.051,front+.002,dx*.821,.013,.008,milk)
        }
      } else if(tray || windowed) {
        // A low-sided try-me tray or a tall framed opening for a doll.
        const width=dx*.97
        box(x,y+.052,front-.325,width,dy-.063,.15,bg)
        for(const sign of [-1,1])box(x+sign*(width-.024)/2,y+.055,front-.161,
          .024,(dy-.077)*(tray?.47:1),.38,bg)
        box(x,y+.051,front+.018,width,.041,.044,bg)
        if(windowed)box(x,y+dy-.044,front-.16,width,.036,.388,bg)
      } else if(type==='soft') {
        box(x,bottom,front-.277,dx*.96,dy-.072,.08,row%2?accent:trim)
        box(x,y+.055,edge,dx,.036,.035,milk)
      } else if(type==='game') {
        for(const off of [.136,.252])box(x,bottom,front-off,dx*.9,h,.095,bg)
      }
      for(let j=0;j<count;j++){
        const u=x+(j-(count-1)/2)*(w+.019)
        api.pack({img,crop,x:u,y:bottom,z:front-d/2,w,h,d,side:bg})
        Object.assign(prims.at(-1),{source:item.id,title:item.title,duplicate:j>0,mounted:peg||tray||windowed||count>1})
      }
      const text=shelfName(item.title)
      api.label({x,y:y-.004,z:edge+.024,w:dx*.906,h:text.includes('\n')?.063:.052,text,bg:milk,fg:ink})
    }
  }
  return {prims,opening}
}
