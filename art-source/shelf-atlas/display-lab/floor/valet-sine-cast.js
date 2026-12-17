// Valet Sine, Gallery 629. A split black coat and silver pin below
// a crescent smile. The raised fingertip sets a halo vibrating.
import {v,ring,sculpt,front} from './cast-loft.js'

const {sin,cos,max}=Math
const ink=0x100f18,black=0x1d1924,cloth=0x2c2835,fold=0x4b4759,shoe=0x242332
const slate=0x666074,steel=0x9792a5,silver=0xd6d4df,pearl=0xfff6f1,glint=0xebf6ff

export function valetSineCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,635-y,z)
  const lustre=(x,y,z)=>max(0,-.57*x+.52*y+.63*z)**16
  const shade=(p,n,c)=>vertex(p,c,.74-.32*n.x+.24*n.y+.29*n.z,.16*lustre(n.x,n.y,n.z))

  // One knee in front of the other, the right heel turned out. A
  // single silver thread runs down the outside of both trouser legs.
  for(const s of [-1,1]){
    const leg=(x,y,z)=>s<0?q(310+x,y,z+6):q(337+x,y,z-14)
    loft([[vertex(leg(3,580,0),ink)],...[
      [1,566,13,13,black],[1,558,13,13,cloth],[-3,514,11,12,black],
      [-4,461,16,14,cloth],[3,427,15,16,black],[1,409,15,17,cloth],
      [2,358,19,18,black],[3,314,16,13,ink]
    ].map(([x,y,w,d,c])=>ring(9,(a,j)=>{
      const piped=y>393&&(s<0?j===7:j===2)
      return vertex(leg(x+w*sin(a)+.005*(566-y)*(s+1),y,d*cos(a)),
        piped?silver:c,.74-.23*sin(a)+.27*cos(a))
    })),[vertex(leg(6,286,0),ink)]])
    const foot=(x,y,z)=>s<0?leg(x+.18*z,y,z):leg(.71*x+.82*z,y,-.71*x+.56*z)
    loft([[vertex(foot(0,635,6),ink)],...[
      [635,12,31,19,ink],[630,14,42,24,black],[626,14,41,23,shoe],[618,14,38,20,shoe],
      [606,13,29,13,black],[588,12,18,3,shoe],[562,12,13,0,ink]
    ].map(([y,w,d,t,c],row)=>ring(8,(a,j)=>vertex(foot(w*sin(a),y,t+d*cos(a)),
      row===2&&!j?pearl:row===3&&!j?steel:c,.78+.24*cos(a)-.28*sin(a),.09*lustre(sin(a),.33,cos(a))))),
      [vertex(foot(0,548,0),ink)]])
  }

  // Dive back between the two tails at the front, then close this
  // narrow cut at the waist. The folds continue into the high collar.
  const outline=[[-.18,.96],[-.04,.03],[.04,.03],[.22,.95],[.8,.64],[1,-.09],
    [.71,-.7],[0,-1],[-.71,-.74],[-1,0],[-.79,.62]]
  const coat=[
    [327,364,58,43,black,22],[328,355,57,42,cloth,19],[332,307,49,38,black,6],
    [336,269,39,25,cloth,0],[340,242,29,21,black,0],[339,231,29,21,cloth,0],
    [337,198,38,27,cloth,0],[337,158,51,32,fold,0],[338,134,54,27,black,0],
    [339,123,30,21,cloth,0],[339,119,21,19,ink,0],[338,111,18,17,black,0],
    [337,102,18,17,cloth,0]
  ]
  loft([[vertex(q(327,355,-18),ink)],...coat.map(([x,y,w,d,c,hem],i)=>
    outline.map(([u,z],j)=>{
      const opening=j===1||j===2,f=i>2?1:i*.48
      const t=opening?f+(1-f)*z:z
      return vertex(q(x+w*u,y+hem*(z+.43*u),d*t),opening&&i<4?ink:c,
        .68+.27*z-.23*u+(j===10||j===4?.39:0))
    })),[vertex(q(337,101,-4),ink)]])
  sweep([[q(339,118,8),0,ink],[q(339,128,26),1.9,ink],[q(344,158,32),1.5,black],
    [q(340,199,27),1.4,ink],[q(339,237,22),1.4,black],[q(333,289,29),1.4,ink],
    [q(330,318,22),0,black]],4)
  sweep([[q(325,124,12),0,slate],[q(328,126,21),3,silver],
    [q(346,128,23),3,pearl],[q(354,128,15),0,steel]],5)

  for(const s of [-1,1]){
    sweep([[q(333+s*20,351,22),0,black],[q(332+s*21,327,33),1,cloth],
      [q(338+s*15,269,21),1,fold],[q(340+s*12,232,19),1,cloth],
      [q(337+s*24,159,26),1,fold],[q(339+s*32,133,13),0,black]],4)
  }

  // The far arm is tucked behind the back. The raised sleeve is just
  // short enough to show the pleats in the long glove.
  sweep([[q(367,139,0),0,ink],[q(381,151,1),13,black],
    [q(386,184,-2),11,cloth],[q(391,213,-6),10,black],
    [q(392,231,-9),10,fold],[q(381,244,-18),11,cloth],
    [q(367,256,-24),11,black],[q(354,263,-25),10,ink],
    [q(346,267,-25),8,steel],[q(324,267,-18),0,silver]],6,front,shade)
  sweep([[q(312,146,-3),0,black],[q(294,144,2),15,black],
    [q(286,167,1),17,cloth],[q(282,180,2),16,black],
    [q(277,188,4),19,cloth],[q(258,225,8),14,black],
    [q(251,240,14),13,cloth],[q(241,234,23),13,ink],
    [q(231,222,31),16,cloth],[q(226,209,39),17,ink],[q(221,205,42),0,ink]],7,front,shade)
  sweep([[q(237,215,26),0,slate],[q(228,205,38),11,silver],
    [q(221,193,45),10,silver],[q(219,187,49),12,steel],
    [q(216,182,51),11,pearl],[q(214,174,54),12,steel],
    [q(215,160,56),20,silver],[q(215,140,57),17,silver],
    [q(220,131,53),0,pearl]],7,front,shade)
  for(let i=0;i<3;i++){
    const x=202+i*10,y=151-i*7
    sweep([[q(x+2,y+13,41),0,steel],[q(x-3,y+2,58),6,steel],
      [q(x,y-4,68),6,silver],[q(x+9,y-3,75),6,pearl],
      [q(x+16,y+5,76),5,silver],[q(x+17,y+13,69),0,slate]],5,front,shade)
  }
  sweep([[q(216,161,52),0,steel],[q(226,151,58),9,silver],
    [q(235,140,55),6,pearl],[q(236,127,53),5,silver],[q(233,120,56),0,steel]],5)
  sweep([[q(213,146,55),0,steel],[q(218,132,53),8,silver],
    [q(221,113,50),7,silver],[q(219,107,50),7,steel],[q(219,88,49),7,pearl],
    [q(217,81,48),5,silver],[q(216,78,48),0,glint]],6,front,shade)

  // The echoes bridge the two sides of the halo through the back of
  // the fingertip. Light catches the alternating points around its rim.
  for(const s of [-1,1]){
    sweep([[q(214+s,163,45),0,steel],[q(218+16*s,150,44),2,silver],
      [q(218+12*s,120,42),1.6,steel],[q(217+11*s,88,41),1.7,silver],
      [q(217+7*s,79,43),1.5,glint],[q(217+s,80,48),0,pearl]],4)
  }
  sweep([[q(219,87,50),0,silver],[q(218,84,47),2,pearl],
    [q(217,73,19),2,steel],[q(218,72,10),0,silver]],4)
  loft(ring(20,(a,j)=>ring(4,t=>{
    const r=34+(j%2||cos(t)<0?1.1:5)*cos(t)
    return vertex(q(218+r*sin(a),80+7*cos(a)+1.6*sin(t),48+r*cos(a)),j%2?steel:glint)
  })),true)

  sweep([[q(237,223,27),0,black],[q(233,218,32),17,cloth],
    [q(227,209,39),19,ink],[q(224,205,41),18,cloth],[q(221,200,44),0,ink]],7)
  for(let i=0;i<2;i++){
    const x=234+i*6
    sweep([[q(x,218+i*7,44-i*3),0,black],[q(x-2,215+i*7,51-i*4),3,steel],
      [q(x-3,214+i*7,54-i*4),0,silver]],5)
  }

  // A long silver neck rises into the trailing peak of the forehead.
  const head=(x,y,z)=>q(321+x+.26*y,49+y-.26*x,18+z)
  sweep([[q(342,122,-1),0,ink],[q(338,110,0),12,slate],
    [q(331,86,4),11,steel],[q(327,70,8),15,silver],[q(321,57,11),0,slate]],7,front,shade)
  loft([[vertex(head(-7,35,9),slate)],...[
    [-6,31,9,9,10,steel],[-6,23,6,16,17,silver],[-5,11,2,21,20,steel],
    [-3,-3,1,24,23,steel],[-1,-14,0,24,22,silver],[5,-24,-7,23,20,steel],
    [14,-32,-15,21,18,silver],[26,-36,-23,15,14,silver],[45,-37,-31,8,9,steel]
  ].map(([x,y,z,w,d,c],i)=>ring(10,a=>vertex(head(x+w*sin(a),y+max(0,x*.31)*sin(a),z+d*cos(a)),
    c,.57-.28*sin(a)+.15*cos(a),.25*lustre(sin(a),.32,cos(a))))),
    [vertex(head(67,-26,-43),silver)]])
  for(const s of [-1,1]){
    const eye=(x,y,z)=>head(-5+x*s,y,z)
    sweep([[eye(3,6,18),0,slate],[eye(7,2,23),1.7,black],[eye(13,1,22),2,ink],
      [eye(18,4,17),1.4,fold],[eye(22,7,10),0,steel]],5)
  }
  sweep([[head(-21,14,9),0,steel],[head(-16,19,20),1.4,fold],
    [head(-7,21,24),1.3,ink],[head(2,20,22),1.3,black],[head(10,17,15),1,slate],
    [head(15,12,7),0,silver]],5)
  return finish(.37318,1,.21027)
}
