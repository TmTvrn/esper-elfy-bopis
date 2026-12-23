// The screen between the line and the freight yard: modules of planted scaffold, containers painted as scenery and a
// painted cloth, on the yard side of the viaduct where the train swings round the apron. It reaches a little under a
// seated rider's eye: the yard is out of sight, and the sky, the mountain and the dock's greeting stay. Nothing stands in the yard.
import {PI,mix} from '../core/prop-kit.mjs'
import {hero} from '../core/hero-models.mjs'
import {ctx} from '../core/scene-context.mjs'
import {randomAt2} from '../core/random.mjs'

const OFF=3.0, DOWN=-2.3, UP=1.3, STEEL='#3c3358', HUB=[-75,78]   // HUB: a point inside the curve, over the apron


/** Points every `step` metres along the stretch of track beside the yard. */
function run(step=3.3){
 const t=ctx.D.track.filter(([x,z])=>x<-50&&z>55),pts=[t[0]]
 let d=0
 for(let i=1;i<t.length;i++){d+=Math.hypot(t[i][0]-t[i-1][0],t[i][1]-t[i-1][1]);if(d>=step){pts.push(t[i]);d=0}}
 return pts
}

export function buildYardScreen(){
 const P=run()
 hero('Rail screen · yard side','Site',b=>{
  for(let i=0;i+1<P.length;i++){
   const [x0,z0,y0]=P[i],[x1,z1,y1]=P[i+1],L=Math.hypot(x1-x0,z1-z0);if(L>6)continue
   let nx=-(z1-z0)/L,nz=(x1-x0)/L;if(nx*(HUB[0]-x0)+nz*(HUB[1]-z0)<0){nx=-nx;nz=-nz}
   const y=(y0+y1)/2,cx=(x0+x1)/2+nx*OFF,cz=(z0+z1)/2+nz*OFF,w=L-.08
   // local x along the track, local minus z toward the rider
   let ry=Math.atan2(z1-z0,x1-x0);if(Math.sin(ry)*-nx+-Math.cos(ry)*-nz<0)ry+=PI
   b.at(cx,y,cz,ry,()=>{
    for(const s of [-1,1])b.box(.1,UP-DOWN+.14,.1,s*(w/2),(UP+DOWN)/2,0,{c:STEEL})
    b.box(w,.09,.12,0,UP+.06,0,{c:'#f0bd55'});b.box(w,.09,.12,0,DOWN,0,{c:STEEL})
    b.box(.1,.1,.55,0,DOWN,.28,{c:STEEL})
    ;[scaffold,boxes,cloth][i%3](b,w,i)
   })
  }
 })
}
function scaffold(b,w,i){
 b.box(w,UP-DOWN-.12,.04,0,(UP+DOWN)/2,.06,{c:'#1f4a44'})
 const G=['#3f9c5c','#2c7f74','#57b06a','#23655c']
 for(const [k,y] of [-1.75,-.8,.1,.8].entries()){
  b.box(w,.09,.2,0,y-.22,-.08,{c:'#8a5a44'})
  for(let j=0;j<7;j++){const q=randomAt2(i+k*5,j),x=-w/2+w*(j+.5)/7+(randomAt2(j,i+k)-.5)*.35,r=.14+q*q*.34
   b.ball(r,x,y-.14+r*.8,-.1,{c:G[(i+j*3+k)%4],detail:0,s:[.8+randomAt2(k,j)*.7,.7+randomAt2(j,k+i)*.7,.55]})
   // trails hang over the board, a flower here and there
   if(randomAt2(i*3+j,k)>.62)b.bar([[x,y-.2,-.2],[x+.08,y-.45,-.24],[x+.02,y-.55-q*.4,-.22]],.035,{c:G[j%4],n:3,seg:3,smooth:false})
   if(randomAt2(j+k,i*7)>.72)b.ball(.07,x+.1,y+r*.9,-.28,{c:['#ff8fb0','#ffd257','#c79bff'][(i+j+k)%3],detail:0})}}
}
function boxes(b,w,i){
 const C=['#c9486a','#1f8f86','#e0a14a','#6d5aa6','#4a7fb5'],h=(UP-DOWN-.1)/3
 for(let k=0;k<3;k++){const n=(i+k)%2?2:1,u=w/n
  for(let j=0;j<n;j++){const x=-w/2+u*(j+.5),y=DOWN+.05+h*(k+.5),c=C[(i+k*2+j*3)%5]
   b.box(u-.07,h-.08,.1,x,y,0,{c})
   for(let r=0;r<Math.floor(u/.34);r++)b.box(.09,h-.3,.05,x-u/2+.24+r*.34,y,-.07,{c:mix(c,'#1b1236',.25)})
   b.box(u*.34,.3,.03,x,y+.1,-.11,{c:'#f7e3b8'});b.ball(.1,x,y+.1,-.14,{c:C[(i+j+1)%5],detail:0,s:[1,1,.3]})}}
}
function cloth(b,w,i){
 const H=UP-DOWN-.14,y0=DOWN+.07,z=-.02
 b.box(w-.12,H,.05,0,y0+H/2,.02,{c:'#8ecfe0'})
 // the back, which the yard sees, is plain stage carpentry
 b.box(w-.12,H,.03,0,y0+H/2,.06,{c:'#1f4a44'})
 for(const k of [-1,1])b.bar([[k*(w/2-.1),y0+.1,.12],[-k*(w/2-.1),y0+H-.1,.12]],.05,{c:'#8a5a44',n:4,seg:1,smooth:false})
 const tri=(a,c,d,col,dz)=>{const p=q=>[q[0],q[1],z-dz];b.tri(p(a),p(d),p(c),{c:col});b.tri(p(a),p(c),p(d),{c:col})}
 const hw=w/2-.07
 for(const [col,top,dz,shift] of [['#d9a3c0',.82,.012,0],['#8a62ae',.6,.022,.37],['#4f8f6a',.3,.032,.71]])
  for(let k=0;k<4;k++){const a=-hw+2*hw*k/4,c=-hw+2*hw*(k+1)/4,m=a+(c-a)*(.3+.4*randomAt2(i+shift*9,k));tri([a,y0],[c,y0],[m,y0+H*top*(.75+.45*randomAt2(k,i+dz*100))],col,dz)}
 b.cyl(.22,.02,hw*(randomAt2(i)-.5),y0+H*.82,z-.008,{c:'#ffe3a1',rx:PI/2,n:10})
}
export {buildYardScreen as railscreen} // forward
