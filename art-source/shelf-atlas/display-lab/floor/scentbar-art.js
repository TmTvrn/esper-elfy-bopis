import {CanvasTexture,Float32BufferAttribute,MeshPhongMaterial,SRGBColorSpace} from 'three'
import {bake} from './wonder.js'
import {scents} from './scentbar-feature.js'
import {paintGift} from './personal-gifts-print.js'

// The source rectangles omit the repeated border texels on the four
// power-of-two plates. The sampler and the take-home boxes share a sheet.
export const editions=[
  ['retail__daytide-scent-pair','face',[0,48,512,415]],
  ['retail__sewer-mermaid-valve-mist','face',[0,39,512,178]],
  ['retail__velvet-chainsaw-scent-trio','face',[0,112,512,287]],
  ['retail__velvet-chainsaw-scent-trio','face-2',[0,27,512,74]]
]
const cells=[[8,8,493,400],[513,8,503,175],[513,194,503,282],[8,422,493,71]]
for(let i=0;i<3;i++)cells.push([8,510+i*126,599,111],[622,510+i*126,394,111])
cells.push([8,890,496,248])

function tickets(title){
  title(0,'DAYTIDE','#edc68a','#39271e','700 72px serif')
  title(1,'Drainlight','#163540','#4ffff2','italic 800 83px serif')
  title(2,'Velvet Chainsaw','#200f21','#ff5d8f','italic 800 72px serif')
  title(3,'','#220e19','#ff5894','16px serif')
  for(const [i,words] of ['JOIN CAPS','TURN VALVE','PULL HEART'].entries()){
    title(4+2*i,words,'#ffce73','#30172e','900 78px system-ui')
    title(5+2*i,'$'+scents[i].price,'#291b3e','#fff7da','900 98px system-ui')
  }
}

export function scentPrints(embedded,onReady){
  return glassPress({editions,cells,tickets,width:1024,height:1152,insert:'daytide-horizon'},embedded,onReady)
}

function paper(surface,layout,embedded,onReady){
  const {editions,cells,width,height}=layout
  const plate=document.createElement('canvas')
  plate.width=width
  plate.height=height
  const c=plate.getContext('2d')
  c.textBaseline='middle'
  c.textAlign='center'
  c.fillStyle='white'
  c.fillRect(0,0,width,height)
  function title(index,text,bg,fg,font){
    const [x,y,w,h]=cells[index]
    c.fillStyle=bg
    c.fillRect(x-3,y-3,w+6,h+6)
    c.fillStyle=fg
    c.font=font
    c.fillText(text,x+w/2,y+h*.485,w-29)
  }
  layout.tickets(title)
  surface.map=new CanvasTexture(plate)
  surface.map.colorSpace=SRGBColorSpace
  surface.map.anisotropy=4
  const requests=editions.map(([job,kind,crop],i)=>{
    const image=new Image()
    image.src=embedded?.[i]??new URL('../studies/claude/vendor-production/derivatives/game/faces/'+job+'/'+kind+'-512.webp',import.meta.url).href
    return image.decode().then(()=>{
      if(kind==='mark')c.clearRect(...cells[i])
      c.drawImage(image,...crop,...cells[i])
    },()=>{})
  })
  if(layout.insert)requests.push(paintGift(c,layout.insert,cells.at(-1)))
  Promise.all(requests).then(()=>{surface.map.needsUpdate=true;onReady?.()})
}

// A narrow ceiling reflection shows the curve of the perfume glass
// without an additional transparent shell. Leave printed type unlit.
export function glassPress(layout,embedded,onReady){
  const surface=new MeshPhongMaterial({vertexColors:true,shininess:52,specular:0x413945})
  if(layout.editions.some(([,kind])=>kind==='mark'))surface.alphaTest=.35
  if(typeof document!=='undefined')paper(surface,layout,embedded,onReady)
  return glassMolds(layout,surface)
}

// A preprinted sheet can use the same glazed molds as the canvas editions.
export function glassMolds({cells,width,height},surface){
  surface.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float glaze; varying float sheen;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      sheen=glaze;
    `)
    shader.fragmentShader='varying float sheen;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(sheen>2.5){
        // Pocket atomizer. Reflect a shop window and a low pink strip
        // in the curved chrome, leaving the opening in the collar dark.
        vec3 ray=reflect(-normalize(vViewPosition),nonPerturbedNormal);
        float h=ray.y+.13*ray.x;
        float sky=smoothstep(-.05,.15,h);
        float pane=1.-smoothstep(.06,.21,abs(ray.x+.63-.2*ray.y));
        float neon=1.-smoothstep(.016,.131,abs(h+.713));
        outgoingLight=mix(vec3(.044,.026,.098),vec3(.72,.77,.89),sky);
        outgoingLight+=vec3(.91,.95,1.)*(pane*.72+.56*exp(-11.*abs(h+.22)));
        outgoingLight+=vec3(.91,.018,.45)*neon;
      }else if(sheen>1.5){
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
    root.traverse(({geometry:g,panel,glass,chrome})=>{
      if(!g)return
      for(let i=0;i<g.attributes.position.count;i++){
        if(panel==null){
          uv.push(.98,.024)
          glaze.push(chrome?3:glass?1:0)
          continue
        }
        const [x,y,w,h]=cells[panel]
        uv.push((x+2+(w-4)*g.attributes.uv.getX(i))/width,1-(y+2+(h-4)*(1-g.attributes.uv.getY(i)))/height)
        glaze.push(2)
      }
    })
    geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
    geometry.setAttribute('glaze',new Float32BufferAttribute(glaze,1))
    return geometry
  }
  return {surface,mold}
}
