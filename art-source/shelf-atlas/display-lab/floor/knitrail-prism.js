import {Color,DataTexture,Group,LinearFilter,MeshMatcapMaterial,MeshPhongMaterial,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {ball,group,mold,pipe,tau} from './toy-workshop.js'
import {ribbon} from './firstcrack-ribbon.js'
import {stitch} from './pogoform-cloth.js'
import {brass,ivory,orange,thread} from './knitrail-fabric.js'
import {fibers} from './finish-fibers.js'

// A small view-dependent reflection across the enamel. The broad light
// crosses a violet, blue and gold band, with a thin rim on the underside.
function foil(){
  const n=64,bytes=new Uint8Array(n*n*4)
  const bands=[0x42116c,0x8336f6,0x3546d1,0x85eafb,0xffaf38,0xcd3cf7,0x3229bb].map(c=>new Color(c))
  const color=new Color(),key=new Color(0xfffae1)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=(x+.5)/n,v=(y+.5)/n
    const t=Math.max(0,Math.min(5.999,6*(u*.57+v*.43+.09*Math.sin(6*v))))
    const j=Math.floor(t)
    const broad=Math.exp(-48*(v-.79+u*.23)**2)
    const rim=Math.exp(-530*(v-.18+u*.08)**2)
    color.copy(bands[j]).lerp(bands[j+1],t-j).lerp(key,.72*broad+.89*rim)
    bytes.set([255*color.r,255*color.g,255*color.b,255],(y*n+x)*4)
  }
  const cap=new DataTexture(bytes,n,n)
  cap.minFilter=cap.magFilter=LinearFilter
  cap.needsUpdate=true
  return new MeshMatcapMaterial({matcap:cap})
}

export function spiralClasp({root}){
  const edge=new MeshPhongMaterial({vertexColors:true,shininess:60,specular:0xffdda6})
  const fold=new Group(),eyelet=new Group(),inlay=new Group(),gold=new Group()
  part(fold,ribbon([[213,157,34,21],[172,112,38,47],[142,39,45,57],[132,-30,43,46],[165,-128,29,24]],
    0xffffff,'',25,20,1.12),null,0,0,0)
  stitch(root,fold,fibers(2),'Bohemian Blends • bouclé seam',21)
  part(eyelet,new TorusGeometry(22,5,6,23),orange,178,79,111,.62,1,1).rotation.z=-.37
  for(let j=0;j<13;j++){
    const a=tau*j/13
    part(eyelet,ball,brass,178+15*Math.cos(a),79+22*Math.sin(a),111,4.5)
  }
  mold(root,eyelet,edge,'Bohemian Blends • bound eyelet')
  const hinge=group(root,178,79,116)
  const pivot=group(hinge,-75,31,14)
  const curves=[]
  for(let s=0;s<2;s++){
    const path=[]
    for(let k=0;k<=65;k++){
      const f=k/65,r=3+47*f,a=1.91+s*Math.PI+tau*1.61*(f-1)
      path.push([r*Math.cos(a),r*Math.sin(a),0])
    }
    curves.push(path)
    thread(gold,brass,path,5.8,84)
    part(inlay,pipe(path,4.7,84),ivory,0,0,3)
  }
  const dot=[-30,42,0]
  part(gold,ball,brass,...dot,7)
  part(inlay,ball,ivory,-30,42,4,5)
  thread(gold,brass,[curves[1].at(-1),[39,-42,-1],[66,-27,-7],[77,-30,-9],[80,-39,-16]],6,19)
  thread(gold,ivory,[[38,-39,2],[54,-31,0],[69,-25,-5]],1.4,9)
  mold(pivot,gold,edge,'Bohemian Blends • brass spiral')
  const prism=mold(pivot,inlay,foil(),'Bohemian Blends • prism')
  // The clasp turns about its stitched junction as the cuff rolls up.
  return f=>{
    hinge.rotation.y=.34*Math.sin(Math.PI*f)-.09*f
    hinge.rotation.z=.18*f
    prism.rotation.x=.018*f
  }
}
