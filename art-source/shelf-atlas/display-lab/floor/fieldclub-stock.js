// Share the approved face plate across the take-home carrier, overhead
// brand tab and any lettering printed directly on a moving toy.
import {
  BoxGeometry,CanvasTexture,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,
  MeshPhongMaterial,Path,PlaneGeometry,Shape,ShapeGeometry,SRGBColorSpace
} from 'three'
import {box,merge,panel,rounded} from './gearbench-parts.js'
import {wire} from './sproutlab-parts.js'

const cell=512,H=600
const fronts={
  'arrowhead-ranch-trail-shelter':[0,91,512,329],
  'campoodle-nesting-flask':[77,0,358,512],
  'buck-wild-camp-kitchen':[2,2,508,508],
  'bunker-boy-trail-beacon':[85,0,342,512],
  'ravine-club-trail-pack':[102,140,320,347],
  'field-office-press-pocket-guide':[123,0,265,391],
  'nightcrawler-field-lamp':[93,0,326,512]
}
const wordmarks={
  'arrowhead-ranch-trail-shelter':[40,276,187,50],
  'campoodle-nesting-flask':[98,37,313,159],
  'buck-wild-camp-kitchen':[20,397,210,79],
  'bunker-boy-trail-beacon':[135,54,245,108],
  'ravine-club-trail-pack':[139,4,225,108],
  'field-office-press-pocket-guide':[127,7,249,101],
  'nightcrawler-field-lamp':[96,5,318,125]
}
const wrap=[6,530,500,58]
function paint(kits){
  const mat=new MeshBasicMaterial({alphaTest:.23})
  if(typeof document==='undefined')return mat
  const canvas=document.createElement('canvas')
  canvas.width=cell*kits.length
  canvas.height=H
  const c=canvas.getContext('2d')
  function draw({tone,name,id},i,img){
    c.save()
    c.translate(i*cell,0)
    c.fillStyle='#122044'
    c.fillRect(0,0,cell,H)
    c.fillStyle=tone
    c.fillRect(0,526,cell,66)
    c.fillStyle='#151934'
    c.fillRect(0,533,cell,52)
    c.lineWidth=11
    for(let j=0;j<13;j++){
      c.strokeStyle=j%3?tone:'#fff6c9'
      c.beginPath()
      c.moveTo(9+j*39,569);c.lineTo(27+j*39,559);c.lineTo(9+j*39,549)
      c.stroke()
    }
    if(img){
      c.clearRect(0,0,512,512)
      c.drawImage(img,0,0,512,512)
    }else{
      c.fillStyle=tone
      c.textAlign='center'
      c.textBaseline='middle'
      c.font='900 44px system-ui,sans-serif'
      c.fillText(name,256,251,232)
      const [x,y,w,h]=wordmarks[id]
      c.fillText(name,x+w/2,y+h/2,w*.96)
    }
    c.restore()
  }
  kits.forEach((kit,i)=>draw(kit,i))
  mat.map=new CanvasTexture(canvas)
  mat.map.colorSpace=SRGBColorSpace
  mat.map.anisotropy=4
  Promise.all(kits.map((kit,i)=>{
    const img=new Image()
    img.src=new URL('../studies/claude/vendor-production/derivatives/game/faces/'+kit.folder+'/face-512.webp',import.meta.url).href
    return img.decode().then(()=>draw(kit,i,img),()=>{})
  })).then(()=>mat.map.needsUpdate=true)
  return mat
}

function polygon(path,points){
  for(const [i,[x,y]] of points.entries())i?path.lineTo(x,y):path.moveTo(x,y)
  path.closePath()
  return path
}
const faceShape=(w,h)=>polygon(new Shape(),[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]])
function carrier({w,h,d,format}){
  let face=faceShape(w,h)
  if(format==='window'){
    // The knapped opening uses the same coordinates as the crest on the
    // plum master. An amber roll sits between it and the canyon print.
    const cut=[[248,383],[251,344],[264,298],[270,259],[294,205],[326,151],
      [361,111],[399,150],[423,192],[445,251],[458,291],[466,352],[471,383],
      [436,381],[400,395],[363,402],[322,394],[292,382]]
    face.holes.push(polygon(new Path(),cut.map(([x,y])=>[(x-256)*w/512,(420-y)*h/329])))
  }else if(format==='tab'||format==='hole'){
    const top=h+(format==='tab'?19.35:-12.65)
    if(format==='tab')face=polygon(new Shape(),[[-w/2,0],[w/2,0],[w/2,h],[43,h],[34,h+32],
      [-34,h+32],[-43,h],[-w/2,h]])
    face.holes.push(polygon(new Path(),[[-16,top-5.85],[-16,top+1],[-6,top+1],
      [-4,top+5.85],[4,top+5.85],[6,top+1],[16,top+1],[16,top-5.85]]))
  }else if(format==='hang'){
    return polygon(new Shape(),[[-142,20],[142,20],[161,72],[147,288],
      [115,358],[68,391],[-57,391],[-115,367],[-146,310],[-162,99]])
  }
  return face
}

