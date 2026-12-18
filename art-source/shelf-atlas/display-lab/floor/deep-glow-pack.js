// Cutting room. The boxes follow one irregular agate slice from the back
// seam to the face. Millimetres, front at z=0, foot at y=0.
import {
  BoxGeometry,BufferGeometry,Color,CylinderGeometry,ExtrudeGeometry,
  Float32BufferAttribute,Group,OctahedronGeometry,Path,Shape,Vector3
} from 'three'
import {bake,part} from './wonder.js'
import {gazestoneCast} from './gazestone-cast.js'
import {quakebellyCast} from './quakebelly-cast.js'
import {sulkstoneCast} from './sulkstone-cast.js'
import {coronaCast} from './corona-cast.js'

const casts={gazestone:gazestoneCast,quakebelly:quakebellyCast,corona:coronaCast,sulkstone:sulkstoneCast}
const velvet=0x251733,brass=0xba6d43,foil=0xffdc91
const box=new BoxGeometry(),drum=new CylinderGeometry(1,1,1,12),cut=new OctahedronGeometry(1)
const {sin,cos,PI}=Math

export function board(shape,depth){
  return new ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:5})
}
function outline(points,hole=false){
  const line=hole?new Path():new Shape()
  line.moveTo(...points[0])
  for(let i=1;i<points.length;i++)line.lineTo(...points[i])
  line.closePath()
  return line
}
const shell=[[-108,0],[108,0],[145,24],[162,79],[162,255],[147,317],[99,372],
  [47,398],[-42,410],[-106,377],[-148,326],[-162,251],[-162,82],[-141,26]]
const eye=[[-79,62],[79,62],[112,79],[137,114],[136,220],[120,266],[92,294],
  [41,310],[-51,307],[-94,302],[-134,264],[-139,216],[-139,121],[-112,75]]
function slice(a,b){
  const band=t=>eye.map(([x,y],i)=>[x+(shell[i][0]-x)*t,y+(shell[i][1]-y)*t])
  const path=outline(band(b))
  path.holes.push(outline(band(a),true))
  return path
}

