import {Group,MeshPhongMaterial,ShaderMaterial,SphereGeometry,TorusGeometry} from 'three'
import {part,strut} from './wonder.js'
import {ball,box,group,mold,pip,pipe,put,relief,rounded} from './toy-workshop.js'
import {cabinetWall} from './cabinet-wall.js'
import milktooth from './milktooth-feature.js'
import {STEP} from './curve.js'
import {band} from './enamel-tide-print.js'

const gold=0xfac775,brass=0xb47135,red=0x8b143e,black=0x1b122d
const {PI,sin,cos}=Math

// In the original 1344 px band the glass bead sits just below the
// center line. Register each half of the enamel to the printed gum.
const upper=[
  [-126,20,8,11,.13],[-115,37,9,13,.36],[-99,56,11,17,.24],
  [-77,70,12,21,.17],[-51,87,14,21,.06],[-18,94,16,22,-.06],
  [17,93,16,22,-.06],[48,78,13,24,-.08],[70,60,11,20,-.17],
  [83,38,8,13,-.34],[86,18,7,9,-.55]
]
const R=3800
const arc=(x,y,z=0)=>[R*sin(x/R),y,z+R*(1-cos(x/R))]
function rim(frame){
  for(const s of [-1,1]){
    for(const [y,d,r,c] of [[334,-5,13,red],[334,6,6,gold],[323,3,2,brass]]){
      const line=Array.from({length:17},(_,i)=>arc((i-8)*84,s*y,d))
      part(frame,pipe(line,r,16),c,0,0,0)
    }
    const ends=(x,y,z)=>arc(s*x,y,z)
    strut(frame,ends(671,-341,-6),ends(671,341,-6),12,black)
    strut(frame,ends(667,-336,6),ends(667,336,6),5,gold)
    for(const y of [-332,332]){
      part(frame,ball,brass,...ends(669,y,6),17)
      part(frame,ball,gold,...ends(669,y,11),13)
      part(frame,pip,red,...ends(669,y,19),9)
    }
    for(const x of [221,267])strut(frame,ends(x,-332,3),ends(x,-5,3),4.6,gold)
  }
  const arch=Array.from({length:23},(_,i)=>{
    const a=i*PI/22
    return arc(244*cos(a),245*sin(a)+2,3)
  })
  part(frame,pipe(arch,5,42),0xffefd2,0,0,0)
}

function enamel(frame){
  // A broader biting edge and a rounded root give each tooth its
  // own glint as the player walks past the leaning crown.
  const tooth=new SphereGeometry(1,8,6)
  const p=tooth.attributes.position
  for(let j=0;j<p.count;j++){
    const y=p.getY(j)
    p.setXYZ(j,p.getX(j)*(1-.19*y),y<-.46?-.46+.72*(y+.46):y,p.getZ(j))
  }
  tooth.computeVertexNormals()
  for(const side of [0,1]){
    const jaw=group(frame,0,-3,0)
    jaw.rotation.z=side*PI
    for(const [x,y,w,h,a] of upper){
      const enamel=group(jaw,...arc(x,y,1))
      enamel.rotation.z=a
      part(enamel,tooth,brass,0,0,1,w+1.4,h+2,7)
      part(enamel,tooth,0xffefcf,0,0,5,w,h,9)
      part(enamel,pip,0xfffcf6,-w*.32,h*.135,13,w*.118,h*.333,1.6)
    }
  }
  part(frame,new TorusGeometry(47,3.8,6,39),gold,0,-3,6)
}

function pearl(){
  return new ShaderMaterial({
    vertexShader:`
      varying vec3 eye,face;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        eye=-p.xyz;
        face=normalMatrix*normal;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 eye,face;
      void main(){
        vec3 n=normalize(face),v=normalize(eye);
        vec3 ray=reflect(-v,n);
        float edge=pow(1.-clamp(dot(n,v),0.,1.),2.);
        vec3 color=mix(vec3(.011,.004,.021),vec3(.08,.13,.19),smoothstep(.02,.86,ray.y));
        color+=vec3(.47,.12,.29)*edge+vec3(.18,.02,.14)*smoothstep(.31,.93,-ray.y);
        vec2 offset=(ray.xy-vec2(-.45,.58))*vec2(1.,1.39);
        color+=vec3(1.,.94,.88)*(1.-smoothstep(.09,.18,length(offset)))*smoothstep(.15,.29,ray.z);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  })
}

// The rear panel takes the full height of the space between the
// existing plinth and folded header. Its two wings follow the walls.
export function liner(window){
  const edge=.215/1.012
  const paper=band(window,'milktooth-shadow',.506,[
    [0,-.291,-.176],[edge,-.291,-.391],[1-edge,.291,-.391],[1,.291,-.176]
  ])
  paper.position.y=.379

  // Let the original tooth wheel and shoe hang as a miniature portrait
  // in the new room. Its thin mat sits between the two printed planes.
  const pic=milktooth.prints.find(p=>p.vendor==='milktooth-ring')
  const trim=new Group()
  const X=pic.w*500,Y=pic.h*500
  part(trim,relief(rounded(0,0,X*2+22,Y*2+22,14),.7,0),brass,0,0,-1)
  for(const s of [-1,1]){
    part(trim,box,gold,0,s*(Y+4),.2,X*2+4,6,3)
    part(trim,box,gold,s*(X+4),0,.2,6,Y*2+4,3)
    for(const a of [-1,1]){
      part(trim,ball,gold,a*X,s*Y,0,9,9,4)
      part(trim,pip,red,a*X,s*Y,3,5,5,3)
    }
    part(trim,ball,brass,0,s*(Y+8),0,23,11,4)
    part(trim,ball,gold,0,s*(Y+8),2,18,10,5)
    part(trim,pip,red,0,s*(Y+9),5,10,7,4)
  }
  const glaze=new MeshPhongMaterial({vertexColors:true,shininess:31,specular:0xc09d72})
  mold(window,trim,glaze,'Mab Milktooth • miniature',
    window.position.x-pic.x,pic.y-window.position.y,window.position.z-pic.z).scale.setScalar(.001)
}

export function crown(scene,track){
  const root=group(scene,cabinetWall.x,STEP*cabinetWall.level,cabinetWall.z)
  root.rotation.y=PI
  root.name='Split Grins • porcelain crown'
  const top=group(root,1.718,4.506,1.17)
  // Pitch the band toward the aisle so the pearl can be seen from
  // under the soffit. Keep both feet behind the lettering plane.
  top.rotation.x=1.18
  top.scale.setScalar(.000866)
  const columns=Array.from({length:33},(_,i)=>{
    const [x,,z]=arc((i-16)*42,0)
    return [i/32,x,z]
  })
  band(top,'porcelain-dusk',672,columns)
  const frame=new Group()
  rim(frame)
  enamel(frame)
  for(const s of [-1,1]){
    const x=s*414
    part(frame,box,brass,x,-492,16,30,312,26)
    part(frame,box,gold,x,-383,30,31,89,7)
  }
  const glaze=new MeshPhongMaterial({vertexColors:true,shininess:51,specular:0xefe0a5})
  mold(top,frame,glaze,'Porcelain Dusk • gilded arch')
  const pearlGlass=new SphereGeometry(44,26,18)
  put(top,pearlGlass,pearl(),'Porcelain Dusk • black pearl',0,-3,8)
  track(root,20)
}
