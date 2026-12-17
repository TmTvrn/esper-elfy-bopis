// Coma, Gallery 770. Ice runs through the iron of the meteor. A long
// plume of vapour and a shorter silk scarf stream out behind the tilted head.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI,max,abs}=Math
const basalt=0x33313a,slate=0x55576a,dust=0x78869d,ash=0xabb6c4,
  snow=0xdeeafd,cinder=0x24222b,night=0x10111a,coal=0x181825,
  sky=0x59caf7,blue=0x1377b5,cold=0x8bfff9,ice=0xb7eaff,
  glass=0x99bfe8,cloud=0xc5d5f6,haze=0x7a95b7,glint=0xffffff,
  silver=0xc9bdbe,tin=0x887f7f,pearl=0xfff6e6,gunmetal=0x4b4342,
  gold=0xd7b678,lemon=0xffe59d,flax=0xb59050

export function comaCast(){
  const {vertex,sweep,loft,finish}=sculpt()
  const q=(x,y,z)=>v(x,630-y,z).applyAxisAngle(up,-.584)
  const shine=n=>max(0,.54*n.y+.72*n.z-.42*n.x)**9
  const coat=(p,n,c,i,j)=>vertex(p,c,.83-.25*n.x+.22*n.y+.24*n.z+
    .28*sin(i*4.27+j*2.71),.27*shine(n))
  const dark=(p,n,c,i,j)=>vertex(p,c,.78-.21*n.x+.26*n.y+.17*n.z+.16*cos(i*3.71+j*2))
  const line=(rows,n=6,paint=coat)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)
  function button(x,y,z,r){
    loft([[vertex(q(x,y,z-1.8*r),gunmetal)],
      ring(7,a=>vertex(q(x+r*cos(a),y-r*sin(a),z),gunmetal,.7+.38*sin(a))),
      ring(7,(a,j)=>vertex(q(x+.68*r*cos(a),y-.68*r*sin(a),z+.62*r),
        j===2?ash:basalt)),[vertex(q(x,y,z+.75*r),coal)]])
  }

  // The tip of one silver boot lands on the pillow while the other
  // trails back. Keep the leggings gathered above the top buttons.
  for(const s of [-1,1]){
    const near=s>0,x=near?195:142,y=near?510:456,z=near?24:-28
    const shin=near?243:190
    line([[242+s*16,314,z-8,0,night],[235+s*21,348,z-4,32,cinder],
      [226+s*25,near?386:363,z,30,basalt],[shin,near?414:375,z,28,cinder],
      [shin-14,y-69,z,26,slate],[x+26,y-48,z,22,cinder],
      [x+20,y-38,z,25,basalt],[x+12,y-29,z,21,coal],
      [x+9,y-24,z,25,basalt],[x+4,y-17,z,20,night],
      [x+2,y-11,z,22,slate],[x,y-6,z,19,cinder],[x-9,y+12,z,0,coal]],8,dark)
    const toe=near?128:92
    const boot=[[vertex(q(toe,y+120,z+19),gunmetal)]]
    for(const [i,[u,h,b,r,c,k]] of [[toe,120,19,6,tin,0],[toe,114,20,13,silver,1],
      [toe,100,17,16,pearl,1],[toe+7,80,10,16,tin,5],
      [x-28,52,4,17,silver,7],[x-14,26,0,19,pearl,9],
      [x,3,0,21,tin,9],[x+4,-4,0,22,silver,9],[x+7,-8,0,19,gunmetal,8]].entries()){
      boot.push(ring(9,(a,j)=>coat(q(u+r*sin(a),y+h+k*sin(a),z+b+r*cos(a)),
        v(sin(a),.29,cos(a)).normalize(),i>2&&j%3===1?tin:c,i,j)))
    }
    boot.push([vertex(q(x+13,y-21,z),gunmetal)])
    loft(boot)
    for(let i=0;i<3;i++)button(x-6-i*12,y+18+20*i,z+19+i*2,7)
  }

  // The quilted tabard is cut into two points. Place each button on
  // a slanting line from the opening at the hip to the collar.
  const vest=[[vertex(q(232,342,5),cinder)]]
  for(const [i,[x,y,w,d,c,k]] of [[234,342,58,43,gunmetal,1],[237,335,60,44,silver,.8],
    [248,321,49,39,tin,.37],[259,305,46,36,silver,.11],
    [269,291,45,35,tin,0],[277,277,48,39,silver,0],
    [286,264,54,41,tin,0],[294,250,58,43,silver,0],
    [304,237,50,38,tin,0],[310,227,42,35,pearl,0]].entries()){
    vest.push(ring(16,(a,j)=>{
      const t=sin(a),f=cos(a),dip=k*(24*cos(4*a-1.25)+6*f)
      const pad=i%2===j%2?3:-2
      return vertex(q(x+.82*(w+pad)*t-.53*dip,y+.55*w*t+.82*dip,(d+pad)*f),
        pad>0?c:i%2?tin:silver,.71-.31*t+.17*f+.21*cos(i*9.1+j*6.61))
    }))
  }
  vest.push([vertex(q(317,215,0),gunmetal)])
  loft(vest)
  line([[240,384,12,0,tin],[252,363,32,6,tin,13],[270,338,39,7,silver,12],
    [297,310,40,6,pearl,12],[316,286,38,5,tin,10],
    [332,266,28,6,silver,11],[336,248,16,0,gunmetal]],7)
  for(let i=0;i<5;i++)button(258+i*17,355-i*20,38+6*sin(i*.86),7.5)
  line([[283,253,-4,0,coal],[298,242,0,29,slate],
    [313,224,3,32,basalt],[324,205,6,33,coal],[338,182,5,0,basalt]],8)
  line([[297,262,0,0,gunmetal],[306,247,0,36,tin],
    [315,232,0,38,silver],[321,222,0,43,tin],
    [324,217,0,46,pearl],[327,212,0,40,gunmetal],[333,202,0,0,coal]],11)

  // One arm reaches back into the stream, the other trails below.
  line([[291,251,0,0,night],[262,251,6,27,tin],[253,255,13,25,silver],
    [244,257,19,22,gunmetal],[238,259,22,17,cinder],
    [218,262,26,11,slate],[186,270,28,9,basalt],
    [166,277,30,13,cinder],[153,282,31,0,night]],8)
  line([[181,272,29,0,night],[164,278,31,11,tin],[134,292,33,15,silver],
    [117,299,34,14,pearl],[114,300,35,13,tin],
    [98,307,36,9,cinder],[82,316,38,10,basalt],[67,327,42,0,coal]],8)
  line([[293,253,-4,0,gunmetal],[305,264,-17,23,silver],
    [311,277,-17,19,tin],[309,293,-14,14,cinder],[310,307,-11,10,slate],
    [317,320,-9,12,gunmetal],[328,337,-6,13,tin],
    [334,345,-2,13,slate],[340,357,1,9,coal],[345,378,3,0,night]],8)
  for(const [x,y,z,k] of [[83,316,36,-1],[343,361,2,1]]){
    line([[x+5,y-12,z,0,night],[x,y,z,11,basalt,16],
      [x+k*4,y+11,z+2,9,slate,15],[x+k*7,y+20,z,0,cinder]],7)
    for(const [i,[u,h,t]] of (k>0?[[310,408,-6],[319,433,2],[344,431,9],[365,412,-2]]:
      [[34,342,-3],[33,365,3],[50,388,13],[74,378,5]]).entries()){
      const d=x+(i-1.5)*8,e=(d+u)*.5
      line([[x+.3*i,y,z,0,coal],[d,y+8,z+t*.47,7,basalt],
        [e,y+(h-y)*.36,z+t,5.6,haze],[u+4,y+(h-y)*.67,z+t+5,4.4,ice],
        [u,h,z+t+7,0,glint]],5)
    }
  }

  // Each tail curls around its own axis. The folds have a white edge
  // on one side and a cool reflected band running up the other.
  function trail(path,n,cool){
    loft(path.map(([x,y,z,w,d,a=0],i)=>w?ring(n,(b,j)=>{
      const t=cos(b),u=sin(b),k=sin(i*7.5+j*3.45)
      const col=cool?j%4===0?ice:j%4===1?cloud:j%4===2?haze:glass:
        j%3===0?lemon:j%3===1?pearl:gold
      return vertex(q(x,y+w*t*cos(a)-d*u*sin(a),z+d*u*cos(a)+w*t*sin(a)),
        col,.79+.1*u-.14*t+.15*k)
    }):[vertex(q(x,y,z),cool?snow:lemon)]))
  }
  trail([[344,94,-24],[312,83,-28,42,36,.28],[279,78,-17,52,34,-.2],
    [256,82,1,48,34,-.63],[232,85,6,42,31,-.83],[206,85,5,31,23,-.33],
    [183,77,-3,36,21,.59],[157,51,-9,35,22,.87],
    [132,34,-16,22,18,.38],[106,23,-18,21,15,-.46],
    [81,26,-17,17,11,-.91],[56,27,-15,11,8,-.53],[32,19,-14,6,5,.42],
    [8,7,-16]],9,true)
  trail([[306,154,-16],[267,142,-11,34,27,.27],
    [231,134,-9,31,23,-.14],[203,128,-7,26,19,-.81],
    [179,117,-6,22,18,-.35],[153,105,2,22,15,.48],
    [124,94,6,15,9,.92],[95,67,8,10,9,.35],[67,48,8,6,6,-.39],
    [34,46,4]],7,true)
  trail([[324,91,20],[265,73,42,19,11,.5],[221,87,33,18,13,-.13],
    [183,69,21,14,11,-.7],[146,57,14,10,9,-.3],[112,38,18,6,6,.33],
    [74,32,16]],6,true)
  for(const s of [-1,1]){
    trail([[312,237,7+s],[284,229+s,13+2*s,15,11,.22],[253,219+3*s,12+4*s,16,10,.61],
      [220,217+6*s,7,14,7,.8],[203,224+7*s,5,14,7,.25],[183,225+10*s,1,15,7,-.34],
      [151,222+16*s,1,18,6,-.66],[134,214+18*s,-1,16,6,-.67],[115,204+18*s,-4,17,6,.04],
      [87,196+24*s,-6,10,6,.67],[63,203+23*s,-8,14,6,.33],
      [52,211+23*s,-9,12,6,.16],[43,228+21*s,-11,13,5,-.39],[28,245+24*s,-9,8,3,-.75],
      [9,260+24*s,-7]],6,false)
  }
  line([[288,208,-17,0,gold],[284,221,6,13,lemon],[291,239,26,14,gold],
    [305,253,37,15,lemon],[325,260,39,14,gold],[344,256,31,11,flax],
    [362,245,19,0,lemon]],7)

  // A dark broken crust over a luminous icy core. Small raised rims
  // turn the darkest facets into craters, including a few on the back.
  const at=(u,h,d)=>q(341+u,121+h-.19*u,9+d)
  const rock=[[vertex(at(5,94,-3),blue)]],craters=[]
  for(let i=1;i<=11;i++){
    const a=i*PI/12,t=sin(a),h=cos(a)
    rock.push(ring(18,(b,j)=>{
      const x=t*sin(b),z=t*cos(b),k=sin(i*3.14+j*1.56+.5)*cos(j*2.13+i*.67)
      const r=1+.12*k
      const frost=x>.18&&h>.06
      const c=x<-.49&&(i===4||i===7)?j%2?blue:sky:
        h>.76?dust:frost?j%2?ash:dust:k>.42?ash:k<-.27?cinder:j%2?slate:basalt
      const p=at(x*121*r+h*5,h*91*r,z*92*r)
      if(i>=4&&i<=10&&(i*7+j)%11===0&&!frost){
        craters.push([p,v(x,-h,z).normalize().applyAxisAngle(up,-.584),10+10*abs(sin(i+j*.16))])
      }
      return vertex(p,c,.78+.41*k-.19*x-.16*h+.12*z)
    }))
  }
  rock.push([vertex(at(-3,-93,-9),slate)])
  loft(rock)
  for(const [p,n,r] of craters){
    const U=n.clone().cross(up).normalize(),V=n.clone().cross(U)
    const edge=(a,t,k)=>p.clone().addScaledVector(n,r*t)
      .addScaledVector(U,r*k*cos(a)).addScaledVector(V,r*k*sin(a))
    loft([[vertex(edge(0,-1,0),cinder)],ring(7,a=>vertex(edge(a,.14,1),slate)),
      ring(7,a=>vertex(edge(a,.42,.76),dust,.74+.27*sin(a))),
      [vertex(edge(0,.15,0),night)]])
  }
  for(const s of [-1,1]){
    const x=s<0?30:93,y=s<0?40:33,z=s<0?84:58
    const eye=(u,t,d)=>at(x+u,y-t,z+d-u*(s<0?.19:1.23)+.38*t)
    const socket=[[vertex(eye(0,0,-30),basalt)]]
    for(const [i,[w,h,d,c]] of [[25,20,-4,slate],[22,16,6,dust],
      [19,13,9,slate],[15,9,10,basalt],[9,6,11,night]].entries()){
      socket.push(ring(10,(a,j)=>vertex(eye(w*cos(a),h*sin(a),d+1.7*cos(5*a)),
        c,.84-.23*sin(a)+.14*sin(i*3.9+j*5.4))))
    }
    socket.push([vertex(eye(0,0,11.7),night)])
    loft(socket)
    loft([[vertex(eye(2,0,4),blue)],
      ring(7,a=>vertex(eye(2+3.8*cos(a),3.8*sin(a),12.7),ice)),
      [vertex(eye(2,0,15),glint)]])
  }
  line([[400,127,66,0,slate],[404,139,87,5,snow],[408,158,91,7,dust],
    [411,165,87,6,basalt],[415,170,66,0,cinder]],6)
  line([[352,200,35,0,slate],[369,193,60,3,night],[383,187,71,4,coal],
    [393,186,71,3,cinder],[404,181,68,3,night],[417,178,59,3.5,coal],
    [428,180,45,0,slate]],5)

  // Narrow facets of blue ice where the crust tears behind the eyes.
  for(const [x,y,z,h] of [[257,117,63,36],[286,95,78,25],[293,111,77,32],
    [316,174,76,21],[342,189,69,19],[325,97,92,16],[258,97,-55,34]]){
    line([[x+8,y+7,z*.71,0,cinder],[x+2,y+1,z,6,blue],
      [x-8,y-h*.64,z+2,7,sky],[x-14,y-h,z,0,cold]],5)
  }
  // A split cuff sits just below either elbow.
  line([[174,275,27,0,gunmetal],[167,278,29,14,slate],[164,279,30,15,ash],
    [161,280,31,14,tin],[156,282,33,0,gunmetal]],7)
  line([[320,326,-12,0,gunmetal],[325,333,-8,14,slate],[327,336,-6,15,ash],
    [329,339,-4,14,tin],[334,344,0,0,gunmetal]],7)

  const flakes=[[430,179,69,2],[440,181,71,3],[450,183,75,4],
    [461,187,78,5],[473,192,81,6],[486,198,84,7],[501,201,88,8],
    [519,207,93,10],[542,215,98,12],[571,221,103,18],[611,233,110,26]]
  line([[405,180,48,0,blue],...flakes.slice(0,-1).map(([x,y,z])=>[x,y,z,1,glass]),
    [612,237,110,0,ice]],4)
  for(const [x,y,z,r] of flakes){
    loft([[vertex(q(x-.4*r,y+r,z),ice)],...[
      [.48,.67,haze],[-.24,.9,glass],[-.66,.64,ice]
    ].map(([t,k,c])=>ring(5,(a,j)=>vertex(q(x+r*k*sin(a)-.37*t*r,
      y+r*t,z+r*k*cos(a)),j===4?glint:j===0?haze:j===2?blue:c,.74+.24*cos(a)))),
      [vertex(q(x+r*.56,y-r,z),snow)]])
  }
  return finish(.70034,1,.602496)
}
