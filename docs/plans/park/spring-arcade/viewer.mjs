import {fit,seats} from './fittings.mjs'
import {signs} from './signs.mjs'
import {nightRig} from './lights.mjs'
import {boh} from './boh.mjs'
import {theatre,sluice} from './theatre.mjs'
import * as T from 'three'
import {V,kit,structure,spring,site,ctx,cos,sin} from './model.mjs'
const D=ctx.D, $=id=>document.getElementById(id)
const canvas=$('view'), renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
const world=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.045,750)
const sun=new T.DirectionalLight('#ffe6bc',1.78), sky=new T.HemisphereLight('#f3f7ff','#d09599',1.93)
sun.position.set(-45,75,29);world.add(sun,sky)
kit(world);site();structure();spring()
for(const [key,pos,make] of [['audienceG',[-30,1.5,60],theatre],['sluice0',[-34,0,18],sluice]]){
 const hall=ctx.group(key)
 hall.position.copy(V(...pos));hall.scale.z=-1;make(hall)
}
fit();boh();signs();nightRig();ctx.finish()
const views={
 'Devoura':['Devoura’s Theatre','G',[-29,3,65],[-30,4.95,76],50,'Thirty-two seats. A row of tiny jaws. One very peculiar dress.'],
 'Sluice':['Goo Sluice','0',[-34,1.45,19],[-34,3.38,28],66,'The pipe has sprung a leak. Follow the amber grating under the hand.'],
 'Spring':['Tidekeeper','0',[0,1.62,13.65],[0,7.65,28],62,'Six boats turn beneath a village of seed lanterns.'],
 'Ridge':['The shoulder','all',[92,63,-109],[1,6,29],55,'Follow the rail from the arrival arch to the orchard.'],
 'Arrival':['Under the viaduct','0',[2,1.65,-34],[6,4,-5],70,'A rock seam leads from the dock into the mountain.'],
 'TREE':['Orchard station','2',[-12,13.65,53],[0,14,60],66,'The train crosses above the old working roof.'],
 'Canyon':['Skiff overlook','1',[12,7.65,62],[34,4,68],65,'Look down onto the skiff floor.'],
 'roomFossil':['Fossil Dig','0',[-9,1.68,58.2],[-11,3.22,64],71,'See the neck under the Loop soffit.'],
 'roomFruit':['High Orchard','2',[28.65,13.68,35.7],[29.5,17.46,42.4],78,'Four boughs reach for the skylight.'],
 'roomBypass':['Bright bypass','0',[-29.2,1.62,52.64],[-30,3.52,60.8],67,'Open Grin to check the view from the family route.'],
 'roomVault':['Vinyl Vault','1',[9,7.65,48.35],[10,9.1,54],73,'Seven lunettes mark the collector editions.'],
 'roomGrin':['Behind the curtain','G',[-38,3.13,80.1],[-30,3.4,79.2],67,'West crossover behind the stage.'],
 'roomGoo':['Return to the pipe','0',[-33,1.68,36],[-34,3.25,24],73,'Reverse view along the dry grating.'],
 'roomMarket':['Star Post','0',[-19,1.7,11.7],[-21,1.6,4],70,'Ten lanes with independent returns and a shared snack wall.'],
 'roomKits':['Relay Works','0',[-9,1.7,70.5],[-12,2.7,75.3],69,'The suspended builder marks the model shop beside Game Night.'],
 'roomCrystal':['Crystal Choir','2',[-32,13.7,36.7],[-32,15.34,44],68,'The ceiling is the inside of a geode.'],
 'roomBath':['Pond','0',[30,1.7,7.9],[26,2,4.2],68,'Pearls ring the basin court.'],
 'roomDining':['Canopy dining','1',[-12.8,7.65,3.75],[-5,6.97,3.1],68,'18 tables · 72 chairs. Walk up to an empty chair and choose Sit.'],
 'roomDock':['Arrival dock','0',[18,2.1,-44],[30,1.2,-34],68,'The outside landing south of Station. Freight arrives separately on the west side.'],
 'roomCage':['Freight dock','0',[-45.5,2.1,72],[-53,1.6,70],78,'The cage opens off receiving in the northwest corner of Station.'],
 'roomStock':['Crew · Stock control','0',[-58.6,1.65,40.5],[-48,1.2,45],72,'West service spine · totes, quality checks and the passing bay.'],
 'roomCrew':['Crew · Sleep garden','1',[-59.4,7.7,13],[-59.4,7.35,4.85],78,'Three rest pods on the west Loop. Choose Crew kitchen or Crew changing in the menu.'],
 'roomKitchen':['Crew kitchen','1',[-41.2,7.65,3],[-48,7,3.7],69,'32 chairs beside the staff kitchen. Choose Sit to take a seat.'],
 'roomLock':['Crew changing','1',[-51,7.65,25],[-62,7.2,25],70,'Changing rooms and showers on the crew side of the Loop.'],
 'roomUnder':['Underway','B',[-13,-2.9,29],[-21,-2.6,23],70,'Pump galleries under the spring.'],
 'roomSpindle':['Spindle court','0',[-22,1.62,5],[-16.4,2.5,12.4],62,'The finger post names the court and points to the next landmarks.'],
 'roomSeed':['Seed court, looking back','0',[8,1.62,51],[4.2,2.4,46.2],62,'Reverse direction: the same post read from the north.'],
 'Clock':['Between the decks','1',[0,7.65,13.3],[0,8.8,28],64,'The spiral passes the sixth boat at floor level.'],
 // Back of house (boh overhaul). Framed on the room coordinates and boh.mjs ANCHOR, not on props, so the shots survive other seats' edits.
 'bohTanglefinHover':['Tanglefin · hover unload','all',[-128,2.4,46],[-100,19,68],68,'The freight carrier hangs over the apron and sets pallets down with its front tentacles.'],
 'bohTanglefinWater':['Tanglefin · basin landing','all',[-110.8,2.3,81.5],[-131,4.2,95.5],66,'The same carrier settled on the freight basin. Amber portholes and buoy lanterns are the night landmarks.'],
 'bohApron':['Apron · unloading','all',[-97,7.2,45.5],[-92,3,70],70,'The pallet pad, the dock face and the carrier overhead, seen from the crew yard.'],
 'bohBasin':['Freight basin','all',[-148,4.6,71.6],[-129,1,97],66,'Buoy lights mark the channel from the quay to the berth.'],
 'bohUnderway':['Underway · Tide Way','B',[-34,-2.85,12.4],[36,-3.3,12.8],60,'Look down the south corridor: sector colour first, sign second.'],
 'bohUnderwayJunction':['Underway · Spine and the plaza','B',[-44.5,-2.85,22.5],[-34,-3.2,34],72,'Spine Street opens east into the utilidor plaza. Read the colour before the sign.'],
 'bohCrewLounge':['Crew · lounge','1',[-64.6,9.1,16.6],[-57,6.9,3.4],70,'Sleep pods and a planted quiet lounge, kept away from the games and the kitchen.'],
 'bohCrewKitchen':['Crew · kitchen','1',[-41.2,7.4,2.4],[-49,6.8,6.5],72,'The free kitchen from its south-east corner.'],
 'bohLocker':['Crew · lockers','1',[-57.5,7.7,30.3],[-57.5,7.2,21],66,'Down an aisle of the changing hall: locker rows, benches, showers at the far end.'],
 'bohBriefing':['Crew · team briefing','0',[-58,1.65,45.2],[-63.5,2.3,53.5],74,'Where the shift huddles before the floor: the room between clock-in and the stairs.'],
 'bohClockIn':['Crew · clock in','0',[-76,1.75,30.6],[-66,2.6,36],74,'The crew entrance: the first place a shift starts.']
}
const bohTour=['bohClockIn','bohCrewLounge','bohCrewKitchen','bohLocker','bohBriefing','bohApron','bohTanglefinHover','bohTanglefinWater','bohBasin','bohUnderwayJunction','bohUnderway']
const levels={'0':'Station','1':'Loop','2':'Attic','B':'Underway','G':'Grin'}
for(const [k,v] of Object.entries(levels)){
 const b=k==='G'?[-30,1.5,70]:k==='2'?[0,12,28]:[-14,D.levels[k],40]
 views['deck'+k]=[v,k,[b[0]+(k==='G'?7:22),b[1]+(k==='G'?34:k==='2'?96:123),b[2]-(k==='G'?13:49)],b,55,'Cutaway    /    Drag to orbit. Scroll to inspect.']
}
let openDoors=false,hidePeople=false,selected, cut, night=false,gray=false,cart=false,dirty=true,key={},yaw,tilt,origin,range,deck
const draw=()=>{cam.updateMatrixWorld();renderer.render(world,cam);dirty=false}
// Night is a different mood, not a dimmer (guide §12): a low tide-green moon from the west
// for the base layer, warm pools and raking light from lights.mjs, and the spring as landmark.
function lighting(){
 world.background=new T.Color(night?'#0a1424':'#aacfe3')
 world.fog=new T.Fog(night?'#0c1828':'#aed7e8',night?60:142,night?260:354)
 sky.intensity=night?.36:1.93;sun.intensity=night?.42:1.78
 sky.color.set(night?'#5470ae':'#f3f7ff');sky.groundColor.set(night?'#1c1530':'#d09599')
 sun.color.set(night?'#9fe6d2':'#ffe6bc')
 if(night)sun.position.set(-90,24,70);else sun.position.set(-45,75,29)
 canvas.style.filter=gray?'grayscale(1)':''
 for(const [k,b] of Object.entries({night,gray,eye:cart}))$(k).classList.toggle('active',b)
 show()
 dirty=true
}
// Group visibility for the current view, doors, figures and time of day.
function show(){
 const l=deck
 for(let [k,g] of Object.entries(ctx.groups)){
   g.visible=!cut?true:k==='spring'?l==='0'||l==='1'||l==='2':k.endsWith(l)&&!k.startsWith('lid')
   if(k==='doorsG')g.visible=g.visible&&!openDoors
   if(k.startsWith('people'))g.visible=g.visible&&!hidePeople
   if(k.startsWith('night'))g.visible=g.visible&&night
 }
}
function aim(){
 const dir=V(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt))
 if(cut)cam.position.copy(origin).addScaledVector(dir,-range)
 cam.lookAt(cam.position.clone().add(dir))
 dirty=true
}
const shortcuts={roomDock:'Dock',roomCage:'Freight',roomCrew:'Crew',roomDining:'Dining'}
let seated=null
function choose(id){
 seated=null
 $('sit').hidden=!['roomDining','roomKitchen'].includes(id)
 $('sit').textContent='Sit'
 if(!views[id])id='Devoura'
 selected=id
 const [name,l,at,tgt,fov,desc]=views[id]
 deck=l; cut=id.startsWith('deck')
 show()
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
 if((k.startsWith('room')&&!shortcuts[k])||k.startsWith('boh')||['TREE','Arrival','Clock'].includes(k))continue
 const b=document.createElement('button')
 b.textContent=shortcuts[k]|| (k.startsWith('deck')?levels[k.slice(4)]:k);b.dataset.id=k
 b.onclick=()=>choose(k)
 $(k.startsWith('deck')?'decks':'tours').append(b)
}
// One footer button walks the back-of-house views in shift order: clock in, crew rooms, apron and carrier, basin, Underway.
{
 const b=document.createElement('button');b.textContent='Back of house ▸';b.title='Step through the crew campus, dock, basin and Underway'
 let at=-1
 b.onclick=()=>{at=(at+1)%bohTour.length;choose(bohTour[at])}
 $('tours').append(b)
}
$('sit').onclick=()=>{
 if(seated){
   const restore=seated
   choose(selected)
   cam.position.copy(restore.pos);yaw=restore.yaw;tilt=restore.tilt;aim()
   return
 }
 const area=selected==='roomKitchen'?'CAFE':'DIN'
 const distance=q=>Math.hypot(q.x-cam.position.x,q.z+cam.position.z)
 const chair=seats.filter(q=>q.area===area&&!q.occupied).sort((a,b)=>distance(a)-distance(b))[0]
 seated={pos:cam.position.clone(),yaw,tilt}
 cam.position.set(chair.x,chair.y,-chair.z)
 yaw=chair.s>0?Math.PI:0;tilt=-.22;aim()
 $('sit').textContent='Stand up'
 $('tag').textContent='Loop   /   Seated'
 $('key').textContent='Drag to look around. Stand up to return to the aisle.'
}
$('goto').onchange=e=>choose(e.target.value)
$('eye').onclick=()=>{cart=!cart;choose(selected);lighting()}
$('doors').onclick=()=>{openDoors=!openDoors;$('doors').classList.toggle('active',openDoors);ctx.groups.doorsG.visible=!openDoors&&(!cut||deck==='G');dirty=true}
$('people').onclick=()=>{hidePeople=!hidePeople;$('people').classList.toggle('active',hidePeople);choose(selected)}
$('gray').onclick=()=>{gray=!gray;lighting()}
$('night').onclick=()=>{night=!night;lighting()}
$('reset').onclick=()=>{night=gray=cart=hidePeople=openDoors=false;$('doors').classList.remove('active');$('people').classList.remove('active');lighting();choose(selected)}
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
 if(!seated&&(f||r||h)){
   const v=V((sin(yaw)*f+cos(yaw)*r)*speed,h*speed,(cos(yaw)*f-sin(yaw)*r)*speed)
   if(cut){origin.add(v);aim()}else cam.position.add(v)
   dirty=true
 }
 if(dirty)draw()
 requestAnimationFrame(tick)
}
window.onhashchange=()=>choose(location.hash.slice(1))
resize();lighting();choose(location.hash.slice(1));draw();requestAnimationFrame(tick)
// Pupil-centre checks include rails, sign planes, show pieces and opaque walls.
// The renderer masks circular apertures in a shader, so mirror that rule for CPU rays.
// eyeTest('grin') instead counts clear rays to the six dress eyes and two guardian eyes from
// level 0 at a 1.62 m eye: the Fossil Dig, Relay Works and side stair east of the side exit,
// and the bright bypass south of the admission curtain, with Grin shut and open.
function eyeTest(mode){
 world.updateMatrixWorld(true)
 if(mode==='grin')return grinTest()
 const rows=[]
 for(const z of [1.6,13.65])for(const h of [1.03,1.62])for(const x of (z<2?[0]:[-6,-4,-2,0,2,4,6])){
    const from=V(x,h,z),row=[x,h,z]
    for(const side of [-1,1]){
       const end=V(side*1.62+.15,8.9,23.58)
       const dir=end.clone().sub(from),dist=dir.length()
       const hits=new T.Raycaster(from,dir.normalize(),.01,dist-.32).intersectObjects(world.children,true)
       const block=hits.find(({object:o,point:p})=>!o.material.transparent&&
         !(o.name==='floor'&&p.y>4&&Math.hypot(p.x,p.z+28)<14.2))
       row.push(block?(block.object.parent.name+'/'+(block.object.name||'mesh')+'@'+block.distance.toFixed(2)):'clear')
    }
    rows.push(row)
 }
 return rows
}
function grinTest(){
 const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true}
 const eyes=[]
 for(const s of [-1,1])for(const [x,y] of [[3.67,5.02],[4.97,3.79],[5.6,2.34]])eyes.push([-28.55+s*x,1.5+y,75])
 for(const s of [-1,1])eyes.push([-36.89+s*.58,7.08,74.45])
 const rows=[],doors=ctx.groups.doorsG,was=doors.visible
 for(const open of [false,true]){
    doors.visible=!open
   for(const [zone,x0,x1,z0,z1] of [['side',-19,-9,62,80],['bypass',-34,-26,50,58]]){
    let n=0,seen=0
    const where=new Set()
    for(let x=x0;x<=x1;x+=2)for(let z=z0;z<=z1;z+=2){
       const from=V(x,1.62,z)
       for(const e of eyes){
          const dir=V(...e).sub(from),dist=dir.length()
          const hits=new T.Raycaster(from,dir.normalize(),.01,dist-.02).intersectObjects(world.children,true)
          n++
          if(!hits.some(({object:o})=>!o.material.transparent&&shown(o)&&!o.parent.name.startsWith('people'))){seen++;where.add(x+','+z)}
       }
    }
    rows.push([open?'open':'shut',zone,n,seen,[...where].join(' ')||'none'])
   }
 }
 doors.visible=was
 return rows
}
window.study={eyeTest,choose,draw,views,cam,world,renderer,ctx,settings(n,g,c){night=n;gray=g;cart=c;choose(selected);lighting();draw()}}
