import {BufferGeometry,Float32BufferAttribute,Mesh,ShaderMaterial,DoubleSide} from 'three'
import {mab} from './milktooth-feature.js'
import {liner,crown} from './enamel-crown.js'

// A single scored acetate sheet. The inside plane at -68 mm gives the
// foremost point of the original and Neon figures 48.46 and 50.23 mm.
export default function windowCarton({scene,track}){
  const folds=[[-.292,-.219],[-.292,-.081],[-.279,-.068],
    [.279,-.068],[.292,-.081],[.292,-.219]]
  const pos=[],indices=[]
  for(const [i,[x,z]] of folds.entries()){
    pos.push(x,.123,z,x,.633,z)
    const j=i*2
    if(i)indices.push(j-2,j,j+1,j-2,j+1,j-1)
  }
  const pane=new BufferGeometry()
  pane.setAttribute('position',new Float32BufferAttribute(pos,3))
  pane.setIndex(indices)
  // Broad overhead softbox reflected only near the folds. The narrow
  // streaks move with the view, without an animation timer or a probe.
  const finish=new ShaderMaterial({
    transparent:true,depthWrite:false,side:DoubleSide,
    vertexShader:`
      varying vec3 localPos;
      varying vec3 ray;
      void main(){
        localPos=position;
        vec4 p=modelMatrix*vec4(position,1.);
        ray=cameraPosition-p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 localPos;
      varying vec3 ray;
      void main(){
        float edge=smoothstep(.17,.29,abs(localPos.x));
        float line=localPos.x+.29*(localPos.y-.378)-.06*normalize(ray).x;
        float sheen=1.-smoothstep(.001,.041,abs(abs(line)-.229));
        float crease=1.-smoothstep(.0005,.003,abs(abs(localPos.x)-.279));
        float alpha=.024+edge*(.045+.19*sheen)+.36*crease;
        gl_FragColor=vec4(.76,.94,1.,alpha);
        #include <colorspace_fragment>
      }`
  })
  const sheet=new Mesh(pane,finish)
  sheet.name='Mab Milktooth • folded window'
  sheet.position.set(mab.x,mab.y,mab.z)
  sheet.rotation.y=Math.PI
  liner(sheet)
  scene.add(sheet)
  track(sheet,10)
  crown(scene,track)
}