function shelter(){
  const g=new Group()
  box(g,0x442134,0,225,-118,698,449,61)
  for(const x of [-345,345])box(g,0x251626,x,225,0,10,450,300)
  for(const y of [5,445])box(g,0x251626,0,y,0,690,10,300)
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const end=124-20*i,top=214-16*i
    panel(g,i%2?0xf8aa32:0xdf7128,[[138,top],[138+s*end,57],[138+s*(end-25),57],
      [138,top-39]],117+i*6,10)
  }
  return merge('Amber folds',g)
}
function pack(){
  const g=new Group(),tan=0xb74c19
  const shape=carrier({format:'hang'})
  panel(g,tan,shape,-6,138,10)
  rounded(g,0x584221,0,24,0,350,48,150,12)
  rounded(g,tan,0,441,0,39,18,23,6)
  for(const s of [-1,1])wire(g,0x553e21,13,[[104*s,93,-60],[162*s,172,-60],[109*s,336,-60]])
  wire(g,0x674522,11,[[-51,370],[-41,427],[0,439],[41,427],[51,370]])
  wire(g,0xffdd90,2,[[27,430,0],[68,419,62],[95,378,72]])
  rounded(g,0xc66a1d,94,337,68,64,100,4,2)
  box(g,0x15314b,94,337,70.5,58,95,1)
  return merge('Daypack',g)
}

export function merchandise(group,kits){
  const mat=paint(kits),stock=new Map(),W=cell*kits.length
  function stamp(i,g,rect){
    const [x,y,w,h]=rect,t=g.attributes.uv
    for(let j=0;j<t.count;j++)t.setXY(j,(cell*i+x+w*t.getX(j))/W,1-(y+h*(1-t.getY(j)))/H)
    return new Mesh(g,mat)
  }
  function badge(i,key,w,h){
    const {id,name}=kits[i]
    const rect=key==='logo'?wordmarks[id]:key==='cover'?fronts[id]:key
    const mesh=stamp(i,new PlaneGeometry(w,h),rect)
    mesh.name=name+' print'
    return mesh
  }
  for(const [i,kit] of kits.entries()){
    const {id,w,h,d,capacity,copies,name,format}=kit
    const layers=[],pose=new Matrix4().makeScale(.001,.001,.001)
    function layer(kind,source){
      const mesh=new InstancedMesh(source.geometry,source.material,capacity)
      for(const [j,p] of copies.entries())mesh.setMatrixAt(j,pose.setPosition(...p))
      mesh.name=name+' '+kind
      layers.push(mesh)
      group.add(mesh)
    }
    function face(z){
      const geo=new ShapeGeometry(carrier(kit)).translate(0,0,z)
      const t=geo.attributes.uv
      for(let j=0;j<t.count;j++){
        const y=t.getY(j)
        t.setXY(j,.5+t.getX(j)/w,Math.min(1,y/h))
      }
      return stamp(i,geo,fronts[id])
    }
    if(format==='box'){
      const geo=new BoxGeometry(w,h,d).translate(0,h/2,0),t=geo.attributes.uv
      for(let j=0;j<t.count;j++){
        const [x,y,a,b]=j<16?wrap:fronts[id],u=t.getX(j),v=t.getY(j)
        t.setXY(j,(i*cell+x+a*(j<8?v:u))/W,1-(y+b*(j<8?u:1-v))/H)
      }
      layer('carton',new Mesh(geo,mat))
    }else if(format==='window'){
      layer('crest',face(d/2))
      layer('folds',shelter())
      layer('canyon',stamp(i,new PlaneGeometry(490,h).translate(99,h/2,-83),[236,91,266,329]))
    }else if(format==='hang'){
      layer('harness',pack())
      layer('patch',face(64))
      layer('tag',stamp(i,new PlaneGeometry(54,27).translate(94,337,72),wordmarks[id]))
    }else{
      layer('card',face(-d/2))
      const bubble=rounded(new Group(),0xffffff,0,h*.33,0,w-16,h*.66-16,d,7)
      bubble.geometry.translate(0,h*.33,bubble.position.z)
      const clear=new MeshPhongMaterial({color:0xb9daff,transparent:true,opacity:.113,
        specular:0xc2ddff,shininess:67,depthWrite:false})
      layer('blister',new Mesh(bubble.geometry,clear))
    }
    stock.set(id,n=>{for(const layer of layers)layer.count=n})
  }
  return {badge,show:(id,n)=>stock.get(id)(n)}
}
