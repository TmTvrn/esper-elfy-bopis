import { lunaCrest } from './luna-crest.js'
import { moonPalace } from './moon-palace.js'
import { moonTheatre } from './moon-theatre.js'
import { abyssWindow } from './abyss-window.js'
import { freightTower } from './freight.js'
import { liftTower, liftLandings } from './lift.js'
import { helix } from './marbles.js'
// A toy railway station under a painted night sky. Each family of repeated
// parts shares geometry. Local batches can leave the camera independently.
import * as T from 'three'
import { addPromenade } from './promenade.js'
import { levels, STEP } from './levels.js'
import { buildSite, replaySite } from './site.js'
import { FLOOR_HALF_X, FLOOR_DEPTH_Z, STAFF_WALL_X, ATRIUM, STAFF_OPENINGS } from './envelope.js'
import { windows } from './windows.js'
import { surroundings } from './surroundings.js'
import { exhibits, ollo } from './plan.js'
import { walls } from './walls.js'
const ink='#211c47', plum='#3a295a', honey='#ffb842', gold='#f4a638', milk='#ffedbd', red='#cb3842', teal='#137078'
const FLOOR_WIDTH = 2 * FLOOR_HALF_X
function kit(scene) {
  const tint = new T.MeshLambertMaterial({vertexColors:true})
  const unlit = new T.MeshBasicMaterial()
  const parts = {
    tire: new T.TorusGeometry(.719,.234,10,40,Math.PI+.84).rotateZ(-.42),
    box: new T.BoxGeometry(), rod: new T.CylinderGeometry(.5,.5,1,12),
    bead: new T.SphereGeometry(.5,12,8), bulb: new T.SphereGeometry(.5,8,5),
    spire: new T.CylinderGeometry(.04,.5,1,12), gem: new T.OctahedronGeometry(.5),
  }
  // A second silhouette for round parts in the far aisles. Both levels
  // use the same transforms, instance colors and gradient lighting.
  const distant = {
    rod:new T.CylinderGeometry(.5,.5,1,6), bead:new T.SphereGeometry(.5,8,5),
    bulb:new T.SphereGeometry(.5,6,3), spire:new T.CylinderGeometry(.04,.5,1,6),
  }
  // A six metre cell roughly spans one gondola. Its unseen neighbours
  // can drop out separately before the remaining parts are drawn together.
  const cellSize=6
  const data = new Map(), dummy = new T.Object3D()
  function put(type,x,y,z,w,h,d,color,rx=0,ry=0,rz=0) {
    dummy.position.set(x,y,z)
    dummy.rotation.set(rx,ry,rz,'YXZ')
    dummy.scale.set(w,h,d)
    dummy.updateMatrix()
    const cell=Math.max(w,h,d)>13 ? 'shell' :
      [Math.floor((x+FLOOR_HALF_X)/cellSize),Math.floor((y+.02)/STEP),Math.floor(z/cellSize)].join('/')
    if (!data.has(type)) data.set(type,new Map())
    const cells=data.get(type)
    if(!cells.has(cell)) cells.set(cell,[])
    cells.get(cell).push([dummy.matrix.clone(),new T.Color(color)])
  }
  const box = (...args) => put('box', ...args)
  const ball = (x,y,z,r,color) => put('bulb',x,y,z,r,r,r,color)
  function build() {
    for (const [name,cells] of data) {
      const geo = parts[name]
      shade(geo)
      if(distant[name])shade(distant[name])
      function shade(geo){
        const p=geo.attributes.position
        geo.computeBoundingBox()
        const bb = geo.boundingBox
        const colors = []
        for (let i=0;i<p.count;i++) {
          const t = (p.getY(i)-bb.min.y)/(bb.max.y-bb.min.y)
          colors.push(.54+.46*t,.50+.49*t,.73+.21*t)
        }
        geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      }
      for(const [cell,items] of cells){
        const m = new T.InstancedMesh(geo,name==='bulb'?unlit:tint,items.length)
        items.forEach(([matrix,c],i) => {m.setMatrixAt(i,matrix); m.setColorAt(i,c)})
        m.userData.cell=cell
        m.userData.distant=distant[name]
        m.matrixAutoUpdate=false
        scene.add(m)
      }
    }
  }
  return {put,box,ball,build}
}

