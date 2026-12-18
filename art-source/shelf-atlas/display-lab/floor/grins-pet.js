// The formed rim, return and flat seal share one continuous surface.
// Coordinates are in the front plane of the package, +Z toward the aisle.
import {BufferGeometry,DoubleSide,Float32BufferAttribute,Mesh,Path,ShaderMaterial,Shape,ShapeGeometry,Vector2} from 'three'

export const line=pts=>new Path(pts.map(([x,y])=>new Vector2(x,y)))
export const polygon=pts=>new Shape(pts.map(([x,y])=>new Vector2(x,y)))
export function inset(points,margin){
  const direction=([x,y],[u,v])=>Math.atan2(x-u,v-y)
  return points.map((p,i)=>{
    const a=direction(points.at(i-1),p),b=direction(p,points[(i+1)%points.length])
    const r=margin/(1+Math.cos(b-a))
    return [p[0]-r*(Math.cos(a)+Math.cos(b)),p[1]-r*(Math.sin(a)+Math.sin(b))]
  })
}

function bubble({depth,plan}){
  const vertices=[],offsets=[],indices=[]
  const cap=inset(plan,4)
  function ring(points,z,frost){
    const start=vertices.length/3
    for(const [x,y] of points){
      vertices.push(x,y,z)
      offsets.push(frost)
    }
    if(!start)return
    const count=points.length
    for(let i=0;i<count;i++){
      const a=start+i,b=start+(i+1)%count
      indices.push(a,b,a-count,b,b-count,a-count)
    }
  }
  // A lip 4 mm wide rolls out of the optically clear front over 6 mm.
  ring(cap,0,.08)
  ring(inset(plan,1),-2,.89)
  ring(plan,-6,.21)
  ring(plan,-depth+2,.28)
  ring(inset(plan,-2),-depth+.65,.9)
  ring(inset(plan,-9),-depth+.65,.04)
  ring(inset(plan,-10),-depth+.55,.79)
  // Keep the face normal separate so the highlight clings to the roll.
  const front=new ShapeGeometry(polygon(cap)),base=vertices.length/3
  const {position}=front.attributes
  for(let j=0;j<position.count;j++){
    vertices.push(position.getX(j),position.getY(j),0)
    offsets.push(0)
  }
  for(const index of front.index.array)indices.push(base+index)
  const geo=new BufferGeometry().setIndex(indices)
  geo.setAttribute('position',new Float32BufferAttribute(vertices,3))
  geo.setAttribute('frost',new Float32BufferAttribute(offsets,1))
  geo.computeVertexNormals()
  return geo
}

const clear=new ShaderMaterial({
  transparent:true,depthWrite:false,side:DoubleSide,forceSinglePass:true,
  vertexShader:`
    attribute float frost;
    varying float rim;
    varying vec3 point,eye,face;
    void main(){
      rim=frost;
      point=position;
      vec4 p=modelViewMatrix*vec4(position,1.);
      eye=-p.xyz;
      face=normalMatrix*normal;
      gl_Position=projectionMatrix*p;
    }`,
  fragmentShader:`
    varying float rim;
    varying vec3 point,eye,face;
    void main(){
      vec3 v=normalize(eye),n=normalize(face);
      float edge=pow(1.-abs(dot(n,v)),2.1);
      vec3 ray=reflect(-v,n);
      float u=.001*(point.x+.32*(point.y-357.))+.23*ray.x;
      float streak=1.-smoothstep(.001,.029,abs(abs(u)-.231));
      float halo=1.-smoothstep(.003,.105,abs(abs(u)-.231));
      float alpha=.018+.059*streak+.039*halo+.116*edge+rim*(.15+.31*abs(ray.y));
      vec3 ink=mix(vec3(.24,.49,.72),vec3(.96,1.,1.),.45+rim*.42+ray.y*.1);
      gl_FragColor=vec4(ink,alpha);
      #include <colorspace_fragment>
    }`
})

export function film(frame,window){
  let geo
  if(frame.plan)geo=bubble(frame)
  else{
    geo=new ShapeGeometry(window)
    geo.translate(0,0,-1.5)
    const frost=new Float32Array(geo.attributes.position.count)
    geo.setAttribute('frost',new Float32BufferAttribute(frost,1))
  }
  return new Mesh(geo,clear)
}
