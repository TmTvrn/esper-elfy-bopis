import {
  BufferGeometry,CircleGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial
} from 'three'
import {part} from './wonder.js'
import {box,post} from './gearbench-parts.js'
import {PI,sin,cos,group,label,finish} from './treats-parts.js'
import {glassPress} from './scentbar-art.js'

export const editions=[
  ['retail__vitra-floor-track-tiles','face',[0,0,512,512]],
  ['retail__vitra-floor-track-tiles','mark',[0,125,512,261]]
]
export function stonePrints(embedded,onReady){
  const cells=[[8,8,512,512],[536,8,328,167]]
  function tickets(type){
    type(0,'','#172a42','#172a42','12px serif')
    type(1,'','#182547','#182547','12px serif')
  }
  const press=glassPress({editions,cells,width:896,height:548,tickets},embedded,onReady)
  // Warm shop lights reflected in the marble only. The adjacent matte
  // aisle and the level silver inlay keep their ordinary finish.
  const print=press.surface.onBeforeCompile
  press.surface.customProgramCacheKey=()=> 'Vitra marble'
  press.surface.onBeforeCompile=shader=>{
    print(shader)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      #ifdef USE_MAP
        if(sheen>1.5 && sheen<2.5 && vMapUv.x<.59){
          vec3 ray=reflect(-normalize(vViewPosition),nonPerturbedNormal);
          float u=ray.x+.24*ray.y;
          float bar=1.-smoothstep(.015,.108,abs(u+.27));
          float band=1.-smoothstep(.032,.19,abs(u-.685));
          float vein=smoothstep(.003,.087,diffuseColor.b);
          outgoingLight+=vec3(.91,.54,.245)*(.219*bar+.137*band)*(.42+.58*vein);
        }
      #endif
      #include <opaque_fragment>
    `)
  }
  return press
}

const grout=0x273446,brass=0xd28b48,copper=0xe58742,black=0x0b1320,trim=0x759499
export const radius=390,side=radius*2,run=side*2+PI*radius
// The path starts at the empty cradle, leaves on the straight tile,
// crosses two true quarter circles and returns to the occupied cradle.
export function route(s){
  const t=s*run
  if(t<=side)return [-1170+t,-780,0]
  const arc=(t-side)/radius
  if(arc>=PI)return [-390-(arc-PI)*radius,0,PI]
  return [-390+radius*sin(arc),-390-radius*cos(arc),arc]
}

function strip(from,to,half,n=32){
  const geometry=new BufferGeometry(),positions=[],index=[]
  for(let i=0;i<=n;i++){
    const [x,z,a]=route(from+(to-from)*i/n)
    for(const sign of [-1,1])positions.push(x-sign*half*sin(a),0,z+sign*half*cos(a))
    const j=i*2
    if(i)index.push(j-2,j-1,j,j-1,j+1,j)
  }
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

function track(g,from,to,sections=27){
  for(const [half,c,y] of [[17,black,5.6],[11,copper,6.1],[2,brass,6.6]])
    part(g,strip(from,to,half,sections),c,0,y,0)
}
function stone(g,x,z){
  box(g,grout,x,1,z,780,2,780)
  box(g,trim,x,2.2,z,771,1,771)
  label(g,0,x,3,z,764,764).rotation.x=-PI/2
}
function pair(g,x,z,angle){
  const marks=group(g,x,0,z)
  marks.rotation.y=angle
  for(const side of [-1,1])for(const k of [-1,1]){
    post(marks,black,k*25,4,side*42,11,1.8)
    post(marks,k<0?brass:trim,k*25,5,side*42,7.5,1.6)
  }
}
function circle(g,c,y,r){
  return part(g,new CircleGeometry(r,96).rotateX(-PI/2),c,0,y,0)
}

export function tiles(press){
  const base=group(),tile=group()
  for(const x of [-780,0])for(const z of [-780,0])stone(base,x,z)
  // The circular bearing fits inside the square module, so a partial
  // turn never sweeps over either neighbouring stone.
  circle(base,black,3.35,369)
  circle(base,trim,3.68,364)
  circle(base,black,4,360)
  circle(tile,0xffffff,4.4,354).panel=0
  for(let i=0;i<32;i++){
    const notch=group(tile)
    notch.rotation.y=i*PI/16
    box(notch,i%4?trim:brass,0,5,343,i%4?4:8,1.2,i%4?11:19)
  }
  for(const [x,z,a] of [[-390,-780,0],[0,-390,PI/2],[-390,0,PI]])pair(base,x,z,a)
  // The print is read from the scooter's side of the starting strip.
  const start=group(base,-898,0,-984)
  start.rotation.y=PI
  label(start,1,0,5,0,268,136).rotation.x=-PI/2
  for(const s of [-1,1])box(start,trim,s*162,4,0,3,1,168)
  const cut=Math.asin((3-(354/radius)**2)/(2*Math.SQRT2))-PI/4
  const end=side/run,a=(side+radius*(PI/2+cut))/run,b=(side+radius*(PI-cut))/run
  track(base,0,end,2)
  track(base,end,.5)
  track(base,.5,a,5)
  track(tile,a,b,30)
  track(base,b,1-end,5)
  track(base,1-end,1,2)
  return {paving:finish(press,base,'Vitra inlay'),disc:finish(press,tile,'Copper corner')}
}

export function glow(){
  const current=new Mesh(strip(0,1,2.5,192),new MeshBasicMaterial({color:0xffedb0}))
  current.position.y=7.2
  current.name='Copper current'
  const pulse=new Mesh(new CircleGeometry(14,20).rotateX(-PI/2),new MeshBasicMaterial({color:0xfffbec}))
  pulse.name='Charge pulse'
  function light(progress){
    current.visible=progress>0
    current.geometry.setDrawRange(0,6*Math.floor(192*progress))
    pulse.visible=progress>0&&progress<1
    const [x,z]=route(progress)
    pulse.position.set(x,8,z)
    pulse.scale.setScalar(Math.min(1,Math.max(0,(x+1170)/14)))
  }
  return {current,pulse,light}
}
