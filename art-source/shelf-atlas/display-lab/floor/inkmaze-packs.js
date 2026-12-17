import {
  BoxGeometry,CanvasTexture,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,
  PlaneGeometry,SRGBColorSpace
} from 'three'
import {kits} from './inkmaze-feature.js'

const rectangles={
  sleeve:[0,0,512,512],drop:[512,0,512,512],solution:[0,512,512,338],
  title:[0,856,512,159],wheel:[512,512,512,410],word:[512,928,512,89]
}
function print(){
  const mat=new MeshBasicMaterial()
  if(typeof document==='undefined')return mat
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const c=canvas.getContext('2d')
  c.fillStyle='#121631';c.fillRect(0,0,1024,1024)
  c.fillStyle='#fff5dd';c.fillRect(...rectangles.sleeve)
  c.textBaseline='middle';c.textAlign='center';c.font='900 79px system-ui'
  for(const [key,name] of [['sleeve','THINK DRIP'],['drop','TIDEFORM'],['title','THINK DRIP'],['word','TIDEFORM']]){
    const [x,y,w,h]=rectangles[key]
    c.fillStyle=key==='sleeve'?'#221f28':'#89fff3'
    c.fillText(name,x+w/2,y+h/2,453)
  }
  mat.map=new CanvasTexture(canvas)
  mat.map.colorSpace=SRGBColorSpace
  mat.map.anisotropy=4
  function load(i,plate,draw){
    const img=new Image()
    img.src=new URL('../studies/claude/vendor-production/derivatives/game/faces/'+kits[i].folder+'/'+plate+'-512.webp',import.meta.url).href
    return img.decode().then(()=>draw(img),()=>{})
  }
  Promise.all([
    load(0,'face',img=>{
      c.drawImage(img,129,3,225,232,...rectangles.sleeve)
      c.drawImage(img,136,265,227,65,35,203,442,126)
      c.drawImage(img,136,265,227,65,...rectangles.title)
    }),
    load(0,'mark',img=>c.drawImage(img,0,92,512,344,...rectangles.solution)),
    load(1,'face',img=>{
      c.drawImage(img,75,2,382,504,...rectangles.drop)
      c.drawImage(img,107,405,322,72,...rectangles.word)
    }),
    load(1,'face-2',img=>c.drawImage(img,21,78,474,361,...rectangles.wheel))
  ]).then(()=>mat.map.needsUpdate=true)
  return mat
}
export function puzzlePrints(group){
  const mat=print(),lanes=new Map()
  function map(g,rect){
    const t=g.attributes.uv
    for(let j=0;j<t.count;j++){
      const [x,y,w,h]=rectangles[rect(j)]
      t.setXY(j,(x+3+(w-6)*t.getX(j))/1024,1-(y+3+(h-6)*(1-t.getY(j)))/1024)
    }
    return g
  }
  for(const [i,{id,name,w,h,d,capacity,copies}] of kits.entries()){
    const g=new BoxGeometry(w,h,d).translate(0,h/2,0)
    map(g,j=>j<16?i?'word':'title':j<20?i?'wheel':'sleeve':i?'drop':'solution')
    const boxes=new InstancedMesh(g,mat,capacity)
    boxes.name=name+' cartons'
    const pose=new Matrix4().makeScale(.001,.001,.001)
    for(const [j,p] of copies.entries())boxes.setMatrixAt(j,pose.setPosition(...p))
    group.add(boxes)
    lanes.set(id,boxes)
  }
  function plate(parent,key,w,h,x,y,z,yaw=0){
    const mesh=new Mesh(map(new PlaneGeometry(w,h),()=>key),mat)
    mesh.position.set(x,y,z)
    mesh.rotation.y=yaw
    mesh.name='Puzzle Palace • '+key
    parent.add(mesh)
    return mesh
  }
  return {plate,show:(id,n)=>{lanes.get(id).count=n}}
}
