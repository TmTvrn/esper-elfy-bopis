// One small screen print for the two games, their sides and the price rail.
// Keep the original aspect ratio of each retail card inside its square box.
import {
  BufferGeometry,CanvasTexture,Float32BufferAttribute,MeshBasicMaterial,SRGBColorSpace
} from 'three'
import {games,heart,sweep} from './pocket-feature.js'

const face=i=>[6+i*512,6,500,500]
const logo=i=>[8+i*512,528,496,i?291:264]
const price=i=>[8+i*512,832,496,83]
const hint=i=>[8+i*512,935,496,62]
const palette=['#ffa8d4','#cbff67']
const trim=[
  'M93 103 Q94 69 124 62 Q151 58 156 42 Q161 30 180 27 Q185 2 201 2 H309 Q327 2 331 27 Q348 28 356 42 Q362 60 393 63 Q418 70 419 102 V482 Q418 510 391 510 H120 Q94 509 93 483 Z',
  'M59 76 Q62 38 99 37 H167 Q171 3 186 2 H324 Q342 2 344 37 H406 Q448 38 449 79 V469 Q446 506 407 507 H98 Q60 504 59 467 Z'
]

export function screenPrint(embedded,onReady){
  const art=new MeshBasicMaterial({alphaTest:.44})
  if(typeof document==='undefined')return art
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const c=canvas.getContext('2d')
  c.textBaseline='middle'
  c.textAlign='center'
  function type([x,y,w,h],text,size,color){
    c.font='900 '+size+'px system-ui, sans-serif'
    c.fillStyle=color
    c.fillText(text,x+w/2,y+h*.48,w-18)
  }
  function box(i,img){
    const [x,y,w,h]=face(i)
    c.save()
    c.translate(x,y)
    c.scale(w/512,h/512)
    const color=palette[i]
    const sky=c.createLinearGradient(0,0,0,512)
    sky.addColorStop(0,i?'#e77eff':'#ff7e8b')
    sky.addColorStop(.36,i?'#5f0d8d':'#71105c')
    sky.addColorStop(1,'#150a2a')
    c.fillStyle=sky
    c.fillRect(0,0,512,512)
    c.strokeStyle=color
    c.lineWidth=2
    for(let j=0;j<9;j++){
      c.beginPath()
      c.ellipse(256,256,190+16*j,82-6*j,i?.64:-.64,0,Math.PI*2)
      c.stroke()
    }
    for(const [cx,cy,r] of [[29,59,14],[50,92,5],[451,427,7],[481,449,17],[26,397,9],[462,122,11]]){
      c.fillStyle='#fff0ca'
      c.beginPath()
      c.moveTo(cx,cy+r*1.77)
      c.lineTo(cx+r*.24,cy+r*.21)
      c.lineTo(cx+r,cy)
      c.lineTo(cx+r*.21,cy-r*.19)
      c.lineTo(cx,cy-r*1.77)
      c.lineTo(cx-r*.23,cy-r*.21)
      c.lineTo(cx-r,cy)
      c.lineTo(cx-r*.22,cy+r*.22)
      c.fill()
    }
    if(img){
      // The sides of the source are extended bleed. Only expose the
      // two silhouettes above, inset from the edge of the folded board.
      c.translate(11,11)
      c.scale(.957,.957)
      const die=new Path2D(trim[i])
      c.strokeStyle=color
      c.lineWidth=8
      c.stroke(die)
      c.clip(die)
      c.drawImage(img,0,0,512,512)
    }else type([35,135,442,242],games[i].name,69,'#fff8dd')
    c.restore()
  }

  for(const [i,item] of games.entries()){
    box(i)
    type(logo(i),item.name,82,palette[i])
    type(price(i),(i?'NIGHT SWEEP':'HEART LOCK')+'   $'+item.price,61,'#fff4d4')
    type(hint(i),i?'TURN THE EYE':'TAP THE PADS',55,palette[i])
  }
  art.map=new CanvasTexture(canvas)
  art.map.colorSpace=SRGBColorSpace
  art.map.anisotropy=4
  const jobs=games.flatMap(({id},i)=>['face','mark'].map(kind=>{
    const img=new Image()
    img.src=embedded?.[id]?.[kind]??new URL('../studies/claude/vendor-production/derivatives/game/faces/toys__'+id+'/'+kind+'-512.webp',import.meta.url).href
    return img.decode().then(()=>{
      if(kind==='face')box(i,img)
      else{
        c.clearRect(...logo(i))
        const [y,h]=i?[106,300]:[120,271]
        c.drawImage(img,0,y,512,h,...logo(i))
      }
    },()=>{}) // Lettered defaults keep missing prints playable.
  }))
  Promise.all(jobs).then(()=>{art.map.needsUpdate=true;onReady?.()})
  return art
}

// Batch the shelf front into one draw and use one instance per carton.
export function printMesh(index){
  const pos=[],uv=[],ids=[]
  function decal([a,b,w,h],x,y,z,span,side=0){
    const n=pos.length/3
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const dx=(u-.5)*span
      pos.push(side?x:x+dx,y+(v-.5)*span*h/w,z-side*dx)
      uv.push((a+u*w)/1024,1-(b+h*(1-v))/1024)
    }
    ids.push(n,n+1,n+2,n,n+2,n+3)
  }
  if(index===undefined){
    for(const [i,p] of games.entries()){
      decal(price(i),p.u*1000,-34,1609,i?298:259)
      decal(hint(i),i?sweep:heart,-34,1609,366)
    }
    decal(logo(0),heart,388,1504,203)
    decal(logo(1),sweep,334,1542,321)
  }else{
    const {side,depth}=games[index]
    decal(face(index),0,side*.5,0,side-4)
    for(const s of [-1,1])decal(logo(index),s*side*.5,side*.66,-depth*.5,depth-9,s)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setIndex(ids)
  return g
}
