// The print on the cards, the enamel badges on the toys and the two
// shelf lips share one sheet. Source rectangles omit the mip bleed.
import {
  BufferGeometry,CanvasTexture,Float32BufferAttribute,MeshBasicMaterial,SRGBColorSpace
} from 'three'
import {base,centers,controls,deck,kits} from './updraft-feature.js'

const W=1536,H=768
const covers=[0,1,2].map(i=>[6+i*355,5,344,440])
const duo=[1071,5,460,260],script=[1071,289,460,106]
const marks=[[6,457,450,119],[479,457,451,128],[942,457,441,133],duo]
const strip=(i,price)=>[6+i*384,price?608:688,372,72]
const names=['SKY SEEDS','ROCK DROP','CLOUD STACK','PILOT DUO']
const action=['TURN','LIFT','ROLL','TOSS','LOOP']
const turn=i=>[6+i*191,688,181,72]
const cue=i=>i<2?turn(i):strip(i-1,false)
const cream='#fff2cf'
const color=i=>'#'+kits[i].trim.toString(16)
export const plates=kits.flatMap(({id},i)=>{
  const key=(i===3?'toys__':'studies__')+id
  return (i===3?['face']:['face',i?'mark':'face-2']).map(kind=>({i,key,kind}))
})

export function printRun(embedded,onReady){
  const art=new MeshBasicMaterial({alphaTest:.42})
  if(typeof document==='undefined')return art
  const canvas=document.createElement('canvas')
  canvas.width=W
  canvas.height=H
  const c=canvas.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  // These two face sheets are opaque. Follow the handle, fins and wing
  // tips to keep the black gutter and the atlas bleed off the new cards.
  function cut(img,[x,y,w,h],[u,v,a,b],path){
    c.save()
    c.translate(u,v)
    c.scale(a/w,b/h)
    c.translate(-x,-y)
    c.clip(new Path2D(path))
    c.drawImage(img,x,y,w,h,x,y,w,h)
    c.restore()
  }
  function type([x,y,w,h],msg,tint,size=68){
    c.fillStyle=tint
    c.font='900 '+size+'px system-ui, sans-serif'
    c.fillText(msg,x+w/2,y+.47*h,w-9)
  }
  function carton(i,img){
    const [x,y,w,h]=covers[i]
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    const tint=color(i),sky=c.createRadialGradient(172,216,16,172,216,278)
    sky.addColorStop(0,['#f0ff4e','#056fde','#f87927'][i])
    sky.addColorStop(.64,['#21755c','#18265f','#940824'][i])
    sky.addColorStop(1,'#080d28')
    c.fillStyle=sky
    c.fillRect(0,0,w,h)
    c.lineWidth=3
    for(let j=0;j<5;j++){
      c.strokeStyle=j===4?tint:cream
      c.beginPath()
      c.ellipse(169,218,212+j*19,66+j*27,i===2?-.52:.69,0,Math.PI*2)
      c.stroke()
    }
    for(let j=0;j<10;j++){
      c.fillStyle=j%2?tint:cream
      c.beginPath()
      const u=(j*157+32)%338,v=(j*217+37)%431
      for(let k=0;k<10;k++){
        const r=k%2?5:13
        c.lineTo(u+r*Math.sin(k*Math.PI/5),v-r*Math.cos(k*Math.PI/5))
      }
      c.fill()
    }
    c.strokeStyle=tint
    c.strokeRect(5,5,w-10,h-10)
    if(!img)type([0,0,w,h],names[i],cream)
    else if(i===0)cut(img,[60,0,392,512],[9,7,326,426],
      'M191 36 Q192 0 218 1 H289 Q318 0 319 36 Q418 58 415 112 '+
      'Q451 124 449 149 Q448 170 403 182 L397 193 L344 202 '+
      'Q342 295 399 382 L409 417 Q420 423 427 474 '+
      'Q407 517 251 505 Q115 516 81 479 Q82 440 103 418 L117 381 '+
      'Q166 305 168 202 L110 192 L104 180 Q58 168 62 147 Q65 121 96 110 Q95 60 191 36')
    else if(i===1)c.drawImage(img,0,91,512,330,0,109,344,222)
    else c.drawImage(img,0,0,256,512,62,0,220,440)
    c.restore()
  }
  for(const [i,p] of kits.entries()){
    if(i<3)carton(i)
    const [x,y]=strip(i,true)
    type([x,y,264,72],names[i],cream,60)
    type([x+270,y,102,72],'$'+p.price,color(i))
    type(marks[i],i===3?'WINGMAN':names[i],color(i),90)
  }
  type(script,'WINGMAN',cream,96)
  for(const [i,name] of action.entries())type(cue(i),name,cream)
  art.map=new CanvasTexture(canvas)
  art.map.colorSpace=SRGBColorSpace
  art.map.anisotropy=4
  const jobs=plates.map(({i,key,kind},n)=>{
    const img=new Image()
    img.src=embedded?.[n]??new URL('../studies/claude/vendor-production/derivatives/game/faces/'+key+'/'+kind+'-512.webp',import.meta.url).href
    return img.decode().then(()=>{
      if(i===3){
        c.clearRect(...duo)
        c.clearRect(...script)
        c.drawImage(img,0,111,512,289,...duo)
        cut(img,[0,273,512,128],script,
          'M0 290 L49 301 C41 274 100 263 110 298 Q130 280 144 294 '+
          'Q172 266 195 284 L204 276 L213 283 Q238 278 235 298 '+
          'Q273 293 314 302 L446 300 L512 288 Q512 319 498 330 '+
          'Q492 354 476 359 Q464 390 417 375 L374 383 L376 393 L322 397 L263 388 '+
          'Q184 417 173 374 L93 396 L96 386 Q47 407 37 358 Q0 335 0 290')
      }else if(kind==='face')carton(i,img)
      else{
        c.clearRect(...marks[i])
        const [y,h]=[[60,135],[55,145],[51,154]][i]
        c.drawImage(img,0,y,512,h,...marks[i])
      }
    },()=>{}) // Keep the typed edition in a checkout without the art.
  })
  Promise.all(jobs).then(()=>{art.map.needsUpdate=true;onReady?.()})
  return art
}

function batch(){
  const positions=[],uv=[],index=[]
  function put([a,b,w,h],x,y,z,width,height=width*h/w){
    const n=positions.length/3
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      positions.push(x+(u-.5)*width,y+(v-.5)*height,z)
      uv.push((a+w*u)/W,1-(b+h*(1-v))/H)
    }
    index.push(n,n+1,n+2,n,n+2,n+3)
  }
  function finish(){
    const g=new BufferGeometry()
    g.setIndex(index)
    g.setAttribute('position',new Float32BufferAttribute(positions,3))
    g.setAttribute('uv',new Float32BufferAttribute(uv,2))
    return g
  }
  return {put,finish}
}
export function cartonPrint(i){
  const g=batch()
  g.put(covers[i],0,165,0,254,326)
  return g.finish()
}
export function pairPrint(){
  const g=batch(),[a,b,w,h]=script
  for(const [i,s] of [-1,1].entries())
    g.put([a+i*w/2,b,w/2,h],s*123.5,220,1,241,111)
  return g.finish()
}
export function badge(i,x,y,z,w){
  const g=batch()
  g.put(marks[i],x,y,z,w)
  return g.finish()
}
export function labels(){
  const g=batch()
  for(const [i,x] of centers.entries())g.put(strip(i,true),x,base-61,1641,603,94)
  for(const [i,{u}] of controls.entries())g.put(cue(i),u*1000,deck-55,1641,i<2?242:398,74)
  return g.finish()
}
