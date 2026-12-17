// Visitor editions on existing hooks, risers, tabletop units and stands.
// Ratios are the original crop dimensions. The two counter displays have
// wider inserts than their small-box siblings and get their own layouts.
import {games,gameSheetSize,counterSheet} from './game-shelf.js'

const hero=(key,ratio,title,character,color,trim)=>({
  key,ratio,title,character,color,trim,kind:'Hero Hall',detail:'8-inch figure',style:'hero',
})
function pocket(key,ratio,volume,style='box'){
  const game=games.find(g=>g.key===volume)
  const device=style==='demo'?'Try me':style==='cartridge'?'Cartridge':'Pocket Pixels'
  return {key,ratio,title:game.title,game,character:game.character,color:game.color,
    kind:device,detail:'Z-PIX 64 · '+game.publisher,style}
}
function small(key,ratio,title,kind,detail,color,character,partner){
  return {key,ratio,title,kind,detail,color,character,partner,style:key}
}
const rows=[
  [436,
    hero('013a',213/432,'Edgewright','edgewright','#a41540','#ffc539'),
    hero('013b',211/432,'Tessel Morrow','tessel_morrow','#631675','#ff9fd4'),
    hero('014',242/350,'Hushblade','hushblade','#4633ac','#ee90fc'),
    hero('015',218/334,'Pell Gutterlight','pell_gutterlight','#132890','#52ecff'),
    hero('016',230/360,'Spume','spume','#0b52b8','#8ffff0'),
    hero('017',226/360,'Cinderling','cinderling','#b41624','#ffd344'),
    hero('018',220/340,'Hairsbreadth','scythe_dancer','#d5202b','#ffe160')],
  [404,
    small('titans',210/195,'Voltkin & Globbo Prime','Tiny Titans','Power Punch','#1649aa','voltkin','globbo_prime'),
    small('robots',.55925/.609,'Palmscope & Rivet Warden','Robot Commander','Dock crew','#155461','palm_sentinel','rivet_warden'),
    small('puck',69/79,'Click puck','Pocket Pixels','Z-PIX 64 · Controller','#31359e'),
    small('puckAd',.5971667/.444,'Click puck','Pocket Pixels','Z-PIX 64 · Controller','#31359e'),
    pocket('10-01u',286/496,'16','demo')],
  [366,
    pocket('08-02',175/230,'17'),pocket('09-02',242/322,'33'),
    pocket('10-02a',250/354,'21'),pocket('10-02b',244/356,'16'),
    pocket('10-01',336/492,'16'),pocket('13-01',640/889,'19'),
    pocket('08-01',338/394,'17','demo')],
  [292,
    pocket('07-02',432/322,'18'),pocket('07-01',428/286,'18','demo'),
    pocket('23-01',592/270,'20'),pocket('35-02',388/340,'32','cartridge')],
  [248,
    pocket('23-02',575/241,'20'),pocket('23-03',386/154,'20','demo'),
    pocket('35-01',286/132,'32','cartridge')],
  [216,
    small('racers',4000/1507,'Skyline racers','Motor Pool','Three gliders','#1552a1'),
    small('stamp',1035/655,'Blot’s printing kit','Ink Parade','Letter stamps','#6f1685','blot')],
]
export const counterCards=new Map()
let y=12
for(const [h,...cards] of rows){
  let x=12
  for(const card of cards){
    const w=Math.round(h*card.ratio),s=gameSheetSize
    if(x+w>s||y+h>s)throw Error('Counter sheet overflow at '+card.key)
    const crop=[x,y,w,h],uv=[x/s,1-(y+h)/s,(x+w)/s,1-y/s]
    counterCards.set(card.key,{...card,crop,uv})
    x+=w+12
  }
  y+=h+12
}

const tickets=new Map([
  ['SUPER HEROES','HERO HALL'],
  ['MEGO 8 IN. 12 PC','HERO HALL 8 IN. 12 PC'],
  ['MEGO SUPER HEROES  8 IN.  $3.99','HERO HALL  8 IN.  $3.99'],
  ['ASST. 6 PC CANADA','FIRE & FOAM 6 PC'],
  ['Spider-Man figures','Voltkin & Globbo Prime'],
  ['Husky Models','Skyline racers'],
  ['John Bull Printing Outfit  $12.99','Blot’s printing kit  $12.99'],
  ['PC mouse','Click puck'],
  ['TRON  $34.99','GLOWOUT  $34.99'],
  ['SPACE ALERT  $24.99','MIRROR DEBT  $24.99'],
  ['MISSILE ATTACK  $24.99','REDLINE  $24.99'],
  ['TRON (JAPAN)  $39.99','GLASSWAKE  $39.99'],
  ['TRON','GLOWOUT'],['MISSILE ATTACK','REDLINE'],['HAMBURGER','PIPKIN POP'],
  ['MACHINE MAN','ARC GAUNTLET'],
  ['MICROVISION CARTRIDGES $19.99','GEM GOBBLE  $19.99'],
  ['IMPORT GAMES FROM JAPAN','ARC GAUNTLET  $59.99'],
  ['TABLETOP LSI GAMES $34.99 - $59.99','TABLETOP GAMES $34.99 - $59.99'],
  ['HANDHELD GAMES · TRY ME COUNTER','POCKET PIXELS   •   Z-PIX 64'],
  ['POCKET & TABLETOP ELECTRONIC GAMES','TABLETOP AND POCKET GAMES'],
])
function keyFor(b,p){
  if(p.source==='043-09')return b.title==='Robot Commander'?'robots':'titans'
  if(p.source==='058-08')return b.title==='Pocket Arcade'?'puckAd':'puck'
  if(p.source==='research-04-wheels-21-1')return 'racers'
  if(p.img==='07-construction/18-01.webp')return 'stamp'
  if(b.id==='01'&&p.img?.startsWith('02-figures/')){
    const id=p.img.slice(11,14)
    if(id==='013')return p.crop[0]===219?'013a':'013b'
    if(counterCards.has(id))return id
  }
  if(b.id==='11'&&p.img?.startsWith('06-digital/')){
    const id=p.img.slice(11,16)
    if(id==='10-02')return p.crop[0]===101?'10-02a':'10-02b'
    if(id==='10-01'&&p.crop[0]===6)return '10-01u'
    return id
  }
}

export function counterDisplay(b){
  let changed=false
  const prims=b.prims.map(p=>{
    const text=tickets.get(p.text)
    if(text){
      changed=true
      // The cockpit poster has a central stem in front of the riser.
      // Clip this price to its front, between the two playable units.
      if(p.text==='MICROVISION CARTRIDGES $19.99')
        return {...p,text,z:.038,w:.382,h:.046,bg:'#22183e',fg:'#fff4cd',bold:true}
      return {...p,text}
    }
    const key=keyFor(b,p)
    if(!key)return p
    const edition=counterCards.get(key)
    if(!edition)throw Error('Missing visitor edition '+key)
    changed=true
    const {title,uv,crop,color}=edition
    return {...p,source:undefined,img:counterSheet,uv,crop,edition,title,side:color}
  })
  return changed?{...b,prims}:b
}