// Inlay the pattern into a single surface per level. The grooves and soft
// shadows stay put as the player moves. +Z points into the shop.
function floor(scene,level,bays) {
  const y=level*STEP, theme=levels[level], canvas=document.createElement('canvas')
  canvas.width=canvas.height=2048
  const ctx=canvas.getContext('2d')
  ctx.scale(2048/FLOOR_WIDTH,2048/FLOOR_DEPTH_Z)
  ctx.translate(FLOOR_HALF_X,0)
  ctx.fillStyle='#f1cca1'; ctx.fillRect(-FLOOR_HALF_X,0,FLOOR_WIDTH,FLOOR_DEPTH_Z)
  for (let i=-FLOOR_HALF_X;i<FLOOR_HALF_X;i++) for (let j=0;j<FLOOR_DEPTH_Z;j++) {
    ctx.fillStyle=(i+j)%2 ? '#ffebcd':'#f8dfbb'
    ctx.fillRect(i,j,0.992,0.992)
    if (i%2===0 && j%2===0) {
      ctx.save(); ctx.translate(i,j);ctx.rotate(Math.PI/4);ctx.fillStyle='#d6a571';ctx.fillRect(-.105,-.105,.21,.21);ctx.restore()
    }
  }
  function stripe(x,z,w,h) {
    ctx.fillStyle=theme.dark; ctx.fillRect(x,z,w,h)
    ctx.strokeStyle='#edb25b'; ctx.lineWidth=.06; ctx.strokeRect(x+.12,z+.12,w-.24,h-.24)
    ctx.fillStyle=theme.main;ctx.fillRect(x+.3,z+.3,w-.6,h-.6)
  }
  stripe(-12.8,26.65,25.6,2.6)
  for(const x of [-14.95,11.75]) stripe(x,5.2,3.2,24.05)
  stripe(-29.9,3.31,41.9,2.9)
  stripe(-29,40.42,58,2.28)
  for(const side of [-1,1]) {
    stripe(side*24.65-1.1,3.34,2.2,39)
    stripe(side*18.4-6.2,29.49,12.4,2.38)
  }
  if (!level) {
    stripe(-3.4,0,6.8,21)
    ctx.save(); ctx.translate(0,11.25)
    for(const [r,c] of [[5.6,theme.dark],[5.45,'#ffc250'],[5.34,theme.dark],[4.83,'#f7c46e'],[4.76,'#194567'],[3.91,'#146275']]) {
      ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()
    }
    for(let i=0;i<32;i++){
      ctx.rotate(Math.PI/16)
      ctx.fillStyle=i%2?'#fbbe50':'#fff4c4';ctx.fillRect(-.07,4.95,.14,i%2?.25:.37)
      if (i%2) continue
      ctx.fillStyle=i%4?'#f79550':'#ffd163'
      ctx.beginPath();ctx.moveTo(-.51,1);ctx.lineTo(0,i%4?3:4.58);ctx.lineTo(.51,1);ctx.fill()
      ctx.lineTo(0,0);ctx.fill()
      ctx.beginPath();ctx.moveTo(0,1);ctx.lineTo(0,i%4?3:4.58);ctx.lineTo(.51,1);ctx.fillStyle='#fff3bf';ctx.fill()
    }
    ctx.beginPath();ctx.arc(0,0,1.2,0,Math.PI*2);ctx.fillStyle='#ff6851';ctx.fill();ctx.strokeStyle='#ffd568';ctx.lineWidth=.18;ctx.stroke()
    ctx.restore()
  }
  // Bake a color-matched threshold into the tile texture so customers
  // can read each department's footprint from the cross aisle.
  const enamel={
    cabinet:['#351139','#cafa47'],metal:['#104959','#ff952d'],relay:['#1244cf','#ffbd15'],
    forge:['#173248','#ffad19'],afterlight:['#291854','#adffdf'],charms:['#741547','#ffc461'],
    thimble:['#114434','#ffb433'],choir:['#263680','#77eaff'],
    frost:['#144278','#75f2ff'],sports:['#3b2476','#c2ff39'],splash:['#1370a3','#ffbb33'],
    prism:['#25225b','#ed85f6'],garden:['#19553a','#e9ed6d'],kitchen:['#a2192d','#ffebbe'],
    invent:['#08656a','#ffd838'],abyss:['#12275e','#58ece1'],oddle:['#834874','#ffccde'],
    theater:['#4e2d7c','#ffda88'],puzzle:['#821c40','#ffc641'],circus:['#7e1238','#fff1a4'],
    motor:['#172345','#ffa20a'],titans:['#152980','#ffdc23'],
    tide:['#11688b','#e9abff'],odd:['#4c226b','#c8f70c'],vinyl:['#055252','#ffca44'],bit:['#282166','#f77ba8'],
    geode:['#482978','#8be7e1'],summit:['#154542','#ffe3a2'],slime:['#491c58','#ade62d'],
    printshop:['#173564','#ff6385'],clockshop:['#632443','#ffce84'],bullies:['#172e90','#ffbf13'],
    arcadewall:['#2c196b','#ff6fc0'],botwall:['#a22a38','#ffd162'],patchwork:['#ab445a','#ffd2a5'],
    moonport:['#105964','#ffc999'],dollhouse:['#8b3464','#ffd4bc'],village:['#18504a','#ffc631']
  }
  for(const w of walls)if(w.level===level&&!w.gallery){
    const [base,edge]=enamel[w.key]
    ctx.save()
    ctx.translate(w.side?w.side*29.84:w.x,w.z)
    ctx.rotate(w.side?w.side*Math.PI/2:Math.PI)
    const left=-w.width/2
    ctx.fillStyle=base
    ctx.beginPath();ctx.roundRect(left,0,w.width,2.63,.49);ctx.fill()
    ctx.strokeStyle=edge;ctx.lineWidth=.069
    ctx.beginPath();ctx.roundRect(left+.12,.14,w.width-.24,2.35,.379);ctx.stroke()
    ctx.fillStyle=edge
    for(let j=-7;j<=7;j++){
      ctx.save();ctx.translate(j*w.width/16,2.211);ctx.rotate(Math.PI/4)
      const size=j%2?.101:.184
      ctx.fillRect(-size/2,-size/2,size,size)
      ctx.restore()
    }
    ctx.restore()
  }
  function shade(x,z,w,h,opacity) {
    ctx.save();ctx.translate(x,z);ctx.scale(w,h)
    const grad=ctx.createRadialGradient(0,0,.23,0,0,1)
    grad.addColorStop(0,'rgba(44,20,58,'+opacity+')');grad.addColorStop(1,'rgba(44,20,58,0)')
    ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }
  if (!level) {
    shade(0,20,8.8,4.6,.7)
    shade(0,36.2,5,2.4,.73)
    for(const k of [-1,1])shade(4.58*k,5.88,2.4,2.4,.7)
    shade(ollo.x,ollo.z,1.45,1.21,.68)
  }
  for(const k of [-1,1])shade((level===0?5.3:4.9)*k,level===0?32.45:31.45,3.1,2.86,.71)
  if(!level){
    shade(-24.04,20.15,2.8,2.82,.75)
    shade(21.44,22.12,2.8,2.82,.75)
  }
  if(level===2) {
    shade(22.68,21.98,2.5,2.65,.69)
    shade(9.26,32.66,2.45,1.61,.73)
  }
  for(const p of exhibits) if(p.level===level){
    if(p.name==='rail'||p.name==='fort'){
      for(const sign of [-1,1]) shade(p.x+sign*1.36,p.z,1.04,1.82,.73)
    }else shade(p.x,p.z,2.57,1.81,.77)
  }
  for(const wall of walls)if(wall.level===level&&!wall.gallery){
    if(wall.side)shade(28.94*wall.side,wall.z,2.06,wall.width*.72,.73)
    else shade(wall.x,44.82,wall.width*.69,1.98,.71)
  }
  for (const b of bays.filter(b=>b.level===level)) shade(b.x,b.z,b.ry%Math.PI?3:5,b.ry%Math.PI?5:3,.55)
  for(const x of [ATRIUM.minX,ATRIUM.maxX]) for(const z of [ATRIUM.minZ,12.6,19.4,ATRIUM.maxZ]) shade(x,z,2.05,2.05,.5)
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const mat=new T.MeshLambertMaterial({map:tex})
  function slab(x,z,w,d) {
    const geo = new T.PlaneGeometry(w,d)
    const p=geo.attributes.position, uv=geo.attributes.uv
    for(let i=0;i<p.count;i++) uv.setXY(i,(x+FLOOR_HALF_X+p.getX(i))/FLOOR_WIDTH,1-(z-p.getY(i))/FLOOR_DEPTH_Z)
    const m = new T.Mesh(geo,mat); m.rotation.x=-Math.PI/2;m.position.set(x,y,z);scene.add(m)
  }
  if (!level) slab(0,FLOOR_DEPTH_Z/2,FLOOR_WIDTH,FLOOR_DEPTH_Z)
  else {
    slab(0,3,FLOOR_WIDTH,6);slab(0,36,FLOOR_WIDTH,20)
    for (const x of [-20.4,20.4]) slab(x,16,19.2,20)
  }
}

