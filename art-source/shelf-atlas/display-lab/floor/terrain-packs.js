import {BoxGeometry,CanvasTexture,InstancedMesh,Matrix4,MeshBasicMaterial,SRGBColorSpace} from 'three'
import {kits} from './terrain-feature.js'

const W=1024,H=1024
function paint(){
  const art=new MeshBasicMaterial()
  if(typeof document==='undefined')return art
  const canvas=document.createElement('canvas')
  canvas.width=W
  canvas.height=H
  const c=canvas.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  function draw({name,w,h},i,img){
    c.save()
    c.translate((i%2)*512,Math.floor(i/2)*512)
    const edge=['#ff993f','#d7fb4f','#65f6ea','#ffd665'][i]
    const cloth=['#172b51','#155171','#153139','#0d453b'][i]
    c.fillStyle=cloth
    c.fillRect(0,0,512,512)
    c.fillStyle=edge
    c.fillRect(7,6,498,408)
    c.fillStyle=cloth
    c.fillRect(13,12,486,396)
    const a=Math.min(480,390*w/h),b=390
    if(img){
      const r=Math.min(a/img.width,b/img.height)
      c.drawImage(img,256-img.width*r/2,210-img.height*r/2,img.width*r,img.height*r)
    }else{
      c.fillStyle=edge
      c.font='900 55px system-ui'
      c.fillText(name,256,207,361)
    }
    c.fillStyle=edge
    c.fillRect(3,422,506,76)
    c.fillStyle=cloth
    c.fillRect(9,429,494,62)
    for(let j=0;j<21;j++){
      c.fillStyle=j%3?edge:'#fff6c3'
      c.fillRect(17+j*23,451,15,18)
    }
    c.restore()
  }
  kits.forEach((kit,i)=>draw(kit,i))
  art.map=new CanvasTexture(canvas)
  art.map.colorSpace=SRGBColorSpace
  art.map.anisotropy=4
  Promise.all(kits.map(({plate},i)=>{
    const img=new Image()
    img.src=new URL('../prints/vendors/terrain-'+plate+'.webp',import.meta.url).href
    return img.decode().then(()=>draw(kits[i],i,img),()=>{})
  })).then(()=>art.map.needsUpdate=true)
  return art
}
export function terrainStock(group){
  const mat=paint(),stock=new Map()
  for(const [i,{w,h,d,name,id,capacity,copies}] of kits.entries()){
    const geo=new BoxGeometry(w,h,d).translate(0,h/2,0)
    const t=geo.attributes.uv
    for(let j=0;j<t.count;j++){
      const u=t.getX(j),v=t.getY(j),side=j<8,front=j>=16
      const a=front?Math.min(490,400*w/h):498
      const b=front?a*h/w:77
      const x=256+a*((side?v:u)-.5),y=(front?210:460)+b*((side?u:1-v)-.5)
      t.setXY(j,(x+(i%2)*512)/W,1-(y+Math.floor(i/2)*512)/H)
    }
    const mesh=new InstancedMesh(geo,mat,capacity)
    mesh.name=name+' cartons'
    const pose=new Matrix4().makeScale(.001,.001,.001)
    for(const [j,p] of copies.entries())mesh.setMatrixAt(j,pose.setPosition(...p))
    stock.set(id,mesh)
    group.add(mesh)
  }
  return (id,n)=>{stock.get(id).count=n}
}