// Each point of the prism shares a spine with the top cap and a different
// bevel at the foot. Pink and green edges come from the edition it belongs to.
export function prism(p){
  const points=[],colors=[],tint=new Color()
  const {ink,edge,core}=p
  const vertex=(point,paint,gain)=>{
    points.push(...point)
    colors.push(...tint.set(paint).multiplyScalar(gain).toArray())
  }
  const profile=i=>{
    const a=i*PI/3,x=cos(a),z=sin(a),h=.715+.07*sin(a*2)
    return [[x*.65,0,z*.65],[x,.1,z],[x,h,z],[x*.44,.904+.06*x,z*.44]]
  }
  for(let i=0;i<6;i++){
    const v=profile(i),w=profile(i+1),light=[1.3,.88,.53,.5,.96,1.1][i]
    for(let j=0;j<3;j++){
      const c=[ink,core,i%2?edge:core,edge]
      for(const [point,index] of [[v[j],j],[v[j+1],j+1],[w[j],j],[w[j],j],[v[j+1],j+1],[w[j+1],j+1]])
        vertex(point,c[index],light)
    }
    for(const q of [v[3],[.14,1,-.13],w[3]])vertex(q,edge,light)
    for(const q of [v[0],w[0],[0,0,0]])vertex(q,ink,1)
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(points,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  return geometry
}

// Constrain each piece after turning it. A squat Gazestone needs nearly
// twice Corona's depth. Put the shorter finds on a higher sample block.
export function mounted(p){
  const g=casts[p.model]().rotateY(p.angle*PI/180)
  g.computeBoundingBox()
  const size=g.boundingBox.getSize(new Vector3()),center=g.boundingBox.getCenter(new Vector3())
  const scale=Math.min(181/size.x,202/size.y,162/size.z)
  const y=183-.5*size.y*scale
  g.translate(-center.x,-g.boundingBox.min.y,-center.z)
  g.scale(scale,scale,scale)
  g.translate(-23,y,-102)
  g.computeVertexNormals()
  return g
}

function contents(g,p){
  const toy=mounted(p),rise=toy.boundingBox.min.y
  part(g,toy,null,0,0,0)
  for(const [y,h,tint,r] of [[(rise-6)/2,rise-6,p.ink,1],[rise-14,6,brass,1.01],
    [rise-7,8,p.core,1.02],[rise-2,4,p.edge,1.015]])
    part(g,drum,tint,-23,y,-102,96*r,h,96*r)

  part(g,drum,brass,102,45,-68,26,90,29)
  part(g,drum,p.ink,102,91,-68,27,9,30)
  part(g,drum,foil,102,97,-68,25,3,27)
  const crystal=prism(p)
  for(const [x,h,z,w,r] of [[101,118,-73,17,-.04],[91,57,-58,11,.17],[111,77,-53,10,-.21]])
    part(g,crystal,null,x,97,z,w,h,w).rotation.z=r
}

export function specimen(p,material){
  const g=new Group()
  // Score each fold at a corner. A soft backing and the two square card
  // pockets remain visible in profile even with the next box in place.
  part(g,board(outline(shell),2),p.ink,0,0,-204)
  for(let i=0;i<shell.length;i++){
    const [x,y]=shell[i],[u,v]=shell[(i+1)%shell.length]
    const a=Math.atan2(v-y,u-x)
    const panel=(z,d,tint)=>part(g,box,tint,(x+u)/2,(y+v)/2,z,
      Math.hypot(u-x,v-y),1.6,d).rotation.z=a
    panel(-102,202,i%2?velvet:p.ink)
    panel(-197,6,p.core)
    panel(-11,6,p.core)
    panel(-16,2,foil)
  }
  for(const side of [-1,1]){
    part(g,box,p.core,side*162,176,-106,4,149,149)
    part(g,box,foil,side*162,176,-106,5,136,136)
    part(g,box,p.ink,side*162,176,-106,6,132,132)
  }
  part(g,drum,p.core,-23,184,-201,127,1,126).rotation.x=PI/2
  part(g,drum,velvet,-23,184,-200,119,1,118).rotation.x=PI/2
  for(let i=0;i<18;i++){
    const a=i*PI/9,r=i%2?109:104
    part(g,cut,i%2?p.core:p.edge,-23+r*cos(a),184+r*sin(a),-197,i%2?11:15,4,3).rotation.z=a
  }

  contents(g,p)
  for(const [a,b,d,c] of [[0,1,2,p.ink],[.62,.7,.6,brass],[.7,.73,.6,foil],[.30,.4,.8,p.core],
    [.21,.29,1,p.edge],[.045,.205,1,p.core],[0,.047,1,foil]]){
    part(g,board(slice(a,b),d),c,0,0,a||b<1 ? .15 : -2)
  }
  // Mitred cartouches protect the mark and the name from narrow bands
  // of colour. The foil edge stands just above the printed board.
  function cartouche(w,h,y){
    const path=outline([[-w,-h],[w,-h],[w+8,0],[w,h],[-w,h],[-w-8,0]])
    const die=board(path,1.1)
    part(g,die,brass,0,y,1.32,1.02,1.075,1)
    part(g,die,p.ink,0,y,2.42)
  }
  cartouche(87,31,346)
  cartouche(102,21,30)
  for(const side of [-1,1]){
    for(const [x,y,w,h] of [[117,37,13,15],[137,74,8,13],[149,174,7,21],[118,314,8,13],[102,345,9,11]])
      part(g,cut,p.edge,x*side,y,2,w,h,3)
    for(const y of [105,211,238])part(g,cut,foil,side*149,y,2,3,6,2)
  }
  return bake(g,material).geometry
}

// The upper pressings use the same outline with the aperture sealed.
// A board slipcase on its side shows a short vein of the actual mineral.
export function pair(g,{p,face,spine,bottom,z}){
  part(g,board(outline(shell),204),p.ink,face,bottom,z-204)
  part(g,board(slice(.64,.95),1),p.core,face,bottom,z)
  part(g,board(slice(.55,.65),1),foil,face,bottom,z)
  part(g,box,p.edge,face,bottom+169,z+1,223,223,2)
  part(g,box,velvet,face,bottom+169,z+2,217,217,2)
  part(g,box,p.ink,face,bottom+313,z+2,224,51,2)
  part(g,cut,p.edge,face,bottom+369,z+3,27,15,3)

  part(g,box,p.ink,spine,bottom+205,z-165,204,410,330)
  for(const s of [-1,1]){
    part(g,box,p.core,spine+94*s,bottom+205,z+1,9,401,2)
    part(g,box,foil,spine+86*s,bottom+115,z+1,2,172,2)
    part(g,cut,p.edge,spine+86*s,bottom+215,z+2,5,13,3)
  }
  part(g,drum,p.core,spine,bottom+137,z+1,76,2,84).rotation.x=PI/2
  part(g,drum,velvet,spine,bottom+137,z+2,71,2,79).rotation.x=PI/2
  const crystal=prism(p)
  for(let j=-1;j<=1;j++){
    const h=j===0?141:97+10*j
    part(g,crystal,null,spine+j*18,bottom+77,z+9,18,h,7).rotation.z=-j*.3
  }
}
