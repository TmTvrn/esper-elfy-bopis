import {
  CanvasTexture,Group,InstancedMesh,Matrix4,MeshBasicMaterial,SRGBColorSpace
} from 'three'
import {bake,part} from './wonder.js'
import {batch,box,mold,pin,put} from './toy-workshop.js'
import {cream,navy,rose,sun,tile} from './firstcrack-parts.js'
import {furniture,platform,ticket} from './pogoform-feature.js'

const W=1024,H=384
const mark=[12,15,512,184],tag=[533,10,156,247]
const price=[702,25,309,64],change=[10,267,630,101],six=[710,275,293,80]
const swatches=[0x1551b3,0xff3d1a,0xfab014,0xff3d1a,0x73a641,0xb471ce]
const grape=0x482044,wine=0x7b365f,paper='#fff5d8',ink='#381934'
export const badge=new URL(
  '../studies/claude/vendor-production/derivatives/game/faces/gear__pogoform-play-furniture/mark-512.webp',
  import.meta.url)

export function printRun(source=badge){
  const art=new MeshBasicMaterial({alphaTest:.42})
  if(typeof document==='undefined')return art
  const sheet=document.createElement('canvas')
  sheet.width=W
  sheet.height=H
  const c=sheet.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  function type([x,y,w,h],text,color,size){
    c.font='900 '+size+'px system-ui, sans-serif'
    c.fillStyle=color
    c.fillText(text,x+w/2,y+h*.46,w-4)
  }
  type(mark,'Pogoform',ink,87)
  type(price,'TAKE A CARD   $'+furniture.price,paper,48)
  type(change,'SOFA   ↔   FORT',paper,81)
  type(six,'6 PIECES',paper,68)
  // Match the six real pieces on the claim slip. The dotted line
  // separates the stub from its larger collection number.
  c.save()
  c.translate(tag[0],tag[1])
  c.fillStyle=paper
  c.beginPath()
  c.roundRect(0,0,tag[2],tag[3],14)
  c.fill()
  for(let i=0;i<8;i++){
    c.fillStyle=ink
    c.fillRect(i*20,178,12,3)
  }
  for(const [i,color] of swatches.entries()){
    c.fillStyle='#'+color.toString(16).padStart(6,'0')
    c.beginPath()
    c.roundRect(9+i%3*47,12+Math.floor(i/3)*46,43,42,14)
    c.fill()
  }
  type([0,106,156,63],'06',ink,68)
  type([0,184,156,59],'CLAIM',ink,41)
  c.restore()
  art.map=new CanvasTexture(sheet)
  art.map.colorSpace=SRGBColorSpace
  art.map.anisotropy=4
  const image=new Image()
  image.src=source
  image.decode().then(()=>{
    c.clearRect(...mark)
    c.drawImage(image,0,36,512,184,...mark)
    art.map.needsUpdate=true
  }).catch(()=>{})
  return art
}

function binding(root,mat,art){
  const g=new Group()
  for(const [color,y,height,width,depth] of [
    [navy,57,112,2398,1355],[wine,126,130,2476,1420],
    [grape,105,85,2492,1442],[sun,159,14,2492,1442],
    [cream,platform-18,36,2464,1417]
  ])tile(g,color,0,y,0,width,depth,height,98).rotation.x=-Math.PI/2
  for(const side of [-1,1]){
    for(let j=-11;j<=11;j++)part(g,box,wine,side*1192,platform,.053*j*1000,8,1,31)
    for(let j=-21;j<=21;j++)part(g,box,wine,j*53,platform,side*668,31,1,8)
    for(const [j,color] of swatches.entries()){
      part(g,box,color,side*(738+j*68),105,721,49,47,4)
      part(g,box,color,side*(738+j*68),105,-721,49,47,4)
    }
    for(let j=-12;j<=12;j++)part(g,box,cream,side*1246,105,j*47,5,6,27)
  }
  mold(root,g,mat,'Pogoform • bound mat')
  const signs=batch(W,H)
  signs.put(change,-145,105,723,526,73)
  signs.put(six,312,105,723,212,62)
  const sign=put(root,signs.finish(),art,'Pogoform • front rail')
  const back=sign.clone()
  back.rotation.y=Math.PI
  back.name='Pogoform • back rail'
  root.add(back)
}

export function claimCards(root,mat,art){
  binding(root,mat,art)
  const x=ticket.u*1000,g=new Group()
  tile(g,grape,x,507,564,454,649,66,44)
  tile(g,wine,x,504,596,434,624,23,38)
  tile(g,cream,x,715,613,424,188,23,26)
  tile(g,grape,x,285,617,428,97,36,20)
  const slip=new Group()
  tile(slip,cream,0,0,0,119,191,11,13)
  const layer=batch(W,H)
  layer.put(tag,0,0,6,117,189)
  const cards=[bake(slip).geometry,layer.finish()].map((geo,i)=>{
    const mesh=new InstancedMesh(geo,i?art:mat,furniture.capacity)
    mesh.name=furniture.id+(i?' • print':'')
    for(let j=-1;j<=1;j++)mesh.setMatrixAt(j+1,new Matrix4().makeTranslation(x+j*137,464,647))
    mesh.computeBoundingSphere()
    root.add(mesh)
    return mesh
  })
  for(let j=-1;j<=1;j++){
    const u=x+j*137
    tile(g,grape,u,464,607,120,190,12,15)
    part(g,pin,sun,u,552,632,8,8,62)
    part(g,pin,rose,u,552,664,12,12,5)
  }
  mold(root,g,mat,'Pogoform • claim rack')
  const signs=batch(W,H)
  signs.put(mark,x,715,626,394)
  signs.put(price,x,286,636,398,76)
  put(root,signs.finish(),art,'Pogoform • price')
  return (id,count)=>{for(const m of cards)m.count=count}
}
