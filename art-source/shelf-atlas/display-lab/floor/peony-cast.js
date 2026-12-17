// Peony, Gallery 736. Measurements and pose from casting/refs/peony.jpg
// and Save Sparky's peony_draw.mjs at 1dd77aad. The Attic pack is retained.
// One source unit is five reference pixels. Front is +Z.
import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three'

const {sin,cos,PI,abs}=Math
const turn=2*PI,degree=PI/180
const plum=0x810635,rose=0xea3374,blush=0xff7895,shell=0xffc4ce,pearl=0xffecdc
const pine=0x234829,olive=0x547726,lime=0xb7cf49,lemon=0xf2f695
const ochre=0xab4c12,honey=0xffb324,gold=0xffea6e
const toast=0x8b451b,straw=0xe1a65b,flax=0xffdf9b,ivory=0xfff3d5
const vec=(x,y,z)=>new Vector3(x,y,z)

export function peonyCast(){
  const positions=[],colors=[],indices=[],ink=new Color()
  function vertex(p,paint,light=1){
    positions.push(p.x,p.y,p.z)
    ink.set(paint).multiplyScalar(light)
    colors.push(Math.min(ink.r,1),Math.min(ink.g,1),Math.min(ink.b,1))
    return colors.length/3-1
  }
  const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(turn*i/n,i))
  function join(a,b){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      indices.push(a[i],a[j],b[i],b[i],a[j],b[j])
    }
  }
  function cap(row,tip,reverse=false){
    row.forEach((u,i)=>{
      const v=row[(i+1)%row.length]
      if(reverse)indices.push(tip,v,u)
      else indices.push(tip,u,v)
    })
  }

  // Closed tapers. The centerline carries the section through the bends
  // so the gold filaments and tiny rootlets need no separate end spheres.
  function taper(path,n=7){
    let row,axis=vec(0,0,1)
    for(let i=1;i<path.length-1;i++){
      const [p,r,c]=path[i]
      const dir=path[i+1][0].clone().sub(path[i-1][0]).normalize()
      if(abs(axis.dot(dir))>.99)axis=vec(1,0,0)
      axis.addScaledVector(dir,-axis.dot(dir)).normalize()
      const side=dir.clone().cross(axis)
      const ring=loop(n,a=>{
        const norm=axis.clone().multiplyScalar(cos(a)).addScaledVector(side,sin(a))
        return vertex(p.clone().addScaledVector(norm,r),c,.76+.24*norm.y-.23*norm.x+.21*norm.z)
      })
      if(row)join(row,ring)
      else cap(ring,vertex(path[0][0],path[0][2]),true)
      row=ring
    }
    cap(row,vertex(path.at(-1)[0],path.at(-1)[2]))
  }
  const sprig=(path,n)=>taper(path.map(([x,y,z,r,c])=>[vec(x,y,z),r,c]),n)

  // Thin folded pieces with shared perimeter vertices. Split the corner
  // quads towards the middle so every triangle has an interior vertex.
  function foil(rows,cols,sample){
    let rim
    for(const s of [1,-1]){
      let previous
      const grid=[]
      for(let i=0;i<=rows;i++){
        const row=[]
        for(let j=0;j<=cols;j++){
          const edge=!i||i===rows||!j||j===cols
          const u=2*j/cols-1,v=i/rows
          row.push(s<0&&edge?rim[i][j]:sample(u,v,edge?0:s,i,j))
          if(!i||!j)continue
          const a=previous[j-1],b=previous[j],c=row[j],d=row[j-1]
          const outward=(j<=cols/2)===(i<=rows/2)
          const pair=outward?[a,b,c,c,d,a]:[a,b,d,b,c,d]
          indices.push(...(s>0?pair:pair.reverse()))
        }
        grid.push(row)
        previous=row
      }
      rim=grid
    }
  }

  const head=(x,y,z)=>vec(x*cos(.21)+z*sin(.21),84+y,-x*sin(.21)+z*cos(.21))
  const face=(x,y,z)=>head(x*cos(.24)-y*sin(.24),y*cos(.24)+x*sin(.24),z)
  // A velvety cushion carries the petal roots and the smaller face dome.
  function round(n,profile,at){
    let row
    for(const [z,r,c] of profile.slice(1,-1)){
      const ring=loop(n,a=>{
        const light=.79+.21*sin(a)-.18*cos(a)
        return vertex(at(r*cos(a),r*sin(a),z),c,light)
      })
      if(row)join(row,ring)
      else cap(ring,vertex(at(0,0,profile[0][0]),profile[0][2]),true)
      row=ring
    }
    cap(row,vertex(at(0,0,profile.at(-1)[0]),profile.at(-1)[2]))
  }
  round(19,[[-23,0,rose],[-21,14,rose],[-15,26,plum],[-2,33,plum],
    [11,29,plum],[17,19,plum],[21,0,plum]],(x,y,z)=>head(x,y*.8,z))
  round(18,[[13,0,plum],[16,21,plum],[20,19,plum],[23.5,13.3,0xab0b4b],
    [25.1,10.8,0xbc0f4a],[26,7.7,0xff507f],[26.6,0,blush]],face)

  // Successive whorls curl away from the face and meet at the back of
  // the bloom. Lift one side of each lip to put light between the layers.
  const whorls=[
    [7,19,38,1.38,[plum,0xbd0949,0x9f0646,0xff5899]],
    [9,20,57,1.24,[plum,0x930544,0xe62367,0xffa7c4]],
    [11,30,79,1.11,[plum,rose,blush,shell]],
    [11,51,107,1.08,[plum,rose,0xff92a9,0xffd5d4]],
    [9,75,142,1.06,[plum,rose,blush,shell]],
    [6,102,176,1.07,[plum,0xc42165,0xff6298,0xffaebe]]
  ]
  for(const [k,[n,base,tip,reach,paint]] of whorls.entries()){
    for(let j=0;j<n;j++){
      const seed=j*5.09+k*3.38,mid=turn*(j/n+.047*k)+.036*sin(seed)
      foil(3,6,(u,v,s,i,col)=>{
        const wave=sin(7*u+seed)
        const a=mid-(u*1.36*(.57+.43*sin(v*1.94))+.4*v)*PI/n
        const t=degree*(base+(tip-base)*v+v*v*((k===0?.42:1)*(3.1*wave+3.6*sin(seed)-8*u*u+2.8*u)))
        const r=.73+(reach-.73)*v+.138*sin(PI*v)-(k===0?.06:.119)*u*u+
          v*v*(.047*wave+.046*sin(seed+u)+.05*u)+.034*s
        const p=head(37*r*sin(t)*cos(a),30*r*sin(t)*sin(a),25*r*cos(t))
        const value=(.96+.13*sin(mid)-.06*cos(mid)+.12*sin(seed))*(col%2?.76:1)*(s<0?.49:1)*(1-.53*u*u)
        const c=i===3&&col%2?new Color(paint[i]).lerp(new Color(pearl),k===0?.10:.39):paint[i]
        return vertex(p,c,value)
      })
    }
  }

  // Six loose petals in flight, each with a dark edge and a folded spine.
  for(const side of [-1,1])for(const [angle,r,len,w] of [[40,38,20,5.3],[15,42,22,5.4],[-15,42,22,5.4]]){
    const a=angle*degree,hue=[0xec3983,0xff85b5,0xff9abb,0xff68a3,0xe61e77]
    foil(4,6,(u,v,s,i,j)=>{
      const across=-side*w*[.029,.57,1,.73,.012][i]*u
      const d=r+v*len+4.1*(1-v)
      const p=vec(side*(d*cos(a)-across*sin(a)),84+d*sin(a)+across*cos(a)+1.6*side*sin(v*PI),
        -2+side*4+7*v+1.54*u*u+1.24*s)
      const c=abs(u)===1?0xcf1262:j===3?0xffd9ec:hue[i]
      return vertex(p,c,(j%2?.94:1)*(s<0?.8:1))
    })
  }

  // Fourteen powder-gold stamens on their own stems.
  for(let i=0;i<14;i++){
    const a=turn*i/14+.19,d=16.5+.72*sin(i*4),b=.65*sin(i*2)
    const at=(r,z)=>face(r*cos(a),r*sin(a)*.94,z)
    taper([[at(10.5,22),0,ochre],[at(10.83,25.38),.45,0xd1651b],[at(d-1.5,27+b),.36,gold],
      [at(d-1.18,27.5+b),1.17,ochre],[at(d,28+b),1.7,honey],
      [at(d+1,28+b),1.16,gold],[at(d+1.56,28+b),0,honey]],6)
  }
  for(const side of [-1,1]){
    const eye=(x,y,z)=>face(x+side*5.3+.42,y+2.27,z)
    round(12,[[24,0,plum],[25.7,3.95,0xf2860c],[26.6,3.57,gold],[26.8,2.72,0x5a260f],
      [27.5,2.62,0x31121a],[28.8,1.98,0x191122],[29.25,0,0x160a13]],eye)
    round(7,[[28,0,0x47162e],[29.1,.78,pearl],[29.5,0,0xffffff]],(x,y,z)=>eye(x-.61,y+.97,z))
  }
  taper([[face(.3,-1.3,25),0,pine],[face(.3,-1.1,27),1.27,olive],
    [face(.3,-.2,28.1),.92,lime],[face(.1,2.8,28),0,lemon]],7)
  round(14,[[24,0,plum],[25.8,4.85,plum],[26.8,4.46,0x80113d],[26.96,0,0x400525]],
    (x,y,z)=>face(x+.56,y*.52-5.16+.074*x*x,z))
  taper([[face(-3.9,-4,25),0,rose],[face(-2,-6,26),.73,rose],
    [face(.46,-7.1,26.8),.95,blush],[face(3,-6.1,26.7),.7,rose],
    [face(5.2,-3.6,25),0,rose]],6)

  // The stalk flares beneath the bloom. Bend the leaf blades forward
  // and fold each one along its pale rib, ending in three pointed fingers.
  sprig([[0,21,0,0,pine],[0,24,0,6,olive],[0,33,0,6.0,lime],[0,41,0,6.3,olive],
    [0,47,0,5.3,pine],[0,54,0,7,olive],[0,61,0,0,pine]],12)
  for(const side of [-1,1]){
    const arm=[[3,46,1,1.5],[9,44,1.5,1.2],[14,43,2,3],[18,43,3,4.1],[21,43,3.6,6],
      [24,43,4.8,5.3],[27,44,5.4,6.7],[30,45,6,5.1],[33,47,7,5.5],[36,49,8,3.8],[40,51,9,2]]
    const lift=side>0?1.2:-.6
    foil(10,8,(u,v,s,i,j)=>{
      const [x,y,z,w]=arm[i],across=-side*(j===3||j===5?u*.34:u)
      const p=vec(side*(x-across*w*v*.55),y+across*w+lift*v,z+2*u*u+1.19*s)
      const c=j===4?lemon:!s?(i%2?0x6f900b:lime):across<0?olive:0x466419
      return vertex(p,c,(s<0?.68:1)*(.89-.22*cos(x)+.16*sin(j*3+i)))
    })
    for(const [a,l] of [[-.37,10.3],[.26,13.5],[.93,11]]){
      const angle=a+.3
      foil(4,4,(u,v,s,i,j)=>{
        const t=v*l,w=-side*u*[1.5,2.53,2.1,1.36,.12][i]
        return vertex(vec(side*(37+t*cos(angle)-w*sin(angle)),49.6+lift+t*sin(angle)+w*cos(angle),
          9.7+1.8*sin(v*PI)+u*u+.95*s),!s?lime:j===2?0xb0cc21:olive,s<0?.74:1)
      })
    }

    // Ivory roots arc down onto eight distinct contacts.
    sprig([[side*4,26,0,0,pine],[side*4,24,0,3.5,olive],[side*5.7,16,0,2.64,lime],
      [side*6,12,0,3,olive],[side*6,10,0,0,pine]],8)
    sprig([[side*6,8,0,0,pine],[side*6,9.1,0,4.8,olive],[side*6,11,0,5.6,0x658720],
      [side*6,13,0,5.3,0x96ab13],[side*5.7,15,0,3.9,0x879719],[side*5.6,16,0,0,olive]],11)
    for(let i=0;i<7;i++){
      const a=turn*i/7,x=6*side+4.61*sin(a),z=4.53*cos(a),h=11.8+sin(i*4.4)
      sprig([[x,8.6,z,0,pine],[x,h-.8,z,1.53,0x608419],[x,h+1,z,1.6,0xa7af26],
        [x+.81*sin(a),h+2.4,z+.81*cos(a),0,lime]],5)
    }
    for(const [angle,d] of [[-6,13],[42,13],[93,12],[148,10]]){
      const a=angle*degree,x=d*side*sin(a),z=d*cos(a)
      const point=(t,h)=>vec(6*side+x*t,h,z*t)
      taper([[point(0,13),0,toast],[point(.2,10),1.93,0xc6ab70],[point(.34,6.4),2.31,ivory],
        [point(.73,4.6),1.49,0xead3af],[point(.93,3),.98,ivory],
        [point(.998,.48),.5,0xffd9a0],[point(1,0),0,straw]],7)
    }
  }
  for(let k=0;k<5;k++){
    const a=turn*k/5+.44
    foil(4,4,(u,v,s,i)=>{
      const w=-u*[1.5,4.8,5.1,3.1,.17][i],r=3+v*14
      const p=vec(r*sin(a)+w*cos(a),51+sin(v*PI)*3.2-4.5*v-.78*u*u+1.1*s,r*cos(a)-w*sin(a))
      return vertex(p,u===0?lime:!s?0x9db33f:olive,s>0?.66:1)
    })
  }

  // Alternating over and under strands around the flared straw pinafore.
  let previous
  const weave=[[18,13.8,toast],[18.6,14.35,flax],[19.4,14.2,straw],[21,12.5,straw],
    [22.4,12.1,flax],[24,11.15,straw],[25.5,10.5,flax],[27,9.5,straw],[28.6,9.2,flax],
    [30,8.4,straw],[31,8.1,toast],[35.4,8.3,straw],[36,8.55,flax],[37,8.27,flax]]
  for(const [i,[y,r,c]] of weave.entries()){
    const row=loop(26,(a,j)=>{
      const w=r+.34*sin(a*7)+.25*cos(i*PI+j*PI)
      const p=vec(w*sin(a),y+.52*cos(2*a),w*.83*cos(a))
      return vertex(p,c,(.96-.17*sin(a)+.1*cos(a))*((i+j)%2?.6:1))
    })
    if(previous)join(previous,row)
    else cap(row,vertex(vec(0,18,0),toast),true)
    previous=row
  }
  cap(previous,vertex(vec(0,37,0),toast))
  for(const side of [-1,1]){
    sprig([[4*side,33,5,0,toast],[4.4*side,35.2,5.74,1.25,straw],[5.1*side,40,4.89,1.21,flax],
      [5*side,45.8,2,1.24,straw],[5*side,46.2,-2,1.14,flax],[3*side,42,-5.5,1.1,straw],
      [0,39,-6.5+side*.48,1,flax],[-4.2*side,35,-5.87,1.1,straw],[-4.4*side,33,-4.6,0,toast]],6)
    round(10,[[5,0,toast],[6.75,1.87,toast],[7.28,1.65,0xe59134],[7.58,.7,toast],[7.54,0,0x441d1c]],
      (x,y,z)=>vec(side*4.52+x,y+34.8,z))
  }
  // The two loops, tails and knot on her right hip.
  for(const side of [-1,1]){
    const loopPath=Array.from({length:11},(_,j)=>{
      const a=turn*(.045+j*.091),t=1-cos(a)
      return [vec(-8.6-4.77*t,31+2.86*sin(a)+side*1.72*t,1.6+side*.91*t-.88*sin(a)),
        .84,j%3?flax:straw]
    })
    taper(loopPath,5)
    sprig([[-8.4,32,1,0,toast],[-9.1,30,1.52,1.02,straw],[-11.6+side,26,1.55+side,1.09,flax],
      [-14.2+side*1.22,21+side*2,2+side,1.04,straw],[-15.3+side,19+side*1.6,2+side,0,flax]],5)
  }
  round(8,[[0,0,toast],[1,1.91,straw],[2.6,1.85,flax],[3.52,0,straw]],(x,y,z)=>vec(-8.84+x,31+y,z))

  // A dewdrop on a pale thread below the calyx.
  sprig([[0,49,3,0,toast],[0,48,5,.29,flax],[0,44,6.7,.25,ivory],
    [0,42.23,7,1.3,0x8dcfa6],[0,41.2,7,1.94,0x3c918b],[0,40,7,1.77,0xb9fcf0],[0,38.7,7,0,0x386d67]],9)
  round(6,[[8,0,0x4cc9b2],[8.65,.61,ivory],[9.1,0,0xffffff]],(x,y,z)=>vec(x-.64,y+41.9,z))

  const g=new BufferGeometry()
  g.setIndex(indices)
  g.setAttribute('position',new Float32BufferAttribute(positions,3))
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.computeBoundingBox()
  const center=g.boundingBox.getCenter(new Vector3())
  const span=g.boundingBox.max.x-g.boundingBox.min.x
  g.translate(-center.x,-g.boundingBox.min.y,-center.z)
  g.scale(1/span,1/span,1/span)
  return g
}
