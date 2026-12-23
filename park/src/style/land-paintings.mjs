// Four paintings on the Loop and in the Attic: an inlaid panel in the apron of the Midway bandstand, the sundial round the
// chime post of the Clock Garden, the lining of the seven bays in the Figure Vault, and the quilts round the reading pit.
// Each one is called where its thing is built, in the same coordinates, so it moves with it.
import {skin} from './painted-surfaces.mjs'
import {PI,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../core/lands.mjs'
const at01=q=>Math.max(0,Math.min(1,q))

/** Keyboard wheels in wood: one row of them, 29 cm high, in the middle of the apron. (x,y,z) is the front edge of the stage floor, block the builder of art-midway. */
export function bandApron({x,y,z,block}){
 const w=2.28,h=.285,mid=-.203,[m,dark]=LANDS.midway.metal   // six scallops wide, between the upper moulding and the lower rail
 skin('03-01',{name:'bandstand, inlaid apron',level:'1',x,y,z,group:'midway1'},s=>s.panel(w,h,0,mid,-.066,{size:.88,u0:.496-w/.88/2,v0:.5-h/.88/2,nu:12,nv:2,
  shade:(u,v)=>2.1*(.72+.28*at01(12*Math.min(u,1-u)))*(.82+.18*v)}))
 for(const [k,t] of [[1,.022],[-1,.026]]){block([0,mid+k*h/2,3.852],w+.09,t,.034,dark);block([0,mid+k*h/2,3.872],w+.09,t*.5,.012,m)}
 for(const k of [-1,1]){block([k*(w/2+.022),mid,3.856],.07,h+.05,.04,dark);block([k*(w/2+.022),mid,3.878],.04,h+.03,.012,m)}
}

/** One dial round the chime post, which is its hand. r is the foot of the post, ring draws a flat hoop in the floor. */
export function sunDial({x,y,z,foot,ring}){
 const R=1.3,H=.024,[m,dark]=LANDS.clock.metal   // wide enough to end the fan of the court beside it (plan_loop.py, courts_)
 skin('03-02',{name:'chime post, sundial',level:'1',x,y,z,group:'clock1'},s=>s.disc(R-.02,0,H,0,{size:R/.224,up:true,n:48,hole:foot,u0:.494,v0:.502,shade:q=>1.6*(.62+.38*at01((q-foot/R)*4))}))
 ring(R,.06,dark,H+.003);ring(R-.012,.03,m,H+.006);ring(foot+.045,.045,m,H+.006)
}

/** Night sky with a starburst behind every figure. The painting stays flat: rows of straight pieces whose ends lie under the brass rim. */
export function vaultLining(bays){
 skin('03-06',{name:'figure vault, seven bays',level:'1',group:'details1'},s=>bays.forEach(({x,y,z,w,h,lift=1},j)=>{
  const n=22,size=h*1.5
  for(let i=0;i<n;i++){const v0=2*i/n-1,v1=2*(i+1)/n-1,v=(v0+v1)/2,W=w*.93*Math.sqrt(1-v*v),b=.93*h
   s.panel(2*W,b*2/n,x,y+v*b,z,{size,u0:.25+.5*(j%2)-W/size,v0:.75+(v0*b-.12*h)/size,nu:6,nv:1,shade:(u,q)=>{const a=(2*u-1)*W/w,c=v0+(v1-v0)*q;return lift*(.55+1.5*at01(1-a*a-c*c))}})}
 }))
}

/** Cloud quilts, 25 cm to a puff, over every second roll round the pit. roll(side,i,t,a,r) is a point on roll i: t along it, a round it, r from its middle. */
export function cloudQuilts({y,roll}){
 skin('02-05',{name:'reading pit, cloud quilts',level:'2',y,group:'cloud2'},s=>{
  for(const side of [-1,1])for(const i of [1,3,5]){
   const e=(u,v)=>at01(5*Math.min(u,1-u))*at01(14*Math.min(v,1-v)),puff=(u,v)=>(1-Math.abs(cos(4*PI*u)*cos(12*PI*v)))**.75
   s.sheet((u,v)=>roll(side,i,.172+.64*(side>0?u:1-u),PI*(-.31+1.5*v),.97+e(u,v)*(.075+.115*puff(u,v))),
    {nu:8,nv:36,U:.5,V:1.5,u0:0,v0:-.006,shade:(u,v)=>1.6*(.8+.2*puff(u,v))*(.6+.4*e(u,v))*(.6+.4*at01(.35+sin(PI*(-.31+1.5*v))))})
  }
 })
}
