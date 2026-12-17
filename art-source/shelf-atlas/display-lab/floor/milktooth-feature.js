import {cabinetWall} from './cabinet-wall.js'
import {STEP} from './curve.js'

// Pick up the three staggered fronts directly from the upper shelf.
// Distances below use the same origin as studies/astra-kit/measure.mjs.
// The existing figures, their inspection points and the aisle stay put.
const row=[],skip=()=>{}
const floor=cabinetWall.level*STEP
cabinetWall.build({
  box:skip,ball:skip,put:skip,figure:skip,label:skip,art:skip,
  logo(key,u,h,v){
    if(key==='grins'&&h>1&&h<2)
      row.push({x:cabinetWall.x-u,y:floor+h-.695,z:cabinetWall.z-v+.026})
  }
})
export const mab=row[1]
const {x,y,z}=mab
const stop={name:'Split Grins • Mab Milktooth',x,y:floor,z:z-.91,yaw:Math.PI,pitch:-.27}
const view={from:[x+.05,y+.425,z-.695],to:[x,y+.376,z]}
const brief='Choose Explore store. Find the two red shoes on Mab’s feet. Sidestep and look through the window for a third.'

const print=({x,y,z},id,u,h,v,w,H)=>({
  vendor:'milktooth-'+id,x:x-u,y:y+h,z:z-v,w,h:H,yaw:Math.PI
})
const prints=[
  ...row.map(p=>print(p,p===mab?'coral':'orbit',0,.691,.046,.395,.131)),
  print(mab,'name',0,.061,.078,.49,.074),
  // A little shoe and tooth wheel hide on the liner behind her head.
  print(mab,'ring',.014,.483,-.389,.147,.1764)
]
const plum='#541733',berry='#892e51',cream='#fff2d5',gold='#ffbf66'
const gum='#ff6279',ink='#231025',violet='#402365',aqua='#71dfdc'

// Fit-review carton B. The side slots keep their own plinths and open
// fronts. Hushlurk's hand would intersect Mab's recessed glazing.
function build({put}){
  for(const p of row){
    const hero=p===mab
    const card=hero?plum:violet,trim=hero?gold:aqua
    const part=(shape,u,h,v,w,H,d,c,a=0)=>
      put(shape,p.x-u,p.y+h,p.z-v,w,H,d,c,0,Math.PI,a)
    const slab=(...args)=>part('box',...args)
    const pin=(u,h,v,d,c)=>part('bead',u,h,v,d,d,d*.57,c)

    // A pair of folded corners captures the header, with a dot of
    // enamel on each brass rivet. The foil registration is shared.
    slab(0,.692,.028,.658,.119,.026,card)
    for(const s of [-1,1]){
      slab(0,.692+s*.054,.042,.654,.004,.003,trim)
      slab(s*.281,.692,.043,.091,.038,.005,ink)
      slab(s*.237,.692,.045,.028,.028,.004,trim,Math.PI/4)
      pin(s*.281,.692,.048,.027,gold)
      pin(s*.281,.692,.055,.017,hero?gum:aqua)
      if(!hero){
        slab(s*.318,.373,-.09,.02,.537,.257,card)
        slab(s*.312,.374,.04,.005,.528,.004,trim)
      }
    }
    if(!hero)continue

    // Full-width backer at -392, just above the original plinth.
    // A projecting pull tray masks the forward lip at +50.
    slab(0,.393,-.399,.632,.54,.014,ink)
    // One millimeter of foil and plum paper covers the old co-planar
    // rim and platform, leaving the feet at their stock placement.
    part('rod',0,.122,-.209,.579,.003,.526,gold)
    part('rod',0,.123,-.209,.552,.002,.499,plum)
    slab(0,.061,.06,.658,.122,.031,plum)
    slab(0,.061,.074,.513,.09,.005,gold)
    slab(0,.061,.076,.506,.084,.003,ink)
    for(const h of [.008,.114])slab(0,h,.077,.655,.005,.004,gum)
    for(const s of [-1,1]){
      const edge=s*.31
      slab(edge,.378,-.302,.037,.51,.182,plum)
      slab(s*.294,.378,-.209,.005,.51,.004,gold)
      slab(edge,.378,-.013,.037,.51,.109,berry)
      slab(edge,.378,-.068,.037,.51,.006,plum)
      slab(edge,.377,.041,.018,.513,.006,ink)
      slab(s*.293,.377,.043,.004,.513,.005,gold)
      slab(s*.326,.377,.043,.003,.513,.005,gum)
      // Alternating ivory teeth run down both vertical folds.
      for(let i=0;i<22;i++){
        const k=i%2?1:-1,h=.139+i*.0227
        slab(edge+k*.004,h,.047,.014,.009,.007,cream)
        slab(edge-k*.002,h,.048,.006,.012,.006,cream)
      }
      pin(s*.288,.062,.077,.026,gold)
      pin(s*.288,.062,.084,.016,gum)
    }
    // The little loop is hollow all the way through to the dark tape.
    slab(.31,.226,.054,.031,.032,.014,gold,Math.PI/4)
    pin(.31,.226,.062,.018,cream)
    for(const s of [-1,1])slab(.31+s*.013,.185,.062,.007,.059,.009,gold)
    slab(.31,.157,.062,.031,.009,.009,gold)
  }
}
export default {stop,view,brief,prints,build}
