// Mendmoss, Gallery 381. A five-petal bowl, cupped hands and a soft
// shawl around the cluster of warm pink cells in the belly.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI,abs,max,sqrt}=Math
const deep=0x333219,moss=0x616222,leaf=0x808326,apple=0xaeb032
const lichen=0xa19744,sand=0xe1c580,flax=0xffe7af
const wine=0x6a2534,seed=0xb94858,blush=0xe87174,rose=0xff7885,pink=0xffa5a7

export function mendmossCast(){
  const {loft,sweep,vertex,finish}=sculpt()
  const light=({x,y,z})=>.76-.21*x+.34*y+.19*z
  const paint=(p,n,c,i,j)=>vertex(p,c,light(n)+.115*sin(j*2.3+.8*i))

  // The two soft forms meet inside the collar. Keep a map of their
  // contours for the crescents, freckles and rounded cells on the front.
  function form(rows,count){
    loft(rows.map(([h,w,d,z,c],i)=>w?ring(count,(a,j)=>{
      const r=1+.012*sin(5*a+i)
      const p=v(r*w*sin(a),h+(i===6?7*sin(a*9):0),z+r*d*cos(a))
      const n=v(sin(a),(h-rows[4][0])/w,cos(a)).normalize()
      const fringe=(i===6&&(sin(a*7)+cos(a*13))>-.28)||(i===5&&cos(9*a)>.81)
      return paint(p,n,fringe?leaf:c,i,j)
    }):[vertex(v(0,h,z),c)]))
    return (a,h,t=0)=>{
      const i=rows.findIndex(row=>row[0]>=h)
      const u=rows[i-1],w=rows[i]
      const at=j=>u[j]+(w[j]-u[j])*(h-u[0])/(w[0]-u[0])
      return v((at(1)+t)*sin(a),h,at(3)+(at(2)+t)*cos(a))
    }
  }
  const body=form([[75,0,0,-48,deep],[94,147,149,-46,moss],[143,246,230,-37,leaf],
    [224,310,286,-29,lichen],[308,331,319,-26,leaf],[378,323,302,-28,moss],
    [451,289,274,-29,moss],[523,217,218,-44,deep],[593,0,0,-33,deep]],20)
  const face=form([[474,0,0,-33,deep],[494,142,123,-33,moss],
    [529,212,196,-34,lichen],[575,252,222,-30,sand],[621,262,233,-34,flax],
    [680,246,227,-42,flax],[708,231,210,-44,lichen],[731,209,193,-47,leaf],
    [762,168,154,-48,moss],[781,107,94,-49,deep],[798,0,0,-47,moss]],24)

  // A soft, slightly sunken dimple. The ring is pale at the bottom
  // where the opposite edge catches the light.
  function dimple(center,n,w,h,edge,inside,simple=false){
    const u=up.clone().cross(n).normalize(),b=n.clone().cross(u)
    const at=(x,y,z)=>center.clone().addScaledVector(u,x).addScaledVector(b,y).addScaledVector(n,z)
    if(simple){
      loft([[vertex(at(0,0,-21),inside)],
        ring(6,a=>vertex(at(w*cos(a),h*sin(a),2),inside,.95-.24*sin(a))),
        [vertex(at(0,0,4),inside)]])
      return
    }
    loft([[vertex(at(0,0,-16),inside)],
      ring(7,a=>vertex(at(w*cos(a),h*sin(a),1),edge,.88-.27*sin(a))),
      ring(7,a=>vertex(at(.69*w*cos(a),.73*h*sin(a),2),inside,.81-.19*sin(a))),
      [vertex(at(0,0,1),inside)]])
  }
  function crescent(a,h,span,depth){
    loft(Array.from({length:11},(_,i)=>{
      const t=(i-5)/5,x=a+t*span,e=1-t*t,y=h+depth*t*t
      if(!e)return [vertex(face(x,y,3),wine)]
      return [[-10,-13,wine],[6,-10,wine],[8,4,0x602133],
        [1,7,0x922e42],[-10,5,0xad4752]].map(([u,d,c])=>vertex(face(x,y+e*u,d),c))
    }))
  }
  crescent(0,602,.186,11)
  for(const s of [-1,1]){
    crescent(s*.51,638,.263,19)
    for(const [a,h,w] of [[.844,605,13],[.956,635,17],[1.062,595,19],[1.121,651,14],[1.238,612,17]]){
      dimple(face(a*s,h,1),v(sin(a)*s,0,cos(a)),w,w*1.31,sand,0x8c683d)
    }
  }

  // The outer moss shades the bottom of the seed cluster. Each cell
  // bulges above one continuous, raspberry-colored lining.
  const patch=(a,y,d)=>body(a,300+y,d)
  loft([[vertex(patch(0,0,-129),deep)],
    ...[[1.04,-12,leaf],[1,4,lichen],[.88,8,sand],[.79,13,seed],[.6,15,seed]]
      .map(([k,d,c])=>ring(20,(t,i)=>vertex(patch(.768*k*cos(t),156*k*sin(t),
        d+3*cos(7*t)),c,.89+.18*sin(t)+.083*cos(i*2)))),
    [vertex(patch(0,0,18),seed)]])
  for(const [a,h,w,r,k] of [[-.398,35,.165,69,-.33],[-.134,73,.205,52,.37],
    [.135,39,.207,65,.3],[.41,16,.129,65,-.08],[-.222,-33,.208,57,.32],[.153,-68,.215,43,.16]]){
    loft([[vertex(patch(a,h,-41),wine)],
      ...[[1.1,16,seed],[.84,23,blush],[.53,32,rose]].map(([f,d,c])=>
        ring(8,t=>{
          const y=r*sin(t)*f,x=(w*cos(t)+k*w*sin(t))*f
          return vertex(patch(a+x,h+y,d),c,1+.14*sin(t)-.07*cos(t))
        })),[vertex(patch(a,h,34),pink)]])
  }
  for(const a of [-2.76,-2.48,-2.15,-1.86,-1.41,-1.1,-.74,-.43]){
    const x=.65*cos(a),h=133*sin(a)
    const n=v(sin(x),h/222,cos(x)).normalize()
    dimple(patch(x,h,9),n,15+7*cos(4*a),18+8*cos(4*a),sand,moss,true)
  }

  // Five curled bracts. The rose lining is visible above the shorter
  // front petals and there are rows of toasted red pits on the inside.
  for(let i=0;i<5;i++){
    const a=(i+.5)*PI*2/5+.08,n=v(sin(a),0,cos(a))
    const rear=i===2,high=rear?1000:cos(a)>0?890:947
    const petal=(x,t,r)=>v(sin(a)*r+cos(a)*x,732+(high-732)*t,cos(a)*r-sin(a)*x-42)
    const radial=t=>101+156*t-23*t*t
    loft([[vertex(petal(0,-.12,78),deep)],
      ...[[.14,97,40,deep],[.41,142,46,leaf],[.74,136,42,moss],
        [.911,96,32,sand]].map(([t,w,d,c],j)=>ring(10,(b,k)=>{
          const x=sin(b),z=cos(b),inside=z<-.05
          const p=petal(x*w,t+.046*x,radial(t)+z*d)
          const hue=inside?(j<1?wine:j===3?lichen:j===1?seed:rose):
            j===2&&k%3===0?apple:c
          return vertex(p,hue,1-.18*cos(a)*z+.15*sin(b+j))
        })),[vertex(petal(-5,1,radial(1)),flax)]])
    for(const [x,t,w] of [[-65,.52,17],[-25,.64,21],[25,.54,20],[68,.69,14],[9,.8,13]]){
      const d=t>.75?39:42
      const p=petal(x,t,radial(t)-d*sqrt(1-x*x/(137*137))-3)
      dimple(p,v(-n.x,.46,-n.z).normalize(),w,w*1.33,blush,0x9b3844,true)
    }
  }

  // Two overlaid ripples of shawl. The short front opens over the hands,
  // while the longer back and side panels have a notched cream hem.
  const radial=(a,r,y)=>v(sin(a)*r,y,cos(a)*r-45)
  for(const outer of [false,true]){
    const hem=(a,i)=>{
      const c=max(0,cos(a)),open=c**5
      return [397+(outer?24:0)-205*open-26*max(0,-cos(a))+13*cos(6*a),
        (outer?332:239)+open*(outer?147:196)+(i%2?25:-23)+12*sin(4*a)]
    }
    const edge=[[.61,-24,deep],[1,-17,moss],[1,0,sand],[.79,0,sand],
      [.63,4,leaf],[.21,6,moss],[0,7,apple],[0,-26,deep]]
    loft(edge.map(([t,d,c],j)=>ring(24,(a,i)=>{
      const [r,y]=hem(a,i),ridge=cos(a)*24
      const topY=(outer?545:502)-ridge,topR=(outer?274:242)-76*max(0,cos(a))**3
      const p=radial(a,topR+(r-topR)*t+d,topY+(y-topY)*t)
      const pattern=c===sand&&i%3===2&&j===3?lichen:j===4&&i%2===0?apple:j===3&&i%3===0?leaf:c
      return vertex(p,pattern,.76+.17*cos(a)-.16*sin(a)+.19*cos(i*2.76))
    })),true)
    if(outer)for(const i of [4,5,6,8,10,13,16,18,19,20]){
      const a=PI*i/12,[r,y]=hem(a,i)
      const dr=r-274+76*max(0,cos(a))**3,dy=545-24*cos(a)-y
      const p=radial(a,r-.128*dr+4,y+.128*dy)
      dimple(p,v(sin(a),dr/dy,cos(a)).normalize(),18,19,sand,0x68702f)
    }
  }
  loft(ring(20,a=>ring(6,t=>{
    const c=cos(a),height=550-54*c-11*cos(4*a)
    return vertex(radial(a,263+29*cos(t),height-37*sin(t)),sin(t)<-.8?leaf:moss,
      .77-.25*sin(t)-.21*sin(a)+.13*cos(t))
  })),true)

  for(const s of [-1,1]){
    // A tapered cream boot with moss creeping down the back.
    const foot=[[0,0,sand],[0,36,lichen],[18,52,sand],[65,73,sand],
      [115,84,lichen],[173,80,moss],[218,0,deep]]
    loft(foot.map(([y,r,c])=>{
      const p=v(s*(157-.16*y),y,-24)
      return r?ring(9,(a,j)=>paint(p.clone().add(v(sin(a)*r,0,cos(a)*r*1.18)),
        v(sin(a),-.2,cos(a)),j%3===2&&y>60?leaf:c,y,j)):[vertex(p,c)]
    }))

    // Each sleeve curls over the forearm before it leaves the shawl.
    const point=(x,y,z)=>v(s*x,y+3*s,z)
    sweep([[point(104,520,161),0,deep],[point(162,516,186),44,moss,51],
      [point(193,502,195),57,leaf,48],[point(239,456,179),35,moss,30],
      [point(260,419,139),0,deep]],8,front,paint)

    // Bend both elbows out from under the shawl and turn the palms up.
    sweep([[point(163,456,70),0,deep],[point(184,470,153),82,moss],
      [point(181,468,219),72,moss],[point(162,450,271),65,lichen],
      [point(136,439,316),52,sand],[point(102,430,360),0,flax]],9,front,paint)
    sweep([[point(159,440,293),0,moss],[point(127,428,329),35,lichen,57],
      [point(98,409,366),33,sand,68],[point(74,414,396),27,flax,61],
      [point(51,430,421),16,flax,43],[point(18,455,435),0,sand]],9,up,(p,n,c,i,j)=>{
        p.y+=12*(1-abs(n.y))
        return paint(p,n,c,i,j)
      })
    sweep([[point(141,421,319),0,lichen],[point(150,451,351),35,sand],
      [point(155,483,366),27,sand],[point(136,503,384),19,flax],
      [point(118,504,395),0,sand]],7,front,paint)
  }
  return finish(.87468,1,.87427)
}
