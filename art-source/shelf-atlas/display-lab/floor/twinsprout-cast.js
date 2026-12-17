// Twinsprout, Gallery 387. Two buds sharing a rootstock. The two faces
// look in different directions and the leaf collars follow the shoulders.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {cos,sin,max,PI}=Math
const bark=0x452225,russet=0x893d2b,copper=0xcd6844,peach=0xf99c57
const pine=0x253929,ivy=0x65722b,lime=0xadc046,gold=0xc7c952,lemon=0xf5eb81
const ink=0x072e2e,lagoon=0x07615a,teal=0x1ad0a3,mint=0x77f9c2

export function twinsproutCast(){
  const {loft,sweep,vertex,finish}=sculpt()
  function glaze(p,n,c,i,j){
    const {x,y,z}=n
    const key=max(0,-.49*x+.61*y+.62*z)
    const gain=.56+.33*y-.12*x+.28*z+.14*sin(17*i+7*j)
    return vertex(p,c,max(.12,gain*(j===1?.68:j===0?1.27:1)),.074*key**12)
  }
  // Diamond sections make a crease from the stem right through to the tip.
  function blade(base,a,b,tip,width,normal,[root,mid,edge,end],folds=4){
    sweep([[base,0,root],[a,width*.31,mid,width],[b,width*.22,edge,width*.69],
      [tip,0,end]],folds,normal,(p,n,c,i,j)=>{
      const shade=j===folds/2||j===1?root:j===0&&i===1?edge:c
      return glaze(p,n,shade,i,j)
    })
  }

  for(const side of [-1,1]){
    const smile=side===1,turn=smile?.42:.014,tilt=smile?-.19:.11
    const base=smile?v(155,665,11):v(-163,711,-15)
    const head=(x,y,z)=>v(x,y,z).applyAxisAngle(front,tilt).applyAxisAngle(up,turn).add(base)
    // A pear profile with a pointed chin. The shallow last two sections
    // are the citron face that emerges from the warm outer husk.
    const profile=[[0,-105],[47,-81],[82,-46],[87,1],[69,38],[35,71],
      [0,122],[-35,71],[-69,38],[-87,1],[-82,-46],[-47,-81]]
    loft([[-90,0,bark],[-49,.93,bark],[3,1.16,russet],[56,1.06,ivy],
      [85,.93,gold],[96,0,lemon]].map(([d,k,c])=>k?profile.map(([x,y],j)=>{
        const p=head(x*k,y*(.45+.55*k)-(d<56&&j===6?18:0),d)
        return vertex(p,j===6&&d>0?lemon:c,.79+y*.002-x*.001+.25*sin(j*1.7),
          d===85&&j===8?.11:0)
      }):[vertex(head(0,-12,d),c)]))

    // Five keeled, overlapping sepals. The tips flare independently
    // round the back of the bud, leaving the leaves room to unfold.
    for(let j=-2;j<=2;j++){
      const a=.969*j
      const petal=(r,y)=>head(r*sin(a),y,-r*cos(a))
      const out=petal(1,0).sub(base),outer=Math.abs(j)===2
      sweep([[petal(32,-96),0,bark],[petal(84,-38),24,bark,61],
        [petal(109,8),40,outer?copper:russet,66],
        [petal(77,77),31,j===-1?peach:copper,55],
        [petal(33,(outer?92:128)+13*sin(j*2.5)),0,russet]],4,out,
        (p,n,c,i,k)=>glaze(p,n,k===1?bark:k===0&&i===2?copper:c,i,k))
    }

    // Raised enamel. Each little lozenge or wedge has a deep tenon
    // under the skin, so the thin edges stay sharp in profile.
    function enamel(x,y,outline,c,highlight){
      const skin=(x,y)=>96-.12*Math.hypot(x,y+12)
      loft([[vertex(head(x,y,skin(x,y)-22),ink)],
        outline.map(([u,t,pigment])=>vertex(head(x+u,y+t,skin(x+u,y+t)+3),pigment??c)),
        [vertex(head(x,y,skin(x,y)+6),highlight)]])
    }
    const eye=(x,y,w,h)=>enamel(x,y,[[0,-h,lagoon],[w,1],[0,h],[-w,0]],ink,0x07463f)
    if(smile){
      eye(-38,4,27,29)
      eye(53,-7,15,18)
      enamel(6,-49,[[-52,20],[4,-23,0xb04e36],[52,13],[2,7]],0x301524,0x441c25)
    }else{
      eye(-44,-7,19,27)
      enamel(27,4,[[-25,-11],[29,12],[24,27]],ink,ink)
      enamel(28,-3,[[-25,-4],[29,-4],[29,8]],ink,lagoon)
      enamel(0,-51,[[6,-16],[4,18],[-3,25],[-5,8]],0x36211f,ink)
    }

    const stem=head(0,144,5)
    sweep([[head(2,86,0),0,pine],[head(0,114,3),14,ivy],[stem,9,ivy],
      [head(-4,152,3),0,lime]],5,front,glaze)
    for(const s of [-1,1]){
      const h=(x,y,z)=>head(s*x,y,z)
      const high=smile===(s===1)
      blade(h(3,130,4),h(61,177,5),h(122,high?179:162,19),
        h(high?198:173,high?146:115,55),64,v(-.14,.95,.36),
        [pine,ivy,lime,gold],6)
    }

    // Fluted branching stalks wind in opposite directions. A slender
    // green stripe follows the bend from the waist up under each collar.
    const pt=(x,y,z=0)=>v(side*x,y,z+side*10)
    const collar=smile?511:557
    sweep([[pt(16,293),0,bark],[pt(39,326),64,russet],[pt(80,380),49,copper],
      [pt(132,collar-74),51,russet],[pt(145,collar-14),55,russet],
      [pt(157,collar+49),52,ivy],[pt(167,collar+95),0,bark]],7,front,
      (p,n,c,i,j)=>glaze(p,n,j===0||j===4?(i===3?0x99a64a:0x6e622e):j===6||j===3?bark:c,i,j))
    for(let j=0;j<7;j++){
      const a=j*2*PI/7+.17*side,reach=129+14*sin(5*j)
      const leaf=(r,y)=>pt(157,collar+y).add(v(sin(a)*r,0,cos(a)*r))
      blade(leaf(13,58),leaf(59,33),leaf(reach*.80,1),
        leaf(reach,-53-16*sin(j*2)+15*side*sin(a)),49,v(sin(a)*.67,1,cos(a)*.67),
        [pine,j%2?lime:ivy,j%2?ivy:lime,j%3?ivy:gold])
    }

    // One pointing finger and an upturned thumb on each hand. The other
    // two knuckles curl toward the palm, underneath the outstretched tip.
    const y=smile?502:535
    const hand=(x,h,z)=>pt(x,y+h*1.13,z)
    sweep([[pt(126,collar),0,pine],[pt(190,collar-9),38,ivy],
      [hand(261,-31,36),29,gold],[hand(300,-10,34),24,lime],
      [hand(353,9,28),21,gold],[hand(391,12,30),0,ivy]],6,front,glaze)
    sweep([[hand(335,6,26),0,ivy],[hand(357,9,27),32,ivy,38],
      [hand(395,13,30),31,gold,36],[hand(411,13,36),0,ivy]],5,front,glaze)
    sweep([[hand(360,18,30),0,ivy],[hand(399,32,43),17,gold],
      [hand(470,28,46),14,gold],[hand(501,29,40),0,ivy]],5,front,glaze)
    sweep([[hand(351,8,26),0,ivy],[hand(356,32,46),19,gold],
      [hand(360,69,56),14,lime],[hand(348,96,61),0,lemon]],5,front,glaze)
    for(let j=0;j<2;j++){
      const knuckle=(x,h,z)=>hand(x,h-j*20,z-j*6)
      sweep([[knuckle(429,11,36),0,ivy],[knuckle(414,8,52),17,gold],
        [knuckle(383,8,55),15,lime],[knuckle(368,7,46),0,ivy]],4,front,glaze)
    }

    // Bent knees and an upturned, copper slipper on either side.
    sweep([[pt(46,311),0,pine],[pt(130,248,-5),55,ivy],[pt(236,182),37,lime],
      [pt(255,139,4),29,gold],[pt(282,88,10),20,ivy],[pt(307,47,22),28,lime],
      [pt(315,19,22),0,pine]],6,front,glaze)
    loft([[0,333,0,bark],[0,325,40,russet],[28,334,52,copper],[52,309,31,copper],
      [64,314,0,peach]].map(([h,x,r,c])=>r?ring(6,t=>{
        const toe=cos(t)*side,tip=toe>.99
        const extension=tip?(h===0?78:h===28?17:0):0
        return vertex(pt(x+toe*r+extension,h+(tip&&h===0?4:0),21-sin(t)*r*.66),
          toe<0?bark:c,.9+.24*h/54-.23*sin(t))
      }):[vertex(pt(x,h,21),c)]))
  }

  // The central root and five buttresses spread out onto the plinth.
  sweep([[v(0,20,0),0,bark],[v(0,76,2),65,russet],[v(-8,139,0),59,ivy],
    [v(7,238,5),93,copper],[v(0,317,1),105,russet],[v(0,365,3),0,bark]],
    9,front,(p,n,c,i,j)=>glaze(p,n,j%3===1?lime:c,i,j))
  for(let j=0;j<5;j++){
    const a=j*2*PI/5+.1
    const root=(r,h)=>v(r*sin(a),h,r*cos(a)*.88)
    sweep([[root(18,154),0,pine],[root(40,100),37,ivy],[root(109,55),30,russet],
      [root(168,41),22,russet],[root(213,0),0,copper]],5,up,
      (p,n,c,i,k)=>glaze(p,n,k?c:lime,i,k))
  }

  // A woven vine borders a skirt of dried leaves. Each seed pod has
  // two turquoise inlays, split like the little leaves on both heads.
  for(const part of [-1,1]){
    loft(ring(20,a=>ring(4,t=>{
      const r=144+12*part*cos(5*a)+13*cos(t)
      const p=v(r*sin(a),339+13*part*sin(5*a)-6*sin(a)-14*sin(t),r*cos(a)*.78)
      return vertex(p,sin(t)<-.9?gold:part===1?ivy:0x958334,.66-.29*sin(t))
    })),true)
  }
  for(let j=0;j<8;j++){
    const a=PI*j/4+.14,b=a-PI/8,dir=v(sin(b),0,cos(b))
    const at=(r,y,t=0)=>v((r*sin(a)+t*cos(a))*1.13,y,(r*cos(a)-t*sin(a))*.77)
    const skirt=(r,y)=>v(r*sin(b)*1.13,y,r*cos(b)*.77)
    blade(skirt(67,336),skirt(112,273),skirt(153,233),
      skirt(j%2?225:203,j%2?167:149),74,dir,[bark,russet,copper,peach])
    const h=285+13*cos(a*2.5)
    const pod=[[0,-64],[46,-16],[39,19],[0,65],[-39,19],[-46,-16]]
    loft([[vertex(at(96,h),bark)],
      pod.map(([x,y])=>vertex(at(172,h+y,x),y>0?copper:bark)),
      [vertex(at(206,h),copper)]])
    for(const s of [-1,1]){
      const line=[[2,-36,189],[24,-6,191],[20,25,185],[5,10,201]]
      if(s<0)line.reverse()
      loft([[vertex(at(149,h,13*s),lagoon)],
        line.map(([x,y,z])=>vertex(at(z,h+y,x*s),y>20?mint:teal)),
        [vertex(at(201,h-2,12*s),teal)]])
    }
  }
  return finish(1,.92031,.32229)
}
