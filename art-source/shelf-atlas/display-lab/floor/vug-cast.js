// Gallery 752. The face belongs to one wall of the geode. Its other
// half opens like a book, held shut by a row of copper stitches.
import {v,up,ring,front,sculpt} from './cast-loft.js'

const {sin,cos,PI,max,abs}=Math
const basalt=0x635c61,granite=0x847d7a,feldspar=0xc4b593,slate=0x494350
const pewter=0x504a64,twill=0x2f2b3e,night=0x262033,piping=0x696180
const hide=0x694634,rope=0xb99160,brass=0xe3aa6c,iron=0x7a5743,rust=0x473034
const leather=0x826854,linen=0xb39179,rough=0x614945
const plum=0x451065,iris=0x9a37ea,violet=0x6b1db9,rose=0xdc76ff,light=0xffc3ff
const orange=0xd8530c,amber=0xff9529,lichen=0x98360a,ink=0x261631

export function vugCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,630-y,z)
  const stone=(p,n,c,i,j)=>vertex(p,c,.8-.24*n.x+.31*n.y+.18*n.z+.35*sin(5.17*i+8*j))
  const metal=(p,n,c)=>vertex(p,c,.76-.25*n.x+.36*n.y+.2*n.z,
    .22*max(0,.55*n.y-.46*n.x+.69*n.z)**9)
  function block(rows,n=9,grain=0){
    const tip=([x,y,z,c])=>[vertex(q(x,y,z),c)]
    loft([tip(rows[0]),...rows.slice(1,-1).map(([x,y,z,w,d,c,h=0],i)=>
      ring(n,(a,j)=>vertex(q(x+sin(a)*w,y+sin(a)*h,z+cos(a)*d),c,
        .74-.26*sin(a)+.22*cos(a)+i*.035+grain*sin(9*i+7*j)))),tip(rows.at(-1))])
  }

  // A bolt with a chamfered lip. The same concentric cuts become eye
  // sockets and their pinpoint of amethyst light on the larger slab.
  function rivet(x,y,z,r,eye=false,tilt=0){
    const path=r<7?[[-1.6,.9,rust],[0,1,iron],[.54,.7,brass]]:eye?
      [[-.75,.92,basalt],[0,1,slate],[.22,.88,ink],[.23,.47,plum],
        [.31,.34,iris],[.39,.19,light]]:
      [[-1.24,.85,rust],[0,1,iron],[.34,.79,rope],[.44,.51,rust],[.64,.43,brass]]
    const scale=(u,t,h)=>q(x+r*u,y-r*t,z+r*(h+tilt*u))
    loft([[vertex(scale(0,0,-.97),rust)],...path.map(([h,w,c])=>
      ring(eye?8:r<7?5:7,a=>vertex(scale(w*cos(a),w*sin(a),h),c,.9+.39*sin(a)-.25*cos(a)))),
    [vertex(scale(0,0,eye?.46:.69),eye?0xfffaff:brass,1.2)]])
  }

  // Each wall is a half-round with a broken, bevelled edge facing the
  // vein. The centre of the split drifts to the right over the belt.
  const cut=[[411,336,12,166,400,91],[377,334,9,147,417,108],
    [345,331,20,127,435,119],[314,320,14,114,437,132],
    [282,314,29,101,454,141],[247,322,23,95,458,146],
    [218,339,35,86,454,148],[185,344,21,96,450,147],
    [154,334,33,119,433,139],[130,328,22,147,401,123],
    [107,312,37,174,382,100],[90,294,41,195,378,71]]
  const rim=[[-.05,.61],[0,.91],[.08,1.04],[.26,1.1],[.52,1.04],
    [.76,.87],[.95,.52],[1,.09],[.94,-.47],[.7,-.86],[.37,-1],
    [.09,-.93],[0,-.78],[-.06,-.56]]
  for(const s of [-1,1]){
    loft([[vertex(q(s<0?211:373,422,-6),slate)],...cut.map(([y,x,g,l,r,d],i)=>{
      const lip=x+s*g
      const row=rim.map(([u,w],j)=>{
        const a=sin(i*11.2+5*j),b=cos(i*5.9+j*18)
        const c=j===0||j===13?plum:j===1||j===12?i%3===0?rose:0xb58bb3:
          j===2&&i%2?feldspar:(i+j*5)%9===0?basalt:granite
        return vertex(q(lip+u*((s<0?l:r)-lip)+4*b,y+5*a,
          w*d+5*b),c,.8-.19*s*u+.225*w+.34*a+.034*(i-5))
      })
      return s<0?row.reverse():row
    }),[vertex(s<0?q(237,66,0):q(356,81,8),feldspar)]])
  }
  block([[325,413,0,plum],[331,382,0,46,92,violet],[315,298,1,49,103,plum],
    [338,205,-5,60,104,violet],[320,116,-5,63,82,plum],[299,83,-5,48,51,violet],
    [269,77,-6,iris]],9,.24)

  // Paired facets alternate between grape shadow and a pink white tip.
  // A thin branching spine holds up the little burst above the cleft.
  function shard(x,y,z,dx,dy,dz,r){
    const p=q(x,y,z),d=v(dx,-dy,dz),axis=d.clone().normalize()
    const a=axis.clone().cross(abs(axis.z)<.85?front:up).normalize(),b=axis.clone().cross(a)
    loft([[vertex(p,plum)],...[[.23,.74],[.68,1]].map(([t,k],i)=>
      ring(5,(u,j)=>vertex(p.clone().addScaledVector(d,t).addScaledVector(a,r*k*cos(u))
        .addScaledVector(b,r*k*sin(u)),i?[violet,iris,light,rose,plum][j]:j%2?violet:plum))),
    [vertex(p.clone().add(d),light)]])
  }
  for(const [y,x,g,,,d] of cut.slice(1)){
    for(const s of [-1,1]){
      shard(x+s*g*.48,y+17,d*.56,-s*g*.6,-28+13*s,d*.49,9+.29*g)
      shard(x+s*g*.76,y+4,-d*.48,-s*g*.43,-18,-d*.52,7+.21*g)
    }
  }
  for(const row of [[289,113,32,43,-56,-7,16],[306,95,9,63,-52,0,12],
    [326,76,16,83,-45,-9,13],[352,58,14,36,-48,9,13],[391,39,11,42,-34,2,10],
    [390,44,7,78,4,12,11],[432,56,12,63,-48,12,19],[443,51,16,53,22,-5,8],
    [480,70,10,66,-34,19,15],[487,67,14,62,24,6,10],[304,95,15,-5,-52,21,9],
    [318,81,12,16,-49,-21,9]])shard(...row)

  // Two tiny eyes and the drooping mouth sit on the tilted left slab.
  rivet(178,204,145,18,true,.35)
  rivet(246,174,165,17,true,-.11)
  sweep([[q(198,242,159),0,ink],[q(208,231,162),4.4,ink],[q(227,219,166),4.8,ink],
    [q(246,214,166),4,ink],[q(261,215,159),0,ink]],5,front)
  sweep([[q(199,166,136),0,basalt],[q(205,172,154),5,feldspar],
    [q(215,193,160),6,basalt],[q(220,198,151),0,slate]],4,front,stone)
  for(const [x,h,z,r] of [[184,101,56,14],[200,93,33,14],[217,81,24,15],
    [232,74,2,15],[243,80,36,14],[215,88,48,12],[207,99,66,11],
    [196,110,84,10],[175,115,72,14],[160,125,66,12],[152,135,71,11],
    [135,146,52,10],[174,131,98,9],[218,112,94,9],[221,85,-23,11],
    [191,100,-35,12],[184,115,-64,12],[159,130,-61,10],[234,89,-42,11]]){
    const p=q(x,h,z)
    sweep([[p.clone().add(v(11,-16,-z*.17)),0,lichen],[p,r,orange],
      [p.clone().add(v(-5,5,z*.048)),r*.76,orange],
      [p.clone().add(v(-3,10,z*.07)),0,amber]],6,front,stone)
  }
  for(const [y,x,u,z] of [[155,290,375,137],[243,286,357,151],[354,308,366,117]]){
    for(const a of [x,u])rivet(a,y,z,11)
    sweep([[q(x-3,y,z),0,rust],[q(x,y,z+5),6,iron],[q((x+u)/2,y-2,z+7),5.6,rope],
      [q(u,y,z+5),6,iron],[q(u+3,y,z),0,rust]],6,up,metal)
  }

  // Bare stone feet, wrapped calves, thick soles with copper studs.
  for(const s of [-1,1]){
    const x=280+99*s,z=-4-10*s
    block([[x,593,z,basalt],[x,557,z,47,54,granite],[x,502,z,54,62,basalt],
      [x-17*s,480,z,63,67,granite,9*s],[x-29*s,433,z,72,69,granite,4*s],
      [x-39*s,392,z,62,54,basalt],[x-42*s,367,z,slate]],9,.185)
    block([[x,583,z,night],[x,578,z,49,58,twill],[x,558,z,54,59,pewter,6*s],
      [x,552,z,55,60,night,6*s],[x-3*s,529,z,59,65,pewter,-9*s],
      [x-6*s,518,z,59,66,twill,-8*s],[x-9*s,504,z,61,68,pewter,-8*s],
      [x-12*s,497,z,56,63,night,-8*s],[x-9*s,473,z,night]],10)
    for(let i=0;i<2;i++){
      const y=543+i*9
      block([[x,y+14,z,rust],[x,y+3,z,59,66,hide,3*s],
        [x,y-1,z,60,67,rope,3*s],[x,y-4,z,57,65,iron,3*s],[x,y-19,z,rust]],10)
    }
    block([[x,630,z,iron],[x,630,z,61,78,rust],[x,626,z,64,81,iron],
      [x,613,z,64,81,leather],[x,609,z,61,78,rust],[x,606,z,slate]],12)
    block([[x,620,z,basalt],[x,613,z,60,76,basalt],[x,597,z,59,75,granite],
      [x,583,z-7,50,62,granite],[x,564,z-18,47,41,basalt],[x,549,z,slate]],10,.2)
    for(const i of [-1,0,1])rivet(x+i*33,619,z+(i?69:80),4,false,-.75*i)
    for(const i of [-1,1]){
      sweep([[q(x+56*i,614,z-16),0,iron],[q(x+57*i,606,z-4),8,hide,14],
        [q(x+47*i,588,z+15),7,leather,14],[q(x+31*i,580,z+24),6,rope,13],
        [q(x,579,z+28),5,leather,13],[q(x-9*i,581,z+24),0,hide]],6,up)
      rivet(x+i*30,584,z+36,4)
    }
  }

  // Ragged panels of hide flare out from a chain with a loose hook.
  for(let i=0;i<16;i++){
    const a=i*PI/8,p=(w,d,y)=>q(281+w*sin(a),y,d*cos(a))
    const y=max(459,471+26*cos(a-.2)+18*sin(7*i))
    sweep([[p(157,110,378),0,rough],[p(154,112,394),13,rough,34],
      [p(169,126,417),14,i%2?leather:linen,36],[p(184,143,y-16),13,i%2?linen:leather,36],
      [p(187,144,y-8),8,i%2?leather:linen,29],[p(189,141,y+11),0,rough]],6,v(sin(a),0,cos(a)))
    if(cos(a)>.55)rivet(281+184*sin(a),423,143*cos(a),6,false,-sin(a))
  }
  for(let i=0;i<25;i++){
    const a=i*2*PI/25,x=282+179*sin(a),z=145*cos(a),y=394+8*cos(a)
    const U=v(cos(a),0,-sin(a)),N=v(sin(a),0,cos(a))
    const V=up.clone().lerp(N,i%2===0?.82:.07).normalize(),axis=U.clone().cross(V)
    loft(ring(7,t=>ring(3,u=>{
      const d=U.clone().multiplyScalar(cos(t)).addScaledVector(V,sin(t))
      const n=d.multiplyScalar(cos(u)).addScaledVector(axis,-sin(u))
      return metal(q(x,y,z).addScaledVector(U,27*cos(t)).addScaledVector(V,10*sin(t)).addScaledVector(n,5),n,
        i%3===0?iron:rough)
    })),true)
  }
  sweep([[q(224,394,112),0,iron],[q(205,404,125),8,rope],[q(202,425,137),7,iron],
    [q(217,450,154),9,leather],[q(212,463,155),8,iron],[q(195,470,157),7,rope],
    [q(185,459,157),6,leather],[q(191,442,159),0,iron]],6,front,metal)

  // One hand hangs heavily. The other bunches the cloth at its clasp.
  sweep([[q(158,262,-19),0,slate],[q(138,286,16),48,basalt],
    [q(99,353,41),51,granite],[q(78,386,69),43,granite,49],
    [q(74,401,92),42,granite,45],[q(76,437,111),0,basalt]],9,front,stone)
  for(let i=-1;i<=1;i++){
    const x=70+i*24,y=465+9*(1-abs(i)),z=96+i*17
    sweep([[q(x+14,374,z-22),0,basalt],[q(x,405,z-9),16,granite],
      [q(x-4,433,z),17,granite],[q(x+3,y-9,z-2),15,granite],
      [q(x+12,y,z-11),13,basalt],[q(x+21,y-6,z-18),0,basalt]],7,front,stone)
  }
  sweep([[q(85,377,89),0,slate],[q(96,393,122),19,granite],
    [q(120,421,142),17,granite],[q(123,441,144),13,basalt],[q(116,452,136),0,slate]],7,up,stone)
  sweep([[q(367,256,-12),0,slate],[q(418,266,1),61,basalt],[q(464,306,45),58,granite],
    [q(467,315,93),53,granite],[q(438,301,134),51,granite],
    [q(409,287,150),50,granite],[q(378,276,145),0,basalt]],9,up,stone)
  for(let i=-1;i<=1;i++){
    const y=283+24*i
    sweep([[q(427,y+13,138),0,basalt],[q(411,y+4,171),18,granite],
      [q(386,y,179),16,granite],[q(370,y+5,171),14,granite],
      [q(367,y+8,159),10,basalt],[q(379,y+10,150),0,slate]],7,up,stone)
  }

  // The cape wraps around the back in pleats, sweeping further out
  // over the raised elbow. Its underside follows the scalloped hem.
  const cape=[[vertex(q(78,305,15),night)]]
  for(let i=0;i<=28;i++){
    const a=PI*i/28,t=(1-cos(a))*.5,k=sin(a),flute=cos(i*1.81)
    const h=354+126*t+62*k+29*flute+12*sin(i*7)
    const at=(w,d,y,c)=>vertex(q(277-(w+flute*12)*cos(a),y,-(d+flute*13)*k),c,
      .79+.21*flute-.18*t+.19*(h-y)/204)
    cape.push([at(219+94*t,211,h,pewter),at(222+91*t,205,h-23,twill),
      at(226+47*t,185,322-39*t,pewter),at(195+24*t,164,249-60*t,twill),
      at(182+15*t,143,235-68*t,piping),at(167+20*t,128,236-61*t,pewter),
      at(173+20*t,119,258-62*t,night),at(203+45*t,151,335-37*t,night),
      at(210+87*t,183,h-21,night)])
  }
  cape.push([vertex(q(572,357,15),pewter)])
  loft(cape)
  for(const s of [-1,1]){
    const right=s>0
    const x=right?347:241
    sweep([[q(305+s,291,142),0,twill],[q(x,292,156),16,pewter,15],
      [q(x+54*s,right?254:281,144),21,twill,41],[q(x+110*s,right?225:282,106),33,pewter,50],
      [q(x+149*s,right?221:290,57),33,pewter,58],[q(x+166*s,right?249:307,11),36,twill,54],
      [q(x+176*s,right?288:329,-34),0,night]],8,front)
    sweep([[q(x,294,128),0,night],[q(x+23*s,303,158),9,pewter,12],
      [q(x+97*s,right?274:298,135),15,twill,21],[q(x+146*s,right?259:307,100),14,pewter,25],
      [q(x+172*s,right?271:327,65),13,twill,22],[q(x+198*s,right?319:355,49),0,piping]],6,front)
    rivet(x,291,171,15)
  }
  sweep([[q(335,288,136),0,night],[q(371,319,143),24,twill,25],
    [q(398,356,117),38,pewter,40],[q(457,398,83),46,twill,63],
    [q(506,416,41),46,pewter,68],[q(560,431,21),20,twill,45],[q(583,440,-16),0,piping]],8,front)
  // Folded edges cast a narrow ink shadow on the pleats beneath.
  sweep([[q(243,296,156),0,night],[q(201,296,168),8,night,8],
    [q(143,291,147),12,pewter,12],[q(85,297,119),13,twill,16],
    [q(54,312,87),11,pewter,17],[q(40,333,54),0,night]],6,front)
  sweep([[q(345,290,143),0,night],[q(391,240,156),8,twill,9],
    [q(444,223,143),13,pewter,16],[q(491,224,105),15,twill,17],
    [q(520,250,62),12,piping,16],[q(541,278,28),0,twill]],6,front)
  for(let i=0;i<3;i++){
    const x=455+i*44,y=388+i*4,z=105-24*i
    sweep([[q(x-42,y-72,z-21),0,twill],[q(x-16,y-17,z),17,pewter,27],
      [q(x+5,y+20,z+2),23,twill,36],[q(x+27,y+59,z-5),17,pewter,22],
      [q(x+36,y+79+17*(i%2),z-12),0,piping]],6,front)
  }
  sweep([[q(241,291,175),0,iron],[q(247,291,177),8,leather],[q(294,290,179),6,rope],
    [q(340,291,178),8,iron],[q(348,291,176),0,iron]],7,up,metal)
  return finish(.68654,1,.51979)
}
