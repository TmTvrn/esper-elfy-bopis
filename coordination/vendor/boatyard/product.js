// Assembled in metres. The paper stays on the left while a shelf-ready
// sample, the air bulb and a pair of floating flags slide out together.
import * as T from 'three'
import {part,bake} from '../../../art-source/shelf-atlas/display-lab/floor/wonder.js'
import {blueberryRacer} from '../../../art-source/shelf-atlas/display-lab/floor/blueberry.js'
export const dims={w:.468,h:.400,d:.200,slide:.492}
const {PI,cos,sin}=Math
const ball=new T.SphereGeometry(1,24,16)
const peg=new T.CylinderGeometry(1,1,1,24)
const brick=new T.BoxGeometry()
const rubber=()=>new T.MeshPhongMaterial({vertexColors:true,shininess:48,specular:0x9699a9})
const cream=0xfff1ca,tangerine=0xff9415,purple=0x6126d8,blue=0x2544d9,peach=0xff9780,berry=0xed2355

export function pump(){
  const group=new T.Group()
  const bulb=new T.Group()
  const profile=[[0,0],[.017,.002],[.026,.007],[.032,.015],[.036,.027],[.037,.038],
    [.035,.049],[.031,.058],[.026,.066],[.021,.073],[.017,.081],[.014,.091],
    [.013,.099],[.012,.1],[0,.1]].map(([x,y])=>new T.Vector2(x,y))
  const body=new T.LatheGeometry(profile,32)
  part(bulb,body,0xff494a,0,0,0)
  part(bulb,new T.TorusGeometry(.037,.00145,10,40).rotateX(PI/2),berry,0,.037,0)
  part(bulb,ball,peach,-.017,.055,.027,.004,.008,.0029)
  part(bulb,ball,cream,-.011,.061,.027,.0023)
  const squeeze=bake(bulb,rubber())
  squeeze.name='Pear-shaped bellows'
  const tip=new T.Group()
  part(tip,peg,berry,0,.098,0,.014,.008,.014)
  part(tip,peg,0xff7665,0,.099,0,.0146,.003,.0146)
  part(tip,new T.CylinderGeometry(.0045,.012,.071,24),0xff6249,0,.135,0)
  part(tip,peg,berry,0,.17,0,.0053,.005,.0053)
  part(tip,peg,0x6d243f,0,.1726,0,.0036,.0006,.0036)
  const nozzle=bake(tip,rubber())
  group.add(squeeze,nozzle)
  group.name='Air pump'
  function press(p){
    squeeze.scale.set(1+.17*p,1-.36*p,1+.17*p)
    nozzle.position.y=-.036*p
  }
  return {group,press}
}

export function flag(color,pole=0xffac10){
  const stem=new T.Group()
  const cloth=new T.BufferGeometry(),pts=[],idx=[]
  for(let i=0;i<=12;i++){
    const u=i/12
    for(const s of [-1,1]){
      pts.push(.068*u,.105+s*.018*(1-u*.63)-.004*sin(u*PI),.009*sin(u*PI*1.8))
    }
    const k=i*2
    if(i<12)idx.push(k,k+2,k+1,k+1,k+2,k+3)
  }
  cloth.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  cloth.setIndex(idx)
  cloth.computeVertexNormals()
  part(stem,cloth,color,0,0,0)
  part(stem,peg,pole,0,.068,0,.0028,.134,.0028)
  part(stem,ball,pole,0,.135,0,.006)
  part(stem,ball,color,0,.004,0,.026,.015,.026)
  part(stem,peg,cream,0,.003,0,.0264,.004,.0264)
  const m=rubber()
  m.side=T.DoubleSide
  return bake(stem,m)
}

// The inside of the tab is the first thing a child sees when opening
// the carton. Two pictograms explain which end blows and which end sails.
function flapGuide(){
  const page=document.createElement('canvas')
  page.width=320
  page.height=640
  const c=page.getContext('2d')
  c.translate(320,0)
  c.scale(-1,1)
  c.fillStyle='#fff4d8'
  c.fillRect(0,0,320,640)
  function path(d,color){c.fillStyle=color;c.fill(new Path2D(d))}
  c.fillStyle='#123c8e'
  c.fillRect(20,24,280,592)
  c.fillStyle='#53dce5'
  c.fillRect(28,32,264,576)
  path('M28 192 Q145 148 292 194 L292 320 L28 320Z','#27b3d6')
  path('M28 461 Q143 442 292 474 L292 608 L28 608Z','#2bb2d4')
  // Pear-shaped bellows, the direction of the puff, and the mast.
  path('M61 187 C68 94 137 136 179 157 L197 157 L197 187 L179 187 C128 203 66 254 61 187Z','#f32859')
  path('M224 137 L272 171 L224 209 L224 190 L205 190 L205 154 L224 154Z','#fff4d8')
  path('M83 440 L247 440 L218 474 L97 474Z','#173887')
  path('M134 438 L134 335 Q224 371 221 415 L144 425 L144 438Z','#4923bf')
  path('M129 436 L129 326 L137 326 L137 436Z','#ef7c22')
  c.textAlign='center'
  c.font='900 39px sans-serif'
  c.fillStyle='#102a70'
  c.fillText('SQUEEZE',160,284,215)
  c.fillText('SET SAIL',160,551,205)
  const map=new T.CanvasTexture(page)
  map.colorSpace=T.SRGBColorSpace
  return new T.MeshBasicMaterial({map,side:T.BackSide})
}

