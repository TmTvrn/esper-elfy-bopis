// Dozer, Gallery 477. A blue plush night watchman. The moon on
// his belly repeats on his cuffs, the clasp and the bubble of sleep.
import {v,up,ring,sculpt} from './cast-loft.js'

const {cos,sin,max,PI}=Math
const blue=0x8caadd,sky=0xb2cdfa,ice=0xd0e6ff,dusk=0x647eaf,
  denim=0x4e6893,shade=0x354769,flax=0xf1ddbb,sand=0xd2ac89,
  cream=0xffebcc,white=0xfffcf5,ivory=0xfff4d9,honey=0xe3b863,
  gilt=0xffdb96,gold=0xd89a50,brass=0x885634,leather=0x624975,
  plum=0x553a68,plait=0x826494,grape=0x3a2949,ink=0x241f3a,
  coal=0x171329,iris=0x966ccd,lilac=0xbf90e2,wine=0x762e32,
  velvet=0x4e1e30,tongue=0xff8279,rose=0xeeadd6,dew=0xe5cdff,
  violet=0x9071c3,mist=0xb3a4f3,lake=0x8474b6

export function dozerCast(){
  const {loft,sweep,vertex,finish}=sculpt()
  const q=(x,y,z)=>v(x,616+.158*z-y,z).applyAxisAngle(up,-.154)
  const face=v(0,0,1).applyAxisAngle(up,-.154)
  function plush(p,n,c,i,j){
    return vertex(p,c,.72+.24*n.y-.13*n.x+.25*n.z+.1*sin(3.3*j+i*4.63))
  }
  function polished(p,n,c,i,j){
    return vertex(p,c,.62+.29*n.y-.13*n.x+.27*n.z+.3*cos(3.24*j+.4*i),
      .57*max(0,.62*n.y-.34*n.x+.71*n.z)**15)
  }
  const line=(path,n=6,paint=plush)=>sweep(path.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,face,paint)
  function patch(frame,profile,n=10){
    loft(profile.map(([w,h,z,c],i)=>w?ring(n,(a,j)=>{
      const u=cos(a),f=sin(a)
      return vertex(frame(w*u,h*f,z),c,.84-.16*u+.23*f+.085*sin(i*4.92+j*3.7))
    }):[vertex(frame(0,0,z),c)]))
  }
  function moon(x,y,z,r,c,angle=0,slope=0){
    const u=cos(angle),v=sin(angle)
    line([[-.84,-.63,0],[-.84,-.05,.16],[-.56,.42,.25],
      [0,.63,.33],[.56,.42,.25],[.84,-.05,.16],[.84,-.63,0]].map(([a,b,d])=>{
      const X=r*(u*a-v*b),Y=r*(v*a+u*b)
      return [x+X,y+Y,z+slope*X-8*(a*a+b*b),r*d*.68,c,r*d]
    }),5)
  }

  // A squat blue body with a cream tummy and its four stitch marks.
  const body=[[vertex(q(314,565,-20),shade)]]
  for(const [i,[x,y,w,d,c]] of [[313,557,62,63,dusk],[315,541,106,102,blue],
    [318,518,141,123,blue],[316,481,156,135,sky],[313,434,162,142,blue],
    [307,397,158,138,sky],[300,356,149,127,blue],[295,323,128,111,dusk],
    [296,292,109,93,blue],[292,268,87,65,dusk]].entries()){
    body.push(ring(16,(a,j)=>{
      const u=sin(a),f=cos(a),tuft=4*cos(7*a+i)
      return vertex(q(x+(w+tuft)*u,y-17*u-6*f+tuft,-17+(d+tuft)*f),c,
        .67+.25*f-.13*u+.2*sin(j*2.8+i*.81))
    }))
  }
  body.push([vertex(q(295,249,-21),denim)])
  loft(body)
  const belly=(u,h,d)=>q(366+u-.12*h,437-h-.15*u,d-.37*u+.12*h)
  patch(belly,[[0,0,7,sand],[98,94,67,sand],[107,103,96,flax],[95,98,124,flax],
    [71,77,144,flax],[40,46,162,flax],[0,0,169,cream]],16)
  moon(395,426,159,37,iris,-.17,-.43)
  for(const s of [-1,1]){
    line([[395+s*9,479,129-7*s,0,iris],[395+s*27,470,148-16*s,6,iris,7],
      [395+s*43,454,132-29*s,0,lilac]],5)
  }
  line([[397,469,145,0,lilac],[396,485,146,6,iris,12],[395,506,111,0,iris]],5)

  // The two collar ropes exchange places six times around the neck.
  for(const s of [-1,1]){
    loft(ring(26,(a,i)=>ring(6,(b,j)=>{
      const f=cos(a),u=sin(a),t=6*a
      const r=19*cos(b)+s*10*cos(t)
      return vertex(q(293+(121+r)*u,285+29*f-16*u+18*sin(b)+s*10*sin(t),
        -6+(119+r)*f),j===4?ivory:i%2?flax:cream,
        .77+.16*f-.24*sin(b)-.1*u+.14*cos(i*3.15+j))
    })),true)
  }

  // The head leans back into its collar.
  const head=[[vertex(q(311,325,-4),denim)]]
  for(const [y,x,w,d,c] of [[309,305,57,52,dusk],[292,304,88,83,blue],
    [267,302,105,97,blue],[242,300,112,104,blue],[220,296,106,99,sky],
    [196,290,93,82,blue],[173,283,68,62,sky],[157,277,37,35,ice]]){
    head.push(ring(15,(a,j)=>{
      const u=sin(a),f=cos(a)
      return vertex(q(x+w*u,y-17*u-9*f,-3+d*f),c,
        .68+.22*f-.18*u+.14*cos(3.34*j+.1*y))
    }))
  }
  head.push([vertex(q(272,151,-5),sky)])
  loft(head)
  const cheek=(u,h,d)=>q(326+.94*u-.342*h,249-.342*u-.94*h,d-.38*u+.1*h)
  patch(cheek,[[0,0,18,dusk],[86,57,56,sand],[90,55,73,flax],
    [84,48,92,flax],[65,41,105,cream],[0,0,114,cream]],14)
  line([[270,233,107,0,ink],[282,237,119,4,shade],[297,235,125,5,ink],
    [312,227,121,4,ink],[321,214,106,0,coal]],6)
  line([[342,201,87,0,ink],[353,206,94,5,ink],
    [364,202,87,4.5,ink],[371,190,69,0,ink]],6)
  const yawn=(x,h,z)=>q(353+x-.21*h,248-h-.22*x,z-.47*x+.13*h)
  patch(yawn,[[0,0,73,wine],[13,19,90,sand],[11,17,104,wine],
    [9,15,106,velvet],[0,0,104,wine]],10)
  patch((x,h,d)=>yawn(x,h-9,d),[[0,0,98,wine],[8,6,106,tongue],[0,0,109,tongue]],7)
  for(const path of [
    [[255,286,115],[267,270,126],[282,259,128],[306,255,121]],
    [[374,215,81],[383,214,78],[391,221,69],[400,241,59]]
  ])line(path.map(([x,y,z],i)=>[x,y,z,i===1||i===2?7:0,iris,i===1?11:8]),5)
  for(const [x,y,z] of [[283,204,99],[308,173,85],[341,174,79]]){
    line([[333+(x-314)*.1,204,79+(x-310)*.013,0,cream],[(x+333)/2,(y+203)/2,z+7,6,cream,7],[x,y,z-3,0,flax]],5)
  }

  // Long, lop ears. A cream inlay shines out of each violet patch.
  line([[264,174,0,0,sky],[229,191,17,31,sky,25],[201,223,28,32,blue,34],
    [171,247,42,34,sky,40],[135,272,54,29,mist,43],
    [109,300,63,23,iris,33],[97,315,70,16,iris,19],[96,325,72,0,iris]],9)
  patch((u,h,d)=>q(154+.77*u-.64*h,263-.64*u-.77*h,d-.21*u),
    [[0,0,33,dusk],[58,33,56,iris],[53,30,79,mist],[0,0,86,iris]],10)
  moon(144,264,90,28,cream,.74,-.09)
  line([[288,169,-26,0,dusk],[321,152,-9,30,sky,18],[348,153,2,32,sky,25],
    [378,171,16,28,blue,25],[401,193,23,18,mist,15],[414,214,26,0,iris]],9)
  patch((u,h,d)=>q(374+.82*u+.57*h,171+.57*u-.82*h,d+.23*u),
    [[0,0,11,plum],[40,18,33,iris],[33,16,44,mist],[0,0,51,iris]],9)
  moon(384,177,54,21,flax,-.84,.1)

  // Flower at the base of a fine thread of translucent smoke.
  for(let j=0;j<7;j++){
    const a=j*PI*2/7,u=sin(a),f=cos(a)
    line([[268+u,156+f,42+f*3,0,sand],[268+10*u,157+6*f,43+f*8,5,cream,6],
      [268+23*u,160+11*f,43+18*f,5,ivory,8],[268+41*u,165+21*f,43+34*f,0,flax]],6)
  }
  line([[268,177,39,0,mist],[271,158,43,6,violet],[269,134,34,5,mist],
    [277,109,25,7,mist],[291,92,24,10,lilac],[315,82,12,12,mist],
    [351,79,12,0,lake]],7,polished)
  const dream=[[vertex(q(402,135,2),mist)]]
  for(const [i,[x,y,w,d,c]] of [[402,130,36,31,mist],[407,121,59,48,lilac],
    [401,99,77,55,lake],[389,83,94,62,mist],[395,61,88,61,lake],
    [400,39,77,53,lake],[406,20,60,38,mist],[408,9,37,21,dew]].entries()){
    dream.push(ring(16,(a,j)=>{
      const u=sin(a),f=cos(a),edge=Math.abs(f)<.32
      const glint=i===6&&j===15||i===5&&j===2
      return vertex(q(x+w*u,y+4*u,12+d*f),glint?white:edge?dew:c,
        .81+.16*f-.21*u+.23*sin(4.2*j+i),edge?.14:0)
    }))
  }
  dream.push([vertex(q(409,5,14),dew)])
  loft(dream)
  for(const [x,y,z,r] of [[350,89,49,34],[390,80,63,35],[440,100,54,25],[396,105,64,32]]){
    patch((u,h,d)=>q(x+u,y-h,z+d),
      [[0,0,-24,lake],[r,r*.86,-3,violet],[r*.81,r*.62,8,mist],[0,0,13,lilac]],8)
  }
  moon(404,96,80,28,rose,-2.64,-.19)

  // Rounded back paws, each with three purple toes.
  for(const near of [true,false]){
    const x=near?212:402,z=near?59:-74,s=near?-1:1
    const foot=(u,h,f)=>q(x+u+s*.19*f,616+.158*(z+f)-h,z+f)
    const leg=[[vertex(foot(0,0,0),dusk)]]
    for(const [i,[y,w,d,c]] of [[0,33,45,denim],[10,55,62,blue],
      [30,64,68,blue],[48,60,60,sky],[80,58,53,dusk],
      [109,70,64,blue],[138,61,66,blue]].entries()){
      leg.push(ring(12,(a,j)=>{
        const u=sin(a),f=cos(a)
        const r=i>1?5*cos(5*a+i*1.7):0
        return vertex(foot((w+r)*u-s*y*.21,y,(d+r)*f-y*.1),c,
          .73+.16*f-.18*u+.15*cos(j*2.9+i))
      }))
    }
    leg.push([vertex(foot(-28*s,183,-14),sky)])
    loft(leg)
    for(let j=-1;j<=1;j++){
      const t=j*30+11,f=57-12*j*j
      const toe=[[vertex(foot(t,1,f),ink)]]
      for(const [y,w,c] of [[2,13,grape],[10,18,leather],[24,16,plait],[31,11,leather]]){
        toe.push(ring(7,a=>vertex(foot(t+w*sin(a),y,f+w*cos(a)),c,
          .74+.21*cos(a)-.26*sin(a))))
      }
      toe.push([vertex(foot(t,37,f-3),leather)])
      loft(toe)
    }
  }

  // One arm trails low while the other fist rubs at the sleepy eyes.
  line([[237,299,-13,0,dusk],[199,321,7,60,sky],[169,349,25,67,blue],
    [149,387,43,65,sky],[133,443,69,59,blue],[128,490,86,54,dusk],
    [132,525,91,44,blue],[135,555,96,0,dusk]],10)
  line([[369,298,-57,0,dusk],[414,306,-42,57,sky],[459,310,-18,55,dusk],
    [489,297,3,56,blue],[502,272,23,52,dusk],[488,235,38,48,sky],
    [466,213,52,41,blue],[442,193,60,0,dusk]],10)
  for(let j=-1;j<=1;j++){
    const t=j*30
    line([[127+t,475,88,0,denim],[125+t,500,116,25,dusk],
      [132+t,527-6*j,130,24,blue],[142+t,546-7*j,110,18,blue],
      [150+t,551-5*j,91,0,dusk]],7)
    line([[502,224+t,33,0,dusk],[487,216+t,64,22,blue],
      [465,223+t,77,22,sky],[443,233+t*.83,72,18,blue],[428,239+t*.78,50,0,dusk]],7)
  }
  line([[165,471,80,0,blue],[177,493,117,21,blue],[183,520,124,17,sky],
    [169,541,111,0,denim]],6)
  line([[456,193,36,0,blue],[433,213,62,12,sky],
    [430,233,67,11,blue],[448,259,58,0,denim]],6)
  line([[148,373,51,0,denim],[143,403,60,66,plum],[139,416,64,69,leather],
    [134,445,71,65,grape],[130,479,78,69,leather],[127,493,82,64,grape],
    [122,503,83,0,dusk]],11)
  line([[489,332,-8,0,denim],[497,309,0,58,plum],[500,295,9,62,leather],
    [504,268,20,61,grape],[504,243,25,61,leather],[506,225,23,54,plum],
    [496,215,22,48,grape],[475,201,23,0,dusk]],11)

  // The gold trim curls right round the raised wrist.
  line([[471,185,31,0,brass],[491,183,58,10,honey],
    [507,199,79,9,gilt],[514,225,85,10,gold],[507,247,91,10,gilt],
    [494,266,92,10,honey],[467,276,73,11,gold],[455,278,44,0,brass]],7,polished)
  line([[474,300,6,0,ink],[496,289,51,10,grape,16],[529,268,72,9,plum,15],
    [539,237,55,18,leather,18],[501,206,33,0,grape]],7)
  const shield=(left,u,h,d)=>left?q(111+u+.26*h,446+.16*u-h,136+d+.27*u):
    q(527+u-.12*h,285-.17*u-h,65+d-.47*u)
  for(const left of [true,false]){
    const k=left?1:.8
    patch((u,h,d)=>shield(left,u*k,h*k,d*k),
      [[0,0,-27,plum],[52,47,-4,brass],[50,48,11,gilt],[43,41,16,gold],
        [41,39,16,grape],[0,0,20,leather]],8)
    if(left)moon(109,450,158,35,cream,3.32,.27)
    else moon(523,281,86,29,cream,-.49,-.45)
  }

  // Leather straps crossing on the chest and around the back.
  for(const band of [
    [[309,380,174],[363,353,150],[407,332,119],[449,310,68],
      [470,290,5],[465,324,-66],[450,350,-117],[403,374,-141],
      [362,408,-161],[309,430,-162],[258,451,-158],[207,468,-119],
      [173,467,-81],[149,466,-35],[160,460,40],[194,447,94],[228,429,117],[270,403,151]],
    [[309,339,136],[359,362,153],[404,359,137],[442,378,103],
      [472,405,36],[468,425,-37],[448,445,-99],[409,457,-139],
      [358,461,-151],[309,444,-154],[251,408,-157],[200,372,-129],
      [171,333,-85],[172,306,-32],[185,296,10],[212,301,34],[239,308,68],[273,308,101]]
  ]){
    loft(band.map(([x,y,z],j)=>ring(6,b=>{
      const u=sin(j*PI/9),f=cos(j*PI/9),g=sin(b),k=cos(b)
      return vertex(q(x+8*u*k,y+18*g,z+9*f*k),k>.4?leather:k<0?grape:plait,
        .72+.22*f-.19*g+.13*cos(2.7*j))
    })),true)
  }
  // Brass buckles and the two loops that hold the collar.
  function buckle(x,y,z,w,h,slope,angle){
    const m=cos(angle),n=sin(angle)
    loft(ring(12,a=>ring(5,b=>{
      const f=cos(a),r=sin(a),t=4.9*cos(b)
      const u=Math.sign(f)*Math.sqrt(Math.abs(f))*(w+t)
      const v=Math.sign(r)*Math.sqrt(Math.abs(r))*(h+t)
      const X=m*u-n*v
      return vertex(q(x+X,y-m*v-n*u,z-5*sin(b)+slope*X),
        r<0?gold:gilt,.83+.21*r-.24*sin(b)-.12*f)
    })),true)
  }
  buckle(279,396,169,28,18,.49,.57)
  buckle(447,383,98,20,17,-1.43,-.54)
  for(const [x,y,z,d] of [[233,329,121,.38],[393,308,96,-.71]]){
    line([[x-8,y-43,z-34,0,grape],[x-4,y-31,z-3,12,plum,17],
      [x,y-12,z+3,10,leather,15],[x,y+2,z-5,9,plum,14],
      [x+3,y+8,z-21,0,grape]],7)
    buckle(x,y,z+1,17,12,d,-.1)
  }
  const brooch=(u,h,d)=>q(383+u,348-h,d-.48*u+22)
  patch(brooch,[[0,0,81,grape],[36,36,117,brass],[36,36,132,gold],
    [32,32,138,gilt],[30,30,138,grape],[27,27,143,leather],[0,0,145,plum]],12)
  moon(384,349,172,24,gilt,.71,-.47)

  // Deep flap pockets on either hip, with a curling cream motif.
  for(const left of [true,false]){
    const frame=(u,h,d)=>left?q(230+u+.15*h,479-h-.18*u,105+d+.4*u):
      q(478+.53*u-.12*h,435-h-.14*u,37+d-.78*u)
    patch(frame,[[0,0,-67,grape],[48,58,-21,plum],[48,57,15,leather],
      [40,49,22,grape],[36,45,23,plum],[0,0,26,leather]],7)
    patch((u,h,d)=>frame(u,h+25,d),[[0,0,8,grape],[39,20,23,gold],
      [34,15,28,flax],[0,0,31,cream]],6)
    const points=[[-35,14],[-10,25],[18,11],[13,-14],[-12,-23],[-22,-7],[-5,-2]]
    sweep(points.map(([u,h],i)=>[frame(u,h,28),i&&i<6?5:0,flax,9]),5,face,plush)
  }
  return finish(.706015,1,.589434)
}
