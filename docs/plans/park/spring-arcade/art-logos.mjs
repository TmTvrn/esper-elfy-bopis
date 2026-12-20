// Art Room (#45) seat: art-logos. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Steven's APPROVED logo artwork, laid over the placeholder lettering plates that other seats drew. Each logo is a thin textured
// plane (transparent cut-out PNG, 256 px long side, inlined as a data URI by Vite so Sixth-Berth.html stays self-contained) placed
// 1.2 cm in front of the plate, facing the same way, with a flat backing plane at 0.6 cm that hides the old lettering underneath.
// Nothing else is edited: the old plates stay in place behind. Sources stay in art-source/shelf-atlas/display-lab/studies/astra/
// packaging/references/<brand>/<brand>-logo.png; these are downscaled, alpha-cropped copies in ./logos/.
//
//   #23  Melt House   Sky Canteen menu board, east face of the Melt House counter wall      (-20.04, 9.72, 4.05)  faces east
//   #71  Sunpogo      Sunpogo gel-drink gondola header                                       (-20.70, 8.08, 16.145) faces north
//   #62  SipZip       two water-bottle displays (outdoor row, canopy dining side)            (-17.05, 8.50, 15.015) faces south
//                                                                                            (-17.05, 8.50, 15.06)  same box, north face
//                                                                                            (34.563, 14.50, 36.087) faces north-west
//   #83  Void Snacks  Void Snacks gondola header (keeps the pouch faces as they are)         (-22.40, 8.28, 18.868) faces south
//   #156 Asphalt Jelly goo-area logo header on the east-wall pocket                          (-28.17, 2.70, 30.00)  faces west
//   #15  Dirt Angel   R1 Cycles backdrop                                                     (15.65, 2.20, 74.00)   faces east
// Skipped (see applied/logos.md): Mobile Mechanic #45 (the artwork carries real vehicle-maker badges), Black Lagoon #158/#159
// (its name needs an original alternative), the Void Snacks pouch faces (pack art, not logo plates).
import * as T from 'three'
import {V,ctx} from './model.mjs'
import meltHouse from './logos/melt-house.png?inline'
import sunpogo from './logos/sunpogo.png?inline'
import sipzip from './logos/sipzip.png?inline'
import voidSnacks from './logos/void-snacks.png?inline'
import asphaltJelly from './logos/asphalt-jelly.png?inline'
import dirtAngel from './logos/dirt-angel.png?inline'

const loader=new T.TextureLoader()
const textures=new Map()
// Decoding is asynchronous, so ask the viewer for one more frame when each image arrives.
function texture(url){
 if(!textures.has(url)){
  const t=loader.load(url,img=>{t.userData.aspect=img.image.width/img.image.height;globalThis.study?.draw?.()})
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.set(url,t)
 }
 return textures.get(url)
}
// Image width : height of each downscaled PNG, known up front so the planes can be sized before the image decodes.
const ASPECT={[meltHouse]:256/211,[sunpogo]:256/96,[sipzip]:256/125,[voidSnacks]:256/169,[asphaltJelly]:256/132,[dirtAngel]:256/140}

// plate: [x, y, z] plan centre of the placeholder, [nx, nz] its facing in plan (north positive), [w, h] its size in metres.
// fit: logo [w, h] in metres (defaults to the largest rectangle of the image's shape inside the plate). back: backing colour or none.
function logo(group,url,plate,face,size,{fit,back,lift=0}={}){
 const [x,y,z]=plate,[nx,nz]=face,[pw,ph]=size
 const g=ctx.groups[group]
 const a=ASPECT[url]
 const [w,h]=fit||(pw/ph>a?[ph*a,ph]:[pw,pw/a])
 const n=new T.Vector3(nx,0,-nz).normalize()                      // WebGL normal (plan north is -z)
 const angle=Math.atan2(n.x,n.z)
 const at=off=>V(x,y,z).addScaledVector(n,off)
 if(back){
  const b=new T.Mesh(new T.PlaneGeometry(pw,ph),new T.MeshBasicMaterial({color:back,side:T.FrontSide}))
  b.position.copy(at(.006+lift));b.rotation.y=angle;g.add(b)
 }
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture(url),transparent:true,alphaTest:.02,side:T.FrontSide}))
 m.position.copy(at(.012+lift));m.rotation.y=angle;m.name='logo';g.add(m)
}

export default function build(){
 // #62 SipZip: the original plate is 0.86 x 0.30 on a 0.34 tall header box; the logo uses the box height.
 logo('details1',sipzip,[-17.05,8.5,15.015],[0,-1],[.86,.3],{back:'#12061f',fit:[.34*256/125,.34]})
 // The first SipZip fixture's authored front (and its plate) faces south straight into the Spindle Court core wall, so the plate is never seen.
 // The header box is only 4 cm deep: the same logo also goes on its north face, which is the side with the bottles and the colour dots.
 logo('details1',sipzip,[-17.05,8.5,15.06],[0,1],[.86,.3],{back:'#12061f',fit:[.34*256/125,.34]})
 logo('details1',sipzip,[34.563,14.5,36.087],[-Math.SQRT1_2,Math.SQRT1_2],[.86,.3],{back:'#12061f',fit:[.34*256/125,.34]})
 // #71 Sunpogo: 1.6 x 0.32 plate on a 0.34 tall header box.
 logo('details1',sunpogo,[-20.7,8.08,16.145],[0,1],[1.6,.32],{back:'#14101f',fit:[.34*256/96,.34]})
 // #83 Void Snacks: 0.62 x 0.363 header plate.
 logo('details1',voidSnacks,[-22.4,8.28,18.868],[0,-1],[.62,.363],{back:'#0d0618'})
 // #156 Asphalt Jelly: 1.5 x 0.88 plate on the east wall of the goo pocket.
 logo('goo0',asphaltJelly,[-28.17,2.7,30],[-1,0],[1.5,.88],{back:'#141418'})
 // #15 Dirt Angel: 3.3 x 1.7 backdrop panel.
 logo('vehicles0',dirtAngel,[15.65,2.2,74],[1,0],[3.3,1.7],{back:'#120c12'})
 // #23 Melt House: the cloud badge above the menu board (0.7 x 0.34 cream badge, 0.85 x 0.19 name sign, 0.46 x 0.07 ICE CREAM strip
 // at the front). The logo covers all three, so it floats 1.8 cm clear of the name sign's face, which sits at x -20.058.
 logo('burger1',meltHouse,[-20.04,9.72,4.05],[1,0],[.95,.95*211/256],{})
}
