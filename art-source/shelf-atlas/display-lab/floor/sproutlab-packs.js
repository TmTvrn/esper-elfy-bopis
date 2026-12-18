import {BoxGeometry,CanvasTexture,InstancedMesh,Matrix4,MeshBasicMaterial,SRGBColorSpace} from 'three'
import {kits} from './sproutlab-feature.js'
import {nurseryWindow} from './first-play-case.js'

// Three approved faces and one character side stamp share a single sheet.
// The RGB face exports include black gutters and stray registration lines.
// Clip at the case edges in their original 512-pixel coordinates.
const faces=[
  'M259 0 L306 40 Q369 69 421 192 L434 290 Q437 396 350 476 L308 510 L206 505 Q80 440 84 278 Q85 222 104 188 L68 139 L84 119 L110 154 Q172 66 259 0',
  'M55 323 Q28 219 66 117 L104 77 Q195 -45 406 29 L482 85 L404 121 Q459 181 451 329 L432 337 L450 409 L384 474 L312 457 L262 511 L189 451 L132 474 L69 406 L101 340 L105 290 L83 274 Z',
  'M3 307 L99 219 L102 192 L124 194 L126 228 L225 237 L239 183 L262 143 L249 93 L278 47 L304 98 L276 145 Q339 115 350 220 L484 251 L489 288 L511 311 L506 352 L458 444 L397 460 L5 377 Z'
]
const W=1536,H=768,ink='#112233',cream='#fff3c4'
function print(){
  const art=new MeshBasicMaterial()
  if(typeof document==='undefined')return art
  const canvas=document.createElement('canvas')
  canvas.width=W
  canvas.height=H
  const c=canvas.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  const rect=(color,...args)=>{c.fillStyle=color;c.fillRect(...args)}
  function type(color,t,x,y,w,size){
    c.fillStyle=color
    c.font='900 '+size+'px system-ui,sans-serif'
    c.fillText(t,x,y,w)
  }
  function draw({name,tone,sign},i,img,mark){
    c.save()
    c.translate(i*512,0)
    const edge=['#780d41','#93381a','#044b59'][i]
    rect(edge,0,0,512,H)
    const sun=c.createRadialGradient(255,226,1,255,226,322)
    sun.addColorStop(0,['#ff98c5','#f9c533','#aefdc6'][i])
    sun.addColorStop(1,edge)
    rect(sun,11,11,490,537)
    for(let j=0;j<4;j++){
      c.strokeStyle=j%2?cream:tone
      c.lineWidth=3+j
      c.beginPath()
      c.ellipse(256,256,211+13*j,82+33*j,i===1?-.86:.86,0,2*Math.PI)
      c.stroke()
    }
    if(img){
      c.save()
      if(i===0){c.translate(29,6);c.scale(.87,.87)}
      if(i===1){c.translate(27,8);c.scale(.895,.895)}
      if(i===2){c.translate(10,-23);c.scale(.963,1.11)}
      c.clip(new Path2D(faces[i]))
      c.drawImage(img,0,0)
      c.restore()
    }else type(ink,sign,256,252,396,86)
    // Fold a dark title band around the long edges of each carton.
    rect(tone,0,451,512,130)
    rect(ink,10,460,492,111)
    type(cream,name.toUpperCase(),256,512,453,80)
    rect(tone,0,592,512,157)
    type(ink,sign,i===1?321:256,667,i===1?337:465,67)
    if(mark)c.drawImage(mark,13,597,141,141)
    c.restore()
  }
  const load=async(id,plate='face')=>{
    const img=new Image()
    img.src=new URL('../studies/claude/vendor-production/derivatives/game/faces/toys__'+id+'/'+plate+'-512.webp',import.meta.url).href
    return img.decode().then(()=>img,()=>null)
  }
  kits.forEach((kit,i)=>draw(kit,i))
  art.map=new CanvasTexture(canvas)
  art.map.colorSpace=SRGBColorSpace
  art.map.anisotropy=4
  Promise.all([...kits.map(k=>load(k.id)),load(kits[1].id,'mark')]).then(images=>{
    kits.forEach((kit,i)=>draw(kit,i,images[i],i===1?images[3]:null))
    art.map.needsUpdate=true
  })
  return art
}
export function cartons(group){
  const art=print(),lanes=new Map()
  for(const [i,{w,h,d,name,id,copies,capacity}] of kits.entries()){
    const geometry=new BoxGeometry(w,h,d).translate(0,h/2,0)
    const t=geometry.attributes.uv
    for(let j=0;j<t.count;j++){
      const u=t.getX(j),v=t.getY(j),side=j<8
      const x=side?v:u,y=side?u:1-v
      t.setXY(j,(512*i+6+x*500)/W,1-(j>=16?6+y*570:598+y*144)/H)
    }
    const mesh=new InstancedMesh(geometry,art,capacity)
    mesh.name=name+' cartons'
    const matrix=new Matrix4().makeScale(.001,.001,.001)
    for(const [j,p] of copies.entries())mesh.setMatrixAt(j,matrix.setPosition(...p))
    const layers=i===0?[mesh,...nurseryWindow(mesh)]:[mesh]
    group.add(...layers)
    lanes.set(id,layers)
  }
  return (id,n)=>{for(const mesh of lanes.get(id))mesh.count=n}
}
