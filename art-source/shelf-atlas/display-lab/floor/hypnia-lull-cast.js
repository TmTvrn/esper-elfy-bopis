// Hypnia Lull, Gallery 639. Curled purple horns and hair frame a
// porcelain mask. A slit of honey light matches the pendulum.
import {v,up,ring,sculpt} from './cast-loft.js'

const {sin,cos,max}=Math
const shell=0xeae2ee,pearl=0xf9f2fa,shade=0xa489a5,skin=0xbe99c4,
  blush=0xd3b2dc,mauve=0x976fa4,claret=0x631839,lip=0xbb4c7f,
  kiss=0xec6a96,iris=0x461841,plum=0x632653,mulberry=0x812c63,
  violet=0x9c4184,grape=0x461132,ink=0x240e23,raven=0x2e082b,
  midnight=0x411332,damson=0x682350,fold=0x451328,velvet=0x771f40,
  rose=0xa53859,ruby=0xc6496e,satin=0xed7a9c,silk=0xffabc7,
  brass=0x925027,gilt=0xeeb359,topaz=0xf98904,fire=0xcd5504,
  amber=0xffbc22,lemon=0xffed7d,cream=0xfff5cd,black=0x211424

export function hypniaLullCast(){
  const {loft,sweep,vertex,finish}=sculpt()
  const q=(x,y,z)=>v(x,605+.147*z-y,z).applyAxisAngle(up,-.161)
  const face=v(0,0,1).applyAxisAngle(up,-.161)
  function soft(p,n,c){
    return vertex(p,c,.69+.3*n.z+.31*n.y-.18*n.x)
  }
  function gloss(p,n,c,i,j){
    const shine=max(0,.6*n.y-.41*n.x+.69*n.z)**7
    return vertex(p,c,.68+.21*n.z-.25*n.x+.22*n.y+.27*cos(j*2.91+i*.61),
      shine*(j%3?.08:.19))
  }
  const line=(path,n=7,paint=gloss)=>sweep(path.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,face,paint)

  const mask=[[vertex(q(490,176,30),shade)]]
  for(const [y,x,z,w,d,c] of [[171,492,24,15,18,shade],[161,494,18,29,31,shell],
    [145,498,12,41,44,shell],[124,503,7,47,49,pearl],[106,505,4,45,49,shell],
    [89,507,3,36,37,shell],[78,509,2,25,27,shade]]){
    mask.push(ring(14,a=>{
      const f=cos(a),u=sin(a)
      return vertex(q(x+w*u,y+w*.16*u,z+d*f),c,.35+.42*f-.19*u+.08*cos(2*a))
    }))
  }
  mask.push([vertex(q(510,74,2),shade)])
  loft(mask)
  line([[453,120,5,0,brass],[463,122,31,6,gilt,5],[474,124,48,7,amber,7],
    [496,127,57,7,lemon,8],[519,131,55,7,amber,8],[535,134,41,5,gilt,6],
    [544,135,17,0,fire]],8,(p,n,c)=>vertex(p,c,.79+.24*n.z,n.z>.72?.21:.03))
  line([[513,126,56,0,black],[513,128,61,3.8,black],
    [512,131,62,4.7,black],[512,135,59,0,black]],7,soft)
  line([[477,149,45,0,claret],[485,153,53,2,lip,3.2],
    [490,155,54,2,claret,2],[495,154,54,2,lip,2.6],[503,153,50,0,claret]],6,soft)
  line([[481,155,48,0,claret],[488,158,52,2.4,kiss],
    [494,158,52,2,lip],[499,155,48,0,claret]],5,soft)

  // Crown, temples and the two ridges parting just above the brow.
  line([[497,200,-41,0,ink],[503,158,-39,52,ink,68],
    [507,120,-33,58,raven,73],[508,89,-22,52,plum,62],
    [509,69,-5,41,mulberry,42],[505,59,0,0,violet]],11)
  for(const side of [-1,1]){
    const left=side<0
    line(left?[[476,116,-6,0,ink],[461,94,-2,17,iris],[449,78,0,18,plum],
      [449,57,-1,15,iris],[460,39,-6,11,violet],[475,26,-10,7,mulberry],
      [481,16,-14,4,violet],[483,5,-20,0,silk]]:
      [[535,120,-4,0,ink],[553,98,3,18,iris],[562,83,6,17,plum],
        [562,64,8,14,iris],[554,43,6,10,violet],[556,27,4,6,mulberry],
        [564,13,3,0,silk]],8)
    line(left?[[525,83,26,0,ink],[507,75,26,18,plum,15],
      [484,80,29,20,mulberry,13],[465,99,28,15,plum,11],
      [451,123,24,14,iris,12],[432,139,14,16,mulberry,9],
      [405,150,4,11,plum,5],[388,173,-16,0,ink]]:
      [[512,80,23,0,ink],[531,81,25,16,plum,14],
        [545,100,29,16,mulberry,13],[557,129,23,16,plum,13],
        [579,163,15,18,iris,14],[602,200,7,15,mulberry,10],
        [620,236,-8,10,violet,6],[628,280,-20,0,ink]],7)
  }
  // A mass of hair behind the chair pose, with split, turned ends.
  line([[473,78,-13,0,raven],[486,137,-46,43,midnight,66],
    [499,193,-77,53,ink,87],[516,249,-89,56,iris,98],
    [518,305,-86,54,midnight,93],[522,352,-69,41,iris,74],
    [520,390,-56,25,ink,44],[505,424,-45,0,midnight]],11)
  for(const i of [-1,0,1]){
    const k=i*12
    line([[530+k,120,-36,0,ink],[555+k,157,-33,27,plum,24],
      [590+k,222,-34,20,iris,20],[591+k,298,-28,22,plum,18],
      [561+k,354,-24,18,iris,25],[512+k*1.63,402,-32,16,midnight,19],
      [510+k*1.36,436-18*i,-26,13,plum,14],[520+k,462-25*i,-25,11,iris,8],
      [516+k,486-27*i,-31,8,midnight,7],[499+k,499-25*i,-33,5,plum,4],
      [474+k,497-24*i,-35,0,violet]],7)
  }

  for(const path of [
    [[504,87,34,0,ink],[500,68,44,4,violet],[477,76,44,5,plum],
      [458,102,43,5,violet],[445,122,41,4,mulberry],[419,148,23,4,violet],[398,158,-5,0,ink]],
    [[538,88,17,0,ink],[560,142,27,6,mulberry],[583,188,27,6,iris],
      [606,247,-2,5,violet],[600,305,-10,4,iris],[575,362,-5,0,mulberry]],
    [[510,73,-24,0,ink],[479,109,-86,12,plum],[459,158,-121,14,iris],
      [475,207,-139,12,midnight],[493,264,-148,16,plum],
      [536,330,-130,13,iris],[545,380,-93,0,mulberry]],
    [[555,113,-34,0,ink],[581,161,-74,10,mulberry],[606,235,-91,12,iris],
      [592,301,-111,15,plum],[551,380,-102,8,iris],
      [538,418,-79,6,midnight],[563,438,-54,0,violet]]
  ])line(path,5)

  line([[564,120,-19,0,raven],[592,180,-32,11,plum],
    [618,234,-33,7,violet],[619,294,-25,7,iris],[599,343,-19,6,mulberry],
    [566,386,-22,4,iris],[541,408,-35,0,midnight]],5)

  // Bare shoulders meet the wrap. The brighter ribs follow the
  // changing direction of the satin from underarm to waist.
  const trunk=[[vertex(q(371,389,-22),fold)]]
  for(const [i,[x,y,z,w,d,c]] of [[377,356,-13,48,48,fold],
    [400,319,-6,55,47,velvet],[415,290,0,59,48,rose],[429,267,3,70,59,velvet],
    [441,244,3,81,65,ruby],[452,222,1,85,58,rose],[463,208,0,84,55,skin],
    [468,185,-2,80,45,blush],[475,170,-1,52,29,skin],[481,163,0,22,23,mauve],
    [491,143,3,19,18,shade]].entries()){
    trunk.push(ring(14,(a,j)=>{
      const u=sin(a),f=cos(a),b=i<6?sin(6*a+.5*i):0
      return vertex(q(x+(w+5*b)*u,y+w*.46*u+3*b,z+(d+5*b)*f),c,
        .65+.26*f-.16*u+.34*b+.14*sin(j*2.7+i))
    }))
  }
  trunk.push([vertex(q(498,125,5),shade)])
  loft(trunk)
  for(const path of [
    [[366,191,-15,0,fold],[386,181,12,14,rose,16],[404,191,44,11,satin,20],
      [436,221,63,12,rose,17],[456,254,65,9,velvet,20],[469,275,40,0,fold]],
    [[521,218,-20,0,fold],[515,226,24,15,velvet,17],[494,235,53,11,satin,17],
      [458,252,73,12,rose,19],[421,278,61,12,ruby,18],[390,301,32,0,fold]],
  ])line(path)

  // A folded sash around the waist. One tail falls straight down,
  // the other slips over the knee before turning back at the hip.
  const belt=[[vertex(q(402,318,-1),fold)]]
  for(const [i,[h,r,c]] of [[18,57,fold],[13,64,rose],[7,67,ruby],
    [0,63,fold],[-8,65,ruby],[-15,66,rose],[-19,58,fold]].entries()){
    belt.push(ring(13,a=>{
      const f=cos(a),u=sin(a)
      return vertex(q(411-h*.53+r*u,300+h+34*u+3*sin(4*a+i*.44),r*.95*f),
        c,.81+.23*f-.13*u+.29*cos(6*a+.44*i))
    }))
  }
  belt.push([vertex(q(420,270,-3),fold)])
  loft(belt)
  line([[419,303,41,0,fold],[433,316,56,10,ruby,17],[413,357,105,13,rose,19],
    [373,402,119,10,satin,20],[315,450,80,11,rose,13],[266,442,46,0,fold]])
  line([[435,309,43,0,fold],[430,339,67,13,satin,17],[433,391,69,11,rose,24],
    [421,438,62,10,velvet,19],[395,505,70,12,ruby,32],
    [352,554,82,7,rose,18],[333,586,86,0,fold]],8)
  line([[432,304,49,0,fold],[437,331,77,9,ruby,11],[435,382,86,11,satin,14],
    [439,403,92,8,rose,18],[420,420,93,0,silk]],6)

  for(const [x,y,z] of [[431,189,-12],[530,215,0]]){
    line([[x-14,y+41,z-3,0,shade],[x-7,y+17,z,30,skin,32],
      [x,y,z,33,skin,31],[x+3,y-16,z,23,blush,24],
      [x+8,y-27,z-3,0,skin]],9,soft)
  }

  // The flared cuffs double back inside the opening.
  for(const far of [true,false]){
    function point(x,y,z){
      return far?q(x+.43*(205-y),y,z):q(x+.38*(306-y),y,z+.22*(306-y))
    }
    const start=far?point(430,207,-19):point(496,229,-51)
    const sleeve=[[vertex(start,fold)]]
    const path=far?[[403,202,-11,29,37,rose],[376,204,-6,38,41,velvet],
      [359,206,1,45,46,ruby],[346,207,3,44,45,fold],[335,209,5,55,51,rose],
      [317,210,10,67,53,satin],[308,211,16,74,52,rose],[294,211,16,76,52,ruby],
      [295,211,16,69,45,fold],[314,211,16,51,31,velvet]]:
      [[495,227,-29,38,35,rose],[501,242,-8,47,41,ruby],[504,266,6,58,44,velvet],
        [508,282,18,63,43,satin],[511,297,32,74,50,velvet],[512,306,43,84,50,rose],
        [510,313,55,89,44,ruby],[506,315,67,93,39,satin],
        [506,315,66,86,31,fold],[506,315,47,66,26,velvet]]
    for(const [i,[x,y,z,h,w,c]] of path.entries()){
      sleeve.push(ring(11,(a,j)=>{
        const u=sin(a),f=cos(a),b=cos(5*a+.42*i)
        const Y=y-(h+4*b)*u,r=(w+5*b)*f
        const p=far?point(x,Y,z+r):point(x+r,Y,z)
        return vertex(p,c,.7+.32*b+.26*u+.18*sin(2.66*j-i*.37))
      }))
    }
    sleeve.push([vertex(far?point(332,211,11):point(506,305,26),fold)])
    loft(sleeve)
  }

  // A crease runs from the crook of the elbow down to the
  // deepest point of the near sleeve, in front of the cuff lining.
  line([[540,231,43,0,fold],[536,258,83,11,rose,13],
    [523,280,84,14,satin,21],[509,311,77,15,rose,30],
    [494,352,64,12,ruby,21],[479,380,54,7,rose,13],[470,404,38,0,fold]],8)

  // Palm against the cheek and the other hand pinching a chain.
  line([[526,299,18,0,mauve],[522,258,60,18,mauve],[519,234,91,16,skin],
    [513,193,90,12,blush],[510,176,88,11,skin],[526,166,76,17,skin],
    [539,161,62,14,blush],[546,148,47,0,skin]],8,soft)
  line([[326,223,-7,0,mauve],[318,187,0,19,skin],[310,131,16,16,blush],
    [300,91,24,12,skin],[291,72,28,15,skin],[268,64,28,16,blush],
    [248,67,35,12,skin],[238,71,37,0,blush]],8,soft)
  for(let i=0;i<4;i++){
    line([[528+i*4,169,61,0,skin],[532+i*5,157+i*3,69,6,blush],
      [533+i*6,146+i*2,63,5.8,skin],[527+i*6,141+i*2,53,5,blush],
      [523+i*6,145+i*2,45,0,mauve]],5,soft)
    line([[270-i*6,62,30,0,mauve],[255-i*7,58+i*2,34,7,blush],
      [247-i*7,64+i*2,40,6,skin],[246-i*9,74,45-i*3,5.6,blush],
      [251-i*14,i===3?78:90,46-i*2,0,skin]],5,soft)
  }
  line([[288,76,24,0,skin],[268,77,43,8,skin],[257,77,49,7,blush],
    [250,82,49,5.6,skin],[246,87,45,0,mauve]],6,soft)
  line([[250,73,45,0,brass],[250,81,46,2.5,gilt],[250,151,46,2,brass],
    [250,158,46,4,gilt],[250,165,46,0,brass]],5)
  for(let i=0;i<6;i++){
    const y=92+i*11
    line([[250,y-5,46,0,brass],[250,y,46,3.6,gilt],[250,y+5,46,0,cream]],4)
  }
  const pendant=[[vertex(q(250,197,46),topaz)]]
  for(const [i,[y,r,c]] of [[193,7,amber],[185,12,fire],[176,11,lemon],
    [166,6,topaz],[159,3,gilt]].entries()){
    pendant.push(ring(9,(a,j)=>{
      const t=a+i*.37
      return vertex(q(250+r*sin(t),y,46+r*cos(t)),j%3===i%3?cream:c,
        .93+.38*sin(j*2.16+i*1.7))
    }))
  }
  pendant.push([vertex(q(250,154,46),brass)])
  loft(pendant)
  // Loose trousers. Each turned hem flares into a hollow bell.
  for(const near of [false,true]){
    const x=near?179:133,y=near?527:406,z=near?109:-80
    const l=near?1:.785
    const leg=(h,w,d)=>q(x+l*(.33*h+w),y+l*(-h+.42*w-.42*d),z+d*l-h*.085)
    const trouser=[[vertex(leg(48,0,0),raven)]]
    for(const [i,[h,w,d,c]] of [[30,50,57,ink],[5,69,65,raven],[0,75,69,damson],
      [6,78,73,mulberry],[22,75,72,iris],[65,65,66,midnight],
      [119,57,63,plum],[157,55,60,iris],[188,56,56,plum],
      [214,49,47,iris],[231,33,34,damson],[238,22,27,mulberry]].entries()){
      trouser.push(ring(14,(a,j)=>{
        const u=sin(a),f=cos(a),g=cos(5*a+.44*sin(i*.82))
        const b=g*(i<3||i>9?4:8)
        return vertex(leg(h,u*(w+b),f*(d+b)),c,
          .72+.19*f-.22*u+.56*g+.14*sin(j*2.73+i),(j===13||j===10)&&i>2?.017*(.5+.5*sin(.79*i)):0)
      }))
    }
    trouser.push([vertex(leg(245,0,0),plum)])
    loft(trouser)
    line(near?[[231,338,85,0,ink],[258,342,85,54,iris,54],
      [286,365,70,61,midnight,67],[325,382,56,67,midnight,68],
      [369,372,36,57,iris,54],[411,346,21,35,rose,47],[427,316,4,0,fold]]:
      [[167,253,-100,0,ink],[195,264,-93,47,plum,47],
        [241,282,-79,55,iris,56],[299,330,-54,65,midnight,63],
        [323,358,-46,78,plum,72],[359,363,-21,65,iris,66],[405,321,2,0,velvet]],11,(p,n,c,i,j)=>
        vertex(p,c,.61+.19*n.z-.26*n.x+.26*n.y+.29*cos(j*2.83+i*.2)))
    // Bare foot, gold heel and a curled sole. The rear slipper hangs
    // higher while the front sole is cut flat beneath the toes.
    const X=near?89:53,Z=near?141:-49,lift=near?0:136
    const point=(u,h,d)=>{
      const z=Z-.53*u+.861*d
      return q(X+.861*u+.53*d,605+.147*z-lift-h,z)
    }
    const sole=[[vertex(point(-34,5,9),gilt)]]
    for(const [i,[u,h,d,r]] of [[-30,3,7,17],[-19,3,5,28],
      [0,4,0,33],[23,9,-4,29],[44,30,-5,22],[70,51,-6,24],[82,57,-7,17]].entries()){
      sole.push(ring(8,(a,j)=>{
        const k=sin(a)
        return vertex(point(u,h-(h===3&&k>.65?3:3*k),d+r*cos(a)),j===1?cream:
          i<2||k<-.1?gilt:k<.1?brass:amber,.89+.28*cos(a))
      }))
    }
    sole.push([vertex(point(89,59,-8),gilt)])
    loft(sole)
    sweep([[point(67,13,-7),0,brass],[point(67,15,-7),5,gilt],
      [point(73,42,-7),5,brass],[point(77,54,-7),9,gilt],
      [point(80,60,-7),0,brass]],6,face,gloss)
    const foot=[[4,15,3,0,mauve],[15,25,-2,24,skin,21],[35,40,-6,25,skin,24],
      [62,60,-5,24,blush,23],[near?65:70,81,near?-1:3,21,skin,18],[near?74:89,106,near?3:18,20,skin,21],
      [near?90:114,134,near?14:27,18,mauve,21],[near?108:127,154,38,0,mauve]]
    sweep(foot.map(([u,h,d,r,c,w])=>[point(u,h,d),r,c,w]),8,face,soft)
    for(let j=0;j<4;j++){
      const b=j*13-16
      sweep([[point(-30+j*3,8,b+7),0,mauve],[point(-24+j*2,13,b+7),7,skin],
        [point(-11+j*2,17,b+4),9,blush],[point(18,24,b*.65),0,mauve]],6,face,soft)
    }
    // Tufts of cream marabou over the vamp.
    const strap=[[vertex(point(6,12,-33),shade)]]
    for(const [i,[d,r]] of [[-28,14],[-17,19],[-2,20],[13,21],[28,17],[35,11]].entries()){
      strap.push(ring(10,(a,j)=>{
        const b=r+6*cos(4.91*i+j*3.02)
        const f=sin(a),u=cos(a)
        return vertex(point(8+.05*d+b*u,42-.012*d*d+b*f,d),i%2?pearl:shell,
          .72+.23*f-.16*u+.17*cos(i*3.3+j))
      }))
    }
    strap.push([vertex(point(9,17,42),shade)])
    loft(strap)
  }
  line([[412,310,5,0,fold],[393,322,57,19,velvet,30],[362,324,121,14,ruby,28],
    [321,314,99,13,satin,27],[287,286,34,9,rose,22],[235,255,-60,0,fold]],8)
  line([[431,311,44,0,fold],[408,312,48,10,ruby,12],[377,300,35,11,satin,13],
    [350,292,20,10,rose,17],[312,293,-27,0,fold]],7)
  line([[401,313,54,0,fold],[375,332,125,10,rose,17],
    [347,337,129,11,ruby,16],[314,329,134,8,satin,11],
    [293,306,101,0,velvet]],6)
  return finish(.771325,1,.638081)
}
