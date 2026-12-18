import {Group,Shape} from 'three'
import {bead,box,disc,hoop,merge,panel,post,step,white} from './gearbench-parts.js'
import {amber,cocoa,lime,pale,spring,wire} from './sproutlab-parts.js'
import {chime,oval} from './gardenbench-parts.js'
import {finishRail} from './first-play-trails.js'

const {PI,sin,cos}=Math
const pink=0xff245f,purple=0xaf21ea,aqua=0x35efeb,berry=0x611194
const track=(i,f)=>[(i?122:-122)+77*sin(4*PI*f),176+369*f,77*cos(4*PI*f)]
function race(){
  const g=new Group()
  oval(g,berry,0,33,0,426,66,310)
  oval(g,pink,0,27,0,428,11,318)
  for(let j=0;j<20;j++){
    const a=j*PI/10
    bead(g,[0x662bb3,0xa32cda,0xc431e4,0x6e59ff][j%4],180*sin(a),98,116*cos(a),37,75,42)
    bead(g,aqua,208*sin(a),96,153*cos(a),7,38,6)
  }
  for(const [y,r,c] of [[149,167,purple],[162,165,white],[171,168,berry]])
    oval(g,c,0,y,0,r*2,13,r*1.32)
  for(let i=0;i<2;i++){
    post(g,amber,i?122:-122,350,0,12,399)
    const spiral=Array.from({length:41},(_,j)=>track(i,j/40))
    wire(g,lime,16,spiral,56)
    wire(g,spring,6,spiral.map(([x,y,z])=>[x,y+12,z]),56)
    bead(g,amber,i?122:-122,551,0,17)
  }
  disc(g,berry,0,158,138,25,38)
  disc(g,white,0,158,161,14,12)
  const rail=finishRail(g)
  return merge('Bloom Turbo • spiral tracks',g).add(rail)
}
function starter(){
  const g=new Group(),s=new Shape()
  s.moveTo(0,-42)
  s.bezierCurveTo(-91,21,-21,68,0,27)
  s.bezierCurveTo(21,68,91,21,0,-42)
  panel(g,pink,s,0,17,4)
  wire(g,pale,5,[[-35,18,11],[-24,30,11],[-12,29,11]])
  wire(g,white,4,[[0,23,-12],[0,106,-12]],4)
  return merge('Bloom Turbo • heart tab',g)
}
function clockKey(){
  const g=new Group()
  wire(g,0xb6c8ee,12,[[-42,0],[6,0]])
  for(const y of [-26,26])hoop(g,white,-54,y,0,24,9)
  return merge('Bloom Turbo • winding key',g)
}
function racer(i){
  const carriage=new Group(),g=new Group()
  const name='Bloom Turbo • '+(i?'violet':'coral')
  post(g,cocoa,0,17,0,39,12)
  post(g,white,0,25,0,41,7)
  post(g,amber,0,47,0,17,39)
  const petals=[]
  for(let k=0;k<3;k++){
    const petal=new Group(),pivot=new Group()
    panel(petal,i?purple:pink,[[-23,0],[-32,32],[0,79],[32,32],[23,0]],0,21,4)
    wire(petal,i?0xff84ef:0xff8563,5,[[0,4,11],[0,67,11]],4)
    const blade=merge(name+' plate '+(k+1),petal)
    blade.position.set(0,29,21)
    pivot.rotation.y=k*2*PI/3
    pivot.add(blade)
    carriage.add(pivot)
    petals.push(blade)
  }
  const banner=new Group()
  wire(banner,white,3,[[0,0],[0,119]])
  for(let k=0;k<8;k++)
    box(banner,(k%2+Math.floor(k/4))%2?white:cocoa,(k%4+.5)*17,88+17*Math.floor(k/4),0,17,17,8)
  const flag=merge(name+' flag',banner)
  flag.position.y=44
  carriage.add(merge(name+' hub',g),flag)
  carriage.name=name+' pod'
  return {carriage,run(f,open){
    carriage.position.set(...track(i,f))
    for(const blade of petals)blade.rotation.x=-.242+1.255*open
    flag.visible=open>0
    flag.scale.y=Math.max(.001,open)
    flag.rotation.y=(1-open)*PI
  }}
}
export function bloomTurbo(){
  const root=new Group(),heart=starter(),key=clockKey(),pods=[racer(0),racer(1)]
  key.position.set(-194,90,0)
  root.add(race(),heart,key,...pods.map(p=>p.carriage))
  function pose(stage,t,round){
    const pull=stage?step(0,.144,t)-step(.147,.392,t):0
    heart.position.set(0,111-57*pull,185)
    const reset=step(0,1,t)
    key.rotation.x=stage?4*PI*step(.12,1.51,t):-4*PI*reset
    for(const [i,pod] of pods.entries()){
      // The alternating winner trails at the first bend, then overtakes.
      const win=i===round%2
      const f=stage?win?step(.236,1.492,t):.801*step(.114,1.566,t):
        (win?1:.801)*(1-step(.218,1,t))
      const bloom=win?(stage?step(1.48,1.788,t):1-step(0,.218,t)):0
      pod.run(f,bloom)
    }
  }
  return {root,pose,preview:[1,1.9,0],duration:stage=>stage?1.85:1.02,
    notes:stage=>chime(stage?[1,5,9,7,11,14,10,15,19,22,28]:[15,12,9,5,1],.158,2260)}
}
