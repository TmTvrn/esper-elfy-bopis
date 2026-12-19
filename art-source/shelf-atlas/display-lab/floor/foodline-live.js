import {riotPaper} from './counter-paper.js'
import {
  Group,Mesh,MeshBasicMaterial,MeshPhongMaterial,PlaneGeometry,SRGBColorSpace,TextureLoader
} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {bake} from './wonder.js'
import {pantryPrints,stockPantry} from './pantry.js'
import {PI,sin,group,block,rod,scale,bean,gold,ink,brass,custard,finish} from './treats-parts.js'
import {bigStack,paintMeal,packedDish,season,tumbler} from './foodline-meals.js'
import foodline,{bank,board,buttons,meals,stamps,stand,till} from './foodline-feature.js'

function stampSheet(){
  const stock=new MeshBasicMaterial({alphaTest:.37,visible:false})
  if(typeof document==='undefined')return stock
  new TextureLoader().load(new URL('../prints/vendors/foodline.webp',import.meta.url).href,t=>{
    t.anisotropy=8
    t.colorSpace=SRGBColorSpace
    stock.map=t
    stock.visible=true
    stock.needsUpdate=true
  },undefined,()=>{})
  return stock
}
// The A-frame lives beside the queue. The two faces follow the actual
// tilted legs so the drink can be read from either end of the balcony.
function menuBoards(root,paint,stock){
  const parts=group(),planes=[]
  const art=(id,w,x,y,z,a=0,b=0)=>{
    const section=new PlaneGeometry(w,w)
    const [,,U,V,r]=stamps[id]
    const uv=section.attributes.uv
    for(let j=0;j<uv.count;j++){
      uv.setXY(j,(U+1+uv.getX(j)*(r-2))/2048,1-(V+r-1-uv.getY(j)*(r-2))/1024)
    }
    planes.push(section.rotateX(a).rotateY(b).translate(x,y,z))
  }
  const {x,z,tilt}=board
  for(const sign of [-1,1]){
    const aFrame=group(parts,x,1.382,z)
    aFrame.rotation.set(-tilt,sign===1?0:PI,0,'YXZ')
    const hinge=.56
    for(const k of [-1,1]){
      block(aFrame,brass,k*.265,-.706,0,.039,1.416,.045)
      block(aFrame,ink,k*.265,-1.365,0,.046,.082,.049)
    }
    block(aFrame,ink,0,-hinge,0,.576,.823,.034)
    block(aFrame,0xf676ac,0,-hinge,.019,.55,.69,.013)
    for(const k of [-1,1])block(aFrame,custard,0,-hinge+k*.272,.024,.539,.017,.014)
    const front=.027
    art('board',.529,x,1.382-hinge*Math.cos(tilt)+front*sin(tilt),
      z+sign*(hinge*sin(tilt)+front*Math.cos(tilt)),-tilt,sign===1?0:PI)
    for(const k of [-1,1])bean(aFrame,gold,k*.218,-.188,.024,.019)
  }
  rod(parts,brass,x,1.39,z,.031,.591).rotation.z=PI/2
  for(const k of [-1,1])block(parts,ink,x+.265*k,.287,z,.021,.02,.482)
  art('menu',1.75,-.595,2.557,.44)
  art('side',1.074,1.025,2.603,.446)
  // Two little signboards on the queue side of the cabinets, visible
  // well before a visitor faces the counter.
  const posts=[[-1.647,2.817,'sprout',.88],[1.745,2.569,'melt',.753]]
  for(const [u,h,id,r] of posts){
    const banner=group(parts,u,h,.951)
    banner.rotation.y=-PI/2
    block(banner,ink,0,0,0,r+.034,r*.916,.057)
    for(const side of [-1,1]){
      block(banner,id==='sprout'?0xe33583:0x92e6e6,0,0,.031*side,r,r*.837,.016)
      block(banner,ink,0,0,.041*side,r-.031,r*.801,.006)
      art(id,r*.886,u-.047*side,h,.951,0,-side*PI/2)
    }
    for(const s of [-1,1]){
      rod(parts,gold,u,h+s*r*.603,.935,.017,r+.059).rotation.x=PI/2
      block(banner,brass,0,s*r*.487,0,.037,.24,.035)
    }
  }
  const menus=new Mesh(mergeGeometries(planes),stock)
  menus.name='Sprout Riot • the menus and hanging signs'
  root.add(bake(parts,paint),menus)
}
function seasoning(c,m,index){
  if(index<meals.length){paintMeal(c,m,index);return}
  c.fillStyle='#281712'
  c.fillRect(0,0,384,300)
  c.strokeStyle='#efb24a'
  c.lineWidth=9
  c.strokeRect(11,11,362,278)
  c.lineWidth=4
  c.beginPath()
  c.arc(192,113,86,Math.PI,2*Math.PI)
  c.stroke()
  c.fillStyle='#69732e'
  c.fillRect(18,208,348,65)
  c.fillStyle='#d43c25'
  c.fill(new Path2D('M193 120Q120 106 180 56Q171 98 193 120 M201 119Q189 72 232 80Q247 109 201 119'))
  c.stroke(new Path2D('M193 101Q177 73 203 66Q222 58 205 46'))
  c.fillStyle='#281712'
  c.beginPath()
  c.arc(221,97,8,0,2*PI)
  c.fill()
  c.fillStyle='#ffd486'
  c.font='900 77px serif'
  c.textAlign='center'
  c.fillText('CINDERPIP',192,188,337)
  c.fillStyle='#fff0bb'
  c.font='bold 43px serif'
  c.fillText('HOUSE SPICE',192,254,286)
}
const tones=[
  [[0,.02,.15,.14,900],[4,.29,.17,.16,1250],[7,.56,.22,.15,1450],[11,.84,.43,.19,1760]],
  [[16,0,.07,.14,1800],[14,.12,.08,.09,1800],[11,.42,.28,.15,1600]],
  [[14,.05,.08,.12,2350],[17,.27,.08,.12,2350],[22,.51,.1,.12,2350],[17,.76,.14,.12,2350],[26,1,.28,.11,2100]]
]
export default function foodlineLive({scene,track,bus,shop,reduced,cameras,art=stampSheet()}){
  const paint=new MeshPhongMaterial({vertexColors:true,shininess:42,specular:0x57445e})
  const root=new Group()
  root.position.set(stand.x,stand.y,stand.z)
  root.name='Sprout Riot • Counter service'
  menuBoards(root,paint,art)
  root.add(riotPaper())
  let now=0
  const slots=[...bank.slots,till]
  const press=pantryPrints([...meals,null],seasoning)
  const demos=[bigStack,season,tumbler].map((build,i)=>{
    const {label,key,u,w,h,height}=buttons[i]
    const mount=scale(group(root,u,.996,.998)),base=group()
    mount.name='Try • '+key
    const pose=build((g,name,x,y,z)=>{
      const o=bake(g,paint)
      o.name=name
      o.position.set(x,y,z)
      mount.add(o)
      return o
    },base)
    mount.add(finish(press,base,'Pedestal • '+key))
    let cue=-10,raised=false
    const slot={label,u,w,h,height,demo(){
      if(!reduced&&now-cue<1.22)return
      raised=!raised
      cue=now
      slot.label=raised?['Close the plant burger','Twist the tin back','Shake Jelly Milk again'][i]:label
      bus?.emit('sound',tones[i])
      show(reduced?2:0)
    }}
    slots.push(slot)
    function show(age){
      const t=Math.min(1,Math.max(0,age/1.16))
      if(key==='shake'){
        pose(reduced&&raised?1:t)
        if(reduced)mount.getObjectByName('Jelly Milk • ruby tumbler').rotation.y=raised?.9:0
      }else pose(raised?t:1-t)
    }
    pose(cameras?.fixed?[1,1,.314][i]:i===2?1:0)
    return t=>{
      if(cue<0)return
      show(t-cue)
      if(t-cue>=1.2)cue=-10
    }
  })
  stockPantry(root,shop,{...bank,slots},meals,press,packedDish,foodline.stop)
  scene.add(root)
  track(root,18,.13)
  return t=>{
    now=t
    if(!root.visible||reduced)return
    for(const animate of demos)animate(t)
  }
}
