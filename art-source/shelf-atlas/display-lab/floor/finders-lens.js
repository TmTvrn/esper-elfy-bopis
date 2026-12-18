// Artwork is a physical 2:1 strip. Keep picking, lens, prize ring and
// keyboard aim in those same coordinates even when the book resizes.
import {width,height} from './finders-pages.js'

const clamp=(x,min,max)=>Math.max(min,Math.min(x,max))
const point=(x,y)=>[clamp(x,0,width),clamp(y,0,height)]
const arc=Math.PI*2

export function reader(canvas,{select,cue,changed}){
  const c=canvas.getContext('2d',{alpha:false})
  let page,picture=null,stamp,where=[width/2,height/2],touch=null
  let held=null,over=false,keys=false,hint=false,won=false,big=false,drag=false
  const pen=(x,y,r,color,line=0)=>{
    c.beginPath()
    c.arc(x,y,r,0,arc)
    if(line){c.strokeStyle=color;c.lineWidth=line;c.stroke()}
    else{c.fillStyle=color;c.fill()}
  }
  const stroke=(x,y,a,b,color,line)=>{
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(a,b)
    c.strokeStyle=color
    c.lineWidth=line
    c.stroke()
  }
  const unit=()=>width/Math.max(1,canvas.getBoundingClientRect().width)
  function paint(){
    c.setTransform(canvas.width/width,0,0,canvas.height/height,0,0)
    c.fillStyle='#21122c'
    c.fillRect(0,0,width,height)
    if(!picture)return
    c.drawImage(picture,0,0,width,height)
    const [cx,cy,w,h]=page.rect
    const pixel=clamp(unit(),1,3)
    if(won||hint){
      const r=won?Math.max(w,h)*.61+13:125
      c.save()
      if(!won){
        c.fillStyle='#0d07187d'
        c.beginPath()
        c.rect(0,0,width,height)
        c.arc(cx,cy,r,0,arc)
        c.fill('evenodd')
        c.setLineDash([11,12])
      }
      pen(cx,cy,r,'#371e31',6*pixel)
      pen(cx,cy,r,won?'#90ffdb':'#ffda8d',2.75*pixel)
      c.restore()
    }
    if(won||(!over&&!keys&&held===null))return
    const [x,y]=where
    const radius=big?Math.min(174,93*pixel):Math.min(114,60*pixel)
    let ax=x,ay=y
    const show=big||touch||keys
    if(touch){
      const off=radius+36*pixel
      ay=y-off>radius?y-off:y+off
      ay=clamp(ay,radius+10,height-radius-10)
      ax=clamp(x,radius+11,width-radius-11)
      if(Math.hypot(ax-x,ay-y)<radius+12)
        ax=x<width/2?x+radius+40:x-radius-40
      stroke(x,y,ax,ay,'#23152a',7*pixel)
      stroke(x,y,ax,ay,'#fcd794',3*pixel)
    }
    if(show){
      c.save()
      c.beginPath()
      c.arc(ax,ay,radius,0,arc)
      c.clip()
      c.fillStyle='#231932'
      c.fillRect(ax-radius,ay-radius,radius*2,radius*2)
      const zoom=big?2.65:1.95
      c.drawImage(picture,ax-x*zoom,ay-y*zoom,width*zoom,height*zoom)
      c.restore()
      pen(ax,ay,radius,'#352130',9*pixel)
      pen(ax,ay,radius,'#ffd780',5*pixel)
      pen(ax,ay,radius-3*pixel,'#846140',1.8*pixel)
      if(!touch){
        const right=ax<width*.83,down=ay<height*.77,dx=right?1:-1,dy=down?1:-1
        const a=radius*.72,b=a+pixel*29
        c.lineCap='round'
        stroke(ax+dx*a,ay+dy*a,ax+dx*b,ay+dy*b,'#4a273e',21*pixel)
        stroke(ax+dx*a,ay+dy*a,ax+dx*b,ay+dy*b,'#f7c475',15*pixel)
      }
    }
    for(const [px,py] of touch?[[x,y],[ax,ay]]:[[x,y]]){
      pen(px,py,11*pixel,'#371d37',4*pixel)
      pen(px,py,11*pixel,'#fff5d8',1.6*pixel)
      pen(px,py,1.65*pixel,'#fff8de')
    }
  }
  function draw(){
    if(!stamp)stamp=requestAnimationFrame(()=>{stamp=0;paint()})
  }
  function setAim(ev){
    const rect=canvas.getBoundingClientRect()
    where=point((ev.clientX-rect.left)*width/rect.width,(ev.clientY-rect.top)*height/rect.height)
    draw()
  }
  canvas.onpointerdown=e=>{
    if(held!==null||won||!picture||e.button!==0)return
    keys=false
    touch=e.pointerType!=='mouse'
    drag=false
    held=e.pointerId
    canvas.setPointerCapture(held)
    setAim(e)
  }
  canvas.onpointermove=e=>{
    if(held!==null&&held!==e.pointerId)return
    if(e.pointerType!=='mouse'&&held===null)return
    over=e.pointerType==='mouse'
    keys=false
    if(held!==null)drag=true
    setAim(e)
  }
  canvas.onpointerleave=()=>{over=false;draw()}
  canvas.onlostpointercapture=canvas.onpointercancel=()=>{held=touch=null;draw()}
  canvas.onpointerup=e=>{
    if(held!==e.pointerId||won)return
    const b=canvas.getBoundingClientRect()
    if(!drag||!touch)setAim(e)
    const valid=e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom
    held=touch=null
    if(valid)select(...where,canvas.clientWidth)
    draw()
  }
  canvas.onkeydown=e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return
    const step=e.shiftKey?85:31
    const moves={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}
    if(e.code in moves){
      keys=true
      const [dx,dy]=moves[e.code]
      where=point(where[0]+dx,where[1]+dy)
      changed(...where)
    }else if(e.code==='Enter'||e.code==='Space'){
      if(picture&&!e.repeat)select(...where,canvas.clientWidth)
    }else if(e.code==='Home'){keys=true;where=[width/2,height/2]}
    else if(e.key.toLowerCase()==='h')cue()
    else return
    e.preventDefault()
    draw()
  }
  canvas.onfocus=()=>{if(canvas.matches(':focus-visible')){keys=true;draw()}}
  canvas.onblur=()=>{keys=false;draw()}
  return {
    page(p,image){
      picture=image
      page=p
      where=[width/2,height/2]
      touch=held=null
      won=hint=over=keys=false
      draw()
    },
    solved(){won=true;draw()},
    hint(v){hint=v;draw()},
    zoom(v){big=v;draw()},
    dispose(){cancelAnimationFrame(stamp)}
  }
}
