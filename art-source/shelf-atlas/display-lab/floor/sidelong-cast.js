// Sidelong, Gallery 177. The long ochre point rests on the dresser.
// Narrow eyes look past tented fingers under an embroidered hood.
import {v,ring,sculpt} from './cast-loft.js'

const {sin,cos}=Math
const plum=0x4e2737,grape=0x74374b,wine=0x984e63,rose=0xb86c7d
const gold=0xe9a94b,bronze=0xac6a33,sun=0xffcf79
const olive=0x7f7845,leaf=0xbab36b,lichen=0xdad48d,straw=0xeae69f
const ink=0x291925,brow=0x5a2e39,cream=0xffefbd

export function sidelongCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,625-y,z)
  const light=(x,z)=>.72-.27*x+.26*z
  const ringAt=(x,y,z,w,d,c,k=0)=>ring(8,a=>vertex(
    q(x+w*sin(a),y+k*sin(a),z+d*cos(a)),c,light(sin(a),cos(a))))

  // Short facets hold a flat seat under the trailing point.
  loft([[vertex(q(206,625,-74),bronze)],...[
    [206,625,-74,5,5,gold],[222,594,-67,11,13,gold,-2],
    [263,550,-48,24,28,grape,-7],[285,502,-33,34,37,wine,-9],
    [283,464,-22,36,34,grape,-11],[279,379,-28,57,55,wine,8],
    [275,344,-35,61,57,grape,17],[285,288,-31,43,45,plum,16],
    [297,208,-22,57,51,grape,8],[304,181,-18,56,47,wine,4],[320,136,2,42,35,plum]
  ].map(row=>ringAt(...row)),[vertex(q(330,115,3),ink)]])

  // The two ends of the cloak fasten under the steepled hands.
  for(const y of [284,335]){
    const x=y===284?301:294
    loft([[vertex(q(x,y+22,20),bronze)],ring(5,a=>vertex(q(x+12*sin(a),y,21+17*cos(a)),gold,light(sin(a),cos(a)))),
      [vertex(q(x,y-22,9),sun)]])
  }
  sweep([[q(207,623,-72),0,bronze],[q(224,590,-52),5,gold],
    [q(277,538,-10),6,gold],[q(304,499,2),6,bronze],[q(269,464,11),5,gold],
    [q(269,452,4),0,gold]],4)
  sweep([[q(233,343,-4),0,bronze],[q(252,365,17),7,gold],
    [q(271,309,20),5,gold],[q(304,212,35),6,gold],[q(330,154,16),0,bronze]],4)

  // The same square spiral is embroidered on the robe and the hood.
  function scroll(at){
    const path=[[-1.16,1.35],[.26,1.25],[1.15,.21],[.29,-1.16],[-1,-.46],
      [-.59,.47],[.36,.45],[.48,-.31],[-.17,-.45],[-.27,.1]]
    sweep(path.map(([x,y],i)=>[at(x,y),i===0||i===9?0:4.1,i===1?bronze:gold]),3)
  }
  scroll((x,y)=>q(292+19*x,410+32*y,24-6*x-9*y))

  // Cap and face turn towards the guest. The two pupils are pushed
  // toward the same edge of their angled, ivory slits.
  loft([[vertex(q(215,171,-72),plum)],...[
    [251,113,-51,32,45,grape],[282,94,-17,61,77,wine],
    [305,84,27,73,77,grape],[323,78,66,73,75,gold],
    [326,79,71,63,67,plum],[326,79,56,55,55,ink]
  ].map(([x,y,z,w,h,c])=>ring(8,a=>vertex(
    q(x+w*cos(a)+22*sin(a),y-h*sin(a),z-.16*w*cos(a)),c,.76+.28*sin(a)-.21*cos(a)))),
    [vertex(q(326,81,37),ink)]])
  scroll((x,y)=>q(235-4*x+Math.max(-6,-15*y),80+23*y,27-22*x))
  loft([[vertex(q(339,138,43),olive)],...[
    [337,123,54,36,31,olive],[338,91,56,55,39,leaf],
    [341,59,54,57,43,lichen],[345,41,44,49,34,leaf],
    [347,28,32,24,18,olive]
  ].map(row=>ringAt(...row)),[vertex(q(348,19,33),leaf)]])
  for(const s of [-1,1]){
    const eye=(x,y,d)=>q(342+26*s+x,74+y-.136*x*s,95+d-.49*x*s)
    const shape=[[-1,-.24],[-.68,.68],[-.08,1],[.74,.56],[1,-.31],[-.19,-.91]]
    loft([[vertex(eye(0,4,-27),ink)],...[[29,23,-1,brow],[27,12,4,ink],[21,7,7,cream]]
      .map(([w,h,d,c])=>shape.map(([x,y])=>vertex(eye(w*x,h*y+(d<0?9:0),d),c))),
      [vertex(eye(0,0,10),cream)]])
    sweep([[eye(-23*s,-6,-9),0,olive],[eye(-11*s,-13,3),5,olive],
      [eye(15*s,-14,1),5,leaf],[eye(29*s,-8,-14),0,olive]],3)
    loft([[vertex(eye(-13,-1,3),ink)],ring(6,a=>vertex(eye(-13+6*cos(a),-1-7*sin(a),11),ink)),
      [vertex(eye(-13,0,12),ink)]])
  }
  // A long, hooked beak with a darker break at its tip.
  loft([[vertex(q(391,231,136),olive)],...[
    [389,205,138,17,14,leaf],[384,179,138,20,17,olive],
    [383,176,137,19,17,lichen],[366,124,115,22,21,lichen],
    [354,103,99,30,26,leaf],[345,81,93,17,16,olive]
  ].map(([x,y,z,w,d,c])=>ring(5,a=>vertex(
    q(x+w*sin(a),y+5*cos(a),z+d*cos(a)),c,light(sin(a),cos(a))))),
    [vertex(q(344,66,85),leaf)]])

  // Thin bent elbows disappear inside the bell sleeves. Three
  // knuckled fingers meet at different heights in front of the beak.
  for(const s of [-1,1]){
    const arm=(x,y,z)=>s<0?q(x,y,z):q(578-x,y+6,z-51)
    sweep([[arm(291,158,-8),0,plum],[arm(266,184,2),27,grape],
      [arm(241,211,7),32,wine],[arm(226,229,9),38,gold],
      [arm(223,234,9),38,bronze],[arm(219,242,10),0,ink]],6)
    const palm=(x,y,z)=>s<0?q(x,y,z):q(634-x,y,z-28)
    sweep([[arm(244,199,1),0,olive],[arm(224,230,8),13,leaf],
      [arm(193,294,11),9,leaf],[arm(186,312,14),8,olive],
      [arm(202,310,35),8,leaf],[palm(269,286,63),9,leaf],
      [palm(294,271,78),0,olive]],4)
    sweep([[palm(253,292,54),0,olive],[palm(273,283,71),13,leaf],
      [palm(294,256,75),17,lichen],[palm(309,233,80),0,olive]],5)
    for(let i=0;i<3;i++){
      const tip=q(321,184+i*35,88+i*6)
      sweep([[palm(275+3*i,276,70),0,olive],[palm(290,239+i*13,74),7,leaf],
        [palm(s<0?305:293,209+i*24,85),6,lichen],[tip.clone().add(v(4*s,4,-3)),4,straw],
        [tip.clone().add(v(-4*s,4-2*i,1)),0,olive]],4)
    }
  }
  return finish(.37092,1,.37117)
}
