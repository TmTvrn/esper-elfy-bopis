// The miniature transit map is a printed acetate under the dial. Reuse the
// plate at each detent and repaint the little screen only during a turn.
import {CanvasTexture,Mesh,MeshBasicMaterial,Shape,ShapeGeometry,SRGBColorSpace} from 'three'

export const eyeX=63,eyeY=277
const w=444,h=182,center=125
const originX=w/2+eyeX,originY=h/2+center-eyeY
const platforms=[[76,107],[190,110],[275,101],[372,112]]
export const stops=platforms.map(([x,y])=>Math.atan2(x-originX,y-originY))

function surface(){
  const image=document.createElement('canvas')
  image.width=2*w
  image.height=2*h
  const c=image.getContext('2d')
  c.scale(2,2)
  return c
}
function transit(){
  const c=surface(),night=c.createLinearGradient(0,0,0,h)
  night.addColorStop(0,'#320940')
  night.addColorStop(1,'#0c031e')
  c.fillStyle=night
  c.fillRect(0,0,w,h)
  function line(path,width,color){
    c.lineWidth=width
    c.strokeStyle=color
    c.stroke(path)
  }
  function dot(x,y,r,color){
    c.fillStyle=color
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fill()
  }
  for(const [x,y,n] of [[48,49,3],[157,91,2],[269,38,3],[386,65,3]]){
    c.fillStyle='#49105f'
    c.fillRect(x-5,0,10,h)
    c.fillStyle='#8d34a9'
    c.fillRect(x-5,0,1.5,h)
    for(let i=0;i<n;i++){
      const cy=y+53*i
      const platform=new Path2D()
      platform.ellipse(x,cy,52-i*5,10,0,0,Math.PI*2)
      c.fillStyle='#31083d'
      c.fill(platform)
      line(platform,1.3,'#9b48b4')
      dot(x+21,cy+9,4,'#72247d')
      dot(x+21,cy+9,2,'#ffdffe')
    }
  }
  const rail=new Path2D('M-12 67 C107 87 16 4 115 16 C190 24 139 66 229 91 S464 124 401 33 S265 64 339 121 C420 181 229 178 177 146 S39 124 35 203')
  line(rail,6,'#9532a6')
  line(rail,3.5,'#2a0d40')
  for(const [x,y] of platforms)dot(x,y,6,'#d97cfc')
  for(const [x,y,angle] of [[329,103,.09],[94,17,-.12],[169,60,.64]]){
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.fillStyle='#9524ab'
    c.fillRect(-13,-11,26,9)
    c.fillStyle='#2c0341'
    for(const j of [-1,0,1])c.fillRect(8*j-2,-9,4,4)
    c.restore()
  }
  return c.canvas
}

function wisp(c,x,y){
  c.save()
  c.translate(x,y)
  c.rotate(-.177)
  const body=new Path2D('M-68 48 Q-52 3 -19 26 C-6 34 5 20 -19 14 C-52 6 -34 -19 -6 -18 C9 -17 4 -44 30 -41 C55 -35 32 -4 13 1 Q6 4 2 9 C23 27 3 45 -18 35 Q-46 23 -68 48 Z')
  c.shadowColor='#d8ff4d'
  c.shadowBlur=18
  c.fillStyle='#f8ffd5'
  c.fill(body)
  c.shadowBlur=0
  c.fillStyle='#9cf329'
  c.fill(new Path2D('M-16 13 Q-41 -6 -3 -8 Q15 -9 19 -23 C5 5 -21 -3 -16 13 Z M-55 39 Q-36 19 -19 29 Q11 45 5 16 Q17 44 -15 35 Q-36 24 -55 39 Z'))
  c.fillStyle='#2c2343'
  for(const [a,b,r] of [[16,-23,3.1],[25,-26,3.2],[32,-23,2.4]]){
    c.beginPath()
    c.ellipse(a,b,r,r*2.2,.56,0,Math.PI*2)
    c.fill()
  }
  c.restore()
}

export function nightMap(parent){
  if(typeof document==='undefined')return ()=>{}
  const plate=transit(),c=surface(),map=new CanvasTexture(c.canvas)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  const glass=new Shape()
  const a=w/2,b=h/2,r=24
  glass.moveTo(-a+r,-b)
  glass.lineTo(a-r,-b)
  glass.quadraticCurveTo(a,-b,a,-b+r)
  glass.lineTo(a,b-r)
  glass.quadraticCurveTo(a,b,a-r,b)
  glass.lineTo(-a+r,b)
  glass.quadraticCurveTo(-a,b,-a,b-r)
  glass.lineTo(-a,-b+r)
  glass.quadraticCurveTo(-a,-b,-a+r,-b)
  const plateFace=new ShapeGeometry(glass,6)
  const {position,uv}=plateFace.attributes
  for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/w+.5,position.getY(i)/h+.5)
  const m=new Mesh(plateFace,new MeshBasicMaterial({map}))
  m.position.set(0,center,1544)
  parent.add(m)
  let previous,where
  return (angle,hidden)=>{
    if(angle===previous&&hidden===where)return
    previous=angle
    where=hidden
    c.drawImage(plate,0,0,w,h)
    c.save()
    c.beginPath()
    c.moveTo(originX,originY)
    for(const r of [angle-.211,angle+.211])
      c.lineTo(originX+470*Math.sin(r),originY+470*Math.cos(r))
    c.closePath()
    c.clip()
    c.fillStyle='#b5ff2b'
    c.fillRect(0,0,w,h)
    c.globalCompositeOperation='luminosity'
    c.drawImage(plate,0,0,w,h)
    c.globalCompositeOperation='source-over'
    const glow=c.createLinearGradient(0,0,0,h)
    glow.addColorStop(0,'#deff28ed')
    glow.addColorStop(.56,'#9dea2c77')
    glow.addColorStop(1,'#caff482a')
    c.fillStyle=glow
    c.fillRect(0,0,w,h)
    c.strokeStyle='#e1ff70'
    c.lineWidth=3
    c.stroke()
    const [x,y]=platforms[hidden]
    wisp(c,x-14-18*Math.tan(stops[hidden]),y+11)
    c.restore()
    map.needsUpdate=true
  }
}
