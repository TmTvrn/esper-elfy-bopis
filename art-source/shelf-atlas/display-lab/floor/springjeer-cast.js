// Springjeer, Gallery 152. A tilted jester drum on a single spring.
// The gold glove tugs down a lid on the viewer's right.
import {v,ring,front,sculpt} from './cast-loft.js'

const {sin,cos,PI,max,abs}=Math
const cherry=0xc62423,red=0xf34135,ruby=0x931923,orange=0xff970a
const teal=0x117f75,jade=0x20a693,pine=0x085052
const maize=0xfbc42f,sun=0xffcf43,amber=0xe68a11
const ink=0x25131e,plum=0x421429,redwood=0x7a272b,berry=0xb62945
const coral=0xff6b78,pink=0xf54967,cream=0xffefc8,oat=0xdfb38c,white=0xfff8de

export function springjeerCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const drum=(x,y,z)=>v(11+x+.15*y,509+y-.15*x,z-57)
  const light=(x,y,z)=>.78+.29*y-.26*x+.25*z
  const paint=(p,n,c)=>vertex(p,c,light(n.x,n.y,n.z),.29*max(0,-.52*n.x+.56*n.y+.64*n.z)**13)

  // Two turns with a short, flat end resting on the counter.
  const spring=[[v(8,0,-45),0,pine],[v(8,0,-45),21,teal],[v(8,19,-45),21,teal]]
  for(let i=0;i<24;i++){
    const t=i/23,a=2.72+t*4.06*PI
    spring.push([v(-28+(73+31*t)*sin(a),46+211*t,-36+(80+22*t)*cos(a)),21,teal])
  }
  spring.push([v(-54,307,-115),0,pine])
  sweep(spring,6,front,paint)

  // Zigzags run around the entire barrel. Closely paired rings keep
  // their edges sharp. The last two rings form the star on the lid.
  const bands=[
    [-249,284,ruby],[-246,298,amber],[-239,307,maize],[-213,307,maize],
    [-209,307,teal],[-183,306,teal,24],[-179,306,cherry,24],
    [-155,304,cherry,27],[-151,304,maize,27],[0,313,maize],
    [128,305,maize,-47],[133,305,teal,-47],[166,306,teal,-61],[171,306,cherry,-61],
    [234,306,cherry],[245,300,red],[251,290,cherry]
  ]
  loft([[vertex(drum(0,-249,0),ruby)],...bands.map(([h,r,c,k=0])=>
    ring(16,(a,j)=>vertex(drum(r*sin(a),h+(j%2?-k:k),r*cos(a)),
      c,.77-.24*sin(a)+.15*cos(a)))),...[cherry,sun].map((c,i)=>ring(16,(a,j)=>{
      const r=(j%2?128:275)-i*7
      return vertex(drum(r*sin(a),251,r*cos(a)),c,1-.14*sin(a))
    })),[vertex(drum(0,252,0),maize)]])
  for(const s of [-1,1]){
    const stalk=(x,y,z)=>drum(s*x,y,z)
    sweep([[stalk(117,216,-12),0,pine],[stalk(119,246,-12),41,teal],
      [stalk(143,310,-8),30,teal],[stalk(163,378,-6),22,teal],
      [stalk(177,393,-5),23,jade],[stalk(251,398,-1),27,teal],[stalk(288,395,3),0,pine]],7,front,paint)
    loft([[vertex(stalk(286,331,0),amber)],...[
      [340,35,orange],[370,61,amber],[411,64,maize],[444,48,sun],[457,26,maize]
    ].map(([y,r,c])=>ring(8,a=>vertex(stalk(286+s*r*sin(a),y,r*cos(a)),c,
      .88-.25*sin(a)+.21*cos(a)))),[vertex(stalk(286,462,0),sun)]])
  }

  // The upper edge of the grin dips at centre. Each tooth follows
  // the same arc, with a dark line between its cream-coloured neighbours.
  const mask=(x,y,d)=>drum(x,y,Math.sqrt(313**2-x*x)+d)
  const lip=(x,t,d)=>mask(x,t-19+.0009*x*x-.000433*max(0,x+90)**2,d)
  loft([[vertex(lip(-245,0,3),plum)],...[-228,-199,-142,-82,0,82,142,199,228].map(x=>{
    const h=151*(1-(x/248)**4)
    return [[-h*.42,-24,redwood],[4,1,amber],[0,9,ink],[-h*.28,8,plum],
      [-h*.79,10,ink],[-h,6,plum],[-h-6,0,amber]].map(([y,d,c])=>vertex(lip(x,y,d),c))
  }),[vertex(lip(245,0,3),plum)]])
  for(let i=-3;i<=3;i++){
    const x=61*i,h=54-1.5*i*i
    const tooth=(u,y,d)=>lip(x+31*u,-5-h*y,d)
    const edge=[[-1,0],[-.95,.88],[-.79,1],[.9,.94],[1,0]]
    loft([[vertex(tooth(0,.42,1),oat)],edge.map(([u,y])=>vertex(tooth(u,y,12),redwood)),
      edge.map(([u,y])=>vertex(tooth(.91*u,.91*y+.03,17),oat)),
      [vertex(tooth(0,.47,21),white)]])
  }

  // A single grooved tongue curls out over the lower rim.
  loft([[vertex(drum(-20,-92,244),berry)],...[
    [-21,-99,306,76,28],[-22,-108,346,89,37],[-28,-137,383,90,40],
    [-30,-166,408,88,39],[-41,-200,426,79,34],[-52,-222,438,65,32],[-56,-244,445,43,23]
  ].map(([x,y,z,w,h],i)=>ring(12,(a,j)=>{
    const u=cos(a),k=sin(a),split=j===3&&i<6
    return vertex(drum(x+w*u,y+h*k-(split?7:0),z),split?berry:k>.15?coral:pink,.85-.22*u+.23*k)
  })),[vertex(drum(-60,-259,450),pink)]])

  // A high wink opposite a half-covered pupil. Lifting the lower
  // rim of pink out of the cylinder lets the fingertip tuck under it.
  sweep([[-234,28,0],[-207,77,11],[-174,99,17],[-147,104,19],
    [-116,96,17],[-85,74,15],[-60,42,9],[-41,21,0]].map(([x,y,r])=>
      [mask(x,y,6),r,ink]),6)
  const eye=(x,y,d)=>mask(146+x,61+y,d)
  loft([[vertex(eye(0,0,-37),plum)],...[
    [89,79,3,amber],[84,77,11,redwood],[80,72,22,coral],[70,57,22,ink],
    [65,53,23,oat],[54,47,25,cream]
  ].map(([w,h,d,c])=>ring(14,a=>vertex(eye(w*cos(a),h*sin(a)*(sin(a)>0?.61:1),d),c,.96-.16*sin(a)))),
  [vertex(eye(0,0,32),white)]])
  loft([[vertex(eye(-7,15,14),ink)],ring(12,a=>vertex(eye(-7+34*cos(a),15+33*sin(a),35),plum)),
    [vertex(eye(-7,13,39),ink)]])
  loft([[vertex(eye(-103,1,10),amber)],...[-84,-65,-32,0,31,59,78].map(x=>{
    const f=1-(x/100)**2
    return [[24*f,-25,amber],[78*f,-13,maize],[72*f,18,maize],[63*f,38,sun],[32*f,46,maize],
      [27*f,43,ink],[25*f,14,ink]].map(([y,d,c])=>vertex(eye(x,y-9,d),c))
  }),[vertex(eye(96,1,14),amber)]])

  // One fist is raised. On the other hand a long index finger
  // stretches from the teal cuff to the pulled-down eyelid.
  sweep([[drum(-229,-58,-9),0,ruby],[drum(-294,-55,12),46,cherry],
    [drum(-366,-54,51),42,cherry],[drum(-413,-45,71),45,ruby],
    [drum(-432,-15,89),43,cherry],[drum(-438,16,101),44,teal],
    [drum(-438,37,104),45,jade],[drum(-433,66,111),0,teal]],7,front,paint)
  sweep([[drum(-431,1,86),0,amber],[drum(-430,40,101),45,maize],
    [drum(-422,91,113),45,sun],[drum(-417,123,121),0,maize]],7,front,paint)
  for(let i=0;i<3;i++){
    const y=45+26*i
    sweep([[drum(-449,y,98),0,amber],[drum(-429,y,136),20,maize],
      [drum(-395,y-3,147),19,maize],[drum(-377,y-10,137),16,amber],
      [drum(-377,y-14,111),0,amber]],6,front,paint)
  }
  sweep([[drum(241,-2,6),0,ruby],[drum(302,-18,29),42,cherry],
    [drum(400,-40,63),48,red],[drum(405,-48,124),49,cherry],
    [drum(377,-48,187),44,ruby],[drum(348,-49,220),41,teal],
    [drum(323,-54,242),43,jade],[drum(281,-51,256),0,teal]],7,front,paint)
  sweep([[drum(341,-67,212),0,amber],[drum(316,-56,248),37,maize],
    [drum(285,-56,267),48,maize],[drum(254,-46,270),39,sun],
    [drum(234,-34,264),0,amber]],7,front,paint)
  for(let i=0;i<2;i++){
    const y=-77+26*i
    sweep([[drum(308,y,264),0,amber],[drum(283,y,291),21,maize],
      [drum(256,y-3,297),21,sun],[drum(232,y-1,287),16,amber],
      [drum(229,y,261),0,amber]],6,front,paint)
  }
  sweep([[drum(309,-52,259),0,amber],[drum(286,-28,268),21,maize],
    [drum(257,-9,273),18,sun],[drum(221,-4,275),16,maize],
    [drum(187,-4,285),16,maize],[drum(160,-2,287),0,amber]],7,front,paint)
  return finish(.92045,1,.78129)
}
