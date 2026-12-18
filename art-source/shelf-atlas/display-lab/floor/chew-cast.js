// Chew, Gallery 729. A sugar-coated cherry bear launches a fist
// on a strand of pulled candy, with the other paw holding it taut.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,max,abs,PI}=Math
const cherry=0xb70a20,red=0xd91229,rose=0xe94354,cranberry=0x850318,
  ruby=0x750418,wine=0x490c1e,plum=0x6a1221,lip=0xe66772,
  tongue=0xff637e,peach=0xffb6a8,sugar=0xffd1cc,white=0xffffef,
  lemon=0xffdf5c,gold=0xf2b231,amber=0xd1831a,cream=0xffebb4,
  toffee=0xa75c1a,tar=0x20171b,cord=0x423033,licorice=0x100e12,
  lime=0x91ba12,leaf=0x418510,orange=0xff8206,vanilla=0xffe6cb

export function chewCast(){
  const {vertex,sweep,loft,finish}=sculpt()
  const q=(x,y,z)=>v(x,616-y,z).applyAxisAngle(up,-.124)
  function gloss(p,n,c,i,j){
    const g=max(0,.74*n.z+.58*n.y-.41*n.x)**22
    const gummy=c===red||c===rose||c===cherry||c===cranberry||c===ruby
    const edge=gummy&&abs(n.z)<.1
    return vertex(p,edge?rose:c,.74+.24*n.z-.22*n.x+.18*n.y+.18*sin(i*3.45+j*4.97),
      (gummy?.19:.07)*g+(edge?.035:0))
  }
  const line=(rows,n=7)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,gloss)
  const knot=(path,c,r=5)=>line(path.map(([x,y,z],i)=>
    [x,y,z,i&&i<path.length-1?r:0,c]),5)

  // A faceted sugar crystal set into the skin. The little white
  // faces are proud of the surface, even in a grazing view.
  function flake(p,n,r,c){
    const u=n.clone().cross(abs(n.y)>.89?front:up).normalize()
    const f=n.clone().cross(u)
    loft([[vertex(p.clone().addScaledVector(n,-r),rose)],
      ring(3,a=>vertex(p.clone().addScaledVector(u,r*cos(a))
        .addScaledVector(f,r*sin(a)).addScaledVector(n,.31*r),c)),
      [vertex(p.clone().addScaledVector(n,.91*r),peach)]])
  }
  function candy(rows,n,dust=0){
    let previous
    const shape=[]
    for(const [i,[x,y,z,w,d,c,h=0]] of rows.entries()){
      if(!w){shape.push([vertex(q(x,y,z),c)]);continue}
      const points=ring(n,a=>q(x+w*sin(a),y+h*sin(a),z+d*cos(a)))
      shape.push(points.map((p,j)=>{
        const f=cos(j*2*PI/n),u=sin(j*2*PI/n)
        const normal=v(u,(rows[0][1]+rows.at(-1)[1]-2*y)/
          (rows[0][1]-rows.at(-1)[1]),f).normalize()
        return gloss(p,normal,c,i,j)
      }))
      if(previous&&dust&&y<600){
        for(let j=0;j<n;j++){
          const k=(j+1)%n
          if(sin(j*7.26+i*3.62)<1-dust)continue
          const a=previous[j],u=previous[k].clone().sub(a),f=points[j].clone().sub(a)
          const N=u.clone().cross(f).normalize()
          const t=.25+.16*cos(j*3.23+i)
          const p=a.clone().addScaledVector(u,t).addScaledVector(f,.47)
          flake(p,N,3.25+1.45*sin(3*j+3.17*i),i%2?peach:lip)
        }
      }
      previous=points
    }
    loft(shape)
  }

  // The near heel supports the stride. The far foot is kicked out
  // behind the body and both cuffs are pinched with black strings.
  candy([[107,616,-17,0,0,peach],[107,616,-17,23,22,lip],
    [98,608,-22,43,37,peach],[91,590,-33,54,48,rose,4],
    [91,565,-56,48,41,red,8],[103,535,-82,44,42,cherry,13],
    [112,509,-94,42,37,red,14],[126,471,-102,0,0,cranberry]],12,.43)
  candy([[397,560,-160,0,0,peach],[393,549,-161,44,41,lip,-12],
    [389,529,-164,54,48,rose,-12],[377,508,-164,48,45,red,-12],
    [359,481,-159,43,39,cherry,-15],[349,453,-147,41,34,red,-13],
    [326,415,-132,0,0,cranberry]],11,.48)
  for(const s of [-1,1]){
    const x=s<0?114:355,y=s<0?502:464,z=s<0?-94:-154
    const folded=[[vertex(q(x,y+10,z),amber)]]
    for(const [i,[h,w,c]] of [[12,47,gold],[1,56,lemon],[-13,51,amber],[-22,64,gold],
      [-44,73,lemon],[-58,68,gold],[-79,68,amber],[-107,57,gold]].entries()){
      folded.push(ring(16,(a,j)=>{
        const u=sin(a),f=cos(a),r=6*sin(7*a+i*.42)
        const p=q(x+.39*s*h+(w+r)*u,y+h-19*s*u+6*cos(5*a+i*.77),
          z+.23*s*h+(w+r)*f)
        return vertex(p,(j+i)%5===2?cream:c,.84+.14*f-.16*u+.18*cos(j*4.91+i))
      }))
    }
    folded.push([vertex(q(x-58*s,y-122,z-20*s),amber)])
    loft(folded)
    loft(ring(16,(a,j)=>ring(5,(b,k)=>{
      const u=sin(a),f=cos(a),r=61+5*cos(b)
      return vertex(q(x-8*s+r*u,y-16-18*s*u+5*sin(b),z+r*f),j%2&&k===2?cord:tar)
    })),true)
    const X=x+45*s,Y=y-30,Z=z+31
    for(const sign of [-1,1]){
      knot([[X-8*s,Y+4*sign,Z-8],[X+5*s,Y+6*sign,Z],
        [X+23*s,Y+14*sign,Z+4],[X+25*s,Y+24*sign,Z+5],
        [X+12*s,Y+27*sign,Z+6],[X,Y+10*sign,Z+7],
        [X-9*s,Y+8*sign,Z+3],[X-15*s,Y+16*sign,Z]],tar,2.75)
    }
  }

  candy([[236,455,-130,0,0,wine],[239,429,-129,92,86,cranberry],
    [241,408,-124,125,104,ruby,-15],[239,380,-121,135,110,cherry,-19],
    [231,349,-120,128,105,red,-17],[220,316,-120,112,92,cherry,-16],
    [211,268,-121,98,84,cranberry,-23],[196,232,-125,103,82,red,-27],
    [192,183,-123,0,0,cranberry]],16,.29)
  // A twisted licorice waistband and three sugar rings hanging
  // from the knot. Their bores run all the way through.
  for(const s of [-1,1]){
    loft(ring(30,(a,j)=>ring(5,(b,k)=>{
      const u=sin(a),f=cos(a),r=7*sin(b)+s*5*cos(9*a)
      return vertex(q(239+(136+r)*u,383+26*f-18*u+s*5*sin(9*a)-8*cos(b),
        -122+(108+r)*f),k===1?cord:j%2?tar:licorice,.86+.19*f-.1*u)
    })),true)
    knot([[232+12*s,397,-24],[227+9*s,403,-3],[234+13*s,419,-1],
      [232+21*s,443,1],[231+27*s,473,10],[230+29*s,505,18]],cord,9)
  }
  line([[219,416,-19,0,licorice],[220,415,0,12,cord],
    [231,411,6,14,tar],[242,401,3,13,cord],[245,395,-20,0,tar]],8)
  for(const [x,y,z,c] of [[204,492,17,lime],[234,510,12,orange],[267,506,15,vanilla]]){
    loft(ring(11,a=>ring(7,(b,j)=>{
      const r=16+8*cos(b)
      return vertex(q(x+r*cos(a),y-r*sin(a),z+8*sin(b)),
        c===lime&&j===6?leaf:c,.82+.23*sin(a)-.16*cos(a)+.17*sin(b))
    })).reverse(),true)
  }

  // Yellow paper with sharp, diagonal folds and two tied fans.
  const wrapper=[[vertex(q(225,340,-117),toffee)]]
  for(const [i,[x,y,w,d,c]] of [[217,346,162,122,lemon],[218,331,150,119,gold],
    [219,307,124,109,amber],[217,287,112,107,gold],
    [205,251,130,103,lemon],[195,222,140,104,gold],[185,210,116,92,amber]].entries()){
    wrapper.push(ring(22,(a,j)=>{
      const u=sin(a),f=cos(a),h=sin(9*a+i*.58),k=h*9
      return vertex(q(x+(w+k)*u,y-37*u+7*h+7*f,(d+k)*f-120),
        (j+i)%5===0?cream:c,.78+.2*f-.16*u+.17*sin(j*2.68+i))
    }))
  }
  wrapper.push([vertex(q(184,191,-120),toffee)])
  loft(wrapper)
  for(const s of [-1,1]){
    const x=s<0?81:302,y=s<0?244:190
    const rows=[[vertex(q(x-27*s,y,-83),amber)]]
    for(const [i,[l,w,c]] of [[-15,23,lemon],[0,16,toffee],[11,19,gold],
      [34,32,lemon],[49,41,gold],[53,29,amber]].entries()){
      rows.push(ring(16,(a,j)=>{
        const r=w*(j%2?.81:1.09)
        return vertex(q(x+l*s,y-.22*l*s-r*sin(a),-85+r*cos(a)),j%5===4?cream:c,
          .84+.2*sin(a)+.19*cos(i+3.26*j))
      }))
    }
    rows.push([vertex(q(x+47*s,y-9*s,-84),amber)])
    loft(s>0?rows.reverse():rows)
  }

  // A short arm disappears into the elastic. The other paw curls
  // around the pulled strand, with the thumb behind it.
  line([[269,246,-95,0,red],[298,240,-63,46,cherry],
    [306,246,-22,44,red],[288,265,28,32,rose],[251,279,67,24,red],
    [218,287,87,19,cranberry],[193,299,107,0,red]],10)
  line([[108,240,-112,0,red],[105,264,-81,50,cherry],[121,282,-35,54,red],
    [145,298,16,54,cherry],[170,301,54,48,red],[193,299,88,42,rose],
    [213,298,114,35,lip],[229,302,128,0,peach]],11)
  line([[192,293,61,0,cranberry],[204,267,77,18,rose],[229,266,88,16,lip],
    [245,277,93,12,peach],[253,292,91,0,cherry]],6)

  // Elastic gathers into the three massive knuckles of the fist.
  line([[193,297,65,0,cranberry],[224,287,99,27,red],[255,278,122,23,cherry],
    [308,257,157,23,rose],[364,240,190,30,lip],[410,225,217,47,rose],
    [450,208,238,63,cherry],[476,196,250,88,ruby],[499,193,256,95,red],
    [520,186,262,91,cranberry],[538,185,273,67,cherry],[551,190,291,0,red]],13)
  for(const [i,[x,y,z]] of [[520,127,313],[552,189,339],[537,250,325]].entries()){
    candy([[x,y+62,z,0,0,ruby],[x,y+49,z,46,37,red,-6],
      [x,y+25,z,64,52,cranberry,-5],[x,y,z,69,59,cherry,-3],
      [x,y-29,z,62,54,ruby,-4],[x,y-48,z,39,30,red,-8],[x,y-59,z,0,0,rose]],
      13,i===1?.94:.68)
  }
  for(let j=0;j<3;j++){
    line([[181,314-15*j,95,0,peach],[206,322-20*j,123,16,rose],
      [223,324-20*j,143,15,lip],[240,331-20*j,143,13,rose],
      [249,336-21*j,135,0,red]],7)
  }

  // Sugar ears rise above a head tilted back towards the target.
  for(const [x,y,z] of [[72,107,-127],[212,54,-143]]){
    candy([[x,y+44,z,0,0,red],[x,y+31,z,29,24,cherry],
      [x,y,z,42,35,rose],[x,y-24,z,35,30,lip],
      [x,y-35,z,19,18,peach],[x,y-39,z,0,0,sugar]],10,.9)
  }
  candy([[193,274,-115,0,0,ruby],[190,245,-115,67,56,cranberry,-26],
    [184,221,-116,110,85,cherry,-40],[179,188,-117,127,105,red,-48],
    [174,148,-117,132,114,cherry,-49],[166,115,-119,125,109,cherry,-48],
    [159,88,-121,101,86,red,-37],[152,66,-122,65,57,rose,-25],
    [150,55,-121,0,0,red]],18,.69)
  for(const [x,y,z] of [[157,146,-4],[247,109,-17]]){
    line([[x-9,y+6,z-39,0,cranberry],[x-5,y+3,z-13,22,ruby],
      [x,y,z-4,18,ruby],[x+2,y-2,z+8,15,wine],
      [x+1,y-3,z+13,10,plum],[x-2,y-5,z+16,0,red]],10)
    line([[x,y,z+4,0,ruby],[x-4,y-7,z+13,4,sugar],[x-6,y-9,z+17,0,white]],6)
  }
  line([[198,139,-20,0,ruby],[210,132,3,19,cherry],
    [216,131,13,15,ruby],[222,136,19,0,wine]],3)
  const grin=[[vertex(q(215,185,-51),ruby)]]
  for(const [w,h,z,c] of [[72,42,-10,cherry],[65,39,0,rose],
    [62,34,5,cranberry],[58,32,3,ruby],[44,24,1,wine]]){
    grin.push(ring(18,a=>{
      const u=cos(a),f=sin(a)
      return vertex(q(220+.91*w*u-.39*h*f,177-.39*w*u-.91*h*f,
        z-22*u-6*u*u),c,.84+.22*f)
    }))
  }
  grin.push([vertex(q(220,180,1),wine)])
  loft(grin)
  line([[197,190,-12,0,ruby],[207,184,1,14,rose,26],
    [229,180,21,18,tongue,32],[246,189,34,18,rose,29],
    [252,201,45,16,tongue,26],[252,209,52,12,rose,18],[254,216,54,0,rose]],12)
  // A bright line along the taffy and three tiny trapped bubbles.
  line([[227,282,92,0,ruby],[267,263,132,3,rose],[330,236,176,3,peach],
    [399,208,237,4,sugar],[443,167,259,4,lip],[470,164,240,0,red]],5)
  for(const [x,y,z,r] of [[328,261,195,4],[370,233,232,7],[400,241,258,6]]){
    line([[x,y,z-22,0,cherry],[x,y,z,r,rose],[x,y,z+6,0,peach]],6)
  }
  for(const [x,y,z] of [[524,169,385],[548,152,378],[514,224,384]]){
    line([[x,y,z-21,0,cranberry],[x,y,z,5,lip],[x-3,y-3,z+3,0,white]],6)
  }
  return finish(.897671,.997589,1)
}
