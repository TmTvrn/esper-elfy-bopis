// The Fix&Flow master is a blister, with a visible slot but no separate
// bubble plan. A folded card carries a pressure-formed lid and the lead.
import {CatmullRomCurve3,Group,MeshPhongMaterial,TubeGeometry,Vector3} from 'three'
import {part} from './wonder.js'
import {artLayer,hooks} from './peg-display.js'
import {carton} from './fitted-box.js'
import {box,disc,ink,merge,rounded,steel} from './gearbench-parts.js'
import {packs,stamps} from './patchjam-feature.js'

function blister(p,layer){
  const card=layer.card({...p,d:3},p.ox,p.oy)
  card.geometry.translate(0,0,1.5-p.d/2)
  const g=new Group(),cover=new Group()
  rounded(g,ink,0,120,-36,265,157,41,13)
  rounded(g,steel,0,150,6,249,76,68,14)
  rounded(g,ink,-69,150,39,107,69,21,9)
  disc(g,ink,-57,150,44,28,13)
  disc(g,steel,-57,150,49,24,15)
  box(g,0x24abff,-57,165,57,5,16,2)
  rounded(g,ink,48,150,41,76,39,11,5)
  for(let i=-1;i<=1;i++){
    box(g,0x36cfff,-102,150+i*12,50,19,5,2)
    box(g,0x36cfff,33,150+i*10,47,31,5,2)
  }
  for(const s of [-1,1])box(g,0xff922a,68,150+s*6,47,17,6,2)
  disc(g,ink,104,150,43,16,11)
  disc(g,0xff7d11,104,150,50,11,8)
  const lead=new CatmullRomCurve3([[36,68,25],[-84,65,25],[-104,82,25],[-86,99,25],[41,95,25]]
    .map(point=>new Vector3(...point)))
  part(g,new TubeGeometry(lead,15,9,6,false),0x292836,0,0,0)
  rounded(g,0x303240,71,88,25,69,32,36,9)
  disc(g,0xe7b965,104,88,28,9,31)
  rounded(cover,0xffffff,0,120,1.5,277,169,117,17)
  const film=merge('Echo Mix bubble',cover)
  film.material=new MeshPhongMaterial({color:0xcce7ff,transparent:true,depthWrite:false,
    opacity:.087,specular:0xf8ffff,shininess:82})
  return {card,insert:merge('Echo Mix and lead',g,58),film}
}
export function studioPacks(group){
  const url=new URL('../prints/vendors/patchjam.webp',import.meta.url)
  const layer=artLayer(group,url,stamps,[1536,2048])
  for(const p of packs){
    const parts=p.slot?blister(p,layer):{carton:carton(p,layer)}
    if(p.slot)group.add(hooks(p,.172,.606))
    layer.stock(p,parts,p.u,.622,.642)
  }
  return layer
}
