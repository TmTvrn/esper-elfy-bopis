// All ten nursery plates share one sheet. Each backer carries a small
// matching stamp, revealed as the two cartons in front of it sell.
import {CanvasTexture,MeshBasicMaterial,SRGBColorSpace} from 'three'
import {batch} from './toy-workshop.js'
import {base,controls,deck,kits} from './firstcrack-feature.js'

const W=1664,H=960
const covers=kits.map((p,i)=>[6+416*i,6,404,Math.round(404*p.h/p.w)])
const emblems=[[6,548,278,128],[297,548,209,128],[518,548,462,110],[992,548,495,66]]
const stamps=[[1499,540,96,166],[6,418,89,110],[121,443,278,74],[524,664,364,96]]
const labelsRect=i=>[6+i*416,764,404,78]
const prices=[681,733,527,605]
const cues=i=>[7+i*166,865,154,78]
const names=['FUZZY THEORY','BABY MUSCLES','NIBBIN','ODDBEAN']
const cream='#ffefd6',navy='#25284a'
const tint=i=>'#'+kits[i].trim.toString(16).padStart(6,'0')
export const plates=kits.flatMap(({id},i)=>{
  const kinds=i===0||i===2?['face','face-2','mark']:['face','mark']
  return kinds.map(kind=>({i,kind,key:'toys__'+id}))
})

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
    c.font='900 '+size+'px system-ui, sans-serif'
    c.fillStyle=ink
    c.fillText(text,x+w/2,y+h*.47,w-8)
  }
  function button(x,y,r,ink){
    c.fillStyle=ink
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fill()
  }
  function tactile(i,w,h,top){
    const fields=i===2?['#3882bd','#e67758']:['#732462','#edb431']
    for(const [s,paint] of fields.entries()){
      c.fillStyle=paint
      c.fillRect(s*(w-42),0,42,h)
    }
    const y=top*.5
    if(i===2){
      // Slide, press, rock. Match the collars, button, and blue ball.
      for(const [j,ink] of ['#fff7d4','#f56f5b','#197b75'].entries()){
        c.fillStyle=ink
        c.strokeStyle=navy
        c.beginPath()
        c.roundRect(79,y-27+j*18,59,20,10)
        c.fill()
        c.stroke()
      }
      button(202,y,29,'#f56f5b')
      button(202,y,19,cream)
      button(296,y,35,'#197b75')
      button(296,y,27,'#fef0cb')
      button(303,y+8,14,'#1266b7')
    }else{
      // Give each visitor its own little portrait above the seven letters.
      for(let j=0;j<4;j++){
        const x=83+79*j
        button(x,y,37,navy)
        button(x,y,27,['#f77924','#158c91','#1464c6','#9c236a'][j])
        if(j===0)button(x,y,17,navy)
        if(j===3){
          c.fillStyle='#a52c7e'
          c.fillRect(x-32,y-3,64,7)
        }
        const n=[1,3,2,1][j]
        for(let k=0;k<n;k++){
          const u=x+18*(k-.5*(n-1)),v=y+((j===1&&k===1)?-10:0),r=n===1?12:8
          button(u,v,r,cream)
          button(u-2,v-1,r*.59,navy)
        }
      }
    }
    c.fillStyle=navy
    c.fillRect(0,h-top,w,top)
    for(const s of [-1,1]){
      c.fillStyle=fields[+(s===1)]
      c.fillRect(s===-1?0:w*.68,h-top,w*.32,top)
      for(let j=0;j<4;j++)button(w*.5+s*(37+42*j),h-y,9,cream)
    }
    button(w*.5,h-y,20,i===2?'#228cca':'#f77924')
    button(w*.5-6,h-y-6,5,cream)
  }
  function cover(i,face,twin){
    const [x,y,w,h]=covers[i]
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    c.fillStyle=i?cream:'#2d2339'
    c.fillRect(0,0,w,h)
    if(!face)type([0,0,w,h],names[i],i?navy:cream,68)
    else if(i===0){
      c.drawImage(face,48,0,414,510,3,45,259,320)
      if(twin)c.drawImage(twin,16,0,219,509,264,45,136,320)
      for(let j=0;j<25;j++){
        c.fillStyle=['#2063ab','#fa7225','#d55a91',cream][j%4]
        for(const v of [19,h-19])c.fillRect(11+16*j,v-3,8,6)
      }
    }else if(i===1){
      c.fillStyle=navy
      c.fillRect(0,0,w,h)
      c.beginPath()
      c.moveTo(0,105)
      c.quadraticCurveTo(6,51,77,42)
      c.lineTo(132,42)
      c.quadraticCurveTo(162,0,185,0)
      c.lineTo(w,0)
      c.lineTo(w,h)
      c.lineTo(0,h)
      c.clip()
      c.drawImage(face,66,1,377,508,0,0,w,h)
    }else{
      // Both activity boards are landscape subjects in portrait cartons.
      const height=i===2?292:207
      const top=(h-height)/2
      tactile(i,w,h,top)
      const [sy,sh]=i===2?[73,366]:[126,258]
      c.drawImage(face,0,sy,512,sh,0,top,w,height)
    }
    c.restore()
  }

  for(const [i,p] of kits.entries()){
    cover(i)
    type(emblems[i],names[i],tint(i),92)
    const [x,y]=labelsRect(i)
    type([x,y,296,78],names[i],cream,62)
    type([x+300,y,104,78],'$'+p.price,tint(i),72)
  }
  controls.forEach(({text},i)=>type(cues(i),text,cream,64))
  art.map=new CanvasTexture(sheet)
  art.map.colorSpace=SRGBColorSpace
  art.map.anisotropy=4
  const images=kits.map(()=>({}))
  Promise.all(plates.map(async({i,key,kind},n)=>{
    const img=new Image()
    img.src=embedded?.[n]??new URL('../studies/claude/vendor-production/derivatives/game/faces/'+key+'/'+kind+'-512.webp',import.meta.url).href
    try{await img.decode()}catch{return}
    images[i][kind]=img
  })).then(()=>{
    for(const [i,{face,mark,'face-2':other}] of images.entries()){
      cover(i,face,other)
      const source=i===2||i===0?other:face
      if(source){
        const crop=[[30,54,198,98],[215,21,214,122],[30,13,451,100],[14,307,483,64]][i]
        c.clearRect(...emblems[i])
        c.save()
        c.beginPath()
        c.roundRect(...emblems[i],i===3?32:13)
        c.clip()
        c.drawImage(source,...crop,...emblems[i])
        c.restore()
      }
      if(mark){
        const crop=[[108,6,296,501],[54,0,404,512],[4,61,504,134],[0,57,512,142]][i]
        c.drawImage(mark,...crop,...stamps[i])
      }
    }
    art.map.needsUpdate=true
    onReady?.()
  })
  return art
}

export function cartonPrint(i){
  const {w,h}=kits[i]
  const g=batch(W,H)
  g.put(covers[i],0,h/2,0,w-6,h-6)
  return g.finish()
}

export function labels(){
  const g=batch(W,H)
  for(const [i,p] of kits.entries()){
    g.put(labelsRect(i),p.x,base-51,1641,prices[i],85)
    for(const s of [-1,1])g.put(stamps[i],p.x+s*(p.w+14)/2,base+p.h/2,1323,i?288:143)
  }
  for(const [i,{u,w}] of controls.entries())
    g.put(cues(i),u*1000,deck-48,1641,Math.min(274,w*880),68)
  return g.finish()
}

export function emblem(i,w){
  const g=batch(W,H)
  g.put(emblems[i],0,0,0,w)
  return g.finish()
}
