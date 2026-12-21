// Art Room (#45) seat: art-logos. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Steven's APPROVED logo artwork, laid over the placeholder lettering plates that other seats drew. Each logo is a thin textured
// plane (transparent cut-out PNG, 256 px long side, 512 px for Dirt Angel, inlined as a data URI by Vite so Sixth-Berth.html stays self-contained) placed
// 1.2 cm in front of the plate, facing the same way, with a flat backing plane at 0.6 cm that hides the old lettering underneath.
// Nothing else is edited: the old plates stay in place behind. Sources stay in art-source/shelf-atlas/display-lab/studies/astra/
// packaging/references/<brand>/<brand>-logo.png; these are downscaled, alpha-cropped copies in ./logos/.
//
//   #213 Chrome Fang  free-standing plate, R3 hover gear stage front rim                      (33.0, 0.79, 61.35)    faces south
//   #23  Melt House   Sky Canteen menu board, east face of the Melt House counter wall      (-20.04, 9.72, 4.05)  faces east
//   #71  Sunpogo      Sunpogo gel-drink gondola header                                       (-20.70, 8.08, 16.145) faces north
//   #62  SipZip       two water-bottle displays (Pantry Row east end, A4 trail wall)         (-17.187, 8.50, 15.787) faces north-west
//                                                                                            (34.563, 14.50, 36.087) faces north-west
//   #83  Void Snacks  Void Snacks gondola header (keeps the pouch faces as they are)         (-22.40, 8.28, 18.868) faces south
//   #156 Asphalt Jelly goo-area logo header on the east-wall pocket                          (-28.17, 2.70, 30.00)  faces west
//   #15  Dirt Angel   R1 Cycles backdrop, two 512 px copies flanking the rider                (15.65, 2.20, 74.00 +/- 1.05) faces east
// Fixups seat: SipZip A follows its tower's new facing, Melt House sits on a clean board, Dirt Angel is a 512 px crop of Vehicles #15
// shown twice beside the rider (see applied/fixups.md).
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
import chromeFang from './logos/chrome-fang.png?inline'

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
const ASPECT={[meltHouse]:256/211,[sunpogo]:256/96,[sipzip]:256/125,[voidSnacks]:256/169,[asphaltJelly]:256/132,[dirtAngel]:512/276,[chromeFang]:256/156}

// plate: [x, y, z] plan centre of the placeholder, [nx, nz] its facing in plan (north positive), [w, h] its size in metres.
// fit: logo [w, h] in metres (defaults to the largest rectangle of the image's shape inside the plate). back: backing colour or none.
function logo(group,url,plate,face,size,{fit,back,lift=0,only}={}){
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
 if(only==='back')return
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture(url),transparent:true,alphaTest:.02,side:T.FrontSide}))
 m.position.copy(at(.012+lift));m.rotation.y=angle;m.name='logo';g.add(m)
}

