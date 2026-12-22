// The car park and the road west of it: kerbs, hedges, the covered walk to the arch, row posts, planting and parked pods.
// Lamps, shelters, cart returns and the signs' lettering are in plan_out.py.
import {ctx} from '../model.mjs'
import {define,place,mix,PI,sin,cos} from './kit.mjs'
import {OUT} from './props-out.mjs'
import {lawn} from './shore.mjs'
import {totems} from './hour.mjs'

const h=(a,b=0)=>{const t=Math.sin(a*127.1+b*311.7)*43758.5453;return t-Math.floor(t)}
export const CORAL='#ff7a70',LAGOON='#39d8e6'

// a small hover pod for the bays the showpiece cars leave free; white body so each takes its own tint
define('pod_out',b=>{
 b.ball(1,0,.56,0,{c:'#ffffff',detail:1,s:[.8,.33,1.28]})
 b.ball(.62,0,.82,-.08,{c:'#2b3560',detail:1,s:[.92,.72,1.18]})
 b.box(.09,.05,1.1,0,1.25,-.05,{c:'#e9e2f4'})
 b.ball(1,0,.45,0,{c:'#3a3150',detail:1,s:[.84,.1,1.32]})
 for(const x of [-.6,.6]){
  b.slab([[-.3,0],[.3,0],[.34,.38],[.14,.36]],.07,x,.66,.92,{c:'#ffffff',ry:-PI/2})
  for(const z of [-.66,.66]){b.cyl(.27,.14,x*1.12,.3,z,{n:8,c:'#3a3150'});b.cyl(.2,.04,x*1.12,.21,z,{n:8,c:OUT.cyan,glow:true})}
 }
 for(const x of [-.42,.42]){b.ball(.11,x,.6,-1.19,{c:OUT.glow,glow:true,detail:0});b.box(.24,.07,.05,x,.62,1.2,{c:OUT.coral,glow:true})}
})

