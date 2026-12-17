// Potbloom • Gallery 321. A coral seedpod with its leafy hands on its hips.
// The seed pearls sit behind the scalloped edge of the lower jaw.
import {v,ring,front,sculpt} from './cast-loft.js'

const {PI,sin,cos,abs}=Math
const peat=0x453034,umber=0x6a342e,clay=0xb4513d,sienna=0x8d3e2b
const melon=0xe68158,apricot=0xffb369
const pine=0x203c36,moss=0x405b48,fern=0x768646,dew=0xb3ae60
const gum=0x581f27,coral=0xd4543b,heart=0xff6445,glow=0xffbe82

export function potbloomCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const shade=(a,j=0)=>.84-.29*sin(a)+.19*cos(a)+.14*sin(5*a+j*1.76)
  // Both the earthenware and the fruit have a ring of burnished beads.
  function bead(x,y,z,r,c,lit,shine){
    loft([[-1,0,c],[-.47,.87,c],[.22,1,c],[.75,.74,lit],[1,0,shine]]
      .map(([d,w,col])=>w?ring(8,a=>{
        const p=v(x+r*w*cos(a),y+r*w*sin(a),z+r*d)
        return vertex(p,col,.91+.28*sin(a)-.23*cos(a))
      }):[vertex(v(x,y,z+r*d),col)]))
  }

  // A recessed soil surface and a double-turned lip enclose the stem.
  // Each pair of grooves leads into one leaf in the slip decoration.
  const pot=[[0,0,peat],[0,81,umber],[8,91,sienna],[36,108,clay],[85,121,melon],
    [109,123,clay],[145,115,sienna],[152,108,umber],[174,106,clay],
    [178,112,melon],[198,112,clay],[202,108,apricot],[203,97,melon],
    [188,92,umber],[168,86,peat],[165,0,peat]]
  loft(pot.map(([y,r,c],i)=>r?ring(20,(a,j)=>{
    const flute=j%2&&i<8?.964:1
    return vertex(v(-6+sin(a)*r*flute,y,cos(a)*r*flute),c,shade(a,i)*(.91+.14*cos(a*10)))
  }):[vertex(v(-6,y,0),c)]))
  for(let i=0;i<10;i++){
    const a=i*PI/5
    // Paint the green blade and its warm midrib as one raised lozenge.
    const mark=(y,r,w,h,c)=>vertex(v(-6+r*sin(a)+w*cos(a),y+h,r*cos(a)-w*sin(a)),c,shade(a))
    const stripe=(y,r,w,h)=>[mark(y,r-13,0,0,pine),
      mark(y,r-3,-w,0,pine),mark(y,r+2,-w*.7,h,moss),
      mark(y,r+3,-w*.2,0,fern),mark(y,r+4,0,h,dew),
      mark(y,r+3,w*.2,0,fern),mark(y,r+2,w*.7,h,moss),mark(y,r-3,w,0,pine)]
    loft([[mark(2,77,0,0,pine)],stripe(13,96,16,0),stripe(65,119,24,6),
      stripe(87,123,20,5),[mark(129,119,0,0,pine)]])
  }
  for(let i=0;i<16;i++){
    const a=i*PI/8
    bead(-6+113*sin(a),156+3*sin(3*a),113*cos(a),20,umber,coral,melon)
  }

  sweep([[v(-14,159,0),0,pine],[v(-18,187,2),46,pine],[v(-16,229,-7),39,moss],
    [v(6,285,-15),32,fern],[v(26,332,-21),41,moss],[v(31,377,-17),0,pine]],9)
  // Flat pointed blades fold along a raised midrib at each elbow.
  function leaf(path,ribs=false){
    const spine=[],tips=[]
    sweep(path.map(([x,y,z,w])=>[v(x,y,z),w*.46,moss,w]),10,front,(p,n,c,i,j)=>{
      if(j===0)spine.push(p)
      if(j===1||j===9)tips.push(p)
      const vein=j===0
      const color=vein?dew:j===2||j===8?fern:j===5?pine:c
      return vertex(p,color,.71+.3*n.y-.17*n.x+.17*n.z+.16*cos(4*i+j))
    })
    if(!ribs)return
    // Two veins fork from each joint. Sink the ends into the folded leaf.
    for(let k=1;k<spine.length;k++)for(let side=0;side<2;side++){
      const start=spine[k-1],tip=tips[2*k+side]
      const between=t=>start.clone().lerp(tip,t)
      sweep([[between(.04),0,moss],[between(.29),2.8,dew],
        [between(.73),2.4,dew],[between(.96),0,fern]],3)
    }
  }
  for(const s of [-1,1]){
    const h=s*17
    const arm=(x,y,z,w)=>[x*s,y+h,z-s*18,w]
    leaf([arm(13,262,-18,0),arm(35,276,-8,13),arm(95,304,0,19),
      arm(144,298,14,25),arm(183,276,34,22),arm(201,252,48,9),arm(214,243,52,0)],true)
    leaf([arm(212,245,50,0),arm(198,249,49,9),arm(185,244,50,14),arm(156,236,47,19),
      arm(129,218,42,16),arm(104,198,19,9),arm(86,191,10,0)],true)
    leaf([arm(77,195,4,0),arm(102,192,21,15),arm(128,176,42,17),arm(131,154,58,0)])
    for(const t of [-1,1]){
      leaf([[s*5,158,t*21,0],[24*s,179,t*36,21],[44*s,209,t*49,27],
        [s*62,216,t*55,20],[s*81,202,t*58,0]])
    }
  }

  // The same twenty-four sectors bound the smile and the sepals.
  // At the front a long triangular split rises between the two cheeks.
  const top=[427,424,420,419,419,424,499,449,460,481,498,515,531]
  const bottom=[429,412,398,390,390,383,417,397,424,430,455,491,527]
  function profile(a,j){
    const i=j>12?j-24:j
    const u=sin(a),r=cos(a)
    const crown=574+31*u+12*cos(3*a)
    const upper=abs(i)<=6?top[i+6]:467+52*u
    const lower=abs(i)<=6?bottom[i+6]:487+52*u
    return {u,r,crown,upper,lower}
  }
  const bud=(x,y,z,w,d,paint)=>ring(24,(a,j)=>{
    const p=profile(a,j),{u,r}=p
    const [h,c]=paint(p,j)
    return vertex(v(x+w*u,y+h,z+d*r),c,shade(a,h*.19))
  })
  const pole=(x,y,z,c)=>[vertex(v(x,y,z),c)]
  // A single closed core behind the seeds gives the mouth real depth.
  loft([pole(11,324,-18,gum),
    bud(9,0,-22,149,120,({lower})=>[lower-20,umber]),
    bud(8,0,-20,172,133,({lower})=>[lower,gum]),
    bud(8,0,-20,172,133,({upper})=>[upper+42,gum]),
    pole(1,538,-17,umber)])

  loft([pole(12,311,-12,umber),
    bud(8,334,-18,77,88,({u})=>[12*u,sienna]),
    bud(8,0,-11,153,153,({u,lower})=>[.57*lower+138+4*u,clay]),
    bud(11,0,-1,184,177,({lower})=>[lower-8,coral]),
    bud(12,0,1,186,177,({lower})=>[lower,melon]),
    bud(11,0,1,177,168,({lower})=>[lower+2,apricot]),
    bud(8,0,-7,155,142,({lower})=>[lower-11,sienna]),
    pole(10,358,-18,gum)])
  for(let i=-4;i<=4;i++){
    const a=i*PI/12
    bead(9+166*sin(a),bottom[i+6]+3+5*cos(a),-2+153*cos(a),23+cos(i*1.38),
      coral,heart,glow)
  }

  // A pale cut rim runs up into the notch, beneath the warm seed cheeks.
  loft([pole(12,507,-12,umber),
    bud(8,0,-15,144,137,({upper})=>[upper+14,gum]),
    bud(5,0,-5,167,162,({upper})=>[upper,sienna]),
    bud(4,0,-3,176,169,({upper})=>[upper+2,melon]),
    bud(1,0,-7,185,174,({upper},j)=>[upper+12,j%3?clay:melon]),
    bud(-7,0,-14,187,177,({upper,crown},j)=>[upper*.33+crown*.67,j%4===2?clay:coral]),
    bud(-9,0,-16,154,144,({crown},j)=>[crown-16+15*cos(j*PI/2),clay]),
    bud(-10,0,-14,132,119,({crown},j)=>[crown+11+13*cos(j*PI/2),moss]),
    bud(-12,610,-16,75,68,({u},j)=>[9*u+7*sin(j*1.22),fern]),
    pole(-16,623,-26,moss)])
  for(const s of [-1,1]){
    const x=s*84-9,y=s*22+506
    const path=[[-.83,.16],[.51,-1],[.75,.06],[-.41,1]]
    function eye(u,t,d,c){
      const z=149-.58*s*u-.19*t
      return vertex(v(x+u,y+t,z+d),c)
    }
    loft([[eye(0,0,-62,clay)],...[[-4,22,33,sienna],[3,20,29,clay],[6,16,24,heart]]
      .map(([d,w,h,c])=>path.map(([u,t])=>eye(u*w,h*t,d,c))),[eye(0,0,9,glow)]])
  }

  // Dark triangular sepals grow down from the crown on all sides.
  for(let i=0;i<7;i++){
    const a=i*2*PI/7+.03,u=sin(a),r=cos(a)
    const x=-8+118*u,z=-13+108*r
    const p=(w,y,d)=>v(x+w*r+d*u,y+21*u,z-w*u+d*r)
    sweep([[p(-8,573,-61),0,moss],[p(-12,582,-29),15,fern,41],
      [p(4,582,10),14,moss,57],[p(5,560,38),12,pine,33],
      [p(0,520+15*sin(i*2.64),70),0,moss]],6,v(u,0,r))
  }
  return finish(.70826781,1,.60007119)
}
