import {CanvasTexture,MeshPhongMaterial,SRGBColorSpace} from 'three'
import {glassMolds} from './scentbar-art.js'
import {book} from './finders-feature.js'
import {plates,sheetWidth,sheetHeight} from './finders-shelf-layout.js'

export const leftPage=0,rightPage=1,firstKey=2,brand=11,price=12,top=13,bottom=14,edition=15
const [X,Y,W,H]=plates[0]
// glassMolds insets a standard two-pixel safe edge. Extend the UV
// rectangles to let the two leaves meet at the exact centre column.
const cells=[[X,Y,W/2,H],[X+W/2,Y,W/2,H],...plates.slice(1)]
  .map(([x,y,w,h])=>[x-2,y-2,w+4,h+4])
cells.push([8,936,527,79],[547,936,381,79],
  [827,736,184,54],[827,798,184,54],[827,864,184,47])
const layout={cells,width:sheetWidth,height:1024}

function lettering(c){
  const foil='#ffdb83',linen='#fff3da',ink='#16102e',cherry='#731637'
  function stamp(key,words,bg,fg,font){
    const [x,y,w,h]=cells[key]
    c.fillStyle=bg
    c.fillRect(x-3,y-3,w+6,h+6)
    c.fillStyle=fg
    c.textBaseline='middle'
    c.textAlign='center'
    c.font=font
    c.fillText(words,x+w/2,y+h*.489,w-7)
  }
  stamp(brand,'Finders & Keepers',cherry,linen,'bold italic 73px serif')
  stamp(price,'FOLDOUT   $'+book.price,foil,ink,'900 65px system-ui')
  stamp(top,'FINDERS',ink,foil,'bold 47px serif')
  stamp(bottom,'& KEEPERS',ink,linen,'bold 43px serif')
  stamp(edition,'NINE WORLDS',cherry,linen,'900 34px system-ui')
}

export function bookPress(){
  const surface=new MeshPhongMaterial({vertexColors:true,shininess:36,specular:0x3a2d48})
  if(typeof document!=='undefined'){
    const paper=document.createElement('canvas')
    paper.width=layout.width
    paper.height=layout.height
    const c=paper.getContext('2d')
    c.fillStyle='white'
    c.fillRect(0,0,paper.width,paper.height)
    c.fillStyle='#1e1434'
    c.fillRect(0,0,sheetWidth,sheetHeight)
    lettering(c)
    surface.map=new CanvasTexture(paper)
    surface.map.anisotropy=8
    surface.map.colorSpace=SRGBColorSpace
    const image=new Image()
    image.onload=()=>{
      c.drawImage(image,0,0)
      lettering(c)
      surface.map.needsUpdate=true
    }
    image.src=new URL('../prints/vendors/finders-shelf.webp',import.meta.url).href
  }
  return {...glassMolds(layout,surface),size:layout}
}
