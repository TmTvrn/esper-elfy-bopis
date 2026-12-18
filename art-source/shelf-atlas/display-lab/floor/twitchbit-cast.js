// Twitchbit, Gallery 156. A pocket pet with a zigzag shell, spiral
// markings and tears caught on the lower rims of two enormous eyes.
import {v,ring,sculpt,front} from './cast-loft.js'

const {sin,cos,abs}=Math
const apricot=0xfda588,peach=0xffbb91,coral=0xe07565,cream=0xffdbad
const mint=0x8ddaac,leaf=0x469976,foam=0xa5e6b8,lilac=0xd090d6,grape=0xa365b1
const plum=0x3b203a,violet=0x6c4166,iris=0x583564,sugar=0xfff4ff
const pool=0x4879c4,tear=0x70bfff,glint=0xc1f8ff

export function twitchbitCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const shade=(p,n,c)=>vertex(p,c,.77-.19*n.x+.29*n.y+.23*n.z)

  // A continuous band wraps around the egg. Its raised and lowered
  // corners alternate, including around the base of the tail.
  loft([[vertex(v(0,26,-18),coral)],...[
    [52,108,95,apricot],[77,153,136,cream],[110,188,167,cream],
    [132,196,172,cream],[140,197,173,leaf],[168,207,181,mint],
    [176,208,182,cream],[214,210,181,peach],[251,196,168,apricot],
    [314,163,149,coral]
  ].map(([y,w,d,c],i)=>ring(24,(a,j)=>{
    const k=cos(12*a),hi=i>=3&&i<=6
    return vertex(v(w*sin(a),y+(hi?25*k:7*k),d*cos(a)-13),c,
      .8-.2*sin(a)+.1*cos(a)+.09*sin(j*4))
  })),[vertex(v(0,349,-5),apricot)]])
  sweep([[v(-94,178,-80),0,coral],[v(-54,161,-154),40,coral],
    [v(-41,183,-219),37,apricot],[v(37,185,-223),36,coral],
    [v(126,175,-194),42,peach],[v(191,171,-161),48,coral],
    [v(207,181,-155),54,grape],[v(225,192,-151),58,lilac],[v(268,219,-147),45,lilac],
    [v(314,228,-146),0,grape]],7,front,shade)

  // The upper half tips towards the larger droplet. The eyes, teeth
  // and ear markings are drawn in this same sloping local frame.
  const head=(x,y,z)=>v(x+.19*y,y-.19*x+385,z)
  loft([[vertex(head(0,-143,-3),coral)],...[
    [-119,166,141,coral],[-88,215,175,peach],[-22,237,194,cream],
    [35,226,183,peach],[89,197,142,apricot],[134,142,101,apricot],
    [155,76,67,peach]
  ].map(([y,w,d,c])=>ring(18,a=>vertex(head(w*sin(a),y,d*cos(a)),c,
    .87-.184*sin(a)+.17*cos(a)+y*.0009))),[vertex(head(0,163,0),peach)]])
  const mask=(x,y,d=0)=>head(x,y,199+d-.00178*x*x-.00267*(y+11)**2)

  // An open diamond curls inwards along each mint ear. A mitre at
  // each corner keeps the spiral legible without a printed texture.
  function spiral(at,side){
    const path=[[1.4,-1],[-1,-1],[-1,1],[.95,1],[.95,-.29],[-.25,-.29],[-.25,.35]]
    const normal=(i,j)=>[Math.sign(path[i][1]-path[j][1]),Math.sign(path[j][0]-path[i][0])]
    const cap=p=>[vertex(at(...p,.5),grape)]
    loft([cap(path[0]),...path.map(([x,y],i)=>{
      const [u,w]=i?normal(i-1,i):[0,0],[t,h]=i<path.length-1?normal(i,i+1):[0,0]
      return [[1,0],[1,1],[-1,1],[-1,0]].map(([s,d])=>vertex(
        at(x+.207*s*side*(u+t),y+.207*s*side*(w+h),d),d?lilac:grape))
    }),cap(path.at(-1))])
  }
  for(const s of [-1,1]){
    // The ribbon turns from a narrow green stalk into a heavy paddle
    // and then doubles over in a lilac fold.
    const ear=(x,y,z)=>head(s*x,y,z)
    loft([[vertex(ear(77,72,-29),leaf)],...[
      [109,118,-30,42,31,.02,leaf],[143,178,-25,47,41,.26,mint],
      [191,213,-21,49,44,.43,mint],[241,210,-19,65,53,.68,foam],
      [292,174,-20,76,53,.82,mint],[342,127,-17,93,56,.85,mint],
      [376,82,-12,100,54,.82,mint],[397,51,-6,101,52,.82,lilac],
      [426,13,-2,82,51,.82,lilac],[452,-21,4,57,37,.81,lilac],
      [468,-39,5,35,27,.89,grape]
    ].map(([x,y,z,w,d,k,c],i)=>ring(10,(a,j)=>{
      const u=cos(a)*s,t=sin(a),r=i===7&&j%3?mint:c
      return vertex(ear(x+k*w*u,y+(1-k*.38)*w*u,z+d*t),r,.79+.21*t+.14*u+.09*sin(i*2+j))
    })),[vertex(ear(472,-53,8),grape)]])
    spiral((x,y,d)=>ear(343+27*x+35*y,113-40*x+33*y,6+41*d-3*y),s)

    // Tapered cheek points cut a stepped outline below the ears.
    for(const [x,y,z,w,r] of [[178,21,33,98,51],[167,-35,74,86,46],[140,-71,112,70,41]]){
      sweep([[ear(x-58,y+19,z),0,coral],[ear(x,y,z),r,peach],
        [ear(x+w,y-55,z),0,cream]],6)
    }

    // Squared glassy eyes with a pair of reflections. Blue drops
    // cling to each cheek below a rim of violet.
    const eye=(x,y,d)=>mask(94*s+x,39+y,d)
    const outline=[[-1,-.53],[-.97,.41],[-.68,.75],[-.35,1],[.31,1],[.75,.73],
      [1,.39],[1,-.48],[.86,-.87],[.34,-1],[-.41,-1],[-.84,-.84]].toReversed()
    loft([[vertex(eye(0,0,-37),plum)],...[
      [75,86,-6,coral],[70,81,3,plum],[58,69,12,iris],[42,54,20,plum]
    ].map(([w,h,d,c],i)=>outline.map(([x,y])=>
      vertex(eye(x*w,y*h,d),y<-.47&&i>1?violet:c,.93-.23*x+.14*y))),
    [vertex(eye(0,0,23),iris)]])
    for(const [x,y,w,h,c] of [[-15,27,28,32,sugar],[19,-11,14,16,0xc18fd2]]){
      loft([[vertex(eye(x,y,3),iris)],outline.map(([u,b])=>vertex(eye(x+w*u+7*b,y+h*b,23),c)),[vertex(eye(x,y,25),c)]])
    }
    const cheek=(x,y,d)=>mask(124*s+x,-30+y,d)
    loft([[vertex(cheek(0,0,-42),coral)],...[
      [67,31,1,pool],[64,26,12,tear],[49,21,18,glint]
    ].map(([w,h,d,c])=>outline.map(([x,y])=>vertex(cheek(w*x,h*y,d),c,
      .83-.32*y+.14*x))),[vertex(cheek(0,0,22),tear)]])
    loft([[vertex(cheek(s*29,3,6),pool)],ring(6,t=>vertex(cheek(
      s*29+14*cos(t),3+15*sin(t),21),sugar)),[vertex(cheek(s*29,3,24),sugar)]])
    loft([[vertex(cheek(0,-27,-41),coral)],ring(8,t=>
      vertex(cheek(49*cos(t),-34+20*sin(t),2),0xf57e6d)),[vertex(cheek(0,-27,5),coral)]])

    // Small facets form the fists, held up to the trembling lip.
    const paw=(x,y,z)=>v(s*x,y,z)
    sweep([[paw(95,133,93),0,coral],[paw(94,169,128),36,coral],
      [paw(81,207,172),43,apricot],[paw(69,237,197),47,peach],
      [paw(62,262,199),33,apricot],[paw(55,280,196),0,peach]],8,front,shade)
    loft([[vertex(paw(99,0,63),coral)],...[
      [0,36,38,62,coral],[21,46,57,63,apricot],[47,42,47,49,peach],[77,28,30,28,coral]
    ].map(([y,w,d,z,c])=>ring(7,a=>vertex(paw(96+s*w*sin(a),y,z+d*cos(a)),c,
      .96+.19*cos(a)-.14*sin(a)))),[vertex(paw(89,101,8),coral)]])
  }
  for(const [x,r,h] of [[-6,43,251],[49,29,202]]){
    sweep([[head(x-14,109,1),0,grape],[head(x,153,9),r,lilac],
      [head(x+16,h-43,-4),r*.83,lilac],[head(x+33,h-25,-8),r*.48,lilac],
      [head(x+67,h,-18),0,grape]],7)
  }

  // An arched grimace with four interlocking ivory teeth.
  const lip=(x,y,d)=>mask(x,-70+y-.0025*x*x,d)
  loft([[vertex(lip(0,0,-37),coral)],...[
    [102,40,1,coral],[98,38,10,plum],[85,31,12,violet]
  ].map(([w,h,d,c])=>ring(12,t=>vertex(lip(w*cos(t),h*sin(t),d),c))),
  [vertex(lip(0,0,15),plum)]])
  for(const x of [-58,-19,19,58]){
    const h=abs(x)<30?23:18
    const enamel=[[-1,-.72],[-.67,-1],[.84,-1],[1,-.48],[1,.86],[.62,1],[-.85,1],[-1,.51]]
    loft([[vertex(lip(x,0,-4),plum)],enamel.map(([u,b])=>vertex(lip(x+20*u,h*b,17),violet)),
      enamel.map(([u,b])=>vertex(lip(x+14*u,h*.86*b,20),sugar)),[vertex(lip(x,1,21),cream)]])
  }

  // Short jets hold four crystal drops in midair. A dark blue waist
  // under each white cap catches the light against the shop window.
  for(const [x,y,z,u,h,d] of [[-150,-24,134,-290,-31,161],[-137,-35,111,-260,-119,164],
    [84,133,32,168,258,119],[122,111,28,215,201,123]]){
    const a=head(x,y,z),b=head(u,h,d)
    const via=t=>a.clone().lerp(b,t).add(v(0,34*sin(Math.PI*t),0))
    sweep([[a,0,pool],[via(.14),3,tear],[via(.38),3,glint],[via(.68),2,tear],
      [via(.77),8,pool],[via(.893),20,tear],[via(.98),22,glint],[via(1.061),19,tear],
      [via(1.126),10,pool],[via(1.15),0,tear]],6,front,shade)
  }
  return finish(1,.68718,.51521)
}
