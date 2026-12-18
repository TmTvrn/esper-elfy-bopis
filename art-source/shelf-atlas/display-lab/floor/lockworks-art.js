import {
  BufferGeometry,CanvasTexture,Float32BufferAttribute,MeshBasicMaterial,SRGBColorSpace
} from 'three'
import {kits,rooms} from './lockworks-feature.js'

const width=2048,height=1152
const cover=i=>[8+i*408,8,392,i<3?392:431]
const labels=[[8,449,442,131],[455,449,497,220],[962,449,360,144]]
const worlds=[[8,670,305,305],[321,670,305,305]]
const digit=(side,n)=>[648+n*171,683+side*145,161,133]
const action=(i,buy)=>[1340,449+(i*2+(buy?1:0))*105,692,93]
export const editions=[
  ['studies__matts-latch-hideout','face'],
  ['studies__matts-latch-hideout','face-2'],
  ['retail__sector-13-puzzle-vault','face'],
  ['toys__renewal-portal','face'],
  ['studies__fort-collins-turn-gate','face']
]

export function printRun(embedded,onReady){
  const art=new MeshBasicMaterial({alphaTest:.5})
  if(typeof document==='undefined')return art
  const plate=document.createElement('canvas')
  plate.width=width
  plate.height=height
  const c=plate.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  function type(rect,text,size,fg='#fff4db',bg='#181626'){
    const [x,y,w,h]=rect
    if(bg){c.fillStyle=bg;c.fillRect(...rect)}
    c.font='900 '+size+'px system-ui, sans-serif'
    c.fillStyle=fg
    c.fillText(text,x+w*.5,y+h*.48,w-9)
  }
  for(const [i,kit] of kits.entries()){
    const name=['LATCH','SECTOR','RENEWAL'][i]
    type(labels[i],name,118)
    type(action(i,true),name+'   $'+kit.price,82,'#fff1cf',null)
    type(action(i,false),['SLIDE','DIAL 13','TURN'][i],88,'#ffde59',null)
  }
  for(let i=0;i<5;i++)type(cover(i),kits[i<2?0:i===2?1:2].name,60)
  for(let i=0;i<2;i++){
    type(worlds[i],i?'✧':'✦',192,'#21efe1',i?'#437669':'#422776')
    for(let j=0;j<4;j++)type(digit(i,j),String(j),128,i?'#ffcd22':'#ff8937','#241e25')
  }
  art.map=new CanvasTexture(plate)
  art.map.colorSpace=SRGBColorSpace
  art.map.anisotropy=4
  const jobs=editions.map(([key,kind],i)=>{
    const img=new Image()
    img.src=embedded?.[i]??new URL('../studies/claude/vendor-production/derivatives/game/faces/'+key+'/'+kind+'-512.webp',import.meta.url).href
    return img.decode().then(()=>{
      const rect=cover(i),[x,y,w,h]=rect
      c.fillStyle='#100f1f'
      c.fillRect(...rect)
      if(i<2){
        c.drawImage(img,...rect)
        if(i===0)c.drawImage(img,99,354,331,104,...labels[0])
      }else if(i===2){
        c.drawImage(img,0,45,512,417,x,y+36,w,320)
        c.drawImage(img,0,56,512,226,...labels[1])
        c.fillStyle='#f8b134'
        for(const v of [y+8,y+h-30])for(let j=0;j<13;j++){
          c.beginPath()
          c.moveTo(x+j*29,v+22)
          c.lineTo(x+j*29+14,v+22)
          c.lineTo(x+j*29+29,v)
          c.lineTo(x+j*29+15,v)
          c.fill()
        }
      }else if(i===3){
        c.drawImage(img,23,0,463,512,...rect)
        c.drawImage(img,65,386,285,113,...labels[2])
        c.drawImage(img,151,123,202,202,...worlds[0])
      }else{
        c.drawImage(img,0,1,512,505,x,y+21,w,w*505/512)
        c.drawImage(img,119,109,269,269,...worlds[1])
      }
    },()=>{}) // A selective checkout keeps legible type on each working part.
  })
  Promise.all(jobs).then(()=>{art.map.needsUpdate=true;onReady?.()})
  return art
}

function batch(){
  const xyz=[],uv=[],index=[]
  function grid([x,y,w,h],point,nx=1,ny=1){
    for(let i=0;i<=ny;i++)for(let j=0;j<=nx;j++){
      const u=j/nx,v=i/ny,[px,py,pz,a=u,b=v]=point(u,v)
      const k=xyz.length/3
      xyz.push(px,py,pz)
      uv.push((x+w*a)/width,1-(y+(1-b)*h)/height)
      if(i&&j)index.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)
    }
  }
  function label(rect,x,y,z,w,h){
    grid(rect,(u,v)=>[x+w*(u-.5),y+h*(v-.5),z])
  }
  function finish(){
    const g=new BufferGeometry()
    g.setIndex(index)
    g.setAttribute('position',new Float32BufferAttribute(xyz,3))
    g.setAttribute('uv',new Float32BufferAttribute(uv,2))
    return g
  }
  return {grid,label,finish}
}

export function ticket(i){
  const g=batch()
  g.label(cover(i),0,i<3?150:165,0,296,i<3?296:326)
  return g.finish()
}
export function rail(){
  const g=batch()
  for(const [i,item] of kits.entries()){
    g.label(action(i,true),item.u*1000,-34,1642,291,50)
    g.label(action(i,false),Object.values(rooms)[i],-34,1642,230,46)
  }
  return g.finish()
}
export function badge(i,x,y,z,w){
  const g=batch(),r=labels[i]
  g.label(r,x,y,z,w,w*r[3]/r[2])
  return g.finish()
}

// The two halves of the Renewal drum hold two complete horizons.
// Project the art onto the curved wall in frontal view, keeping the
// circular landscapes round instead of stretching the rims sideways.
export function horizon(){
  const g=batch()
  for(const [i,rect] of worlds.entries())g.grid(rect,(u,v)=>{
    const a=Math.PI*(u-.5)
    return [83*Math.sin(a)*(i?-1:1),166*(v-.5),83*Math.cos(a)*(i?-1:1),.5+.5*Math.sin(a),v]
  },32)
  return g.finish()
}

export function codeWheel(side){
  const g=batch()
  for(let j=0;j<4;j++)g.grid(digit(side,j),(u,v)=>{
    const a=(v-.5+j)*Math.PI/2
    return [(u-.5)*52,31*Math.sin(a),31*Math.cos(a)]
  },1,12)
  return g.finish()
}
