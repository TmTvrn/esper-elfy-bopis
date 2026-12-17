// Puddle, Gallery 753. The yellow slicker blows open over a low
// bowl of water. Three leaves and the ascending drops mark the ripples.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI,max,abs}=Math
const deep=0x26384e,pond=0x486075,steel=0x73869c,mist=0xafcbd0,
  glass=0x8fd8e2,foam=0xc9ffff,spray=0xeaffff,white=0xfffdfc,
  surf=0x65b5c6,sea=0x36768c,ice=0x9ed1e8,drop=0x94adca,cloud=0xc9d6e0,
  oil=0x985200,amber=0xe59500,gold=0xffbc00,lemon=0xffde00,sun=0xfff376,
  leather=0x362120,cord=0x28191e,black=0x18131c,wood=0x75402a,
  grain=0xdb9554,bronze=0xb4805c,plum=0x923916,orange=0xf68218

export function puddleCast(){
  const {vertex,loft,stitch,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,569-y,z).applyAxisAngle(up,.168)
  const gloss=n=>max(0,-.52*n.x+.62*n.y+.58*n.z)**14
  const wet=(p,n,c,i,j)=>vertex(p,c,.72+.19*n.y-.23*n.x+.18*n.z+.13*cos(i*5.91+j*2.74),
    .62*gloss(n))
  const dry=(p,n,c)=>vertex(p,c,.81+.27*n.y-.27*n.x+.16*n.z)
  const line=(rows,n=6,u=front,paint=wet)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,u,paint)
  function lathe(rows,n=10,paint=wet){
    loft(rows.map(([x,y,z,w,d,c,k=0,t=0],i)=>w?ring(n,(a,j)=>
      paint(q(x+w*sin(a),y+k*sin(a),z+d*cos(a)),v(sin(a),t,cos(a)).normalize(),c,i,j)):
      [vertex(q(x,y,z),c)]))
  }
  function bead(x,y,z,r,n=6){
    lathe([[x,y+r,z,0,0,mist],[x,y+.53*r,z,.84*r,.84*r,glass],
      [x,y-.22*r,z,r,r,drop,0,.38],[x,y-r,z,0,0,white]],n)
  }

  // Flatten the underside of the pool under the centre of mass.
  // The upper rim rises on the far side, towards the yellow leaf.
  const level=(x,z)=>499-.122*(x-320)+.114*z
  const pool=[[vertex(q(320,569,0),deep)]]
  for(const [i,[r,h,c]] of [[.4,0,pond],[.72,24,sea],[.95,13,steel],
    [.994,10,glass],[1,1,foam],[.99,-6,ice],[.961,-4,steel],[.936,0,pond],
    [.852,-2,steel],[.73,1,deep],[.64,-1,pond],[.55,-3,steel],[.48,-1,deep],
    [.41,1,sea],[.35,-2,pond],[.3,2,deep],[.24,-3,surf],[.17,-1,pond]].entries()){
    pool.push(ring(28,(a,j)=>{
      const t=sin(a),f=cos(a),ripple=sin(7*a+i*2.27)*cos(3*a-i*.54)
      const x=320+301*r*t,z=296*r*f
      const y=i===0?569:level(x,z)+h+ripple*(i<8?1.75:3.4)
      const glint=cos(i*3.13+j*2.7)>.81
      return vertex(q(x,y,z),i>2&&glint?i<=5?white:mist:c,
        .78+.27*ripple-.16*t+.15*sin(a*11-i*.382),
        i>2&&i<6?.16*max(0,sin(a*7))**6:0)
    }))
  }
  pool.push([vertex(q(320,496,0),sea)])
  loft(pool)

  // Three fallen leaves. A maroon vein runs along the ridge.
  for(const [x,z,a,c] of [[185,202,-.6,plum],[530,-121,.4,gold],[558,-15,.45,orange]]){
    const at=(u,t,h)=>{
      const X=x+u*cos(a)-t*sin(a),Z=z-u*sin(a)-t*cos(a)
      return q(X,level(X,Z)-h,Z)
    }
    const leaf=[[vertex(at(-47,0,3),wood)]]
    for(const [u,w,k] of [[-32,9,3],[-17,19,5],[0,17,7],[13,21,6],[33,10,5]]){
      leaf.push([[-1,2,wood],[-.65,k,c],[0,k+3,grain],[.6,k,c],[1,3,wood],
        [.44,-2,c],[-.48,-2,plum]].map(([t,h,d])=>vertex(at(u,w*t,h),d)))
    }
    leaf.push([vertex(at(57,0,2),wood)])
    loft(leaf.reverse())
    sweep([[at(-41,0,0),0,wood],[at(-27,0,8),1.5,plum],
      [at(-4,0,10),1.4,wood],[at(27,0,8),1.6,plum],
      [at(59,0,7),1.8,wood],[at(68,0,8),0,grain]],4,up,dry)
  }

  function ripple(x,z,r,n=13){
    loft(ring(n,(a,j)=>ring(4,(b,i)=>{
      const w=r+3.6*cos(b),X=x+w*sin(a),Z=z+w*cos(a)
      return vertex(q(X,level(X,Z)-2+3.6*sin(b),Z),
        i===3?j%3?foam:white:i===0?sea:steel,.83+.14*sin(a*4.7))
    })),true)
  }
  for(const [x,z,r] of [[115,106,23],[99,56,17],[115,8,21],[139,-39,17],
    [211,79,52],[368,117,57]])ripple(x,z,r,r>30?16:10)

  // A crest of rain rises in a continuous curve from the left ripple.
  const drops=[[116,481,107,4],[102,441,98,5],[116,397,84,5],
    [138,359,69,5],[119,320,58,6],[103,292,48,7],[123,257,42,8],
    [97,230,36,9],[72,202,34,11],[106,161,31,13],[88,112,28,16],[132,51,20,23]]
  line([[115,558,108,0,deep],...drops.slice(0,-1).map(([x,y,z])=>[x,y,z,1.3,ice]),
    [132,50,20,0,spray]],4)
  for(const [x,y,z,r] of drops){
    lathe([[x,y+r,z,0,0,foam],[x,y+.56*r,z,.86*r,.84*r,cloud],
      [x,y,z,r,r,steel],[x+.21*r,y-r,z,.71*r,.67*r,drop,0,.61],
      [x+.58*r,y-2.19*r,z,0,0,spray]],r>12?9:6,(p,n,c,i,j)=>
        wet(p,n,j===1||j===4?spray:c,i,j))
  }

  // The body splashes up between the boots, dividing into two
  // smaller currents. A cool edge picks up reflections off each sole.
  lathe([[284,528,15,0,0,pond],[277,501,12,85,78,ice,5],
    [273,484,11,81,74,glass,6],[274,460,13,69,65,sea,12],
    [278,421,16,74,62,surf,13],[290,375,16,66,56,glass,15],
    [301,333,16,58,54,sea,15],[313,293,16,63,57,surf,8],
    [327,247,18,71,61,glass,8],[339,207,23,58,49,surf,8],
    [344,174,25,0,0,sea]],13,(p,n,c,i,j)=>wet(p,n,j===10||j===2?ice:c,i,j))

  for(const s of [-1,1]){
    const near=s<0,x=near?210:360,z=near?79:117
    const y=level(x,z)-2
    line([[277+s,394,6,0,sea],[282+s*33,406,34,33,surf],
      [x-19*s,y-92,z-23,24,glass],[x-16*s,y-65,z-18,18,surf],
      [x,y-37,z,24,sea],[x+2*s,y-23,z+4,0,pond]],8)
    const shoe=[[vertex(q(x,y+13,z),deep)]]
    for(const [i,[h,b,w,d,c]] of [[4,5,32,35,black],[-3,6,38,41,leather],
      [-7,6,39,43,cord],[-10,7,38,42,amber],[-22,8,35,41,lemon],
      [-34,1,31,33,gold],[-39,-9,27,25,oil],[-53,-15,24,26,amber],
      [-69,-18,32,31,lemon],[-75,-20,33,31,sun],[-73,-20,26,27,oil]].entries()){
      shoe.push(ring(11,(a,j)=>{
        const t=sin(a),f=cos(a)
        return wet(q(x+s*(.28*h+.24*f*d)+w*t,y+h-4*t+5*f,z+b+d*f),
          v(t,i>3?.43:0,f).normalize(),c,i,j)
      }))
    }
    shoe.push([vertex(q(x-s*17,y-51,z-18),oil)])
    loft(shoe)
    const X=x-s*11,H=y-45,Z=z+18
    line([[X-31,H,z-16,0,leather],[X-25,H-3,z-3,4,cord],
      [X,H,Z,4,black],[X+27,H+3,z-4,4,cord],[X+31,H,z-14,0,leather]],5,front,dry)
    for(const k of [-1,1]){
      line([[X+k,H,Z-9,0,cord],[X+8*k,H-1,Z,3,leather],
        [X+22*k,H+4,Z+8,3,black],[X+27*k,H+14,Z+12,3,leather],
        [X+17*k,H+15,Z+16,3,cord],[X+7*k,H+8,Z+9,3,leather],
        [X-k,H+4,Z,0,black]],5,front,dry)
    }
    // A few drops spring up from the curling edge of the white water.
    for(let j=0;j<3;j++){
      const u=x+s*(36+9*j),b=z-6-9*j
      line([[u,y+21,b,0,pond],[u,y+2,b,8,steel],[u+6*s,y-11,b,5,glass],
        [u+9*s,y-28-12*j,b-4,1.8,foam],[u+11*s,y-37-12*j,b-5,5,cloud],
        [u+11*s,y-45-12*j,b-5,0,spray]],5)
    }
  }

  // Twisted line around the waist and a three-hole silver pipe.
  for(const s of [-1,1]){
    loft(ring(20,(a,j)=>ring(5,b=>{
      const r=3.4*cos(b)
      return vertex(q(299+(61+r)*sin(a),336+13*sin(a)+5*s+3*sin(a*4)+3.4*sin(b),
        15+(56+r)*cos(a)),j%2?cord:leather,.89+.2*sin(b))
    })),true)
    line([[323+s,343,54,0,black],[324,346,68,4,leather],
      [324+s*3,357,73,3,cord],[322+s*7,382,80,3.5,leather],
      [322+s*7,387,80,4,black],[322+s*6,391,80,0,cord]],5,front,dry)
  }
  line([[331,326,41,0,black],[336,327,55,8,steel],[339,333,61,9,white],
    [341,340,65,8,deep],[342,343,67,7,mist],[371,400,83,7,steel],
    [374,404,84,8,white],[375,406,84,7,black],[376,409,85,0,black]],8)
  for(let i=0;i<3;i++){
    const x=349+i*8,y=353+i*16,z=77+i*4
    line([[x,y,z-10,0,black],[x,y,z-2,4,steel],[x,y,z+1,3.5,black],
      [x,y,z+1.5,0,black]],6,up,dry)
  }

  // Two flowing, lined edges draw together under the toggle.
  const coat=[]
  for(const [i,[x,y,w,d,k,a,c]] of [[323,299,158,112,1,.53,amber],
    [323,295,157,113,.97,.52,sun],[323,287,147,107,.87,.49,gold],
    [322,274,120,89,.63,.4,lemon],[322,260,103,82,.41,.28,amber],
    [323,245,95,78,.21,.11,gold],[332,223,88,74,.16,.06,lemon],
    [338,203,77,66,.09,.05,oil]].entries()){
    const row=[]
    for(let j=0;j<42;j++){
      const inner=j>20,t=(inner?41-j:j)/20,b=a+t*(2*PI-2*a)
      const h=sin(b),f=cos(b),rib=cos(b*9+.28*i),r=9*rib*k-(inner?7:0)
      const X=x+(w+r)*h,Y=y+k*(24*h+9*rib+9*f)+5*sin(b-.18)
      const Z=(d+r)*f+14
      row.push(vertex(q(X,Y,Z),inner?i<2?amber:oil:c,
        (inner?.63:.86)+.13*f+.17*rib-.19*h,.18*max(0,cos(b*7-i*.3))**8))
    }
    coat.push(row)
  }
  loft(coat)
  for(const edge of [coat[0],coat.at(-1)]){
    const back=edge.slice(21).reverse(),outer=edge.slice(0,21)
    if(edge===coat[0])stitch(back,outer)
    else stitch(outer,back)
  }
  // Long arms and rounded hands. Three little runnels hang from each.
  for(const s of [-1,1]){
    const left=s<0,x=left?198:522,y=left?90:165,z=left?23:37
    const X=left?259:400,Y=left?208:244
    line([[X-19*s,Y+36,-5,0,sea],[X,Y,10,19,ice],
      [X+16*s,Y-31,19,13,glass],[(X+x)*.5,Y*.49+y*.51,21,10,steel],
      [x-14*s,y+19,z-2,10,cloud],[x,y,z,15,glass],[x+4*s,y-6,z,0,steel]],8)
    lathe([[x,y+24,z,0,0,surf],[x,y+15,z,17,17,foam],
      [x,y,z,24,23,drop],[x,y-14,z,19,18,steel,0,.61],
      [x,y-20,z,10,10,cloud,0,.86],[x,y-22,z,0,0,spray]],10)
    for(const [u,h,k] of [[-4,48,4],[18,52,2],[35,33,-2]]){
      line([[x+7*s,y+2,z+k,0,sea],[x+u*s*.7,y+11,z+k,5,ice],
        [x+u*s,y+18,z+k,3,cloud],[x+u*s,y+h-11,z+4+k,2.1,steel],
        [x+u*s,y+h,z+5+k,6.8,ice],[x+(u-1)*s,y+h+7,z+5+k,0,white]],5)
    }
  }

  // Cone drawn back into a point. The opening dips at the neck.
  const hood=[[vertex(q(488,74,-141),lemon)]]
  for(const [i,[x,y,z,w,h,c]] of [[458,89,-117,25,23,gold],[448,96,-108,29,30,lemon],
    [426,106,-99,45,44,amber],[416,111,-94,55,54,lemon],
    [395,122,-80,71,70,gold],[363,136,-61,95,89,amber],
    [351,142,-28,106,93,lemon],[348,143,0,110,96,gold],
    [346,142,32,108,98,amber],[346,145,54,105,98,sun],
    [346,145,58,99,92,gold],[348,142,29,92,86,oil],
    [350,137,6,76,71,amber]].entries()){
    hood.push(ring(17,(a,j)=>{
      const t=cos(a),f=sin(a),r=6*sin(3*a+.5*i)
      return vertex(q(x+(w+r)*t,y-(h+r)*f,z-(i>=7?15:5)*f),
        c,.85-.25*t+.16*f+.13*sin(i*.73+j*5.3))
    }))
  }
  hood.push([vertex(q(353,136,-10),oil)])
  loft(hood)
  const head=[[vertex(q(352,222,44),glass)]]
  for(let i=1;i<10;i++){
    const a=i*PI/10,h=-cos(a),r=sin(a)
    head.push(ring(16,(b,j)=>{
      const t=r*sin(b),f=r*cos(b)
      const c=h<-.37?surf:h>.35?steel:drop
      return wet(q(352+87*t,134-88*h,43+83*f),v(t,h,f),
        j===3||j===12?glass:i%2?c:h>0?c:ice,i,j)
    }))
  }
  head.push([vertex(q(352,46,43),mist)])
  loft(head)

  for(const s of [-1,1]){
    const x=352+37*s,y=100+11*s,z=s<0?104:114
    const eye=(u,t,d)=>q(x+u,y-t,z+d-.47*u*s-.35*t)
    const lens=[[vertex(eye(0,0,-20),sea)]]
    for(const [r,d,c] of [[25,-4,mist],[23,3,steel],[20,7,cloud],
      [16,4,pond],[14,8,ice],[9,9,pond],[5.8,10,black]]){
      lens.push(ring(10,a=>vertex(eye(r*cos(a),r*sin(a),d),c,.8+.28*sin(a)-.14*cos(a))))
    }
    lens.push([vertex(eye(0,0,11),black)])
    loft(lens)
    sweep([[eye(-6,1,6),0,pond],[eye(-3,3,11),2.7,white],[eye(1,5,8),0,mist]],5)
  }
  line([[290,125,86,0,pond],[302,126,113,4,sea],
    [318,144,120,6,pond],[338,155,124,8,deep],[358,158,124,7,pond],
    [379,153,121,5,sea],[389,147,118,5,glass],[400,143,101,0,steel]],8)
  line([[292,127,89,0,glass],[302,132,115,3,foam],
    [315,150,118,4,glass],[337,163,122,4,spray],[355,167,119,4,ice],
    [381,161,115,4,glass],[396,147,107,0,sea]],6)
  bead(299,126,112,7)
  bead(392,145,111,7)
  bead(352,85,114,6)

  // White flashes in the water echo the three droplets on each hand.
  for(const [x,y,z,r] of [[291,88,80,5],[401,164,101,4],[285,185,65,6],
    [316,185,102,3],[352,181,112,4],[270,422,74,4],[278,411,75,6],
    [325,394,65,5],[251,388,63,5],[298,340,71,4],[270,320,66,3.5]]){
    bead(x,y,z,r,5)
  }
  line([[279,122,66,0,sea],[285,104,91,2.5,cloud],[295,91,95,3,white],
    [302,84,95,1.6,foam],[315,75,81,0,steel]],5)
  line([[302,121,109,0,sea],[311,118,117,2,spray],[319,117,120,1.5,foam],
    [326,111,115,0,steel]],5)
  line([[209,433,26,0,sea],[219,401,46,2.7,foam],[228,385,51,1.8,spray],
    [247,363,37,0,sea]],5)
  line([[197,82,26,0,sea],[188,77,37,3.6,white],[197,72,37,3,spray],
    [204,75,32,0,mist]],5)
  line([[507,163,43,0,sea],[509,151,48,3,foam],[515,149,51,3.1,spray],
    [528,145,35,0,mist]],5)
  line([[316,228,64,0,oil],[305,212,73,6,gold],[290,194,70,6,lemon],
    [270,181,59,5,gold],[254,171,47,4,lemon],[247,146,26,0,amber]],6)
  line([[309,227,72,0,oil],[331,220,85,6,amber],[355,212,82,6,lemon],
    [383,207,75,6,gold],[404,197,69,5,lemon],[428,179,49,0,amber]],6)

  // A coronet thrown up by the splash, every point capped by a drop.
  const points=[[328,35,65],[350,6,67],[396,20,61],[417,39,52]]
  for(const [i,[x,y,z]] of points.entries()){
    const k=i<2?1:-1
    line([[x+18*k,86,z-19,0,sea],[x+11*k,63,z,6,ice],
      [x+6*k,52,z,4,mist],[x+2*k,y+9,z,2.2,spray],[x,y,z,0,steel]],5)
    bead(x,y,z,6)
    if(i>0){
      const [u,h,d]=points[i-1]
      line([[u+.5,h,d,0,mist],[u+6,h+14,d,2.7,ice],
        [(u+x)*.5,(y+h)*.5+22,(z+d)*.5,3,foam],
        [x-6,y+13,z,2,steel],[x,y+1,z,0,glass]],5)
    }
  }
  // The little toggle lies over a dark rope loop and the hood seam.
  line([[272,245,79,0,wood],[282,241,94,8,grain],[296,240,102,10,bronze],
    [344,231,102,9,wood],[358,227,92,8,grain],[365,225,76,0,wood]],8,front,dry)
  loft(ring(12,(a,i)=>ring(5,b=>{
    const w=21+3.6*cos(b)
    return vertex(q(315+w*cos(a),234-w*sin(a),104+3.6*sin(b)+9*cos(a)),
      i%2?black:cord,.91+.26*cos(a))
  })).reverse(),true)
  return finish(1,.87045,.99393)
}
