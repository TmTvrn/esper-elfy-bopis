// Freight and trains share one piece of sky: the Night Circuit bends round the dock. So the carrier's line comes down through the roof
// only while that stretch is empty, and the coaches themselves say so, not a timetable (guide, "Safety and operations"). Two lamps show
// the same answer, one at the landing pad outside and one at the roof hatch. A lying bar means hold, a standing bar means lower, so
// they read without color as well. The posts are built here with the streets; park/moves-work.mjs turns the bars and runs the line.
import {ctx} from '../core/scene-context.mjs'
import {PI} from '../core/prop-kit.mjs'
import {fit} from '../style/walls.mjs'
import {board} from '../style/signage.mjs'

/** Where the lamps stand: x, z and the way the front looks. Both sides show the same. */
export const LAMPS=[[-62.26,77.3,PI/4],[-83.7,70.55,-PI/2]],LAMP_Y=2.78
export const HOLD='#ff8a4a',CLEAR='#8dffd0'
const INK='#101b2c',NAVY='#1d3550',ORANGE='#ff9a52',CREAM='#fff4da'
export function dropLamps(){
 const y=ctx.P.levels['0']+.03
 LAMPS.forEach(([x,z,ang],n)=>{
   fit('drop|lamp',b=>{
     b.cyl(.21,.1,0,.05,0,{c:INK,n:10});b.cyl(.13,.16,0,.16,0,{c:ORANGE,r2:.07,n:10});b.cyl(.055,1.5,0,.95,0,{c:NAVY,n:8});b.cyl(.055,.2,0,2.27,0,{c:NAVY,n:8})
     for(const h of[.5,.86,1.22])b.cyl(.06,.13,0,h,0,{c:ORANGE,n:8})
     b.cyl(.47,.2,0,LAMP_Y,0,{c:[INK,NAVY],rx:PI/2,n:16})
     for(const s of[-1,1]){
       b.ring(.46,.04,0,LAMP_Y,s*.1,{c:ORANGE,n:20,m:5})
       b.ring(.5,.045,0,LAMP_Y+.02,s*.19,{c:NAVY,n:12,m:4,arc:PI,rz:0}) // a peak against the sun
       for(const [u,v,w,h] of[[-.37,0,.07,.03],[.37,0,.07,.03],[0,-.37,.03,.07],[0,.37,.03,.07]])b.box(w,h,.01,u,LAMP_Y+v,s*.106,{c:CREAM})
     }
     b.chamfer(1.12,.54,.07,0,1.93,0,{c:NAVY,r:.03})
   },'crew','0',x,y,z,ang,true)
   for(const [i,a] of[ang,ang+PI].entries())board({key:'drop|say',level:'0',x,y,z,ang:a,p:{x:0,y:1.93,w:1.04,h:.46,z:-.037},bg:INK,px:360,draw:(g,W,H,L)=>{
     g.fillStyle=HOLD;g.fillRect(W*.045,H*.23,W*.12,H*.075);g.fillStyle=CLEAR;g.fillRect(W*.092,H*.6,W*.027,H*.3)
     L(g,'Train near: hold',W*.215,H*.27,H*.2,W*.74,CREAM,INK,INK,'left');L(g,'Track clear: lower',W*.215,H*.75,H*.2,W*.74,CREAM,INK,INK,'left')}})
 })
}

// ---- when the line may come down
const FROM=172,TO=336     // the stretch of track within 30 m of the hatch, in meters along the line
const HALF=10.4           // half a train, buffers included
export const DROP=32,SURE=3   // seconds from letting go of the brake to the empty hook back up; how long the track must have been clear
/** The clear gaps, read off the running trains once: they come round every lap. at(t) gives the seconds since the last drop began,
 *  whether the lamp stands, 0 to 1, and whether a coach is on the stretch right now. */
export function clearance(trains){
 if(!trains)return null
 const {fleet,state,LAP,track}=trains,L=track.L,STEP=.25
 const busy=t=>fleet.some(f=>{const s=((state(f.phase+t).s%L)+L)%L;return s+HALF>FROM&&s-HALF<TO})
 const n=Math.round(LAP/STEP),free=Array.from({length:n},(_,i)=>!busy(i*LAP/n)),starts=[]
 for(let i=0;i<n;i++)if(free[i]&&!free[(i+n-1)%n]){let k=1;while(k<n&&free[(i+k)%n])k++;if(k*LAP/n>=SURE+DROP+2)starts.push((i*LAP/n+SURE)%LAP)}
 if(!starts.length)return null
 const mod=v=>((v%LAP)+LAP)%LAP,ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 return {starts,busy,LAP,at(t){
   let u=1e9,next=1e9;for(const s of starts){u=Math.min(u,mod(t-s));next=Math.min(next,mod(s-t))}
   return {u,next,lamp:next<1?ease((1-next)/.5):u<DROP?1:1-ease((u-DROP)/.5)}
 }}
}
