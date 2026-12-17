// Keep the wide department signs, small stamps and cut-down package
// studies on a single sheet. The two flexible packs also bend their art
// through the side seams. Each rigid box has its own portrait crop.
import {CanvasTexture,MeshBasicMaterial,SRGBColorSpace} from 'three'
import {batch} from './toy-workshop.js'
import {controls,deck,kits} from './pillowforts-feature.js'

const W=2048,H=1216
const cover=kits.map(({w,h},i)=>[9+i*404,8,384,Math.round(384*h/w)])
const stamps=[[12,540,302,117],[334,535,178,122],[535,542,265,116],[826,536,121,114],[978,536,112,126]]
const ticket=i=>[8+i*405,1035,390,74]
const cue=i=>[10+i*336,1125,305,76]
const snug=[8,684,512,328],pogo=[540,695,502,274]
const hem=[1083,692,503,89],tray=[1083,799,508,66],moon=[1618,531,392,165]
const glow=[1607,744,403,160]
const paper='#fff3d7',plum='#311635'
const names=['PHANTOM PICNIC','PLUSHTOSH','SNUGBUG HOME','PEPPERMOON','BLOBLIGHT']
const tint=i=>'#'+kits[i].trim.toString(16).padStart(6,'0')
export const plates=kits.flatMap(({key},i)=>['face','face-2','mark'].map(kind=>({i,key,kind})))
  .concat({i:5,key:'gear__pogoform-play-furniture',kind:'face'})

