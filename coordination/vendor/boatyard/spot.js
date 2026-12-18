import * as T from 'three'
import {openCarton} from './product.js'
import {lagoon} from './lagoon.js'
import {seconds,storyboard,target} from './spot-times.mjs'

const $=id=>document.getElementById(id)
const still=document.body.hasAttribute('data-movie')
const canvas=$('frame'),ctx=canvas.getContext('2d',{alpha:false})
const art=JSON.parse($('art').textContent),mark=$('wordmark')
const {sin,cos,PI}=Math,W=1440,H=900
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(W,H,false)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1.6,.01,12)
const key=new T.DirectionalLight(0xfff3e1,1.93)
key.position.set(-1.5,3.8,2)
const rim=new T.DirectionalLight(0xa8fbff,1.36)
rim.position.set(1.7,1.2,-2.7)
scene.add(key,rim,new T.HemisphereLight(0xf5efff,0xb1cdf4,1.29))
const stage=lagoon()
scene.add(stage.pool)
const cream='#fff5dc',ink='#071e68',pink='#fc3b63',gold='#ffbf38',sky='#1eddd5'
const star=new Path2D('M0 -1 Q.05 -.08 .94 0 Q.06 .06 0 1 Q-.08 .05 -.94 0 Q-.07 -.08 0 -1Z')
function shine(x,y,r,angle,color=cream){
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(angle)
  ctx.scale(r,r)
  ctx.fillStyle=color
  ctx.fill(star)
  ctx.restore()
}
function band(x,y,w,h,r,color){
  ctx.beginPath()
  ctx.roundRect(x,y,w,h,r)
  ctx.fillStyle=color
  ctx.fill()
}
function disk(x,y,r,color){
  ctx.beginPath()
  ctx.arc(x,y,r,0,2*PI)
  ctx.fillStyle=color
  ctx.fill()
}
function type(text,x,y,size,paint,max=1300){
  ctx.font='900 '+size+'px "DejaVu Sans",sans-serif'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle=paint
  ctx.fillText(text,x,y,max)
}
function tide(y,amp,rate,color){
  ctx.beginPath()
  ctx.moveTo(0,H)
  for(let x=0;x<=W;x+=6){
    const h=y+amp*(sin(.009*x+rate)+.3*sin(.012*x+rate*2))
    ctx.lineTo(x,h)
  }
  ctx.lineTo(W,H)
  ctx.fillStyle=color
  ctx.fill()
}
function backdrop(s){
  const {a,box}=s
  const grad=ctx.createRadialGradient(604,290,110,654,320,920)
  grad.addColorStop(0,box?'#fffef0':'#aef4ed')
  grad.addColorStop(1,box?'#ffdca6':'#32afe7')
  ctx.fillStyle=grad
  ctx.fillRect(0,0,W,H)
  disk(1036,365,371+15*sin(a),'#fffaf36b')
  for(let i=0;i<17;i++){
    const t=(i*.78+a*2)%(2*PI)
    const x=61+(i*349)%1344+12*cos(t)
    const y=44+(i*89)%666+26*sin(t)
    const r=6+8*(i%5)
    if(i%3===2)shine(x,y,r*.81,.32*sin(a+i),'#fffdf6')
    else{
      disk(x,y,r,'#ffffff50')
      disk(x-.31*r,y-.41*r,r*.118,'#ffffffef')
    }
  }
  tide(703,24,a,'#ffa536')
  tide(723,20,a*2,'#11bfc6')
  tide(753,31,a,'#1361ca')
  tide(806,30,a*2,'#0e3695')
  for(let i=0;i<4;i++)shine(255+i*329,801+56*sin(a+i*3),7+7*sin(a+i*7),a,cream)
}
function seal(x,y,scale){
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(scale,scale)
  // A double wave mark in the same orange and blue as the buoys.
  for(let i=0;i<2;i++){
    ctx.lineWidth=6.3
    ctx.lineCap='round'
    ctx.strokeStyle=i?ink:'#0789b1'
    ctx.stroke(new Path2D('M-36 '+(i*13)+' q9 11 18 0 t18 0 t18 0 t18 0'))
  }
  disk(0,-19,6,'#ff8725')
  type('S P L A S H W O R K S',200,4,25,ink,288)
  ctx.restore()
}
function shadow(x,y,w,r){
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(w,r)
  const wash=ctx.createRadialGradient(0,0,.17,0,0,1)
  wash.addColorStop(0,'#19095b80')
  wash.addColorStop(.55,'#22104e43')
  wash.addColorStop(1,'#19195000')
  ctx.fillStyle=wash
  ctx.fillRect(-1,-1,2,2)
  ctx.restore()
}
function wipe(f){
  if(f===0||f===1)return
  // The center portion is a complete crest of opaque water.
  const x=(f-.5)*W*6
  ctx.save()
  ctx.translate(x,0)
  for(const [margin,color] of [[92,'#fffdec'],[46,sky],[0,'#1558dd'],[-40,ink]]){
    ctx.beginPath()
    for(let i=0;i<=H;i+=10)
      ctx.lineTo(1040+margin+71*sin(i*.009+f*3)+i*.19,i)
    for(let i=H;i>=0;i-=10)
      ctx.lineTo(-1040-margin+89*sin(i*.008-f*5)-i*.14,i)
    ctx.closePath()
    ctx.fillStyle=color
    ctx.fill()
  }
  for(let i=-8;i<=8;i++)shine(i*116,(i*593+4801)%851+35,i%2?23:41,f+i*.4,i%2?gold:cream)
  ctx.restore()
}
function burst(t){
  if(t<=0||t>1.8)return
  for(let i=0;i<38;i++){
    const a=i*2.4,f=t*(1.47+i%4*.1)
    const r=123+f*(217+31*(i%7))
    const dx=968+cos(a)*r,dy=386+sin(a)*r*.57-323*t+367*t*t
    ctx.save()
    ctx.translate(dx,dy)
    ctx.rotate(a+t*3.3)
    ctx.scale(1,Math.abs(cos(8*t+i)))
    const tone=[pink,cream,ink,gold,sky][i%5]
    if(i%3)band(-6,-17,12,34,2,tone)
    else shine(0,0,25,t,tone)
    ctx.restore()
  }
}

