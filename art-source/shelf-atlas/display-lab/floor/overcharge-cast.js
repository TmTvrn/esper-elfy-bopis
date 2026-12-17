// Overcharge, Gallery 332. Sloped riveted armour, square fists touching
// at the hot edge and the needle on the last mark of the belly dial.
import {v,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI}=Math
const olive=0x645826,oil=0x352d16,brass=0xa18150,hide=0x593829
const iron=0x854e30,rust=0xad461e,dark=0x291815,coal=0x170f0d
const hot=0xff8c16,red=0xc94309,amber=0xffad23,enamel=0xf4d093
const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
const cube=(x,y,z)=>(a,b,c)=>v(x+a,y+b,z+c)

export function overchargeCast(){
  const {loft,prism,vertex,finish}=sculpt()
  function block(at,w,h,d,back,face,cap=face){
    const row=(c,k)=>corners.map(([a,b])=>
      vertex(at(w*a,h*b,d*c),b>0&&c>0?cap:k,.76+.34*b-.23*a+.14*a*b*c))
    prism(row(-1,back),row(1,face))
  }

  // Narrow bottom casting flaring out into broad shoulders. The raised
  // lamps sit on a brown leather belt inset into the barrel.
  loft([[vertex(v(0,238,-17),dark)],...[
    [255,184,173,oil],[391,244,212,oil],[620,257,233,olive],
    [759,214,184,olive]
  ].map(([y,w,d,c],i)=>ring(10,(a,j)=>vertex(v(w*sin(a),y-16*sin(a),d*cos(a)-12),
    (i===2&&j%3===1)?rust:c,.84-.29*sin(a)+.21*cos(a)+.1*cos(j*5+i*3)))),
  [vertex(v(0,785,0),oil)]])
  const belt=(a,y,t)=>v((244+t)*sin(a),347+y-17*sin(a),-12+(219+t)*cos(a))
  prism(...[-1,1].map(s=>ring(10,a=>vertex(belt(a,31*s,0),s>0?iron:dark,.83-.26*sin(a)))))
  for(let j=0;j<8;j++){
    const a=.25*PI*j
    const dial=(r,k,c)=>corners.map(([x,y])=>vertex(belt(a+x*r,y*234*r,k),c,.97+.29*y-.1*x))
    loft([[vertex(belt(a,0,-35),oil)],dial(.164,5,iron),dial(.093,15,brass),
      dial(.081,23,red),[vertex(belt(a,0,26),hot)]])
  }

  // The same semicircle forms the metal housing and the illuminated
  // recess, so there is no separate glass or decal over the pointer.
  const arc=(r,d,c)=>Array.from({length:11},(_,i)=>{
    const a=i*PI/10,x=r*cos(a),y=r*sin(a)
    return vertex(v(x,402+y,217+d-x*x*.00136),c,.92+.19*sin(a)+.12*cos(11*a))
  })
  loft([[vertex(v(0,465,64),oil)],arc(158,-56,oil),arc(155,24,brass),
    arc(133,27,iron),arc(129,22,red),[vertex(v(0,405,259),amber)]])
  block((x,y,z)=>v(60+x,427+.386*x+y,266-.167*x+z),61,9,9,dark,oil,brass)
  loft([[vertex(v(0,405,188),dark)],ring(7,a=>
    vertex(v(28*cos(a),405+28*sin(a),283),iron,.89+.41*sin(a))),
    [vertex(v(0,405,289),brass)]])

  // The brim, visor, and grin share a slight tilt to the left.
  const head=(x,y,z)=>v(x+.113*(y-821),y-.135*x,z-.00146*x*x)
  loft([[vertex(head(0,726,-5),oil)],...[
    [762,131,142,olive],[856,158,132,olive],[948,153,147,olive]
  ].map(([y,w,d,c])=>ring(8,a=>vertex(head(w*sin(a+.3927),y,d*cos(a+.3927)-3),
    c,.9-.26*sin(a)+.16*cos(a)))),[vertex(head(0,957,0),brass)]])
  prism(...[-1,1].map(k=>[[-126,-42],[0,-45],[126,-42],[126,42],[0,45],[-126,42]]
    .map(([x,y])=>vertex(head(x,894+y,143+30*k),coal))))
  // Individual enamel slabs ride the arc of the smiling jaw.
  const grin=(x,y,z)=>head(x,818+y+.00195*x*x,165+z)
  block(grin,118,37,21,hide,dark,dark)
  for(let i=-2.5;i<=2.5;i++){
    const x=i*36
    prism(...[-1,1].map(k=>corners.map(([a,b])=>vertex(
      grin(x+a*(15+b),25*b,18+16*k),k>0?enamel:oil,.83+.22*b-.047*i))))
  }
  block((x,y,z)=>head(x*(1-.003*y),950+y,24+z*(1-.002*y)),163,28,165,olive,iron,olive)
  block(cube(0,615,-207),158,164,70,iron,oil,rust)
  block(cube(-41,744,-311),90,19,59,hot,red)
  for(let i=0;i<3;i++)block(cube(0,553+i*52,-284),125,17,16,oil,hide)

  for(const s of [-1,1]){
    block((x,y,z)=>head(57*s+x,y+900,z+167),8,8,12,red,amber)
    // The two strong diagonals through the knees carry the weight to
    // a short flat sole on each flared boot.
    const stance=s*86
    loft([[vertex(v(82*s,379,0),oil)],...[
      [143,307,-23,97,102,oil],[231,224,35,91,93,olive],
      [244,131,2,77,85,oil],[254,136,0,90,93,rust],[263,63,0,94,92,iron]
    ].map(([x,y,z,w,d,c])=>corners.map(([u,t])=>
      vertex(v(x*s+w*u,y-(y>175?29:6)*u*s,z+stance*(y>288?.32:1)+d*t),c,.74-.18*u+.26*t))),
    [vertex(v(s*263,35,stance),oil)]])
    const boot=(x,y,z)=>v(s*243+x*(1-.0024*y)+.125*z*s,(41+y)*(1-.0009*z),stance+z+21)
    block(boot,72,41,105,oil,brass,hide)

    // Shoulder housings and elbows sit behind the angled gauntlets.
    const shoulder=(x,y,z)=>v(291*s+x+s*y*.42,785+y-s*x*.39,z+12)
    prism(...[-1,1].map(k=>[[-104,-65],[101,-65],[114,43],[62,90],[-69,90],[-116,40]]
      .map(([x,y],j)=>vertex(shoulder(x,y,k*119),j<2?hide:j===3||j===4?iron:rust,.87+.004*y-.0019*x+.28*k))))
    block((x,y,z)=>shoulder(x,21+y,119+z),19,17,9,oil,brass)
    block((x,y,z)=>v(303*s+x-.18*s*y,680+y,z-.54*y+114),77,106,96,oil,olive)
    const sleeve=(x,y,z)=>v(262*s+x-.26*s*z,644+y-.21*x*s,238+z+.31*x*s)
    prism(...[-1,1].map(k=>[[-102,-51],[-65,-87],[76,-87],[108,58],[53,94],[-77,94]]
      .map(([x,y],j)=>vertex(sleeve(x,y,94*k),j===1||j===2?hide:j===4?brass:olive,.86+.0041*y-.0024*x+.16*k))))
    block((x,y,z)=>v(103*s+x,677+y-.16*x*s,270+z),73,94,71,oil,olive,brass)
    for(let i=-1;i<=1;i++){
      const at=(x,y,z)=>v(s*63+x,676+65*i+y-.105*x*s,342+z-13*i*i-.09*x*s)
      loft([[vertex(at(0,0,-63),oil)],corners.map(([x,y])=>vertex(at(60*x,33*y,-4),oil)),
        corners.map(([x,y])=>vertex(at(54*x,23*y,29),x*s<0?red:iron,.74+.27*y)),
        [vertex(at(-8*s,2,41),amber)]])
    }
  }
  return finish(.85678,1,.70901)
}
