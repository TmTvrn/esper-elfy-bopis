// Shared print sheet for all the packaging and the front of the shelf.
// Each collector's painting gets its whole square on the outside sleeve.
import {
  BufferGeometry,CanvasTexture,Float32BufferAttribute,MeshBasicMaterial,SRGBColorSpace
} from 'three'
import {minerals,products,reserve,stage} from './deep-glow-feature.js'
import {sheets} from './brand-sheets.js'

const width=2048,height=1536,step=256
const photo=i=>[6,i*step+6,244,244],title=i=>[266,i*step+31,701,141]
const cost=i=>[977,i*step+31,1060,194]
const brand=[6,1295,646,217],face=[270,1074,512,128],demo=[671,1328,1360,136]
const hex=n=>'#'+n.toString(16).padStart(6,'0')

export function printRun(privateArt,onReady){
  const mat=new MeshBasicMaterial({alphaTest:.42,color:0xffeed5})
  if(typeof document==='undefined')return mat
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const ctx=canvas.getContext('2d')
  ctx.textBaseline='middle'
  ctx.textAlign='center'
  function type(rect,message,font,color){
    const [x,y,w,h]=rect
    ctx.fillStyle=color
    ctx.font=font
    ctx.fillText(message,x+w*.5,y+h*.53,w-12)
  }
  for(const [i,p] of products.entries()){
    const [x,y,w,h]=cost(i)
    ctx.fillStyle='#13152d'
    ctx.fillRect(x,y,w,h)
    ctx.fillStyle=hex(p.core)
    ctx.fillRect(x,y,w,9)
    ctx.fillStyle=hex(p.edge)
    ctx.fillRect(x,y+h-9,w,9)
    type([x+6,y,713,h],p.mineral.toUpperCase(),'bold 103px sans-serif',hex(p.edge))
    ctx.fillRect(x+735,y+39,4,h-78)
    type([x+763,y,293,h],'$'+p.price,'bold 116px sans-serif','#ffedcc')
    if(!p.model)continue
    type(title(i),p.name.toUpperCase(),'bold 109px sans-serif','#fff0cb')
    ctx.fillStyle=hex(p.core)
    ctx.fillRect(...photo(i))
    type(photo(i),p.name[0],'bold 166px serif',hex(p.edge))
  }
  type(demo,'CRACK THE GEODE','bold 111px sans-serif','#ffdb8f')
  type(brand,'DEEP GLOW','bold 123px sans-serif','#d6b1fd')
  type(face,'PLUME SHARD','57px sans-serif','#deeeee')
  mat.color.set(0xffffff)
  mat.map=new CanvasTexture(canvas)
  mat.map.colorSpace=SRGBColorSpace
  mat.map.anisotropy=4
  function place(path,rect,bounds,embedded){
    const img=new Image()
    img.src=embedded??new URL(path,import.meta.url).href
    return img.decode().then(()=>{
      ctx.clearRect(...rect)
      if(bounds&&!embedded)ctx.drawImage(img,0,bounds[0],img.naturalWidth,bounds[1]-bounds[0],...rect)
      else ctx.drawImage(img,...rect)
    },()=>{}) // Retain the letterpress fallback on an offline floor.
  }
  const [page,{geode}]=sheets.find(([,regions])=>regions.geode)
  Promise.all([
    place('../prints/'+page+'.webp',brand,geode,privateArt?.brand),
    place('../studies/claude/vendor-production/derivatives/game/faces/retail__plume-shard-makers/face-512.webp',face,null,privateArt?.pin),
    ...minerals.map(({model},i)=>place('../casting/refs/'+model+'.jpg',photo(i),null,privateArt?.[model]))
  ]).then(()=>{
    mat.map.needsUpdate=true
    onReady?.()
  })
  return mat
}

export function panels(i){
  const vertices=[],uv=[],indices=[]
  function panel([a,b,w,h],x,y,z,span,side=0){
    const n=vertices.length/3
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const dx=(u-.5)*span
      vertices.push(side?x:x+dx,y+(v-.5)*span*h/w,z-side*dx)
      uv.push((a+u*w)/width,1-(b+(1-v)*h)/height)
    }
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  if(i===undefined){
    for(const [j,p] of products.entries())panel(cost(j),p.u*1000,-39,1555,p.model?309:259)
    panel(demo,stage.u*1000,-39,1555,565)
  }else if(i==='reserve'){
    for(const [j,{face,spine,bottom,z}] of reserve.entries()){
      panel(photo(j),face,bottom+169,z+4,211)
      panel(title(j),face,bottom+313,z+4,217)
      const [x,y]=cost(j)
      panel([x,y,714,194],spine,bottom+276,z+3,180)
      panel(brand,spine,bottom+351,z+3,143)
    }
  }else if(products[i].model){
    for(const s of [-1,1]){
      panel(photo(i),s*165.4,176,-106,126,s)
      panel(photo(i),s*158.6,176,-106,126,-s)
    }
    panel(brand,0,346,4,174)
    panel(title(i),0,30,4,206)
  }else panel(face,0,226,1,206)
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  return g
}
