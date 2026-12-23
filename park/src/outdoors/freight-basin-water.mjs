// Freight Basin: the water surface, its ripples and the wakes on it.
import {X0,X1,Z0,Z1,HX,HZ,WY,BW,BD,tint,fire} from './freight-basin-kit.mjs'
import {sin,cos} from '../core/scene-context.mjs'
import * as T from 'three'
import {randomAt} from '../core/random.mjs'
import {tau} from '../core/math.mjs'

// ---------------------------------------------------------------- water
export function water(){
 // A crystalline low-poly mosaic: jewel-teal shallows, faceted checker depth shifts,
 // peacock shadows beneath the hull & gangways, and warm segmented porthole reflections.
 const clamp=v=>Math.min(1,Math.max(0,v))
 const cell=(x,z,id,checker)=>{
   const edge=Math.min(x-X0,X1-x,z-Z0,Z1-z)
   const depth=clamp((edge-1.1+.45*sin(1.6*x+z))/6.8)
   const under=clamp((1.38-Math.hypot((x-HX)/6.7,(z-HZ-1.5)/12.2))*3)
   const bridge=x<-114.1&&x>-128&&Math.min(Math.abs(z-86.2+(x+114.6)*.21),Math.abs(z-98-(x+114.6)*.04))<1.12
   const shallow=clamp((2.8-Math.min(X1-x,Math.abs(z-84.8)))/2.8)
   const base=new T.Color('#2ef0db').lerp(new T.Color('#047da8'),depth).lerp(new T.Color('#073254'),under)
   base.lerp(new T.Color('#5efce5'),shallow*.22)
   base.lerp(new T.Color('#163464'),bridge?.66:edge<.7?.46:0)
   const facet=(checker?.93:1.07)*(.68+.58*randomAt(id))
   return {p:[x,WY,z],c:base.multiplyScalar(facet)}
 }
 const grid=Array.from({length:41},(_,j)=>Array.from({length:34},(_,i)=>{
   const id=i+41*j
   return cell(X0+BW*i/33+(i&&i<33?(randomAt(id+11)-.5)*.54:0),Z0+BD*j/40+(j&&j<40?(randomAt(id+255)-.5)*.34:0),id,(i+j)%2)
 }))
 for(let j=1;j<grid.length;j++)for(let i=1;i<grid[j].length;i++){
   const v=[grid[j-1][i-1],grid[j-1][i],grid[j][i],grid[j][i-1]]
   if((j+i)%2)v.push(v.shift())
   tint(v.map(q=>q.p),v.map(q=>q.c))
 }
 const channel=[[Z1,-124.5,-117.5],[118,-124.5,-117.5],[125,-123.7,-116.6],[132,-123.2,-116.3],[138.5,-121.8,-117.2]]
 for(let j=1;j<channel.length;j++)for(let i=0;i<4;i++){
   const at=(n,k)=>{const [z,l,r]=channel[n];return [l+(r-l)*k/4,WY,z]}
   const c=['#34d4ca','#149ab8','#075684','#1398ac','#5cf2ca']
   tint([at(j-1,i),at(j-1,i+1),at(j,i+1),at(j,i)],[c[i],c[i+1],c[i+1],c[i]])
 }
 // Pennant-shaped reflected facets aligned across the camera sightline.
 function flash(x,z,w,d,col,y=.017,draw=tint){
   const pt=(u,v)=>[x+.57*u-.82*v,WY+y,z+.82*u+.57*v]
   draw([pt(-w,0),pt(-.11*w,d),pt(.6*w,.33*d),pt(w,-.24*d),pt(-.25*w,-d)],col)
 }
 for(let i=0;i<580;i++){
   const x=X0+1+randomAt(521+i)*34,z=Z0+1+randomAt(1960+i)*30
   if(Math.hypot((x-HX)/5.1,(z-HZ-1.5)/10)<1)continue
   const c=['#12a6b8','#29e6dc','#126a8f','#38ccd9','#2386ad','#0d527d','#66f2df'][i%7]
   flash(x,z,.16+randomAt(i)*.62,.032+randomAt(i+90)*.14,c,.006+.006*randomAt(i))
   if(i%5===0)flash(x+.09,z-.15,.09+randomAt(i)*.3,.03,i%10?'#94f8eb':'#eeffff',.022,fire)
 }
 // Graphic sunlit aqua diamond tiles in the near foreground lagoon (between Quib's launch and the near gangway).
 for(let i=0;i<36;i++){
   const x=-121.5+randomAt(i+701)*7.0,z=82.0+randomAt(i+809)*8.5
   if(Math.hypot(x+119.2,z-83.6)<1.6)continue
   flash(x,z,.32+randomAt(i+911)*.46,.14+randomAt(i+947)*.18,i%3?'#1fd6cb':i%2?'#0a8aaa':'#59f2df',.011)
 }
 for(let i=0;i<38;i++)flash(-120.5+randomAt(i)*2.4-1.2,113+i*.68,.38+randomAt(i),.065,i%3?'#60e4d6':'#d8fcd4',.018,i%4?tint:fire)
 // Warm segmented honey-amber reflections from Tanglefin's three portholes dancing toward the east quay.
 for(const [x,z] of [[-127,92],[-126,96.6],[-126,101]]){
   for(let i=0;i<30;i++){
     const t=.042+i*.0195, u=x+(-110.8-x)*t, v=z+(81.5-z)*t
     const w=(.22+.46*randomAt(i+z))*(1-.28*t), a=(randomAt(i+x)-.5)*.48
     flash(u+a,v+a,w*1.48,.16,i%3?'#c97b38':'#e8923f',.025)
     if(i%5!==0)flash(u+a,v+a,w*1.08,.105,i%4?'#ffc938':'#fffab8',.032+.001*i,fire)
     if(i%3===0)flash(u+a*.4,v+a*.4,w*.56,.055,'#fffee0',.038+.001*i,fire)
   }
 }
 // Soft coral-rose bounce reflections beneath both pink gangways & lavender glint beneath Quib's tender.
 for(const [z0,z1] of [[86.2,89.0],[98.0,97.5]]){
   for(let i=0;i<16;i++){
     const t=.08+i*.054, u=-114.6+(-126.5+114.6)*t, v=z0+(z1-z0)*t+(randomAt(i+z0)-.5)*.65
     flash(u,v,.26+.28*randomAt(i+41),.085,i%2?'#cf5e85':'#f28da4',.019)
   }
 }
 for(let i=0;i<12;i++){
   const u=-119.2+(randomAt(i+301)-.5)*2.2, v=83.6+(randomAt(i+331)-.5)*3.4
   flash(u,v,.24+.22*randomAt(i+351),.075,i%3?'#7a57b2':'#ffcf54',.02,i%4===0?fire:tint)
 }
 // Scalloped waterline foam edging along the Berth 6 pontoon & east quay pilings.
 for(let i=0;i<26;i++){
   const fx=-141.2+i*.82
   flash(fx,84.88+(i%2)*.06,.34,.065,i%2?'#dcfef8':'#8cebe0',.028,fire)
 }
 for(let i=0;i<16;i++){
   const fz=84.2+i*1.65
   flash(-114.28,fz,.14,.28,i%2?'#ccfbf4':'#78e4dc',.026,fire)
 }
}
export function wake(x,z,r,d,angle=0,bow=false){
 for(let k=0;k<2;k++)for(let i=0;i<32;i++){
   if(randomAt(i+k*45+x)<.2+k*.28)continue
   const p=(n,m)=>{
     const a=n*tau/32,u=(r+m)*cos(a),v=(d+m)*sin(a)
     return [x+cos(angle)*u-sin(angle)*v,WY+.048+k*.006,z+sin(angle)*u+cos(angle)*v]
   }
   const m=k*.42+.045*sin(i*1.4)
   fire([p(i,m),p(i+.42,m+.095),p(i+1.15,m),p(i+.55,m-.038)],k?'#8ef2e5':'#f4fffc')
 }
 if(bow){
   const c=cos(angle),s=sin(angle)
   const pt=(u,v)=>[x+c*u-s*v,WY+.056,z+s*u+c*v]
   for(const dir of [-1,1]){
     for(let i=0;i<6;i++){
       const u=r*.92-i*.36, v=dir*(d*.42+i*.22)
       fire([pt(u+.18,v-.05*dir),pt(u-.16,v+.12*dir),pt(u-.34,v+.04*dir),pt(u-.04,v-.10*dir)],i<3?'#ffffff':'#9cf5ea')
     }
   }
 }
}