export function carpark(){
 const {box,beam,put,group}=ctx
 group('Site')
 const slab=(x0,x1,z0,z1,y0,y1,c,lit=false)=>box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,c,0,0,0,lit)

 // ---- parked pods (stalls the other cars leave free) ----
 const paints=['#ff8f7a','#7fd8d0','#ffd27a','#b9a0f0','#f6ead6','#8fc4ff','#ff9ac4','#a8dc7a']
 for(const n of [2,3,5,11,12,14,15,20,21,23,24,26,27,29,30]){
  const [x,X,z,Z]=ctx.D.stalls['G'+String(n).padStart(2,'0')]
  place('pod_out','out',(x+X)/2+(h(n)-.5)*.2,0,(z+Z)/2+(h(n,2)-.5)*.3,h(n,3)>.5?0:PI,1,paints[Math.floor(h(n,4)*paints.length)])
 }

 // ---- kerbs and hedges behind the two rows, each row with its colour ----
 const row=(z,hz,c,east)=>{
  for(let x=-57;x<east;x+=2.02){place('kerb','out',x,0,z,0,1);slab(x-.98,x+.98,z-.17,z+.17,.165,.19,c)}
  for(let x=-56,i=0;x<east-1;x+=2.04,i++)if(i%5!==4)place('hedge','out',x,0,hz,0,1,i%2?'#ffffff':'#e8ffe8')
  else{place('shrub_a','out',x,0,hz,i,.8);place('tuft','out',x+.7,0,hz,i,1.5)}
 }
 row(-14.8,-14.15,LAGOON,-19.5);row(-35.2,-35.85,CORAL,-18)   // the north row stops short of the paved way in
 const tops=[],ties=[]
 // row posts at both ends and at the crossing: the name stands on them (plan signs), the colour is seen from afar
 for(const [z,c,xs] of [[-35.05,CORAL,[-57.2,-37.9,-17.6]],[-14.95,LAGOON,[-57.2,-37.9,-20.2]]])for(const x of xs){
  beam([x,0,z],[x,3.5,z],.13,'#343253');box(x,.12,z,.44,.24,.44,c)
  for(const y of [2.02,2.16])box(x,y,z,.3,.07,.3,c)
  tops.push([x,3.68,z]);ties.push(c);beam([x,3.66,z],[x+.45,4.5,z],.012,'#f6ead6')
 }

 totems(tops,ties)

 // ---- the covered walk: along the guest walk, past the bend, to the arch ----
 const teal='#1a9196',gold='#f0bd55'
 const canopy=(ax,az,bx,bz,out)=>{
  const len=Math.hypot(bx-ax,bz-az),u=(bx-ax)/len,v=(bz-az)/len,n=Math.max(1,Math.round(len/3.4)),a=Math.atan2(v,u),nx=-v,nz=u
  const at=(t,o)=>[ax+u*t+nx*o,az+v*t+nz*o]
  for(let i=0;i<=n;i++){const [x,z]=at(i*len/n,out)
   beam([x,0,z],[x,2.95,z],.13,teal);box(x,.1,z,.34,.2,.34,'#6d4a7a');box(x,2.9,z,.22,.1,.22,gold)
   const q=at(i*len/n,-.55);beam([x,2.35,z],[(x+q[0])/2,2.93,(z+q[1])/2],.08,gold);beam([x,3.02,z],[q[0],2.9,q[1]],.09,gold)
   put('stone',x,3.14,z,.2,.28,.2,'#ffe39a',0,0,0,true)
  }
  for(let i=0;i<n;i++){const L=len/n,[x,z]=at((i+.5)*L,0)
   // a shallow folded roof in alternating sea and cream
   for(const s of [-1,1]){const [px,pz]=at((i+.5)*L,s*.52);box(px,3.04,pz,L+.04,.07,1.08,i%2?'#f3d9a4':teal,0,a,0);const [ex,ez]=at((i+.5)*L,s*1.05);box(ex,3.0,ez,L+.04,.12,.08,gold,0,a,0)}
   box(x,3.1,z,L+.05,.08,.16,gold,0,a,0);box(x,2.97,z,L*.55,.03,.14,'#fff1c4',0,a,0,true)
   for(let k=0;k<6;k++){const [px,pz]=at(i*L+(k+.5)*L/6,-1.07);box(px,2.86,pz,.3,.18,.03,k%2?'#ff7a70':'#f3d9a4',0,a,0)}
  }
 }
 canopy(-30,-22.15,-16,-22.15,.95)
 canopy(-16,-22.15,-13.4,-19.55,.9)
 canopy(-13.4,-19.55,-8.4,-19.55,.95)

 // ---- the verge south of the lot: the old planter line, in living greens ----
 for(let j=0;j<13;j++){
  const x=-27-j*2.5,z=-38.3-.51*cos(j*3),y=Math.max(0,lawn(x,z))
  place(['shrub_b','shrub_a','shrub_a'][j%3],'out',x,y-.05,z,j*2.1,1.05+h(j)*.35)
  for(let k=0;k<3;k++)place('tuft','out',x+cos(k*2.1+j)*1.05,y,z+sin(k*2.1+j)*.75,j+k,1.3+h(j,k)*.5)
  for(const k of [0,1]){const px=x+(k?.45:-.35),pz=z+(k?-.2:.35),top=y+1.05+h(j,k+5)*.4;beam([px,y,pz],[px,top,pz],.025,OUT.moss);put('stone',px,top+.06,pz,.1,.15,.1,'#ff8f6e',0,0,0,true)}
  if(j%4===3)place('otree_e','out',x,y-.05,z-1.3,j,.8+h(j,7)*.15)
 }
 for(const [x,z,s,n] of [[-61.5,-39.2,.8,'otree_c'],[-68.5,-39.6,.7,'otree_e']])place(n,'out',x,Math.max(0,lawn(x,z))-.05,z,x,s)

 // ---- the road west: kerbs both sides, and trees behind them ----
 for(const z of [-29.15,-20.85])for(let x=-149;x<-61;x+=2.02)place('kerb','out',x,0,z,0,1)
 for(let x=-146,i=0;x<-64;x+=9,i++)for(const [z,d] of [[-31.6,0],[-18.2,4.5]]){const px=x+d,y=Math.max(0,lawn(px,z))
  place(i%2?'otree_e':'otree_c','out',px,y-.05,z,i*1.7+d,.55+h(px,z)*.25);place('tuft','out',px+.9,y,z+.5,i,1.6)}
}