function board(name,width,height,coords,material){
  const panel=new T.PlaneGeometry(width,height)
  const [u,v,U,V]=coords,attr=panel.attributes.uv
  for(let i=0;i<attr.count;i++)
    attr.setXY(i,u+(U-u)*attr.getX(i),v+(V-v)*attr.getY(i))
  // A second, slightly inset surface represents the inside of the board.
  const box=new T.Mesh(panel,material)
  box.name='Carton • '+name
  const liner=new T.Mesh(new T.PlaneGeometry(width,height),
    name==='right'&&typeof document!=='undefined'?flapGuide():
      new T.MeshLambertMaterial({color:0xffefcf,side:T.BackSide}))
  liner.position.z=-.0004
  box.add(liner)
  return box
}
export function openCarton(map,uv){
  const {w,h,d,slide}=dims
  const shell=new T.Group(),hinge=new T.Group(),root=new T.Group(),tray=new T.Group()
  const paper=new T.MeshBasicMaterial({map})
  for(const [id,a,b,x,y,z,pitch,yaw] of [
    ['front',w,h,0,0,d/2,0,0],['back',w,h,0,0,-d/2,0,PI],
    ['left',d,h,-w/2,0,0,0,-PI/2],['top',w,d,0,h/2,0,-PI/2,0],
    ['bottom',w,d,0,-h/2,0,PI/2,0]
  ]){
    const panel=board(id,a,b,uv[id],paper)
    panel.rotation.set(pitch,yaw,0)
    panel.position.set(x,y,z)
    shell.add(panel)
  }
  hinge.position.set(w/2,0,-d/2)
  const flap=board('right',d,h,uv.right,paper)
  flap.rotation.y=PI/2
  flap.position.z=d/2
  hinge.add(flap)
  shell.add(hinge)

  const insert=new T.Group()
  part(insert,brick,blue,0,0,-.094,.45,.383,.003)
  part(insert,brick,0x0c639a,0,0,-.0917,.435,.371,.0015)
  for(const s of [-1,1]){
    part(insert,brick,blue,0,s*.19,-.002,.45,.007,.186)
    part(insert,brick,blue,s*.2225,0,-.002,.005,.376,.186)
    part(insert,brick,cream,0,s*.19,.092,.45,.007,.003)
    part(insert,brick,cream,s*.2225,0,.092,.005,.376,.003)
  }
  part(insert,brick,blue,.126,0,-.022,.005,.372,.126)
  // Two shallow bunks make contact under the solid portions of the hull.
  for(const x of [-.161,.054]){
    part(insert,brick,0x33b4ff,x,-.171,-.002,.035,.03,.164)
    part(insert,brick,cream,x,-.16,.079,.035,.008,.005)
  }
  for(const y of [-.1205,.06745])part(insert,brick,0x3785ea,.173,y,-.013,.088,.015,.155)
  // The buoy bases sit on a shared ledge. Short catches hold the poles.
  part(insert,brick,0x3286f0,-.189,-.032,0,.06,.008,.182)
  for(const z of [-.038,.038]){
    part(insert,brick,0x3286f0,-.204,.047,z,.032,.01,.012)
  }
  for(let i=0;i<7;i++)
    part(insert,ball,i%2?0x36b9e7:0x60e8f1,-.075+.023*i,.15-.012*cos(i*2.1),-.09,.004+.004*(i%3),.004+.004*(i%3),.002)
  const bed=bake(insert,rubber())
  bed.name='Fitted insert'
  const racer=blueberryRacer()
  racer.position.set(-.044,-.136,0)
  const bulb=pump().group
  bulb.position.set(.173,-.113,0)
  const flags=[flag(tangerine),flag(purple)]
  flags.forEach((f,i)=>{
    f.name='Buoy '+(i+1)
    f.position.set(-.189,-.017,(i-.5)*.076)
    f.rotation.y=-.09
  })
  tray.add(bed,racer,bulb,...flags)
  root.add(shell,tray)
  const ease=n=>T.MathUtils.smoothstep(n,0,1)
  function open(f){
    // Open the side before moving the insert. Closing reverses the order.
    hinge.rotation.y=PI/2*ease(f/.28)
    tray.position.x=slide*ease((f-.28)/.72)
    shell.position.x=tray.position.x/-2
    tray.position.x/=2
  }
  return {root,open,shell,tray,hinge,racer,bulb,flags}
}
