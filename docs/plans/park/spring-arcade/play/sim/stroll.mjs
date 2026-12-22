// A plain walk: no orders, no clock. The same body, walls, ramp, stairs and lifts as a shift, plus the outdoors and the train.
import {Grid,CELL} from './grid.mjs'
import {LevelNav} from './nav.mjs'
import {walk,BODY} from './walk.mjs'
import {DECK,takes} from './shift.mjs'
const near=(a,s,r)=>Math.hypot(a.x-s[0],a.z-s[1])<=r
/** Level 0 with the grounds round it. The inside is the shift's own grid; the outside is read from the drawn scene. */
export function grounds(D,world,burn){
 const s=D.site,inside=world.grids[0],plates=[]
 for(const k of ['Fire','Drop','Motor','Walk','Veranda','Coral','Moon','Dock','Shelf','DUG','Apron','Crew','Pickup','Return','Freight','Staff'])if(s[k])plates.push(s[k])
 const [bx,,bw]=D.floors[0][0];plates.push([bx-18,bx+bw+24,-44,-6]) // the forecourt
 for(const p of Object.keys(D.stops))if(!D.stops[p][2])plates.push(D.platforms[p])
 const X0=Math.min(...plates.map(p=>p[0])),Z0=Math.min(...plates.map(p=>p[2])),snap=(v,o)=>o+Math.floor((v-o)/CELL)*CELL
 const g=new Grid('0',0,snap(X0,inside.x0),snap(Z0,inside.z0),Math.max(...plates.map(p=>p[1])),Math.max(...plates.map(p=>p[3]),inside.z0+inside.h*CELL))
 for(const [a,b,c,d] of plates)g.rect([a,c,b-a,d-c],1)
 for(const b of D.floors[0])g.rect(b,1)
 burn?.({out:g})
 const di=Math.round((inside.x0-g.x0)/CELL),dj=Math.round((inside.z0-g.z0)/CELL),built=(x,z)=>D.floors[0].some(b=>x>b[0]+.3&&x<b[0]+b[2]-.3&&z>b[1]+.3&&z<b[1]+b[3]-.3)
 for(let j=0;j<inside.h;j++)for(let i=0;i<inside.w;i++){
   const x=inside.x0+(i+.5)*CELL,z=inside.z0+(j+.5)*CELL,I=i+di,J=j+dj
   if(I>=0&&J>=0&&I<g.w&&J<g.h&&built(x,z))g.open[J*g.w+I]=inside.open[j*inside.w+i]
 }
 // Every way out of the building opens, whatever its doors look like in the still scene.
 let nav=new LevelNav(g);const opened=[]
 for(const [name,[x,z,w]] of Object.entries(D.exits[0]||{})){
   if(/^ST-/.test(name))continue
   const b=D.floors[0].map(b=>[Math.abs(x-b[0]),Math.abs(x-b[0]-b[2]),Math.abs(z-b[1]),Math.abs(z-b[1]-b[3])]).flat(),m=b.indexOf(Math.min(...b))%4,along=m>1
   const reach=d=>{const s=nav.stand(x+(along?0:d),z+(along?d:0),1.6);return s&&nav.part[nav.at(...s)]}
   const a=reach(m===0||m===2?-2.6:2.6),c=reach(m===0||m===2?2.6:-2.6)
   if(a&&a===c)continue
   g.rect(along?[x-Math.min(w,2.4)/2,z-2.4,Math.min(w,2.4),4.8]:[x-2.4,z-Math.min(w,2.4)/2,4.8,Math.min(w,2.4)],1);opened.push(name)
 }
 if(opened.length)nav=new LevelNav(g)
 const m=D.exits[0]?.Main||[0,0]
 return {grid:g,nav,opened,gate:nav.stand(m[0],m[1]-7,8)||[m[0],m[1]+3],built}
}
export class Stroll{
 constructor(world,out,D){
   this.D=D;this.out=out;this.world={...world,grids:{...world.grids,0:out.grid},nav:{...world.nav,0:out.nav}}
   this.t=0;this.events=[];this.ride=null;this.choice=null;this.aboard=null
   const [x,z]=out.gate;this.me={l:'0',x,z,y:0,yaw:0,pitch:0,vx:0,vz:0,walked:0,ramp:null}
 }
 say(text,tone='info'){this.events.push({text,tone})}
 /** Stand at a spot, or as near to it as there is room. False if nothing is close. */
 go(l,x,z,yaw,reach=3){
   const nav=this.world.nav[l=String(l)];if(!nav)return false
   const at=nav.stand(x,z,reach);if(!at)return false
   Object.assign(this.me,{l,x:at[0],z:at[1],y:this.world.levels[l],vx:0,vz:0,ramp:null});if(yaw!=null)this.me.yaw=yaw
   this.ride=this.choice=this.aboard=null;return true
 }
 /** Outdoors, where every floor of the building can be seen. */
 get outside(){return !!this.aboard||this.me.l==='0'&&!this.out.built(this.me.x,this.me.z)}
 step(dt,input){
   this.t+=dt;const me=this.me
   if(input.yaw!=null)me.yaw=input.yaw
   if(input.pitch!=null)me.pitch=input.pitch
   if(this.ride){if(this.t>=this.ride.until)this.arrive();return}
   if(this.aboard)return
   if(!this.choice||input.x||input.z){walk(this.world,me,input,dt,false);if(this.choice&&!near(me,this.choice.at,2.4))this.choice=null}
 }
 link(){const me=this.me;return me.ramp?null:this.world.links.find(p=>p.stops[me.l]&&near(me,p.stops[me.l],1.35))}
 /** The platform underfoot, if any. */
 stop(){
   const me=this.me,D=this.D;if(me.ramp)return null
   return Object.keys(D.stops).find(k=>{const [a,b,c,d]=D.platforms[k];return Math.abs(D.stops[k][2]-this.world.levels[me.l])<.6&&me.x>a-3&&me.x<b+3&&me.z>c-1.5&&me.z<d+1.5})
 }
 next(k){const o=Object.keys(this.D.stops);return o[(o.indexOf(k)+1)%o.length]}
 /** E. True if it did something. `train` is the drawn coach standing here, or null. */
 use(train){
   if(this.ride)return true
   if(this.choice)return true
   const me=this.me
   if(this.aboard){
     const k=this.aboard.at;if(!k){this.say('Wait for the next stop');return true}
     this.alight(k);return true
   }
   const p=this.link()
   if(p){
     const to=Object.keys(p.stops).filter(l=>l!==me.l)
     if(to.length===1)this.board(p,to[0])
     else this.choice={title:p.kind==='lift'?'Which floor?':'Which way?',at:p.stops[me.l],options:to.sort((a,b)=>this.world.levels[a]-this.world.levels[b]).map(l=>({id:l,label:DECK[l]}))}
     return true
   }
   const k=this.stop();if(!k)return false
   if(train==='wait'){this.say('The train is on its way');return true}
   if(train)this.aboard={from:k,at:k,car:train}
   else{const to=this.next(k);this.ride={train:true,from:k,to,at:this.t,until:this.t+4};this.say('Next stop','ride')}
   return true
 }
 choose(i){const o=this.choice?.options[i];if(o){const at=this.choice.at;this.choice=null;this.board(this.world.links.find(p=>p.stops[this.me.l]===at),o.id)}}
 board(link,to){if(link)this.ride={link,from:this.me.l,to,at:this.t,until:this.t+takes(this.world,link,this.me.l,to)}}
 arrive(){
   const {link,to,train}=this.ride;this.ride=null
   if(train)return this.alight(to)
   const s=link.stops[to],f=link.face[to];Object.assign(this.me,{l:to,x:s[0],z:s[1],y:this.world.levels[to],vx:0,vz:0,yaw:Math.atan2(-f[0],-f[1])});this.say(DECK[to],'arrive')
 }
 alight(k){
   const [a,b,c,d]=this.D.platforms[k],[x,z,y]=this.D.stops[k],l=Object.keys(this.world.levels).find(l=>Math.abs(this.world.levels[l]-y)<.6)
   this.aboard=null;const X=Math.min(b-.8,Math.max(a+.8,x)),Z=Math.min(d-.8,Math.max(c+.8,z))
   this.go(l,X,Z,Math.atan2((a+b)/2-x,(c+d)/2-z),8);this.say(this.world.levels[l]?DECK[l]:'Rail platform','arrive')
 }
}
export {BODY}
