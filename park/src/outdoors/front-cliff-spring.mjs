// Life on the plain rock beside the doors: a thin spring down the cliff at the east end of the front, and a crystal seam in each
// of the two standing stones of the geode gate.
import {mix,PI,sin,cos} from '../core/prop-kit.mjs'
import {fall,pool} from '../render/water.mjs'
import {LANDS} from '../core/lands.mjs'
import {addStillModel} from '../core/place-model.mjs'
const Y=.05, WET='#3a2a5e', DARK='#241a40', MOSS=['#2f7a55','#57a86a','#8fd07a'], STONE=['#5b3f7e','#7d5a9c','#a27ab4'], BLOOM=['#ff8fb0','#ffd27a','#ffc6d8'], rnd=(i,k)=>{const s=sin(i*127.1+k*311.7)*43758.5;return s-Math.floor(s)}
// A tuft of moss or a small fern, growing out of the wall towards -z.
function tuft(b,x,y,r,k){for(let i=0;i<5;i++)b.ball(r*(.5+.4*rnd(k,i)),x+r*1.5*(rnd(k,i+9)-.5)*2,y+r*.4*rnd(k,i+19),-.06-.05*rnd(k,i+29),{c:MOSS[(i+k)%3],detail:0,s:[1.3,.6,.7]})
 if(k%2)for(let i=0;i<5;i++){const a=(i-2)*.5,l=r*(2.2+rnd(k,i+40));b.bar([[x,y,-.08],[x+l*.6*sin(a),y+l*.5,-.2],[x+l*sin(a),y+l*.2,-.34]],.014,{c:MOSS[1],n:3});for(let j=1;j<5;j++){const t=j/5,px=x+l*sin(a)*t,py=y+l*(t<.6?.8*t:.48-.7*(t-.6)),pz=-.08-.27*t;b.tri([px,py+.03,pz],[px+.07,py-.06,pz-.04],[px-.07,py-.06,pz-.04],{c:MOSS[(j+i)%3]});b.tri([px,py+.03,pz],[px-.07,py-.06,pz-.04],[px+.07,py-.06,pz-.04],{c:MOSS[0]})}}
 if(k%3===0){b.ball(.05,x+r,y+r*.6,-.2,{c:BLOOM[k%2],detail:0});b.ball(.022,x+r,y+r*.6,-.25,{c:'#fff1b0',glow:true,detail:0})}}