export function printRun(embedded,onReady){
  const art=new MeshBasicMaterial({alphaTest:.42})
  if(typeof document==='undefined')return art
  const sheet=document.createElement('canvas')
  sheet.width=W
  sheet.height=H
  const c=sheet.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  function type([x,y,w,h],text,ink,size){
    c.font='900 '+size+'px system-ui,sans-serif'
    c.fillStyle=ink
    c.fillText(text,x+w/2,y+h*.47,w-10)
  }
  function glint(x,y,r,color){
    c.fillStyle=color
    c.beginPath()
    c.moveTo(x,y-r)
    c.lineTo(x+r*.22,y-r*.2)
    c.lineTo(x+r,y)
    c.lineTo(x+r*.22,y+r*.2)
    c.lineTo(x,y+r)
    c.lineTo(x-r*.22,y+r*.2)
    c.lineTo(x-r,y)
    c.lineTo(x-r*.22,y-r*.2)
    c.fill()
  }
  // The printed word marks are RGB on black. A light fabric or a star
  // field shows behind the contour once the black margin is clear.
  function cut(image,src,dest){
    const [x,y,w,h]=dest
    c.drawImage(image,...src,x,y,w,h)
    const patch=c.getImageData(x,y,w,h),p=patch.data
    for(let k=0;k<p.length;k+=4)
      if(Math.max(p[k],p[k+1],p[k+2])<17)p[k+3]=0
    c.putImageData(patch,x,y)
  }
  function pack(i,{face,mark,'face-2':other}={}){
    const [x,y,w,h]=cover[i]
    c.save()
    c.translate(x,y)
    c.fillStyle=['#252440','#ceb4dd','#edd9b0','#101931','#210f24'][i]
    c.fillRect(0,0,w,h)
    if(!face||!other)type([0,0,w,h],names[i],i===1||i===2?plum:paper,50)
    else if(i===0){
      for(const s of [-1,1]){
        for(let j=0;j<9;j++)for(let k=0;k<2;k++){
          c.fillStyle=['#a53049','#fec9b6','#f26663'][(j+k)%3]
          c.fillRect((s<0?0:w-30)+15*k,248+17*j,15,17)
        }
        glint(192+s*164,193,17,paper)
        glint(192+s*150,446,18,paper)
      }
      if(mark)c.drawImage(mark,9,32,494,192,29,18,326,127)
      c.drawImage(face,4,212,504,193,39,222,306,118)
      c.drawImage(other,8,14,496,36,0,398,w,32)
      glint(192,458,23,'#f6c6cd')
    }else if(i===1){
      c.drawImage(other,8,43,496,329,0,28,w,255)
      c.drawImage(face,11,33,490,63,0,282,w,53)
    }else if(i===2){
      for(let j=0;j<14;j++){
        for(let k=0;k<14;k++){
          c.fillStyle=['#fff0c5','#f5d399','#d5933c'][(j%2)+(k%2)]
          c.fillRect(j*28,k*27,28,27)
        }
      }
      if(mark)c.drawImage(mark,0,0,512,256,49,50,286,143)
      c.drawImage(other,0,17,512,94,7,227,w-14,68)
    }else if(i===3){
      for(const s of [-1,1]){
        const x=192+s*139
        for(let j=0;j<4;j++)glint(x+s*(j%2?20:-16),116+51*j,j%2?9:17,j%2?'#a83665':paper)
        glint(x-s*20,191,6,'#8ed5ee')
      }
      c.drawImage(other,2,21,508,205,75,0,234,94)
      c.drawImage(face,128,128,255,376,121,93,142,210)
    }else{
      c.drawImage(face,0,23,512,208,0,0,384,156)
      c.drawImage(other,0,104,512,343,0,161,384,257)
      for(let j=-3;j<=3;j++)glint(w/2+47*j,446,j?10:18,j%2?'#a4f6ff':'#ffbe37')
    }
    if(i===1||i===2){
      c.fillStyle=plum
      for(const y of [12,h-14])for(let j=0;j<16;j++)c.fillRect(5+j*24,y,14,4)
    }
    c.restore()
  }
  for(const [i,p] of kits.entries()){
    pack(i)
    const [x,y]=ticket(i)
    type([x,y,283,74],names[i],paper,60)
    type([x+286,y,104,74],'$'+p.price,tint(i),69)
  }
  for(const [i,{text}] of controls.entries())type(cue(i),text,paper,64)
  type(pogo,'Pogoform',paper,100)
  type(snug,'Pillow Forts',paper,90)
  art.map=new CanvasTexture(sheet)
  art.map.colorSpace=SRGBColorSpace
  art.map.anisotropy=4
  const images=Array.from({length:6},()=>({}))
  Promise.all(plates.map(async({i,key,kind},n)=>{
    const img=new Image()
    img.src=embedded?.[n]??new URL('../studies/claude/vendor-production/derivatives/game/faces/'+key+'/'+kind+'-512.webp',import.meta.url).href
    try{await img.decode()}catch{return}
    images[i][kind]=img
  })).then(()=>{
    for(let i=0;i<kits.length;i++){
      pack(i,images[i])
      const {mark}=images[i]
      const src=[[9,32,494,192],[2,81,508,349],[6,19,499,218],[8,25,496,461],[36,8,439,496]][i]
      if(mark)c.drawImage(mark,...src,...stamps[i])
    }
    if(images[2].face)cut(images[2].face,[0,92,512,328],snug)
    if(images[5].face)c.drawImage(images[5].face,5,119,502,274,...pogo)
    if(images[2]['face-2'])c.drawImage(images[2]['face-2'],5,19,503,89,...hem)
    if(images[1].face)c.drawImage(images[1].face,2,33,508,66,...tray)
    if(images[3]['face-2'])c.drawImage(images[3]['face-2'],2,20,508,214,...moon)
    if(images[4].face)cut(images[4].face,[0,25,512,204],glow)
    art.map.needsUpdate=true
    onReady?.()
  })
  return art
}

export function shelfSigns(){
  const g=batch(W,H)
  for(const [i,p] of kits.entries()){
    g.put(ticket(i),p.x,143,855,Math.min(634,p.span*.79),101)
    for(let n=0;n<p.capacity;n++){
      const u=p.x+(n-(p.capacity-1)/2)*(p.w+18)
      g.put(stamps[i],u,p.base+p.h/2,229,[215,269,293,205,193][i])
    }
  }
  for(const [i,{cue:x,w}] of controls.entries())g.put(cue(i),x*1000,865,855,Math.min(422,w*800),87)
  g.put(snug,-1595,2116,405,1451)
  g.put(pogo,0,2116,405,1648)
  return g.finish()
}

export function badge(i,width){
  const g=batch(W,H)
  g.put([stamps[0],tray,hem,moon,glow][i],0,0,0,width)
  return g.finish()
}
export function packPrint(i){
  const {w,h}=kits[i],g=batch(W,H)
  g.put(cover[i],0,h/2,0,w-4,h-4)
  return g.finish()
}
