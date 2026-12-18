// Each product has the same sealed edition upstairs and in the cubby.
// Every band is curved from an individual print. Measurements in mm.
import {CircleGeometry,MeshPhongMaterial,SRGBColorSpace,TextureLoader} from 'three'
import {glassMolds} from './scentbar-art.js'
import {group,line,bean,loop,rod,turn,scale,wrap,PI,sin,cos} from './treats-parts.js'
import {panels,panel,faces,width,height} from './jarbar-layout.js'
import {part} from './wonder.js'

export const teal=0x044c52,sea=0x087474,brass=0xd67d19,gold=0xffbc39
export const milk=0xfff0cd,plum=0x4b0a30,night=0x111d38,wood=0x732e0e
const jams=[0x250a5d,0x85cbfc,0xbd4018,0xdf3e04,0xef760c,0x8c390b]
export const jewels=[0x9c43ff,0xffb115,0xfe3582,0xf53018,0x00beaf,0xff5935]
export function jarsPress(){
  const surface=new MeshPhongMaterial({vertexColors:true,alphaTest:.32,shininess:54,specular:0x453329})
  if(typeof document!=='undefined'){
    const t=new TextureLoader().load(new URL('../prints/vendors/jarbar.webp',import.meta.url).href)
    t.colorSpace=SRGBColorSpace
    t.anisotropy=8
    surface.map=t
  }
  return glassMolds({width,height,cells:Object.values(panels)},surface)
}
export function roundel(g,name,r,x,y,z){
  const item=part(g,new CircleGeometry(r,32),0xffffff,x,y,z)
  item.panel=panel[name]
  return item
}
export function lip(g,c,r,h,t=6){
  return loop(g,c,0,h,0,r,t).rotation.x=PI/2
}
function clasp(g,r,h){
  for(const side of [-1,1]){
    const cord=line(g,0xf1c892,5,[[0,h+37,r-29],[side*.63*r,h+34,r*.57],
      [side*(r+6),h+14,0],[side*(r+6),h-8,0],[side*.59*r,h-9,r*.91],[side*28,h-17,r+6]])
    cord.chrome=true
    bean(g,brass,side*(r+6),h,0,11)
  }
  line(g,0xffdf8c,6,[[-31,h-10,r+7],[-36,h-29,r+17],[0,h-37,r+19],[36,h-29,r+17],[31,h-10,r+7]])
}
function knots(g,r,h){
  lip(g,0xe4ae69,r-9,h,9)
  for(let i=-1;i<2;i++){
    const p=i!==0?i:1
    const ribbon=group(g,0,h,r)
    if(!i)bean(ribbon,0xffdf85,0,1,4,17,11,11)
    else{
      line(ribbon,0xf2cf8a,5,[[0,2,0],[p*49,25,0],[p*53,6,2],[p*7,0,0],[p*27,-31,3]])
    }
  }
}
export function bottle(g,i){
  const r=[112,99,126,122,128,115][i],h=[232,264,169,181,217,221][i]
  const c=jams[i],cap=[0x171a32,0x1d2462,0xffae23,0xead5b2,0xeba434,wood][i]
  // A kicked foot and shoulder leave a clear view of each filling.
  turn(g,c,[[0,0],[r-17,0],[r-4,8],[r,21],[r,h-31],[r-5,h-19],[r-18,h-12],[r-18,h],[0,h]],24).glass=true
  lip(g,i===1?0xc4fbff:cap,r-5,11,5)
  const ratio=panels[faces[i]][3]/panels[faces[i]][2]
  const angle=i===5?1.69:i===3?1.56:i===2?1.48:1.88
  const mid=(h-6)/2
  if(i===3){
    // Two curled cut ends and a real red ribbon peep out below the label.
    for(let k=0;k<2;k++){
      const path=Array.from({length:11},(_,j)=>{
        const a=j*.31-1.55
        return [sin(a)*r,k?151+10*cos(5*a):23+7*sin(5*a),cos(a)*r]
      })
      line(g,k?0xe88114:0xffbf27,8,path,24)
    }
  }
  wrap(g,panel[faces[i]],r+3,mid,(r+3)*ratio*angle,angle)
  // Distinct lid silhouettes let the buyer tell jars apart from above.
  lip(g,0xffd683,r-14,h-3,5)
  rod(g,cap,0,h+14,0,r-6,32)
  lip(g,brass,r-7,h+26,4)
  if(i===0||i===1){
    knots(g,r,h-7)
    roundel(g,i?'yellow':'violet',r*.685,0,h+31,0).rotation.x=-PI/2
    if(i)for(let j=0;j<9;j++)rod(g,night,61*(j%3-1),h+31.5,-44+44*Math.floor(j/3),6,1.5)
  }else if(i===2){
    for(let j=0;j<28;j++){
      const a=j*PI/14
      rod(g,gold,(r-6)*sin(a),h+14,(r-6)*cos(a),4,23)
    }
    roundel(g,'chip',82,0,h+31,0).rotation.x=-PI/2
  }else if(i===3){
    rod(g,0xffdec0,0,h+32,0,97,5)
    roundel(g,'flame',80,0,h+35,0).rotation.x=-PI/2
  }else if(i===4){
    clasp(g,r,h)
    roundel(g,'sun',92,0,h+33,0).rotation.x=-PI/2
  }else{
    for(const [r,h0] of [[104,3],[105,16],[104,28]])lip(g,0xb96620,r,h+h0,3)
    roundel(g,'wood',102,0,h+31,0).rotation.x=-PI/2
  }
}
export function pack(p,i){
  const body=group()
  bottle(body,i)
  return {body:scale(body),positions:p.positions}
}
