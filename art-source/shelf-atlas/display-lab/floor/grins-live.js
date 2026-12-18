import {
  BufferGeometry,CanvasTexture,Color,Float32BufferAttribute,Group,InstancedMesh,
  Matrix4,Mesh,MeshBasicMaterial,MeshPhongMaterial,SRGBColorSpace
} from 'three'
import {bake} from './wonder.js'
import {dress,drawer,drawerY,insertDepth,insertSize,insertX,lampX,pocket,tooth} from './grins-carton.js'
import {figures,grinsBank} from './grins-feature.js'
import {frames} from './grins-dies.js'
import {shelfImp} from './finish-fangs.js'

// A strip per character. Keep all six outlined plates, square portraits
// and price stubs together. Only one map upload after the images arrive.
const width=2048,row=224,height=row*figures.length
const plate=[4,7,1030,210],photo=[1040,8,208,208],ticket=[1260,42,778,140]
const hex=tint=>'#'+tint.toString(16).padStart(6,'0')
function artwork(){
  const mat=new MeshBasicMaterial({color:0xffefd0,alphaTest:.4})
  if(typeof document==='undefined')return mat
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const ctx=canvas.getContext('2d')
  function image(path){
    const img=new Image()
    img.src=new URL(path,import.meta.url).href
    return img.decode().then(()=>img,()=>null)
  }
  function print(i,p,name,painting){
    ctx.save()
    ctx.translate(0,i*row)
    ctx.fillStyle='#1e0f2d'
    ctx.fillRect(0,0,width,row)
    ctx.clearRect(...plate)
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.fillStyle='#ffe5ac'
    ctx.font='900 85px sans-serif'
    if(name){
      const ratio=Math.min(plate[2]/name.naturalWidth,plate[3]/name.naturalHeight)
      const w=name.naturalWidth*ratio,h=name.naturalHeight*ratio
      ctx.drawImage(name,plate[0]+(plate[2]-w)/2,(row-h)/2,w,h)
    }else ctx.fillText(p.name.toUpperCase(),519,row/2,979)
    const [x,y,w,h]=photo
    ctx.fillStyle=hex(p.foil)
    ctx.fillRect(x-6,y-6,w+12,h+12)
    ctx.fillStyle=hex(p.paper)
    ctx.fillRect(x,y,w,h)
    if(painting)ctx.drawImage(painting,x,y,w,h)
    else{
      ctx.fillStyle=hex(p.foil)
      ctx.fillText(p.name[0],x+w/2,y+h/2)
    }

    ctx.translate(ticket[0],ticket[1])
    ctx.fillStyle=hex(p.foil)
    ctx.font='bold 43px sans-serif'
    ctx.fillText(p.upper?'TOY + ART CARD':'BOX + ART CARD',266,41,491)
    ctx.fillStyle='#fff0cf'
    ctx.font='900 47px sans-serif'
    ctx.fillText(p.line,266,102,490)
    ctx.fillStyle=hex(p.foil)
    for(let n=0;n<7;n++)ctx.fillRect(536,n*20+4,4,11)
    ctx.font='900 99px sans-serif'
    ctx.fillText('$'+p.price,659,74,202)
    ctx.restore()
  }
  figures.forEach((p,i)=>print(i,p))
  mat.color.set(0xffffff)
  mat.map=new CanvasTexture(canvas)
  mat.map.colorSpace=SRGBColorSpace
  mat.map.anisotropy=4
  Promise.all(figures.map(async({model,key})=>{
    const path='../studies/claude/vendor-production/derivatives/lettering/split-grins/'+key+'/'
    return Promise.all([image(path+key+'-name-outlined.svg'),image('../casting/refs/'+model+'.jpg')])
  })).then(pairs=>{
    pairs.forEach(([name,painting],i)=>print(i,figures[i],name,painting))
    mat.map.needsUpdate=true
  })
  return mat
}

