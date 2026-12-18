// A 79 kB shelf sheet carries the entire first edition. Only the close
// view needs the two separately embedded high resolution prints.
import {Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace,TextureLoader} from 'three'
import {cut,sheetSize} from './reelroom-cards.js'
import {editions} from './reelroom-edition.js'

export function paper(urls,refresh=()=>{}){
  const small=!!urls.shelf
  const print=new Map()
  let disposed=false
  function load(key,url){
    const surface=new MeshBasicMaterial({color:0x462135})
    print.set(key,surface)
    if(typeof document==='undefined')return
    new TextureLoader().load(url,map=>{
      if(disposed){map.dispose();return}
      map.colorSpace=SRGBColorSpace
      map.anisotropy=4
      surface.color.set(0xffffff)
      surface.map=map
      surface.needsUpdate=true
      refresh()
    })
  }
  for(const [key,url] of Object.entries(urls))load(key,url)
  function panel(parent,i,window,w,h,x,y,z){
    const key=small?'shelf':window?'windows':'textiles'
    const [W,H]=sheetSize(key,editions)
    const [u,v,a,b]=cut(key,i,window)
    const face=new PlaneGeometry(w,h)
    const uv=face.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setXY(j,
      (u+a*uv.getX(j))/W,1-(v+b*(1-uv.getY(j)))/H)
    const sheet=new Mesh(face,print.get(key))
    sheet.position.set(x,y,z)
    sheet.name=(window?'Window ':'Textile ')+(i+1)
    parent.add(sheet)
    return sheet
  }
  return {panel,dispose(){disposed=true}}
}
