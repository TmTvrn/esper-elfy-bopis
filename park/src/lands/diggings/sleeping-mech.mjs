// Understone: a giant mech asleep along the back wall. Its shell plates are the shelf alcoves, its raised hand points a soft
// green light at the build table. Coordinates are the plan's.
import {LANDS} from '../../style/lands.mjs'
import {mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {define,place} from '../../core/prop-kit.mjs'
import {hero,lean} from '../../core/lean-builder-flat.mjs'
import {mover} from '../switchyard/turntable-court.mjs'
import {every} from '../../core/clock.mjs'
import {strata} from '../switchyard/canyon-hall.mjs'
const RED='#d8472c',RED2='#7c1f2c',BONE='#ecd9c0',BONE2='#a08a8c',[BRASS,BRASS2]=LANDS.dig.metal,JADE='#3df0b4',ROCK='#3d2768',ROCK2='#6b43a5'
const shell=(b,w,h,d,x,y,z,o={})=>b.chamfer(w,h,d,x,y,z,{r:Math.min(w,h,d)*.28,c:[RED2,RED],...o})
const screw=(b,x,y,z,r=.13)=>{b.cyl(r,.08,x,y,z,{c:BRASS,n:12,rx:PI/2});b.box(r*1.3,.03,.03,x,y,z-.05,{c:BRASS2,rz:.7});b.box(r*1.3,.03,.03,x,y,z-.05,{c:BRASS2,rz:.7+PI/2})}
// One arched plate of the shell: faceted hood from a to c, open below, h high at the crown.
function hood(b,x,w,h,z,d,o={}){
 const N=8,pt=(i,f,y=0)=>{const t=PI*i/N;return [x-w/2*f*cos(t),.0+h*.42+(h*.58)*sin(t)*f+y]}
 for(let i=0;i<N;i++){
  const a=pt(i,1),c=pt(i+1,1),e=pt(i,.76),g=pt(i+1,.76),tone=mix(o.c||RED,i%2?'#ff9a5c':'#7c1f2c',i%2?.12:.22)
  const q=(p,r,s,t,k)=>{b.tri(p,s,r,{c:k});b.tri(p,t,s,{c:k});b.tri(p,r,s,{c:k});b.tri(p,s,t,{c:k})}
  q([...e,z],[...g,z],[...c,z+.18],[...a,z+.18],tone)                                   // front bevel
  q([...a,z+.18],[...c,z+.18],[c[0],c[1]-.1,z+d],[a[0],a[1]-.1,z+d],mix(tone,'#ffd0a0',.12)) // back over the wall
  q([...g,z],[...e,z],[...e,z+d*.7],[...g,z+d*.7],'#4a1826')                             // inside
  b.bar([[...e,z-.02],[...g,z-.02]],.045,{c:BRASS,n:5,smooth:false})
 }
 for(const s of [-1,1]){b.box(w*.08+.06,h*.44,.5,x+s*w*.46,h*.22,z+.25,{c:[RED2,mix(RED,'#7c1f2c',.2)],bevel:.04});b.box(w*.08+.12,.16,.56,x+s*w*.46,.13,z+.25,{c:BRASS2})}
 b.box(w*.66,.05,.08,x,h*.74,z+.1,{c:'#ffcf7a',glow:true})
}
function rings(b,x,y,z,r,l,o={}){b.cyl(r*.82,l,x,y,z,{c:'#3b3040',n:12,...o});}
function finger(b,p,q,r){                                    // one bone segment with its jade cuff
 b.bar([p,q],t=>r*(1-.22*t),{c:[BONE2,BONE],n:7,seg:1,smooth:false});const m=[0,1,2].map(i=>p[i]+(q[i]-p[i])*.12),e=[0,1,2].map(i=>p[i]+(q[i]-p[i])*.2);b.bar([m,e],r*1.06,{c:JADE,n:7,glow:true,smooth:false})
 b.ball(r*.8,...p,{c:'#4a3a48',detail:1})
}
function mech(b){
 for(const [x,w,h] of [[-1.05,2.5,3],[1.45,2.55,3.25],[3.9,2.4,3]])hood(b,x,w,h,68.35,1.55)
 // rock closes the slot over the hoods; warm seams run through it
 for(let i=0;i<12;i++){const x=i<6?-3.7+i*.18:5.6+(i-6)*.22;b.ball(.62,x,3.0+.7*((i*7%5)/5),69.55,{c:[ROCK,ROCK2],detail:0,ry:i,s:[1.2,1,.7]});b.ball(.6,x+.3,4.3,69.3,{c:[ROCK,ROCK2],detail:0,ry:i*2,s:[1.2,.8,.9]})}
 // back and shoulder humps
 // One broad back fills the wall above the alcoves, cut into plates that overlap like tiles.
 const back=[[-2.6,2.3],[-2.75,3.3],[-2.2,4.25],[-1,4.72],[1.2,4.86],[3.4,4.76],[4.9,4.3],[5.4,3.2],[5.2,2.3]];b.slab(back,.9,0,0,69.4,{c:['#5a1626',RED2],bevel:.05})
 for(const [x,y,w,h,z,c] of [[-1.75,3.55,1.5,1.5,68.72,RED],[-.35,3.95,1.6,1.5,68.6,'#e25a30'],[1.2,3.98,1.7,1.7,68.52,RED],[2.85,3.9,1.75,1.6,68.46,'#e25a30'],[4.3,3.6,1.5,1.5,68.55,RED]]){b.slab([[-w/2,-h*.42],[-w*.34,-h*.55],[w*.34,-h*.55],[w/2,-h*.42],[w*.46,h*.3],[w*.2,h*.5],[-w*.2,h*.5],[-w*.46,h*.3]],.3,x,y,z,{c:[mix(c,'#5a1626',.5),c],bevel:.08});b.bar([[x-w*.4,y-h*.5,z-.24],[x+w*.4,y-h*.5,z-.24]],.03,{c:BRASS,n:5,smooth:false})}
 for(let i=0;i<4;i++)b.ring(.36,.06,1.16+i*.1,3.7,68.1,{c:i%2?BRASS:'#4a3a48',n:12,ry:PI/2})
 screw(b,1.2,3.6,68.28,.16);screw(b,-1.75,3.7,68.48,.13)
 for(const [x,y] of [[1,4.3],[1.3,4.12],[-.3,4.25]])b.box(.42,.06,.03,x,y,68.28,{c:JADE,glow:true,rz:-.12})
 // the head, resting on the last hood, turned a little to the door
 b.at(5.2,3.2,67.35,-.32,()=>{
  b.lathe([[.55,-.72],[.86,-.5],[.98,-.05],[.88,.42],[.5,.74],[.001,.82]],0,0,0,{c:[BONE2,BONE],n:9,s:[1.08,1,.9],rz:.12})
  b.lathe([[1.06,-.02],[1.0,.38],[.6,.84],[.001,.96]],0,.04,.06,{c:[RED2,RED],n:9,s:[1.12,1,.98],rz:.12});b.box(.36,1.0,.2,.05,.35,-.86,{c:[RED2,RED],bevel:.05,rz:.12})
  for(const [x,y] of [[-.3,-.1],[.3,-.16],[.02,-.42]]){b.box(.27,.27,.08,x,y,-.84,{c:'#4a3a48',rz:PI/4});b.box(.2,.2,.08,x,y,-.87,{c:JADE,rz:PI/4,glow:true})}   // three eyes, dimmed in sleep
  b.bar([[-.16,-.6,-.72],[0,-.64,-.74],[.18,-.6,-.7]],.02,{c:'#4a3a48',n:5})
  for(const s of [-1,1]){screw(b,s*.72,.42,-.62,.12);b.bar([[s*.4,.85,0],[s*.5,1.05,-.1],[s*.8,1.12,-.35],[s*.9,.98,-.5]],.05,{c:BRASS,n:7});b.ball(.1,s*.9,.95,-.52,{c:JADE,glow:true,detail:0})}
 },1.22)
 for(let i=0;i<3;i++)b.ring(.5-.03*i,.09,4.35-.1*i,3.15,68.2,{c:i%2?BRASS:'#4a3a48',n:12,ry:PI/2-.3})
 // cockpit window in the chest: somebody has tea in there
 b.at(3.0,3.72,68.12,0,()=>{b.slab([[-.75,-.2],[-.5,-.4],[.5,-.4],[.75,-.2],[.75,.2],[.5,.4],[-.5,.4],[-.75,.2]],.16,0,0,0,{c:BRASS,bevel:.02});b.box(1.2,.58,.04,0,0,-.1,{c:['#5a2a4a','#ffb861'],glow:true})
  b.ball(.17,.1,-.1,-.12,{c:'#4a86a8',detail:1,s:[1,1.1,.4]});b.bar([[-.02,.05,-.14],[-.1,.2,-.14]],.03,{c:'#4a86a8',n:4});b.bar([[.2,.06,-.14],[.32,.18,-.14]],.03,{c:'#4a86a8',n:4});b.box(.5,.05,.05,-.3,-.22,-.13,{c:BRASS2});b.cyl(.06,.09,-.3,-.16,-.13,{c:BONE,n:8})
  for(const s of [-1,1])b.ball(.022,.1+s*.06,-.05,-.2,{c:'#221428',detail:0})})
 // the arm comes over the room under the ceiling; the hand hangs, one finger lights the work
 const S=[-1.6,3.95,68.2],E=[-1.9,4.1,65.9],W=[-.2,4.02,64.2]
 b.ball(.62,...S,{c:[RED2,RED],detail:1,s:[1,.9,1]});b.bar([S,E],.3,{c:'#4a3a48',n:8,smooth:false})
 b.bar([[-1.68,3.98,67.6],[-1.86,4.08,66.2]],.45,{c:[BONE2,BONE],n:7,smooth:false});b.ball(.4,...E,{c:'#4a3a48',detail:1});for(const t of [-.12,.12])b.ring(.41,.05,E[0]+t,E[1],E[2],{c:BRASS,n:12,ry:PI/2})
 b.bar([E,W],.26,{c:'#4a3a48',n:8,smooth:false});b.bar([[-1.6,4.08,65.6],[-.5,4.03,64.5]],.42,{c:[RED2,RED],n:7,smooth:false});b.bar([[-.62,4.04,64.62],[-.5,4.03,64.5]],.44,{c:JADE,n:7,glow:true,smooth:false})
 b.chamfer(1.05,.5,.9,.1,3.98,63.9,{c:[RED2,RED],r:.12,ry:-.6});screw(b,.0,4.0,63.36,.1)
 const K=[[.95,3.85,63.45],[1.28,3.35,63.4],[1.42,2.72,63.42]];finger(b,[.5,3.95,63.6],K[0],.17);finger(b,K[0],K[1],.18);finger(b,K[1],K[2],.17)
 for(const [x,z] of [[.35,63.15],[-.15,63.0]]){finger(b,[x-.1,3.9,63.5],[x+.2,3.65,z],.16);finger(b,[x+.2,3.65,z],[x+.32,3.15,z-.1],.15)}
 finger(b,[-.35,3.85,63.7],[-.5,3.35,63.45],.16)
 b.cyl(.1,.05,1.42,2.66,63.42,{c:JADE,n:8,glow:true})
 // cables along the ceiling
 for(let k=0;k<4;k++)b.bar([[-3.8+k*.5,4.55,66.6],[-1.5+k*.4,4.15-.12*k,66.8],[1.2,4.5,67.1],[3.9,4.35-.1*k,67.2]],.03,{c:k%2?BRASS:BRASS2,n:5})
}
// Round table for trying kits: agate ring, lit windows round the drum, parts trays, two half-built robots.
define('north_buildtable',b=>{lean(b);
 b.lathe([[1.0,0],[1.12,.06],[1.05,.14],[.98,.62],[1.2,.74],[1.24,.8],[1.2,.84],[.001,.84]],0,0,0,{c:[BRASS2,'#8a5a78'],n:24});b.ring(1.22,.035,0,.8,0,{c:BRASS,n:28,rx:PI/2});b.cyl(1.08,.02,0,.85,0,{c:'#d9b8c4',n:24});b.cyl(.55,.02,0,.865,0,{c:'#a97fc0',n:18})
 b.around(10,()=>{b.slab([[-.2,.2],[.2,.2],[.24,.5],[0,.62],[-.24,.5]],.05,0,0,-1.03,{c:'#ffb24a',glow:true});b.bar([[-.29,.12,-1.06],[-.27,.6,-1.04]],.025,{c:BRASS,n:5,smooth:false})})
 const bot=(x,z,a,k,c)=>b.at(x,.86,z,a,()=>{for(const s of [-1,1]){b.chamfer(.09,.16,.13,s*.07,.08,0,{c:[mix(c,'#3a1826',.4),c]});b.chamfer(.09,.2,.1,s*.19,.29,-.01,{c:BONE,rz:s*.3})};b.chamfer(.24,.2,.17,0,.28,0,{c:[mix(c,'#3a1826',.35),c]});b.box(.07,.07,.02,0,.3,-.095,{c:JADE,glow:true,rz:PI/4});b.chamfer(.15,.12,.13,0,.44,0,{c:BONE});for(const s of [-1,1])b.box(.03,.03,.02,s*.035,.45,-.07,{c:JADE,glow:true})},k)
 bot(0,.05,.2,1.25,RED);bot(.62,.4,-.6,.8,'#4a86c8')
 for(const [x,z,a,c] of [[-.45,-.62,.2,RED],[.5,-.6,-.25,'#ffb24a'],[-.75,.25,1.2,'#7d62ad']])b.at(x,.87,z,a,()=>{for(const u of [-.17,0,.17]){b.box(.012,.02,.3,u,.01,0,{c})};for(const v of [-.14,.14])b.box(.36,.02,.012,0,.01,v,{c});for(const [u,v] of [[-.09,.06],[.08,-.06],[.09,.08],[-.08,-.07]])b.box(.07,.03,.06,u,.015,v,{c:mix(c,'#ffffff',.2),ry:u*9})})
 for(const [x,z] of [[.1,.75],[-.3,.7]]){b.cyl(.09,.14,x,.93,z,{c:[BRASS2,BRASS],n:8});for(let i=0;i<3;i++)b.bar([[x,1,z],[x+.05*(i-1),1.2,z+.03*i]],.01,{c:['#ff8a5c','#58d6ff',BONE][i],n:4,smooth:false})}
})
define('north_stool',b=>{lean(b);b.lathe([[.2,0],[.17,.06],[.07,.12],[.07,.4],[.2,.46]],0,0,0,{c:[BRASS2,BRASS],n:8});b.lathe([[.21,0],[.23,.05],[.2,.1],[.001,.12]],0,.45,0,{c:['#5a2440','#a3405a'],n:10})})
// Bright Street sees the back of the Vault Cross mine: a cut bank of violet rock with crystal pockets and lamps on iron arms.
function bank(b){
 const pal=['#2e1c52','#3a2566','#4a2d7c','#5d3a94','#6b3f8c','#7d4a9e','#44307a']
 b.at(0,0,56.12,0,()=>strata(b,{u0:-7.25,u1:-1,y0:0,y1:4.75,depth:.34,seed:14,rough:.24,step:.52,thin:.4,pal}))
 // A gold seam wanders along at eye height, with the holes the miners drilled beside it and their tally of finds.
 for(const [y,f,c] of [[1.55,1.1,'#ffc24a'],[2.15,1.7,'#e8903a'],[.8,1.4,'#3fd6c0']])for(let i=0;i<22;i++){const X=k=>-7.1+k*.275,Y=k=>y+.16*sin(k*f)+.07*sin(k*2.7);if((i*5+(y*10|0))%7)b.bar([[X(i),Y(i),55.86],[X(i+.9),Y(i+.9),55.86]],.028+.02*((i*3)%4)/3,{c:[BRASS2,c],n:5,smooth:false})}
 for(let i=0;i<11;i++){const x=-6.8+i*.55,y=1.12+.12*sin(i*2);b.cyl(.055,.05,x,y,55.84,{c:'#12091f',n:8,rx:PI/2});b.ring(.06,.012,x,y,55.82,{c:'#a98bd6',n:8,m:4})}
 for(let i=0;i<9;i++)b.bar([[-4.75+i*.09,1.86,55.8],[-4.73+i*.09+(i%5===4?-.36:0),2.06,55.8]],.011,{c:'#f0dcc0',n:4})
 for(const [x,y,n] of [[-6.2,1.5,5],[-3.9,2.5,6],[-1.9,1.2,5]])for(let i=0;i<n;i++){
  const a=-1.1+2.2*i/(n-1),l=.42+.3*cos(a*1.3)-.06*(i%2),c=[['#7b3ff0','#d9b0ff'],['#1aa89c','#a8fff0'],['#e85a9a','#ffd0e6']][i%3]
  b.tri([x+.1*i-.2,y,55.9],[x+sin(a)*l+.1,y+cos(a)*l,55.42],[x+sin(a)*l*.55-.14,y+cos(a)*l*.5,55.5],{c})
  b.bar([[x+.06*(i-n/2),y,55.95],[x+sin(a)*l,y+cos(a)*l,55.45]],t=>.12*(1-t*.86),{c,n:5,smooth:false})
 }
 for(const x of [-5.1,-2.9]){b.bar([[x,3.25,56],[x,3.4,55.5],[x,3.2,55.32]],.035,{c:BRASS2,n:6});b.cyl(.16,.07,x,3.12,55.32,{c:BRASS,n:8});b.ball(.12,x,2.98,55.32,{c:'#ffd58a',glow:true,detail:1});b.cyl(.09,.05,x,2.84,55.32,{c:BRASS,n:8})}
}
// Three lit niches in the back wall of the Riftwick stand: one crystal of each colour the mine gave up.
function niches(b){
 b.at(.85,.08,56.9,0,()=>{
  b.chamfer(3.5,2.75,.12,0,1.5,.04,{c:['#24163f','#3d2768'],r:.04});b.box(3.6,.3,.34,0,.15,-.04,{c:['#2a1838','#5d3a94'],bevel:.04});b.box(3.6,.06,.3,0,.33,-.04,{c:BRASS})
  for(let i=0;i<3;i++){const x=-1.14+i*1.14,c=[['#4a2596','#8a6ab4'],['#126a66','#5aa8a0'],['#8e3868','#b0809c']][i],A=Array.from({length:9},(_,k)=>{const t=PI*k/8;return [x-.44*cos(t),1.85+.6*sin(t)]})
   b.slab([[x-.44,.75],[x+.44,.75],...A.slice().reverse()],.03,0,0,-.04,{c:['#160b28','#3a1f5c']});b.bar([[x-.44,.75,-.07],...A.map(([p,q])=>[p,q,-.07]),[x+.44,.75,-.07]],.045,{c:[BRASS2,BRASS],n:6,smooth:false});b.box(1.0,.08,.26,x,.72,-.12,{c:BRASS})
   for(let k=0;k<5;k++){const a=-.44+k*.22,l=.62+.4*cos(a*1.8)-.08*(k%2);b.bar([[x+.08*(k-2),.78,-.1],[x+.08*(k-2)+sin(a)*l,.78+cos(a)*l,-.16]],t=>.1*(1-t*.85),{c,n:5,smooth:false})}
   b.ball(.05,x,2.28,-.1,{c:'#ffe0a0',glow:true,detail:1});b.cyl(.09,.06,x,2.35,-.1,{c:BRASS,n:8})}
 })
}
// The Sighing Arch breathes light: a warm seam round the way through, on both faces, and a crown of lit crystals along its back.
function sigh(b){
 b.at(-9.4,.08,58.6,-.55,()=>{
  const In=[[.6,.1],[.645,.8],[.65,1.35],[.58,1.65],[.4,1.93],[.2,2.07],[0,2.1]],path=[...In,...In.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
  for(const f of [-1,1])b.bar(path.map(([x,y])=>[x,y,f*(.6-.055*y)]),.042,{c:['#ff8a2a','#ffe6a0'],n:5,seg:24,glow:true})
  for(const [x,y,a,l] of [[1.33,1.95,1.05,.34],[1.08,2.36,.8,.42],[.72,2.72,.45,.5],[.2,2.94,.1,.6],[-.32,2.84,-.25,.52],[-.72,2.5,-.6,.44],[-1.12,2.24,-.85,.38],[-1.33,1.85,-1.1,.32]])b.bar([[x-.05*sin(a),y-.08,0],[x+sin(a)*l,y+cos(a)*l,0]],t=>.085*(1-t*.9),{c:['#ff9a3a','#fff0b8'],n:5,smooth:false,glow:true})
 })
}
export function under(){
 hero('Fossil Dig · light on the arch','shell0',sigh)
 hero('Understone · crystal niches','shell0',niches)
 hero('Understone · street bank','shell0',bank)
 hero('Understone · sleeping mech','shell0',mech)
 place('north_buildtable','0',1.7,.08,60.3,.3)
 for(const a of [.4,1.7,2.9,4.2,5.3])place('north_stool','0',1.7+1.62*cos(a),.08,60.3+1.62*sin(a),a)
 // The model under the finger floats and turns; the light breathes.
 const nut=mover('Understone · test piece','shell0',1.42,2.02,63.42,0,b=>{b.ring(.17,.055,0,0,0,{c:BRASS,n:6,m:5});b.ball(.07,0,0,0,{c:JADE,glow:true,gem:true})})
 const halo=mover('Understone · beam','shell0',1.42,0,63.42,0,b=>{for(const [y,r] of [[2.48,.1],[2.3,.15],[1.78,.19]])b.ring(r,.008,0,y,0,{c:JADE,n:16,rx:PI/2,glow:true});b.cyl(.012,.95,0,2.15,0,{c:JADE,n:5,glow:true})})
 every(t=>{nut.rotation.y=.5+t*.8;nut.position.y=2.02+.03*Math.sin(t*1.6);halo.scale.x=halo.scale.z=1+.12*Math.sin(t*2.1)})
}
