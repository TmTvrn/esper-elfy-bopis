// Optional private print tool. Run with Node and @napi-rs/canvas 0.1.100
// available. The floor uses the checked-in sheets and needs no dependency.
import {writeFile} from 'node:fs/promises'
import {games,gameSheetSize,publishers} from '../floor/game-shelf.js'
import {drawing,createCanvas,loadImage} from './cover-art.mjs'
const sheet=createCanvas(gameSheetSize,gameSheetSize)
const c=sheet.getContext('2d')
const {black,paper,gold,aqua,tau,rect,polygon,disc,star,gradient,type,seal,galleryWindow,character,stars}=drawing(c)

function spellbook(g,art,w){
  rect(0,0,w,492,gradient(0,492,black,g.color,'#331441',black))
  stars(w,'#fff5cace')
  for(const side of [-1,1]){
    const x=side<0?14:w-14
    rect(x-1,22,2,436,gold)
    for(const y of [52,298,428])star(x,y,10,4,gold)
  }
  const cx=w/2
  for(const [radius,col] of [[143,gold],[140,black],[135,gold],[133,g.color],[115,'#211134']]){
    disc(cx,192,radius,col)
    polygon(col,cx-radius,184,cx,30,cx+radius,184)
  }
  for(let j=0;j<32;j++){
    const a=tau*j/32
    star(cx+125*Math.cos(a),192+125*Math.sin(a),j%4?2.6:7.5,4,gold)
  }
  for(const dx of [-1,1])for(let i=0;i<5;i++)
    polygon(i%2?gold:paper,cx,350,cx+dx*(w*.43-i*5),310-i*6,
      cx+dx*(w*.43-i*5),303-i*6,cx,337)
  if(g.key==='14'||g.key==='21'){
    const halo=c.createRadialGradient(cx,175,20,cx,175,116)
    halo.addColorStop(0,'#fff7c2')
    halo.addColorStop(.8,g.key==='14'?'#f09dcb':'#bde8fc')
    halo.addColorStop(1,g.color)
    disc(cx,192,115,halo)
    c.save()
    c.shadowColor=paper
    c.shadowBlur=8
    c.drawImage(art,cx-145,43,290,290)
    c.restore()
  }
  character(art,cx,188,g.key==='33'?302:290)
  rect(0,360,w,74,'#19102adc')
  const foil=gradient(332,84,paper,gold,'#d87320')
  type(g.title.toUpperCase(),cx,391,w-24,53,foil,'serif',black,9)
  for(const side of [-1,1])rect(cx+side*w*.265-w*.185,431,w*.37,2,gold)
  star(cx,432,9,4,gold)
}
function action(g,art,w){
  rect(0,0,w,492,black)
  for(let i=-9;i<=3;i++){
    const y=478+42*i
    polygon(i%3===0?g.color:'#262252',-2,y,w,y-185,w,y-166,-2,y+19)
  }
  polygon(g.color,0,185,w,40,w,210,0,355)
  polygon('#ffc758',0,327,w,182,w,189,0,334)
  for(let i=0;i<8;i++)
    polygon(aqua,0,212+i*8,113-i*9,160+i*12,0,216+i*8)
  character(art,w/2,199,308,g.key==='16'?-.12:.07)
  polygon(black,-2,357,w,304,w,418,0,462)
  c.save()
  c.translate(w/2,384)
  c.rotate(-.105)
  const size=g.key==='18'?49:70
  type(g.title.toUpperCase(),5,6,w-28,size,g.color,'speed',black,9)
  type(g.title.toUpperCase(),0,0,w-28,size,paper,'speed',black,4)
  c.restore()
  for(let i=0;i<8;i++)polygon(g.color,w-27-i*14,430,w-19-i*14,430,w-26-i*14,443,w-34-i*14,443)
}
function puzzle(g,art,w){
  rect(0,0,w,492,g.color)
  disc(w/2,183,154,'#fff1a5')
  for(let i=0;i<20;i++){
    const a=tau*i/20,x=w/2,y=185
    polygon('#ffffff3d',x,y,x+335*Math.cos(a),y+335*Math.sin(a),
      x+335*Math.cos(a+.105),y+335*Math.sin(a+.105))
    star(x+154*Math.cos(a),y+154*Math.sin(a),i%2?6:15,5,i%2?paper:'#fff340')
  }
  character(art,w/2,186,283,-.07)
  for(let i=-1;i<8;i++){
    disc(i*w/6,397+11*Math.sin(i),67,'#492368')
    disc(i*w/6,406+11*Math.sin(i),65,'#6336a6')
  }
  const cap=g.title.length>8?56:69
  type(g.title,w/2,396,w-24,cap,'#ff569a','sans',black,15)
  type(g.title,w/2,387,w-24,cap,'#fff478','sans','#56225a',6)
  stars(w,'#fffadb99')
}
function cover(g,art){
  const [x,y,w,h]=g.cover.crop,pub=publishers[g.imprint]
  c.save()
  c.translate(x,y)
  c.beginPath();c.rect(0,0,w,h);c.clip()
  ;({spell:spellbook,socket:action,sugar:puzzle})[g.imprint](g,art,w)
  rect(0,0,w,31,pub.ink)
  rect(0,31,w,3,pub.foil)
  type('Z-PIX 64',62,16,103,17,paper,'speed')
  rect(w-82,7,70,17,pub.foil)
  type('VOL. '+g.key,w-47,15,58,10,black)
  rect(0,451,w,41,pub.ink)
  rect(0,448,w,3,pub.foil)
  seal(w/2-92,471,17,g.imprint)
  type(pub.name.toUpperCase(),w/2+18,472,164,18,paper,g.imprint==='spell'?'serif':'sans')
  c.restore()
}
function spine(g){
  const [x,y,w,h]=g.spine.crop,pub=publishers[g.imprint]
  rect(x,y,w,h,pub.ink)
  rect(x+3,y+54,w-6,h-106,g.color)
  rect(x,y+45,w,5,pub.foil)
  rect(x,y+h-48,w,5,pub.foil)
  seal(x+w/2,y+22,Math.min(17,w*.35),g.imprint)
  type('64',x+w/2,y+h-22,Math.min(44,w-10),23,paper,'speed')
  c.save()
  c.translate(x+w/2,y+h/2)
  c.rotate(Math.PI/2)
  type(g.title.toUpperCase(),0,0,h*.672,Math.min(w*.65,48),paper,
    {spell:'serif',socket:'speed',sugar:'sans'}[g.imprint],pub.ink,6)
  c.restore()
}
rect(0,0,gameSheetSize,gameSheetSize,black)
for(const g of games){
  const ref=new URL('../casting/refs/'+g.character+'.jpg',import.meta.url)
  const art=galleryWindow(await loadImage(ref))
  cover(g,art)
  if(g.spine)spine(g)
}
const pocket=createCanvas(254,254),preview=pocket.getContext('2d')
preview.imageSmoothingQuality='high'
preview.drawImage(sheet,0,0,254,254)
for(const [file,canvas] of [['48',sheet],['49',pocket]]){
  const out=new URL('../prints/'+file+'.webp',import.meta.url)
  await writeFile(out,canvas.toBuffer('image/webp',93))
}
