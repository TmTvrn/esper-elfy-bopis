// Mitt Bolide, Gallery 550. The near boot lines up with the sample in
// Orbit League. The star trail stays inside the packed figure's extent.
import {ShapeUtils,Vector2} from 'three'
import {v,front,ring,sculpt} from './cast-loft.js'

const {sin,cos}=Math
const navy=0x1c2445,blue=0x405681,slate=0x5772a1,shadow=0x263455
const gold=0xffb218,lemon=0xffda44,saffron=0xc56a0c,orange=0xff7624
const bark=0x47251e,hide=0x784132,copper=0x9d5a37,lace=0xefbd80
const dark=0x170f20,cream=0xffefca
const light=v(-.51,.75,.42),shine=v(-.45,.55,.703)

export function mittBolideCast(){
  const {loft,sweep,vertex,finish}=sculpt()
  const faceTriangles=[]
  function paint(p,n,c){
    const hard=Math.max(0,n.dot(shine))**17
    const rim=Math.max(0,-n.x*.78+n.y*.25-n.z*.55)**8
    return vertex(p,c,.74+.46*n.dot(light)+.12*n.z,.39*hard+.15*rim)
  }
  const run=(n,...rows)=>sweep(rows.map(([x,y,z,...r])=>[v(x,y,z),...r]),n,front,paint)
  // The barrel tapers under its belt. Twin arcs in its front catch the
  // light across the chest and fall into the center seam.
  loft([[157,-139,0,0,navy],[201,-142,66,62,shadow],[237,-131,86,77,blue],
    [275,-111,127,93,blue],[329,-103,164,103,blue],[372,-96,147,89,slate],
    [406,-94,108,65,blue],[422,-88,0,0,shadow]].map(([y,x,w,d,c],i)=>{
    if(!w)return [vertex(v(x,y,26),c)]
    return ring(16,a=>{
      const arch=Math.max(0,cos(a))*Math.abs(sin(2*a))
      const fold=i===4||i===5
      const n=v(sin(a),i===4?.1:i>4?.54:-.32,cos(a)).normalize()
      const p=v(x+w*sin(a),y+25*sin(a)-(fold?15*arch:0),26+d*cos(a)+(fold?21*arch:0))
      return paint(p,n,i===3&&arch>.5?shadow:c)
    })
  }))

  // One foot trails back. The other is folded under the raised knee.
  run(8,[-106,216,10,0,navy],[-155,177,6,54,blue,61],[-196,147,-2,45,slate],
    [-221,113,-8,31,shadow],[-239,73,-9,27,blue],[-249,46,16,42,slate,33],
    [-252,25,37,25,blue],[-251,19,47,0,navy])
  run(8,[-153,197,31,0,navy],[-105,184,47,49,shadow,46],[-61,177,83,53,blue,45],
    [-34,161,107,41,slate,32],[-18,148,118,0,blue])
  run(8,[-31,186,88,0,navy],[-39,155,99,39,blue],[-61,127,96,38,slate],
    [-76,91,92,27,shadow],[-92,80,95,0,navy])
  loft([[0,-23,0,0,shadow],[0,-23,17,18,navy],[16,-26,31,33,blue],
    [44,-48,38,42,slate],[81,-75,30,31,blue],[104,-75,0,0,navy]].map(([y,x,w,d,c])=>
    w?ring(8,a=>paint(v(x+w*sin(a),y,93+d*cos(a)),v(sin(a),.08,cos(a)),c)):
      [vertex(v(x,y,93),c)]))
  // Long hand and three rounded blue pads visible behind the shoulder.
  run(7,[-173,345,13,0,navy],[-226,350,9,37,shadow],[-294,343,1,30,blue],
    [-359,298,12,19,slate],[-383,259,13,24,blue],[-393,250,17,0,blue])
  for(const d of [-1,1])run(6,[-374,272+d,15,0,navy],[-392,263+12*d,23,11,blue],
    [-421-9*d,263+28*d,32,9,slate],[-433-9*d,263+36*d,34,17,blue],
    [-446-9*d,263+41*d,39,12,slate],[-451-9*d,263+44*d,40,0,slate])
  run(6,[-367,270,13,0,navy],[-363,266,14,12,blue],[-358,248,32,14,slate],[-354,240,42,0,blue])

  // Shoulder leather, bound in cord with two tails.
  run(10,[-275,297,41,0,bark],[-269,302,51,49,bark,80],[-259,327,52,73,hide,96],
    [-252,379,48,82,hide,98],[-245,412,44,58,copper,76],[-229,441,36,0,hide])
  for(const k of [-1,1]){
    const x=-258+39*k
    run(4,[x+13,416,24,0,bark],[x+9,415,88,6,lace],[x-1,389,123,6,lace],
      [x-3,342,124,6,lace],[x-5,318,108,6,copper],[x+4,298,64,0,lace])
    run(4,[x-7,338,113,0,bark],[x-4,333,127,11,lace],
      [x-2,324,131,6,lace],[x+6,301,128,5,lace],[x+8,294,128,0,hide])
  }

  run(6,[-332,354,50,0,bark],[-341,337,77,7,copper],[-312,319,110,7,bark],
    [-273,320,129,7,copper],[-224,333,124,7,bark],[-189,349,98,7,hide],[-176,365,61,0,bark])

  // Indigo helmet and yellow wrap. The white slit and enamel teeth are
  // closed pieces set into a continuous lip, so the grin reads from the side.
  const head=(x,y,z)=>v(-85+.966*x-.259*y,457+.259*x+.966*y,53+z)
  loft([[-67,0,0,navy],[-55,78,53,navy],[-37,101,77,shadow],[-3,99,82,blue],
    [36,89,76,blue],[54,82,74,slate],[62,86,79,saffron],[74,86,78,lemon],
    [78,79,71,saffron],[94,74,68,gold],[100,65,58,saffron],[114,54,49,slate],[124,0,0,blue]]
    .map(([y,w,d,c])=>w?ring(12,a=>paint(head(w*sin(a),y+((y>=54&&y<=100)?sin(2*a)*6:0),d*cos(a)),
      v(sin(a),y>6?.31:-.2,cos(a)).normalize(),c)):[vertex(head(0,y,0),c)]))
  function visor(span,center,r,c,z){
    const rows=[]
    for(let k=-4;k<=4;k++){
      const f=k/4,x=span*f,y=center+(center>0?9:-9)*f*f,depth=z-43*f*f
      rows.push(Math.abs(k)===4?[vertex(head(x,y,depth),c)]:
        ring(8,a=>vertex(head(x,y+r*cos(a)*(1-.36*f*f),depth+13*sin(a)),c,.91+.27*cos(a))))
    }
    loft(rows)
  }
  visor(88,38,19,navy,78)
  visor(84,38,13,0xf9ffff,85)
  visor(108,-20,38,navy,81)
  for(let i=-2;i<=2;i++){
    const row=x=>{
      const f=x/96,cy=-17-10*f*f,z=96-32*f*f
      return ring(8,a=>vertex(head(x,cy+25*cos(a),z+9*sin(a)),cream,.93+.26*cos(a)))
    }
    const x=i*34
    const cap=k=>[vertex(head(x+k*16.5,-18-9*(i/2)**2,80-37*((x+k*16.5)/96)**2),bark)]
    loft([cap(-1),row(x-15),row(x+15),cap(1)])
  }
  for(const dir of [-1,1])sweep(ring(9,(_,j)=>{
    const f=(j-4)/4,r=Math.abs(f)===1?0:8
    return [head(97*f,-17-10*f*f+dir*(27-5*f*f),100-34*f*f),r,dir===1?shadow:blue]
  }),5,front,paint)

  // The flaring waist sash and the tied headband are swept solid ribbons.
  loft([[181,0,0,saffron],[187,84,79,saffron],[209,93,84,gold],[220,90,81,saffron],
    [239,100,88,lemon],[243,0,0,saffron]].map(([y,w,d,c])=>w?
    ring(12,a=>paint(v(-134+w*sin(a),y+sin(a)*13+8*sin(a*2),26+d*cos(a)),
      v(sin(a),.22,cos(a)),c)):[vertex(v(-134,y,26),c)]))
  for(const [x,y,z,r] of [[-201,212,88,34],[-180,504,46,25]]){
    run(7,[x,y-r, z,0,saffron],[x-4,y-r*.52,z,.81*r,gold],[x,y+1,z,r,lemon],
      [x+3,y+r*.55,z,.83*r,gold],[x+7,y+r,z,0,saffron])
    run(5,[x-r*.63,y-r*.6,z,0,orange],[x-r*.52,y-r*.61,z+r*.52,r*.21,saffron],
      [x-r*.25,y-r*.36,z+r*.85,r*.22,gold],[x+r*.24,y+r*.2,z+r*.9,r*.22,lemon],
      [x+r*.51,y+r*.53,z+r*.52,r*.21,saffron],[x+r*.53,y+r*.62,z,0,gold])
  }
  run(4,[-184,211,88,0,gold],[-230,202,89,10,gold,15],[-301,189,102,13,lemon,26],
    [-370,151,101,12,gold,26],[-418,150,80,10,saffron,31],[-463,127,91,0,gold])
  run(4,[-193,206,89,0,saffron],[-241,182,108,8,lemon,13],[-320,110,130,12,gold,25],
    [-362,90,124,9,lemon,38],[-420,46,130,0,gold])
  run(4,[-161,514,54,0,saffron],[-212,501,51,7,gold,13],[-276,496,44,9,gold,18],
    [-348,519,55,13,lemon,20],[-421,516,64,9,saffron,23],[-500,469,56,0,gold])
  run(4,[-160,513,47,0,gold],[-227,540,54,7,lemon,16],[-276,578,46,13,gold,28],
    [-341,589,44,8,lemon,23],[-383,571,63,0,gold])

  run(10,[-59,289,24,0,navy],[4,331,17,74,blue,67],[67,379,-7,56,blue,64],
    [92,416,-19,53,shadow],[122,446,-43,66,slate],[170,484,-55,60,blue],
    [182,509,-54,0,shadow])
  // Mitt axes. Positive depth points into the ball. Four true eyelets
  // pierce the cupped leather between its wrist roll and padded fingers.
  const wrist=v(158,473,-49),Y=v(.39,.91,-.16).normalize()
  const X=Y.clone().cross(v(.26,.05,1)).normalize(),Z=X.clone().cross(Y)
  const glove=(x,y,z)=>wrist.clone().addScaledVector(X,x).addScaledVector(Y,y).addScaledVector(Z,z)
  const pad=(n,...path)=>sweep(path.map(([x,y,z,...r])=>[glove(x,y,z),...r]),n,Z,paint)
  pad(12,[0,-39,0,0,bark],[0,-28,0,65,bark,84],[0,-10,0,74,copper,90],
    [0,4,0,65,bark,81],[0,18,0,72,hide,90],[0,30,0,57,copper,82],[0,52,0,0,bark])
  const outside=[[-73,10],[72,10],[87,58],[104,101],[116,170],[112,199],[93,212],
    [64,222],[37,220],[3,230],[-51,223],[-93,193],[-112,144],[-110,89],[-91,44]]
  const ports=[[-45,147],[-1,133],[-19,91],[32,80]]
  const outline=outside.map(([x,y])=>new Vector2(x,y))
  const holes=ports.map(([x,y])=>ring(8,a=>new Vector2(x+13*cos(a),y-13*sin(a))))
  const rim=(x,y)=>16+.0033*x*x+.0016*(y-124)**2
  const edge=[outline,...holes].map((contour,i)=>{
    const row=(offset,c)=>contour.map(({x,y})=>vertex(glove(x,y,rim(x,y)+offset),c,.8+.002*y-.001*x))
    const back=row(-45,bark),face=row(0,i?bark:hide)
    loft([back,row(-32,i?dark:hide),row(-5,i?dark:copper),face])
    return {back,face}
  })
  const faces=edge.flatMap(e=>e.face),backs=edge.flatMap(e=>e.back)
  for(const [a,b,c] of ShapeUtils.triangulateShape(outline,holes))
    faceTriangles.push(faces[a],faces[b],faces[c],backs[c],backs[b],backs[a])
  for(const [x,y,w] of [[-78,192,34],[-13,225,54],[64,210,51]]){
    pad(9,[x,142,-16,0,bark],[x,172,-2,40,hide,w*.87],[x,y,35,51,hide,w],
      [x,y+34,47,27,copper,w*.75],[x,y+46,49,0,hide])
  }
  pad(10,[-74,30,23,0,bark],[-82,62,54,40,bark,51],[-86,96,75,40,hide,44],
    [-86,123,73,26,copper,32],[-84,139,65,0,hide])

  const bead=(x,y,r,c)=>[x,y,rim(x,y),r,c]
  pad(6,bead(-78,59,0,bark),bead(-68,34,9,hide),bead(-18,26,9,copper),
    bead(53,24,8,hide),bead(76,37,8,copper),bead(88,73,9,hide),
    bead(103,131,8,copper),bead(111,175,6,hide),bead(98,190,0,bark))
  for(const x of [-44,28])pad(5,[x,148,9,0,bark],[x,165,33,6,bark],[x,203,67,5,copper],
    [x,229,78,6,bark],[x,247,66,5,copper],[x,249,46,0,hide])
  pad(6,[-100,51,66,0,bark],[-115,65,81,5,hide],[-120,94,96,6,copper],
    [-108,117,99,6,bark],[-88,128,96,5,copper],[-66,118,96,6,bark],
    [-51,96,92,6,copper],[-53,71,84,6,hide],[-64,52,67,0,bark])

  // The orange skin of the incoming bolide is in contact with the pocket.
  const ball=glove(65,128,76)
  const flare=(x,y,z)=>ball.clone().add(v(x,y,z))
  sweep([[flare(-35,-21,-17),0,orange],[flare(-28,-15,-9),30,lemon],
    [flare(-9,-5,0),42,orange],[flare(17,9,6),38,bark],
    [flare(35,20,8),21,copper],[flare(39,22,11),0,bark]],9,front,
    (p,n,c,i,j)=>paint(p,n,i===2&&j%3===0?lemon:c))
  sweep([[flare(17,13,0),0,orange],[flare(38,27,10),23,orange],
    [flare(101,68,30),13,lemon],[v(500,736,77),0,0xffffc8]],6,front,paint)
  for(const j of [-1,0,1]){
    sweep([[flare(-30,-15+j*12,2),0,lemon],[flare(-23-4*j,-10+j*18,28),5,orange],
      [flare(-5-4*j,2+j*18,42-5*j*j),4,lemon],[flare(16-5*j,11+j*17,42-4*j*j),3,orange],
      [flare(30,20+j*12,25),0,bark]],4,front,paint)
  }
  for(const [dx,dy] of [[123,26],[105,-27],[41,104]]){
    sweep([[flare(0,dy*.16,0),0,orange],[flare(dx*.55,dy*.58,24),3,orange],
      [flare(dx*.8,dy*.83,35),5,lemon],[flare(dx,dy,40),0,cream]],4)
  }
  const geo=finish(1,.746038,.343878)
  geo.setIndex([...geo.index.array,...faceTriangles])
  return geo
}
