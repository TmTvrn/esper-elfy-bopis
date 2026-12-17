import {CanvasTexture,Float32BufferAttribute,MeshPhongMaterial,SRGBColorSpace} from 'three'
import {bake} from './wonder.js'
import {scents} from './scentbar-feature.js'

// The source rectangles omit the repeated border texels on the four
// power-of-two plates. The sampler and the take-home boxes share a sheet.
export const editions=[
  ['retail__daytide-scent-pair','face',[0,48,512,415]],
  ['retail__sewer-mermaid-valve-mist','face',[0,39,512,178]],
  ['retail__velvet-chainsaw-scent-trio','face',[0,112,512,287]],
  ['retail__velvet-chainsaw-scent-trio','face-2',[0,27,512,74]]
]
const size=1024
const cells=[[8,8,493,400],[513,8,503,175],[513,194,503,282],[8,422,493,71]]
for(let i=0;i<3;i++)cells.push([8,510+i*126,599,111],[622,510+i*126,394,111])

function paper(surface,embedded,onReady){
  const plate=document.createElement('canvas')
  plate.width=plate.height=size
  const c=plate.getContext('2d')
  c.textBaseline='middle'
  c.textAlign='center'
  c.fillStyle='white'
  c.fillRect(0,0,size,size)
  function title(index,text,bg,fg,font){
    const [x,y,w,h]=cells[index]
    c.fillStyle=bg
    c.fillRect(x-3,y-3,w+6,h+6)
    c.fillStyle=fg
    c.font=font
    c.fillText(text,x+w/2,y+h*.485,w-29)
  }
  title(0,'DAYTIDE','#edc68a','#39271e','700 72px serif')
  title(1,'Drainlight','#163540','#4ffff2','italic 800 83px serif')
  title(2,'Velvet Chainsaw','#200f21','#ff5d8f','italic 800 72px serif')
  title(3,'','#220e19','#ff5894','16px serif')
  for(const [i,words] of ['JOIN CAPS','TURN VALVE','PULL HEART'].entries()){
    title(4+2*i,words,'#ffce73','#30172e','900 78px system-ui')
    title(5+2*i,'$'+scents[i].price,'#291b3e','#fff7da','900 98px system-ui')
  }
  surface.map=new CanvasTexture(plate)
  surface.map.colorSpace=SRGBColorSpace
  surface.map.anisotropy=4
  const requests=editions.map(([job,kind,crop],i)=>{
    const image=new Image()
    image.src=embedded?.[i]??new URL('../studies/claude/vendor-production/derivatives/game/faces/'+job+'/'+kind+'-512.webp',import.meta.url).href
    return image.decode().then(()=>c.drawImage(image,...crop,...cells[i]),()=>{})
  })
  Promise.all(requests).then(()=>{surface.map.needsUpdate=true;onReady?.()})
}

// A narrow ceiling reflection shows the curve of the perfume glass
// without an additional transparent shell. Leave printed type unlit.
export function scentPrints(embedded,onReady){
  const surface=new MeshPhongMaterial({vertexColors:true,shininess:52,specular:0x413945})
  if(typeof document!=='undefined')paper(surface,embedded,onReady)
  surface.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float glaze; varying float sheen;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      sheen=glaze;
    `)
    shader.fragmentShader='varying float sheen;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(sheen>1.5){
        outgoingLight=diffuseColor.rgb;
      }else if(sheen>.5){
        vec3 eye=normalize(vViewPosition);
        vec3 n=nonPerturbedNormal;
        vec3 ray=reflect(-eye,n);
        float edge=pow(1.-clamp(dot(eye,n),0.,1.),2.);
        float band=1.-smoothstep(.018,.093,abs(ray.x+.72+.09*ray.y));
        float sky=smoothstep(.52,.98,ray.y);
        outgoingLight+=vec3(.78,.91,1.)*(.31*edge+.22*sky+.21*band);
      }
      #include <opaque_fragment>
    `)
  }
  function mold(root){
    const {geometry}=bake(root,surface)
    const uv=[],glaze=[]
    root.traverse(({geometry:g,panel,glass})=>{
      if(!g)return
      for(let i=0;i<g.attributes.position.count;i++){
        if(panel==null){
          uv.push(.93,.034)
          glaze.push(glass?1:0)
          continue
        }
        const [x,y,w,h]=cells[panel]
        uv.push((x+2+(w-4)*g.attributes.uv.getX(i))/size,1-(y+2+(h-4)*(1-g.attributes.uv.getY(i)))/size)
        glaze.push(2)
      }
    })
    geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
    geometry.setAttribute('glaze',new Float32BufferAttribute(glaze,1))
    return geometry
  }
  return {surface,mold}
}
