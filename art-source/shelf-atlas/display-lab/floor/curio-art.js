// Trim only the press bleed. The case gets its complete 2:1 letterpress,
// both packets share a 130 mm header, and the foil keeps its tall seams.
import {
  BufferGeometry,CanvasTexture,Float32BufferAttribute,MeshBasicMaterial,SRGBColorSpace
} from 'three'
import {blister,files,pixel,pouch,puzzles,tub} from './curio-feature.js'

const W=1536,H=1248
const areas=new Map([
  [files,[7,7,500,250]],[tub,[519,7,500,322]],[pouch,[1030,7,359,500]],
  [blister,[7,522,359,500]],[pixel,[392,522,454,500]],['ticket',[872,522,358,500]]
])
const price=i=>[i%4*384+6,1036+102*Math.floor(i/4),372,94]
const rail=[files,puzzles[0],tub,puzzles[1],pouch,blister,puzzles[2],pixel]
const silver='#feeacd',gold='#ffcb6f'
export function printRun(embedded,onReady){
  const art=new MeshBasicMaterial({alphaTest:.5})
  if(typeof document==='undefined')return art
  const sheet=document.createElement('canvas')
  sheet.width=W
  sheet.height=H
  const c=sheet.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  function type([x,y,w,h],text,size,tint){
    c.fillStyle=tint
    c.font='900 '+size+'px system-ui, sans-serif'
    c.fillText(text,x+w/2,y+h*.47,w-5)
  }
  for(const [key,area] of areas){
    c.fillStyle=key===files?'#211e30':'#240a2d'
    c.fillRect(...area)
    const name=key==='ticket'?'GLITCH':key===pouch||key===blister?'Parasite Picnic':key.name
    const [x,y,w,h]=area
    type(key===blister?[x,y,w,h*.32]:area,name,69,silver)
  }
  const copy=['CASE','SLIDE','CHARM','TWIST','','','MATCH','PIXEL']
  for(const [i,p] of rail.entries()){
    const area=price(i)
    if(!p.id)type(area,copy[i]+'   ›',85,gold)
    else if(p===blister||p===pouch)type(area,'$'+p.price,87,silver)
    else{
      const [x,y]=area
      type([x,y,215,94],copy[i],76,'#'+p.accent.toString(16))
      type([x+224,y,145,94],'$'+p.price,80,silver)
    }
  }
  art.map=new CanvasTexture(sheet)
  art.map.colorSpace=SRGBColorSpace
  art.map.anisotropy=4
  const tasks=Array.from(areas,([p,area])=>{
    const id=p==='ticket'?pixel.id:p===blister?pouch.id:p.id
    const kind=p==='ticket'||p===pouch?'face-2':'face'
    const img=new Image()
    img.src=embedded?.[id]?.[kind]??new URL('../studies/claude/vendor-production/derivatives/game/faces/toys__'+id+'/'+kind+'-512.webp',import.meta.url).href
    return img.decode().then(()=>{
      const [x,y,w,h]=area
      if(p===files)c.drawImage(img,...area)
      if(p===tub)c.drawImage(img,0,101,512,330,...area)
      if(p===pouch)c.drawImage(img,70,0,365,512,...area)
      if(p===blister){
        c.fillStyle='#2b0b22'
        c.fillRect(...area)
        c.drawImage(img,77,0,358,206,x,y,w,h*206/512)
      }
      if(p==='ticket')c.drawImage(img,76,0,360,512,...area)
      if(p===pixel){
        c.fillStyle='#150e2d'
        c.fillRect(...area)
        for(const s of [-1,1]){
          for(let i=0;i<26;i++){
            c.fillStyle=['#c9fe37','#7607ba','#fb3580','#81288c'][(i+1)%4]
            const n=Math.round(1.65+1.65*Math.sin(.633*i))
            if(n)c.fillRect(x+(s<0?3:w-3-n*11),y+6+i*19,n*11,14)
          }
        }
        c.drawImage(img,74,0,364,512,x+(w-355)/2,y,355,h)
      }
    },()=>{}) // Keep the type fallback if the print is missing.
  })
  Promise.all(tasks).then(()=>{art.map.needsUpdate=true;onReady?.()})
  return art
}

// A small UV grid lets ink follow the gusset, the tin wall and the bent
// evidence sleeve. u runs across the print, v rises from the bottom seam.
function sheet(){
  const pos=[],uv=[],index=[]
  function point([a,b,w,h],u,v,xyz){
    const i=pos.length/3
    pos.push(...xyz)
    uv.push((a+w*u)/W,1-(b+h*(1-v))/H)
    return i
  }
  function area(rect,us,vs,pose){
    const k=pos.length/3,n=us.length
    for(const v of vs)for(const u of us)point(rect,u,v,pose(u,v))
    for(let j=0;j<vs.length-1;j++)for(let i=0;i<n-1;i++){
      const a=k+j*n+i
      index.push(a,a+1,a+n+1,a,a+n+1,a+n)
    }
  }
  function finish(){
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new Float32BufferAttribute(uv,2))
    g.setIndex(index)
    return g
  }
  return {point,area,index,finish}
}

export function labels(){
  const g=sheet()
  for(const [i,p] of rail.entries()){
    const span=p===pouch||p===blister?132:p.id?236:193
    g.area(price(i),[0,1],[0,1],(u,v)=>[1000*p.u+span*(u-.5),-37+60*(v-.5),1004])
  }
  return g.finish()
}

export const us=[0,.052,.13,.31,.5,.77,.907,.955,1]
export const vs=[0,8,18,49,96,149,159,161].map(y=>y/181)
export function fold(u,v){
  const puff=Math.min(1,Math.max(0,(v*181-8)/10),Math.max(0,(159-v*181)/10))
  return [130*(u-.5),181*v,-11.2+11.2*puff*Math.sin(Math.PI*u)**.48]
}

export function cover(p,header){
  const g=sheet(),region=areas.get(p)
  if(p===files)g.area(region,[0,1],[0,1],(u,v)=>[259*(u-.5),86+129.5*v,0])
  if(p===pixel)g.area(region,[0,1],[0,1],(u,v)=>[296*(u-.5),2+326*v,0])
  if(p==='ticket')g.area(region,[0,1],[0,1],(u,v)=>[126*(u-.5),176*v,.5])
  if(p===tub){
    const us=Array.from({length:25},(_,i)=>i/24)
    g.area(region,us,[0,1],(u,v)=>[124.5*Math.sin((u-.5)*2.31),31+184*v,124.5*Math.cos((u-.5)*2.31)-125])
  }
  if(p===pouch||p===blister){
    const z=p===pouch?-11.2:-41.5
    const {position}=header.attributes
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),y=position.getY(i)
      g.point(region,x/130+.5,y/181,[x,y,z])
    }
    g.index.push(...header.index.array)
    if(p===pouch){
      g.area(region,us,vs,fold)
    }
  }
  return g.finish()
}
