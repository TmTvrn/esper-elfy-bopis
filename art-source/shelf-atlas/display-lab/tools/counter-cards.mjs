// Optional reprint with @napi-rs/canvas 0.1.100 and the private Gallery.
// The handset on each jacket is drawn by the same function as its demo.
import {writeFile} from 'node:fs/promises'
import {counterCards} from '../floor/counter-cards.js'
import {gameSheetSize,publishers} from '../floor/game-shelf.js'
import {drawing,createCanvas,loadImage} from './cover-art.mjs'
const sheet=createCanvas(gameSheetSize,gameSheetSize)
const c=sheet.getContext('2d')
const {black,paper,gold,aqua,rect,polygon,disc,star,gradient,type,seal,galleryWindow,character}=drawing(c)
const red='#fc3344',blue='#0159dd',lemon='#fff66a'
const pictures=new Map()
async function sprite(id){
  if(!id)return null
  if(!pictures.has(id)){
    const img=await loadImage(new URL('../casting/refs/'+id+'.jpg',import.meta.url))
    pictures.set(id,galleryWindow(img))
  }
  return pictures.get(id)
}

function bevel(x,y,w,h,r,color){
  polygon(color,x+r,y,x+w-r,y,x+w,y+r,x+w,y+h-r,x+w-r,y+h,x+r,y+h,x,y+h-r,x,y+r)
}
function radial(x,y,size,tint){
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8
    polygon(tint,x,y,x+size*Math.cos(a),y+size*Math.sin(a),
      x+size*Math.cos(a+.13),y+size*Math.sin(a+.13))
  }
}
function foil(x,y,r,col){
  disc(x,y,r,black)
  disc(x,y,r*.88,col)
  polygon(paper,x-.5*r,y-.3*r,x,y-.78*r,x+.52*r,y-.32*r,x,y+.65*r)
  polygon(black,x-.26*r,y-.26*r,x+.03*r,y-.5*r,x+.3*r,y-.28*r,x,y+.31*r)
}
function hero(card,w,h,art){
  const {color,trim,title,key}=card
  rect(0,0,w,h,gradient(0,h,black,color,black))
  bevel(6,12,w-12,h-22,22,trim)
  bevel(10,16,w-20,h-30,20,color)
  const x=w/2
  radial(x,227,406,'#fafafa38')
  for(let j=0;j<4;j++)rect(4,83+j*8,w-8,4,j%2?paper:trim)
  bevel(20,83,w-40,288,20,black)
  bevel(23,87,w-46,278,18,gradient(90,280,paper,trim,color))
  for(let i=0;i<12;i++)for(let j=0;j<14;j++){
    const u=36+i*19,v=118+j*16
    if(u<w-30)disc(u,v,3.2,'#fffffff0')
  }
  polygon('#ffffff64',24,124,57,88,89,88,24,157)
  // Pierced hanging tab, bolt, individually numbered seal and identification stripe.
  bevel(x-30,9,60,12,5,black)
  polygon(gold,x-21,24,x+24,24,x+9,43,x+33,43,x-13,104,x-6,69,x-31,69)
  type('HERO HALL',x,56,w-24,35,paper,'speed',black,9)
  character(art,x,225,Math.min(w-12,266))
  foil(35,344,22,trim)
  bevel(w-68,327,58,31,5,black)
  type('Nº '+key.slice(1).toUpperCase(),w-39,342,45,15,trim)
  bevel(7,367,w-14,57,12,black)
  type(title.toUpperCase(),x,391,w-28,title.length>12?23:28,paper,'speed')
  rect(34,414,w-68,3,trim)
}
function pair(card,w,h,a,b){
  const robot=card.key==='robots',trim=robot?aqua:lemon
  const names=card.title.split(' & ')
  rect(0,0,w,h,card.color)
  for(const i of [0,1]){
    const x=w*(.25+i*.5)
    const color=i?(robot?'#dd5827':'#b03076'):card.color
    rect(i*w/2,0,w/2,h,color)
    bevel(i*w/2+8,81,w/2-16,246,16,black)
    bevel(i*w/2+14,86,w/2-28,234,12,gradient(90,220,trim,paper,color))
    character(i?b:a,x,205,w*.508)
    type(names[i].toUpperCase(),x,360,w*.445,23,paper,'speed',black,9)
    rect(x-w*.19,383,w*.38,5,trim)
    for(let u=0;u<3;u++)rect(i*w/2+18+u*17,297,12,9,trim)
  }
  bevel(4,6,w-8,78,12,black)
  type(card.kind.toUpperCase(),w/2,43,w-42,39,trim,'speed')
  foil(w/2,307,29,red)
}
function dpad(x,y,r){
  disc(x,y,r,black)
  for(const [w,h] of [[1.47,.51],[.51,1.47]])rect(x-r*w/2,y-r*h/2,r*w,r*h,aqua)
}
function button(x,y,r,color){
  disc(x,y,r*1.12,black)
  disc(x,y,r*.82,color)
  disc(x-r*.19,y-r*.28,r*.24,paper)
}
function puck(card,w,h){
  const x=w/2,y=h*.49
  rect(0,0,w,h,gradient(0,h,black,card.color,blue))
  radial(x,y,540,'#7485ff89')
  disc(x,y,136,black)
  disc(x,y,130,aqua)
  disc(x,y,124,card.color)
  disc(x,y,113,paper)
  disc(x,y-13,87,black)
  disc(x,y-13,79,'#515dad')
  for(const s of [-1,1]){
    const u=x+s*72
    button(u,y+28,29,s<0?red:gold)
    for(let j=0;j<3;j++)rect(x+s*96-11,y-52+j*10,22,5,black)
  }
  dpad(x,y-20,54)
  type('64',x,y+87,42,18,black,'speed')
  rect(0,0,w,54,black)
  type('Z-PIX 64',x,28,149,23,aqua,'speed')
  type('CLICK PUCK',x,h-42,Math.min(340,w-26),43,paper,'speed',black,10)
}
function kit(w,h,a){
  rect(0,0,w,h,'#491f5c')
  rect(8,7,w-16,h-14,paper)
  bevel(12,12,w-24,h-24,10,'#aa3875')
  radial(w*.69,117,280,'#ffd77854')
  character(a,w*.72,h*.51,171,.03)
  type('BLOT’S',90,51,140,39,lemon,'serif',black,6)
  type('PRINTING KIT',90,94,136,24,paper,'sans',black,6)
  for(const [i,l] of ['A','B','C'].entries()){
    const x=26+48*i,y=145+(i%2?16:0)
    rect(x,y-18,40,53,black)
    rect(x,y-18,40,42,i%2?gold:aqua)
    type(l,x+19,y+2,24,27,black,'serif')
  }
}
function racers(w,h){
  rect(0,0,w,h,black)
  const pitch=w/3
  for(let j=0;j<3;j++){
    const x=pitch*j,color=[red,blue,'#12a47b'][j]
    rect(x+4,4,pitch-8,h-8,paper)
    rect(x+4,4,pitch-8,56,color)
    type('SKYLINE',x+pitch/2,32,pitch-28,30,paper,'speed')
    bevel(x+9,67,pitch-18,98,12,black)
    for(let k=0;k<4;k++)rect(x+18,92+12*k,99-k*14,6,aqua)
    polygon(color,x+36,139,x+27,78,x+87,109,x+169,119,x+135,142)
    polygon(gold,x+38,121,x+81,89,x+143,118)
    polygon(blue,x+65,108,x+82,94,x+110,110)
    for(const k of [53,128])button(x+k,142,16,aqua)
    type('GLIDER 0'+(j+1),x+pitch/2,189,pitch-41,19,black,'speed')
  }
}

