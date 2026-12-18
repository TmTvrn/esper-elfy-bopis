import {Group,InstancedMesh,LatheGeometry,Matrix4,ShaderMaterial,Vector2} from 'three'
import {bake,part} from './wonder.js'
import {ball,pin,relief,rounded} from './toy-workshop.js'
import {ribbon} from './firstcrack-ribbon.js'
import {lagoonTins} from './goo-shelf.js'

// Each lacquer tin has a hinged drop, swept around a real opening.
// The bead below the grip necks down before the rounded silver tip.
function tab(){
  const g=new Group(),silver=0xffffff
  const loop=[
    [-4,-7,8,3.1],[-4.5,-17,9,3],[-7,-29,10,2.5],[-13,-44,11,2.5],
    [-16,-58,12,3.6],[-14,-68,13,5.1],[-8,-74,13,7.1],[-4,-75.7,13,8.5],[0,-76.3,13,8.8]
  ]
  const returnSide=loop.slice(0,-1).reverse().map(([x,y,z,r])=>[-x,y,z,r])
  part(g,ribbon(loop.concat(returnSide),silver,'',48,12,.89),silver,0,0,0)
  const melt=[[0,-108],[3,-107.2],[5.7,-105],[6.6,-101],[6,-98],
    [3.4,-93],[2.5,-89],[3.2,-86],[4.7,-83.6],[6.2,-81.2],[6,-78.1],[0,-77]]
  part(g,new LatheGeometry(melt.map(p=>new Vector2(...p)),20),silver,0,0,13)
  part(g,relief(rounded(0,1,27,32,4),8,2),silver,0,0,-1)
  part(g,ball,silver,0,-5,7,7,11,4)
  part(g,pin,0x303034,0,0,9,6.7,6.7,5)
  part(g,ball,silver,0,0,12,5.6,5.6,3)
  return g
}

// Reflect the broad softbox and thin aisle strip in the same
// space as the shelf. The lower half of the drop reflects dark
// lacquer, with a narrow, warm rim around the finger hole.
function chrome(){
  return new ShaderMaterial({
    vertexShader:`
      attribute vec3 color;
      varying vec3 eye,face;
      varying float polished;
      void main(){
        vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
        face=normalMatrix*mat3(instanceMatrix)*normal;
        eye=-p.xyz;
        polished=color.r;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 eye,face;
      varying float polished;
      void main(){
        vec3 n=normalize(face),v=normalize(eye),r=reflect(-v,n);
        float seam=pow(1.-clamp(dot(n,v),0.,1.),2.);
        vec3 tint=mix(vec3(.008,.007,.018),vec3(.17,.23,.31),smoothstep(.09,.63,r.y));
        float panel=1.-smoothstep(.2,.36,abs(r.x+.25*r.y+.16));
        panel*=smoothstep(-.28,.09,r.y)*smoothstep(-.28,.59,r.z);
        float strip=1.-smoothstep(.016,.12,abs(r.x-.76-.14*r.y));
        float rim=exp(-35.*abs(r.y+.52-.14*r.x));
        tint+=vec3(1.,.94,.89)*panel+vec3(.65,.84,1.)*strip;
        tint+=vec3(.85,.79,.64)*(rim+seam);
        tint+=vec3(.06,.31,.25)*exp(-13.*abs(r.y+.30));
        gl_FragColor=vec4(tint*smoothstep(.04,.46,polished),1.);
        #include <colorspace_fragment>
      }`
  })
}

export function lagoonPulls(root){
  const cast=bake(tab(),chrome())
  const pulls=new InstancedMesh(cast.geometry,cast.material,lagoonTins.length)
  pulls.name='Black Lagoon • liquid chrome pulls'
  const angle=.603
  for(const [i,{x,y,z}] of lagoonTins.entries()){
    const matrix=new Matrix4().makeRotationY(angle)
    matrix.setPosition(x+.2515*Math.sin(angle),y+.048,z+.2515*Math.cos(angle))
    matrix.scale({x:.001,y:.001,z:.001})
    pulls.setMatrixAt(i,matrix)
  }
  root.add(pulls)
  return pulls
}
