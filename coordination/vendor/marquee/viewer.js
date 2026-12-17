import {WebGLRenderer,PerspectiveCamera,OrthographicCamera,Scene,Group,Mesh,ShaderMaterial,PlaneGeometry,Color,Raycaster} from 'three'
import {sipzipPortrait} from '../../../art-source/shelf-atlas/display-lab/floor/sipzip-portrait.js'
import {sipzipBottles,sipzipWordmark} from '../../../art-source/shelf-atlas/display-lab/floor/sipzip-bottles.js'
const $=s=>document.querySelector(s)
const {root,pose}=sipzipPortrait()
const view=$('#frame'),canvas=$('#water')
const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
const scene=new Scene(),camera=new PerspectiveCamera(26,1,.05,40)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const movie=document.body.hasAttribute('data-movie')
const products=sipzipBottles()
const title=$('h1'),desc=$('p'),series=$('#series')
const story=[
  ['The rain catcher','Follow a droplet from the crest to the little pool.'],
  ['Three ways to sip','Choose a bottle to see its cap and grip up close.'],
  ['Cobalt straw','Follow the straw through the waterline.'],
  ['Fuchsia sip','A soft turn in the spout echoes the spiral of the frosted grip.'],
  ['Lime loop','The smallest bottle has a closed loop on top.']
]
let mode=0,playing=!reduced&&!movie,spin=!reduced,angle=0,pitch=.095,zoom=1,time=0,drag=null,auto=0
let center=.504
const a=()=>view.getBoundingClientRect()
const cast=[root,...products]
const plane=new PlaneGeometry(1,1)
function tint(color){
  return new ShaderMaterial({
    uniforms:{wash:{value:new Color(color)}},transparent:true,depthWrite:false,
    vertexShader:'varying vec2 q; void main(){ q=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:`
    varying vec2 q;uniform vec3 wash;
    void main(){
      float d=length(q);
      float l=length(q-vec2(.033,.094));
      float core=.45*exp(-36.*d*d);
      float edge=.23*(1.-smoothstep(.06,.4,l));
      gl_FragColor=vec4(mix(wash,vec3(.055,.012,.05),core*1.7),core+edge);
      #include <colorspace_fragment>
    }`
  })
}
const pedestals=cast.map((obj,i)=>{
  const holder=new Group()
  const shadow=new Mesh(plane,tint([0x265867,0x1756ef,0xfd157c,0xa9de00][i]))
  shadow.rotation.x=-Math.PI/2
  if(!i){
    shadow.scale.set(1.52,1.12,1)
    shadow.position.set(-.03,0,-.04)
  }else{
    shadow.scale.set(.47,.55,1)
  }
  holder.add(obj,shadow)
  scene.add(holder)
  return holder
})
function resize(){
  const {width:w,height:h}=a()
  renderer.setPixelRatio(Math.min(1.9,devicePixelRatio))
  renderer.setSize(w,h,false)
  camera.aspect=w/h
  draw()
}
function turning(){return (mode===1?.38:.65)*Math.sin(auto*.66)}
function draw(){
  const x=angle+turning()
  camera.zoom=zoom*Math.min(1,camera.aspect*(mode===1?1.08:1.095))
  camera.updateProjectionMatrix()
  camera.position.set(2.58*Math.sin(x)*Math.cos(pitch),center+2.58*Math.sin(pitch),2.58*Math.cos(x)*Math.cos(pitch))
  camera.lookAt(0,center,0)
  if(mode===0)pose(time)
  renderer.render(scene,camera)
}
let frame=performance.now()
function animate(now){
  const d=Math.min((now-frame)/1000,.08)
  frame=now
  if(playing&&!document.hidden&&!$('#print').open){
    time+=d
    if(spin&&!drag)auto+=d
    draw()
  }
  requestAnimationFrame(animate)
}
function buttons(){
  $('#play').textContent=playing?'Pause':'Play'
  $('#spin').setAttribute('aria-pressed',String(spin))
  $('#zoom').setAttribute('aria-pressed',String(zoom>1))
  $('#zoom').textContent=zoom>1?'Wider':'Closer'
}
function stopTurning(){
  angle+=turning();auto=0;spin=false
  if(mode>0)playing=false
  buttons()
}
function change(next){
  mode=next
  const portrait=!next,trio=next===1
  title.textContent=story[next][0]
  desc.textContent=story[next][1]
  document.title='SipZip · '+story[next][0]
  $('#swap').textContent=portrait?'See the bottles':'Rain catcher'
  $('#spin').hidden=!portrait
  $('#note').hidden=!portrait
  series.hidden=portrait
  Array.from(series.children).forEach((tab,i)=>tab.setAttribute('aria-pressed',String(next===i+1)))
  document.querySelectorAll('dialog img').forEach((img,i)=>img.hidden=portrait?!!i:!i)
  angle=time=auto=0
  pitch=portrait?.095:.142
  zoom=1
  if(playing&&!portrait)spin=true
  center=portrait?.504:.421
  pedestals.forEach((group,i)=>{
    group.visible=portrait?i===0:trio?i!==0:i===next-1
    group.scale.setScalar(portrait?1:trio?1.85:.886/[1,.459,.390,.349][i])
    group.position.set(trio?(i-2)*.316:0,0,trio&&i!==2?-.135:0)
  })
  buttons()
  draw()
}
$('#play').onclick=()=>{playing=!playing;if(mode>0)spin=playing;buttons()}
$('#spin').onclick=()=>{spin=!spin;if(spin)playing=true;else if(mode)playing=false;buttons()}
$('#reset').onclick=()=>{stopTurning();change(mode)}
$('#zoom').onclick=()=>{zoom=zoom>1?1:1.22;buttons();draw()}
$('#show').onclick=()=>$('#print').showModal()
$('#close').onclick=()=>$('#print').close()
$('#swap').onclick=()=>change(mode===0?1:0)
Array.from(series.children).forEach((btn,i)=>btn.onclick=()=>change(i+1))
canvas.onpointerdown=e=>{
  stopTurning()
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,a:angle,p:pitch}
}
canvas.onpointerup=e=>{
  if(!drag||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5||mode===0)return
  if(mode>1){change(1);return}
  const b=a(),pick=new Raycaster()
  pick.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:-2*(e.clientY-b.top)/b.height+1},camera)
  const hit=pick.intersectObjects(products)[0]
  if(hit)change(2+products.indexOf(hit.object))
}
canvas.onlostpointercapture=()=>drag=null
canvas.onpointermove=e=>{
  if(!drag)return
  angle=drag.a-(e.clientX-drag.x)*5.4/a().width
  pitch=Math.min(1.18,Math.max(-.56,drag.p+(e.clientY-drag.y)*2.8/a().height))
  draw()
}
canvas.onkeydown=e=>{
  if(e.key.startsWith('Arrow')){
    e.preventDefault();stopTurning()
    if(e.key==='ArrowLeft')angle-=.2
    if(e.key==='ArrowRight')angle+=.2
    if(e.key==='ArrowUp')pitch=Math.min(1.18,pitch+.13)
    if(e.key==='ArrowDown')pitch=Math.max(-.56,pitch-.13)
    draw()
  }
  if(e.key===' '){e.preventDefault();$('#play').click()}
  if('0123'.includes(e.key))change(1+Number(e.key))
}
if(movie){
  document.body.classList.add('movie')
  window.studioFrame=(f,m=0)=>{
    if(mode!==m)change(m)
    const x=Math.PI*2*f
    time=(2.7/2.4+4*f)*Math.PI/.98
    angle=mode===1?.4*Math.sin(x):-.665*Math.sin(x)+.122*Math.sin(2*x)
    pitch=.086+.13*(1-Math.cos(2*x))+.056*Math.sin(x)
    zoom=.975+.046*(1-Math.cos(x))+.009*Math.sin(x)
    draw()
  }
}
resize()
change(0)
window.onresize=resize
if(!movie)requestAnimationFrame(animate)

const logo=new WebGLRenderer({canvas:$('#logo'),alpha:true,antialias:true,preserveDrawingBuffer:true})
logo.setSize(1100,370,false)
const type=new Scene(),lens=new OrthographicCamera(-.51,.51,.172,-.172,.01,10)
lens.position.z=1
type.add(sipzipWordmark())
logo.render(type,lens)
