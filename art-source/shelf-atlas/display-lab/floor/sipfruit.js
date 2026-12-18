// The living preserves crest. Millimetres, +Y up, +Z toward the samples.
// The eyes sit in the gap between the crown and the lower crystal. Each
// of the six spoon stems has its own joint inside the top of the fruit.
import {
  BufferGeometry,Color,Float32BufferAttribute,Group,MeshPhongMaterial
} from 'three'
import {part,bake} from './wonder.js'
import {bean,group,line,turn,PI,sin,cos} from './treats-parts.js'
import {star} from './dipper.js'

const gold=0xffb529,bronze=0xe97712,ink=0x3e052b,cream=0xfff9d2
const jelly=new MeshPhongMaterial({vertexColors:true,specular:0xeebba8,shininess:59})
const metal=new MeshPhongMaterial({vertexColors:true,specular:0xffe7ab,shininess:34})
const amber=new MeshPhongMaterial({vertexColors:true,specular:0xe69323,shininess:37})
const orange=[0xff8113,0xf56610,0xe74c07,0xffa516,0xffbf27,0xf97609,0xff9d0d]
const plum=[0x430021,0x3a082a,0x520628,0x5b0625]
const lower=[0xfb6500,0xfd7a15,0xe64907,0xed5509,0xd93405,0xff9100]
const colors=[0x5c18cd,0xffa90a,0xd80666,0xe30630,0x06c9c6,0xff532a]
const glass=[0xd8b7ff,0xfff5b8,0xffc6f1,0xffd0b6,0xcefff9,0xffe6ac]

// One manifold with deliberate breaks between the amber facets. The
// aperture is narrower at the temples, then closes to a dark hairline.
export function cutGem(){
  const n=24,p=[],c=[],tone=new Color()
  const rings=[
    [0,-210,0],[52,-165,.32],[127,-113,-.3],[187,-72,.27],
    [222,-37,-.22],[234,'chin',0],[236,'lip',0],[228,'low',0],
    [226,'high',0],[235,'rim',0],[233,'brow',0],[210,109,.32],
    [162,148,-.22],[96,172,.22],[42,182,-.04],[0,185,0]
  ].map(([r,height,offset])=>Array.from({length:n},(_,j)=>{
    const a=(j+offset)*2*PI/n
    const gap=Math.max(0,cos(a))**1.69
    const low=15-42*gap,high=17+51*gap
    const h=typeof height==='number'?height:({
      chin:low-8,lip:low-3,low,high,rim:high+3,brow:high+9
    })[height]
    return [r*sin(a),h,r*.803*cos(a)]
  }))
  const tri=(a,b,d,t)=>{
    p.push(...a,...b,...d)
    const {r,g,b:blue}=tone.setHex(t)
    for(let i=0;i<3;i++)c.push(r,g,blue)
  }
  for(let k=0;k<rings.length-1;k++)for(let j=0;j<n;j++){
    const r=rings[k],s=rings[k+1]
    const a=r[j],b=r[(j+1)%n],e=s[(j+1)%n],d=s[j]
    const palette=k===7?plum:k===5||k===9?[gold,0xffbd47]:k===6||k===8?[0xa92419,0xc93a10]:
      k>9?orange:lower
    const m=(k*113+j*7+j*j*3+Math.floor(j/4))%palette.length
    const dark=palette[m],sun=palette[(m+2+k)%palette.length]
    if(k===0)tri(a,e,d,dark)
    else if(k===rings.length-2)tri(a,b,e,sun)
    else if((k+j)%2){tri(a,b,d,dark);tri(b,e,d,sun)}
    else{tri(a,b,e,sun);tri(a,e,d,dark)}
  }
  const geom=new BufferGeometry()
  geom.setAttribute('position',new Float32BufferAttribute(p,3))
  geom.setAttribute('color',new Float32BufferAttribute(c,3))
  geom.computeVertexNormals()
  return geom
}

function body(){
  const g=group()
  part(g,cutGem(),null,0,0,0)
  for(const side of [-1,1]){
    const trail=Array.from({length:34},(_,i)=>{
      const f=i/33,a=f*PI*2.5+.44,r=49-43*f
      return [side*(89-cos(a)*r),-160+sin(a)*r,19+34*f]
    })
    line(g,0x9b0c74,11,trail,35)
    bean(g,0xf7359b,...trail.at(-1),10)
    bean(g,0xfd84c4,side*84,-116,41,12,4,6)
  }
  for(const [a,h,r,size] of [[-.73,99,217,13],[-.54,133,177,7],[.94,-52,209,9]]){
    const glint=star(g,cream,r*sin(a),h,r*.81*cos(a)+7,size,.23)
    glint.rotation.y=a
  }
  const stone=bake(g,amber)
  stone.name='Sipfruit • cut amber and curls'
  return stone
}