export default function build(){
 // #62 SipZip header A: art-products.mjs now turns the tower to face north-west (frame phi -PI/4, tower at -16.95, 15.55), so the
 // header's front plate sits 0.335 m out along that facing: (-16.95 - .335 cos 45, 8.5, 15.55 + .335 sin 45). The old plate is 0.86 x 0.30
 // on a 0.34 tall header box; the logo uses the box height. The hidden south face and the north-face workaround are gone.
 logo('details1',sipzip,[-17.187,8.5,15.787],[-Math.SQRT1_2,Math.SQRT1_2],[.86,.3],{back:'#12061f',fit:[.34*256/125,.34]})
 logo('details1',sipzip,[34.563,14.5,36.087],[-Math.SQRT1_2,Math.SQRT1_2],[.86,.3],{back:'#12061f',fit:[.34*256/125,.34]})
 // #71 Sunpogo: 1.6 x 0.32 plate on a 0.34 tall header box.
 logo('details1',sunpogo,[-20.7,8.08,16.145],[0,1],[1.6,.32],{back:'#14101f',fit:[.34*256/96,.34]})
 // #83 Void Snacks: 0.62 x 0.363 header plate.
 logo('details1',voidSnacks,[-22.4,8.28,18.868],[0,-1],[.62,.363],{back:'#0d0618'})
 // #156 Asphalt Jelly: 1.5 x 0.88 plate on the east wall of the goo pocket.
 logo('goo0',asphaltJelly,[-28.17,2.7,30],[-1,0],[1.5,.88],{back:'#141418'})
 // #15 Dirt Angel: backdrop 1.65 m behind the bike. The rider sits on the centre line (z 74: torso, helmet and bars within about +/-0.45 m,
 // plus the hands and antennae), so the centred 3 m logo was half covered. The dark panel grows to 3.7 x 1.9 (the old 3.3 x 1.7 panel
 // plus a margin, still inside the 4.0 m backdrop slab) and the crisper 512 px logo appears twice, 1.5 m wide each, one on each side of
 // the rider (z 72.25..73.75 and 74.25..75.75, clear of the 0.45 m rider zone and the steel post at z 72.2).
 logo('vehicles0',dirtAngel,[15.65,2.2,74],[1,0],[3.7,1.9],{back:'#120c12',only:'back'})
 for(const dz of [-1.05,1.05])logo('vehicles0',dirtAngel,[15.65,2.2,74+dz],[1,0],[1.5,1.5*276/512],{})
 // #213 Chrome Fang: the edgy youth hover line's logo (Steven, Products 212-214: keep #213, retire the #212 atomizer and #214 scene).
 // A free-standing plate on two legs at the front (south) rim of the R3 hover gear demo stage (centre 33.0, 63.4; plinth top y 0.36, rim z 61.06),
 // between the Arc Forge board and the Zoomkin scooter and below them (plate y 0.40..1.18, the gear floats at 0.9 m and above). Free-standing, so
 // art-vehicles.mjs is untouched. The art is an original lettered chrome-and-blue wordmark with no real marks.
 logo('vehicles0',chromeFang,[33.0,.79,61.35],[0,-1],[1.12,.78],{back:'#15131c',fit:[1.0,1.0*156/256]})
 for(const x of [32.55,33.45])ctx.put('post',x,.39,61.35,.05,.08,.05,'#2b2742')
 ctx.put('box',33.0,1.19,61.35,1.14,.025,.04,'#46d6ff',0,0,0,true)
 // #23 Melt House: the cloud badge above the menu board (0.7 x 0.34 cream badge, 0.85 x 0.19 name sign, 0.46 x 0.07 ICE CREAM strip
 // at the front). The logo covers all three, so it floats 1.8 cm clear of the name sign's face, which sits at x -20.058.
 logo('burger1',meltHouse,[-20.04,9.72,4.05],[1,0],[.95,.95*211/256],{})
 // C11 main entrance threshold (rotation 2). The lintel over "The sixth berth" (face plan z 8.6, x +/-3, y 2.85..5.5) was a blank
 // mauve slab above a small sign, and the portal opening had no warm edge to find from outside. Finish the lintel with a lit brass
 // frame and a violet spring emblem (a rising drop in ripple rings, the park's way-home symbol), and lay a flush brass sill across the
 // portal at z 0.9. Everything is thin, outside the 6 m walking width, and flat on the floor, so carts, staff and the Tidekeeper
 // reveal (glints stay hidden behind this lintel until z 12) are unchanged.
 ctx.group('shell0')
 const {box,put,tube}=ctx, BR='#ffb845', VI='#8a5cf0', TE='#4cd6c5'
 box(0,5.43,8.5,6.1,.12,.06,BR,0,0,0,true)                      // top frame
 box(0,2.86,8.5,6.1,.07,.06,BR,0,0,0,true)                      // sill under the sign
 for(const s of [-1,1])box(s*3.0,4.17,8.5,.1,2.65,.06,BR,0,0,0,true)
 box(0,4.6,8.52,4.8,1.2,.03,'#2b1d4d')                           // quiet panel behind the emblem
 put('seed',0,4.5,8.48,.27,.27,.03,VI,0,0,0,true)                // drop body
 put('tri',0,4.62,8.47,.5,.58,.03,VI,0,0,0,true)                  // drop tip, base wider than the seed so the join is hidden
 for(const [r,c] of [[.6,TE],[.9,BR]]){
   const pts=Array.from({length:25},(_,i)=>{const t=i/24*Math.PI*2;return [r*1.6*Math.cos(t),4.5+r*.52*Math.sin(t),8.45]})
   tube(pts,.02,c,true)
 }
 box(0,.025,.9,7.6,.025,.34,BR,0,0,0,true)                       // brass sill across the portal, 2.5 cm proud
}
