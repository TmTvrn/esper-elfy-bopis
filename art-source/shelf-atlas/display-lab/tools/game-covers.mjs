// Optional private print tool. Run with Node and @napi-rs/canvas 0.1.100
// available. The floor uses the checked-in sheets and needs no dependency.
import {createRequire} from 'node:module'
import {writeFile} from 'node:fs/promises'
import {games,gameSheetSize,publishers} from '../floor/game-shelf.js'
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('@napi-rs/canvas')
const sheet=createCanvas(gameSheetSize,gameSheetSize)
const c=sheet.getContext('2d')
const black='#12112b',paper='#fff5df',gold='#ffce51',aqua='#74faff'
const tau=Math.PI*2
function rect(x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}
function polygon(color,...coords){
  c.fillStyle=color
  c.beginPath()
  c.moveTo(coords[0],coords[1])
  for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
  c.closePath()
  c.fill()
}
function disc(x,y,r,color){
  c.fillStyle=color
  c.beginPath()
  c.arc(x,y,r,0,tau)
  c.fill()
}
function star(x,y,r,n,color){
  const xy=[]
  for(let i=0;i<2*n;i++){
    const a=tau*i/(2*n),d=r*(i%2?.43:1)
    xy.push(x+Math.sin(a)*d,y-Math.cos(a)*d)
  }
  polygon(color,...xy)
}
function gradient(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
}

// Set the cap height and total width independently. Even the 46-pixel
// folio spine has its own border, title, seal and platform tab.
function type(text,x,y,w,h,color,font='sans',outline=null,stroke=4){
  c.save()
  c.font=(font==='speed'?'italic ':'')+'bold 90px "DejaVu '+(font==='serif'?'Serif':'Sans')+'"'
  c.textAlign='center'
  c.textBaseline='alphabetic'
  c.lineJoin='round'
  const m=c.measureText(text)
  const a=m.actualBoundingBoxAscent,b=m.actualBoundingBoxDescent
  c.translate(x,y)
  c.scale(w/(m.width+3),h/(a+b))
  if(outline){
    c.strokeStyle=outline
    c.lineWidth=stroke
    c.strokeText(text,0,(a-b)/2)
  }
  c.fillStyle=color
  c.fillText(text,0,(a-b)/2)
  c.restore()
}
function seal(x,y,r,imprint){
  c.save()
  c.translate(x,y)
  c.scale(r,r)
  if(imprint==='spell'){
    polygon(gold,-1,-.48,-.22,-.32,0,.06,.22,-.32,1,-.48,.8,.5,0,.84,-.8,.5)
    star(0,-.58,.44,4,paper)
    polygon('#96266c',0,0,.22,.24,0,.56,-.22,.24)
  }else if(imprint==='socket'){
    polygon('#ff5228',-.96,-.89,.42,-.89,.08,-.26,.96,-.26,-.24,.99,0,.17,-.92,.17)
    polygon(paper,-.83,-.62,-.22,-.62,-.48,-.23,-.94,-.23)
  }else{
    disc(0,0,.99,'#ff4797')
    star(0,0,.89,5,'#ffef53')
    disc(-.16,-.06,.08,black)
    disc(.16,-.06,.08,black)
  }
  c.restore()
}

// Build a clipping path around the connected neutral Gallery backdrop.
// Internal silver, grey and white details stay inside the printed window.
function galleryWindow(photo){
  const {width:w,height:h}=photo
  const scan=createCanvas(w,h).getContext('2d')
  scan.drawImage(photo,0,0)
  const {data}=scan.getImageData(0,0,w,h)
  const matte=new Uint8Array(w*h),queue=new Uint32Array(w*h)
  let read=0,write=0
  function offer(i){
    if(matte[i])return
    const j=i*4,r=data[j],g=data[j+1],b=data[j+2]
    if(Math.max(Math.abs(r-123),Math.abs(g-123),Math.abs(b-123))>17)return
    matte[i]=1
    queue[write++]=i
  }
  for(let x=0;x<w;x++){offer(x);offer(x+w*(h-1))}
  for(let y=0;y<h;y++){offer(w*y);offer(w*y+w-1)}
  while(read<write){
    const i=queue[read++]
    if(i%w)offer(i-1)
    if(i%w<w-1)offer(i+1)
    if(i>=w)offer(i-w)
    if(i<w*(h-1))offer(i+w)
  }
  if(write<w*h*.06||write>w*h*.96)throw Error('Unexpected Gallery background')
  const path=new Path2D()
  for(let y=0;y<h;y++){
    let start=-1
    for(let x=0;x<=w;x++){
      if(x<w&&!matte[y*w+x]){
        if(start<0)start=x
      }else if(start>=0){
        path.rect(start,y,x-start,1)
        start=-1
      }
    }
  }
  const decal=createCanvas(w,h),art=decal.getContext('2d')
  art.clip(path)
  art.drawImage(photo,0,0)
  return decal
}
function character(art,x,y,size,angle=0){
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.shadowColor='#110429db'
  c.shadowOffsetY=7
  c.shadowBlur=8
  c.drawImage(art,-size/2,-size/2,size,size)
  c.restore()
}
function stars(w,color){
  for(let j=0;j<36;j++)
    star((19+j*117.883)%w,44+(j*61.5)%288,j%5?2.3:6,4,color)
}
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
