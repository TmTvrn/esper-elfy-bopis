import {Group,MeshPhongMaterial,ShaderMaterial,SphereGeometry,TorusGeometry} from 'three'
import {part,strut} from './wonder.js'
import {ball,box,group,mold,pip,put} from './toy-workshop.js'
import {band} from './enamel-tide-print.js'
import {panels,W,H} from './enamel-tide-layout.js'

const navy=0x111336,copper=0xbe6033,gold=0xffb361,lime=0xbbec42,mint=0x74ffea

function bubble(parent,master){
  // Blow out the single mirrored bubble on the right of the estuary.
  // The little upside-down paddle lives in the art itself. Slide that
  // reflection under the dome without letting UVs slip past its rim.
  const [,x,y,w,h]=panels['tide-in-a-tin']
  const dome=new SphereGeometry(147,34,18,0,Math.PI)
  const {uv,position}=dome.attributes
  for(let i=0;i<uv.count;i++){
    const u=(1001+position.getX(i))/1344,v=(200-position.getY(i))/672
    uv.setXY(i,(x+w*u)/W,1-(y+h*v)/H)
  }
  const film=new ShaderMaterial({
    uniforms:{sheet:{value:master.map}},
    vertexShader:`
      varying vec3 ray,face;
      varying vec2 image,point;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        ray=-p.xyz;
        face=normalMatrix*normal;
        image=uv;
        point=normal.xy;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 ray,face;
      varying vec2 image,point;
      uniform sampler2D sheet;
      void main(){
        vec3 eye=normalize(ray),n=normalize(face);
        float edge=pow(1.-clamp(dot(n,eye),0.,1.),2.);
        float lens=max(0.,1.-dot(point,point));
        vec3 r=reflect(-eye,n);
        vec2 bend=(r.xy-point)*vec2(.007,.005)*lens;
        vec3 dye=texture2D(sheet,image+bend).rgb;
        float rim=exp(-12.*abs(.93-length(point)));
        float windowLight=1.-smoothstep(.035,.14,abs(r.x+.63-.24*r.y));
        windowLight*=smoothstep(-.07,.41,r.y)*smoothstep(0.,.46,r.z);
        vec3 glint=mix(vec3(1.,.23,.72),vec3(.21,.87,1.),smoothstep(-.4,.7,r.y));
        gl_FragColor=vec4(dye+glint*(.16*rim+.51*edge)+vec3(.7,.86,1.)*.81*windowLight,1.);
        #include <colorspace_fragment>
      }`
  })
  put(parent,dome,film,'Gunkworks • bubble mirror',329,136,1).scale.z=.66
}

function rail(frame){
  const eye=new TorusGeometry(1,.081,6,30)
  // Glints on the rims leave the water visible through the three holes.
  for(const [x,y,w,h] of [[390,306,43,35],[497,247,44,36],[592,194,41,34]]){
    part(frame,eye,copper,x-672,378-y,3,w,h,68).rotation.z=-.1
  }
  for(const [x,y] of [[305,280],[342,358],[512,164],[582,129],[662,228],[586,301]]){
    part(frame,ball,copper,x-672,378-y,0,9,8,9)
    part(frame,pip,gold,x-674,381-y,8,3)
  }
  for(const s of [-1,1]){
    part(frame,box,navy,0,s*344,-8,1380,23,36)
    part(frame,box,s>0?mint:lime,0,s*344,10,1360,5,4)
    part(frame,box,navy,s*680,0,-8,21,690,36)
    for(const y of [-322,322]){
      part(frame,ball,copper,s*680,y,9,18)
      part(frame,pip,gold,s*681,y,19,11)
    }
  }
}

export function estuary(root,frame,fold){
  const stage=group(root,-1.48,3.066,.36)
  stage.name='Gunkworks • estuary'
  stage.rotation.x=.56
  stage.scale.setScalar(.001083)
  const art=band(stage,'tide-in-a-tin',672,[[0,-672,0],[1,672,0]])
  const trim=new Group()
  rail(trim)
  mold(stage,trim,new MeshPhongMaterial({vertexColors:true,shininess:54,specular:0x94746f}),
    'Gunkworks • copper rims')
  bubble(stage,art.material)
  // Suspend the frame from the actual canopy seam. These fixed rods
  // share the existing metal batch, independent of the working pump.
  for(const s of [-1,1]){
    const x=stage.position.x+s*576*stage.scale.x
    const angle=stage.rotation.x,d=344*stage.scale.y
    const pin=[x,stage.position.y+d*Math.cos(angle),stage.position.z+d*Math.sin(angle)]
    strut(frame,fold(x,.2),pin,.008,copper)
    part(frame,ball,gold,...pin,.025)
  }
}
