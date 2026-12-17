// Garden Sentry, Gallery 324. The eyes and smile are part of the stone,
// cut in from the surface with the deepest light under each overhang.
import {ShapeUtils,Vector2} from 'three'
import {v,front,ring,sculpt} from './cast-loft.js'

const {PI,sin,cos}=Math
const chalk=0xcdbfb3,pebble=0xa19992,shade=0x827b75,slate=0x55505a
const lichen=0x939e43,moss=0x767e34,olive=0x556327,pine=0x333b1f
const lime=0xb0e96a,mint=0xe3ffac,light=v(-.58,.68,.47)
const pos=(x,y,z)=>v(x,625-y,z)
const tau=2*PI

export function gardenSentryCast(){
  const {loft,sweep,vertex,finish}=sculpt()
  const caps=[]
  function paint(p,n,c){
    return vertex(p,c,.76+.44*n.dot(light)+.1*n.z,.11*Math.max(0,n.dot(light))**12)
  }
  // The seed-shaped body uses the same radial profile under its sash.
  const profile=[[506,0,0],[491,85,74],[463,132,119],[418,160,142],
    [367,174,153],[309,179,158],[288,180,159],[260,177,156],[230,172,151],
    [196,163,145],[162,151,135],[128,139,122],[84,114,100],
    [42,78,69],[19,48,42],[13,0,0]]
  function shell(a,y,d=0){
    const i=profile.findIndex(([h])=>h<=y)
    const [h,w,r]=profile[i]
    const f=i?(y-h)/(profile[i-1][0]-h):0
    const x=w+f*((profile[i-1]?.[1]??0)-w),z=r+f*((profile[i-1]?.[2]??0)-r)
    return pos(303+(x+d)*sin(a),y-20*sin(a)*sin(y*PI/450),-5+(z+d)*cos(a))
  }
  const count=32,look=.32
  const eyes=[-2,2],angle=j=>look+tau*j/count
  const grid=profile.map(([y,w],i)=>!w?[vertex(pos(303,y,-5),i?chalk:slate)]:
    ring(count,(_,k)=>{
      const j=k-count/2
      if(i===10&&eyes.includes(j)||i>6&&i<9&&Math.abs(j)<2)return
      const a=angle(j),n=v(sin(a),(238-y)/(y<200?169:180),cos(a)).normalize()
      const age=cos(.87*j-.73*i)+sin(1.46*j+i*.71)+.76*cos(2.7*i-2.8*j)
      const pale=age>.68?chalk:age<-.67?shade:pebble
      const mossy=(i>11||i<6||Math.abs(j)>3)&&age>1.18
      return paint(shell(a,y),n,mossy?(age>1.8?moss:lichen):pale)
    }))
  const at=(i,j)=>grid[i][(j+count/2)%count]
  for(let i=1;i<grid.length;i++)for(let j=0;j<count;j++){
    const a=grid[i-1],b=grid[i],k=(j+1)%count
    if(i===10||i===11){
      if(eyes.some(e=>e===j-count/2||e===k-count/2))continue
    }
    if(i>=7&&i<=9&&j>=count/2-2&&j<count/2+2)continue
    if(a.length>1)caps.push(a[j],a[k],b[j%b.length])
    if(b.length>1)caps.push(a[k%a.length],b[k],b[j])
  }
  for(const j of eyes){
    const rim=[at(10,j+1),at(11,j+1),at(11,j),at(11,j-1),
      at(10,j-1),at(9,j-1),at(9,j),at(9,j+1)]
    const sockets=[[26,0,shade],[23,-4,slate],[20,-15,pine],[17,-23,olive],
      [12,-17,lime],[6,-16,mint]]
    loft([rim,...sockets.map(([r,d,c])=>ring(8,a=>{
      const p=shell(angle(j)+cos(a)*r/151-(j>0?d/405:0),162-r*sin(a),d)
      return vertex(p,c,.92-.32*sin(a),r<13?.07:0)
    })),[vertex(shell(angle(j)+(j>0?.037:0),162,-15),mint)]])
  }
  const edge=[at(7,2),at(8,2),at(9,2),at(9,1),at(9,0),at(9,-1),at(9,-2),
    at(8,-2),at(7,-2),at(6,-2),at(6,-1),at(6,0),at(6,1),at(6,2)]
  const smile=[[46,251],[52,232],[55,205],[25,220],[0,222],[-25,220],[-55,205],
    [-52,232],[-46,251],[-36,265],[-19,276],[0,279],[19,276],[36,265]]
  loft([edge,...[[1,0,shade],[.92,-6,pine],[.79,-21,olive],[.53,-25,lime],[.28,-21,mint]]
    .map(([r,d,c])=>smile.map(([x,y])=>{
      const p=shell(look+r*x/171,246+(y-246)*r,d)
      return vertex(p,c,.68+(y-240)*.012,r<.6&&y>245?.09:0)
    })),[vertex(shell(look,250,-20),mint)]])

  // The limestone reliefs are closed extrusions. The sash carries a
  // repeating stepped arch, and the little front tab has the taller crest.
  function relief(outline,map,depth,c){
    const xy=outline.map(([x,y])=>new Vector2(x,y))
    const row=(z,l)=>outline.map(([x,y])=>vertex(map(x,y,z),c,l+(x-y)*.002))
    const back=row(0,.61),face=row(depth,.98)
    loft([back,face])
    for(const [a,b,d] of ShapeUtils.triangulateShape(xy,[]))
      caps.push(face[a],face[b],face[d],back[d],back[b],back[a])
  }
  // Small patches of stepped lichen pick up the shape of the embroidery.
  for(const [a,y,s] of [[-.65,92,1.1],[-.54,111,-.66],[-.46,221,-.97],
    [.94,283,.91],[.08,59,-.8]]){
    relief([[-10,-11],[3,-11],[3,-2],[12,-2],[12,8],[-10,8]],
      (x,h,d)=>shell(a+x*s/127,y-h*s,d-7),10,s<0?lichen:moss)
  }
  const drape=a=>264+84*sin(a)+52*cos(a)
  loft(ring(32,a=>[[36,-6,shade],[-36,-6,olive],[-36,5,chalk],[-27,7,chalk],
    [-23,7,olive],[23,7,moss],[27,7,chalk],[36,6,pebble]].map(([h,d,c])=>
      paint(shell(a,drape(a)+h,d),v(sin(a),-.1,cos(a)),c))),true)
  const arch=[[-21,-27],[-8,-27],[-8,-6],[8,-6],[8,-27],[21,-27],[21,6],
    [11,6],[11,17],[-11,17],[-11,6],[-21,6]]
  for(let j=0;j<14;j++){
    const a=j*tau/14-.09
    relief(arch,(x,y,d)=>{
      const t=a+x/160
      return shell(t,drape(t)-y,3+d)
    },8,chalk)
  }
  loft(ring(20,(a,j)=>{
    const y=360+29*cos(a)
    const band=[[20,-15,slate],[-24,-15,shade],[-24,14,chalk],[-16,20,pebble],
      [11,20,shade],[20,14,slate]]
    return band.map(([h,d,c],i)=>paint(pos(303+(176+d)*sin(a),y+h,-5+(159+d)*cos(a)),
      v(sin(a),i<3?.52:-.14,cos(a)),j%7===3&&i>2?moss:c))
  }),true)
  const tab=(x,y,d)=>pos(303+(166+d)*sin(look)+x*cos(look),429-y,
    -5+(166+d)*cos(look)-x*sin(look))
  relief([[-53,-60],[-29,-60],[-29,-45],[-12,-45],[-12,-60],[12,-60],[12,-45],
    [29,-45],[29,-60],[53,-60],[53,56],[-53,56]],tab,19,chalk)
  relief([[-44,-40],[44,-40],[44,53],[-44,53]],(x,y,d)=>tab(x,y,d+16),6,moss)
  relief([[-29,-40],[29,-40],[29,-29],[10,-29],[10,-2],[34,-2],[34,10],
    [23,10],[23,19],[12,19],[12,29],[4,29],[4,37],[-4,37],[-4,29],
    [-12,29],[-12,19],[-23,19],[-23,10],[-34,10],[-34,-2],[-10,-2],[-10,-29],[-29,-29]],
    (x,y,d)=>tab(x,y,d+20),6,chalk)
  relief([[-6,-27],[6,-27],[6,0],[12,0],[12,5],[-12,5],[-12,0],[-6,0]],
    (x,y,d)=>tab(x,y,d+25),4,moss)

  // Broad cut facets at the ends of the arms and a flat planted sole.
  function limb(...rows){
    sweep(rows.map(([x,y,z,...r])=>[pos(x,y,z),...r]),8,front,
      (p,n,c,i,j)=>paint(p,n,j===7&&i===2?lichen:j===1&&i===3?moss:c))
  }
  limb([181,299,3,0,shade],[141,290,8,33,shade],[106,292,12,34,pebble],
    [78,302,25,34,chalk],[59,326,37,36,pebble,27],[48,342,45,23,shade],
    [45,345,48,0,slate])
  limb([434,284,-8,0,slate],[472,275,-11,33,shade],[518,264,-8,31,pebble],
    [546,231,-4,32,pebble],[562,211,4,0,shade])
  limb([531,244,-12,0,shade],[542,233,-6,30,pebble],[572,216,5,39,chalk],
    [599,205,11,30,pebble],[606,203,15,0,shade])

  limb([274,445,-16,0,slate],[266,477,-20,36,shade],[244,516,-31,32,pebble],
    [235,553,-34,32,shade],[240,586,-24,29,pebble],[246,604,-15,0,shade])
  loft([[625,264,-13,0,0,slate],[625,264,-13,28,39,slate],[612,260,-10,36,49,pebble],
    [576,253,-13,39,51,chalk],[555,243,-24,31,35,pebble],[549,236,-34,0,shade]]
    .map(([y,x,z,w,d,c],i)=>w?ring(8,(a,j)=>{
      const X=w*sin(a),Z=d*cos(a)
      return paint(pos(x+X+.49*Z,y,z+Z-.35*X),v(sin(a),i>2?.42:-.33,cos(a)),j===1?moss:c)
    }):[vertex(pos(x,y,z),c)]))
  limb([365,409,8,0,shade],[408,445,31,39,shade],[442,462,65,35,pebble],
    [458,482,88,33,chalk],[461,493,99,0,shade])
  limb([430,449,61,0,slate],[444,463,86,29,pebble,54],
    [458,486,113,34,chalk,63],[470,502,129,31,shade,58],[481,516,144,0,slate])
  const geo=finish(.9298687,1,.65906984)
  geo.setIndex([...geo.index.array,...caps])
  return geo
}
