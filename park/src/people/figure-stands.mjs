// Modelled characters as kit props, and the stands and cases they are shown on.
//   fig_<slug>                feet at 0, real size in metres, front south. Every figure also answers to fig_<slug>_<land>,
//                             so put('fig_ollo','tide','0',x,z,ang) works like any other kit part.
//   plinth_<land>             0.45 m high, 1 m across            set the figure at y=.45
//   case_<land>               glass cabinet 1.1 x 0.8 x 2.1 m    shelves at y=.55, 1.05, 1.55; 0.42 m clear above each
//   dome_<land>               glass dome on a stand              one small piece at y=.93, up to 0.42 m
//   podium_<land> (podium)    2.4 m across with a step and rail  set the figure at y=.4
// A figure's scale is the last number of the placement: fit('fig_ollo','case') gives the scale that fits a shelf.
// name_plate('Ollo',...) writes on the plate every stand carries.
import * as T from 'three'
import {define,alias,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
import {sign} from '../style/signage.mjs'
import {FIGURES} from '../../assets/figures.bin.mjs'

export {FIGURES}
const lin=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4),LIN=Float32Array.from({length:256},(_,i)=>lin(i/255))

function decode({data,q,nv,nt,ng}){
 const raw=Uint8Array.from(atob(data),c=>c.charCodeAt(0)),P=new Int16Array(raw.buffer,0,nv*3),I=new Uint16Array(raw.buffer,nv*6,nt*3),C=raw.subarray(nv*6+nt*6)
 const part=(from,to)=>{
   const n=to-from,pos=new Float32Array(n*9),col=new Float32Array(n*9)
   for(let t=0;t<n;t++)for(let k=0;k<3;k++){const v=I[(from+t)*3+k]*3,o=t*9+k*3
     for(let a=0;a<3;a++){pos[o+a]=P[v+a]*q;col[o+a]=LIN[C[(from+t)*3+a]]}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();return g
 }
 return {solid:part(0,nt-ng),...(ng?{glow:part(nt-ng,nt)}:{}),tris:nt}
}
const byName={}
for(const f of FIGURES){
 const name='fig_'+f.slug;byName[name]=f
 define(name,null,{make:()=>decode(f)})
 for(const land of Object.keys(LANDS))alias(`${name}_${land}`,name)
}

// The scale at which a figure fits a stand: on a shelf, under a dome, or as it is.
const ROOM={case:[.9,.42,.62],dome:[.46,.42,.46],plinth:[1.6,9,1.6],podium:[2.1,9,2.1]}
export function fit(name,stand){const f=byName[name],[w,h,d]=ROOM[stand];return +Math.min(1,w/f.w,h/f.h,d/f.d).toFixed(3)}
export const TOP={plinth:.45,case:[.55,1.05,1.55],dome:.93,podium:.4}

// ---- stands. The shape of each land's foot, then the four pieces. ----
// sides of the turned body, and what is fixed round it
const SHAPE={tide:[24,'drops'],star:[8,'points'],pipe:[6,'rivets'],dig:[5,'wedges'],yard:[16,'lamps'],market:[20,'scallops'],clock:[18,'teeth'],collect:[12,'beads'],
 midway:[14,'bulbs'],paper:[10,'folds'],cloud:[18,'puffs'],orchard:[9,'pods'],crew:[4,'corners'],under:[8,'rivets']}
const skin=k=>{const L=LANDS[k];return {body:k==='paper'?L.wall[1]:L.wall[1],dark:L.wall[0],light:k==='paper'?L.wall[2]:L.wall[2],metal:L.metal[0],metal2:L.metal[1],seat:L.seat[0],glow:L.glow,pop:L.pop}}
function trim(b,k,r,y,n){
 const c=skin(k),m=SHAPE[k][1]
 b.around(n,i=>{
   const z=-r
   if(m==='drops')b.lathe([[.001,-.05],[.028,-.015],[.012,.03],[.001,.045]],0,y,z,{c:c.pop,n:6})
   else if(m==='points')b.ball(.035,0,y,z,{c:c.metal,gem:true,s:[1,1.7,.5]})
   else if(m==='rivets')b.ball(.022,0,y,z,{c:c.metal,detail:0})
   else if(m==='wedges')b.box(.07,.09,.04,0,y,z,{c:c.metal2,rz:PI/4})
   else if(m==='lamps')b.cyl(.026,.03,0,y,z,{c:i&1?c.pop:c.metal,n:8,rx:PI/2})
   else if(m==='scallops')b.cyl(.07,.022,0,y,z,{c:i&1?c.light:c.metal,n:10,rx:PI/2,s:[1,1,.8]})
   else if(m==='teeth')b.box(.05,.06,.05,0,y,z,{c:c.metal})
   else if(m==='beads')b.ball(.026,0,y,z,{c:c.metal,detail:0,s:[1,1.5,1]})
   else if(m==='bulbs')b.ball(.027,0,y,z,{c:i&1?c.pop:c.glow,detail:0,glow:true})
   else if(m==='folds')b.tri([-.07,y+.05,z],[0,y-.07,z-.02],[.07,y+.05,z],{c:i&1?c.metal:c.light})
   else if(m==='puffs')b.ball(.06,0,y,z+.02,{c:i&1?c.light:'#f2dfd0',detail:0})
   else if(m==='pods')b.ball(.035,0,y,z,{c:i&1?c.pop:c.metal,detail:0,s:[1,1.4,1]})
   else b.box(.05,.11,.05,0,y,z,{c:c.seat,bevel:.012})
 })
}
const count=(k,r)=>Math.max(4,Math.round(r*({rivets:26,corners:8,wedges:20,scallops:32,folds:32,puffs:36,points:18}[SHAPE[k][1]]||28)))
// the blank brass plate; name_plate() writes over it
const plate=(b,c,y,r,w=.36)=>{b.chamfer(w+.03,.105,.025,0,y,-r,{c:c.metal2,r:.008});b.chamfer(w,.085,.012,0,y,-r-.016,{c:'#241a36',r:.004})}
const PLATE={plinth:[.25,.51],case:[.3,.42],dome:[.62,.24],podium:[.2,1.22]}

function plinth(b,k){
 const c=skin(k),[n]=SHAPE[k]
 b.lathe([[.001,0],[.5,0],[.5,.07],[.44,.1],[.41,.34],[.47,.39],[.47,.43],[.42,.45],[.001,.45]],0,0,0,{c:c.body,n})
 b.ring(.47,.014,0,.39,0,{c:c.metal,rx:PI/2,n,m:4});b.ring(.5,.012,0,.07,0,{c:c.metal2,rx:PI/2,n,m:4})
 b.cyl(.4,.012,0,.456,0,{c:c.seat,n})
 trim(b,k,.455,.36,count(k,.47))
 plate(b,c,PLATE.plinth[0],PLATE.plinth[1]-.02)
}
function cabinet(b,k){
 const c=skin(k),W=1.1,D=.8
 b.chamfer(W,.5,D,0,.25,0,{c:c.body,r:.04});b.chamfer(W-.12,.3,.02,0,.27,-D/2,{c:c.dark,r:.008});b.box(W+.03,.035,D+.03,0,.5,0,{c:c.metal})
 b.box(W-.08,1.48,.03,0,1.26,D/2-.04,{c:c.dark})
 for(const x of[-1,1])for(const z of[-1,1])b.cyl(.022,1.48,x*(W/2-.03),1.26,z*(D/2-.03),{c:c.metal,n:6})
 for(const x of[-1,1])b.box(.008,1.46,D-.1,x*(W/2-.03),1.26,0,{c:'#cfe8ff',glass:true})
 // no pane across the front, which would grey the pieces: two glints stand for it
 for(const x of[-.44,-.38])b.box(x<-.4?.035:.012,1.4,.004,x,1.26,-D/2+.02,{c:'#eaf7ff',glass:true})
 // shelves: glass above a felt floor
 b.box(W-.1,.02,D-.1,0,.535,0,{c:c.seat})
 for(const y of[1.04,1.54]){b.box(W-.09,.016,D-.1,0,y,0,{c:'#dff4ff',glass:true});b.box(W-.09,.02,.02,0,y,-D/2+.05,{c:c.metal})}
 // lit top and crown
 b.chamfer(W+.02,.1,D+.02,0,2.05,0,{c:c.body,r:.025});b.box(W-.14,.012,D-.16,0,1.994,0,{c:c.glow,glow:true})
 b.box(W+.05,.022,D+.05,0,2.105,0,{c:c.metal})
 b.at(0,0,0,0,()=>{for(let i=-3;i<=3;i++)b.at(i*.15,0,D/2,0,()=>trim(b,k,D,2.06,1))})
 b.lathe([[.14,0],[.11,.04],[.03,.07],[.001,.12]],0,2.11,0,{c:c.metal,n:SHAPE[k][0]})
 plate(b,c,PLATE.case[0],D/2+.012)
}
function dome(b,k){
 const c=skin(k),[n]=SHAPE[k]
 b.lathe([[.001,0],[.3,0],[.29,.05],[.13,.12],[.1,.5],[.13,.78],[.3,.86],[.32,.9],[.001,.9]],0,0,0,{c:c.body,n})
 b.ring(.32,.014,0,.9,0,{c:c.metal,rx:PI/2,n:20,m:4});b.ring(.11,.014,0,.5,0,{c:c.metal2,rx:PI/2,n,m:4})
 b.cyl(.28,.03,0,.915,0,{c:c.seat,n:20})
 trim(b,k,.3,.87,count(k,.3))
 // glass at the back only, a glint and a rim in front
 const bell=[[.29,.92],[.29,1.24],[.25,1.36],[.17,1.43],[.06,1.465],[.001,1.47]]
 b.lathe(bell,0,0,0,{c:'#d8f0ff',n:12,arc:PI,ry:PI/2,glass:true});b.lathe(bell,0,0,0,{c:'#ffffff',n:1,arc:.2,ry:-.7,glass:true})
 for(const a of[-PI/2,PI/2])b.bar(bell.map(([r,y])=>[r*sin(a),y,0]),.006,{c:c.metal,n:4,smooth:false})
 b.ball(.035,0,1.49,0,{c:c.metal,detail:0})
 b.bar([[0,.6,-.1],[0,PLATE.dome[0],-PLATE.dome[1]+.02]],.015,{c:c.metal2,n:4,smooth:false})
 plate(b,c,PLATE.dome[0],PLATE.dome[1],.3)
}
function podium(b,k){
 const c=skin(k),[n0]=SHAPE[k],n=Math.max(8,n0)
 b.lathe([[.001,0],[1.2,0],[1.2,.18],[1.02,.2],[1.02,.37],[1.06,.4],[.001,.4]],0,0,0,{c:c.body,n})
 b.cyl(.96,.012,0,.406,0,{c:c.seat,n});b.ring(1.2,.02,0,.18,0,{c:c.metal,rx:PI/2,n,m:4});b.ring(1.05,.022,0,.39,0,{c:c.metal,rx:PI/2,n,m:4})
 trim(b,k,1.04,.29,count(k,1))
 // rail on posts round the step, open at the front
 const R=1.13,N=12,at=a=>[R*sin(a),R*cos(a)]
 const arc=[];for(let i=2;i<=N-2;i++){const a=PI+tau*i/N,[x,z]=at(a);b.cyl(.022,.66,x,.51,z,{c:c.metal2,n:6});b.ball(.036,x,.86,z,{c:c.metal,detail:0});arc.push([x,.83,z])}
 b.bar(arc,.022,{c:c.metal,n:5,smooth:false})
 plate(b,c,PLATE.podium[0],PLATE.podium[1]-.02,.44)
}
for(const k of Object.keys(LANDS))for(const [kind,make] of [['plinth',plinth],['case',cabinet],['dome',dome],['podium',podium]])define(`${kind}_${k}`,b=>make(b,k))
define('podium',b=>podium(b,'collect'))

// Lettering for a stand's plate. x, z, ang are the stand's own; y the floor it stands on.
export function name_plate(text,stand,land,level,x,y,z,ang=0){sign({kind:'name',stand,land,level,x,y,z,ang,text})}
