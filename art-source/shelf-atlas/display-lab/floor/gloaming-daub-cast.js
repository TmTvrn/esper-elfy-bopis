// Gloaming Daub, Gallery 559. The brush carries a wet ribbon over
// the painter's head. Everything balances on the end of one coil.
import {v,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI,max}=Math
const peach=0xffab80,flame=0xfb754f,clay=0xd45038,rust=0x9b352d
const plum=0x45162d,berry=0x7a2868,ink=0x5a157e,violet=0x8e29b3,lavender=0xd576f1
const gold=0xd28b55,oak=0xac613c,strap=0x653627,leather=0x8c503a
const brass=0x917165,steel=0xc6a994,tin=0x735248
const twill=0xffe5bf,shadow=0xb57e58,linen=0xeac79d,ivory=0xffefcd,white=0xffffe9

export function gloamingDaubCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,635-y,z)
  const gloss=(x,y,z)=>Math.min(1,max(0,-.51*x+.51*y+.699*z)/Math.hypot(x,y,z))**19
  const sheen=(p,n,c)=>vertex(p,c,.8-.22*n.x+.31*n.y+.22*n.z,.36*gloss(n.x,n.y,n.z))

  // A short upright section seats the end of the taper squarely. The
  // front arc hangs lower than the back as each turn comes into view.
  const spring=[[q(271,635,-1),0,rust],[q(271,635,-1),9,clay],[q(271,626,-1),8,flame]]
  for(let i=0;i<=37;i++){
    const t=i/37,a=4.97*PI*t+2.65,r=24+41*t
    spring.push([q(256+r*sin(a),615-139*t+12*cos(a),.84*r*cos(a)),9+5*t,flame])
  }
  spring.push([q(234,437,34),0,clay])
  sweep(spring,7,front,sheen)

  // Under the apron there is a full pear-shaped body.
  loft([[vertex(q(248,490,-20),clay)],...[
    [245,479,45,55,clay],[253,456,85,78,flame],[264,416,109,97,clay],[266,379,99,95,flame],
    [265,331,76,73,flame],[266,293,60,59,peach],[270,263,53,52,clay]
  ].map(([x,y,w,d,c])=>ring(12,a=>vertex(q(x+w*sin(a),y-16*sin(a),-4+d*cos(a)),
    c,.68-.25*sin(a)+.19*cos(a),.35*gloss(sin(a),.39,cos(a))))),
  [vertex(q(276,237,0),rust)]])
  sweep([[q(263,400,53),0,clay],[q(284,422,76),19,clay],
    [q(294,434,107),18,flame],[q(284,447,123),12,flame],
    [q(282,461,128),9,clay],[q(286,471,132),8,flame],
    [q(298,465,143),9,flame],[q(313,458,150),10,peach],
    [q(323,459,151),0,flame]],7,front,sheen)
  sweep([[q(323,396,14),0,clay],[q(349,409,27),17,clay],
    [q(361,428,49),17,flame],[q(350,445,62),12,flame],
    [q(336,460,66),9,clay],[q(333,471,69),8,flame],
    [q(346,478,78),9,flame],[q(360,481,88),10,peach],
    [q(365,486,94),0,flame]],7,front,sheen)

  // Follow the fluted cloth when laying in five dry brush marks.
  // The underside of the curved hem rolls back into the belly.
  function cloth(a,t,lift=0){
    const x=sin(a),z=cos(a),r=t*t
    const hem=17*sin(4*a-1.2)+6*cos(6*a)
    return q(266+t*4+x*(65+71*t+lift),286+142*t-(8+27*t)*x+r*hem,
      (66+65*t+lift)*z-4+6*r*cos(5*a))
  }
  loft([[vertex(q(263,400,-9),shadow)],...[
    [.85,-26,shadow],[1,-13,shadow],[1,0,twill],[.955,1,linen],[.937,1,twill],
    [.65,0,linen],[.33,0,twill],[.13,0,linen],[.11,.5,shadow],[.09,4,twill],[-.01,3,twill],[-.035,-2,shadow]
  ].map(([t,d,c])=>ring(16,a=>vertex(cloth(a,t,d),c,
    .82+.14*cos(5*a)+.08*cos(a)-.11*sin(a)))),[vertex(q(268,275,0),linen)]])
  for(const [a,t,w] of [[.32,.33,.35],[-.1,.517,.23],[.72,.56,.28],[.163,.682,.245],[.711,.793,.232]]){
    const stroke=(x,y,d)=>cloth(a+w*x,t+.064*y-.062*x,d)
    loft([[vertex(stroke(-1,0,3),ink)],...[-.56,-.24,.43,.68].map((x,i)=>
      [[-1,-10],[-1,4],[1,4],[1,-10]].map(([y,d])=>vertex(
        stroke(x+.1*y,y*(i%2?.8:1),d),d<0?berry:i===2?violet:ink))),
      [vertex(stroke(1,-.23,3),violet)]])
  }

  // A crescent brow and a crooked grin share the lean of the neck.
  const head=(x,y,z)=>q(263+x+.29*y,191+y-.29*x,z)
  loft([[vertex(head(1,122,-3),rust)],...[
    [101,43,42,rust,0],[87,56,60,clay,0],[52,65,66,flame,0],
    [21,67,66,flame,0],[0,66,63,flame,5],[-16,65,58,flame,11],
    [-23,57,48,peach,26],[-26,45,34,flame,34],[-25,23,17,clay,16]
  ].map(([y,w,d,c,k])=>ring(14,a=>{
    const x=sin(a),z=cos(a)
    return vertex(head(w*x-(k===34?28:0)*max(0,x)**2,y-k*x*x,d*z),c,.81-.19*x+.07*z,.22*gloss(x,.45,z))
  })),[vertex(head(0,-24,0),flame)]])
  function slash(at,rows,c,edge,tip=0){
    loft([[vertex(at(...rows[0],tip),edge)],...rows.slice(1,-1).map(([x,y,h,d=0])=>
      [[-1,-12],[-1,d],[0,d+1],[1,d],[1,-12]].map(([s,z])=>
        vertex(at(x,y+h*s,z),z<0?edge:c,.98-.058*s))),[vertex(at(...rows.at(-1),tip),edge)]])
  }
  const mask=(x,y,d)=>head(x,y,67-.007*x*x-.004*(y-17)**2+d)
  slash(mask,[[-51,-32],[-26,-19,8],[1,-16,12],[22,-18,16],[37,-23,15],
    [44,-27,10],[46,-39]],white,ivory)
  const iris=(x,y,d)=>mask(27+x,-18+y,d)
  loft([[vertex(iris(0,0,-4),ink)],ring(9,a=>vertex(iris(8*cos(a),-8*sin(a),2),violet)),
    ring(9,a=>vertex(iris(6*cos(a),-6*sin(a),3),ink)),
    [vertex(iris(-2,-3,4),0xffdeff)]])
  slash(mask,[[-45,-6],[-32,3,5],[-17,12,9],[4,19,15],[26,19,19],
    [45,14,18],[54,6,13],[60,-10]],plum,rust)
  slash(mask,[[-38,-2],[-22,7,5,3],[0,12,8,3],[21,11,10,3],
    [42,7,10,3],[51,2,7,3],[57,-8]],ivory,shadow,2)
  for(const [x,y,h] of [[-21,7,5],[-4,11,8],[16,11,10],[34,9,10],[48,4,8]]){
    const notch=(t,d)=>mask(x+.13*t,y+t,d)
    sweep([[notch(-h,3),0,shadow],[notch(-h*.6,4),.82,leather],
      [notch(h*.75,4),.8,strap],[notch(h,3),0,shadow]],4)
  }
  sweep([[head(-51,94,27),0,shadow],[head(-58,80,34),6,linen],
    [head(-53,63,47),5,twill],[head(-35,55,57),5,ivory],[head(-13,56,67),5,twill],
    [head(5,63,64),4,linen],[head(14,80,59),4,twill],[head(16,91,48),0,shadow]],6)

  // A wood handle with a crimped metal ferrule and a fan of bristles.
  // The three fingers of each hand curl around this same axis.
  const handle=(x,y,z)=>q(395+.565*y+.87*x+.19*z,318-y+.46*x-.36*z,113-.51*y+.91*z)
  loft([[vertex(handle(0,-1,0),strap)],...[
    [0,9,9,oak],[4,11,11,gold],[18,10,10,oak],[149,11,11,gold],
    [199,12,12,strap],[201,31,15,oak],[205,43,21,tin],[208,47,22,steel],
    [211,47,22,tin],[226,52,24,brass],[229,53,24,steel],[232,52,23,tin],
    [233,50,21,gold],[244,58,25,twill],[254,63,26,violet],[271,65,28,ink],
    [283,59,24,violet],[287,44,17,ink]
  ].map(([y,w,d,c],i)=>ring(12,(a,j)=>{
    const x=sin(a),z=cos(a),wet=i>12
    return vertex(handle(w*x,y+(wet?3*cos(4*a)+8*x:0),d*z),
      i===14&&j%3?ink:c,.8-.21*x+.24*z+.16*cos(j*9),
      (wet?.27:i>5?.28:.16)*gloss(x,.33,z))
  })),[vertex(handle(-16,285,4),ink)]])
  for(const x of [-43,-27,-13,3,17,30,42]){
    const tuft=(y,d)=>handle(x*(y-160)*.011,y+.12*x,d-.0055*x*x)
    sweep([[tuft(237,21),0,oak],[tuft(246,26),2,gold],
      [tuft(263,27.5),2.6,ink],[tuft(277,23),0,lavender]],4)
  }
  for(const s of [-1,1]){
    const y=s<0?78:172
    const arm=s<0?
      [[head(-23,83,36),0,rust],[q(265,268,71),18,clay],[q(302,279,102),15,flame],
        [q(346,268,110),11,flame],[q(376,256,98),12,clay]]:
      [[q(295,250,-28),0,clay],[q(331,237,-24),16,clay],[q(387,198,-22),11,flame],
        [q(427,167,3),12,clay]]
    sweep([...arm,[handle(-42,y-3,-2),15,flame],[handle(-28,y+1,-1),21,flame],
      [handle(-14,y+1,0),18,peach],[handle(2,y,0),0,flame]],7,front,sheen)
    for(const t of [-13,0,13]){
      const finger=(x,z)=>handle(x,y+t,z)
      sweep([[finger(-31,1),0,clay],[finger(-22,8),8,flame],[finger(-12,12),9,peach],
        [finger(-1,17),8,violet],[finger(11,13),7,ink],[finger(16,6),6,violet],
        [finger(15,-6),0,berry]],6,front,sheen)
    }
  }

  // A loaded swash thins at the centre and curls around the tip.
  // Bright and dark strings of colour follow the brush all the way down.
  sweep([
    [q(520,57,-25),0,ink],[q(502,46,-20),28,ink,23],[q(476,43,-17),31,violet,27],
    [q(450,57,-19),33,ink,30],[q(412,81,-28),26,violet,25],
    [q(365,91,-38),18,ink,17],[q(314,79,-44),17,violet,15],[q(255,57,-48),19,ink,18],
    [q(198,43,-50),27,violet,28],[q(148,43,-54),35,ink,34],[q(105,55,-56),38,violet,36],
    [q(70,77,-49),36,ink,39],[q(56,105,-38),35,violet,36],[q(55,130,-33),27,ink,29],
    [q(60,161,-27),0,ink]
  ],14,front,(p,n,c,i,j)=>vertex(p,j===0&&i%4===0?lavender:j===13?ink:c,.82+.27*n.y+.17*n.z+.46*sin(11*j),
    (i===8||i===11?.61:.19)*gloss(n.x,n.y,n.z)))
  function drip(at,r,c=violet){
    sweep([[at(0),0,ink],[at(.13),1.3*r,ink],[at(.38),.48*r,c],
      [at(.63),.44*r,c],[at(.8),r,violet],[at(.92),.88*r,ink],[at(1),0,ink]],6,front,sheen)
  }
  for(const [x,y,z,h,r] of [[59,127,-34,94,11],[99,73,-54,108,8],[153,57,-55,86,8],
    [215,51,-48,67,7],[274,64,-45,41,5]]){
    drip(t=>q(x+1.6*sin(t*PI*2),y+h*t,z+5*t),r)
  }

  // The paint tin hangs open. Both ends of the leather strap tuck
  // against its sides and the knot of the apron sits behind the neck.
  sweep([[q(155,388,95),0,strap],[q(177,363,105),6,leather,10],
    [q(204,333,107),5,strap,9],[q(246,292,86),5,leather,9],
    [q(277,268,58),6,strap,9],[q(262,248,16),6,leather,10],
    [q(232,250,-48),5,strap,10],[q(182,285,-53),5,leather,9],
    [q(145,320,-30),6,strap,9],[q(113,361,42),7,leather,9],[q(111,383,78),0,strap]],6)
  const bucket=(x,y,z)=>q(133+x+.37*y+.21*z,391-y+.351*x+.12*z,81+z-.13*x)
  const contour=[[.8,1],[1,.72],[1,-.75],[.72,-1],[-.8,-1],[-1,-.67],[-1,.72],[-.74,1]]
  loft([[vertex(bucket(0,-39,0),strap)],...[
    [-39,37,tin],[-35,42,steel],[-31,42,tin],[-29,40,brass],[25,40,brass],
    [27,43,steel],[32,43,tin],[34,37,steel],[31,35,ink],[26,33,violet]
  ].map(([h,w,c])=>contour.map(([x,z],j)=>vertex(bucket(w*x,h,w*z*.79),
    c,.76+.22*z-.23*x+.18*cos(3*j)))),[vertex(bucket(0,26,0),ink)]])
  for(const [x,h,r] of [[-21,30,3],[2,48,5],[19,19,3]]){
    drip(t=>bucket(x+2*t,33-h*t,24+10*max(0,sin(t*2.2))),r)
  }
  for(const s of [-1,1]){
    sweep([[q(216+s,266,-38),0,shadow],[q(192,265,-56),6,linen,8],
      [q(171,265+9*s,-64),7,twill,10],[q(142,276+12*s,-66+14*s),7,linen,10],
      [q(121+10*s,302+12*s,-61+19*s),7,twill,14],
      [q(114+10*s,312+12*s,-62+19*s),0,linen]],5)
    sweep([[q(225+s,257,-34),0,shadow],[q(219,249,-67+s*2),6,linen],
      [q(225+24*s,238,-78),6,twill],[q(222+41*s,243,-77),6,linen],
      [q(220+40*s,253,-75),6,twill],[q(220+20*s,263,-68),6,shadow],
      [q(213+s,275,-52),0,linen]],5)
  }
  for(const s of [-1,1]){
    sweep([[q(205+s,341,102),0,shadow],[q(199+s*3,355,111),8,linen],
      [q(193+5*s,378,122),5,twill,9],[q(187+7*s,408+6*s,128),7,linen,14],
      [q(181+8*s,426+9*s,130),0,twill]],6)
  }
  sweep([[q(225,256,-38),0,shadow],[q(212,255,-54),9,linen],
    [q(211,265,-65),11,twill],[q(216,277,-67),8,linen],[q(227,290,-53),0,shadow]],6)
  return finish(.93631,1,.48068)
}
