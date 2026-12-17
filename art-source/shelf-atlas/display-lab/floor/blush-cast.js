// Blush, Gallery 749. A countess of rose quartz pinches a thread
// of sand between two fingers. The crystal comb fans out behind her.
import {v,ring,front,up,sculpt} from './cast-loft.js'

const {sin,cos,max,abs}=Math
const rose=0xd9889a,petal=0xf6b8c7,bloom=0xffdfdf,glass=0xffedef,claret=0x73354b
const ruby=0xb2576f,wine=0x692036,pink=0xe483a3,shine=0xfffbf4,sand=0xea87aa
const lace=0xcfbcb8,pearl=0xf0e2d9,satin=0xb5a09f,silk=0x948288,fall=0x776268
const gold=0xe1b471,honey=0xffdc98,brass=0xa47139,tan=0x775439

export function blushCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,634-y,z).applyAxisAngle(up,.086)
  const gleam=(p,n,c)=>vertex(p,c,.67+.26*n.y-.25*n.x+.24*n.z,
    .55*max(0,-.5*n.x+.58*n.y+.65*n.z)**14)
  const thread=(rows,n=6,u=front)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,u,gleam)
  function spindle(rows,n=10){
    loft(rows.map(([x,y,z,w,d,c,k=0,t=0])=>w?ring(n,a=>{
      const N=v(sin(a),t,cos(a)).normalize()
      return gleam(q(x+w*sin(a),y+k*sin(a),z+d*cos(a)),N,c)
    }):[vertex(q(x,y,z),c)]))
  }

  // Two layers of satin fall from the belt. Gather the folds on
  // alternating sides of the train, keeping the gold selvages narrow.
  function cloth(rows){
    const edge=[[-1,1,brass],[-.95,3,pearl],[-.64,6,lace],[-.38,0,silk],
      [-.11,4,lace],[.23,8,pearl],[.52,1,silk],[.94,4,lace],[1,1,gold],
      [.99,-6,silk],[.61,-3,satin],[.31,-7,fall],[-.26,-5,satin],[-.62,-8,silk],[-1,-6,fall]]
    loft(rows.map(([x,y,z,w,k=0,t=0])=>w?edge.map(([u,d,c],j)=>
      vertex(q(x+w*u,y+k*u,z+d+t*u+(z<0?u*u*(y>390?24:y<299?5:11):0)),c,.91-.12*u+.11*sin(7*u+y*.028))):
      [vertex(q(x,y,z),satin)]))
  }
  cloth([[287,516,-32,0],[286,505,-31,77,4,-2],[293,443,-32,61,-9,-7],
    [302,376,-41,61,-6,-7],[307,324,-43,57,2,-5],
    [313,281,-27,33,1,-3],[315,257,-15,19],[315,246,-11,0]])
  for(const s of [-1,1]){
    const x=294+s*7,z=-16*s
    spindle([[x+8,634,21+z,0,0,tan],[x+8,634,21+z,1.8,3,brass],
      [x+6,619,18+z,7,11,gold],[x+4,613,14+z,9,12,honey],
      [x+3,610,10+z,10,12,satin],[x,585,5+z,11,13,lace],
      [x+1,567,2+z,8,11,fall],[x,543,z,11,13,satin],
      [x-1,507,z-3,16,16,silk],[x-3,477,z-5,0,0,fall]],8)
    for(const k of [-1,1]){
      thread([[x+8*k,577,z,0,ruby],[x+9*k,575,z+10,2.1,rose],
        [x,565,z+15,2.4,bloom],[x-8*k,557,z+11,2.5,petal],
        [x-8*k,553,z,0,ruby]],4)
    }
  }

  // Shift the weight from hip to hip, bringing one knee forward
  // between the front and back panels.
  spindle([[288,519,-3,0,0,claret],[288,496,-4,19,24,rose],
    [289,462,-6,25,22,pink],[294,422,-2,21,25,rose],
    [305,365,0,44,31,rose],[309,334,0,54,34,petal,2,.14],
    [309,305,0,49,30,rose,2,.26],[314,277,0,30,23,petal],
    [316,257,0,18,18,rose],[315,241,0,21,19,rose],
    [311,217,0,32,26,petal],[307,200,0,40,30,pink,-5,.22],
    [304,180,-1,46,20,rose,-10,.4],[304,164,-2,0,0,ruby]],12)
  cloth([[304,524,40,0],[303,521,40,38,-1,1],[306,465,37,32,3,5],
    [311,414,35,29,-1,2],[319,345,38,24,3,-1],[320,297,30,22,-2,-3],
    [317,257,15,16,-2,-2],[315,238,11,0]])
  spindle([[318,262,16,0,0,silk],[318,253,13,11,8,satin],
    [323,227,20,10,9,lace],[323,208,24,12,10,satin],
    [317,185,15,16,15,lace],[315,172,11,0,0,fall]],7)

  // Buckled brass cinch with twin leaves on both ends.
  spindle([[315,266,1,0,0,tan],[315,263,1,25,28,tan],
    [315,261,1,27,29,honey],[315,254,1,27,29,gold],
    [315,251,1,25,29,brass],[315,249,1,0,0,tan]],12)
  for(const s of [-1,1])for(const k of [-1,1]){
    thread([[315+18*s,257+k,1,0,tan],[315+24*s,257,1,2.5,brass],
      [315+31*s,257+k*3,2,3,gold],[315+35*s,257+k*8,1,4,honey],
      [315+36*s,257+k*12,0,0,tan]],5)
  }

  // Bare crystal arms. Both hands are posed, down to the four
  // tapered fingertips splayed across the hip and over the sand.
  thread([[289,181,0,0,ruby],[264,194,2,13,petal],[239,212,9,10,rose],
    [208,236,20,10,petal],[201,244,24,9,rose],
    [222,263,32,9.5,pink],[250,284,40,7,petal],[263,285,45,0,rose]],8)
  thread([[243,282,39,0,ruby],[253,287,42,6,rose,7],[265,283,45,6,petal,9],
    [275,277,46,6,pink,11],[286,276,45,0,rose]],7)
  for(let i=0;i<4;i++){
    const y=269+i*6,x=293+(i===1?6:i===2?4:0)-i
    thread([[264,y+5,43,0,ruby],[276,y+1,47,3,petal],[x,y+2,48,2.6,rose],
      [x+6,y+7,47,2,bloom],[x+11,y+11,43,0,petal]],5)
  }
  thread([[320,181,-3,0,ruby],[344,177,-6,11,petal],[367,162,-8,10,rose],
    [397,147,-7,10,petal],[416,123,-6,9.5,pink],[436,96,-3,7,petal],
    [447,90,1,0,rose]],8)
  thread([[431,102,-6,0,rose],[441,94,-2,6,rose,7],[452,97,-1,7,petal,9],
    [465,103,-3,6,pink,7],[474,107,-4,0,rose]],7)
  for(let i=0;i<3;i++){
    const x=463+10*i,z=4-i*6
    thread([[446+i,97,1-i,0,rose],[460,101-i,1-i*3,4,petal],
      [x+6,110-i*2,z,3,rose],[x+11,123-i*5,z,2.6,bloom],
      [x+8,135-i*5,z,1.7,petal],[x+4,145-i*9,z,0,glass]],5)
  }
  thread([[441,91,0,0,rose],[448,101,6,5,bloom],[454,118,7,4,rose],
    [462,130,6,3,petal],[465,141,5,2,rose],[467,148,4,0,petal]],5)
  spindle([[466,361,4,0,0,pink],[466,358,4,31,19,rose],
    [466,354,4,26,17,sand],[466,336,4,4,4,petal],[466,330,4,2.4,2.4,pink],
    [467,146,4,1.9,1.9,sand],[467,137,4,2,2,rose],[467,134,3,0,0,rose]],9)

  // A scalloped satin cape folds into a tall collar.
  spindle([[304,173,0,0,0,claret],[304,160,0,12,12,gold],
    [304,144,1,10,12,rose],[303,132,2,0,0,petal]],8)
  const cape=[[vertex(q(303,194,-1),fall)]]
  for(const [y,w,d,c] of [[197,57,35,brass],[195,59,37,pearl],[175,50,28,satin],
    [166,21,18,lace],[163,16,17,silk],[154,16,16,pearl]]){
    cape.push(ring(16,a=>{
      const k=w/57
      return vertex(q(300+w*sin(a),y-k*(10*sin(a)-4*cos(3*a-.8)+1.6*sin(6*a)),d*cos(a)),
        c,.84+.22*cos(a)-.19*sin(a)+.14*sin(4*a))
    }))
  }
  cape.push([vertex(q(304,150,0),silk)])
  loft(cape)
  for(let i=0;i<3;i++){
    const x=312+i*3,y=164+i*10,z=18+i*7
    thread([[x-9,y+1,z-10,0,brass],[x-7,y+1,z+1,2,tan],
      [x,y,z+4,2,honey],[x+6,y-1,z,2,gold],[x+9,y-2,z-12,0,tan]],4)
  }

  // Nine clear points, each with a bright shoulder and dark
  // inclusions at the root. Fan them around the back of the head.
  const tips=[[224,154],[197,138],[171,111],[162,80],[172,44],
    [198,10],[240,4],[271,8],[295,19]]
  for(const [i,[x,y]] of tips.entries()){
    const root=q(284+i*.2,88-i,-13-i*.6),end=q(x,y,-22-12*sin(i*.6))
    const axis=end.clone().sub(root).normalize()
    const U=axis.clone().cross(front).normalize(),V=axis.clone().cross(U)
    const w=10+4*sin(i*.35)
    loft([[vertex(root,ruby)],...[[.19,.67,rose],[.51,.91,petal],[.82,.71,glass]].map(
      ([t,r,c],j)=>ring(6,(a,k)=>vertex(root.clone().lerp(end,t)
        .addScaledVector(U,w*r*cos(a)).addScaledVector(V,w*r*sin(a)),
        [ruby,claret,bloom,c,rose,shine][k],j===2?1.08:.91))),
      [vertex(end,shine)]])
  }

  // Star-cut red eyes are set just above the glossy surface.
  spindle([[313,150,16,0,0,rose],[309,144,12,14,20,petal,-1,-.6],
    [304,132,9,26,30,bloom,-4,-.4],[299,115,6,38,41,petal,-6,-.24],
    [297,94,4,44,46,rose,-7],[295,73,2,42,44,petal,-6,.27],
    [294,54,1,30,37,rose,-3,.46],[294,45,1,19,20,bloom,-2,.8],
    [291,39,0,0,0,petal]],17)
  for(const s of [-1,1]){
    const left=s<0
    const eye=(x,y,z)=>left?q(296+x,105+y-.26*x,49+z-.03*x):
      q(334+.52*x,94+y+.19*x,31+z-.96*x)
    loft([[vertex(eye(0,0,-23),ruby)],...[
      [16,21,-7,rose],[15,20,-1,rose],[14,19,1,ruby],[11,15,2,wine]
    ].map(([w,h,d,c])=>ring(12,a=>{
      const u=cos(a),t=sin(a)
      return vertex(eye(w*u,-h*t+(t>0?7*s*u:0),d),c,.93-.37*t)
    })),[vertex(eye(0,0,4),pink)]])
    loft([[vertex(eye(0,0,1),ruby)],ring(16,(a,i)=>{
      const r=i%2?1.75:i%4?8.5:13
      return vertex(eye(r*cos(a),-r*sin(a),4.6),i%2?glass:shine)
    }),[vertex(eye(0,0,6),shine)]])
  }
  thread([[290,47,-17,0,rose],[302,42,11,1.3,bloom],
    [311,53,32,1.2,glass],[316,79,44,1,bloom],
    [320,106,44,1.1,bloom],[321,122,37,0,rose]],4)
  thread([[270,61,23,0,rose],[266,71,36,2.5,glass],
    [261,82,33,2,bloom],[259,97,15,0,petal]],4,up)
  thread([[263,307,3,0,rose],[264,317,19,2.7,glass],
    [263,331,22,2.2,bloom],[266,352,8,0,rose]],4)
  thread([[306,137,31,0,rose],[311,135,38,1,wine],
    [318,132,37,1.2,claret],[325,131,31,0,ruby]],4)
  return finish(.50197,1,.18293)
}
