// Ragebark, Gallery 379. Cut the lit sawtooth mouth into the trunk,
// then carry that same light along the fault lines in the bark.
import {v,up,front,right,ring,sculpt} from './cast-loft.js'

const {cos,sin,PI,max,abs}=Math
const pit=0x150f1e,coal=0x271e2d,umber=0x3e2930,wood=0x735041,cut=0xad805e
const ash=0x907265,amber=0xeb8504,fire=0xffd007,hot=0xfff253,white=0xfffdae

export function ragebarkCast(){
  const {loft,sweep,vertex,finish}=sculpt()
  function streak(p,n,c,i,j){
    const {x,y,z}=n
    const line=.23*sin(j*7.6+.92*i)+.19*cos(i*5.6-j)
    const glow=.73-.18*x+.45*y+.19*z+line
    return vertex(p,j===2&&i%2?coal:c,max(.10,glow*(j%2?.26:1.32)),.061*max(0,y-.37*x)**7)
  }

  function stave(from,a,b,to,w){
    sweep([[from,0,pit],[a,w*.51,wood,w],[b,w*.62,ash,w*.75],[to,0,coal]],4,front,
      (p,n,c,i,j)=>vertex(p,j===0?c:j===1?pit:umber,j===0?.99:.72))
  }
  // Peg each fork into its own stave. The two bright lips of the crack
  // sit just above the bark while the third edge runs below the surface.
  function fault(path,n=front){
    loft(path.map(([p,w,c=fire],j)=>{
      if(!w)return [vertex(p,amber)]
      const b=path[j+1][0].clone().sub(path[j-1][0]).cross(n).normalize()
      const at=(z,u)=>p.clone().addScaledVector(n,z).addScaledVector(b,u)
      return [vertex(at(-16,0),amber),vertex(at(3,-w),c),vertex(at(3,w),j%2?hot:fire)]
    }))
  }
  // Keep the front ridge and its two neighbors on each ring of the
  // log so the glowing fissures can follow the bends in the wood.
  function log(rows,axis,n=front,count=8){
    const t=axis.clone().cross(n),ribs=[]
    loft(rows.map(([p,r,c,w=r],i)=>{
      if(!r)return [vertex(p,c)]
      const rib=[]
      ribs.push(rib)
      return ring(count,(a,j)=>{
        const x=sin(a),z=cos(a),k=j%2?.82:1
        const q=p.clone().addScaledVector(n,r*z*k).addScaledVector(t,w*x*k)
        rib.push(q)
        return streak(q,n.clone().multiplyScalar(z).addScaledVector(t,x),c,i,j)
      })
    }))
    return (i,u)=>{
      const edge=k=>ribs[k][0].clone().lerp(ribs[k][u>0?1:count-1],abs(u))
      const a=Math.floor(i)
      return i===a?edge(a):edge(a).lerp(edge(a+1),i-a)
    }
  }

  const chest=log([[v(0,221,-29),0,pit],[v(0,262,-27),83,umber,106],
    [v(0,339,-28),92,umber,108],[v(0,390,-36),108,wood,126],
    [v(0,461,-44),126,ash,169],[v(0,514,-68),109,wood,126],
    [v(0,551,-76),0,coal]],up)
  fault([[chest(2.78,-1),0],[chest(2.66,-.51),6],[chest(2.95,-.22),8,hot],
    [chest(2.89,.04),7],[chest(3.02,.23),8,hot],[chest(2.75,.47),5],[chest(2.6,1),0]])
  for(const s of [-1,1]){
    const at=(h,u)=>chest(h,u*s)
    stave(v(s*26,449,55),v(s*57,480,53),v(s*112,508,21),v(s*155,534,-16),32)
    stave(v(s*12,314,23),v(s*28,338,53),v(s*19,413,57),v(s*23,435,73),25)
    fault([[at(1,.36),0],[at(1.48,.43),4],[at(2,.66),5],
      [at(2.36,.55),5],[at(2.7,.48),5],[at(3,.2),0]])
    fault([[at(1.94,.57),0],[at(2,.71),4],[at(2.14,1),0]])
    fault([[at(2.77,.32),0],[at(3,.45),6],[at(3.4,.68),4],[at(4,.83),0]])
  }

  // A tilted log. The gold opening shares the same sharp teeth as
  // the lip, including the projecting lower splinters at the corners.
  const origin=v(0,482,-52),pitch=-.415
  const head=(x,y,z)=>v(x,y,z).applyAxisAngle(right,pitch).add(origin)
  const rim=[[-1,0],[-.87,.64],[-.63,.85],[-.41,.91],[-.26,1],
    [0,1.04],[.22,1],[.43,.91],[.63,.85],[.87,.64],[1,0],
    [.67,-.74],[.12,-.96],[-.64,-.86]]
  const lower=[67,68,68,39,67,54,77,48,64,64,66,61,54,56]
  const upper=[87,91,94,118,99,131,102,117,101,94,89,91,93,92]
  const summit=[150,181,197,167,210,237,222,177,189,192,197,204,204,180]
  const row=(profile,h,r,d,c,light)=>rim.map(([x,z],j)=>{
    const y=h+(profile?.[j]??0)
    const p=head(x*r,y,z*d)
    if(j>1&&j<9&&light)return vertex(p,light)
    return vertex(p,j%3===1&&c!==coal?umber:c,.9+.14*z-.19*x+.39*cos(j*2.8))
  })
  loft([[vertex(head(0,-37,0),pit)],row(null,0,79,78,umber),
    row(lower,-6,85,82,wood),row(lower,0,85,79,coal,fire),
    row(upper,0,85,73,umber,hot),row(upper,5,85,81,umber),
    row(null,149,78,71,wood),row(summit,6,77,66,ash),[vertex(head(0,167,0),coal)]])

  for(const s of [-1,1]){
    const socket=(x,y,d)=>head(s*46+x,147+y+s*3,56+d-s*.36*x)
    loft([[vertex(socket(0,0,-30),pit)],
      ...[[1.19,-4,wood],[1,14,umber],[.65,12,pit],[.58,9,fire]].map(([k,d,c],i)=>
        ring(8,(a,j)=>{
          const x=cos(a),y=sin(a)
          const p=socket(k*(34*x+5*s*y),k*(28*y+11*s*x),d+2*cos(j*4.2))
          return vertex(p,c,i===3?1:.94+.41*y+.38*sin(j*3))
        })),[vertex(socket(0,0,13),white)]])
    // Splintered crown, with broken branches on the back of the head.
    const chip=(x,y,z)=>head(x*s,y,z)
    stave(chip(39,-26,41),chip(61,14,62),chip(67,59,59),chip(66,92,63),17)
    for(const [x,h,z,flare,w] of [[66,207,0,29,24],[47,141,-49,47,27]]){
      sweep([[chip(x,37,z+2),0,pit],[chip(x,91,z),w,umber],
        [chip(x+flare*.72,h-32,z-13),w*.81,wood],
        [chip(x+flare,h,z-21),0,ash]],5,front,streak)
    }
    const cheek=v(s,0,0)
    fault([[chip(79,10,2),0],[chip(81,47,5),5],
      [chip(78,78,19),5],[chip(80,109,7),4],[chip(74,140,-7),0]],cheek)

    // Strong shoulders rise into two split stumps. The elbows extend
    // outwards and the forearms turn toward the aisle.
    const p=(x,y,z)=>v(x*s,y-s*(x-120)*.021,z*.74-12)
    const arm=log([[p(81,463,-53),0,pit],[p(150,462,-51),72,wood,79],
      [p(209,448,-34),81,ash,78],[p(256,443,-6),77,wood,71],
      [p(300,451,21),62,umber,63],[p(350,485,66),61,wood,60],
      [p(389,506,108),0,coal]],v(s,0,0))
    fault([[arm(.34,-.12),0],[arm(1,-.34),5],[arm(1.59,-.08),6],
      [arm(2,.16),5],[arm(2.6,.15),0]])
    fault([[arm(1.38,-.06),0],[arm(1.64,-.02),4],[arm(1.71,.88),0]])
    sweep([[p(68,441,-43),0,coal],[p(142,494,-35),74,wood,56],
      [p(193,519,-54),71,ash,50],[p(225,533,-70),59,wood,47],
      [p(249,569,-77),0,cut]],5,front,streak)
    fault([[p(121,478,30),0],[p(143,497,70),4],
      [p(183,514,49),5],[p(201,520,36),4],[p(227,525,-1),0]])
    // Rings of dark bark and a narrow seam of amber inside the cuff.
    const wrist=p(344,478,64),dir=p(428,533,119).sub(p(274,445,0)).normalize()
    const forearm=t=>wrist.clone().addScaledVector(dir,t)
    const cuff=[[-99,0,pit],[-60,81,wood],[-47,92,ash],[-29,78,coal],
      [-21,75,amber],[-16,76,fire],[-9,90,coal],[14,94,ash],[46,0,coal]]
    sweep(cuff.map(([d,r,c])=>[forearm(d),r,c]),6,up,(q,n,c,i,j)=>
      (i===4||i===5)&&j%3?vertex(q,c):streak(q.addScaledVector(dir,4*sin(3.1*i+j*1.8)),n,
        c===amber||c===fire?umber:c,i,j))

    // The open palm has three fingers with hooked tips and a shorter
    // opposing thumb. Square sections retain the chopped branch ends.
    const palm=log([[p(344,442,52),0,pit],[p(391,474,99),53,umber,53],
      [p(421,519,128),59,wood,79],[p(433,556,145),37,ash,64],
      [p(445,575,162),0,umber]],up,front,6)
    fault([[palm(.14,.38*s),0],[palm(.88,.18*s),5],[palm(1,0),5],[palm(1.26,-.12*s),6],
      [palm(2,-.18*s),0]])
    for(const [x,y,z,dx,dy,dz] of [[384,530,156,-24,106,24],[425,539,130,11,105,29],
      [458,530,115,62,105,14],[393,497,151,-59,74,89]]){
      const digit=(a,b,c)=>p(x+a*dx,y+b*dy,z+c*dz)
      sweep([[digit(-.08,-.17,-.07),0,coal],[digit(.12,.09,.08),27,umber],
        [digit(.85,.39,.67),21,wood],[digit(1,.75,1),19,wood],
        [digit(.66,.99,.88),15,ash],[digit(.51,1.08,.81),0,cut]],4,front,streak)
    }
  }

  // A plait follows the slant of the hips all the way round the back.
  for(const s of [-1,1]){
    loft(ring(20,a=>ring(3,t=>{
      const r=132+14*s*cos(5*a)+25*cos(t)
      const q=v(r*sin(a),319+20*s*sin(5*a)-23*sin(a)-29*sin(t),r*cos(a)*.85-19)
      return vertex(q,sin(t)<-.7?cut:s===1?wood:umber,.81-.44*sin(t))
    })),true)
  }
  for(let j=0;j<8;j++){
    const a=PI*j/4+.13,h=101+110*abs(sin(a))
    const at=(r,y,x=0)=>v(r*sin(a)+x*cos(a),y,.85*r*cos(a)-x*sin(a)-21)
    sweep([[at(85,331),0,pit],[at(116,295),23,wood,59],
      [at(145,h+25,-16),18,j%2?wood:ash,46],[at(151,h,-73),0,coal]],
      4,v(sin(a),0,cos(a)),(p,n,c,i,j)=>streak(p,n,j===3?coal:c,i,j))
  }

  stave(v(29,291,55),v(23,267,96),v(-17,203,111),v(-45,164,111),40)

  // Deep-set knees lead into flat, three-rooted feet. The front toes
  // sit a little inboard of the edge of the oval stand in Metal & Moss.
  for(const s of [-1,1]){
    const point=(x,y,z)=>v(x*s,y,z)
    const leg=log([[point(198,13,-5),0,pit],[point(197,47,-12),61,wood,59],
      [point(184,93,-13),53,umber,45],[point(177,129,12),67,ash,66],
      [point(165,172,14),66,wood,56],[point(142,215,-2),76,ash,81],
      [point(84,279,-15),76,wood,79],[point(33,316,-19),0,pit]],up)
    fault([[leg(.1,.34),0],[leg(.93,.18),5],[leg(1.33,-.09),4],[leg(1.68,-.32),4],
      [leg(2,-.18),5],[leg(2.68,-.79),0]])
    fault([[leg(1.46,-.27),0],[leg(1.71,.04),4],[leg(1.85,.69),0]])
    fault([[leg(2.99,.78*s),0],[leg(3.44,.18*s),5],[leg(4,.05*s),5],
      [leg(4.55,-.28*s),4],[leg(4.9,-.17*s),0]])
    fault([[leg(3.67,-.81*s),0],[leg(3.92,-.13*s),5],[leg(4,.12*s),5],[leg(4.15,.69*s),0]])
    for(let i=-1;i<=1;i++){
      const heel=s*(198+44*i)
      const toe=(t,y,z)=>v(heel+s*(6*i*t+5*t),y,z-17*i)
      loft([[vertex(toe(0,0,10),coal)],
        ...[[0,23,91,umber],[30,21,78,ash],[58,17,28,wood]].map(([y,w,d,c])=>
          ring(4,(a,j)=>{
            const u=j===0||j===3?1:-1
            return vertex(toe(u,y,d*u+9).add(v(j<2?w:-w,0,0)),j===0?umber:c,.39+y*.014+.19*sin(a))
          })),
        [vertex(toe(-.3,81,-12),coal)]])
    }
    fault([[point(178,37,75),0],[point(189,46,58),4],
      [point(198,57,48),4],[point(193,82,37),0]])
  }
  return finish(1,.75521,.49757)
}