export function buildHall(scene,{bays,rails,decorate,siteDraw},label) {
  const {put,box,ball,build}=kit(scene)
  windows(scene,{box,ball,put})
  // Capture the same opaque, axis-aligned back we draw. A collision
  // volume can include empty space around the displays and above them.
  scene.userData.opaqueBacks=[]
  const siteApi={put,box,ball,label,face:()=>{},opaqueBack(x,y,z,w,h,d,color){
    box(x,y,z,w,h,d,color)
    scene.userData.opaqueBacks.push({x,y,z,w,h,d})
  }}
  if(siteDraw)replaySite(siteDraw,siteApi)
  else buildSite(siteApi)
  scene.add(lunaCrest())
  liftTower({put,box,label})
  freightTower({put,box,label})
  abyssWindow({put,box,ball})
  moonPalace({put,box,ball})
  liftLandings({put,box,label})
  decorate({put,box,ball,label})
  const [[frontLo,frontHi],[rearLo,rearHi]]=STAFF_OPENINGS
  for(const [a,b] of [[0,frontLo],[frontHi,rearLo],[rearHi,FLOOR_DEPTH_Z]]) box(STAFF_WALL_X,2.46,(a+b)/2,.3,4.92,b-a,levels[0].dark)
  for(const [z,text] of [[4.7,'CREW ONLY'],[40.7,'SHIPPING   •   DOCK']]) {
    box(STAFF_WALL_X,4.1,z,.34,1.8,3.4,ink)
    label(text,-29.8,z===4.7?3.88:3.75,z,Math.PI/2,3.35,.64,ink,milk)
    if(z===4.7) {
      box(-29.8,3.23,z,.116,.464,3.4,gold)
      label('‹   PICKUP ROOM',-29.73,3.23,z,Math.PI/2,3.3,.412,gold,ink)
    }
    for(const k of [-1,1]) box(-29.82,1.7,z+1.72*k,.09,3.4,.08,gold)
  }
  scene.fog=new T.FogExp2('#67507d',0.013)
  surroundings(scene)
  const lights=scene.getObjectByName('Lights')
  lights.children[0].color.set('#fff1eb')
  lights.getObjectByName('Sun').color.set('#ffe1ac')
  lights.getObjectByName('Fill').color.set('#bcdcff')
  const railColor='#623f56'
  const post=(x,y,z,c) => {
    put('rod',x,y+.56,z,.11,1.12,.11,c)
    put('bead',x,y+1.1,z,.2,.25,.2,honey)
  }
  for (const {x,z,X,Z,level:l} of rails) {
    const y=l*STEP, w=Math.abs(X-x), d=Math.abs(Z-z), n=Math.ceil((w+d)/.88)
    for (const [offset,h,col] of [[.09,.18,railColor],[.82,.065,gold],[1.045,.09,honey]]) box((x+X)/2,y+offset,(z+Z)/2,w+.1,h,d+.1,col)
    for(let i=0;i<=n;i++) post(x+(X-x)*i/n,y,z+(Z-z)*i/n,railColor)
  }
  addPromenade(scene,{put,ball})
  // Short overlook at the back of the wheel. The rear edge meets the
  // balcony slab, and the forward edge runs between protected turns.
  box(0,STEP-.146,24.575,4,.284,2.85,plum)
  box(0,STEP-.003,24.575,4,.014,2.85,levels[1].main)
  for(const sign of [-1,1]){
    box(0,STEP+.009,24.5+sign*1.015,3.999,.012,.062,honey)
    for(const offset of [-1,1]){
      box(sign*1.16,STEP+.014,24.5+offset*.211,.116,.013,.544,milk,0,-sign*offset*.54)
    }
  }
  put('rod',0,STEP+.014,24.5,1.517,.014,1.517,honey)
  put('rod',0,STEP+.023,24.5,1.399,.011,1.399,plum)
  for(let k=0;k<8;k++){
    const a=k*Math.PI/4
    put('gem',.388*Math.sin(a),STEP+.034,24.5+.388*Math.cos(a),.21,.016,.512,k%2?honey:milk,0,a)
  }
  box(9.05,1.267,17.855,2.686,2.534,.157,plum)
  for (const [l,t] of levels.entries()) {
    const y=l*STEP
    floor(scene,l,bays)
    box(FLOOR_HALF_X+.2,y+2.7,FLOOR_DEPTH_Z/2,.4,5.4,FLOOR_DEPTH_Z,t.dark)
    if(l)box(STAFF_WALL_X,y+2.7,19.5,.3,5.4,39,t.dark)
    if(l===1){
      // Set the two wall skins back 14 cm behind the folded paper. The
      // gallery arch, the freight tower and both collision faces stay put.
      box(-30.07,y+2.7,44.2,.16,5.4,3.6,ink)
      box(-29.92,y+2.7,42.43,.14,5.4,.06,ink)
      box(-29.23,y+2.7,46.27,1.54,5.4,.26,ink)
      // The balcony tile and soffit stop at z = 46. Close the fold
      // above and below so a steep look never sees through the slab.
      box(-29.23,y+.014,46.07,1.54,.028,.14,ink)
      box(-29.23,y+5.15,46.07,1.54,.5,.14,ink)
      box(.77,y+2.7,46.2,58.46,5.4,.4,t.dark)
      scene.add(moonTheatre())
    }else{
      if(l)box(STAFF_WALL_X,y+2.7,44.2,.3,5.4,3.6,t.dark)
      box(0,y+2.7,FLOOR_DEPTH_Z+.2,FLOOR_WIDTH,5.4,.4,t.dark)
    }
    if (l) {
      // Balcony soffits, brass lips, toothed fascia and milk-glass bulbs.
      for(const [x,z,w,d] of [[0,3,FLOOR_WIDTH,6],[0,36,FLOOR_WIDTH,20],[-20.4,16,19.2,20],[20.4,16,19.2,20]]) {
        box(x,y-.24,z,w,.475,d,plum)
        box(x,y-.09,z,w+.04,.12,d+.04,gold)
        box(x,y-.45,z,w+.03,.06,d+.03,t.light)
        box(x,y-.49,z,w-.03,.035,d-.03,'#53416b')
      }
      // Brass-edged coves and milk-glass lamps above the cross aisles.
      for(const z of [1.9,4.7,27.5,33.8,38.7,43.6]) {
        box(0,y-.52,z,21.5,.065,.15,'#885779')
        for(const x of [-8,-4,0,4,8]) {
          if((z<6 && Math.abs(x)===4)||(!x && z===33.8)) continue
          put('rod',x,y-.58,z,.96,.1,.96,honey)
          put('bulb',x,y-.656,z,.86,.13,.86,'#fff0b2')
        }
      }
      for(const k of [-1,1]) {
        for(let j=0;j<21;j++){
          const x=k*10.76, z=j+6
          ball(x,y-.29,z,.134,'#fff3af')
          put('bead',x,y-.45,z,.18,.47,.94,t.main)
          ball(j-10,y-.29,k*10+16,.134,'#fff3af')
        }
      }
      for(const x of [-24.9,-16.1,16.1,24.9]) for(const z of [6.5,13,19.5,26,32.5,39,44]) {
        put('rod',x,y-.49,z,1.75,.15,1.75,gold)
        put('bulb',x,y-.58,z,1.54,.13,1.54,'#fff2c5')
      }
    }
    // Lacquered pillars and the characteristically oversized capitals.
    for(const x of [ATRIUM.minX,ATRIUM.maxX]) for(const z of [ATRIUM.minZ,12.6,19.4,ATRIUM.maxZ]) {
      put('rod',x,y+2.5,z,.48,5,.48,t.main)
      for(const [off,w,h,c] of [[.23,.79,.46,t.dark],[.55,.64,.18,honey],[3.94,.54,.1,honey],[4.3,.72,.35,t.dark],[4.6,1.1,.25,t.main],[4.83,1.27,.25,honey]]) {
        // Two capitals would overhang the walking lane near head height.
        const aboveDeck=(x<0 && z===12.6 && l===1)||(x>0 && z===19.4 && l===0)
        const cap=aboveDeck ? Math.min(.74,w) : w
        put('rod',x,y+off,z,cap,h,cap,c)
      }
      for(const k of [-1,1]) put('bead',x+k*.27,y+2.46,z,.09,2.9,.09,t.light)
      if (l===2) {
        put('spire',x,y+5.85,z,1.45,1.95,1.45,red)
        ball(x,y+6.88,z,.28,'#ffe894')
      }
    }
  }
  // Ceiling ribbons, altitude markers and a field of tiny warm pin lights.
  box(0,18.65,FLOOR_DEPTH_Z/2,FLOOR_WIDTH+1,.3,FLOOR_DEPTH_Z+.5,ink)
  for(const x of [-FLOOR_HALF_X,FLOOR_HALF_X]) box(x,17.5,FLOOR_DEPTH_Z/2,.5,3,FLOOR_DEPTH_Z,ink)
  for(const z of [0,FLOOR_DEPTH_Z]) box(0,17.5,z,FLOOR_WIDTH,3,.2,ink)
  let seed=874
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<760;i++) ball(rand()*59-29.5,18.45,rand()*45.5,.035+rand()**4*.14,i%4?'#fff5c1':'#ffa77e')
  for(let z=1;z<=46;z+=4.8) {
    // High spring points leave room for the manor roof and the treetops.
    for(let i=0;i<16;i++){
      const a=(i+.5)*Math.PI/16
      box(30*Math.cos(a),17.51+.85*Math.sin(a),z,Math.hypot(30*Math.sin(a),.85*Math.cos(a))*.2,.19,.2,'#745382',0,0,-Math.atan2(.85*Math.cos(a),30*Math.sin(a)))
    }
  }
  // Suspended sweets and amber lanterns outline the void without obscuring the wheel.
  for(const side of [-1,1]) for(let i=0;i<6;i++) {
    const x=side*(6+rand()*.53)-(i===0&&side>0?2.12:0), z=7+i*3.25
    const y=7.4+rand()*5.3+(i===5&&side<0?.42:0)
    put('rod',x,(18.47+y)/2,z,.025,18.47-y,.025,honey)
    put('gem',x,y,z,.52,1.19,.52,i%2?red:teal)
    ball(x,y-.67,z,.24,'#ffec91')
  }
  // Service platform and street windows.
  for (const x of [-6.7,-11]) {
    box(x,.58,.51,3.8,1.14,1,teal)
    box(x,1.145,.53,3.93,.11,1.11,honey)
    box(x,2.95,.46,4.1,.32,1.38,red)
    for(const k of [-1,1]) put('rod',x+1.8*k,1.95,1,.14,1.92,.14,honey)
  }
  for (const [x,y,z,w,c] of [[-15.5,0,1.84,3.65,teal],[13,STEP*2,31.26,2.89,plum]]) {
    const d=x<0?2.1:1.5
    box(x,y+1.18,z,w,2.36,d,c)
    for(let j=0;j<5;j++) box(x,y+.1+j*.54,z,w+.05,.048,d+.01,honey)
    for(let j=0;j<4;j++) for(const s of [-1,1]) box(x+s*.33*w,y+.36+j*.54,z,w*.29,.46,d+.015,j%2?red:'#e88b44')
  }
  build()
  return movingMarbles(scene)
}

// The marble lift runs inside the plinth. Roll along the same centerline
// used to build the rails and drop into the return cup. One draw call.
function movingMarbles(scene) {
  const count=9
  const marbles=new T.InstancedMesh(new T.SphereGeometry(.079,12,8),new T.MeshPhongMaterial({shininess:72}),count)
  const matrix=new T.Matrix4()
  for(let i=0;i<count;i++)marbles.setColorAt(i,new T.Color([0x38ebe6,0xe73551,0xffd144,0x9457f1][i%4]))
  marbles.frustumCulled=false
  scene.add(marbles)
  function roll(time) {
    for(let i=0;i<count;i++) {
      const t=((time/7.3+i/count)%1)*1.1
      const [x,y,z]=helix(Math.min(1,t))
      const drop=75*Math.max(0,t-1)**2
      marbles.setMatrixAt(i,matrix.makeTranslation(x,y+.081-drop,z))
    }
    marbles.instanceMatrix.needsUpdate=true
  }
  roll(0)
  return roll
}
