// Kettle Sen, Gallery 491. The two tiny lights are recessed into the
// upper river stone. The whisk is an open cage over a hollow clay bowl.
import {v,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI}=Math
const granite=0x817d7c,stone=0x928b83,ash=0x64616a,vein=0xa9a397,soot=0x312736
const sage=0x6f7840,moss=0x505831,pine=0x343d27,hem=0x98965d
const root=0x58382b,bark=0x87583b,cedar=0xb68a61,clay=0x994f31,rust=0x74351f
const tea=0x544629,cream=0xffe5aa,reeds=0xe3ad64,rope=0xd5b683,twine=0x9d764e
const ink=0x1e2749,indigo=0x343e6a,blue=0x57679b,light=v(-.5,.69,.53)
const pos=(x,y,z)=>v(x,630-y,z)

export function kettleSenCast(){
  const {loft,sweep,vertex,finish}=sculpt()
  const paint=(p,n,c)=>vertex(p,c,.73+.43*n.dot(light)+.12*n.z,
    .08*Math.max(0,n.dot(light))**15)
  const run=(n,...rows)=>sweep(rows.map(([x,y,z,...r])=>[pos(x,y,z),...r]),n,front,paint)
  function pebble(p,n,i,j){
    const t=sin(2.72*i+6.1*j)+.5*sin(5.5*i-1.82*j)
    const marble=t>1.2?vein:t>.25?stone:t<-.99?ash:granite
    return paint(p,n,marble)
  }
  // Keep the small flat at the base on the same bearing as the packed cast.
  function rock(cx,cy,cz,n,rows){
    loft(rows.map(([y,w,d,x=0],i)=>w?ring(n,(a,j)=>{
      const tilt=y>625?0:sin(a)*6
      const normal=v(sin(a),(cy-y)/92,cos(a)).normalize()
      return pebble(pos(cx+x+w*sin(a),y+tilt,cz+d*cos(a)),normal,i,j)
    }):[vertex(pos(cx+x,y,cz),ash)]))
  }
  rock(299,480,-24,14,[[630,0,0],[630,16,18],[621,53,47],[594,100,89],
    [549,148,126],[492,172,148],[445,164,138],[403,119,112],[373,0,0]])
  rock(307,273,-11,10,[[400,0,0],[374,88,85],[340,120,99],[296,127,114],
    [240,122,109],[192,94,84],[150,74,64],[144,0,0]])

  // Leave a two-by-two opening for each eye in the stone's latitude grid.
  const patches=[]
  const N=24,eyes=[0,4]
  const face=(a,y,w,d)=>pos(309+w*sin(a),95+y-(.15+.088*cos(a))*w*sin(a),-13+d*cos(a))
  const grid=[[91,0,0],[83,56,50],[68,94,77],[48,118,92],[27,127,98],
    [5,133,104],[-28,127,97],[-57,95,72],[-78,55,41],[-85,0,0]]
    .map(([y,w,d],i)=>!w?[vertex(face(0,y,0,0),i?stone:ash)]:ring(N,(a,j)=>{
      if(i===4&&eyes.includes(j))return
      const t=a-.105
      return pebble(face(t,y,w,d),v(sin(t),-y/62,cos(t)).normalize(),i,j)
    }))
  for(let i=1;i<grid.length;i++)for(let j=0;j<N;j++){
    const a=grid[i-1],b=grid[i],k=(j+1)%N
    if((i===4||i===5)&&eyes.some(e=>j===e||k===e))continue
    if(a.length>1)patches.push(a[j],a[k],b[j%b.length])
    if(b.length>1)patches.push(a[k%a.length],b[k],b[j])
  }
  for(const j of eyes){
    const az=j*2*PI/N-.105
    const at=(u,h,d)=>face(az,27,127,98).add(v(u*cos(az)+.67*d*sin(az),h,-u*sin(az)+d*cos(az)))
    const side=(j+N-1)%N
    const rim=[grid[4][j+1],grid[5][j+1],grid[5][j],grid[5][side],
      grid[4][side],grid[3][side],grid[3][j],grid[3][j+1]]
    const recess=[[19,-1,granite],[16,-6,ash],[11,-12,soot],[7,-12,root],[4,-8,0xffd77b]]
    loft([rim,...recess.map(([r,d,c])=>ring(8,a=>
      vertex(at(r*cos(a),r*sin(a),d),c,.94-.42*sin(a)))),[vertex(at(0,0,-5),0xfffcef)]])
  }

  // Kimono. A longer corner at the front and a short one at the back
  // overlap the lower stone. The collar crosses from shoulder to belt.
  loft([[457,0,0,pine],[468,177,159,hem],[457,182,166,moss],
    [416,164,146,sage],[385,143,140,pine],[345,136,125,moss],[355,0,0,pine]]
    .map(([y,w,d,c],i)=>w?ring(16,(a,j)=>{
      const turn=Math.max(0,cos(a)),fold=cos(4*a+i*.72)
      const drop=i<3?82*turn**5-26*Math.max(0,-sin(a)):i===3?28*turn:0
      const p=pos(300+w*sin(a),y+drop,-23+(d+6*fold)*cos(a))
      return paint(p,v(sin(a),fold*.42,cos(a)),i===3&&j===1?moss:c)
    }):[vertex(pos(300,y,-23),c)]))
  run(8,[309,382,41,0,pine],[297,336,82,24,moss,47],[265,271,83,27,sage,45],
    [237,212,60,30,moss,43],[219,169,15,27,sage,29],[228,145,-21,0,pine])
  run(8,[384,148,-31,0,pine],[385,168,4,35,moss,40],[378,219,54,38,sage,37],
    [328,273,95,34,moss,37],[259,319,113,31,sage,39],[218,356,102,31,moss,36],
    [208,403,68,0,pine])
  run(8,[298,395,-21,0,pine],[304,362,-28,110,moss,140],[311,294,-30,110,moss,141],
    [306,231,-40,103,sage,133],[307,185,-42,75,moss,102],[306,151,-32,0,pine])
  run(8,[389,269,37,0,pine],[351,312,82,36,moss,51],[293,359,102,30,sage,37],
    [240,382,97,21,moss,26],[216,387,76,0,pine])
  run(6,[412,222,3,0,pine],[399,260,45,33,moss,37],[380,311,64,44,sage,46],
    [377,351,56,39,moss,43],[373,380,30,0,pine])
  run(8,[222,180,5,0,pine],[208,203,24,41,sage,33],[191,235,48,39,moss,31],
    [187,244,58,36,pine,30],[186,248,62,26,soot,20],[185,251,65,0,ink])
  run(8,[375,176,-7,0,pine],[399,222,0,49,sage,42],[424,263,18,44,moss,38],
    [446,287,44,45,sage,37],[453,312,57,43,moss,41],[456,332,67,0,pine])

  // Plaited waist cord, knot and little linen drawstring pouch.
  loft(ring(20,(a,j)=>ring(4,t=>{
    const r=7*cos(t)
    const p=pos(302+(145+r)*sin(a),381+12*cos(a)+5*sin(a)+7*sin(t),-20+(155+r)*cos(a))
    return vertex(p,j%2?rope:cream,.72-.29*sin(t))
  })),true)
  for(const x of [201,268,281,294]){
    const z=x===201?95:135,y=x===201?383:392
    run(5,[x-5,y-10,z-4,0,twine],[x-4,y-5,z+3,9,cream],
      [x+4,y+5,z+5,8,rope],[x+6,y+11,z-5,0,twine])
  }
  run(5,[203,374,88,0,twine],[202,383,98,5,rope],[199,404,121,4,cream],
    [183,415,137,6,rope],[177,423,140,0,twine])
  run(8,[193,404,132,0,twine],[193,413,135,15,cream,19],
    [187,426,138,16,twine,17],[181,451,144,30,cream,35],
    [176,474,143,29,rope,36],[175,487,144,0,twine])

  run(5,[171,416,139,0,twine],[177,418,145,5,cream],[190,418,156,6,rope],
    [205,415,147,5,cream],[208,416,136,0,twine])

  // Bent branches curl round the handle and under the bowl.
  run(6,[197,223,38,0,root],[190,241,61,13,bark],[179,269,78,11,cedar],
    [169,297,97,14,bark],[164,306,100,0,root])
  run(6,[159,300,95,0,root],[174,293,101,13,bark],[221,260,128,10,bark],
    [265,227,150,13,cedar],[294,209,166,10,root],[312,199,177,16,bark],
    [331,193,182,12,cedar],[340,197,186,0,root])
  for(const i of [-1,0,1]){
    const x=322+9*i,y=198-7*i,z=194+i
    run(5,[x-16,y,176,0,root],[x-7,y,z,6,bark],[x+12,y,z+6,5,cedar],
      [x+24,y+9,z+3,5,bark],[x+31,y+19,z,4,root],[x+33,y+23,z-6,0,cedar])
  }
  run(6,[453,301,49,0,bark],[460,331,86,15,root],[459,359,113,13,bark],
    [439,382,159,11,cedar],[417,396,188,14,bark],[391,394,199,11,root],[376,390,202,0,bark])
  for(const i of [-1,0,1]){
    const x=399+17*i,y=398-2*i,z=204+11*i
    run(5,[x+11,y-4,182,0,root],[x+6,y,z,7,bark],[x-9,y,z+16,6,bark],
      [x-22,y-12,z+29,5,cedar],[x-29,y-17,z+25,0,root])
  }
  // The blue cloth falls over the wrist with a folded back edge.
  run(8,[456,302,63,0,ink],[463,320,81,35,blue,32],[471,354,92,31,indigo,32],
    [479,400,83,34,ink,39],[481,426,80,32,indigo,41],[451,464,74,0,blue])
  run(6,[471,317,84,0,ink],[480,335,104,13,indigo,17],[484,373,117,11,blue,25],
    [486,403,119,9,indigo,30],[466,443,121,0,blue])

  // Throw the bowl around a tipped axis so its interior shows over the rim.
  loft([[393,0,rust],[389,34,rust],[371,55,clay],[346,67,rust],[315,68,clay],
    [312,64,cedar],[315,60,root],[342,58,rust],[369,36,root],[374,0,tea]]
    .map(([y,r,c])=>r?ring(14,(a,j)=>{
      const p=pos(377+r*sin(a),y+.23*r*cos(a),197+r*cos(a))
      return paint(p,v(sin(a),y<317?.51:-.32,cos(a)).normalize(),c===clay&&j%3===1?0xa36342:c)
    }):[vertex(pos(377,y,197),c)]))

  const from=pos(327,178,172),along=v(.46,-.88,.11).normalize()
  const brush=t=>from.clone().addScaledVector(along,t)
  sweep([[from,0,twine],[brush(3),13,cream],[brush(58),13,rope],[brush(64),16,reeds],
    [brush(72),16,cream],[brush(79),11,twine],[brush(88),0,reeds]],10,front,paint)
  const side=along.clone().cross(front).normalize(),toward=side.clone().cross(along)
  for(let i=0;i<12;i++){
    const a=i*PI/6
    const bristle=(t,r)=>brush(t).addScaledVector(side,r*sin(a)).addScaledVector(toward,r*cos(a))
    sweep([[bristle(65,10),0,twine],[bristle(75,13),2.6,cream],[bristle(100,24),2,reeds],
      [bristle(122,31),2.5,cream],[bristle(137,27),2,reeds],
      [bristle(145,10),2.4,rope],[bristle(143,3),0,twine]],3,front,paint)
  }
  const g=finish(.68631041,1,.63506174)
  g.setIndex([...g.index.array,...patches])
  return g
}
