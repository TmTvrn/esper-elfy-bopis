// Must, Gallery 778. The berry at the end of the spill is as large
// as the hand that pours it. The same warm pips show through the skin.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI,max,abs}=Math
const skin=0x492348,damson=0x38132a,rose=0xc90e35,wine=0x811135,
  cherry=0xfb1439,heart=0xff652b,ruby=0xd00d25,frost=0x6a4766,bloom=0x9588ad,
  pip=0x5d111e,oak=0x784022,twig=0x4e2114,cut=0xd18b42,
  velvet=0x68264b,fold=0x290f1b,plum=0x49152e,nap=0x9a547f,lining=0x35101d,
  wool=0x593931,clove=0x39201d,thread=0x956149,hide=0x793d2b,straw=0xcb8d63,
  sash=0xc7bd95,flax=0x969272,hemp=0x655e44,silk=0xffebc2,shadow=0x493c26,
  tin=0x73564c,pewter=0x988990,silver=0xe4dcde,night=0x1c0b16,
  green=0x737b2c,autumn=0xb36428,lime=0xb1b049,red=0x9a3021,glint=0xffebe3

export function mustCast(){
  const {vertex,sweep,loft,stitch,finish}=sculpt()
  const q=(x,y,z)=>v(x,625-y,z).applyAxisAngle(up,.404)
  const dry=(p,n,c,i,j)=>vertex(p,c,.77+.29*n.y-.22*n.x+.23*n.z+.14*sin(i*6.97+j*2.88))
  const line=(rows,n=6,u=front)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,u,dry)

  // Interior crimson, indigo bloom on top, a few facets catching
  // the key high at left. The bottom pip lights the opposite rim.
  function grape(x,y,z,w,h,d,n=9,m=6,lit=1){
    const rows=[[vertex(q(x,y+h,z),wine)]]
    for(let i=1;i<m;i++){
      const a=i*PI/m,t=-cos(a),r=sin(a)
      rows.push(ring(n,(b,j)=>{
        const u=r*sin(b),s=r*cos(b),flame=lit*max(0,.17*u-(w>100?.18:.53)*t+(w>100?.99:.84)*s)
        const c=flame>.98?cherry:flame>.94?rose:flame>.85?wine:
          t<-.31?damson:t>.63?frost:t>.14&&j%3?frost:skin
        const spec=max(0,.58*t-.43*u+.688*s)**20
        return vertex(q(x+w*u,y-h*t,z+d*s),c,
          .78+.25*t-.24*u+.12*s+.19*cos(a*21+b*9),.31*spec)
      }))
    }
    rows.push([vertex(q(x,y-h,z),bloom)])
    loft(rows)
  }
  function seed(x,y,z,w,h,s,k=0){
    line([[x+s*h*.61,y-h,z-4,0,pip],[x+s*h*.41,y-h*.42,z,2,wine,w*.47],
      [x,y,z+2,3,k?oak:pip,w*.84],[x,y+h*.39,z+3,3,k?cut:pip,w],
      [x-s*h*.08,y+h*.69,z+1,3,k?oak:damson,w*.66],
      [x-s*h*.14,y+h*.9,z-4,0,twig]],5)
  }

  // Wrap the double-sided velvet cape around three pleats on each side.
  // Turn the collar outward over the darker lining.
  const cloak=[]
  for(const [i,[x,y,z,w,d,a,c]] of [[239,555,0,193,90,1.14,plum],
    [239,545,0,195,91,1.13,velvet],[237,455,-3,168,83,1.18,plum],
    [236,342,-9,142,89,1.18,velvet],[236,281,-9,129,88,1.18,plum],
    [235,225,-7,115,76,.97,velvet],[231,201,-8,87,77,.74,plum],
    [231,173,-6,78,74,.56,velvet],[231,143,-5,91,81,.65,nap],
    [231,136,-5,89,80,.7,velvet]].entries()){
    const row=[]
    for(let j=0;j<42;j++){
      const inner=j>20,t=(inner?41-j:j)/20,b=a+t*(PI-a)*2
      const k=sin(15*PI*t+.08*i),f=i<3?12:6,r=f*k-(inner?14:0)
      const h=y+(i<3?(1-.22*i)*(-24*sin(PI*t)+23*(2*t-1)+11*k):
        i>6?20*cos(b)+7*k:3*k)
      const gain=(inner?.53:.83)+.24*k-.13*sin(b)+.082*cos(j*4.4+i)
      row.push(vertex(q(x+(w+r)*sin(b),h,z+(d+r+42*max(0,-cos(b))*(i<6?.81:.3))*cos(b)),inner?lining:
        j===0||j===20?velvet:c,gain))
    }
    cloak.push(row)
  }
  loft(cloak)
  for(const row of [cloak[0],cloak.at(-1)]){
    const edge=row.slice(0,21),back=row.slice(21).reverse()
    if(row===cloak[0])stitch(back,edge)
    else stitch(edge,back)
  }

  for(const side of [-1,1]){
    const left=side<0,x=left?156:307,z=left?45:-32
    // Cuffed pantaloons open over the knees. A low plait around the
    // sandal holds the three crossed bands over the exposed grape.
    const cloth=[[vertex(q(x,552,z),clove)]]
    for(const [i,[y,w,d,c,k]] of [[545,29,30,clove,1],[536,37,42,wool,2],
      [508,56,55,wool,4],[472,56,56,thread,-9],[445,51,51,wool,-14],
      [416,43,41,clove,1],[375,38,40,wool,1]].entries()){
      cloth.push(ring(14,(a,j)=>{
        const r=j%2?.86:1
        return vertex(q(x-side*i*3.6+r*w*sin(a),y+k*sin(a)-12*(i===4?cos(a):0),
          z-i*3.8+r*d*cos(a)),c,(j%2?.56:.91)-.21*sin(a)+.12*cos(a+i))
      }))
    }
    cloth.push([vertex(q(x-side*16,354,z-18),clove)])
    loft(cloth)
    if(left)grape(x-side*13,454,z+7,49,57,49,9,6,.96)
    grape(x,561,z,34,41,34,8,5,.83)
    const u=x+(left?-2:21),b=z+24
    grape(u,586,b,44,31,41,10,6,.71)
    const shoe=[[vertex(q(u,625,b),clove)]]
    for(const [i,[y,w,d,c]] of [[625,36,38,clove],[620,45,43,hide],
      [615,48,46,thread],[610,48,46,oak],[605,47,46,straw],[602,45,44,hide]].entries()){
      shoe.push(ring(12,(a,j)=>vertex(q(u+w*sin(a),y+(i>1?1.4*sin(a*4):0),b+d*cos(a)),
        c,.74+.19*cos(a)-.22*sin(a)+.15*cos(i*3+j*2.5))))
    }
    shoe.push([vertex(q(u,599,b),hide)])
    loft(shoe)
    for(const s of [-1,1])for(let j=0;j<2;j++){
      const H=585+j*12+(s>0?2:0)
      line([[u-39,H+16*s,b-10,0,clove],[u-42,H+13*s,b+4,5,thread],
        [u-32,H+10*s,b+28,5.2,hide],[u,H,b+44-j*2,5,straw],
        [u+30,H-10*s,b+30,5.5,thread],[u+42,H-13*s,b+8,5,hide],
        [u+37,H-15*s,b-8,0,clove]],5)
    }
  }

  // Two loose turns of cord around the cuffs, just above the shoe.
  for(const side of [-1,1]){
    const x=side<0?156:307,z=side<0?45:-32
    const cord=[[vertex(q(x,553,z),clove)]]
    for(const [i,[y,w,c]] of [[551,29,hide],[546,37,thread],[543,36,clove],[539,40,thread]].entries()){
      cord.push(ring(9,a=>vertex(q(x+w*sin(a),y+3*cos(a),z+w*cos(a)),
        c,.65+.15*cos(a)+.22*sin(a*4+i))))
    }
    cord.push([vertex(q(x,533,z),clove)])
    loft(cord)
  }

  // Berries at the shoulder, over the knee and under the sash.
  grape(234,350,1,109,83,85,11)
  grape(188,387,52,54,55,54,10)
  grape(264,291,15,107,112,100,16,10)
  seed(289,277,111,10,21,-.22)
  seed(309,269,103,8,20,-.45)
  grape(239,192,-5,55,49,53)
  for(const [x,y,z,w] of [[150,203,11,47],[323,194,-5,36],[354,230,0,38]]){
    grape(x,y,z,w,w,w)
  }
  // Roll each sleeve back around the arm.
  for(const s of [-1,1]){
    const x=s<0?102:381,y=s<0?265:226,z=s<0?39:24
    const cuff=[[vertex(q(x-31*s,y-32,z-58),fold)]]
    for(const [i,[d,w,h,c]] of [[-33,55,58,plum],[-11,61,70,velvet],
      [7,62,78,plum],[15,60,76,nap],[18,50,65,velvet],[-8,43,51,fold]].entries()){
      cuff.push(ring(12,a=>vertex(q(x+w*cos(a),y-h*sin(a)+16,z+d-26*sin(a)),
        c,.65+.38*sin(a)-.22*cos(a)+.09*sin(i*3.2+a))))
    }
    cuff.push([vertex(q(x,y,z-20),fold)])
    loft(cuff)
  }
  grape(99,264,66,46,46,44,10)
  grape(142,312,84,35,33,35)
  grape(181,313,102,23,19,21)
  grape(167,339,98,18,17,17)
  grape(380,196,47,39,43,37)
  grape(382,140,66,29,29,29)
  grape(412,149,72,23,23,23)
  grape(388,170,90,23,25,23)

  // The rolled velvet edge falls across both shoulders.
  line([[123,202,-24,0,plum],[145,158,-18,18,velvet,23],
    [164,147,8,16,nap,21],[191,156,31,16,velvet,20],
    [208,179,47,14,plum,18],[196,218,58,13,velvet,20],
    [164,254,67,12,plum,17],[137,278,61,11,velvet,16],[104,308,53,0,fold]],8)
  line([[295,180,-15,0,fold],[302,146,-11,18,velvet,21],
    [317,140,13,16,nap,17],[313,164,33,18,plum,17],
    [319,198,46,14,velvet,19],[344,227,61,14,plum,15],
    [367,253,67,13,velvet,13],[363,289,34,0,fold]],8)

  // Three folded bands meet in the hanging knot on the right hip.
  const belt=[[vertex(q(255,324,9),shadow)]]
  for(const [i,[y,w,d,a,k,c]] of [[351,106,107,-14,13,hemp],
    [345,114,111,-14,14,flax],[337,114,108,-12,13,hemp],
    [335,119,112,-13,12,sash],[323,120,117,-8,12,flax],
    [309,119,113,-3,11,silk],[307,116,110,-3,11,hemp],
    [304,117,113,-2,11,sash],[293,113,111,6,10,flax],
    [287,109,108,6,10,silk],[292,98,92,6,10,shadow]].entries()){
    belt.push(ring(16,(b,j)=>vertex(q(254+(w-18*max(0,-cos(b)))*sin(b),y+a*sin(b)+k*cos(b)+4*sin(3*b-.5),
      10+(d-45*max(0,-cos(b)))*cos(b)),c,.69+.25*cos(b)-.19*sin(b)+.1*sin(i*1.4+j*2))))
  }
  belt.push([vertex(q(255,299,7),hemp)])
  loft(belt)
  for(let j=0;j<2;j++){
    const x=345+16*j,z=80+j*8,y=444-j*34
    line([[350+j,308,57,0,hemp],[348,322,73,10,flax,16],
      [x,347,z,8,sash,12],[x+1,380,z+4,9,flax,14],
      [x+1,y-8,z+11,10,sash,19],[x+1,y,z+11,4,hemp,18],
      [x+1,y+5,z+11,0,flax]],7)
  }

  // Antique silver links alternate edge-on and face-on. The clasp
  // is a smaller echo of the vine leaf above Must's left temple.
  const collar=[[172,166,34],[185,177,53],[204,186,62],[226,191,67],
    [248,192,71],[272,190,71],[295,185,68],[311,179,60],[322,165,44]]
  for(let i=0;i<collar.length-1;i++){
    const A=q(...collar[i]),B=q(...collar[i+1]),center=A.clone().lerp(B,.5)
    const u=B.clone().sub(A).normalize(),w=u.clone().cross(up).normalize()
    const t=w.clone().cross(u).applyAxisAngle(u,i%2?.93:-.22)
    const n=u.clone().cross(t).normalize()
    loft(ring(8,a=>ring(4,b=>{
      const p=center.clone().addScaledVector(u,(16+3*cos(b))*cos(a))
        .addScaledVector(t,(8+3*cos(b))*sin(a)).addScaledVector(n,-3*sin(b))
      return vertex(p,sin(b)>.8?silver:cos(b)>.5?pewter:tin,.78+.25*sin(a))
    })),true)
  }
  const star=(w,d,c)=>ring(16,(a,i)=>{
    const r=w*(i%2?.54:1)
    return vertex(q(283+r*17*cos(a),185-r*22*sin(a),70+d),c,.83+.18*cos(a)+.24*sin(a))
  })
  loft([[vertex(q(283,185,39),tin)],star(1,4,pewter),
    star(.89,10,silver),star(.46,13,tin),[vertex(q(283,185,89),silver)]])

  // Tilt the entire eye socket into the skin. Shape the lower lid in
  // a broad curve, leaving the upper edge almost straight.
  grape(229,95,1,78,69,67,17,11,.965)
  for(const s of [-1,1]){
    const near=s<0,x=near?211:265,y=near?85:63,z=near?64:54
    const eye=(u,t,d)=>q(x+u,y-t-(near?.43:.27)*u,z+d-(near?-.22:.51)*u+.34*t)
    const socket=[[vertex(eye(0,1,-30),night)]]
    for(const [r,d,c] of [[1.14,-10,skin],[1,1,frost],[.94,4,rose],
      [.83,4.5,night],[.7,5,ruby],[.47,5.7,cherry]]){
      socket.push(ring(12,a=>vertex(eye((near?26:20)*r*cos(a),
        (sin(a)<0?17:8)*r*sin(a),d),c,.81-.31*sin(a)-.16*cos(a))))
    }
    socket.push([vertex(eye(0,-4,7),heart)])
    loft(socket)
    const pupil=[[vertex(eye(2,0,-4),night)]]
    for(const [w,d,c] of [[9,6,pip],[7,9,oak],[4,10,night]]){
      pupil.push(ring(7,a=>vertex(eye(2+w*cos(a),w*sin(a),d),c,.9-.4*sin(a))))
    }
    pupil.push([vertex(eye(2,0,11),night)])
    loft(pupil)
    sweep([[eye(-5,1,4),0,oak],[eye(-2,3,11),2.3,glint],[eye(1,5,9),0,rose]],5)
  }
  line([[220,128,52,0,damson],[231,124,63,3,ruby],[242,119,66,3,night],
    [258,107,62,4,night],[274,100,52,4.2,night],[287,96,43,3,rose],[293,98,28,0,skin]],6)
  line([[226,120,52,0,ruby],[231,129,62,1.7,wine],[239,133,57,1.3,cherry],
    [236,143,48,1.2,rose],[238,150,36,0,skin]],4)

  // Cut stem, curled tendril and one lobed autumn leaf.
  line([[215,67,-1,0,twig],[206,45,3,13,oak],[195,36,6,10,twig],
    [180,23,7,6,oak],[170,15,9,9,cut],[168,13,9,7,twig],[166,12,9,0,twig]],8)
  line([[210,44,-8,0,twig],[191,39,5,6,oak],[156,59,17,4,twig],
    [151,69,19,3,oak],[161,81,22,3,cut],[151,89,26,2.5,oak],
    [140,85,25,2.5,twig],[140,81,25,0,cut]],6)
  line([[188,41,5,0,oak],[161,35,17,3,twig],[141,47,23,3.4,cut],
    [124,60,25,0,oak]],5)
  const blade=[[vertex(q(141,42,12),green)]]
  for(const [k,d] of [[1,19],[.56,26],[.26,28]]){
    blade.push(ring(18,(a,i)=>{
      const r=k*(i%2?.73:1)
      return vertex(q(139+21*r*cos(a)+17*r*sin(a),43-21*r*sin(a),d+4*sin(4*a)),
        i%2?green:k===1?lime:i%3?autumn:red,.83+.19*cos(4*a))
    }))
  }
  blade.push([vertex(q(138,42,31),red)])
  loft(blade)

  // Hold the beads of juice together with a continuous glass thread.
  const drops=[[402,124,63,2],[416,110,58,3],[425,104,53,4],
    [438,99,44,5],[455,93,34,8],[482,87,12,12],[519,86,-23,17],[572,94,-68,27]]
  line([[387,137,69,0,ruby],...drops.slice(0,-1).map(([x,y,z])=>[x,y,z,1.3,rose]),
    [573,94,-69,0,pip]],4)
  for(const [x,y,z,r] of drops.slice(1)){
    const n=r>15?12:r>6?8:6
    const ball=[[vertex(q(x,y+r,z),cherry)]]
    for(const [k,t,c] of [[.75,.66,rose],[1,0,wine],[.8,-.59,pip],[.52,-.84,rose]]){
      ball.push(ring(n,(a,j)=>{
        const u=k*sin(a),s=k*cos(a)
        return vertex(q(x+r*u,y+r*t,z+r*s),j===n-1&&t<-.8?glint:
          j===0&&t>-.1?rose:c,.9-.25*u-.17*t,.34*max(0,-.63*t-.44*u+.57*s)**9)
      }))
    }
    ball.push([vertex(q(x,y-r,z),frost)])
    loft(ball)
    if(r>13)seed(x,y,z+r*.91,r*.29,r*.68,.23,1)
  }
  return finish(.80868,1,.41102)
}