function sheet(){
  const vertices=[],uv=[],indices=[]
  function add(i,[a,b,W,H],x,y,z,w,h,side=0){
    const n=vertices.length/3
    for(const [dx,dy] of [[0,0],[1,0],[1,1],[0,1]]){
      const offset=w*(dx-.5)
      vertices.push(side?x:x+offset,y+h*(dy-.5),z-side*offset)
      uv.push((a+dx*W)/width,1-(i*row+b+(1-dy)*H)/height)
    }
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  function finish(thickness=0){
    if(thickness){
      for(let j=0;j<4;j++){
        vertices.push(vertices[3*j],vertices[3*j+1],-thickness)
        uv.push(uv[2*j],uv[2*j+1])
        const k=(j+1)%4
        indices.push(j,4+j,k,4+j,4+k,k)
      }
      indices.push(6,5,4,7,6,4)
    }
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
    geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
    geometry.setIndex(indices)
    return geometry
  }
  return {add,finish}
}

function cases(root,art){
  const rack=new Group(),prints=sheet()
  for(const [i,p] of figures.entries()){
    const x=p.u*1000,y=p.bottom*1000,z=p.front*1000
    drawer(rack,p)
    prints.add(i,ticket,x,drawerY(p),1508,358,64.42)
    if(Object.hasOwn(frames,p.key))continue
    const carton=new Group()
    carton.position.set(x,y,z)
    dress(carton,p)
    rack.add(carton)
    const wall=pocket(p),inset=x+wall.x+3*wall.side
    prints.add(i,photo,inset,y+wall.y+17,z+wall.z,146,146,wall.side)
    prints.add(i,plate,inset,y+wall.y-78,z+wall.z,146,146*plate[3]/plate[2],wall.side)
    prints.add(i,plate,x,y+57,z+63,515,105)
  }
  const metal=bake(rack,new MeshPhongMaterial({vertexColors:true,shininess:33,specular:0x43333d}))
  metal.name='Split Grins • window dies'
  const lettering=new Mesh(prints.finish(),art)
  lettering.name='Box office • plates and prices'
  root.add(metal,lettering)
}

// A physical stack, read from back to front. Each remaining card accounts
// for one packed set. Empty rails leave the display pieces in their boxes.
function inserts(root,art){
  const pose=new Matrix4(),stock=new Map(),cards=[]
  const lamps=new InstancedMesh(tooth(),new MeshBasicMaterial(),figures.length*3)
  lamps.name='Box office • lit teeth'
  for(const [i,p] of figures.entries()){
    const shape=sheet(),w=insertSize(p)
    shape.add(i,[photo[0]-5,photo[1]-5,218,218],0,0,0,w,w)
    // Printed board, two mm deep. The pigment at the edge of each UV
    // square wraps around the cut, leaving a foil line in profile.
    const stack=new InstancedMesh(shape.finish(2),art,p.capacity)
    stack.name=p.id
    for(let j=0;j<p.capacity;j++)
      stack.setMatrixAt(j,pose.makeTranslation(p.u*1000+insertX(j),drawerY(p),insertDepth(j)))
    stock.set(p.id,stack)
    cards.push(stack)
    root.add(stack)
  }
  function show(id,quantity){
    if(id)stock.get(id).count=quantity
    let n=0
    for(const [i,p] of figures.entries()){
      const glow=new Color(p.foil)
      for(let j=0;j<cards[i].count;j++){
        lamps.setMatrixAt(n,pose.makeTranslation(p.u*1000+lampX(j),drawerY(p),1510.5))
        lamps.setColorAt(n++,glow)
      }
    }
    lamps.count=n
    lamps.instanceMatrix.needsUpdate=lamps.instanceColor.needsUpdate=true
  }
  show()
  root.add(lamps)
  return show
}

export default function grins({scene,track,shop}){
  const root=new Group(),art=artwork()
  root.name='Split Grins • Box office'
  root.position.set(grinsBank.x,grinsBank.y,grinsBank.z)
  root.rotation.y=grinsBank.yaw
  root.scale.setScalar(.001)
  const crest=root.clone(false)
  crest.name='Split Grins • marquee'
  shelfImp(crest)
  scene.add(crest)
  track(crest,20)
  cases(root,art)
  const show=inserts(root,art)
  shop?.register(grinsBank,figures,show)
  scene.add(root)
  track(root,12)
}
