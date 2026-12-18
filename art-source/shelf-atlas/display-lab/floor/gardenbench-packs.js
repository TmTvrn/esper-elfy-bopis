// Each section loads its own small sheet. Preserve the art's aspect ratio
// on the wide carry cases as well as the very narrow roller carton.
import {
  BoxGeometry,CanvasTexture,CircleGeometry,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace
} from 'three'

const cell=384,H=640,ink='#112d32',cream='#fff2c1'
const extra={'juanitos-furrow':'mark','noahs-ark-terrace':'mark','garden-eden':'face-2'}
const crest=[96,10,192,192],badge=[12,203,360,90]
const title=[6,507,372,82],wrap=[6,598,372,36]
function cover({w,h}){
  const scale=Math.min(372/w,490/h)
  return [(cell-w*scale)/2,6,w*scale,h*scale]
}
function paint(kits,W){
  const mat=new MeshBasicMaterial()
  if(typeof document==='undefined')return mat
  const canvas=document.createElement('canvas')
  canvas.width=W
  canvas.height=H
  const c=canvas.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  const type=(title,color,x,y,w,size)=>{
    c.fillStyle=color
    c.font='900 '+size+'px system-ui,sans-serif'
    c.fillText(title,x,y,w)
  }
  function panel(kit,i,img,mark){
    const {id,name,tone}=kit
    const [x,y,w,h]=cover(kit)
    c.save()
    c.translate(i*cell,0)
    c.fillStyle=tone
    c.fillRect(0,0,cell,H)
    c.fillStyle=ink
    c.fillRect(...title)
    c.fillRect(...wrap)
    type(name.toUpperCase(),cream,192,546,350,49)
    // The top and side folds continue a single stamped vine. Keep long
    // wording on the front instead of repeating it into the next lane.
    for(let j=0;j<11;j++){
      c.fillStyle=j%2?tone:'#226357'
      c.beginPath()
      c.ellipse(32+j*32,616,13,6,j%2?.36:-.36,0,Math.PI*2)
      c.fill()
    }
    function emblem(y,r){
      c.strokeStyle=tone
      c.lineWidth=r*.23
      for(const a of [-1.13,0,1.13]){
        c.beginPath()
        c.ellipse(192+r*Math.sin(a),y-r*Math.cos(a),r*.456,r,a,0,Math.PI*2)
        c.stroke()
      }
      c.fillStyle=cream
      c.beginPath()
      c.arc(192,y,r*.32,0,Math.PI*2)
      c.fill()
    }
    c.fillStyle=ink
    c.fillRect(x,y,w,h)
    c.lineWidth=4
    c.strokeStyle=tone
    c.strokeRect(x+4,y+4,w-8,h-8)
    if(!img){
      type(name,tone,192,y+h/2,w-20,45)
    }else if(id==='garden-eden'){
      if(mark){
        c.save()
        c.beginPath()
        c.arc(192,106,96,0,Math.PI*2)
        c.clip()
        c.drawImage(mark,...crest)
        c.restore()
      }
      c.drawImage(img,...badge)
    }else if(id==='juanitos-furrow'||id==='noahs-ark-terrace'){
      // Separate sculpt and wordmark plates. The dark green case fills
      // the right panel and the approved lettering sits to its left.
      const h=id==='juanitos-furrow'?256:314
      c.drawImage(img,0,h===256?0:96,512,h,x+8,58,188,188*h/512)
      if(mark)c.drawImage(mark,x+175,18,191,191)
      emblem(246,18)
    }else if(id==='neat-and-green-flock-roller'){
      c.drawImage(img,x+9,152,w-18,w-18)
      type('FLOCK',cream,192,53,w-22,55)
      type('ROLLER',cream,192,108,w-22,55)
      emblem(432,41)
    }else{
      const size=Math.min(w,h)-13
      c.drawImage(img,192-size/2,y+6,size,size)
      if(h>w+24)emblem(y+w+(h-w)*.78,(h-w)*.303)
    }
    c.restore()
  }
  kits.forEach((kit,i)=>panel(kit,i))
  mat.map=new CanvasTexture(canvas)
  mat.map.colorSpace=SRGBColorSpace
  mat.map.anisotropy=4
  async function load(job,plate){
    const img=new Image()
    img.src=new URL('../studies/claude/vendor-production/derivatives/game/faces/'+job+'/'+plate+'-512.webp',import.meta.url).href
    return img.decode().then(()=>img,()=>null)
  }
  Promise.all(kits.map(async({folder,id},i)=>{
    const images=await Promise.all([load(folder,'face'),extra[id]&&load(folder,extra[id])])
    panel(kits[i],i,...images)
  })).then(()=>mat.map.needsUpdate=true)
  return mat
}
export function packages(group,kits){
  const W=cell*kits.length,art=paint(kits,W),lanes=new Map()
  function uv(geo,i,face){
    const t=geo.attributes.uv
    for(let j=0;j<t.count;j++){
      const [x,y,w,h]=face(j),u=t.getX(j),v=t.getY(j)
      t.setXY(j,(cell*i+x+w*(j<8&&geo.type==='BoxGeometry'?v:u))/W,
        1-(y+h*(j<8&&geo.type==='BoxGeometry'?u:1-v))/H)
    }
    return geo
  }
  for(const [i,kit] of kits.entries()){
    const {id,name,w,h,d,capacity,copies}=kit
    const face=id==='garden-eden'?[5,7,374,286]:cover(kit)
    const geometry=uv(new BoxGeometry(w,h,d).translate(0,h/2,0),i,j=>j>=16?face:wrap)
    const mesh=new InstancedMesh(geometry,art,capacity)
    mesh.name=name+' cartons'
    const matrix=new Matrix4().makeScale(.001,.001,.001)
    for(const [j,p] of copies.entries())mesh.setMatrixAt(j,matrix.setPosition(...p))
    group.add(mesh)
    lanes.set(id,mesh)
  }
  function plate(i,key,w,h){
    const box=key==='crest'?crest:key==='badge'?badge:title
    const g=key==='crest'?new CircleGeometry(w/2,32):new PlaneGeometry(w,h)
    const mesh=new Mesh(uv(g,i,()=>box),art)
    mesh.name=kits[i].name+' '+key
    return mesh
  }
  return {show:(id,n)=>{lanes.get(id).count=n},plate}
}