function showKit(s,pack){
  const {a,unpack,hero,scale,push,t}=s
  pack.open(unpack)
  const r=pack.root
  r.position.set(.231*hero-.218*push,.009*sin(a*3)+.006*hero,.001)
  r.rotation.set(.145+.063*sin(a*2),-.447+.258*sin(a)-.095*unpack+.32*push,
    -.083*hero+.022*sin(a*3))
  camera.position.set(0,.066,1.076/scale)
  camera.lookAt(0,.004,0)
  shadow(722+320*hero,757,(570-114*hero),64)
  if(hero>.0001){
    ctx.save()
    ctx.globalAlpha=hero
    ctx.translate(-175*(1-hero),0)
    seal(172,182,.93)
    ctx.translate(332,408)
    ctx.rotate(-.071)
    for(const [y,c] of [[11,'#f2b577'],[0,ink]]){
      type('Ready,',0,y-79,127,c,489)
      type('set, puff!',0,y+55,123,c,526)
    }
    band(-217,160,434,72,36,ink)
    type('Split-hull sail racer',0,197,34,cream,366)
    shine(185,-178,34,.05,pink)
    ctx.restore()
  }
  if(t>2.25&&t<5.4){
    ctx.save()
    ctx.globalAlpha=Math.min(1,(t-2.25)*2.1,Math.max(0,(5.08-t)*2.5))
    seal(545,77,1.08)
    ctx.restore()
  }
}
function regatta(s){
  const {t,focus,surge,finish,p,race,win,tailout}=s
  const {x,v,done}=surge
  stage.pose({time:t,x,v,p,target,hit:done})
  // Follow the mast using the same drag function the player gets.
  const y=.123+.046*race-.067*finish
  const lead=.047*race*(1-finish)+.061-.189*focus-.192*win
  const distance=1.24+.08*focus+.065*race+.039*win+.388*tailout
  const yaw=-.194*focus-.121+.064*win
  const angle=.379+.295*race+.187*finish-.201*tailout
  camera.position.set(x+lead+distance*sin(yaw)*cos(angle),
    y+distance*sin(angle),distance*cos(yaw)*cos(angle))
  camera.lookAt(x+lead,y,0)
}
function cues(s){
  const {t}=s
  if(t<6.03||t>12.5)return
  const label=t<7.94?'Squeeze.':'Set sail!'
  if(t>=9.92){
    const progress=Math.min(1,(t-9.92)*2.5)
    ctx.save()
    ctx.globalAlpha=progress*Math.min(1,Math.max(0,(12.5-t)*4))
    ctx.translate(376,196-67*(1-progress))
    ctx.rotate(-.064)
    ctx.scale(.782,.782)
    band(-313,-181,626,374,148,ink)
    band(-313,-194,626,374,148,cream)
    ctx.drawImage(mark,-232,-153,464,464*mark.naturalHeight/mark.naturalWidth)
    shine(268,-141,51,.05,pink)
    shine(-288,88,37,.11,gold)
    ctx.restore()
    burst(t-9.83)
    return
  }
  const x=1147,y=145,w=392
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(t<7.94?.05:-.063)
  const dt=t-(t<7.94?6.03:7.94)
  const k=Math.min(1,dt*6)+.09*sin(Math.min(PI,dt*8))
  ctx.scale(k,k)
  band(-w/2,-59,w,142,76,ink)
  band(-w/2,-69,w,141,74,t<7.94?cream:gold)
  type(label,0,7,78,ink,w-72)
  shine(w/2-13,-43,35,.12,pink)
  ctx.restore()
}

async function start(){
  const map=await new T.TextureLoader().loadAsync(art.map)
  await mark.decode()
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  const pack=openCarton(map,art.uv)
  scene.add(pack.root)
  function draw(phase){
    const s=storyboard(phase)
    pack.root.visible=s.box
    stage.pool.visible=!s.box
    backdrop(s)
    if(s.box)showKit(s,pack)
    else regatta(s)
    renderer.render(scene,camera)
    ctx.drawImage(renderer.domElement,0,0)
    if(!s.box)cues(s)
    wipe(s.wave)
  }
  draw(0)
  if(still){
    window.studioFrame=draw
    window.seconds=seconds
    return
  }
  let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,now=0,last=0,id
  function frame(stamp){
    if(last)now+=(stamp-last)/1000
    last=stamp
    draw(now/seconds)
    if(!paused)id=requestAnimationFrame(frame)
  }
  function announce(){
    canvas.setAttribute('aria-label',(paused?'Play':'Pause')+' Blueberry Current')
  }
  canvas.onclick=()=>{
    cancelAnimationFrame(id)
    paused=!paused
    last=0
    announce()
    if(!paused)id=requestAnimationFrame(frame)
  }
  canvas.onkeydown=e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();canvas.click()}
  }
  document.addEventListener('visibilitychange',()=>{last=0})
  announce()
  if(!paused)id=requestAnimationFrame(frame)
}
start().catch(e=>{console.error(e);canvas.replaceWith('Film unavailable')})
