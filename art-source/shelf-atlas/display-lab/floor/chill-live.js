import {
  BufferGeometry,CatmullRomCurve3,CylinderGeometry,Float32BufferAttribute,Group,Mesh,
  MeshBasicMaterial,MeshPhongMaterial,OctahedronGeometry,SphereGeometry,SRGBColorSpace,
  TextureLoader,TorusGeometry,TubeGeometry,Vector3
} from 'three'
import {bake,part} from './wonder.js'
import chill,{cooler} from './chill-feature.js'

const {PI,sin,cos}=Math
const disk=new CylinderGeometry(1,1,1,20)
const bead=new SphereGeometry(1,10,6)
const silver=0xcad9e7

// Each package uses a subregion of its own illustrated shelf strip.
// One indexed surface per family keeps the whole cooler at two stock draws.
function wrappers(){
  const vertices=[],texels=[],colors=[],indices=[]
  function point(x,y,z,u,v,shade){
    vertices.push(x,y,z)
    texels.push(u/640,1-v/320)
    colors.push(shade,shade,shade)
  }
  function patch(w,h,draw){
    const start=vertices.length/3
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      draw(i/w,j)
      if(i===w||j===h)continue
      const p=start+j*(w+1)+i,q=p+w+1
      indices.push(p,p+1,q,q,p+1,q+1)
    }
  }
  function finish(vendor){
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
    geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
    geometry.setAttribute('uv',new Float32BufferAttribute(texels,2))
    geometry.setIndex(indices)
    const map=new TextureLoader().load(new URL('../prints/vendors/'+vendor+'.webp',import.meta.url).href)
    map.colorSpace=SRGBColorSpace
    map.anisotropy=4
    return new Mesh(geometry,new MeshBasicMaterial({vertexColors:true,map}))
  }
  return {point,patch,finish}
}

function tins(sheet,metal){
  const crops=[[171,64,46,264],[319,73,30,275],[470,64,46,264]]
  const profile=[[.005,.041],[.012,.048],[.167,.048],[.181,.041]]
  for(const y of [.8,1.053])for(let n=0;n<6;n++){
    const x=-.342+(n-2.5)*.104,z=.206
    const [u,w,top,bottom]=crops[Math.floor(n/2)]
    sheet.patch(28,3,(t,j)=>{
      const a=(t-.5)*2*PI,[h,r]=profile[j]
      sheet.point(x+r*sin(a),y+h,z+r*cos(a),u+w*sin(a)*r/.048,
        bottom-(bottom-top)*(h-.005)/.176,.69+.31*cos(a))
    })
    // Rolled lips, recessed top, drinking aperture and silver pull tab.
    for(const h of [.003,.182])part(metal,disk,silver,x,y+h,z,.043,.006,.043)
    part(metal,disk,0x7d8c9d,x,y+.185,z,.037,.002,.037)
    part(metal,disk,0x354867,x,y+.187,z+.019,.011,.002,.009)
    part(metal,disk,silver,x,y+.188,z-.002,.008,.003,.017)
  }
}

function packets(sheet){
  // A single loop around the bag pinches flat at both seals.
  const profile=[[0,.079,.002,256],[.014,.076,.018,237],[.074,.07,.044,167],
    [.144,.071,.039,80],[.19,.072,.022,37],[.203,.077,.003,23],[.215,.077,.002,10]]
  for(const y of [.8,1.053])for(let n=0;n<3;n++){
    const x=.342+(n-1)*.208,u=131+n*189
    sheet.patch(28,6,(t,j)=>{
      const a=(t-.5)*2*PI,[h,w,d,v]=profile[j]
      const bend=sin(a),fold=.0018*sin(28*bend+n+2*j)
      const out=Math.sign(cos(a))*Math.pow(Math.abs(cos(a)),.56)
      sheet.point(x+w*bend,y+h,.195+(d+fold)*out,u+1040*w*bend,v,
        .68+.3*cos(a)+21*fold)
    })
  }
}

function charms(){
  const gems=new Group(),puff=0xffc55b
  for(let j=-1;j<=1;j++){
    part(gems,disk,0xff50af,-.55,j*.031,0,.042,.013,.043).rotation.z=j===0?-.36:.36
  }
  const helix=[]
  for(let i=0;i<=48;i++){
    const t=i/48,a=5*PI*t
    helix.push(new Vector3(.04*cos(a),.103*(t-.5),.036*sin(a)))
  }
  part(gems,new TubeGeometry(new CatmullRomCurve3(helix),44,.009,6),0xffbf17,-.342,0,0)
  const jewel=new OctahedronGeometry()
  for(const a of [0,PI/2,PI,3*PI/2]){
    const b=a+.42
    part(gems,jewel,0x4dbbff,-.134+.029*sin(b),.029*cos(b),0,.025,.036,.027).rotation.z=-b
  }
  part(gems,new TorusGeometry(.04,.014,7,24),puff,.134,0,0)
  part(gems,new CylinderGeometry(.064,.064,.032,3).rotateX(PI/2).rotateZ(PI),puff,.342,.012,0)
  part(gems,new TorusGeometry(.041,.015,8,18,PI*1.37),puff,.55,0,0).rotation.z=.91
  for(let i=0;i<6;i++)for(const s of [-1,1])
    part(gems,bead,s<0?0x85fff7:0xffb0f9,(i-2.5)*.208+(i<3?-.03:.03)+s*.068,s*.031,0,.005)
  return gems
}

export default function coldShelf({scene,track,reduced}){
  const root=new Group()
  root.name='Star Post • Cold Snap'
  root.position.set(cooler.x,0,cooler.z)
  root.rotation.y=cooler.yaw
  const steel=new Group(),enamel=new MeshPhongMaterial({vertexColors:true,shininess:46})
  const installed=document.querySelector('meta[name="lab-vendors"]')?.content.split(',')??[]
  for(const [i,draw] of [tins,packets].entries()){
    const {vendor}=chill.prints[i]
    if(!installed.includes(vendor))continue
    const sheet=wrappers()
    draw(sheet,steel)
    root.add(sheet.finish(vendor))
  }
  if(steel.children.length)root.add(bake(steel,enamel))
  const samples=bake(charms(),enamel)
  samples.position.set(0,1.411,.203)
  root.add(samples)
  scene.add(root)
  track(root,16,.02)
  return time=>{
    if(reduced||!root.visible)return
    samples.position.y=1.411+.012*sin(time*2.56)
    samples.rotation.x=.27*sin(time*1.61)
  }
}
