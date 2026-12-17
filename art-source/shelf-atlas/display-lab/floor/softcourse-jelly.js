// Peel the five sticky markers one by one, starting with the loose edge.
// A rolling bend travels across the gel before the marker clears the road.
import {
  BufferGeometry,Color,Float32BufferAttribute,Group,Mesh,MeshPhongMaterial
} from 'three'
import {beam,box,disc,honey,ink,merge,rounded,step} from './gearbench-parts.js'

const {PI,cos,sin}=Math
const tar=0x151721,asphalt=0x363949,ash=0x686c7d,ochre=0xffcc2d
const colors=[0xff1972,0xff8b00,0x95f20b,0x00bbff,0xad28ff]
const centers=[[-196,64],[-98,8],[0,54],[98,-3],[196,61]]
const wells=[-194,-97,0,97,194]

function splat(i){
  const g=new BufferGeometry(),points=[],rgb=[],indices=[],n=40
  const c=new Color(colors[i]),white=new Color(0xfffaf7)
  // More vertices round the turned lip and through the middle, so the
  // highlight and the bend remain continuous across a broad flat face.
  const rings=[[.08,14],[.48,13.3],[.75,12],[.88,11],[.95,9],[1,6],[.99,3],[.92,0]]
  for(const [j,[f,z]] of rings.entries())for(let k=0;k<n;k++){
    const a=2*PI*k/n
    const r=f*(32+8.4*sin(4*a+i)+4.4*cos(3*a+i*.7)+2.3*sin(6*a))
    points.push(r*cos(a),r*sin(a),z)
    const glint=.09+.82*Math.max(0,sin(2.33*a+.25*i))**4
    const mix=[0,.004,.026,.121,glint,.146,.041,.1][j]
    const color=c.clone().lerp(white,mix)
    rgb.push(color.r,color.g,color.b)
    const p=j*n+k,u=j*n+(k+1)%n
    if(j)indices.push(p-n,p,u,p-n,u,u-n)
    if(k>0&&k<n-1){
      const back=n*(rings.length-1)
      if(!j)indices.push(0,k,k+1,back,back+k+1,back+k)
    }
  }
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setAttribute('color',new Float32BufferAttribute(rgb,3))
  g.setIndex(indices)
  const p=g.attributes.position,base=p.array.slice()
  const gel=new Mesh(g,new MeshPhongMaterial({vertexColors:true,transparent:true,
    emissive:c,emissiveIntensity:.42,depthWrite:false,opacity:.82,shininess:66,specular:0xf9f7ff}))
  gel.name='Splat '+(i+1)
  const [x,y]=centers[i],origin=(4-i)*.159
  let last
  function place(t){
    const f=step(origin,origin+.36,t)
    if(f===last)return
    last=f
    const lift=step(.093,.934,f),wave=sin(PI*f)
    gel.position.set(x+(wells[i]-x)*lift,y-(y+167)*lift,4+15*lift+61*wave)
    gel.rotation.z=.156*wave
    const peel=step(0,.27,f)*(1-step(.37,.96,f))
    const line=50-45*peel-(i===4?41*(1-step(0,.19,f)):0)
    const r=20
    for(let j=0;j<p.count;j++){
      const u=base[3*j],v=base[3*j+1],w=base[3*j+2]
      const arc=Math.max(0,.6*u+.8*v-line)
      const a=arc/r,delta=(r-w)*sin(a)-arc
      p.setXYZ(j,u+.6*delta,v+.8*delta,w+(r-w)*(1-cos(a)))
    }
    p.needsUpdate=true
    g.computeVertexNormals()
    g.computeBoundingSphere()
  }
  place(0)
  return {gel,place}
}
function raceway(g){
  const points=[[-255,66],...centers,[226,112]]
  rounded(g,0x1265bc,0,0,-22,537,502,22,8)
  rounded(g,tar,0,0,-11,520,484,14,6)
  for(let j=0;j<119;j++){
    const x=-244+(157*j)%497,y=-81+(117*j)%305
    box(g,j%3?asphalt:ash,x,y,-3,j%4+1,2,2)
  }
  for(let j=0;j<points.length-1;j++){
    const [x,y]=points[j],[a,b]=points[j+1]
    beam(g,asphalt,x,y,a,b,-2,85,2)
    if(j)disc(g,asphalt,x,y,-2,42,2)
    for(let i=0;i<3;i++){
      const s=i/3,t=s+.192
      beam(g,ochre,x+(a-x)*s,y+(b-y)*s,x+(a-x)*t,y+(b-y)*t,0,8,2)
    }
  }
  beam(g,honey,136,123,136,209,0,6,6)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)
    box(g,(i+j)%2?ink:0xfff9e5,150+i*19,158+j*19,3,19,19,5)
  rounded(g,honey,0,-167,1,519,137,17,7)
  rounded(g,asphalt,0,-167,6,510,129,14,6)
  for(const x of wells){
    disc(g,ash,x,-167,13,48,3)
    disc(g,tar,x,-167,14,45,3)
    disc(g,ink,x,-167,16,39,2)
    box(g,honey,x,-107,16,29,9,6)
    box(g,ink,x,-107,20,18,4,4)
  }
  rounded(g,honey,0,-230,14,79,27,14,5)
  box(g,tar,0,-232,22,45,9,4)
}
export function peel(badge){
  const root=new Group(),road=new Group()
  raceway(road)
  const mark=badge('jelly',196,104)
  mark.position.set(-104,175,1)
  root.add(merge('Road and five wells',road,15),mark)
  const markers=colors.map((_,i)=>splat(i))
  for(const {gel} of markers)root.add(gel)
  return {root,pose(t){for(const marker of markers)marker.place(t)}}
}
