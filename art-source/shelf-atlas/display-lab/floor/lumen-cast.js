// Lumen, Gallery 728. A lit alabaster lantern with a pierced hood.
// Three oil lamps on the chain echo the light under the bell.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,max}=Math
const stone=0xffe4cd,ivory=0xfff2e3,rose=0xd99979,earth=0x9b5939,
  glow=0xffb530,ember=0xff7c1f,sun=0xffffb0,amber=0xffbf48,white=0xfffffa,
  pearl=0xf8d4b7,fold=0xbb8364,honey=0xffb457,cloth=0xf4c899,
  flax=0xe0a574,umber=0x693416,chain=0x9d5821,brass=0xd0832a,
  gold=0xf5b14e,shadow=0x4f271c,mouth=0xad410e

export function lumenCast(){
  const {vertex,sweep,loft,stitch,finish}=sculpt()
  const q=(x,y,z)=>v(x,627-y,z).applyAxisAngle(up,-.072)
  function paint(p,n,c,i,j){
    const gleam=max(0,.58*n.y-.51*n.x+.65*n.z)**14
    if(c===sun||c===amber||c===white)return vertex(p,c,.95+.15*n.y,.08)
    return vertex(p,c,.77+.25*n.y-.15*n.x+.21*n.z+.1*cos(i*2.6+j*3.8),.32*gleam)
  }
  const line=(rows,n=7)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)
  function loop(x,y,z,w,h,r,n=9){
    loft(ring(n,a=>ring(5,(b,i)=>{
      const rad=r*cos(b)
      return vertex(q(x+(w+rad)*cos(a),y-(h+rad)*sin(a),z-r*sin(b)),
        i===1?shadow:i===2?umber:i===3?gold:chain,.85+.19*sin(a)-.11*cos(a))
    })),true)
  }

  // The skirt flares in two layers with a hot rim between them.
  // Colour travels from warm veined marble to an almost white centre.
  const skirt=[[vertex(q(243,627,-3),rose)]]
  for(const [i,[x,y,z,w,d,c,k=0,l=0]] of [
    [243,627,-3,56,51,rose],[243,621,-3,78,71,sun],
    [243,603,-3,99,96,amber,5,4],[242,579,-2,109,102,rose,9,7],
    [241,570,-1,113,108,fold,12,13],[240,568,0,123,115,amber,16,22],
    [240,566,0,130,121,pearl,16,22],[241,550,0,126,119,rose,16,20],
    [246,532,0,115,111,ivory,15,17],[258,493,0,98,96,rose,12,13],
    [269,456,-1,84,83,honey,8,11],[275,416,-1,74,72,amber,6,6],
    [279,373,-1,63,61,honey,1,3],[281,345,0,59,56,flax,1,2],
    [284,317,0,52,49,fold,0,1],[289,286,0,45,41,amber,1,3],
    [290,263,0,39,35,honey,2,6],[289,235,0,35,31,flax],
    [289,213,0,33,28,cloth],[291,202,0,21,18,fold]].entries()){
    skirt.push(ring(28,(a,j)=>{
      const t=sin(a),f=cos(a),rib=cos(9*a-.27*i),g=max(0,cos(a-.29))
      const r=i<4?0:(i<9?3:5)*rib,h=i<4?0:(i<9?5:2)*cos(a*5+.31*i)
      const lit=i===10||i===11||i===12||i===15||i===16
      const seam=i===4||i===5||i===14
      const hue=lit?(g>.93&&i!==10&&(i!==12||j===2)?sun:g>.4?c:flax):
        seam?c:i>8&&i<18?g>.52?c:rose:c
      const gain=.83+.12*f-.09*t+.17*rib+.071*sin(i*9.2+j*4.18)
      return vertex(q(x+(w+r)*t,y+k*t+l*f+h,z+(d+r)*f),hue,gain,
        (lit?.11:.01)*g*g)
    }))
  }
  skirt.push([vertex(q(292,195,1),umber)])
  loft(skirt)
  // A rumpled cowl and two streamers. The long edges turn inward
  // where they pass the chain, then curl out around a bronze weight.
  line([[252,232,-13,0,earth],[249,222,-16,17,flax],[264,206,-18,19,cloth],
    [286,201,-17,17,rose],[310,211,-13,16,cloth],[319,226,-8,0,fold]],9)
  for(const s of [-1,1]){
    const left=s<0
    const path=left?[[117,480,-24,5,-4],[132,459,-24,18,-13],
      [145,430,-17,34,-15],[165,392,-11,29,-17],[204,343,-10,17,-11],
      [230,293,-18,15,-14],[244,243,-15,16,-17],[255,209,-3,14,-10],
      [277,199,3,6,-2]]:
      [[380,505,-45,6,2],[384,484,-43,18,13],[376,462,-41,25,9],
      [368,408,-31,23,8],[343,353,-22,14,4],[326,293,-17,12,6],
      [318,244,-13,14,10],[313,213,-7,13,11],[302,201,-1,7,3]]
    const rows=path.map(([x,y,z,w,b],i)=>{
      const row=[]
      for(let j=0;j<12;j++){
        const rear=j>5,t=(rear?11-j:j)/2.5-1
        const ripple=sin(t*5+i*.69)
        row.push(vertex(q(x+t*w,y-b*t+.82*ripple,z+5*ripple-(rear?8:0)),
          rear?fold:j===0||j===5?ivory:cloth,(rear?.71:.91)+.12*ripple-.13*t))
      }
      return row
    })
    loft(rows)
    for(const edge of [rows[0],rows.at(-1)]){
      const outer=edge.slice(0,6),inner=edge.slice(6).reverse()
      if(edge===rows[0])stitch(inner,outer)
      else stitch(outer,inner)
    }
    const [x,y,z]=path[0]
    loop(x,y+9,z,5,8,2.8,8)
    line([[x,y+9,z,0,shadow],[x,y+17,z,4,chain],[x,y+25,z,7,brass],
      [x,y+36,z,11,gold],[x,y+44,z,9,chain],[x,y+49,z,0,umber]],8)
  }

  // Hammered chain with larger links facing outwards. The bulbs
  // sit at slightly different levels on their individual hinges.
  const lamps=[[255,358,56],[301,365,60],[334,352,26]]
  line([[247,331,5,0,umber],[224,337,14,5,chain],[232,345,32,4,brass],
    [250,355,54,4,chain],[274,361,65,4,gold],[300,366,66,4,chain],
    [322,359,49,4,chain],[335,353,28,4,brass],[339,345,0,5,umber],
    [327,336,-38,5,chain],[303,333,-55,4,brass],[277,331,-57,4,chain],
    [247,332,-47,5,brass],[226,333,-20,4,chain],[231,332,-9,0,umber]],6)
  line([[240,335,-25,0,umber],[225,334,-17,4,brass],[220,335,-1,4,chain],
    [224,337,13,4,brass],[237,342,23,0,chain]],6)
  for(const [x,y,z] of lamps){
    loop(x,y,z,11,8,2.9)
    const X=x-2,Z=z+20
    line([[x,y,z-2,0,umber],[x,y+7,z,3,brass],[x-1,y+11,z+7,3,chain],
      [X,y+16,Z-5,3.3,gold],[X,y+19,Z,4,chain],[X,y+27,Z,0,umber]],5)
    line([[X,y+13,Z,0,umber],[X,y+20,Z,6,brass],[X,y+24,Z,7,chain],
      [X,y+27,Z,11,brass],[X,y+31,Z,13,shadow],[X,y+37,Z,16,sun],
      [X,y+42,Z,15,amber],[X,y+45,Z,15,brass],[X,y+49,Z,12,gold],
      [X,y+55,Z,6,chain],[X,y+57,Z,0,umber]],9)
  }
  // Two small lamp openings behind the veil.
  for(const [x,y,z,r] of [[300,279,42,7],[268,299,45,5]]){
    line([[x,y+15,z-7,0,earth],[x,y+6,z,r+2,brass],[x,y+3,z,r+4,ember],
      [x,y-1,z,r,amber],[x,y-6,z,r*.78,sun],[x+1,y-19,z,0,white]],7)
  }

  // A glint curves up the front of each lamp between its metal caps.
  for(const [x,y,z] of lamps){
    line([[x-9,y+32,z+27,0,brass],[x-9,y+35,z+34,2.4,sun],
      [x-7,y+38,z+35,2,white],[x-7,y+42,z+31,0,amber]],5)
  }
  // The near arm reaches across the robe, the far elbow folds out
  // behind it. Both hands turn up and open to the stream of stars.
  line([[272,207,6,0,rose],[261,218,13,15,stone],[263,234,21,13,pearl],
    [278,268,42,10,rose],[292,298,63,10,stone],[299,309,72,0,fold]],9)
  line([[288,305,55,0,fold],[296,301,66,10,rose],[308,298,78,11,stone],
    [337,279,97,9,pearl],[369,250,108,7,ivory],[377,242,112,0,rose]],8)
  line([[300,218,-8,0,rose],[314,226,-5,13,pearl],[331,260,6,10,rose],
    [361,295,18,10,stone],[369,306,20,0,fold]],8)
  line([[353,301,14,0,earth],[365,297,21,10,rose],[380,288,30,11,stone],
    [405,261,49,7,pearl],[416,249,57,0,stone]],8)
  for(const [x,y,z] of [[294,300,68],[362,297,24]]){
    line([[x,y,z-14,0,shadow],[x,y,z,11,chain],[x,y,z+9,10,gold],
      [x,y,z+12,6,umber],[x-2,y-2,z+15,0,brass]],8)
  }
  line([[359,255,106,0,rose],[372,248,110,8,stone],[384,249,116,13,pearl,8],
    [400,252,118,12,stone,6],[413,254,121,0,rose]],8)
  line([[367,253,104,0,rose],[372,243,104,6,stone],[376,230,102,5,pearl],
    [389,222,103,4,ivory],[395,214,103,0,sun]],6)
  for(let i=0;i<4;i++){
    const z=105+i*8,y=245+3*i,x=413+5*sin(i)
    line([[380,y-1,z,0,rose],[397,y,z,4.4,stone],[x-8,y-4,z+1,4.1,pearl],
      [x,y-11,z+2,3.3,ivory],[x+3,y-17,z+3,0,sun]],6)
  }
  line([[401,267,45,0,rose],[410,257,54,8,stone],[424,254,61,12,pearl,7],
    [435,247,64,10,rose,6],[442,241,64,0,ivory]],7)
  for(let i=0;i<4;i++){
    const z=50+i*8,x=448-i*6,y=221+i*5
    line([[417+i*2,254,z,0,rose],[434-i*3,247,z,4.3,pearl],
      [x-1,236+i*3,z,4,stone],[x,y,z,3.6,ivory],[x-4,y-9,z,0,sun]],6)
  }
  line([[419,258,58,0,rose],[427,249,54,6,stone],[426,235,52,4,ivory],
    [419,229,54,0,sun]],6)

  // Fine branching wires carry the little four-pointed stars. The
  // last few tip toward the viewer and get brighter at their centres.
  const stars=[[392,198,103],[411,216,116],[430,196,125],[412,177,117],
    [450,181,132],[433,162,129],[411,146,120],[426,129,134],
    [447,105,142],[425,84,135],[457,62,153]]
  for(const [i,[x,y,z]] of stars.entries()){
    const point=[-1,0,1,0,2,3,3,6,7,7,8][i]
    const [u,h,d]=point<0?[391,220,103]:stars[point]
    line([[u,h,d-.25-.09*i,0,glow],[(u+x)/2,(h+y)/2,(d+z)/2-2,.27,amber],
      [x,y,z-1,0,amber]],3)
    const r=i===10?13:10
    loft([[vertex(q(x,y,z-6),glow)],ring(8,(a,j)=>{
      const t=j%2?.31:1
      return vertex(q(x+t*r*cos(a),y-t*r*sin(a),z),j%2?sun:amber)
    }),[vertex(q(x,y,z+6),white)]])
  }

  line([[288,216,0,0,rose],[291,207,0,12,stone],[297,189,0,14,honey],
    [303,179,1,16,amber],[311,168,1,0,pearl]],10)
  line([[288,214,0,0,earth],[290,209,0,16,chain],[291,206,0,17,gold],
    [292,203,0,17,umber],[293,201,0,17,brass],[294,196,0,0,earth]],10)
  // Carve a grid of little recessed squares into the turning hood.
  // Each lit cell shares its four outer corners with the stone shell.
  const bands=[]
  for(const [i,[x,y,z,w,d,k]] of [[313,186,1,29,32,-3],
    [305,176,0,46,49,-6],[300,160,-1,61,61,-7],[296,141,-2,70,68,-6],
    [295,122,-4,73,72,-2],[294,104,-6,71,70,3],[292,87,-8,66,67,7],
    [287,72,-10,59,58,9],[275,59,-13,49,49,7],[258,46,-16,38,39,2],
    [241,35,-19,26,29,-1],[228,25,-22,14,20,-4],[217,17,-24,9,12,-4]].entries()){
    bands.push(ring(18,(a,j)=>{
      const t=sin(a),f=cos(a),p=q(x+w*t,y+k*t,z+d*f)
      const c=i<1?amber:i<3?stone:i<8?pearl:rose
      const index=vertex(p,c,.94+.1*f-.09*t+.11*sin(i*3.62+j*6.71))
      return {p,index}
    }))
  }
  loft([[vertex(q(318,191,2),honey)],bands[0].map(p=>p.index)])
  for(let i=0;i<bands.length-1;i++)for(let j=0;j<18;j++){
    const k=(j+1)%18
    const A=bands[i],B=bands[i+1]
    const face=[A[j],A[k],B[k],B[j]]
    const ids=face.map(p=>p.index)
    const border=j<5?7:j<7?6:j<14?3:j<16?2:j===16?4:6
    if(i<border||i>10){
      stitch(ids.slice(0,2),ids.slice(2).reverse())
      continue
    }
    const center=v()
    for(const {p} of face)center.addScaledVector(p,.25)
    const normal=A[k].p.clone().sub(A[j].p).cross(B[j].p.clone().sub(A[j].p)).normalize()
    const inset=(scale,depth,c)=>face.map(({p},n)=>vertex(center.clone().lerp(p,scale)
      .addScaledVector(normal,-depth),n===0||n===1?c:glow))
    loft([ids,inset(.56,1.8,amber),[vertex(center.addScaledVector(normal,-2.5),sun)]])
  }
  loft([bands.at(-1).map(p=>p.index),[vertex(q(211,13,-27),rose)]])
  // Closed luminous eyelids, a sharp ridge and the tiny O of a mouth.
  for(const [x,y,z,w,d] of [[302,154,59,23,0],[355,135,38,13,-1.35]]){
    const at=(u,h,b,r,c)=>[x+u*w,y+h-.31*u*w,z+b+u*d*w,r,c]
    line([at(-1,0,-13,0,earth),at(-.79,1,1,4,ember),at(-.17,5,7,6,sun),
      at(.49,3,7,5,amber),at(.89,-2,0,3,glow),at(1,-7,-14,0,earth)],7)
    line([at(-1,-4,-9,0,rose),at(-.73,-3,4,2,earth),at(-.17,0,9,3,ember),
      at(.46,-2,9,2.5,mouth),at(.83,-5,2,2,earth),at(1,-8,-12,0,fold)],6)
  }
  line([[320,91,35,0,fold],[328,112,62,3,stone],[336,136,61,4,pearl],
    [340,155,47,3,pearl],[340,161,31,0,rose]],7)
  const lips=[[vertex(q(336,167,22),honey)]]
  for(const [w,h,d,c] of [[8,10,3,stone],[6,9,7,sun],[4,7,8,glow]]){
    lips.push(ring(8,a=>vertex(q(339+w*cos(a),169-h*sin(a),
      39+d-5*cos(a)+7*sin(a)),c)))
  }
  lips.push([vertex(q(339,169,48),mouth)])
  loft(lips)
  // Bronze end cap and a real opening through the winding ring.
  line([[228,26,-22,0,earth],[220,20,-23,13,gold],[215,19,-24,14,chain],
    [207,21,-25,10,brass],[201,22,-23,0,umber]],9)
  line([[212,20,-23,0,earth],[206,25,-22,6,chain],[203,34,-19,5,brass],
    [201,42,-19,4,umber],[200,47,-19,0,shadow]],6)
  loop(199,61,-18,17,22,4,14)
  return finish(.469558,1,.483902)
}
