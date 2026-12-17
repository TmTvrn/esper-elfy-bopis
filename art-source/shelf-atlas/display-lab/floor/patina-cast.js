// Patinaut, Gallery 138. The exposed copper catches light on the edges
// of the castings. The recesses have developed a layer of verdigris.
import {v,ring,front,right,up,sculpt} from './cast-loft.js'

const {sin,cos,PI}=Math
const pitch=0x100e13,tar=0x282b2d,rust=0x754333,bronze=0xa65b3a
const copper=0xde8651,salmon=0xffb97e,shine=0xffe1bc
const jade=0x65aa99,tide=0x355451,mint=0x8acfbc

export function patinaCast(){
  const {loft,vertex,sweep,prism,finish}=sculpt()
  function paint(p,n,c){
    // Long dark runs under the seams and patchier blooms on the plates.
    const a=sin(.084*p.x+.018*p.z+sin(p.y*.013)*.45)+.36*cos(.136*p.x+.1*p.z)
    const b=.5*cos(p.y*.094-p.z*.071)+.23*sin(p.y*.22+p.x*.231)
    if(c===jade)c=a+b<-1.32?rust:a+.3*b<-.69?tide:b>.39?mint:jade
    const h=Math.max(0,.62*n.y-.49*n.x+.61*n.z)**12
    const l=Math.max(0,.47*n.y+.805*n.x+.36*n.z)**18
    return vertex(p,c,.69+.27*n.z+.31*n.y-.14*n.x+.22*b,.45*h+.22*l)
  }
  function stud(p,d,r=10){
    const u=d.clone().cross(Math.abs(d.y)>.93?front:up).normalize()
    const w=d.clone().cross(u)
    loft([[vertex(p.clone().addScaledVector(d,-r*1.45),rust)],
      ring(4,a=>vertex(p.clone().addScaledVector(u,r*cos(a)).addScaledVector(w,r*sin(a)),
        sin(a)>.2?salmon:bronze)),[vertex(p.clone().addScaledVector(d,r),shine)]])
  }
  // A swept cross section makes a shallow wedge with flat cheeks and
  // clipped ends. Narrow copper bevels run right out to the tips.
  const sections=[-439,-418,-395,-364,-341,-327,-282,-238,-226,-195,-165,-130,
    -108,-78,-49,-24,0,28,54,83,109,139,173,198,223,235,287,324,337,369,398,418,439]
  loft(sections.map(x=>{
    const t=Math.max(0,(Math.abs(x)-158)/281)
    const y=383+213*t,h=340-290*t,z=170-116*t
    if(t===1)return [vertex(v(x,y+h*.48,0),bronze)]
    const seep=[-341,-226,235,324].includes(x)
    const point=(f,d,c)=>paint(v(x,y+h*f,z*d),v(.26*t*Math.sign(x),2*f-1,d).normalize(),seep&&c===jade?(f>.7?rust:tide):c)
    return [point(.88,Math.abs(x)<101?-.6:-1,tide),point(.98,-.85,bronze),point(.99,.75,jade),
      point(.957,.95,salmon),point(.935,1,bronze),point(.79,1,jade),point(.52,1,jade),
      point(.12,1,jade),point(.05,.98,copper),point(0,.77,rust),point(.02,-.83,bronze),point(.26,Math.abs(x)<101?-.6:-1,jade)]
  }))
  // Belly and riveted belt share the same seam.
  const hull=[[83,0,tar],[98,158,tide],[125,252,jade],[144,285,bronze],[150,300,copper],
    [170,304,jade],[196,306,jade],[199,303,salmon],[205,300,rust],[255,287,jade],
    [328,263,jade],[391,206,tide],[407,0,tar]]
  loft(hull.map(([y,r,c])=>r?ring(18,a=>paint(v(r*sin(a),y,-24+.79*r*cos(a)),
    v(sin(a),.004*(y-220),cos(a)).normalize(),c)):[vertex(v(0,y,-24),c)]))
  for(let i=0;i<18;i++){
    const a=i*PI/9
    stud(v(306*sin(a),172,-24+242*cos(a)),v(sin(a),0,cos(a)),12)
  }

  // The rear inspection plate is tilted to meet the curve of the hull.
  const hatch=[[0,-72,tar],[.95,-57,tar],[1.04,6,bronze],[1.02,15,salmon],
    [.97,18,tide],[.89,18,jade],[0,18,mint]]
  loft(hatch.map(([k,t,c])=>k?
    [[-153,-63],[-159,52],[-147,65],[147,65],[159,52],[153,-63],[140,-73],[-140,-73]]
      .map(([x,y])=>vertex(v(x*k,288+y*k,-241-t+.285*y*k),c,.83+x*.0015)):
    [vertex(v(0,288,-241-t),c)]))

  for(const s of [-1,1]){
    for(const y of [-42,0,42])stud(v(129*s,288+y,-259+.285*y),v(0,.27,-.96),10)
    for(const x of [217,316]){
      const t=(x-158)/281
      stud(v(x*s,716-71*t,0),up,9)
    }
    stud(v(399*s,609,73),front,12)
    // Deep round sockets. A band of umber inside each lip frames the black.
    const port=v(s*119,602,171)
    loft([[-28,0,tide],[3,60,tide],[20,62,bronze],[29,56,salmon],
      [27,46,copper],[19,43,pitch],[11,0,pitch]].map(([z,r,c])=>{
      const center=port.clone().addScaledVector(front,z)
      return r?ring(12,a=>vertex(center.clone().add(v(cos(a)*r,sin(a)*r,0)),c,1-.4*sin(a))):[vertex(center,c)]
    }))
    stud(v(119*s,548,201),front,6)
    stud(v(171*s,602,201),front,7)
    sweep([[v(10*s,655,172),0,rust],[v(18*s,650,184),25,bronze,23],[v(38*s,638,190),32,salmon,26],
      [v(110*s,665,191),35,bronze,31],[v(166*s,682,180),32,copper,25],
      [v(187*s,679,158),21,bronze],[v(202*s,665,145),0,rust]],8,front,paint)

    // A curved stack starts inside the head and rolls over towards the
    // viewer. Its dark opening is covered by three separate louvres.
    const elbow=a=>v(s*(119+72*(1-cos(a))),792+120*sin(a),-44+97*(1-cos(a)))
    const mouth=elbow(1.8),d=v(.44*s,-.17,.88).normalize()
    const u=up.clone().cross(d).normalize(),w=d.clone().cross(u)
    const pipe=[[v(118*s,695,-44),0,tide],[v(119*s,711,-44),69,tide],
      [elbow(0),65,bronze],[elbow(.44),68,jade],[elbow(.86),70,mint],[elbow(1.27),72,jade],
      [elbow(1.6),72,bronze],[elbow(1.76),73,salmon],[mouth,0,rust]]
    sweep(pipe,10,right,paint)
    const local=(x,y,z)=>mouth.clone().addScaledVector(u,x).addScaledVector(w,y).addScaledVector(d,z)
    loft([[-12,0,bronze],[1,74,salmon],[10,68,copper],[11,61,rust],[8,58,pitch],[8,0,pitch]]
      .map(([z,r,c])=>r?ring(12,a=>vertex(local(r*cos(a),r*sin(a),z),c,.89+.32*sin(a))):[vertex(local(0,0,z),c)]))
    for(const y of [-27,0,27]){
      const end=x=>[[y-6,5,rust],[y-5,19,tar],[y+5,17,jade],[y+6,4,bronze]].map(([b,z,c])=>vertex(local(x,b,z),c))
      prism(end(y?56:62),end(y?-56:-62))
    }
    sweep([[v(119*s,707,-44),0,rust],[v(119*s,719,-44),82,bronze],
      [v(119*s,727,-44),85,jade],[v(119*s,767,-44),84,jade],[v(119*s,773,-44),82,salmon],
      [v(119*s,779,-44),0,tide]],10,front,paint)
    for(let i=0;i<9;i++){
      const a=i*2*PI/9,n=v(sin(a),0,cos(a))
      stud(v(119*s,748,-44).addScaledVector(n,83),n,10)
    }

    // Broad feet, each with three burnished toe caps.
    const heel=v(183*s,0,-3)
    loft([[0,0,tar],[0,110,rust],[21,128,jade],[71,119,jade],[116,94,tide],[145,0,tide]]
      .map(([y,r,c])=>r?ring(10,a=>paint(heel.clone().add(v(r*sin(a),y,1.19*r*cos(a))),
        v(sin(a),y*.011,cos(a)).normalize(),c)):[vertex(heel.clone().addScaledVector(up,y),c)]))
    for(let j=-1;j<=1;j++){
      const x=(184+74*j)*s,z=127-27*j*j
      loft([[7,0,rust],[7,42,bronze],[26,41,copper],[59,30,salmon],[77,0,bronze]]
        .map(([y,r,c])=>r?ring(7,a=>paint(v(x+r*sin(a),y,z-y*.5+r*1.5*cos(a)),
          v(sin(a),y*.011,cos(a)).normalize(),c)):[vertex(v(x,y,z-y*.5),c)]))
    }

    // One arm tucks under the other at the crossing. The wrist rings
    // slope with the forearms, leaving the brass stud heads visible.
    sweep([[v(124*s,332,88),0,tide],[v(208*s,324,112),71,jade],[v(238*s,302,181),75,jade],
      [v(212*s,273,242),81,jade],[v(151*s,253,262),82,tide],
      [v(80*s,267,282+s*12),71,jade],[v(-7*s,308,242-s*38),68,jade],
      [v(-81*s,324,211-s*35),60,tide],[v(-149*s,321,178),0,rust]],8,front,paint)
    const wrist=v(181*s,258,248),axis=v(-s,-.22,.46).normalize()
    const cuffPoint=t=>wrist.clone().addScaledVector(axis,t)
    sweep([[-36,0,rust],[-31,92,salmon],[-26,94,bronze],[0,95,jade],[26,94,bronze],
      [31,92,salmon],[36,0,rust]].map(([h,r,c])=>[cuffPoint(h),r,c]),10,front,paint)
    for(let i=-2;i<=2;i++){
      const n=v(.46*s,0,1).normalize().applyAxisAngle(axis,i*.82)
      stud(wrist.clone().addScaledVector(n,94),n,10)
    }
    // Copper teeth poke out of the curved lower jaw.
    for(const j of [0,1]){
      const x=s*(49+78*j),y=505-40*j
      const end=z=>[[-25,-16],[26,-16],[22,30],[-21,30]].map(([a,b])=>
        vertex(v(x+.91*a+b*s*.25,y+b-s*.43*a,z),z===197?(b>0?salmon:bronze):rust))
      prism(end(149),end(197))
    }
  }
  loft(Array.from({length:15},(_,i)=>{
    const x=(i-7)*27,t=x/189,y=399-2*t*t,h=110-97*t*t
    if(i===0||i===14)return [vertex(v(x,y+6,164),rust)]
    const p=(f,z,c)=>paint(v(x,y+h*f,z-16*t*t),v(.5*t,2*f-1,.58).normalize(),c)
    return [p(1,149,bronze),p(1,225,salmon),p(.92,231,copper),p(.78,238,jade),p(.16,220,jade),p(0,139,tide)]
  }))
  return finish(.87737,1,.58568)
}
