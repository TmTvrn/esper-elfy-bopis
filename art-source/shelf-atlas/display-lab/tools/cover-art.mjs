// Private print utilities. A sheet is composed in sRGB and exported as
// one WebP. Clipped character windows never alter the Gallery source.
import {createRequire} from 'node:module'
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('@napi-rs/canvas')
export {createCanvas,loadImage}

export function drawing(c){
  const black='#12112b',paper='#fff5df',gold='#ffce51',aqua='#74faff'
  const tau=Math.PI*2
  function rect(x,y,w,h,color){
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  function polygon(color,...coords){
    c.fillStyle=color
    c.beginPath()
    c.moveTo(coords[0],coords[1])
    for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
    c.closePath()
    c.fill()
  }
  function disc(x,y,r,color){
    c.fillStyle=color
    c.beginPath()
    c.arc(x,y,r,0,tau)
    c.fill()
  }
  function star(x,y,r,n,color){
    const xy=[]
    for(let i=0;i<2*n;i++){
      const a=tau*i/(2*n),d=r*(i%2?.43:1)
      xy.push(x+Math.sin(a)*d,y-Math.cos(a)*d)
    }
    polygon(color,...xy)
  }
  function gradient(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }

  // Set the cap height and total width independently. Even the 46-pixel
  // folio spine has its own border, title, seal and platform tab.
  function type(text,x,y,w,h,color,font='sans',outline=null,stroke=4){
    c.save()
    c.font=(font==='speed'?'italic ':'')+'bold 90px "DejaVu '+(font==='serif'?'Serif':'Sans')+'"'
    c.textAlign='center'
    c.textBaseline='alphabetic'
    c.lineJoin='round'
    const m=c.measureText(text)
    const a=m.actualBoundingBoxAscent,b=m.actualBoundingBoxDescent
    c.translate(x,y)
    c.scale(w/(m.width+3),h/(a+b))
    if(outline){
      c.strokeStyle=outline
      c.lineWidth=stroke
      c.strokeText(text,0,(a-b)/2)
    }
    c.fillStyle=color
    c.fillText(text,0,(a-b)/2)
    c.restore()
  }
  function seal(x,y,r,imprint){
    c.save()
    c.translate(x,y)
    c.scale(r,r)
    if(imprint==='spell'){
      polygon(gold,-1,-.48,-.22,-.32,0,.06,.22,-.32,1,-.48,.8,.5,0,.84,-.8,.5)
      star(0,-.58,.44,4,paper)
      polygon('#96266c',0,0,.22,.24,0,.56,-.22,.24)
    }else if(imprint==='socket'){
      polygon('#ff5228',-.96,-.89,.42,-.89,.08,-.26,.96,-.26,-.24,.99,0,.17,-.92,.17)
      polygon(paper,-.83,-.62,-.22,-.62,-.48,-.23,-.94,-.23)
    }else{
      disc(0,0,.99,'#ff4797')
      star(0,0,.89,5,'#ffef53')
      disc(-.16,-.06,.08,black)
      disc(.16,-.06,.08,black)
    }
    c.restore()
  }

  // Build a clipping path around the connected neutral Gallery backdrop.
  // Internal silver, grey and white details stay inside the printed window.
  function galleryWindow(photo){
    const {width:w,height:h}=photo
    const scan=createCanvas(w,h).getContext('2d')
    scan.drawImage(photo,0,0)
    const {data}=scan.getImageData(0,0,w,h)
    const matte=new Uint8Array(w*h),queue=new Uint32Array(w*h)
    let read=0,write=0
    function offer(i){
      if(matte[i])return
      const j=i*4,r=data[j],g=data[j+1],b=data[j+2]
      if(Math.max(Math.abs(r-123),Math.abs(g-123),Math.abs(b-123))>17)return
      matte[i]=1
      queue[write++]=i
    }
    for(let x=0;x<w;x++){offer(x);offer(x+w*(h-1))}
    for(let y=0;y<h;y++){offer(w*y);offer(w*y+w-1)}
    while(read<write){
      const i=queue[read++]
      if(i%w)offer(i-1)
      if(i%w<w-1)offer(i+1)
      if(i>=w)offer(i-w)
      if(i<w*(h-1))offer(i+w)
    }
    if(write<w*h*.06||write>w*h*.96)throw Error('Unexpected Gallery background')
    const path=new Path2D()
    for(let y=0;y<h;y++){
      let start=-1
      for(let x=0;x<=w;x++){
        if(x<w&&!matte[y*w+x]){
          if(start<0)start=x
        }else if(start>=0){
          path.rect(start,y,x-start,1)
          start=-1
        }
      }
    }
    const decal=createCanvas(w,h),art=decal.getContext('2d')
    art.clip(path)
    art.drawImage(photo,0,0)
    return decal
  }
  function character(art,x,y,size,angle=0){
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.shadowColor='#110429db'
    c.shadowOffsetY=7
    c.shadowBlur=8
    c.drawImage(art,-size/2,-size/2,size,size)
    c.restore()
  }
  function stars(w,color){
    for(let j=0;j<36;j++)
      star((19+j*117.883)%w,44+(j*61.5)%288,j%5?2.3:6,4,color)
  }
  return {black,paper,gold,aqua,tau,rect,polygon,disc,star,gradient,type,seal,galleryWindow,character,stars}
}
