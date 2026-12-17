// Four six-panel cartons use a single atlas. Take the last box from the
// front row first, including its handle, inset tray and window film.
import {
  BoxGeometry,BufferGeometry,CylinderGeometry,Float32BufferAttribute,Group,InstancedMesh,Matrix4,
  Mesh,MeshBasicMaterial,MeshPhongMaterial,Path,PlaneGeometry,Shape,ShapeGeometry,SRGBColorSpace,TextureLoader
} from 'three'
import {aperture,kits,panels,traffic} from './gearbench-feature.js'
import {box,merge,panel,rounded,ink,iron,honey} from './gearbench-parts.js'
import {mechanic} from './gearbench-van.js'

const {PI}=Math
function inkLayer(){
  const material=new MeshBasicMaterial({alphaTest:.4})
  if(typeof document!=='undefined'){
    const url=new URL('../prints/vendors/gearbench.webp',import.meta.url)
    material.visible=false
    new TextureLoader().load(url.href,t=>{
      t.colorSpace=SRGBColorSpace
      t.anisotropy=8
      material.map=t
      material.visible=material.needsUpdate=true
    })
  }
  return material
}
function uv([x,y,w,h],u,v){
  return [(x+w*u)/2048,1-(y+h*(1-v))/2048]
}
function pane(p){
  const [x,y,w,h]=aperture,r=8.5
  const l=x-200,b=300-y-h,t=b+h,a=l+w
  p.moveTo(l+r,b)
  p.lineTo(a-r,b);p.absarc(a-r,b+r,r,-PI/2,0)
  p.lineTo(a,t-r);p.absarc(a-r,t-r,r,0,PI/2)
  p.lineTo(l+r,t);p.absarc(l+r,t-r,r,PI/2,PI)
  p.lineTo(l,b+r);p.absarc(l+r,b+r,r,PI,PI*1.5)
  p.closePath()
  return p
}
function skin(i){
  const {w,h,d}=kits[i]
  const cube=new BoxGeometry(w,h,d).translate(0,h/2,0)
  const faces=panels[i].map(([x,y,a,b])=>[1024*(i%2)+x/2,(i>1?1024:0)+y/2,a/2,b/2])
  const vertices=[],texels=[],indices=[]
  for(const {materialIndex:k,start,count} of cube.groups){
    const face=faces[k],offset=vertices.length/3
    if(i===3&&k===4){
      const card=new Shape()
      card.moveTo(-w/2,0);card.lineTo(w/2,0);card.lineTo(w/2,h);card.lineTo(-w/2,h)
      card.closePath()
      card.holes.push(pane(new Path()))
      const cut=new ShapeGeometry(card,4),p=cut.attributes.position
      for(let j=0;j<p.count;j++){
        const x=p.getX(j),y=p.getY(j)
        vertices.push(x,y,d/2)
        texels.push(...uv(face,.5+x/w,y/h))
      }
      for(const j of cut.index.array)indices.push(offset+j)
      continue
    }
    const {position:p,uv:t}=cube.attributes
    for(let j=k*4;j<k*4+4;j++){
      vertices.push(p.getX(j),p.getY(j),p.getZ(j))
      texels.push(...uv(face,t.getX(j),t.getY(j)))
    }
    for(let j=start;j<start+count;j++)indices.push(offset+cube.index.array[j]-4*k)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new Float32BufferAttribute(texels,2))
  g.setIndex(indices)
  return g
}
function serviceBay(){
  // The cabinet and grabber use the same moulds as the sample. Their
  // rolled-out position puts the bolt just behind the transparent pane.
  const g=new Group(),{root}=mechanic()
  root.scale.set(.672,.672,.327)
  root.position.set(98.8,54.5,-7)
  root.traverse(o=>{if(o.isMesh)o.tint=null})
  g.add(root)
  box(g,ink,0,150,-72,396,298,12)
  for(const x of [-195,195])box(g,ink,x,150,5,8,296,147)
  for(const y of [4,296])box(g,ink,0,y,5,386,7,147)
  rounded(g,iron,57,101,-8,245,22,111,4)
  panel(g,honey,[[-56,298],[-45,323],[-38,326],[38,326],[45,323],[56,298],
    [41,298],[34,315],[-34,315],[-41,298]],0,8)
  return merge('Van in tray',g)
}
function film(){
  const sheet=new Mesh(new ShapeGeometry(pane(new Shape()),4),
    new MeshPhongMaterial({transparent:true,depthWrite:false,opacity:.064,color:0xb3e4ff,
      specular:0xa4ccff,shininess:78}))
  sheet.geometry.translate(0,0,79)
  return sheet
}

export function stock(group){
  const paint=inkLayer(),lanes=new Map()
  function badge(name,rect,w,h){
    const geometry=new PlaneGeometry(w,h),t=geometry.attributes.uv
    for(let i=0;i<t.count;i++)t.setXY(i,...uv(rect,t.getX(i),t.getY(i)))
    const plate=new Mesh(geometry,paint)
    plate.name=name+' badge'
    return plate
  }
  const pin=new CylinderGeometry(.0078,.0078,.006,9).rotateX(PI/2)
  for(const [i,{name,id,capacity,copies,u}] of kits.entries()){
    const meshes=[]
    function layer(label,source){
      const mesh=new InstancedMesh(source.geometry,source.material,capacity)
      mesh.name=name+' '+label
      meshes.push(mesh)
      group.add(mesh)
      return mesh
    }
    layer('print',new Mesh(skin(i),paint))
    if(i===3){
      layer('tray',serviceBay())
      layer('film',film())
    }
    const pose=new Matrix4().makeScale(.001,.001,.001)
    for(const mesh of meshes)for(const [j,p] of copies.entries())mesh.setMatrixAt(j,pose.setPosition(...p))
    const dots=layer('stock',new Mesh(pin,new MeshBasicMaterial({color:traffic[i]})))
    for(let j=0;j<capacity;j++)dots.setMatrixAt(j,pose.makeTranslation(u+(j-(capacity-1)/2)*.026,.244,1.534))
    lanes.set(id,n=>{for(const mesh of meshes)mesh.count=n})
  }
  return {badge,show:(id,n)=>lanes.get(id)(n)}
}
