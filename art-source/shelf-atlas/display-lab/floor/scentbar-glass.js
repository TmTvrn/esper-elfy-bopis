// Small perfume fittings, in millimetres. The same moulds go into the
// take-home stock and the larger samples at the front of the vanity.
import {BufferGeometry,Color,Float32BufferAttribute,Shape} from 'three'
import {part} from './wonder.js'
import {bead,box,disc,hoop,panel,post,rounded} from './gearbench-parts.js'
import {group,label,line,turn,wrap} from './treats-parts.js'

const {PI,sin,cos}=Math
export const ink=0x20162d,wine=0x610f34,pink=0xff4981,brass=0xd18a3d,gold=0xffca63
export const linen=0xf6dfb9,silver=0xc4dbeb,steel=0x555470,teal=0x0f7177,aqua=0x77fafa
const sand=0xc4884e,orange=0xff5709
const frost=[0x69ddd6,0xff967b]

// Set colour at each ring before batching so that even at shelf size
// the coloured foot and the light on the shoulder stay distinct.
export function bottle(g,profile,sides=18){
  const glass=turn(g,null,profile,sides)
  const colors=[]
  for(let j=0;j<=sides;j++)for(const [,,paint] of profile)colors.push(...new Color(paint).toArray())
  glass.geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  glass.glass=true
  return glass
}

export function travel(g,i){
  const c=frost[i],edge=i?0xffd5b9:0xb3fff2,base=i?0xd2645a:0x247b86
  bottle(g,[[0,0,base],[43,0,base],[51,8,edge],[52,17,c],[52,150,c],
    [49,161,edge],[31,173,c],[23,175,edge],[0,175,c]])
  post(g,brass,0,179,0,27,13)
  post(g,gold,0,189,0,24,8)
  post(g,silver,0,204,0,17,23)
  disc(g,ink,0,205,17,5,3)
  hoop(g,linen,0,17,0,51,1.7).rotation.x=PI/2
  line(g,edge,2,[[-32,47,41],[-32,115,41],[-31,153,42],[-26,162,40]],5)
}

// Each half has an open bottom for the spray head. The two ends of
// the little gilt wave meet when the caps slide together.
export function twinCap(g,i){
  const tint=frost[i]
  for(const side of [-1,1]){
    rounded(g,tint,0,30,36*side,80,60,8,2).glass=true
    box(g,tint,36*side,30,0,8,60,66)
  }
  rounded(g,tint,0,61,0,80,10,80,4).glass=true
  box(g,gold,0,3,40,79,4,2)
  line(g,gold,3.4,Array.from({length:7},(_,j)=>[-40+j*80/6,33+(i?-13:13)*sin(j*PI/6),41]),9)
}

export function tassel(g,x,y,z){
  const t=group(g,x,y,z)
  bead(t,gold,0,0,0,8)
  for(let i=-2;i<=2;i++)line(t,linen,3.5,[[i*1.6,0,0],[i*4,-16,1],[i*6,-49+i*i,4]],4)
}

