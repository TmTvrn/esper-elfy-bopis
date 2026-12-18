// Only the Odd Orchid word mark is on this sheet. Its two knits are
// sculpted separately, including the cords, fasteners and heart inset.
import {CanvasTexture,MeshBasicMaterial,SRGBColorSpace} from 'three'
import {batch} from './toy-workshop.js'
import {kits,samples} from './knitrail-feature.js'

const W=2048,H=1200
const cards=[[8,8,408,510],[427,8,408,510],[846,8,512,512],null,
  [1369,8,348,508],[1728,8,312,183],[1450,782,512,256]]
const patch=[[8,534,354,290],[376,533,381,244],cards[2],cards[2],
  [770,534,224,211],[1728,205,312,168],[1207,556,575,177]]
const logo=[[7,844,334,150],[356,844,334,134]]
const spare=[1803,414,212,319]
const price=i=>[8+i*292,1063,274,60]
const prompt=i=>[8+i*205,1135,190,54]
const names=['UFO JACKET','RAIN CAPE','SORBET KNIT','HEART KNIT','BOHEMIAN','VELVET ZIP','PACKIER']
const brand=['Basement UFO','Cloudberry Rain','Odd Orchid','','Bohemian Blends','Velvet Zip','Packier']
function job(i,kind,dest,src){
  const key=kits[i].key
  const base=i===6?'astra/finishing/packier/':'claude/vendor-production/derivatives/game/faces/'+key+'/'
  const path='../studies/'+base+kind+(i===6?'':'-512')+'.webp'
  return {key,kind,dest,src,path}
}
export const plates=[
  job(0,'face',cards[0],[52,1,408,510]),job(1,'face',cards[1],[52,1,408,510]),
  job(2,'mark',cards[2]),job(4,'face',cards[4],[81,2,348,508]),
  job(5,'face-2',cards[5],[0,106,512,300]),job(6,'packier-card',cards[6]),
  job(0,'mark',patch[0],[0,45,512,420]),job(1,'mark',patch[1],[0,89,512,328]),
  job(4,'mark',patch[4],[0,0,512,483]),job(5,'face',patch[5],[68,155,317,171]),
  job(6,'packier',patch[6]),job(5,'mark',spare,[82,0,344,512]),
  job(0,'face-2',logo[0],[0,14,512,230]),job(1,'face-2',logo[1],[0,27,512,205])
]

export function printRun(embedded,onReady){
  const art=new MeshBasicMaterial({alphaTest:.44})
  if(typeof document==='undefined')return art
  const sheet=document.createElement('canvas')
  sheet.width=W
  sheet.height=H
  const c=sheet.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  function type([x,y,w,h],text,tint,px){
    c.fillStyle=tint
    c.font='900 '+px+'px system-ui,sans-serif'
    c.fillText(text,x+w/2,y+.463*h,w-4)
  }
  for(const [i,p] of kits.entries()){
    const [x,y]=price(i),ivory='#fff0d7'
    type([x,y,182,60],names[i],ivory,54)
    type([x+185,y,88,60],'$'+p.price,'#'+p.trim.toString(16).padStart(6,'0'),55)
    type(prompt(i),samples[i].cue,ivory,46)
    if(cards[i])type(cards[i],brand[i],i===1?'#2b1937':ivory,63)
  }
  art.map=new CanvasTexture(sheet)
  art.map.colorSpace=SRGBColorSpace
  art.map.anisotropy=4
  Promise.all(plates.map(async({path,dest,src},n)=>{
    const img=new Image()
    img.src=embedded?.[n]??new URL(path,import.meta.url).href
    try{await img.decode()}catch{return}
    c.clearRect(...dest)
    c.save()
    if(dest===cards[4]){
      // Clip the bleeds to the tag's diagonal shoulders and round foot.
      const [x,y,w,h]=dest
      c.beginPath()
      c.moveTo(x+61,y)
      c.lineTo(x+w-61,y)
      c.lineTo(x+w,y+62)
      c.lineTo(x+w,y+h-21)
      c.quadraticCurveTo(x+w,y+h,x+w-21,y+h)
      c.lineTo(x+21,y+h)
      c.quadraticCurveTo(x,y+h,x,y+h-21)
      c.lineTo(x,y+62)
      c.closePath()
      c.clip()
    }
    c.drawImage(img,...(src??[]),...dest)
    c.restore()
  })).then(()=>{
    art.map.needsUpdate=true
    onReady?.()
  })
  return art
}

export function signs(){
  const g=batch(W,H)
  for(const [i,{x}] of kits.entries()){
    g.put(price(i),x,156,909,Math.min(565,kits[i].span-122),94)
    g.put(prompt(i),x,825,901,Math.min(385,65*samples[i].cue.length+73),82)
    if(i<2)g.put(cards[i],x,2541,418,714)
  }
  g.put(cards[2],-289,2738,427,1236)
  g.put(cards[5],kits[5].x,2484,417,628)
  g.put(cards[6],kits[6].x,2484,417,619)
  return g.finish()
}

export function print(i,width,kind='patch'){
  const g=batch(W,H)
  const plate=kind==='card'?cards[i]:patch[i]
  g.put(plate,0,0,0,width)
  return g.finish()
}

export function pocketCard(){
  const g=batch(W,H)
  g.put(cards[5],0,298,2,182)
  g.put(patch[5],0,153,2,267)
  return g.finish()
}

export function restockMark(i){
  const g=batch(W,H)
  g.put(i<2?logo[i]:i===5?spare:patch[i],0,0,0,[271,245,204,204,184,128,252][i])
  return g.finish()
}
