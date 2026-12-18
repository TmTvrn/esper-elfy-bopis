import {CanvasTexture,MeshBasicMaterial,SRGBColorSpace} from 'three'
import {batch} from './toy-workshop.js'
import {controls,kits} from './charmbar-feature.js'

const W=2048,H=1056
const fronts=kits.map(({w,h},i)=>[9+i*339,211,319,Math.round(319*h/w)])
const marks=[81,179,134,102,158,166].map((h,i)=>[9+i*339,9,319,h])
const tickets=i=>[9+i*339,759,319,56]
const prompts=i=>[9+i*339,834,284,60]
const bead=i=>[8+i*81,919,72,76]
const arrow=[1343,916,115,117],tab=[1481,915,101,103]
const orbit=[1624,916,116,108]
const names=['BLINKCASE','STATIC BLOOM','CLINK CLUB','CHARMSTORM','LOOPIE','VELVET COMET']
const headers=['blinkcase','Static Bloom','Clink Club','Charmstorm Studio','Loopie','Velvet Comet']
const faces=[
  ['face','face-2','mark'],['face','face-2'],['face','mark'],
  ['face','mark-small-outlined'],['face','mark'],['face','face-2']
]
export const plates=kits.flatMap(({key},i)=>faces[i].map(kind=>{
  const base='../studies/claude/vendor-production/derivatives/'
  const path=kind==='mark-small-outlined'?'faces/'+key+'/'+kind+'.svg':'game/faces/'+key+'/'+kind+'-512.webp'
  return {i,key,kind,path:base+path}
}))
const bevel='#f0ac44',ivory='#fff0ce'
export function printRun(embedded,onReady){
  const art=new MeshBasicMaterial({alphaTest:.43})
  if(typeof document==='undefined')return art
  const sheet=document.createElement('canvas')
  sheet.width=W
  sheet.height=H
  const c=sheet.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  function type([x,y,w,h],text,ink,size){
    c.fillStyle=ink
    c.font='900 '+size+'px system-ui,sans-serif'
    c.fillText(text,x+w/2,y+h*.446,w-8)
  }
  for(const [i,k] of kits.entries()){
    const [x,y]=tickets(i)
    const ink='#'+k.trim.toString(16).padStart(6,'0')
    type([x,y,222,56],names[i],ivory,54)
    type([x+227,y,92,56],'$'+k.price,ink,55)
    type(prompts(i),controls[i].text,ivory,57)
    type(marks[i],headers[i],ink,58)
    type(fronts[i],headers[i],ink,49)
  }
  for(const [i,ch] of Array.from('CHARMSTORMSTUDIO').entries())type(bead(i),ch,
    (i%10)%3===2?'#321349':'#ffffff',72)
  // A tiny foil bag and the directional embroidery on the comet's tag.
  c.save()
  c.translate(1398,969)
  c.strokeStyle='#c72b62'
  c.lineWidth=6
  c.lineCap='round'
  c.beginPath()
  c.moveTo(34,29)
  c.bezierCurveTo(-63,69,-53,13,32,-24)
  c.lineTo(11,-28)
  c.moveTo(32,-24)
  c.lineTo(25,-4)
  c.stroke()
  c.restore()
  c.strokeStyle=bevel
  c.beginPath()
  c.moveTo(1500,1003)
  c.lineTo(1509,956)
  c.lineTo(1556,956)
  c.lineTo(1563,1003)
  c.closePath()
  c.moveTo(1516,956)
  c.arc(1532,956,16,Math.PI,2*Math.PI)
  c.lineWidth=5
  c.stroke()
  art.map=new CanvasTexture(sheet)
  art.map.colorSpace=SRGBColorSpace
  art.map.anisotropy=4
  const imgs=kits.map(()=>({}))
  function logo(i,img,crop,mask=false){
    if(!img)return
    const r=marks[i]
    c.clearRect(...r)
    c.drawImage(img,...crop,...r)
    if(mask){
      const pixels=c.getImageData(...r),p=pixels.data
      for(let j=0;j<p.length;j+=4)if(Math.max(p[j],p[j+1],p[j+2])<18)p[j+3]=0
      c.putImageData(pixels,r[0],r[1])
    }
  }
  function pack(i){
    const {face,mark,'face-2':pair,'mark-small-outlined':fixed}=imgs[i]
    if(!face)return
    const [x,y,w,h]=fronts[i]
    c.save()
    c.translate(x,y)
    c.fillStyle=['#161446','#020d2d','#063f49','#391355','#400b28','#430826'][i]
    c.fillRect(0,0,w,h)
    if(i===0){
      c.drawImage(face,0,0,512,512,0,52,w,w)
      if(mark)c.drawImage(mark,0,0,512,512,107,389,105,105)
    }else if(i===1){
      // Comet uses a foil badge above the clear shell, a pair of cuffs
      // below it, and a strip of lime under the velvet stand.
      c.globalCompositeOperation='screen'
      c.drawImage(face,0,112,512,288,36,6,247,139)
      c.globalCompositeOperation='source-over'
      if(pair)c.drawImage(pair,7,125,305,305)
      c.fillStyle='#bcff1a'
      for(let j=0;j<3;j++)c.fillRect(66+j*12,414+j*14,187-j*24,7)
    }else if(i===2){
      c.drawImage(face,22,0,466,510,0,0,w,h)
      c.globalCompositeOperation='destination-out'
      c.beginPath()
      c.roundRect(133,10,53,20,7)
      c.fill()
    }else if(i===3){
      // The upper lettering on this study is superseded. Use the
      // approved outlined stamp and only the lower string of beads.
      c.drawImage(face,26,293,454,121,10,112,299,80)
      if(fixed)c.drawImage(fixed,17,9,285,92)
    }else if(i===4)c.drawImage(face,57,0,398,512,0,0,w,h)
    else c.drawImage(face,51,0,410,512,0,0,w,h)
    c.restore()
  }
  Promise.all(plates.map(async({i,path,kind},n)=>{
    const img=new Image()
    img.src=embedded?.[n]??new URL(path,import.meta.url).href
    try{await img.decode()}catch{return}
    imgs[i][kind]=img
  })).then(()=>{
    for(let i=0;i<kits.length;i++)pack(i)
    logo(0,imgs[0]['face-2'],[0,62,512,130],true)
    logo(1,imgs[1].face,[0,112,512,288],true)
    logo(2,imgs[2].mark,[0,20,512,215])
    if(imgs[2].mark)c.clearRect(marks[2][0]+122,9,76,36)
    logo(3,imgs[3]['mark-small-outlined'],[])
    logo(4,imgs[4].mark,[0,0,512,255])
    if(imgs[4].mark)c.clearRect(marks[4][0]+85,149,56,20)
    logo(5,imgs[5]['face-2'],[0,125,512,266],true)
    if(imgs[0].mark)c.drawImage(imgs[0].mark,0,31,512,474,...orbit)
    art.map.needsUpdate=true
    onReady?.()
  })
  return art
}

export function labels(){
  const g=batch(W,H)
  for(const [i,{x,span}] of kits.entries()){
    g.put(tickets(i),x,149,204,span-43,52)
    g.put(prompts(i),x,662,204,Math.min(269,controls[i].text.length*52),49)
    g.put(marks[i],x,1478,44,span-42)
  }
  return g.finish()
}
export function packFace(i){
  const {w,h}=kits[i],g=batch(W,H)
  g.put(fronts[i],0,h/2,0,w-3,h-3)
  return g.finish()
}
export function detail(name,width){
  const g=batch(W,H)
  g.put({orbit,arrow,tab}[name],0,0,0,width)
  return g.finish()
}
export function alphabet(positions){
  const g=batch(W,H)
  for(const [i,[x,y,z]] of positions.entries())g.put(bead(i),x,y,z,31)
  return g.finish()
}