// A twisted, pleated strip of opal glass on either side of the pump.
// Give the two edges different radii so both folds show from the front.
function vane(g,side){
  const pos=[],colors=[],faces=[]
  const rings=10,strips=12,height=side<0?109:80
  for(let i=0;i<=rings;i++)for(let j=0;j<=strips;j++){
    const t=i/rings,u=j/strips-.5,r=39+15*sin(PI*t)+u*(22+48*t)+(j%2?3:-3)
    const a=-.73+t*2.38+u*.68
    pos.push(side*(36+r*cos(a)),185+t*height+u*t*16,8+r*sin(a))
    colors.push(...new Color(j%2?0xe7fdff:side<0?0x6ccde2:0xae92fa).toArray())
    if(i&&j){
      const k=i*(strips+1)+j,p=k-strips-1
      for(const [a,b,c] of [[p-1,p,k],[p-1,k,k-1]])faces.push(...(side>0?[a,b,c]:[a,c,b]))
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new Float32BufferAttribute(colors,3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  // The folds turn through more than a right angle. Give the reverse
  // its own inward normals rather than making the entire shelf two-sided.
  const n=geo.attributes.normal
  const reverse=geo.clone()
  for(let i=0;i<n.count;i++)reverse.attributes.normal.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))
  reverse.setIndex(faces.slice().reverse())
  for(const piece of [geo,reverse])part(g,piece,null,0,0,0).glass=true
}

export function drainlight(g,small=false){
  post(g,ink,0,22,0,148,44)
  post(g,steel,0,45,0,151,13)
  post(g,silver,0,51,0,146,5)
  for(let i=0;i<(small?12:21);i++){
    const a=2*PI*i/(small?12:21)
    post(g,ink,133*sin(a),54,133*cos(a),7,1)
  }
  wrap(g,1,149,22,38,1.05)
  const violet=0x7e46eb,opal=0xcdadff
  const body=bottle(g,[[0,54,violet],[82,54,violet],[99,60,opal],[110,73,violet],
    [125,86,opal],[137,116,0x78bbff],[133,148,0x089ba9],[118,172,0x09d4db],
    [90,187,aqua],[45,192,teal],[0,192,teal]],small?16:26)
  body.scale.z=.774
  for(const s of [-1,1]){
    if(!small)vane(g,s)
    else bead(g,aqua,s*54,211,0,21,38,12).rotation.z=-s*.48
  }
  post(g,steel,0,203,0,43,24)
  post(g,silver,0,234,0,39,55)
  post(g,steel,0,264,0,38,7)
  post(g,silver,0,268,0,30,9)
  post(g,ink,0,280,0,16,18)
  disc(g,steel,0,236,41,35,26)
  disc(g,silver,0,236,54,32,5)
  if(!small)for(let i=-4;i<=4;i++){
    const a=i*.365
    box(g,ink,27*sin(a),236+27*cos(a),57,2.5,i%2?4:8,1).rotation.z=-a
  }
}

export function valve(g){
  disc(g,brass,0,0,-8,6,24)
  hoop(g,orange,0,0,0,24,5)
  for(let i=0;i<3;i++)box(g,orange,0,0,0,46,4,6).rotation.z=PI*i/3
  disc(g,silver,0,0,4,7,5)
  bead(g,linen,0,24,4,4)
}
export function pump(g){
  post(g,steel,0,-11,0,15,28)
  post(g,silver,0,12,0,22,27)
  disc(g,steel,0,12,20,8,7)
  disc(g,ink,0,12,24,5,3)
}

export function heart(g,x,y,z,r){
  const s=new Shape()
  s.moveTo(0,-r)
  s.bezierCurveTo(-1.63*r,.37*r,-.8*r,1.38*r,0,.63*r)
  s.bezierCurveTo(.8*r,1.38*r,1.63*r,.37*r,0,-r)
  const piece=panel(g,gold,s,z,8,2.5)
  piece.position.x=x
  piece.position.y=y
}

export function minis(g){
  for(let i=-1;i<=1;i++){
    const vial=group(g,109*i,0,0)
    const c=[0xf78fad,0xc61537,0x733cc4][i+1]
    const edge=[0xffe9df,0xff7f82,0xeab3ff][i+1]
    if(i){
      bottle(vial,[[0,0,c],[29,0,c],[35,5,edge],[47,38,c],[48,61,c],
        [39,86,edge],[18,98,c],[0,98,c]],12).scale.z=.672
    }else{
      rounded(vial,c,0,47,0,88,94,62,9).glass=true
      rounded(vial,0x990928,0,48,31,63,73,3,1).glass=true
      box(vial,edge,-33,46,31,3,63,2)
    }
    post(vial,gold,0,100,0,21,11)
    bottle(vial,[[0,105,c],[15,105,c],[i?29:41,132,edge],
      [i?20:34,145,c],[0,145,edge]],8).scale.z=.72
    if(i<0){
      for(const s of [-1,1]){
        bead(vial,ink,s*20,100,24,21,12,7).rotation.z=s*.25
        box(vial,ink,s*12,87,24,8,31,4).rotation.z=s*.54
      }
      bead(vial,wine,0,99,29,9)
    }
    if(i>0){
      line(vial,gold,2,[[-20,101,12],[0,80,26],[20,101,12]],8)
      heart(vial,0,71,32,9)
    }
  }
}

export function gift(i){
  const g=group()
  if(i===0){
    box(g,sand,0,83,-52,210,166,19)
    box(g,linen,0,9,0,210,18,127)
    for(const k of [0,1]){
      const v=group(g,k?47:-47,18,0)
      v.scale.setScalar(.76)
      travel(v,k)
      twinCap(group(v,0,174,0),k)
    }
    box(g,sand,0,49,60,210,97,11)
    label(g,0,0,51,66,115,93)
    for(const s of [-1,1])box(g,linen,82*s,48,66,5,94,3)
  }else if(i===1){
    g.scale.setScalar(.529)
    drainlight(g,true)
    valve(group(g,0,236,67))
    pump(group(g,0,288,0))
  }else{
    box(g,ink,0,109,-49,215,218,21)
    box(g,wine,0,18,0,215,36,117)
    label(g,2,0,155,-37,206,115)
    const vials=group(g,0,33,0)
    vials.scale.setScalar(.637)
    minis(vials)
    box(g,ink,0,22,53,215,44,16)
    label(g,3,0,22,62,210,30)
    heart(g,0,12,68,7)
  }
  return g
}
