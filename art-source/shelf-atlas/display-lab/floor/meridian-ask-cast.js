// Meridian Ask, Gallery 481. One needle of the brass dividers just
// touches the palm. The other hangs free in the fork of the long arm.
import {v,front,up,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI,max}=Math
const ink=0x150f17,horn=0x3e2b28,white=0xfffbf3,lens=0x282123
const parchment=0xdfbc96,ivory=0xffdeb8,shadow=0x986e51,tan=0xc69e76
const brass=0xba873a,gold=0xf4c05d,gilt=0xffe8a2,bronze=0x774222,steel=0xb0b1b9
const claret=0x631c26,port=0x802739,berry=0x9f3c42,lining=0x38101d,red=0x4c171f
const oak=0x683729,strap=0x593126,leather=0x864b31,dark=0x331924

export function meridianAskCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,630-y,z).applyAxisAngle(up,-.078)
  const gleam=(p,n,c)=>vertex(p,c,.76+.32*n.y-.28*n.x+.31*n.z,
    .14*max(0,.55*n.y-.48*n.x+.68*n.z)**11)
  const line=(rows,n=6,normal=front)=>sweep(rows.map(([x,y,z,r,c,w=r])=>[q(x,y,z),r,c,w]),n,normal,gleam)
  function medal(x,y,z,rows,k=0,r=10){
    loft(rows.map(([w,d,c,h=w])=>w?ring(r,a=>
      vertex(q(x+w*cos(a),y-h*sin(a)-w*k*cos(a),z+d),c,.91+.27*sin(a)-.2*cos(a))):
      [vertex(q(x,y,z+d),c)]))
  }

  // Two loose zigzags, narrow shanks and pairs of black horn claws.
  // Set the rear toes a little further apart to steady the stride.
  for(const s of [-1,1]){
    const l=s<0,x=l?236:356,z=l?-26:8
    line([[x+(l?61:8),379,z+5,0,shadow],[x+(l?50:10),425,z+1,13,tan],
      [x+(l?28:12),448,z+2,10,parchment],[x+15,l?462:476,z+3,9,ivory],
      [x+13,l?474:489,z+5,11,parchment],[x+21,l?484:495,z+1,8,tan],
      [x+(l?39:26),l?495:505,z-6,6,tan],[x+(l?44:29),l?505:516,z-9,7,parchment],
      [x+(l?34:26),l?519:530,z-9,5,tan],[x+(l?18:13),554,z-2,5,ivory],
      [x,588,z+11,9,parchment],[x-3,596,z+13,11,tan],[x-11,602,z+16,0,shadow]],7)
    const knee=l?474:489
    line([[x+14,knee+11,z+4,0,tan],[x+12,knee+7,z+4,10,tan],
      [x+11,knee-1,z+4,12,parchment],[x+12,knee-7,z+4,10,ivory],
      [x+18,knee-16,z+4,0,shadow]],7)
    for(const t of [-1,1]){
      const u=x+(l?12:9)*t
      line([[x+3+t,577,z+9,0,shadow],[x-3+t,589,z+14,8,ivory],
        [u-15,595,z+31+6*t,6,parchment],[u-27,601,z+39+6*t,5,tan],
        [u-30,603,z+41+6*t,5,horn],[u-37,612,z+46+6*t,3.3,ink],
        [u-43,624,z+52+6*t,2,ink],[u-46,630,z+55+6*t,0,ink]],6,up)
    }
  }
  // A second roll of parchment shows through the split hem. The turned
  // edge of the paper disappears into shadow inside its curl.
  loft([[vertex(q(320,414,0),shadow)],...[
    [321,437,36,43,horn],[320,449,45,49,tan],[320,446,50,53,parchment],[320,434,54,54,ivory],
    [321,396,52,43,parchment],[326,344,39,27,tan],[331,303,29,23,shadow]
  ].map(([x,y,w,d,c])=>ring(11,a=>vertex(q(x+w*sin(a),y+(y>430?-22*max(0,cos(a))-9:2)-13*sin(a),d*cos(a)),
    c,.82+.28*cos(a)-.21*sin(a)))),[vertex(q(333,266,0),dark)]])

  // The line down the chest opens out towards the knees. At the
  // collar it flares up again, higher on the cartographer’s left.
  const coat=[
    [322,437,73,66,port,23,15],[321,430,75,67,claret,21,15],
    [326,369,64,51,port,11,7],[328,332,55,46,claret,2,3],
    [335,271,40,36,port,1,3],[343,222,36,35,claret,1,2],
    [350,184,43,38,port,1,2],[355,148,53,43,claret,2,4],
    [356,131,50,40,port,3,6],[356,113,42,34,claret,4,15],
    [354,88,45,40,berry,8,25],[354,87,40,35,red,8,25],
    [354,116,35,30,lining,3,8]
  ]
  loft([[vertex(q(321,430,-39),lining)],...coat.map(([x,y,w,d,c,g,k],i)=>{
    const path=[[-g,.98],[-g*.78,i<3?.36:.93],[g*.78,i<3?.36:.93],[g,1]]
    for(let j=1;j<=13;j++){
      const a=.31+j*(2*PI-.62)/14
      path.push([w*sin(a),cos(a)])
    }
    return path.map(([u,t],j)=>{
      const fold=sin(2.67*j+.43*i),h=y+k*(t-u/w*.54)
      const stitch=j===1||j===2
      return vertex(q(x+u-12*t,h,d*t*(1+.035*fold)),stitch||i===12?lining:c,
        .76-.21*u/w+.22*t+.18*fold)
    })
  }),[vertex(q(357,164,0),lining)]])
  for(const s of [-1,1]){
    line([[323+s*2,336,38,0,lining],[321+s*5,359,49,2,red],
      [315+s*16,409,62,2,port],[310+s*23,450-3*s,65,0,red]],4)
  }
  for(const [x,y,z] of [[340,147,45],[328,196,42],[323,279,40],[316,333,48]]){
    line([[x-19,y-1,z-14,0,dark],[x-16,y-1,z-4,5,bronze],
      [x-14,y-1,z+2,5,ivory],[x-10,y-1,z+2,4,parchment],[x+12,y+1,z+4,4,parchment],[x+15,y+1,z+3,4,gilt],
      [x+19,y+2,z-10,0,bronze]],5,up)
    line([[x-5,y+7,z-5,0,oak],[x-4,y+5,z+4,2,oak],[x-4,y,z+9,2.3,strap],[x-4,y-5,z+6,2,strap],
      [x-3,y-7,z-8,0,bronze]],4)
  }

  // The brass-capped map case rides on a diagonal cross-body belt.
  const tube=(y,r,c)=>[382+.24*(318-y),y,-58,r,c]
  line([[378,334,-59,0,dark],tube(329,16,oak),tube(324,22,brass),
    tube(320,22,bronze),tube(311,21,oak),tube(305,20,leather),tube(302,19,oak),
    tube(181,20,strap),tube(178,22,bronze),tube(174,22,brass),tube(167,20,oak),
    tube(111,20,leather),tube(105,22,dark),tube(89,22,oak),tube(86,22,gold),
    tube(75,22,brass),tube(72,19,gilt),tube(72,15,bronze),tube(71,0,brass)],10)
  line([[316,235,3,0,oak],[310,216,23,5,strap,8],[340,184,38,4,leather,8],
    [360,158,44,4,strap,8],[384,136,39,4,leather,9],[401,124,20,5,strap,8],
    [411,130,-7,5,oak,9],[417,144,-33,5,leather,8],
    [419,152,-44,5,strap,8],[420,154,-56,0,strap]],6)
  line([[314,211,29,0,oak],[308,214,18,5,leather,9],[306,216,-5,5,strap,9],[321,209,-32,4,leather,9],
    [354,194,-44,5,oak,8],[396,169,-73,5,strap,8],[427,153,-69,0,leather]],6,up)
  line([[318,207,26,0,bronze],[337,184,41,1.6,tan],[358,158,48,1.6,oak],
    [382,135,44,1.6,tan],[399,123,25,1.6,oak],[410,131,-10,0,tan]],4)
  for(const i of [0,1]){
    const x=374+i*13,y=355+i*4,z=39-i*14
    line([[357+i,281,22,0,bronze],[364,297,32,3,brass],[x-6,323,z+2,2,oak],
      [x,339,z+6,3,gold],[x+4,351,z,0,bronze]],4)
    medal(x,y,z,[[0,-5,bronze],[18,-3,bronze,22],[18,2,brass,22],[16,4,gold,20],[0,5,brass]],-.23,9)
    medal(x,y-14,z+4,[[0,-2,bronze],[3,1,dark,4],[0,2,ink]],0,5)
  }

  // A double loop keeps the two brass tags together at the hip.
  for(const i of [0,1]){
    line([[360+i*3,284+i*6,24,0,bronze],[361+i*4,292+i*6,32,3,strap],
      [367+i*4,296+i*6,36,3,brass],[371+i*4,298+i*6,24,0,bronze]],5)
  }

  // An unbroken sweep from the narrow neck to the egg-shaped mask.
  // The black eyepiece has a fine gold iris and a tiny white reflection.
  loft([[vertex(q(357,152,0),shadow)],...[
    [357,121,0,26,26,tan],[354,96,3,29,29,parchment],[342,87,6,35,36,parchment],
    [330,67,10,43,43,tan],[326,46,9,45,46,parchment],[324,28,6,40,41,ivory],
    [323,13,5,29,30,parchment],[324,6,6,15,15,ivory]
  ].map(([x,y,z,w,d,c])=>ring(12,a=>vertex(q(x+w*sin(a),y-.19*w*sin(a),z+d*cos(a)),
    c,.82+.26*cos(a)-.24*sin(a)))),[vertex(q(324,3,5),ivory)]])
  medal(335,57,54,[[0,-31,horn],[29,-9,shadow,24],[28,-1,horn,23],[26,2,ink,22],
    [21,6,lens,18],[9,9,ink],[8,10,gilt],[7,10,ink],[0,11,ink]],.33,14)
  medal(331,47,62,[[0,-5,lens],[4,2,white],[0,4,white]],0,7)
  line([[342,69,42,0,strap],[345,76,48,1.1,strap],[351,88,42,1,horn],
    [355,102,34,1,strap],[356,117,26,0,strap]],4)
  for(let i=0;i<5;i++){
    const x=347+2*i,y=80+5*i,z=45-2.4*i
    line([[x-3,y+1,z-3,0,shadow],[x-2,y+1,z+1,1,strap],
      [x+2,y-1,z+1,1,horn],[x+4,y-1,z-4,0,shadow]],3)
  }

  // Shoulder caps turn back over the top of each arm.
  for(const side of [-1,1]){
    const x=355+side*41
    line([[x-19*side,161,-21,0,lining],[x+side*6,141,-23,9,claret],
      [x+side*8,134,-6,9,berry],[x+side*7,137,14,8,port],
      [x-10*side,156,29,8,claret],[x-21*side,173,22,0,lining]],7,up)
  }

  // Raised arm. Three knuckles fan out around the instrument. Black
  // nails hook around the far side of its ring.
  line([[358,144,-4,0,shadow],[306,143,-8,13,tan],[274,147,-14,7,ivory],
    [166,163,-5,8,parchment],[145,166,1,11,tan],[137,157,7,10,parchment],
    [148,115,41,6,parchment],[157,90,57,12,ivory],[177,74,61,16,parchment],
    [195,69,61,0,tan]],7)
  line([[159,98,52,0,shadow],[177,70,66,8,parchment],[196,49,80,7,ivory],
    [217,27,91,8,parchment],[229,32,95,6,ivory],[239,42,99,5,horn],
    [245,58,100,4,ink],[248,81,97,0,ink]])
  line([[161,94,49,0,shadow],[183,63,74,8,ivory],[211,57,79,6,parchment],
    [229,61,91,5,tan],[234,67,96,4,horn],[238,82,98,0,ink]])
  line([[164,93,60,0,tan],[184,74,74,8,parchment],[209,87,96,6,ivory],
    [218,99,105,5,tan],[223,104,108,5,horn],[222,126,99,0,ink]])
  line([[165,90,51,0,shadow],[180,77,37,9,tan],[210,81,56,7,parchment],
    [235,78,82,6,tan],[240,89,95,0,ink]])

  // The other arm comes forward over the coat. Two fingers extend
  // below the thumb to catch the point of the silver needle.
  line([[373,143,-4,0,shadow],[397,147,9,13,tan],[396,178,17,9,parchment],
    [401,215,42,7,ivory],[414,249,62,8,parchment],[415,261,68,8,tan],
    [401,259,74,8,parchment],[383,252,80,7,parchment],[338,233,92,7,ivory],[315,228,94,13,parchment],
    [291,233,93,11,tan],[271,235,91,0,shadow]],7)
  for(const s of [-1,1]){
    const y=245+s*7,z=94+s*7
    line([[310+s,227,89,0,shadow],[282,y-9,z,7,parchment],[249,y,z+3,6,ivory],
      [228,y-5,z+1,5,tan],[225,y-6,z,5,horn],[211,y-11,z-4,3,ink],
      [193,y-14,z-6,0,ink]])
  }
  line([[327,226,89,0,tan],[316,226,105,8,ivory],[305,231,114,6,parchment],
    [300,234,116,5,horn],[294,236,117,4,ink],[277,241,112,0,ink]])

  // The round pivot is open at both ends. Hard highlights run along
  // the two bevels of each divider and stop at the steel tips.
  loft(ring(12,a=>ring(5,t=>{
    const r=19+3.7*cos(t)
    return vertex(q(244+r*cos(a),88-1.24*r*sin(a),94-5*sin(t)),brass,
      .88+.26*sin(a)-.42*cos(a)-.14*sin(t))
  })),true)
  for(const s of [-1,1]){
    const x=s<0?176:300,y=s<0?200:190
    line([[243+s,87,92,0,bronze],[245+s*12,92,96,9,brass],
      [244+s*20,108,95,7,gold],[x-12*s,y-24,95,4.8,brass],[x,y,95,4.2,gold],[x+1.5*s,y+3,95,4,gilt],
      [x+2*s,y+4,95,2,steel],[x+18*s,y+39,94,0,ink]],7)
    line([[245+s*14,96,96,0,brass],[245+s*17,100,103,1.6,gilt],
      [x-12*s,y-24,100,1.4,gold],[x,y,98,0,brass]],4)
  }
  medal(244,87,99,[[0,-16,bronze],[11,-8,brass],[11,2,bronze],[9,5,gilt],
    [7,6,bronze],[0,8,gold]],0,9)
  return finish(.47865,1,.34883)
}
