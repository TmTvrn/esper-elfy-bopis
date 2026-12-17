// Lustre Wane, Gallery 518. A tilted work cap and apron, one soft
// polishing mitt, and a moon carried out in front of the body.
import {v,up,front,right,ring,sculpt} from './cast-loft.js'

const {sin,cos,sqrt,max,min,abs,PI}=Math
const amber=0xc47224,honey=0xf5ba48,butter=0xffd760,lemon=0xffe585
const navy=0x243c70,denim=0x466995,blue=0x6996cb,seam=0xabcbea
const ink=0x23192d,pearl=0xfff5e8,milk=0xf0dfd6,white=0xffffff
const slate=0x62617f,silver=0xb3b4cb,ice=0xe8ecff

export function lustreWaneCast(){
  const {loft,sweep,vertex,finish}=sculpt()
  const light=({x,y,z})=>.75-.17*x+.32*y+.23*z
  const shine=({x,y,z})=>max(0,-.35*x+.67*y+.65*z)**22
  const fleece=(p,n,c,i,j)=>vertex(p,c,light(n)+.042*sin(i*7+j*2),.12*shine(n))

  // The bib follows the same taper as the pear-shaped body underneath.
  // Leave a broad flat patch high up for the two shiny safety eyes.
  const pear=[[79,0,0,-198,amber],[95,117,144,-200,amber],
    [147,209,222,-201,honey],[235,264,268,-207,butter],
    [321,269,277,-203,butter],[405,250,258,-186,honey],
    [502,232,239,-155,butter],[579,220,222,-133,butter],
    [646,198,200,-122,lemon],[719,166,171,-125,honey],
    [779,123,126,-124,honey],[818,0,0,-123,honey]]
  const cx=-58
  const skin=(a,h,offset=0)=>{
    const k=pear.findIndex(([y])=>y>=h),lo=pear[k-1],hi=pear[k]
    const lerp=i=>lo[i]+(hi[i]-lo[i])*(h-lo[0])/(hi[0]-lo[0])
    return v(cx+(lerp(1)+offset)*sin(a),h,lerp(3)+(lerp(2)+offset)*cos(a))
  }
  loft(pear.map(([h,w,d,z,c],i)=>w?ring(22,(a,j)=>{
    const n=v(sin(a),(h-370)/346,cos(a)).normalize()
    const p=v(cx+w*sin(a),h+2*sin(i*6+j),z+d*cos(a))
    return vertex(p,c,light(n)*(.91+.09*sin(3*a)-.22*(h===719))+.06*cos(3.2*i+5*j),.14*shine(n))
  }):[vertex(v(cx,h,z),c)]))
  for(const s of [-1,1]){
    const step=s<0?16:0
    const foot=[[0,0,0,honey],[0,40,0,honey],[23,63,-1,butter],[66,69,11,butter],
      [127,70,28,honey],[193,55,48,amber],[241,0,64,amber]]
    loft(foot.map(([h,r,t,c])=>{
      const kick=s<0?62*max(0,1-h/185):0
      const p=v(cx+s*(161-t+kick),h+step,-238+s*36+8*sin(t))
      return r?ring(10,(a,j)=>fleece(p.clone().add(v(sin(a)*r,0,cos(a)*r*1.14)),
        v(sin(a),h<40?-.5:.12,cos(a)),c,h,j)):[vertex(p,c)]
    }))
  }

  // A glint and warm lower bounce on the dark glass of each eye.
  for(const s of [-1,1]){
    const a=s<0?-.759:.092,h=s<0?593:636,center=skin(a,h)
    const eye=(x,y,z)=>v(x,y,z).applyAxisAngle(right,-.22).applyAxisAngle(up,a).add(center)
    loft([[-26,0,ink],[-3,41,0x8a5426],[8,44,ink],[23,40,ink],
      [32,30,0x171426],[35,15,0x271e36],[37,0,ink]].map(([d,r,c])=>r?
      ring(12,(b,j)=>vertex(eye(r*cos(b),r*1.04*sin(b),d),c,.8+.28*sin(b),
        j===3&&d===32?.044:0)):[vertex(eye(0,0,d),c)]))
    loft([[vertex(eye(-8,13,21),ink)],
      ring(7,t=>vertex(eye(-8+9*cos(t),13+7*sin(t),36),white)),[vertex(eye(-9,13,39),white)]])
  }
  const lips=skin(-.31,563)
  const smile=(x,y,d)=>lips.clone().add(v(x-.31*y,y+.31*x,d-.14*y))
  loft([[vertex(smile(0,0,-22),ink)],
    [[-15,8],[-12,-9],[0,-16],[12,-9],[16,10],[0,6]].map(([x,y])=>
      vertex(smile(x,y,3),y< -7?0xb2473b:ink)),[vertex(smile(0,0,6),0x54172a)]])

  // A turned denim brim, six panel seams, and a recessed crown.
  const cap=(x,y,z)=>v(x,y,z).applyAxisAngle(front,.405).applyAxisAngle(right,-.13)
    .add(v(-74,738,-123))
  const hat=[[-3,0,navy],[-10,185,navy],[-5,205,denim],[5,208,blue],[13,201,seam],
    [16,190,navy],[62,177,denim],[115,139,blue],[127,127,seam],[125,118,denim],
    [117,110,navy],[116,89,blue],[113,0,denim]]
  loft(hat.map(([y,r,c],i)=>r?ring(18,(a,j)=>{
    const s=sin(a),z=cos(a),sewn=i>4&&i<8&&j%3===0
    const k=r-(sewn?7:0)
    return vertex(cap(k*s,y,k*z),sewn?denim:c,.8-.25*s+.19*z+.002*y)
  }):[vertex(cap(0,y,0),c)]))
  for(let j=0;j<6;j++){
    const a=j*PI/3
    const at=(h,r)=>cap(r*sin(a),h,r*cos(a))
    sweep([[at(8,174),0,navy],[at(19,185),2,blue],[at(62,171),2,blue],
      [at(112,136),2,blue],[at(126,120),0,denim]],4,up,fleece)
  }

  // Closed sections through the hem, fabric and pocket lip. Their creases
  // follow the curve of the belly all the way round to the back ties.
  function bib(pocket){
    const count=pocket?12:18,rows=[]
    for(let j=0;j<=count;j++){
      const t=j/count*2-1,a=-.41+(pocket?.76:1.39)*t
      const low=pocket?161+23*t*t:128+94*t*t
      const high=pocket?269+28*t*t:335+18*t*t-83*abs(t)**5
      const at=(h,d)=>skin(a,h,d+(pocket?14:0))
      if(!j||j===count){
        rows.push([vertex(at((low+high)/2,5),denim)])
        continue
      }
      const shade=.79-.24*sin(a)+.069*sin(j*3.4)
      rows.push([[high,-19,navy],[high+3,6,seam],[high-4,16,blue],
        [high-10,15,denim],[(high+low)/2,19,denim],[low+11,14,denim],
        [low+4,13,blue],[low+1,7,seam],[low,-17,navy]].map(([h,d,c])=>
          vertex(at(h,d),c,shade)))
    }
    loft(rows)
  }
  bib(false)
  bib(true)
  for(const s of [-1,1]){
    const a=s<0?-1.13:.22
    const belt=(t,h,d=10)=>skin(a+s*t,h,d)
    sweep([[belt(0,293,-15),0,navy],[belt(0,336),12,denim,27],
      [belt(.03,416,18),12,blue,24],[belt(.21,489,24),12,denim,28],
      [belt(.59,494,21),12,blue,27],[belt(1.12,437,19),11,denim,24],
      [belt(1.52,369,24),10,denim,24],[belt(2.07,315,21),12,blue,26],
      [belt(2.65,302,19),12,denim,23],[belt(3.05,294,-18),0,navy]],
    7,v(sin(a),0,cos(a)),fleece)
    const center=skin(a,340,27)
    const button=(x,y,z)=>v(x,y,z).applyAxisAngle(up,a).add(center)
    loft([[-22,0,navy],[-6,29,navy],[4,31,milk],[13,26,pearl],
      [14,17,white],[11,14,milk],[10,0,milk]].map(([t,r,c])=>r?
      ring(10,b=>vertex(button(r*cos(b),r*sin(b),t),c,.94+.18*sin(b))):
      [vertex(button(0,0,t),c)]))
    for(const k of [-1,1])loft([[vertex(button(6*k,0,2),ink)],
      ring(5,b=>vertex(button(6*k+3*cos(b),4*sin(b),12),navy)),[vertex(button(6*k,0,13),ink)]])
  }

  // Two lines of short running stitches caught into the pocket.
  for(const high of [false,true])for(let j=-6;j<=6;j++){
    const t=j/8
    const at=(x,y,d)=>skin(-.41+t*.76+x,(high?255+28*t*t:174+23*t*t)+y,d)
    loft([[vertex(at(-.043,0,29),blue)],
      [vertex(at(0,2,33),seam),vertex(at(0,0,8),navy),vertex(at(0,-2,33),seam)].reverse(),
      [vertex(at(.043,0,29),blue)]])
  }

  // The apron ties form a pair of folded loops over the back seam.
  for(const s of [-1,1]){
    const tie=(x,y,d)=>skin(PI-.45+s*x,312+y,d)
    sweep([[tie(.017,-3,5),0,navy],[tie(.13,13,12),16,blue,35],
      [tie(.32,29,22),21,denim,41],[tie(.44,20,5),0,blue]],6,front,fleece)
    sweep([[tie(.02,5,8),0,denim],[tie(.09,-18,19),14,blue,22],
      [tie(.23,-53,21),11,denim,31],[tie(.25,-78,11),0,navy]],5,front,fleece)
  }

  // One arm cradles the moon. The other reaches across the apron
  // and ends in a cuff surrounded by a scalloped fleece pad.
  sweep([[v(83,427,-139),0,honey],[v(147,397,-85),61,honey],
    [v(190,366,-5),44,butter],[v(215,331,78),47,honey],
    [v(211,328,188),49,butter],[v(215,331,300),49,honey],
    [v(251,379,370),61,butter],[v(265,438,397),56,lemon],
    [v(272,502,396),0,honey]],10,front,fleece)
  sweep([[v(-251,453,-155),0,honey],[v(-292,449,-61),55,honey],
    [v(-271,432,48),41,butter],[v(-217,441,94),36,lemon],
    [v(-165,442,133),36,butter],[v(-127,457,146),39,honey],
    [v(-93,463,166),41,butter],[v(-43,470,218),0,honey]],11,up,fleece)
  const moon=v(125,512,315)
  const polish=v(-.814,-.183,-.55).normalize()
  const across=up.clone().cross(polish).normalize(),along=polish.clone().cross(across)
  const pad=(d,x,y)=>moon.clone().addScaledVector(polish,d).addScaledVector(across,x).addScaledVector(along,y)
  const mitt=[[126,0,navy],[155,79,denim],[171,104,milk],[198,111,pearl],
    [217,99,white],[225,75,milk],[212,62,amber],[220,56,honey],[243,54,butter],
    [246,59,blue],[255,61,seam],[281,62,denim],[292,56,blue],[284,45,honey],[254,0,amber]]
  loft(mitt.map(([d,r,c],i)=>r?ring(24,(a,j)=>{
    const p=r+(i>=2&&i<=5&&j%2?9:0)
    return vertex(pad(d+(i>=2&&i<=5&&j%2?6:0),p*cos(a),p*sin(a)*1.13),c,.9+.22*sin(a)+.069*sin(7.21*j))
  }):[vertex(pad(d,0,0),c)]))

  // Pocked porcelain moon. A little lavender on the underside and
  // individual pale rims keep the craters legible round the back.
  const radius=178
  const lunar=(x,y,z)=>v(x,y,z).applyAxisAngle(up,-.7).add(moon)
  loft(Array.from({length:11},(_,i)=>{
    const t=(i-5)*PI/10,h=sin(t),w=cos(t)
    if(i===0||i===10)return [vertex(lunar(0,h*radius,0),i?ice:slate)]
    return ring(18,(a,j)=>{
      const n=v(sin(a)*w,h,cos(a)*w)
      return vertex(lunar(n.x*radius,n.y*radius,n.z*radius),i<4?slate:i<8?silver:ice,
        light(n)+.09*sin((i+3)*j),.077*shine(n))
    })
  }))
  for(const [a,b,r] of [[.08,.43,25],[.46,.1,34],[.72,.68,18],[1.01,.21,20],
    [-.49,-.24,16],[-.15,-.12,28],[-.39,.91,17],[1.86,.42,32],
    [2.29,-.26,24],[2.83,.64,18],[-2.41,.04,26]]){
    const n=v(sin(a)*cos(b),sin(b),cos(a)*cos(b))
    const u=up.clone().cross(n).normalize(),w=n.clone().cross(u)
    const bowl=(d,x,y)=>{
      const p=n.clone().multiplyScalar(radius+d).addScaledVector(u,x).addScaledVector(w,y)
      return lunar(p.x,p.y,p.z)
    }
    loft([[vertex(bowl(-31,0,0),slate)],
      ...[[-9,1.11,silver],[2.8,.94,ice],[.5,.64,0x89849f]].map(([h,k,c])=>ring(7,(t,j)=>
        vertex(bowl(h,r*k*cos(t)*(1+.21*sin(3*t+b)),r*k*sin(t)*(.95+.21*cos(2*t+a))),c,.78+.2*cos(j*1.18)+.27*n.y))),
      [vertex(bowl(2,0,0),silver)]])
  }

  // One white orbit, partly tucked under the surface at both tips.
  const orbit=Array.from({length:19},(_,i)=>{
    const a=(i-9)*.207,d=176+6*cos(2*a)-25*(a/1.9)**4
    const x=sin(a)*d,z=cos(a)*d,y=-52-32*cos(a)
    const p=lunar(x*.93-y*.37,x*.37+y*.93,z)
    return [p,i===0||i===18?0:4,white]
  })
  sweep(orbit,4,up,(p,n,c)=>vertex(p,c))
  const glimmer=Array.from({length:11},(_,i)=>{
    const t=i/10,a=-.33+t*1.58,r=168+43*sin(PI*t)
    return [lunar(r*sin(a),r*cos(a),18),i===0||i===10?0:2.8*sin(PI*t),ice]
  })
  sweep(glimmer,3,front,(p,n,c)=>vertex(p,c))
  const star=(x,y,d)=>lunar(-79+x,129+y,132+d)
  loft([[vertex(star(0,0,-37),silver)],
    ring(8,(a,i)=>vertex(star(cos(a)*(i%2?15:84),sin(a)*(i%2?15:113),i%2?13:0),white)),
    [vertex(star(0,0,24),white)]])
  return finish(.68086,.91461,1)
}
