// The two foam colours are trapped in one clear sleeve on the orange
// slider. Only the outward dome of each bead is exposed to the light.
import {
  BufferGeometry,CircleGeometry,ExtrudeGeometry,Float32BufferAttribute,Mesh,MeshPhongMaterial,Shape
} from 'three'
import {part} from './wonder.js'

const start=-42,end=153,low=-34,high=15,mid=(low+high)*.5
const dome=new CircleGeometry(1,8)
const {position,normal}=dome.attributes
position.setZ(0,1)
for(let i=1;i<position.count;i++)normal.setXYZ(i,.94*position.getX(i),.94*position.getY(i),.341)

export function beadBands(g,slope){
  // Ribbons share the track's descent. The glints narrow at both ends
  // like reflections on the rolled upper and lower edge of the sleeve.
  function ribbon(c,a,b,y,h,z,glint=false){
    const points=[],indices=[]
    for(let i=0;i<=12;i++){
      const t=i/12,x=a+(b-a)*t
      const height=glint?h*Math.sin(Math.PI*t):h
      const center=slope(x)+y+(glint?3*t:0)
      points.push(x,center-height/2,z,x,center+height/2,z)
      const k=2*i
      if(i)indices.push(k-2,k,k+1,k+1,k-1,k-2)
    }
    const strip=new BufferGeometry()
    strip.setAttribute('position',new Float32BufferAttribute(points,3))
    strip.setIndex(indices)
    strip.computeVertexNormals()
    part(g,strip,c,0,0,0)
  }
  const half=high-mid
  ribbon(0xa6370a,start,end,mid-half/2,half,65.4)
  ribbon(0xc58751,start,end,mid+half/2,half,65.4)
  const colors=[0xff4a05,0xff6506,0xff5704,0xff5e07,0xffecbc,0xffdfac,0xfff2cf,0xffe5b8]
  for(let i=0;i<8;i++)for(let j=0;j<35;j++){
    // Offset successive rows along the local normal. A vertical shift
    // would squash the cells together on the steep end of the channel.
    const u=-55+6.25*j+3.125*(i%2),dy=(i-3.5)*5.555
    const m=(slope(u-1)-slope(u+1))/2,d=dy/Math.hypot(1,m)
    if(u+m*d<start+3.35||u+m*d>end-3.35)continue
    const r=3.225+.09*Math.sin(i*3.77+j*13.11)
    part(g,dome,colors[(i<4?0:4)+(i+j*3)%4],u+m*d,slope(u)+mid+d,65.64,r,r,3.12)
  }
  for(const y of [low,high])ribbon(0xffd299,start,end,y,.92,69)
  ribbon(0xfffcf5,-17,54,6,2.31,69,true)
  ribbon(0xffeadc,65,122,-25,1.7,69,true)
}

export function sleeve(slope){
  const path=new Shape()
  for(let i=0;i<=12;i++){
    const x=start+(end-start)*i/12,y=slope(x)+low
    i?path.lineTo(x,y):path.moveTo(x,y)
  }
  for(let i=12;i>=0;i--){
    const x=start+(end-start)*i/12
    path.lineTo(x,slope(x)+high)
  }
  path.closePath()
  const film=new Mesh(new ExtrudeGeometry(path,{depth:3.44,bevelSegments:1,bevelSize:.86,bevelThickness:.74}),
    new MeshPhongMaterial({color:0xfff7ef,specular:0xe8f6ff,shininess:88,
      transparent:true,opacity:.102,depthWrite:false}))
  film.position.z=65.37
  film.name='Clear bead sleeve'
  return film
}
