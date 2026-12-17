// The archive provides the physical runs, including the narrow books kept
// spine-out, the tilted folios and the two piles on the release plinth.
// Each publisher prints its own front and spine on one shared game sheet.
export const gameSheet='display-lab/prints/48.webp'
const gamePreview='display-lab/prints/49.webp'
export const counterSheet='display-lab/prints/50.webp'
const counterPreview='display-lab/prints/51.webp'
export const gameSheetSize=2048
export const publishers={
  spell:{name:'Spellbound',ink:'#241436',foil:'#ffda79'},
  socket:{name:'Hot Socket',ink:'#191530',foil:'#ff5131'},
  sugar:{name:'Sugarvolt',ink:'#46236d',foil:'#f9ef54'},
}
// Width, height and spine are the matching carton dimensions in mm.
const editions=[
  ['14','Syndicate','Hexfolio','spell','keening_slab',214,257,68,'#902575'],
  ['15','Syndicate (DE)','Glimmerdown','spell','sporelight_drifter',188,240,46,'#056476'],
  ['16','The 7th Guest','Redline','socket','redline_lurker',195,254,57,'#ee2358'],
  ['18','Diablo II','Arc Gauntlet','socket','arc_welder',200,240,45,'#f06a13'],
  ['19','Flashback','Light Loom','sugar','prism_heddle',180,227,40,'#e84f97'],
  ['20','Legends of Valour','Pipkin Pop','sugar','pipkin_wisp',180,230,40,'#13c4bd'],
  ['21','Ringworld','Mirror Debt','spell','mirrorwight',180,225,55,'#474f9b'],
  ['33','Morrowind CE','Glasswake','spell','vitreel',204,240,58,'#2d54bc'],
  ['31','Darksiders Hellbook','Twitchbit','sugar','twitchbit',144,200,32,'#ee6a37'],
  ['32','Binding of Isaac','Gem Gobble','sugar','gem_grinner',137,191,18,'#9252d9'],
  ['17','Captain Blood','Glowout','socket','neon_box',225,225,0,'#2052eb'],
]

function panel(x,y,w,h){
  const s=gameSheetSize
  return {crop:[x,y,w,h],uv:[x/s,1-(y+h)/s,(x+w)/s,1-y/s]}
}
export const games=editions.map(([key,,title,imprint,character,w,h,d,color],i)=>{
  const x=i%3*682+14,y=Math.floor(i/3)*512+10,height=492,width=Math.round(height*w/h)
  const cover=panel(x,y,width,height)
  const spine=d?panel(x+width+12,y,Math.round(height*d/h),height):null
  return {key,title,imprint,publisher:publishers[imprint].name,character,color,cover,spine}
})

// Fill two gaps at runtime. The first is the last cell on the third
// shelf row. The second sits beside the final photo in the last two
// rows. No archive UV or pixel on the shared 00.webp moves.
export function addGamePreview(tiles){
  for(const [key,x,y,w,preview] of [
    [gameSheet,1792,512,256,gamePreview],
    [counterSheet,1520,1888,160,counterPreview],
  ]){
    for(const [img,[u,v,d]] of tiles)
      if(img!==key&&u<x+w&&u+d>x&&v<y+w&&v+d>y)throw Error('Game miniature collides with '+img)
    tiles.set(key,[x,y,w,preview])
  }
}

const byKey=new Map(games.map(g=>[g.key,g]))
const tickets=new Map(editions.map(([,old,title])=>[old,title]))
function gameTicket(text){
  if(text.startsWith('SLIM BOXES'))return 'SLIM BOXES AND FOLIOS'
  if(text.startsWith('Binding of Isaac $'))return 'GEM GOBBLE $14.99    TWITCHBIT $29.99    GLOWOUT $19.99'
  if(text.startsWith('DEMO TODAY'))return 'PLAY REDLINE   $59.99'
  if(text.startsWith('NEW RELEASE'))return 'GLASSWAKE   $79.99'
  const [name,price]=text.split('  $')
  return tickets.has(name)?tickets.get(name)+'  $'+price:text
}

function gamePack(p){
  const [,key]=p.img.match(/^06-digital\/(\d\d)-\d\d\.webp$/)
  const game=byKey.get(key)
  // Use the physical orientation. A -02 scan can supply a cover or,
  // for one of the thicker cartons, the strip on a spine.
  const isSpine=p.face==='front'&&p.w<p.d
  const plate=isSpine?game.spine:game.cover
  if(!plate)throw Error('Game is missing its printed panel '+p.img)
  const pack={...p,...plate,game,isSpine,title:game.title,img:gameSheet,
    side:p.face==='top'?game.color:publishers[game.imprint].ink,mounted:isSpine||p.mounted}
  // A framed demo poster should stay flush when viewed from the aisle.
  if(p.kind==='card')pack.bill=0
  return pack
}

const ink='#211934',velvet='#452263',gold='#ffbf48',ivory='#fff1cb'
const electric='#45e3fe',hot='#ef3d46',plum='#90335b',teal='#177180'
const finish={
  '#b89c78':velvet,'#8f7556':ink,'#d8cdb8':'#191936','#efe6d2':'#822951',
  '#9b958b':gold,'#e9e1cf':'#804179','#cfc5b2':teal,'#a68a66':plum,
  '#c9b893':gold,'#3d3833':ink,
}
function ticket(p){
  const strip=p.y<.3,feature=p.y>.3&&p.y<.5
  const text=gameTicket(p.text)
  if(feature){
    const left=p.x<0
    return {...p,text,w:left?.615:.562,h:.087,bg:left?hot:velvet,fg:ivory,bold:true}
  }
  // The right launch plinth hides the far corner of this rail from
  // the entry. Group the prices in the gap between the two kiosks.
  if(strip)return p.x<0?
    {...p,text,x:-1.48,w:1.12,h:.075,bg:plum,fg:ivory,bold:true}:
    {...p,text,x:.49,w:2.66,h:.075,bg:ink,fg:ivory,bold:true}
  if(text==='STAFF PICKS')return {...p,bg:plum,fg:ivory}
  return {...p,text,bg:ivory,fg:ink,bold:true}
}

