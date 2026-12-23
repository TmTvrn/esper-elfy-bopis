// Close work on the rock that stands behind the freight dock: ledges that follow the dipping beds, a spring line under the
// lowest one, and tufts where soil has lodged. Laid over the mountain's own faces (mountain.mjs calls it per triangle).
import {place,mix} from './kit.mjs'
import {OUT} from './props-out.mjs'

const DIP=.11                                   // the beds' slope, as in mountain.mjs
const BEDS=[-5.6,-2.2,1.6,6.2], SPRING=0         // about 2.7, 6, 10 and 14.5 m up at x -75
export const BEHIND_DOCK=(x,z)=>x>-92&&x<-54&&z>88&&z<130
const rnd=p=>{const v=Math.sin(p[0]*91.7+p[2]*47.3)*43758.5453;return v-Math.floor(v)}

export function ledges(m,a,b,c){
 const u=b.map((v,k)=>v-a[k]),w=c.map((v,k)=>v-a[k])
 const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)
 if(l<.3||Math.abs(n[1])/l>.72)return
 const h=Math.hypot(n[0],n[2]),o=n[1]<0?-1:1,N=[o*n[0]/h,0,o*n[2]/h],P=[a,b,c],f=p=>p[1]+DIP*p[0]   // a height field: outward leans up
 BEDS.forEach((bed,level)=>{
   const cut=[]
   for(let i=0;i<3;i++){const p=P[i],q=P[(i+1)%3],s=f(p)-bed,t=f(q)-bed
     if(s*t<0){const k=s/(s-t);cut.push(p.map((v,j)=>v+(q[j]-v)*k))}}
   if(cut.length<2)return
   if(level!==SPRING&&Math.sin(cut[0][0]*.55+cut[0][2]*.37+level*2.3)>.35)return
   const [p,q]=cut,out=(e,d,dy=0)=>[e[0]+N[0]*d,e[1]+dy,e[2]+N[2]*d]
   const dp=.3+.65*rnd(p),dq=.3+.65*rnd(q)
   const quad=(a,b,c,d,col)=>{for(const t of [[a,b,c],[a,c,d]]){m.put(t[0],t[1],t[2],col);m.put(t[0],t[2],t[1],col)}}
   const P0=out(p,dp),Q0=out(q,dq)
   quad(p,P0,Q0,q,rnd(q)>.45?OUT.moss:OUT.sand2)                                   // the ledge's back
   quad(P0,out(p,dp,-.22),out(q,dq,-.22),Q0,'#b48a9a')                              // its broken edge
   quad(out(p,dp,-.22),out(p,.02,-.6),out(q,.02,-.6),out(q,dq,-.22),'#2e2048')      // shadow under it
   if(level===SPRING){
     // the spring line: wet rock below, a drip here and there, moss where it lands
     quad(out(p,.05,-.6),out(p,.07,-1.5),out(q,.07,-1.5),out(q,.05,-.6),mix('#3b2c62','#1b1236',.3))
     if(rnd(p)>.55){const d=out(p,dp*.9,-.2),e=out(p,.3,-Math.max(.4,p[1]-.1))
       quad(d,[d[0]+.09,d[1],d[2]],[e[0]+.14,e[1],e[2]],e,'#9fe3ee');place('tuft','out',e[0],e[1]-.05,e[2],rnd(e)*6,1.5)}
   }else if(rnd(p)>.7)place(rnd(q)>.5?'tuft':'shrub_c','out',(P0[0]+p[0])/2,p[1]-.05,(P0[2]+p[2])/2,rnd(p)*6,.5+rnd(q)*.5)
 })
}
