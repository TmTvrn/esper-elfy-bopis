import * as T from 'three'
import {V,kit,structure,spring,site,ctx,cos,sin} from './model.mjs'
const D=ctx.D, $=id=>document.getElementById(id)
const canvas=$('view'), renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
const world=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.045,750)
const sun=new T.DirectionalLight('#ffe6bc',1.78), sky=new T.HemisphereLight('#f3f7ff','#d09599',1.93)
sun.position.set(-45,75,29);world.add(sun,sky)
kit(world);site();structure();spring()
ctx.finish()
const views={
 'Spring':['Tidekeeper','0',[0,1.62,13.65],[0,7.65,28],62,'Six boats turn beneath a village of seed lanterns.'],
 'Ridge':['The shoulder','all',[92,63,-109],[1,6,29],55,'Follow the rail from the arrival arch to the orchard.'],
 'Arrival':['Under the viaduct','0',[2,1.65,-34],[6,4,-5],70,'A rock seam leads from the dock into the mountain.'],
 'TREE':['Orchard station','2',[-12,13.65,53],[0,14,60],66,'The train crosses above the old working roof.'],
 'Canyon':['Skiff overlook','1',[12,7.65,62],[34,4,68],65,'Look down onto the skiff floor.'],
 'Clock':['Between the decks','1',[0,7.65,13.3],[0,8.8,28],64,'The spiral passes the sixth boat at floor level.']
}
const levels={'0':'Station','1':'Loop','2':'Attic','B':'Underway','G':'Grin'}
for(const [k,v] of Object.entries(levels)){
 const b=k==='G'?[-30,1.5,70]:k==='2'?[0,12,28]:[-14,D.levels[k],40]
 views['deck'+k]=[v,k,[b[0]+(k==='G'?7:22),b[1]+(k==='G'?34:k==='2'?96:123),b[2]-(k==='G'?13:49)],b,55,'Cutaway    /    Drag to orbit. Scroll to inspect.']
}
let selected, cut, night=false,gray=false,cart=false,dirty=true,key={},yaw,tilt,origin,range,deck
const draw=()=>{cam.updateMatrixWorld();renderer.render(world,cam);dirty=false}
function lighting(){
 world.background=new T.Color(night?'#131836':'#aacfe3')
 world.fog=new T.Fog(night?'#171b39':'#aed7e8',night?54:142,night?228:354)
 sky.intensity=night?.47:1.93;sun.intensity=night?.37:1.78
 sky.color.set(night?'#adbaff':'#f3f7ff');sun.color.set(night?'#c7aaff':'#ffe6bc')
 canvas.style.filter=gray?'grayscale(1)':''
 for(const [k,b] of Object.entries({night,gray,eye:cart}))$(k).classList.toggle('active',b)
 dirty=true
}
function aim(){
 const dir=V(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt))
 if(cut)cam.position.copy(origin).addScaledVector(dir,-range)
 cam.lookAt(cam.position.clone().add(dir))
 dirty=true
}
function choose(id){
 if(!views[id])id='Spring'
 selected=id
 const [name,l,at,tgt,fov,desc]=views[id]
 deck=l; cut=id.startsWith('deck')
 for(let [k,g] of Object.entries(ctx.groups)){
   g.visible=!cut?true:k==='spring'?l==='0'||l==='1'||l==='2':k.endsWith(l)&&!k.startsWith('lid')
   if(k==='spring'&&cut)g.visible=l==='0'||l==='1'||l==='2'
 }
 origin=V(...tgt)
 const pos=V(...at)
 if(!cut&&cart&&l!=='all')pos.y=D.levels[l]+1.03
 const d=origin.clone().sub(pos)
 range=d.length();d.normalize()
 yaw=Math.atan2(d.x,-d.z);tilt=Math.asin(d.y)
 cam.position.copy(pos);cam.fov=fov;cam.updateProjectionMatrix();aim()
 $('title').textContent=name;$('tag').textContent=(cut?'Deck plan':l==='all'?'Whole site':levels[l]+'    /    '+(cart?'Cart':'Standing'))+'    ·    '+id.replace('deck','L')
 $('key').textContent=desc;$('goto').value=id
 for(const el of document.querySelectorAll('[data-id]'))el.classList.toggle('active',el.dataset.id===id)
}
for(const [k,[name]] of Object.entries(views))$('goto').add(new Option(name,k))
for(const k of Object.keys(views)){
 if(k.startsWith('room'))continue
 const b=document.createElement('button')
 b.textContent=k.startsWith('deck')?levels[k.slice(4)]:k;b.dataset.id=k
 b.onclick=()=>choose(k)
 $(k.startsWith('deck')?'decks':'tours').append(b)
}
$('goto').onchange=e=>choose(e.target.value)
$('eye').onclick=()=>{cart=!cart;choose(selected);lighting()}
$('gray').onclick=()=>{gray=!gray;lighting()}
$('night').onclick=()=>{night=!night;lighting()}
$('reset').onclick=()=>{night=gray=cart=false;lighting();choose(selected)}
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
canvas.onpointermove=e=>{
 if(canvas.hasPointerCapture(e.pointerId)){
   yaw+=e.movementX*.005*(cut?1:-1);tilt=T.MathUtils.clamp(tilt+e.movementY*.005*(cut?1:-1),-1.56,cut?-.12:1.53);aim()
 }
}
canvas.onwheel=e=>{
 if(cut){range=T.MathUtils.clamp(range*Math.exp(e.deltaY*.001),7,240);aim()}
 else{cam.fov=T.MathUtils.clamp(cam.fov+e.deltaY*.03,23,90);cam.updateProjectionMatrix();dirty=true}
}
onkeydown=e=>{key[e.code]=true;if(e.code==='KeyH')document.body.classList.toggle('clean')}
onkeyup=e=>key[e.code]=false
onblur=()=>{key={}}
function resize(){
 renderer.setPixelRatio(Math.min(1.5,devicePixelRatio))
 renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();dirty=true
}
onresize=resize
let prev=performance.now()
function tick(t){
 const speed=Math.min(.08,(t-prev)/1000)*(key.ShiftLeft?9:3)
 prev=t
 let f=(+!!key.KeyW)-(+!!key.KeyS),r=(+!!key.KeyD)-(+!!key.KeyA),h=(+!!key.KeyE)-(+!!key.KeyQ)
 if(f||r||h){
   const v=V((sin(yaw)*f+cos(yaw)*r)*speed,h*speed,(cos(yaw)*f-sin(yaw)*r)*speed)
   if(cut){origin.add(v);aim()}else cam.position.add(v)
   dirty=true
 }
 if(dirty)draw()
 requestAnimationFrame(tick)
}
resize();lighting();choose(location.hash.slice(1));draw();requestAnimationFrame(tick)
window.study={choose,draw,views,cam,world,renderer,ctx,settings(n,g,c){night=n;gray=g;cart=c;choose(selected);lighting();draw()}}