// Loose cabinets keep their own screen, controls and livery. Match each
// one to the jacket using the release number on the software wall.
function handset(g,x,y,w,h,art){
  const flat=w/h>1.22,wide=w/h>2,cockpit=g.key==='18'
  const trim=publishers[g.imprint].foil
  c.save()
  c.translate(x-w/2,y-h/2)
  const r=Math.min(w,h)
  bevel(0,0,w,h,.1*r,black)
  bevel(.02*r,.02*r,w-.04*r,h-.04*r,.075*r,trim)
  bevel(.04*r,.04*r,w-.08*r,h-.08*r,.069*r,g.color)
  const sw=w*(flat?.54:.83),sh=h*(flat?.81:.58)
  const sx=w/2,sy=h*(flat?.46:.392)
  bevel(sx-sw/2-3,sy-sh/2-3,sw+6,sh+6,.048*r,black)
  const glow=c.createRadialGradient(sx,sy,6,sx,sy,sh*.56)
  glow.addColorStop(0,paper);glow.addColorStop(1,'#182450')
  rect(sx-sw*.46,sy-sh*.42,sw*.92,sh*.84,glow)
  character(art,sx,sy,Math.min(sw*.88,sh*.86))
  for(let j=0;j<4;j++)rect(sx-sw*.44+j*.07*r,sy-sh*.4,.055*r,.024*r,aqua)
  const cy=h*(flat?.54:.8),cx=w*(flat?.124:.244)
  if(cockpit){
    for(const s of [-1,1]){
      const u=s<0?cx:w-cx
      bevel(u-.13*r,h*.54,.26*r,.27*r,.031*r,black)
      rect(u-.04*r,h*.339,.08*r,.341*r,paper)
      button(u,h*.35,r*.125,red)
    }
  }else{
    const size=wide?.195:.148
    dpad(cx,cy,r*size)
    button(w-cx-r*.065,cy+r*.062,r*size*.61,gold)
    button(w-cx+r*.077,cy-r*.057,r*size*.61,red)
  }
  type('Z-PIX',w/2,h*(flat?.916:.93),r*.298,r*.063,paper,'speed',black,5)
  c.restore()
}
function portable(card,w,h,art){
  const {game:g,style}=card,wide=w/h>1.18,cart=style==='cartridge'
  const {foil:trim,ink}=publishers[g.imprint]
  rect(0,0,w,h,ink)
  if(style==='demo')return handset(g,w/2,h/2,w,h,art)
  rect(0,h*.107,w,h*.754,gradient(h*.1,h*.78,g.color,ink))
  radial(w*.5,h*.47,w+h,'#fff4b33b')
  rect(0,0,w,h*.107,ink)
  type('Z-PIX 64',w*.205,h*.053,w*.35,h*.059,paper,'speed')
  type(cart?'CARTRIDGE':'POCKET PIXELS',w*.748,h*.053,w*.397,h*.05,trim)
  rect(0,h*.105,w,4,trim)
  if(cart){
    character(art,w*.5,h*.418,h*.574)
    for(let i=0;i<9;i++)rect(w*(.342+.036*i),h*.914,w*.022,h*.088,gold)
  }else{
    const tall=['16','21'].includes(g.key)
    const shape=({16:.577,17:.858,18:1.497,20:2.506})[g.key]||.76
    const rh=Math.min(h*.536,w*.73/shape),rw=rh*shape
    c.save()
    c.translate(w*(wide?.675:.413),h*.406)
    c.rotate(tall?-.126:-.061)
    handset(g,0,0,rw,rh,art)
    c.restore()
    const x=w*(wide?.215:.738),y=h*(wide?.407:.445)
    if(g.key==='21'||g.key==='16'){
      disc(x,y,w*.205,g.key==='21'?'#bde8fc':'#ff999b')
      radial(x,y,w*.225,'#ffffff54')
    }
    character(art,x,y,Math.min(h*.514,w*.466))
  }
  bevel(6,h*.686,w-12,h*.199,7,ink)
  type(g.title.toUpperCase(),w/2,h*.772,Math.min(w*.91,h*1.58),h*.114,paper,
    g.imprint==='spell'?'serif':'speed',black,6)
  if(!cart){
    seal(w*.2,h*.936,h*.054,g.imprint)
    type(g.publisher.toUpperCase(),w*.555,h*.938,w*.495,h*.051,trim)
  }
}

rect(0,0,sheet.width,sheet.height,black)
for(const card of counterCards.values()){
  const [x,y,w,h]=card.crop
  c.save()
  c.translate(x,y)
  c.beginPath();c.rect(0,0,w,h);c.clip()
  const art=await sprite(card.character)
  if(card.style==='hero')hero(card,w,h,art)
  else if(card.style==='stamp')kit(w,h,art)
  else if(card.style==='racers')racers(w,h)
  else if(card.partner)pair(card,w,h,art,await sprite(card.partner))
  else if(card.game)portable(card,w,h,art)
  else puck(card,w,h)
  c.restore()
}
const far=createCanvas(158,158),preview=far.getContext('2d')
preview.imageSmoothingQuality='high'
preview.drawImage(sheet,0,0,158,158)
for(const [file,canvas] of [['50',sheet],['51',far]])
  await writeFile(new URL('../prints/'+file+'.webp',import.meta.url),canvas.toBuffer('image/webp',93))
