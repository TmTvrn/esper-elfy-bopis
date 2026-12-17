// The six faces of Claude's F1 reverse tuck. The front opening cuts all the
// way through the board; the cheek and stirrer visible inside are real parts.
import {
  BoxGeometry,BufferGeometry,CylinderGeometry,ExtrudeGeometry,Float32BufferAttribute,Group,
  InstancedMesh,Matrix4,MeshBasicMaterial,Path,Shape,ShapeGeometry,SRGBColorSpace,TextureLoader
} from 'three'
import {bake,part} from './wonder.js'
import {mixingSet,enamel,plastic} from './gunkworks-pump.js'
import {columns,deck,kit,rows,stock,tiles} from './gunkworks-feature.js'

const {PI}=Math,board=0x341f39,plum=0x1f1429,crease=0x80627b
const box=new BoxGeometry()
function windowPath(p){
  const x=-177.8,l=21.8,r=179.6,t=144.3,d=27
  p.moveTo(x+d,l)
  p.lineTo(r-d,l)
  p.absarc(r-d,l+d,d,-PI/2,0)
  p.lineTo(r,t-d)
  p.absarc(r-d,t-d,d,0,PI/2)
  p.lineTo(x+d,t)
  p.absarc(x+d,t-d,d,PI/2,PI)
  p.lineTo(x,l+d)
  p.absarc(x+d,l+d,d,PI,PI*1.5)
  p.closePath()
  return p
}
const front=new Shape()
front.moveTo(-210,0)
front.lineTo(210,0)
front.lineTo(210,320)
front.lineTo(-210,320)
front.closePath()
front.holes.push(windowPath(new Path()))

// Shelf copies bake into one opaque layer. The private turntable can pass
// separate groups for the tray and the four moving pieces of the top.
export function carton(g,{lid=g,tab=g,flaps=[g,g],tray=g}={}){
  const shell=new ExtrudeGeometry(front,{depth:1.4,bevelEnabled:false,curveSegments:5})
  part(g,shell,board,0,0,-1.7)
  for(const s of [-1,1]){
    part(g,box,plum,s*209,160,-100,1.4,319.4,196.6)
    // Dust flaps tuck 140 mm into the box at both ends.
    part(g,box,board,138*s,2.45,-100,140,1.4,191)
    part(flaps[s<0?0:1],box,board,138*s,317.55,-100,140,1.4,191)
  }
  part(g,box,plum,0,160,-199,419.4,319.4,1.4)
  part(g,box,board,0,1,-100,416.5,1.4,196.6)
  part(lid,box,board,0,319,-100,416.5,1.4,196.6)
  part(tab,box,board,0,298.7,-2.4,417,40,1.4)
  part(g,box,board,0,21.3,-197.6,417,40,1.4)
  part(g,box,board,-200.8,160,-197.6,15,311,1.4)
  // Black PET tray and four channels for the two pairs of feet.
  part(tray,box,0x161329,0,10,-100,410,16,190)
  part(tray,box,crease,0,13.4,-4.8,399,1.65,.54)
  for(const s of [-1,1])for(const rear of [true,false]){
    part(tray,box,plum,-36+s*72,20,rear?-150:-30,48,4,3)
  }
  const base=new CylinderGeometry(41,44,4,20)
  part(tray,base,plum,119,20,-100)
}

export function printFaces(piece='all'){
  const points=[],coords=[],index=[]
  function point(tile,x,y,z,u,v){
    const [a,b,w,h]=tiles[tile]
    coords.push((a+w*u)/2048,1-(b+(1-v)*h)/2048)
    points.push(x,y,z)
  }
  if(piece!=='lid'){
    const cut=new ShapeGeometry(front,5),p=cut.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i)
      point('front',x,y,0,.5+x/420,y/320)
    }
    index.push(...cut.index.array)
  }
  function panel(tile,a,b,c,d){
    if(piece!=='all'&&(piece==='lid')!==(tile==='top'))return
    const i=points.length/3
    point(tile,...a,0,0)
    point(tile,...b,1,0)
    point(tile,...c,1,1)
    point(tile,...d,0,1)
    index.push(i,i+1,i+2,i,i+2,i+3)
  }
  panel('left',[-210,0,-200],[-210,0,0],[-210,320,0],[-210,320,-200])
  panel('right',[210,0,0],[210,0,-200],[210,320,-200],[210,320,0])
  panel('back',[210,0,-200],[-210,0,-200],[-210,320,-200],[210,320,-200])
  panel('top',[-210,320,0],[210,320,0],[210,320,-200],[-210,320,-200])
  panel('bottom',[-210,0,-200],[210,0,-200],[210,0,0],[-210,0,0])
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setAttribute('uv',new Float32BufferAttribute(coords,2))
  g.setIndex(index)
  return g
}

export function print(){
  const ink=new MeshBasicMaterial({alphaTest:.31})
  if(typeof document!=='undefined'){
    const url=new URL('../prints/vendors/gunkworks-kit.webp',import.meta.url)
    ink.visible=false
    new TextureLoader().load(url.href,map=>{
      map.colorSpace=SRGBColorSpace
      map.anisotropy=8
      ink.map=map
      ink.visible=ink.needsUpdate=true
    })
  }
  return ink
}

export function film(){
  const g=new Group()
  part(g,new ShapeGeometry(windowPath(new Shape()),5),0x99b2dc,0,0,-1.73)
  for(const [x,y,w,h] of [[-156,107,4,43],[-149,116,1.3,31],[154,54,2.6,45],[148,49,1.3,24]]){
    part(g,box,0xf4fffc,x,y,-1.64,w,h,.085).rotation.z=-.472
  }
  const coat=plastic()
  coat.opacity=.117
  return bake(g,coat)
}

export function stockKits(group){
  const g=new Group(),set=mixingSet()
  carton(g)
  for(const piece of [set.body,set.cup,set.whisk,set.collars]){
    piece.tint=null
    g.add(piece)
  }
  const body=bake(g,enamel()),window=film()
  const pose=new Matrix4().makeScale(.001,.001,.001)
  function batch(name,geometry,material){
    const mesh=new InstancedMesh(geometry,material,kit.capacity)
    mesh.name=name
    group.add(mesh)
    return mesh
  }
  const kits=[
    batch('Gunkworks tray',body.geometry,body.material),
    batch('Gunkworks print',printFaces(),print()),
    batch('Gunkworks hose',set.clear.geometry,set.clear.material),
    batch('Gunkworks film',window.geometry,window.material)
  ]
  const jewel=new CylinderGeometry(.011,.011,.004,10).rotateX(PI/2)
  const lights=batch('Kits left',jewel,new MeshBasicMaterial({color:0xc4ff22}))
  const light=new Matrix4()
  let i=0
  for(const z of rows)for(const x of columns){
    pose.setPosition(x,deck,z)
    for(const mesh of kits)mesh.setMatrixAt(i,pose)
    lights.setMatrixAt(i,light.makeTranslation(stock+.306+i*.04,.174,.669))
    i++
  }
  // Feed the last copy to the front when its neighbor is purchased.
  return (_,n)=>{
    for(const mesh of kits)mesh.count=n
    lights.count=n
  }
}
