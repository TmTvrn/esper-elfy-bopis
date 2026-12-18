// Dewdrop Minnow • Splashworks. A water drop in a woven travelling cape.
// The little school rising through its belly ends with a single gold
// passenger in the largest of the bubbles, out beyond both fingertips.
import {sculpt,ring,v,front,right,up} from './cast-loft.js'

const {sin,cos,abs,max}=Math
const deep=0x0b284d,reef=0x0e7091,lagoon=0x0a9eb6,ice=0x87effa,pearl=0xe8f9ff
const glass=0x39bcd2,aquamarine=0x28d8c3,dawn=0xfff3c4,white=0xffffff
const ink=0x082442,blue=0x0b4b76,eye=0x068eb6,glow=0x2ee2fb
const pine=0x34431e,reed=0x61762b,sage=0x8fac42,husk=0xc5cb79
const wood=0x7c5026,bark=0x442934,stone=0x74665f,flint=0xb9ab90
const copper=0xc36b1a,gold=0xffbc32,flash=0xfff897

export function dewdropMinnowCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  // The game shares one painted material across all five placements.
  // Bake two crossing bands of caustics into the surface of the water.
  function wet(p,n,c){
    const key=max(0,.51*n.z+.7*n.y-.5*n.x)
    const edge=(1-abs(n.z))**3
    const u=sin(p.x*.048+p.y*.012+p.z*.021)
    const w=cos(p.x*.025-p.y*.035+p.z*.032+u*.9)
    const ripple=max(0,1-abs(u*w)*2.7)**5
    return vertex(p,c,.58+.36*w+.19*n.y+.38*edge,.84*key**22+.057*edge+.37*ripple)
  }
  function stream(rows,n=8,axis=front,paint=wet){
    sweep(rows.map(([x,y,z,r,c,w])=>[v(x,y,z),r,c,w]),n,axis,paint)
  }
  function bead(p,r,c=white,n=6,h=r,d=r){
    loft([[-1,0],[-.35,.94],[.53,.83],[1,0]].map(([y,s])=>s?
      ring(n,a=>vertex(p.clone().add(v(r*s*sin(a),h*y,d*s*cos(a))),c,.85+.32*y+.19*cos(a+.6))):
      [vertex(p.clone().add(v(0,h*y,0)),c)]))
  }
  // Polished bubbles carry a dark crown and a stripe of warm floor light.
  function bubble(x,y,z,r,n){
    const rows=n>9?[
      [-1,0,ice],[-.9,.43,dawn],[-.66,.76,glass],[-.3,.95,ice],
      [.07,1,lagoon],[.49,.87,reef],[.79,.62,deep],[.95,.34,ice],[1,0,white]
    ]:[[-1,0,ice],[-.62,.78,pearl],[0,1,glass],[.62,.78,deep],[1,0,ice]]
    loft(rows.map(([j,s,c])=>!s?[vertex(v(x,y+j*r,z),c)]:ring(n,a=>{
      const N=v(s*sin(a),j,s*cos(a))
      return wet(N.clone().multiplyScalar(r).add(v(x,y,z)),N,c)
    })))
    if(n>9)bead(v(x-.46*r,y+.58*r,z+.63*r),r*.12,white,7,r*.14,r*.13)
  }

  // The two flat patches under the toes are the only points on the shelf.
  for(const side of [-1,1]){
    const x=-43+side*139,z=side>0?34:15
    const rows=[
      [0,0,0,0,reef],[0,0,38,49,reef],[0,10,58,66,ice],[0,32,66,71,glass],
      [6,52,55,59,lagoon],[9,64,40,45,deep],[12,67,51,53,pine],
      [14,77,55,56,reed],[16,88,52,54,sage],[17,92,45,47,pine],
      [21,100,48,53,ice],[32,142,62,64,glass],[44,202,0,0,reef]
    ]
    loft(rows.map(([dx,y,w,d,c],i)=>{
      const at=v(x-side*dx,y,z-.36*y)
      if(!w)return [vertex(at,c)]
      return ring(9,(a,j)=>{
        const p=at.clone().add(v(w*sin(a),0,d*cos(a)))
        if(i>=6&&i<=9)return vertex(p,j%2&&i===8?husk:c,.84+.36*cos(3*a-i))
        return wet(p,v(sin(a),.38*sin((y-24)/25),cos(a)).normalize(),c)
      })
    }))
  }
  const belly=[
    [92,0,0,pearl],[99,96,104,ice],[119,154,143,aquamarine],
    [157,209,184,ice],[217,243,207,lagoon],[262,251,214,reef],
    [320,244,211,aquamarine],[380,226,193,lagoon],[436,192,168,reef],
    [484,158,142,deep],[524,113,98,reef],[546,0,0,deep]
  ]
  loft(belly.map(([y,w,d,c])=>w?ring(18,a=>{
    const p=v(w*sin(a),y,-38+d*cos(a))
    const N=v(sin(a),(y-281)/155,cos(a)).normalize()
    return wet(p,N,c)
  }):[vertex(v(0,y,-38),c)]))

  // Two strips wound parallel to one another. The change of weave makes
  // an uninterrupted dark edge across the pale reservoir.
  loft([[211,244,pine],[218,255,reed],[232,258,sage],[235,257,pine],
    [248,259,reed],[258,252,sage],[255,235,pine],[219,228,pine]].map(([y,r,c],i)=>
    ring(16,(a,j)=>vertex(v(r*sin(a),y-15*sin(a),-38+r*.867*cos(a)),j%2&&i===2?husk:c,.8+.25*cos(a)))),true)
  for(const [x,y,z] of [[-14,231,184],[58,228,179],[124,225,162]]){
    stream([[x,y-43,z,0,stone],[x,y-31,z,23,stone,28],[x,y-11,z,26,pine,32],
      [x,y,z+2,27,reed,34],[x,y+10,z,26,pine,32],[x,y+31,z,20,flint,26],
      [x,y+43,z,0,flint]],7,front,null)
  }
  stream([[-153,221,124,0,wood],[-166,215,134,6,flint],[-177,219,138,8,dawn],
    [-173,245,141,7,dawn],[-166,276,145,7,dawn],[-155,282,139,8,flint],[-143,275,123,0,wood]],6,front,null)

  // Reed cape fans around the shoulders, with a shallow scallop between
  // each pair of ribs. Alternate the crossings on every second course.
  const cape=[]
  for(let j=0;j<=22;j++){
    const a=.58+4.99*j/22
    const rows=[[553,170,sage],[533,197,reed],[504,224,sage],[450,264,reed],
      [388,290,sage],[316,305,reed],[307,291,pine],[420,239,pine],[486,198,pine],[537,159,reed]]
    cape.push(rows.map(([y,r,c],i)=>{
      const t=(553-y)/246,b=a+.09*t
      const w=r+(i<=5&&j%2?18:-2)
      const p=v(-21+w*sin(b),y+t*t*(22*cos(a*5)+16*sin(a)+9*(j%2)),-50+w*.834*cos(b))
      const light=.6+.26*cos(3.2*i+2.85*j)+.12*cos(a)+.32*(j%2)
      return vertex(p,i<6&&j%4===1&&i%2?husk:j%2?c:pine,light)
    }))
  }
  loft([[vertex(v(100,459,106),reed)],...cape,[vertex(v(-156,452,102),sage)]])
  // The upper binding tucks into the cape at both ends. A thin strand
  // across its back keeps the folded reeds from opening into a fan.
  stream([[-195,524,33,0,pine],[-166,530,61,14,reed],[-125,528,80,21,sage],
    [-89,517,104,19,reed],[-51,516,125,16,husk],[3,511,125,16,reed],
    [61,511,112,15,sage],[114,518,86,13,reed],[141,526,47,0,pine]],6,up,null)
  const binding=[]
  for(let i=0;i<=11;i++){
    const a=.74+i*.45
    binding.push([-21+257*sin(a),474+7*sin(3*a),-50+214*cos(a),
      i&&i<11?11:0,i%2?husk:reed])
  }
  stream(binding,4,up,null)
  stream([[-132,518,54,0,wood],[-98,496,89,7,wood],[-38,479,105,9,bark],
    [25,462,127,8,wood],[88,454,133,9,wood],[116,463,119,10,bark],
    [132,482,109,9,wood],[150,518,78,0,wood]],6,up,null)
  bead(v(96,426,138),31,stone,8,29,19)
  bead(v(87,449,147),12,wood,6,18,14)

  // Tip the head up to follow the last bubble. The broad part of the
  // drop continues left in a taper, then folds back into a pendant bead.
  const face=(x,y,z)=>v(x,y,z).applyAxisAngle(right,-.089).applyAxisAngle(up,.22)
    .applyAxisAngle(front,.08).add(v(-12,675,-13))
  const rows=[
    [-18,491,-9,0,0,ice],[-13,509,-10,122,107,ice],[-10,542,-12,178,149,glass],
    [-9,589,-14,211,183,ice],[-10,647,-14,226,196,lagoon],[-9,701,-16,218,191,glass],
    [-14,755,-18,194,171,reef],[-25,802,-19,148,140,glass],[-47,843,-23,101,97,reef],
    [-73,884,-22,60,58,glass,.28],
    [-103,937,-19,36,36,reef,.63],[-132,968,-17,26,26,ice,1.06],
    [-167,974,-17,18,18,glass,1.78],[-200,952,-15,13,13,reef,2.5],
    [-218,919,-11,9,9,glass,2.93],[-223,878,-6,6,6,ice,3.13],
    [-224,842,-5,0,0,pearl]
  ]
  loft(rows.map(([x,y,z,w,d,c,turn=0])=>w?ring(18,a=>{
    const p=v(x+w*sin(a)*cos(turn),y+w*sin(a)*sin(turn),z+d*cos(a))
    const N=v(sin(a),turn?.18:(y-647)/170,cos(a)).normalize().applyAxisAngle(front,turn)
    return wet(p,N,c)
  }):[vertex(v(x,y,z),c)]))
  bubble(-224,848,-6,29,8)

  // Recessed dark eye rims, pale lower reflections and a tiny bright
  // point on each lens. The inflated cheeks mask the lower eye corners.
  for(const s of [-1,1]){
    const point=(u,t,d)=>face(s*117+.88*u+s*.475*d,16+t,137-s*.475*u+.88*d)
    const iris=[[-45,0,deep],[-29,.84,deep],[-4,1,ice],[7,.97,reef],
      [15,.915,ink],[23,.8,blue],[32,.55,eye],[38,.25,ink],[39,0,ink]]
    loft(iris.map(([z,r,c],i)=>r?ring(12,a=>{
      const u=sin(a)
      const tint=i===6&&u<-.19?glow:i===5&&u<-.2?eye:c
      return vertex(point(87*r*cos(a),72*r*u,z),tint,.86-.32*u)
    }):[vertex(point(0,0,z),c)]))
    bead(point(24,30,33),11,white,6,9,12)
    bead(point(9,39,28),5,ice,5)
    const cheek=[[-50,0,reef],[-26,.84,ice],[0,1,glass],[35,.83,ice],[56,.48,glass],[62,0,ice]]
    loft(cheek.map(([z,r,c])=>r?ring(12,a=>{
      const u=r*cos(a),t=r*sin(a)
      const p=point(-s*9+105*u,-72+59*t+s*9*u,z-4)
      return wet(p,v(u,t,z/55).normalize(),c)
    }):[vertex(point(-s*9,-72,z-4),c)]))
  }
  bead(face(0,26,191),13,aquamarine,7)
  bead(face(-3,31,200),4,pearl,5)
  sweep([[-48,-19,180,0],[-28,-27,193,5],[0,-30,198,5],[32,-26,193,5],[51,-17,176,0]]
    .map(([x,y,z,w])=>[face(x,y,z),w,ink]),5,front)

  // One cupped hand supports the other. Their rays end in rounded,
  // separate pads, opening into the chain of ever larger droplets.
  stream([[-124,410,63,0,reef],[-122,432,107,50,reef],[-88,439,149,61,glass],
    [-31,452,190,55,lagoon],[29,475,222,46,ice],[72,506,242,43,glass],
    [97,532,245,45,ice],[116,549,241,30,lagoon],[133,565,235,0,ice]],10,up)
  stream([[114,446,48,0,deep],[152,458,83,46,reef],[185,487,107,48,glass],
    [209,520,131,42,lagoon],[236,552,146,35,ice],[263,579,156,41,glass],
    [282,594,161,28,lagoon],[298,605,159,0,ice]],10,up)
  for(const [x,y,z,u,w,d] of [
    [71,519,260,73,586,272],[94,532,258,105,614,266],[109,541,244,138,593,252],
    [127,540,233,163,560,231],[243,560,164,248,635,182],
    [265,583,170,277,655,178],[274,581,164,312,624,175],[270,570,153,309,583,166]
  ]){
    stream([[x,y,z-8,0,reef],[x,y,z,15,lagoon],[(x+u)/2,(y+w)/2,d,14,glass],
      [u,w,d,17,glass],[u+(u-x)*.13,w+(w-y)*.13,d,12,ice],
      [u+(u-x)*.2,w+(w-y)*.2,d,0,pearl]],6,front)
  }
  for(const [x,y,z,r] of [[306,632,174,19],[337,643,178,24],[382,661,188,35],[450,686,207,51]])
    bubble(x,y,z,r,8)
  bubble(572,727,232,96,13)

  // A gold minnow is moulded in shallow relief into the leading bead.
  // Shorter arcs of the same little school gleam through the belly.
  function minnow(x,y,r,a,lead=false){
    const at=(u,t,d)=>{
      const p=v(u*r,t*r,d*r).applyAxisAngle(front,a).add(v(x,y,lead?321:0))
      if(lead)return p
      const i=belly.findIndex(([h])=>h>=p.y)
      const [y0,w0,d0]=belly[i-1],[y1,w1,d1]=belly[i],f=(p.y-y0)/(y1-y0)
      const w=w0+f*(w1-w0),depth=d0+f*(d1-d0)
      p.z=-38+depth*Math.sqrt(1-(p.x/w)**2)+(d+.33*u*u-.045)*r
      return p
    }
    const profile=[[-1,0,0,copper],[-.88,.27,.08,gold],[-.48,.07,.09,copper],
      [.18,.27,.24,flash],[.65,.21,.19,gold],[.96,0,0,flash]]
    loft(profile.map(([u,h,d,c])=>h?ring(lead?8:5,b=>{
      const f=-h*sin(b)
      return vertex(at(u,f,d*cos(b)-.29*u*u),f<0?gold:c,1+.26*sin(b))
    }):[vertex(at(u,0,-.29*u*u),c)]))
    if(lead)bead(at(.58,.06,.065),4,bark,5)
  }
  minnow(571,724,58,.41,true)
  for(const fish of [[-89,329,39,.14],[12,381,42,.55],[21,299,36,-.23],
    [97,342,38,.45],[-49,152,43,.04]])minnow(...fish)
  // Short, four-point catches of light follow the curvature of each
  // surface. Keep the sharpest glints on the face and the chain itself.
  function star(x,y,z,w,h,dx,dy){
    const rays=ring(8,(a,j)=>{
      const u=w*cos(a)*(j%2?.22:1),t=h*sin(a)*(j%2?.22:1)
      return vertex(v(x+u,y+t,z+u*dx+t*dy-1),j%2?pearl:ice)
    })
    loft([[vertex(v(x,y,z-6),ice)],rays,[vertex(v(x,y,z+4),white)]])
  }
  star(-115,794,98,22,18,.5,-.7)
  star(-83,612,210,20,13,.3,.2)
  star(112,636,180,13,9,-.2,.1)
  star(-144,307,131,17,21,.5,-.1)
  star(46,322,165,14,20,-.2,-.3)
  star(-49,443,239,17,13,.2,.4)
  star(194,497,163,12,9,.2,.4)
  star(-192,35,67,15,9,.4,-1)
  star(562,683,313,15,12,.2,.5)
  star(430,707,242,10,8,.4,-.3)
  star(-231,858,17,8,9,.4,-.3)
  return finish(.96842,1,.63788)
}
