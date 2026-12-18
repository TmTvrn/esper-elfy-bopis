// Mirrorwight, Gallery 255. Faceted glass shoulders and curled toes
// repeat the twin turns of the cap. The mirror frame is open throughout.
import {v,ring,sculpt,front} from './cast-loft.js'

const {sin,cos}=Math
const ink=0x16121d,charcoal=0x26222f,black=0x35303c,grey=0x514b5b
const slate=0x777082,steel=0x948c9f,silver=0xbab6c6,white=0xf4f4ff
const pewter=0xd8ced0,ash=0xa298a2,shine=0xe4ebfc

export function mirrorwightCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,635-y,z)
  const litho=(p,n,c,i,j)=>vertex(p,c,.78+.18*n.z-.3*n.x+.25*n.y+.19*sin(5*j+4*i))

  // A polished rim bevels toward the opening. The back has the
  // same continuous outline but a darker satin bevel.
  const oval=(x,y,z)=>q(352+x-.105*y,228+y,z)
  loft([[31,54,-16,grey],[36,64,-22,steel],[47,77,-19,charcoal],
    [51,80,3,ink],[46,77,16,black],[39,70,23,grey],[35,67,24,silver],
    [32,63,22,white],[30,58,14,slate]].map(([w,h,d,c],i)=>ring(16,(a,j)=>
      vertex(oval(w*cos(a),-h*sin(a),d),c,.74-.12*sin(a)-.13*cos(a)+.3*cos(4*j+i)))),true)

  // A set of four-sided, two-colour cuts for the large mirror
  // splinters, the cuff studs and the small clasp on the cap.
  function shard(a,b,r,d=r*.51,metal=false){
    const delta=b.clone().sub(a)
    const across=delta.clone().cross(front).normalize()
    const normal=delta.clone().cross(across).normalize()
    const split=(t,f,colors)=>[[1,0],[0,1],[-1,0],[0,-1]].map(([x,y],j)=>
      vertex(a.clone().lerp(b,t).addScaledVector(across,x*r*f).addScaledVector(normal,y*d*f),colors[j]))
    loft([[vertex(a,ink)],split(.29,.72,metal?[silver,slate,white,steel]:[ink,grey,slate,black]),
      split(.58,1,metal?[steel,white,pewter,slate]:[grey,ink,silver,slate]),
      split(.615,.97,[shine,slate,white,ink]),[vertex(b,white)]])
  }
  for(const s of [-1,1]){
    const ray=(x,y,z)=>q(353+s*x,y+(s<0&&x>70?22:0),z)
    for(const [x,y,z,u,b,k,r] of [
      [38,194,-9,168,98,-47,27],[34,180,-7,126,75,0,18],
      [38,182,0,74,122,11,14],[34,187,-3,151,137,27,21],
      [23,190,2,109,154,50,17],[37,191,-2,163,191,23,15]
    ])shard(ray(x,y,z),ray(u,b,k),r)
  }
  shard(oval(0,-54,14),oval(-3,-92,19),11,9,true)
  shard(oval(0,63,17),oval(4,100,28),14,11,true)

  // The left shoulder reaches out to offer an empty hand. The
  // right elbow flicks away from the body and the hand turns in.
  const left=[[339,184,-4,0],[310,193,4,14],[266,189,-5,18],[244,236,-6,13],
    [221,300,9,11],[209,317,22,10],[198,300,37,12],[181,261,47,16],[164,234,68,0]]
  const right=[[366,183,-13,0],[407,165,-24,18],[463,188,-36,16],
    [510,207,-43,12],[493,231,-27,11],[450,263,-1,13],[424,286,29,0]]
  for(const path of [left,right]){
    sweep(path.map(([x,y,z,r],i)=>[q(x,y,z),r,i%2?black:charcoal]),5,front,litho)
  }
  for(const s of [-1,1]){
    const cuff=(x,y,z)=>s<0?q(181+x-.4*y,266-y-.4*x,51+z+.33*y):
      q(450+x-.61*y,258+y+.48*x,4-z+.42*y)
    loft([[vertex(cuff(0,-13,0),ink)],...[
      [-4,23,ink],[1,32,slate],[8,31,black],[44,35,charcoal],[50,38,silver],
      [54,38,black],[55,31,slate],[42,25,ink]
    ].map(([h,r,c],j)=>ring(5,a=>vertex(cuff(r*sin(a),h,r*cos(a)),c,.83+.25*cos(2*a+j)))),
      [vertex(cuff(0,38,0),charcoal)]])
    shard(cuff(0,5,-28*s),cuff(0,39,-34*s),11,8,true)
    for(const u of [-1,1])shard(cuff(u*17,19,-19*s),cuff(u*23,49,-22*s),8,7,true)
  }
  sweep([[q(177,234,65),0,ash],[q(153,206,85),19,ash],
    [q(123,187,106),28,pewter],[q(94,183,124),22,slate],[q(65,181,125),0,steel]],6,front,litho)
  for(const path of [
    [[112,193,101],[75,194,144],[49,183,169],[24,183,183],[15,190,193]],
    [[110,193,119],[74,198,138],[57,178,151],[52,152,158],[66,133,162]],
    [[136,194,110],[104,199,133],[84,197,141],[91,168,139],[116,174,138]],
    [[142,183,84],[131,164,96],[111,148,107],[92,145,116],[80,150,115]]
  ])sweep(path.map(([x,y,z],i)=>[q(x,y,z),[0,10,9,8,0][i],i%2?pewter:slate]),4,front,litho)
  sweep([[q(467,246,-19),0,ash],[q(436,277,20),16,ash],
    [q(414,290,41),18,silver],[q(394,305,54),19,ash],[q(379,313,56),0,steel]],5,front,litho)
  for(let i=0;i<3;i++){
    const x=391+10*i
    sweep([[q(x+12,294,41),0,steel],[q(x,310-i*3,61),8,pewter],
      [q(x+5,330-i*3,65),8,ash],[q(x+15,339-i*3,56),7,silver],
      [q(x+24,332-i*3,42),0,slate]],4,front,litho)
  }

  // Pinched thighs and two long points of coat. Each heel has a
  // flat tread. The silver talon returns over the top of the boot.
  sweep([[q(348,283,-7),0,ink],[q(342,303,-9),30,charcoal],
    [q(337,315,-5),39,black],[q(334,334,-8),31,ink],[q(330,350,-13),0,charcoal]],7,front,litho)
  for(const s of [-1,1]){
    const leg=(x,y,z)=>s<0?q(x,y,z*.34):q(369-.16*(x-241),y,-.62*z+16)
    sweep([[leg(330,306,-2),0,ink],[leg(315,329,9),25,charcoal],
      [leg(303,374,17),16,black],[leg(291,416,26),10,charcoal],
      [leg(286,427,33),11,grey],[leg(275,442,41),9,black],
      [leg(251,513,61),9,charcoal],[leg(241,543,66),0,ink]],5,front,litho)
    const hem=(x,y,z)=>q(337+s*x,y,z)
    sweep([[hem(6,285,1),0,ink],[hem(29,302,3),15,charcoal,22],
      [hem(58,318,9),13,black,23],[hem(71,349,9),11,grey,16],
      [hem(78,378,15),9,charcoal,11],[hem(89,417,17),0,black]],4,front,litho)
    const boot=(x,y,z)=>s<0?q(230-x,y,7+.79*z):q(372+x,y,-23-.65*z)
    loft([[vertex(boot(16,635,23),ink)],...[
      [635,18,20,40,44,ink],[617,21,22,44,48,black],[609,26,27,49,48,grey],
      [588,22,23,47,46,charcoal],[566,7,14,37,44,grey],[544,-4,4,33,32,charcoal],
      [536,-5,0,34,32,black],[530,-5,-2,35,32,silver],[526,-6,-3,32,31,black],[512,-7,-5,29,25,ink]
    ].map(([y,x,z,w,d,c])=>ring(6,(a,j)=>vertex(boot(x-w*sin(a),y+(y<635?6*sin(a):0),z+d*cos(a)),
      c,.79+.24*sin(a)+.26*cos(7*j+y)))),[vertex(boot(-15,493,-9),ink)]])
    shard(boot(-9,515,-27*s),boot(5,562,-39*s),14,9,true)
    sweep([[boot(13,614,22),0,ink],[boot(52,605,51),19,black],
      [boot(82,592,61),18,grey],[boot(82,555,64),16,ash],
      [boot(61,543,62),13,steel],[boot(46,551,59),8,slate],
      [boot(50,569,56),6,silver],[boot(62,568,58),0,ash]],4,front,litho)
  }

  // A second cut on each boot catches the light as the toe turns.
  for(const s of [-1,1]){
    const shoe=(x,y,z)=>s<0?q(230-x,y,7+z):q(372+x,y,-23+z)
    shard(shoe(-19,553,16),shoe(5,517,29),9,7,true)
    shard(shoe(-12,563,18),shoe(28,578,s<0?70:8),8,7,true)
  }

  // The mask is smiling to one side. Bright inset eyes and sharp
  // diamonds on the cheeks sit under the spiral points of the cap.
  sweep([[q(364,181,-9),0,ink],[q(355,155,-12),14,black],
    [q(334,114,-3),13,charcoal],[q(312,84,2),23,grey],
    [q(292,61,7),0,ink]],6,front,litho)
  const head=(x,y,z)=>q(306+x+.52*y,64+y-.33*x,16+z)
  loft([[vertex(head(9,52,33),white)],...[
    [1,38,15,22,25,ash],[0,22,5,34,37,pewter],[0,2,-2,45,44,ash],
    [-2,-14,-8,48,46,steel],[-3,-24,-13,51,46,black],
    [-4,-31,-17,47,43,charcoal],[-2,-41,-18,34,33,black],
    [0,-48,-21,21,21,ink]
  ].map(([x,y,z,w,d,c],i)=>ring(10,(a,j)=>vertex(head(x+w*sin(a),y,z+d*cos(a)),
    j>2&&j<8?charcoal:c,.84-.24*sin(a)+.28*cos(a)+.09*cos(i*3+j*5)))),
    [vertex(head(0,-52,-16),grey)]])
  shard(head(0,-11,39),head(-2,-51,13),12,8,true)
  for(const s of [-1,1]){
    const eye=(x,y,d)=>head(s*23+x,-5+y-.22*s*x,43+d-.46*x*s)
    const cut=[[-1,0],[-.4,.73],[.36,.68],[1,0],[.32,-1],[-.45,-.72]]
    loft([[vertex(eye(0,0,-18),black)],...[
      [22,14,-3,slate],[21,11,4,ink],[14,5,6,white]
    ].map(([w,h,d,c])=>cut.map(([x,y])=>vertex(eye(x*w,y*h,d),c))),
      [vertex(eye(0,0,7),white)]])
    sweep([[eye(-17*s,-6,-22),0,ink],[eye(-4*s,-17,3),3,white],
      [eye(13*s,-19,0),4,steel],[eye(27*s,-12,-25),0,ink]],4)
    shard(eye(2,5,-1),eye(11*s,23,-5),5,3)
    shard(head(s*27,11,-14),head(s*61,39,-8),12,9)
  }
  sweep([[head(-26,13,18),0,ink],[head(-14,17,39),3,ink],
    [head(8,23,44),5,ink],[head(26,12,30),0,black]],4,front,litho)
  shard(head(2,2,34),head(14,13,59),10,8,true)
  sweep([[q(293,55,-12),0,charcoal],[q(249,32,-17),29,black],
    [q(211,26,-24),21,charcoal],[q(173,53,-28),15,black],
    [q(174,93,-31),10,charcoal],[q(205,105,-29),8,black],
    [q(220,89,-25),7,grey],[q(206,73,-23),6,black],
    [q(193,81,-23),5,slate],[q(199,92,-23),0,charcoal]],5,front,litho)
  sweep([[q(288,56,-16),0,ink],[q(311,44,-73),20,black],
    [q(347,55,-93),13,grey],[q(373,36,-109),10,charcoal],
    [q(363,12,-128),7,ink],[q(338,9,-132),5,grey],
    [q(331,22,-139),4,black],[q(341,31,-140),4,slate],
    [q(352,21,-138),0,black]],5,front,litho)
  shard(q(207,11,-12),q(228,33,4),10,6,true)

  // Curled inlays show on the arms, coat tails, ankle and toe.
  function spiral(at,r){
    const path=[[-19,12],[-10,-7],[1,-13],[13,-8],[12,5],[3,11],[-3,4],[2,0]]
    sweep(path.map(([x,y],i)=>[at(x,y),[0,4,4,4,3,3,2,0][i]*r,i===1?grey:i===7?steel:silver]),5)
  }
  spiral((x,y)=>q(249+.58*x-.24*y,240+.24*x+.58*y,9),.65)
  spiral((x,y)=>q(453+x,186+y+.25*x,-20),.87)
  for(const s of [-1,1]){
    const slip=(x,y)=>q(337+s*(67+.68*x+.19*y),336+y+.41*x,18)
    spiral(slip,.82)
    const point=(x,y)=>q(337+s*(87+x),404+y,18)
    if(s<0)sweep([[point(-8,-30),0,ink],[point(2,1),8,grey],
      [point(-7,18),6,charcoal],[point(-23,17),5,grey],
      [point(-28,4),5,black],[point(-18,-2),4,steel],[point(-14,8),0,silver]],4)
    const shoe=(x,y,z)=>s<0?q(230-x,y,z):q(372+x,y,(z-44)*.35-13)
    spiral((x,y)=>shoe(2+x*1.21,563+y,42+x*.38),1.23)
    spiral((x,y)=>shoe(42+x*1.01,594+y,59+x*.55),1.08)
  }

  // Silver curls across the lintel and the two lower corners.

  for(const s of [-1,1]){
    for(const [x,y,r,d,flip] of [[357,164,1.18,21,1],[341,305,.69,28,-1]]){
      const scroll=(u,t)=>q(x+s*u*r,y-t*r*flip,d)
      sweep([[scroll(2,1),0,slate],[scroll(14,7),5*r,pewter],
        [scroll(28,10),5*r,white],[scroll(43,5),4*r,steel],
        [scroll(42,-6),4*r,silver],[scroll(33,-8),3*r,shine],
        [scroll(29,-1),0,slate]],4)
    }
  }
  return finish(.66915,1,.49525)
}
