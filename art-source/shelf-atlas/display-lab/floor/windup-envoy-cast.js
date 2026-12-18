// Windup Envoy, Gallery 329. The key doubles as the silhouette behind
// the marching cap. The dials and boiler share a turned brass bezel.
import {v,ring,up,front,sculpt} from './cast-loft.js'

const {sin,cos,PI,max}=Math
const pewter=0x756b71,tin=0x5c545c,steel=0xa49c95,shadow=0x38313d,ink=0x221824
const brass=0xb47839,gilt=0xeaba73,bronze=0x855022,umber=0x482a20
const red=0xa03935,lacquer=0xc54c3c,wine=0x64232a,sole=0x3f2630
const paper=0xf2cd92,ember=0xff7504,lamp=0xffa213

export function windupEnvoyCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,632-y,z)
  const metal=(p,n,c)=>vertex(p,c,.76-.28*n.x+.4*n.y+.17*n.z,
    .25*max(0,.55*n.y-.46*n.x+.69*n.z)**13)
  function turn(x,z,rows,n=8){
    loft(rows.map(([y,w,d,c])=>{
      if(!w)return [vertex(q(x,y,z),c)]
      return ring(n,a=>{
        const u=sin(a+PI/n),t=cos(a+PI/n)
        return vertex(q(x+w*u,y,z+d*t),c,.78-.32*u+.24*t,.061*max(0,t*.76-u*.64)**30)
      })
    }))
  }
  function bezel(x,y,z,w,h,n,tilt=0){
    const at=(u,t,d,c,s=0)=>vertex(q(x+u,y-t,z+d+u*tilt),c,1,s)
    loft([[at(0,0,-37,ink)],...[
      [1,-13,umber],[1,2,bronze],[.91,9,gilt],[.78,9,brass],[.76,1,n===12?paper:ink]
    ].map(([k,d,c])=>ring(n,a=>{
      const u=cos(a+PI/n),t=sin(a+PI/n)
      return at(u*w*k,t*h*k,d,c,c===gilt?.34*max(0,t*.8-u*.6)**6:0)
    })),[at(0,0,3,n===12?paper:ink)]])
  }

  // Bell-shaped iron kettle and a cap that catches the light along
  // the top rim. The flared housing shades the upper edge of the coat.
  turn(286,4,[[493,0,0,ink],[482,95,89,shadow],[451,161,137,tin],
    [435,173,150,brass],[423,171,149,gilt],[412,168,147,pewter],
    [264,128,122,tin],[236,110,100,shadow],[223,0,0,shadow]])
  turn(286,7,[[289,0,0,shadow],[279,124,120,bronze],[267,139,135,gilt],
    [258,141,134,shadow],[199,136,132,tin],[125,111,109,pewter],
    [96,69,74,steel],[91,0,0,tin]])
  turn(286,4,[[106,0,0,shadow],[95,56,53,shadow],[87,50,49,brass],
    [77,48,46,gilt],[70,45,44,red],[31,36,37,wine],[26,36,37,brass],
    [8,0,0,gilt]],6)

  // Dial graduations are tiny wedge stamps. The hands on both clocks
  // lean towards two, as they do on the print.
  for(const s of [-1,1]){
    const x=286+54*s,z=134,t=-s*.22
    bezel(x,171,z,45,45,12,t)
    for(let i=0;i<12;i++){
      const a=i*PI/6,r=i%3===0?22:26
      const mark=(u,v,h)=>vertex(q(x+u,171-v,z+h+t*u),umber)
      const P=(d,k,h)=>mark(d*cos(a)-k*sin(a),d*sin(a)+k*cos(a),h)
      loft([[P(28,0,-2)],[P(34,-2,3),P(34,2,3),P(r,0,4)],[P(30,0,5)]])
    }
    const needle=(u,v,r,c)=>[q(x+u,171-v,z+6+t*u),r,c]
    sweep([needle(-9,-9,0,wine),needle(-5,-5,8,red),needle(2,1,6,red),needle(18,21,0,wine)],5,front,metal)
  }
  bezel(286,233,140,76,34,4)
  for(const y of [227,239]){
    sweep([[q(238,y,144),0,bronze],[q(244,y,145),4,brass],
      [q(328,y,145),4,gilt],[q(334,y,144),0,bronze]],4,up)
  }
  bezel(286,366,145,78,73,8)
  const coil=[]
  for(let i=0;i<=18;i++){
    const a=i*PI/3
    coil.push([q(286+43*sin(a),414-i*5.5,145+24*cos(a)),i===0||i===18?0:11,
      cos(a)>.55?lamp:ember])
  }
  sweep(coil,4,up,(p,n,c)=>vertex(p,c,.84+.28*n.y+.29*n.z))

  // Brass key in two pierced octagons. Each runs along the incline
  // of the stem and has an inner face visible through the opening.
  sweep([[q(270,262,-57),0,umber],[q(267,235,-113),32,bronze],
    [q(264,214,-142),37,brass],[q(262,201,-156),35,gilt],
    [q(256,190,-162),24,bronze],[q(219,110,-221),24,brass],
    [q(217,91,-225),0,umber]],6,up,metal)
  for(const s of [-1,1]){
    const x=219+78*s,y=109-14*s
    loft([[43,-17,bronze],[85,-17,bronze],[85,9,brass],[43,16,gilt]]
      .map(([r,d,c])=>ring(8,a=>{
        const u=cos(a+PI/8),w=sin(a+PI/8)
        return vertex(q(x+u*r,y-w*r-.12*u*r,-217+d+.34*w*r),c,.83+.36*w-.27*u)
      })),true)
  }

  // The red coat separates into leaves and repeats the gold dash
  // along the back. Each shoulder is a second, shorter layer.
  for(const i of [-3,-2,-1,1,2,3]){
    const a=i*PI/3.64,d=v(sin(a),0,cos(a))
    const p=(r,y)=>q(286+r*d.x,y,2+.94*r*d.z)
    const h=429+21*cos(i*2)
    sweep([[p(105,233),0,wine],[p(137,267),17,wine,48],[p(176,h-12),17,red,62],
      [p(180,h),14,gilt,62],[p(177,h+5),0,wine]],4,d)
    sweep([[p(102,202),0,wine],[p(134,220),14,wine,59],
      [p(185,264),16,red,73],[p(192,274),12,gilt,72],[p(197,278),0,wine]],4,d)
    sweep([[p(150,304),0,bronze],[p(171,324),6,brass,14],
      [p(188,h-37),8,gilt,14],[p(177,h-26),0,bronze]],4,d)
  }

  // Left arm trails, right fist rises. Broad square fists retain
  // octagonal cuffs in red vitreous enamel.
  sweep([[q(194,253,0),0,shadow],[q(153,276,14),36,tin],[q(111,318,10),33,pewter],
    [q(66,382,6),28,tin],[q(60,389,6),37,red],[q(45,415,5),39,wine],
    [q(39,425,6),39,gilt],[q(34,431,7),36,bronze],[q(29,458,8),35,tin],
    [q(32,475,8),0,shadow]],6,front,metal)
  sweep([[q(369,259,18),0,shadow],[q(421,277,31),42,tin],[q(455,310,69),45,pewter],
    [q(471,309,106),36,tin],[q(480,300,129),44,wine],[q(487,297,158),46,red],
    [q(493,293,174),47,gilt],[q(495,290,181),43,bronze],[q(502,284,210),44,pewter],
    [q(505,278,227),37,tin],[q(509,274,234),0,shadow]],6,up,metal)
  for(const s of [-1,1]){
    const x=286+s*88
    sweep([[q(x,281,73),0,umber],[q(x,281,133),24,bronze],
      [q(x,281,146),22,gilt],[q(x,281,154),0,brass]],7,up,metal)
  }

  // The marching boot rocks on its heel. The brass podium touches
  // only the two back corners. Its partner is still in the air.
  for(const s of [-1,1]){
    const x=286+s*70
    sweep([[q(x,427,0),0,shadow],[q(x,456,18*s),52,tin],
      [q(x+13*s,487,48*s),40,steel],[q(x+22*s,510+10*s,79*s),37,tin],
      [q(x+26*s,518+11*s,91*s),41,red],[q(x+27*s,541+17*s,110*s),42,wine],
      [q(x+28*s,560+17*s,122*s),0,shadow]],6,front,metal)
    const X=x+s*27,Y=s>0?576:543,Z=s>0?132:-94
    const row=(y,w,d,c)=>ring(4,a=>{
      const u=cos(a+PI/4),t=-sin(a+PI/4)
      return vertex(q(X+w*u,Y+y-t*d*.5*s,Z+t*d),c,1-.29*u-.15*t)
    })
    loft([[vertex(q(X,Y+25,Z),ink)],row(22,66,85,sole),row(15,67,87,wine),
      row(-18,68,84,lacquer),row(-24,56,67,brass),row(-28,43,50,wine),
      [vertex(q(X,Y-33,Z),wine)]])
  }
  return finish(.74822,1,.85147)
}
