// Huskwing, Gallery 170. A pair of scalloped, wine-red wings form
// the coat. Pale hands curl over the leading edges of both wings.
import {v,ring,front,sculpt} from './cast-loft.js'

const {sin,cos}=Math
const ink=0x1b1421,plum=0x2b1d2d,cloak=0x48304d,fold=0x624059,hem=0x946882
const wine=0x77273e,rose=0xaa415a,cherry=0x912d4c,berry=0x591b38
const peach=0xf2c5b3,shell=0xd2a698,scar=0xa3656a,amber=0xffde87,cream=0xfff5b1

export function huskwingCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,635-y,z)
  // A pointed breast and the dark cowl are visible between the folds.
  loft([[vertex(q(-3,576,27),ink)],...[
    [418,71,69,plum],[307,96,83,berry],[230,109,88,wine],[169,102,89,plum],
    [126,77,71,ink],[92,52,52,cloak],[70,23,24,plum]
  ].map(([y,w,d,c])=>ring(8,a=>vertex(q(w*sin(a),y,-8+d*cos(a)),c,
    .78+.29*cos(a)-.22*sin(a)))),[vertex(q(2,64,1),ink)]])

  for(const s of [-1,1]){
    const wing=(x,y,z)=>q(s*x,y,z)
    // Each column starts at the hem and finishes on the high collar.
    // The inner skin doubles back from the centre of the spine.
    const ribs=[
      [.108,635,254],[.239,543,227],[.34,566,207],[.49,482,168],
      [.715,524,99],[.93,406,90],[1.2,442,124],[1.52,369,152],
      [1.79,445,164],[2.199,504,117],[2.674,450,98],[3.19,535,109]
    ]
    function pos(i,t,d){
      const [a,y,h]=ribs[i]
      const r=d*(1-.19*t+.17*sin(t*Math.PI)*sin(Math.PI*i/11))
      return wing(174*r*sin(a)+14*t/(1+i),y+(h-y)*t,132*r*cos(a))
    }
    const rows=[[0,wine],[.13,berry],[.31,cherry],[.51,plum],[.74,cloak],[.91,plum],[1,hem]]
    const cap=i=>[vertex(pos(i,.5,.87),plum)]
    loft([cap(0),...ribs.map((_,i)=>{
      const outside=rows.map(([t,c],k)=>vertex(pos(i,t,1),
        k===2&&i%2?rose:i===0?hem:k===3&&i%3?plum:c,.81+.2*cos(2*i)-.14*s))
      const inside=rows.map(([t],k)=>vertex(pos(i,t,.76),k===6?cloak:ink,.88-.13*s))
      const edge=[...outside,...inside.toReversed()]
      return s>0?edge.toReversed():edge
    }),cap(11)])
    // The spiral rolls out from a clean inner point to meet the
    // leading edge. Each edge is slightly raised above the fabric.
    const spiral=[[17,281,99,0],[55,349,119,14],[93,403,121,13],
      [134,401,96,13],[155,365,80,11],[140,331,94,11],
      [108,327,108,10],[100,345,117,7],[115,362,111,7],[133,348,99,0]]
    sweep(spiral.map(([x,y,z,r],i)=>[wing(x,y,z),r,i<2?wine:cherry]),5)
    sweep([[wing(40,552,82),0,scar],[wing(49,540,126),10,peach],
      [wing(54,517,93),0,scar]],4)
    sweep([[wing(114,461,97),0,scar],[wing(116,449,107),7,peach],
      [wing(118,434,95),0,scar]],4)

    // Two dark feathered horns, flared into broad pennants.
    sweep([[wing(22,159,43),0,plum],[wing(42,133,67),15,wine,13],
      [wing(62,82,61),22,rose,29],[wing(96,46,52),24,cherry,40],
      [wing(127,35,43),19,wine,32],[wing(157,43,36),9,berry,19],
      [wing(181,66,20),0,plum]],6)
    sweep([[wing(41,132,61),0,wine],[wing(72,85,83),6,rose],
      [wing(103,28,76),9,rose],[wing(134,41,65),7,hem],
      [wing(122,61,62),7,rose],[wing(106,54,70),6,hem],[wing(116,43,63),0,berry]],4)

    // Each forefinger slips down the outer face of its wing.
    sweep([[wing(69,223,12),0,plum],[wing(70,215,64),19,cloak],
      [wing(60,220,101),18,scar],[wing(52,230,119),12,shell],
      [wing(46,244,120),0,scar]],6)
    for(let i=0;i<3;i++){
      const x=42+i*15,y=219-i*4
      sweep([[wing(x+10,y+11,94),0,scar],[wing(x+7,y,119),10,scar],
        [wing(x-3,y+2,136),10,shell],[wing(x-9,y+17,139),8,scar],
        [wing(x-11,y+38,134),0,plum]],5)
    }
  }

  // The pale beak is pulled to a single long point. Winged lids
  // leave only narrow, warm crescents above the two red marks.
  loft([[vertex(q(0,252,144),peach)],...[
    [199,22,14,108,shell],[166,43,27,88,shell],[137,47,31,77,peach],
    [118,38,31,70,scar],[103,24,23,68,plum]
  ].map(([y,w,d,z,c])=>ring(8,a=>vertex(q(w*sin(a),y+14*cos(a),z+d*cos(a)),
    c,.83+.22*cos(a)-.17*sin(a)))),[vertex(q(0,84,48),plum)]])
  for(const s of [-1,1]){
    const eye=(x,y,d)=>q(23*s+x,159+y+.34*x*s,114+d-.43*x*s)
    const lens=[[-23,-12],[-16,3],[-3,13],[9,12],[18,5],[23,-10]]
    loft([[vertex(eye(0,0,-31),berry)],...[[1,0,berry],[.85,6,ink],[.49,7,ink],[.39,7,amber]].map(([k,d,c])=>
      lens.map(([x,y])=>vertex(eye(k*x,k*y+(k<.5?4:0),d),c))),[vertex(eye(0,5,9),cream)]])
    sweep([[eye(-4,0,-12),0,scar],[eye(-2,10,2),7,cherry],
      [eye(-6*s,36,6),0,berry]],4)
  }
  return finish(.57912,1,.44075)
}