const LEDGE=[[0,7.3,1.0],[-.35,5.4,1.25],[.3,3.35,1.5],[-.1,1.55,1.75]]
function cliff(b){
 b.at(40.29,Y,-3.3,-PI/2,()=>{   // local x runs south
  // damp stains spread under every ledge, dark in the middle
  LEDGE.forEach(([x,y,w],i)=>{const end=i<3?LEDGE[i+1][1]:.2;for(let k=0;k<7;k++){const u=x-w*.48+w*.16*k,l=(y-end)*(.45+.5*rnd(i,k)),q=.09+.07*rnd(k,i);b.slab([[-q,0],[q,0],[q*.5,-l*.7],[0,-l],[-q*.6,-l*.6]],.012,u,y-.05,-.012-.003*k,{c:mix(k%2?WET:STONE[0],'#8a5a92',.45)})}})
  // three sizes of crack
  const crack=(P,r)=>b.bar(P.map(([x,y])=>[x,y,-.02]),t=>r*(1-.75*t),{c:DARK,n:4,smooth:false})
  crack([[.1,8.6],[-.05,7.9],[.05,7.35]],.12);crack([[-1.5,7.6],[-1.2,6.5],[-1.6,5.3],[-1.3,4.2]],.07);crack([[1.9,6.6],[1.6,5.4],[1.95,4.4],[1.7,3.1],[2.1,2.2]],.07);crack([[-2.4,3.6],[-2.0,2.7],[-2.3,1.6]],.05)
  for(let i=0;i<12;i++){const x=-2.6+5.0*rnd(i,3),y=.8+6.4*rnd(i,5),s=i%2?1:-1;crack([[x,y],[x+s*.18,y-.2],[x+s*.12,y-.48],[x+s*.3,y-.66]],.026)}
  // ledges of harder stone, wet on top, with moss at both ends
  LEDGE.forEach(([x,y,w],i)=>{const d=.24+.07*i,P=[[-w/2,.02],[w/2,.05],[w*.44,-.18],[w*.12,-.3],[-w*.3,-.22]];b.slab(P,d*2,x,y,0,{c:[STONE[0],STONE[2]]});b.slab(P.map(([a,c])=>[a*.8,c*.75+.045]),d*2+.06,x,y+.005,0,{c:[STONE[1],'#c79ac0']});b.slab([[-w*.34,.0],[w*.34,.0],[w*.3,.03],[-w*.3,.03]],d*2+.05,x,y+.07,0,{c:'#7fd8dc'})
   for(const s of [-1,1])b.at(0,0,-d*.55,0,()=>tuft(b,x+s*w*.42,y+.08,.13+.03*i,i*2+(s>0?1:0)))})
  for(let i=0;i<9;i++)tuft(b,-2.5+5*rnd(i,61),.9+5.8*rnd(i,67),.1+.07*rnd(i,71),i+8)
  // bowl at the foot, with stones, reeds and a brass cup on a chain for anyone who is thirsty
  for(let i=0;i<11;i++){const a=PI*i/10,x=-1.15*cos(a),z=-.5*sin(a);b.ball(.17+.07*rnd(i,81),x,.09,z,{c:STONE[i%3],detail:1,s:[1.2,.8,.9],ry:i})}
  b.cyl(1.05,.02,0,.1,-.03,{c:'#1c5f86',n:18,s:[1,1,.45]})
  for(const s of [-1,1])for(let i=0;i<5;i++){const x=s*(1.35+.11*i),h=.5+.5*rnd(i,s+90);b.bar([[x,0,-.16],[x+.03*s,h*.6,-.18],[x+.1*s,h,-.24]],.013,{c:MOSS[i%3],n:3});if(i%2)b.lathe([[.01,-.06],[.03,-.03],[.03,.05],[.01,.08]],x+.1*s,h,-.24,{c:i%4===1?'#ffb45a':BLOOM[0],n:6})}
  const M=LANDS.tide.metal;b.box(.1,.16,.05,1.62,1.12,-.03,{c:M[1],bevel:.012});b.bar([[1.62,1.08,-.06],[1.7,.86,-.09],[1.62,.72,-.1]],.008,{c:M[0],n:4});b.lathe([[.03,0],[.05,.02],[.06,.1],[.052,.1],[.04,.03]],1.62,.62,-.1,{c:M,n:9})
 })
}
// Stone to the side of the gate, x 8.7 to 10.3: the rock has split and shows what it is made of.
function seams(b){
 const M=LANDS.tide.metal,HUE=[['#7a4fd0','#c9a6ff'],['#2fa7b4','#9ff5ee'],['#d0508e','#ffb8d8']]
 for(const s of [-1,1])b.at(s*9.55,0,-9.5,PI,()=>{   // faces the doors
  const C=[[-.05,.35,.12],[.1,.95,.42],[-.02,1.6,.56],[-.14,2.3,.5],[-.05,3.0,.34],[.08,3.6,.1]],side=(k,g)=>C.map(([x,y,w])=>[x+k*(w+g),y]),ring=g=>[...side(1,g),[C[5][0],3.6+g*1.4],...side(-1,g).reverse(),[C[0][0],.35-g]]
  // the lips of the split, one mineral inside the other, each a step deeper into the stone
  b.slab(ring(.26),.3,0,0,-.0,{c:[STONE[0],'#4a3270']});b.slab(ring(.17),.3,0,0,-.035,{c:[M[1],'#d98a3e']});b.slab(ring(.11),.3,0,0,-.06,{c:'#1f8f92'});b.slab(ring(.055),.3,0,0,-.085,{c:'#fff0d8'});b.slab(ring(.0),.3,0,0,-.1,{c:['#6a3fc0','#b98aff'],glow:true})
  const spike=(x,y,dx,dy,l,r,c,d,glow)=>b.bar([[x,y,-.2],[x+dx*l*.6,y+dy*l*.6,-.24-l*.55],[x+dx*l,y+dy*l,-.24-l]],t=>r*(t<.6?1:Math.max(.04,1-(t-.6)*2.4)),{c:[c,d],n:5,seg:6,smooth:false,glow})
  for(let i=0;i<46;i++){const t=(i+.5)/46*4.96,k=Math.floor(t),f=t-k,L=j=>C[k][j]+(C[k+1][j]-C[k][j])*f,w=L(2)-.05;if(w<.05)continue;const u=(i*.618%1*2-1),[c,d]=HUE[(i*7)%3];spike(L(0)+u*w,L(1),-u*.55,.25*(rnd(i,s+4)-.4),.14+.24*rnd(i,s+7),.045+.045*rnd(i,s+9),c,d,i%3===0)}
  for(const [x,y,k] of [[.62,.7,3],[-.6,1.35,1],[.58,2.5,5],[-.62,3.2,6],[.3,4.1,7]])tuft(b,x,y,.13,k)
  for(let i=0;i<5;i++){const x=(i%2?-1:1)*(.5+.12*i),y=1+.62*i;b.bar([[x,y,-.03],[x+.1,y-.25,-.03],[x-.02,y-.5,-.03]],t=>.03*(1-.7*t),{c:DARK,n:4,smooth:false})}
 })
}
export function buildCliffSpring(){
 addStillModel('Front · spring on the cliff','props0',cliff);addStillModel('Geode · seams in the stones','props0',seams)
 // local x south is park -z; the water steps from ledge to ledge
 const at=(x,y,out)=>[40.29-out,Y+y,-3.3-x];let p=at(.02,8.0,.03)
 for(const [i,[x,y]] of LEDGE.entries()){const out=.3+.07*i;fall({from:p,to:at(x,y+.09,out-.04),w:.26+.07*i,speed:2.6,bow:.6});p=at(x+(i<3?(LEDGE[i+1][0]-x)*.6:.05),y+.09,out+.02)}
 fall({from:p,to:at(-.02,.14,.42),w:.55,speed:2.6,bow:.6})
 pool({outline:Array.from({length:12},(_,i)=>{const a=PI*i/11;return [40.27-.46*sin(a),-3.3+1.0*cos(a)]}),y:Y+.13,foam:.14})
}