function eye(g,k){
  const a=k*.562
  const socket=group(g,226*sin(a),22,181*cos(a))
  socket.rotation.y=a*.852
  const r=k===0?43:30
  const lens=group(),dot=group()
  bean(lens,0x9a250f,0,0,4,r+3,r+3,11)
  bean(lens,0xffaa03,0,0,9,r,r,16)
  bean(lens,0xffe33b,0,-r*.407,19,r*.804,r*.496,7)
  bean(dot,ink,0,0,0,r*.517,r*.559,r*.218)
  bean(dot,0x220c39,1,r*.109,r*.117,r*.451,r*.361,r*.156)
  bean(dot,0xfff8dc,-r*.197,r*.231,r*.264,r*.181)
  bean(dot,0xffffff,r*.233,r*.081,r*.27,r*.072)
  const gem=bake(lens,jelly),pupil=bake(dot,jelly)
  gem.name='Sipfruit • eye '+(k+2)
  pupil.name='Sipfruit • glint '+(k+2)
  socket.add(gem,pupil)
  return (x,y,blink)=>{
    socket.scale.y=1-.958*blink
    pupil.position.set(r*x*.398,r*(.184+y*.299),25)
  }
}

function spoon(parent,i){
  const k=Math.min(i,5-i),side=i<3?-1:1
  const pivot=group(parent,side*(96-k*36),124+15*k,-24+9*k)
  const g=group(),h=[-71,72,199][k],x=[306,301,245][k]
  const tip=[side*x,h,69]
  const path=[
    [0,-14,0],[side*(44-k*12),73,2],
    [side*(120-k*4),[79,137,206][k],32],
    [side*(x-73),h+23,61],tip
  ]
  line(g,bronze,14.6,path,21)
  line(g,gold,10.9,path.map(([a,b,c])=>[a,b+6,c+6]),21)
  const spoon=group(g,...tip)
  spoon.rotation.z=-side*.106
  spoon.rotation.x=.174
  const scoop=group(spoon)
  scoop.scale.set(1.348,.96,.834)
  turn(scoop,gold,[[0,-27],[43,-22],[62,-10],[77,9],[83,26],[82,33],
    [77,34],[70,19],[53,3],[36,-5],[0,-7]],22)
  turn(scoop,0xffd66e,[[36,-6],[60,7],[70,20],[78,33],[73,21],[55,6],[36,-6]],22)
  bean(scoop,colors[i],0,15,0,66,22,63)
  for(const [j,[u,v,z,r]] of [[-45,29,18,24],[-11,33,31,29],[34,27,20,24],
    [31,34,-19,23],[-39,39,-20,26],[3,53,-2,32],[23,66,-12,21]].entries()){
    const blob=group(spoon,u,v,z)
    bean(blob,colors[i],0,0,0,r,r*(.82+(j%3)*.073),r)
    bean(blob,glass[i],-r*.34,r*.438,r*.773,r*.215,r*.116,r*.15)
  }
  if(!i){
    const drop=group(spoon,-24,-18,0)
    turn(drop,0xff9316,[[0,-189],[25,-183],[37,-162],[39,-142],[26,-109],
      [10,-64],[5,-29],[19,2],[0,6]],14)
    bean(drop,cream,-16,-136,31,6,21,6)
  }
  const casting=bake(g,metal)
  casting.name='Sipfruit • spoon '+(i+1)
  pivot.add(casting)
  return {pivot,side,tip}
}

export function sipfruit(parent){
  const fruit=new Group(),face=group(fruit)
  fruit.name='Six Spoons • Sipfruit'
  parent.add(fruit)
  face.add(body())
  const eyes=[-1,0,1].map(k=>eye(face,k))
  const spoons=colors.map((_,i)=>spoon(face,i))
  function pose(time,index=-1,lift=0){
    const v=Math.min(1,Math.max(0,lift)),a=spoons[index]?.side??0
    fruit.position.y=14*sin(time*2.23)+18*v
    fruit.rotation.y=.093*sin(time*1.145)+.137*a*v
    face.rotation.z=.13+.028*sin(time*1.62)-.065*a*v
    const blink=Math.max(0,(cos(time*1.67)-.982)/.018)
    for(const eye of eyes)eye(.297*sin(time*1.58)+a*.685*v,.137*cos(time*2)+v*.556,blink)
    for(const [i,{pivot,side}] of spoons.entries()){
      const selected=i===index?v:0
      pivot.rotation.x=.034*sin(time*1.731+i*1.22)+.127*selected
      pivot.rotation.z=side*(.042*cos(time*1.64+i*1.084)+.193*selected)
      pivot.scale.setScalar(1+.065*selected)
    }
  }
  pose(1.4)
  return {fruit,pose,spoons}
}
