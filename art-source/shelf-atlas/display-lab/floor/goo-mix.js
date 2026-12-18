// The pressure hoses feed a pleated sheet of gel. Its thicker seams
// meet the tank uprights at both ends, leaving the full aisle open.
import {
  BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Group,
  MeshPhongMaterial,SphereGeometry,TorusGeometry
} from 'three'
import {part,bake,strut} from './wonder.js'
import {labTanks,mixSite} from './goo-shelf.js'
import {sealedLids} from './finish-slime.js'
import {lagoonPulls} from './finish-chrome.js'
import {lagoonChart} from './lagoon-chart.js'
import {estuary} from './enamel-estuary.js'

const {PI,sin,cos,abs}=Math
const mint=0x48ffbb,acid=0xcdfb21,ice=0xd3fff3
const ink=0x231545,pink=0xfa318b,teal=0x038b8b
const bead=new SphereGeometry(1,10,7)
const ring=new TorusGeometry(1,.075,6,32)
const drop=(g,c,u,y,v,r,h=r,d=r)=>part(g,bead,c,u,y,v,r,h,d)
const blends=[0xfb409e,0xffba41,acid,mint,0x59acf9]

// Ripple across the width and then roll the free edge back under
// itself. Both the silk highlights and the hanging drops use this seam.
function fold(u,t){
  const roll=PI*t
  const wave=sin(u*6.12+.6*cos(roll))
  const edge=(abs(u)/3)**7
  // Arch over the right-hand address plate so that the last blue
  // blister stays above the 31 even at the cart's steeper view angle.
  const crest=.485*Math.exp(-(((u-1.95)/.72)**2))
  const y=3.67+crest+.158*cos(u*1.71)+.09*wave-.883*edge
    +.336*sin(roll)-.078*t
  const z=.162+.933*sin(roll*.64)+.091*wave*t
  return [u,y,z]
}

function sheet(){
  const geometry=new BufferGeometry()
  const pos=[],tint=[],index=[],tone=new Color()
  const steps=72,depth=12
  for(let i=0;i<=steps;i++){
    const u=6*i/steps-3
    for(let j=0;j<=depth;j++){
      const t=j/depth
      pos.push(...fold(u,t))
      tone.setHSL(.356+.139*sin(u*2.12+1.32*t),.95,
        .342+.15*cos(u*6.12+.71*t)+.127*t)
      tint.push(...tone.toArray())
      if(i&&j){
        const k=i*(depth+1)+j,p=k-depth-1
        index.push(p-1,p,k,k,k-1,p-1)
      }
    }
  }
  geometry.setIndex(index)
  geometry.setAttribute('position',new Float32BufferAttribute(pos,3))
  geometry.setAttribute('color',new Float32BufferAttribute(tint,3))
  geometry.computeVertexNormals()
  return geometry
}

function canopy(frame,gel){
  part(gel,sheet(),null,0,0,0)
  for(const s of [-1,1]){
    const u=s*2.934
    const a=[u,2.445,.256],b=fold(u,0)
    strut(frame,[u,2.445,.024],a,.05,teal)
    drop(frame,teal,...a,.052)
    strut(frame,a,b,.05,teal)
    for(const y of [2.53,2.619])drop(frame,mint,u,y,.249,.085,.026)
    for(const k of [1,2,3]){
      const x=s*(2.628+.101*k)
      const [X,y,z]=fold(x,1)
      const h=[0,.129,.348,.194][k]
      drop(gel,mint,X,y-h*.43,z,.086,h*.83,.072)
      drop(frame,acid,X,y-h,z,.057,.077)
      drop(frame,ice,X-.022,y-h+.023,z+.056,.012,.021)
    }
  }
  for(const t of [.2,.76,1]){
    let prev
    for(let i=0;i<=54;i++){
      const p=fold(i/9-3,t)
      if(i)strut(frame,prev,p,t===1?.027:.013,t===1?mint:t<.5?pink:ice)
      prev=p
    }
  }
  for(let i=0;i<35;i++){
    const [x,y,z]=fold((i-17)*.15,.66+.13*cos(i*3))
    const r=.024+.026*(1+sin(17*i))
    drop(frame,i%3===0?ice:acid,x,y,z+.02,r)
  }
  // Little mixing blisters hang over the five specimen tanks.
  for(const [i,u] of labTanks.entries()){
    const [,y,z]=fold(u,1)
    drop(gel,blends[i],u,y-.071,z,.138,.176,.123)
    drop(frame,blends[i],u,y-.112,z,.084,.092)
    drop(frame,ice,u-.039,y-.071,z+.087,.021,.033)
    drop(frame,ink,u,1.554,.403,.098,.052,.014)
    drop(frame,blends[i],u,1.554,.42,.079,.037,.011)
  }
}

export function gooMix({scene,track,player,reduced,shop,bus}){
  const root=new Group()
  root.name='Goo Crew • mixing canopy'
  root.position.set(mixSite.x,0,mixSite.z)
  const caps=sealedLids(root)
  const tabs=lagoonPulls(root)
  const tin=lagoonChart(root,shop,bus,reduced)
  root.updateMatrixWorld(true)
  track(caps,6,.03)
  track(tabs,6,.01)
  track(tin.root,6,.11)
  const frame=new Group(),gel=new Group()
  canopy(frame,gel)
  estuary(root,frame,fold)
  const glossy=new MeshPhongMaterial({vertexColors:true,shininess:56,specular:0x355645})
  const glaze=new MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.68,
    side:DoubleSide,depthWrite:false,shininess:80,specular:0x86cabe,flatShading:true})
  root.add(bake(frame,glossy),bake(gel,glaze))
  const active=new Group()
  part(active,ring,ice,0,1.194,.109,.27,.27,.27)
  drop(active,ice,0,1.554,.439,.072,.027,.012)
  const light=bake(active,glossy)
  const heart=new Group()
  drop(heart,ice,0,0,0,.058,.068,.042)
  const pulse=bake(heart,glossy)
  root.add(light,pulse)
  scene.add(root)
  // Walking along the counter pairs the illuminated drop with the
  // matching specimen. Without a visitor it displays all five in turn.
  function choose(i,t){
    const u=labTanks[i]
    const [,y,z]=fold(u,1)
    light.position.x=u
    pulse.position.set(u,y-.135+.026*sin(t*5),z+.068)
    pulse.scale.setScalar(.94+.13*cos(t*5))
  }
  choose(2,0)
  track(root,22)
  return t=>{
    tin.tick(t)
    if(reduced||!root.visible)return
    const dx=player.x-mixSite.x,dz=player.z-mixSite.z
    const near=abs(dx-.5)<1.9&&dz>.6&&dz<3.8&&player.y<.6
    const step=Math.round((dx-labTanks[0])/(labTanks[1]-labTanks[0]))
    choose(near?Math.min(4,Math.max(0,step)):Math.floor(t/1.8)%5,t)
  }
}