function showcase(prims){
  // Z-PIX gamepad over an open, gilded book. Its two outer leaves echo
  // the living bookends. Keep the top below the overhead bay address.
  const box=(x,y,z,w,h,d,color,rz=0)=>prims.push({
    kind:'box',x,y:y-h/2,z,w,h,d,color,rx:0,ry:0,rz,
  })
  const sign=(text,x,y,z,w,h,bg,fg)=>prims.push({
    kind:'label',text,x,y:y-h/2,z,w,h,bg,fg,bold:true,rx:0,ry:0,rz:0,
  })
  const diamond=(x,y,z,w,col)=>box(x,y,z,w,w,.026,col,Math.PI/4)
  const sides=[-1,1]
  for(const s of sides){
    const left=s<0,x=s*1.765,hue=left?hot:'#cd3875'
    box(x,2.333,-.405,1.363,.427,.055,hue)
    box(x,2.333,-.363,1.296,.363,.04,ink)
    sign(left?'HOT SOCKET':'SUGARVOLT',x,2.343,-.34,1.06,.144,ink,left?'#ffae67':'#fff46e')
    for(let j=0;j<3;j++)box(x+s*(.38-j*.096),2.222,-.337,.073,.025,.01,j===0?gold:hue)
    for(let j=0;j<5;j++){
      const angle=.057+j*.087
      const r=.63-j*.015
      box(s*.046+s*r*Math.cos(angle),2.126+.044*j+r*Math.sin(angle),
        -.144-j*.02,2*r,.071,.325,j===0?plum:j%2?gold:ivory,s*angle)
    }
    diamond(s*1.21,2.68,-.104,.087,gold)
    diamond(s*1.138,2.776,-.104,.045,ivory)
  }
  box(0,2.436,-.118,2.026,.533,.484,velvet)
  box(0,2.436,.126,1.989,.48,.056,gold)
  box(0,2.436,.164,1.95,.432,.052,ink)
  sign('Z-PIX 64',0,2.453,.193,1.08,.278,ink,ivory)
  for(const s of sides){
    box(s*.78,2.431,.133,.428,.537,.195,ink)
    box(s*.78,2.431,.233,.386,.489,.024,s<0?teal:plum)
  }
  for(const [w,h] of [[.291,.092],[.092,.291]])box(-.78,2.431,.261,w,h,.046,electric)
  for(const [x,y,hue] of [[.707,2.365,gold],[.852,2.486,hot]]){
    diamond(x,y,.263,.132,ink)
    diamond(x,y,.28,.092,hue)
  }
  box(0,2.15,.054,1.103,.135,.242,velvet)
  sign('SPELLBOUND',0,2.15,.177,.94,.121,velvet,gold)
  // Left demo kiosk.
  box(-2.62,.326,.945,.594,.041,.211,hot)
  box(-2.62,.906,.85,.712,.9,.065,ink)
  for(const s of sides){
    box(-2.62+s*.152,.168,1.095,.022,.275,.015,hot)
    box(-2.62+s*.34,.91,.925,.03,.921,.115,hot)
    box(-2.62+s*.177,1.439,.91,.396,.048,.097,hot,-s*.456)
    diamond(-2.62+s*.112,1.403,.934,.052,gold)
  }
  box(-2.62,1.357,.91,.713,.043,.079,ink)
  box(-2.62,.407,1,.67,.149,.035,hot)
  // Right launch stack. The stained-glass eye comes from Vitreel, the
  // character on the eight copies of Glasswake below it.
  for(const p of prims.filter(p=>p.game&&p.face==='top'))
    sign(p.title.toUpperCase(),p.x,p.y+p.h/2,p.z+p.d/2+.002,p.w-.006,p.h-.009,ink,gold)
  box(2.05,.774,.742,.568,.493,.046,velvet)
  box(2.05,1.005,.742,.599,.056,.074,gold)
  for(const s of sides)box(2.05+s*.281,.773,.775,.026,.445,.043,gold)
  for(const [w,hue,j] of [[.388,ink,0],[.348,gold,1],[.308,'#3045cf',2],[.24,ink,3],[.19,hot,4]])
    diamond(2.05,1.235,.772+.026*j,w,hue)
  box(2.05,1.235,.915,.237,.08,.033,gold)
  diamond(2.05,1.235,.956,.082,ink)
  diamond(2.035,1.253,.975,.019,ivory)
  for(const s of sides){
    box(2.05+s*.217,1.131,.871,.048,.285,.04,electric,s*.465)
    diamond(2.05+s*.235,1.35,.872,.058,gold)
    box(2.05,.286+s*.04,1.204,.53,.017,.009,s<0?gold:electric)
  }
}

export function gameShelf(b){
  const prims=b.prims.filter(p=>p.kind!=='label'||p.y<2).map(p=>{
    if(p.img)return gamePack(p)
    if(p.text)return ticket(p)
    // The new arcade cabinet takes the place of the narrow poster post.
    if(p.kind==='box'&&p.x===-2.62&&p.w===.035)
      return {...p,z:.976,w:.384,h:.31,d:.229,color:ink}
    if(finish[p.color])return {...p,color:finish[p.color]}
    return p
  })
  showcase(prims)
  return {...b,prims}
}
