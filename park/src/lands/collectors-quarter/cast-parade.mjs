// Cast Parade: the cast marches behind the long south window, stage by stage, toward a sun that never sets. Snorkmaw turns
// on the stand in the shell niche. Everything hangs under the same lattice vault as the street outside.
import * as T from 'three'
import {geometry,solid,lit,mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {gatherStillModel,BR,BR2,setLandMetal} from '../../motion/merged-models.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {every} from '../../core/clock.mjs'
import {TOP} from '../../core/place-model.mjs'
const PLUM='#5a1a3a',WINE='#8f2742',GREEN='#2c6b4c',WARM='#ffe0a0',ROSE='#ff7f9c',TEAL='#62e6d2'
const W0=-2.2,W1=5.86,ZB=63.12,ZF=64.3,FL=TOP+.5     // the window: from, to, back wall, glass; stage floor
function windowStage(b){
 const L=W1-W0,M=(W0+W1)/2,H=2.72
 // plinth with panels and a step for small children
 b.box(L,.5,ZF-ZB,M,TOP+.25,(ZB+ZF)/2,{c:[PLUM,WINE]});b.box(L+.06,.09,.16,M,FL+.02,ZF,{c:BR,bevel:.025});b.box(L,.13,.2,M,TOP+.065,ZF+.1,{c:'#2c1230',bevel:.03})
 for(let i=0;i<8;i++){const x=W0+L*(i+.5)/8;b.box(L/8-.16,.24,.04,x,TOP+.31,ZF+.01,{c:'#3a1230'});b.slab([[0,.1],[.1,0],[0,-.1],[-.1,0]],.05,x,TOP+.31,ZF+.03,{c:BR})}
 // painted distance: dusk sky in bands, a low sun with rays, four rows of hills, each nearer the glass
 const sky=['#ff9d6b','#f2718a','#a94fa8','#5b3b9c','#2c2f7c'],bh=H/sky.length
 for(let i=0;i<sky.length;i++)b.box(L,bh+.01,.03,M,FL+bh*(i+.5),ZB+.02,{c:[sky[i],sky[Math.min(4,i+1)]]})
 const sx=M+.6,sy=FL+.62
 for(let i=0;i<=10;i++){const a=PI*i/10,r=1.95;b.slab([[cos(a-.035)*.8,sin(a-.035)*.8],[cos(a-.055)*r,sin(a-.055)*r],[cos(a+.055)*r,sin(a+.055)*r],[cos(a+.035)*.8,sin(a+.035)*.8]],.02,sx,sy,ZB+.06,{c:i%2?'#ffc27a':'#ff8f86'})}
 b.cyl(.72,.03,sx,sy,ZB+.075,{c:'#ffe39c',glow:true,rx:PI/2,n:28})
 for(const [row,z,h,c1,c2,seed] of [[0,.13,.95,'#7a4aa6','#c77cc0',1.7],[1,.27,.68,'#54388c','#8f5cb8',4.1],[2,.43,.42,'#36406f','#4f8a92',7.3]]){
  const P=[[-L/2,0]];for(let i=0;i<=14;i++)P.push([-L/2+L*i/14,h*(.45+.55*Math.abs(sin(i*1.9+seed)))*(i%2?1:.62)]);P.push([L/2,0]);b.slab(P,.03,M,FL,ZB+z,{c:[c1,c2]})}
 for(let i=0;i<16;i++)b.ball(.022,W0+.3+(i*2.71)%(L-.5),FL+1.75+(i*.37)%.85,ZB+.06,{c:WARM,glow:true,gem:true})
 // the road the cast walks on: three steps up to the sunrise side, edged in light
 for(let i=0;i<3;i++){b.box(L*(1-i*.31),.14,.62,M+L*i*.155,FL+.07+i*.14,ZB+.78,{c:['#a4552f','#e08a4a']});b.box(L*(1-i*.31),.025,.025,M+L*i*.155,FL+.135+i*.14,ZB+1.1,{c:WARM,glow:true})}
 // frame: turned posts, lobed heads, a valance with bulbs, and a lamp for every bay
 for(let i=0;i<=4;i++){const x=W0+L*i/4;b.lathe([[.09,0],[.12,.12],[.055,.25],[.055,1.8],[.1,1.95],[.13,2.12]],x,FL,ZF,{n:7,c:[BR2,BR]})}
 for(let i=0;i<4;i++){const x=W0+L*(i+.5)/4,w=L/8-.06
  b.bar([[x-w,FL+1.9,ZF],[x-w*.9,FL+2.2,ZF],[x-w*.45,FL+2.3,ZF],[x-w*.3,FL+2.5,ZF],[x,FL+2.6,ZF],[x+w*.3,FL+2.5,ZF],[x+w*.45,FL+2.3,ZF],[x+w*.9,FL+2.2,ZF],[x+w,FL+1.9,ZF]],.05,{c:BR,n:6,smooth:false})
  b.slab([[-w,1.9],[-w*.9,2.2],[-w*.45,2.3],[-w*.3,2.5],[0,2.6],[w*.3,2.5],[w*.45,2.3],[w*.9,2.2],[w,1.9],[w+.06,2.75],[-w-.06,2.75]],.08,x,FL,ZF,{c:[GREEN,'#4e9a5c']})
  b.bar([[x,FL+2.72,ZF-.42],[x,FL+2.48,ZF-.42]],.015,{c:BR2,n:4});b.lathe([[.26,0],[.2,.12],[.07,.2]],x,FL+2.3,ZF-.42,{n:9,c:[BR,WINE]});b.ball(.13,x,FL+2.29,ZF-.42,{c:WARM,glow:true})
 }
 b.box(L+.3,.36,.42,M,FL+2.88,ZF-.06,{c:[WINE,PLUM],bevel:.03});b.box(L+.4,.08,.52,M,FL+3.08,ZF-.06,{c:BR,bevel:.02});b.box(L,.05,ZF-ZB,M,FL+2.74,(ZB+ZF)/2,{c:'#241238'})
 for(let i=0;i<29;i++)b.ball(.045,W0+L*(i+.5)/29,FL+2.88,ZF+.17,{c:i%3?WARM:ROSE,glow:true,detail:0})
 b.box(.08,H,ZF-ZB,W0-.02,FL+H/2,(ZB+ZF)/2,{c:PLUM});b.box(.08,H,ZF-ZB,W1+.02,FL+H/2,(ZB+ZF)/2,{c:PLUM})
 b.box(L-.3,.06,.12,M,FL+2.02,ZF-.2,{c:'#ffd9a0',glow:true});b.box(L-.3,.03,.08,M,FL+.03,ZF-.12,{c:'#ffd9a0',glow:true});b.box(L,1.95,.02,M,FL+.98,ZF+.02,{c:'#2a3c66',glass:true})
}
function niche(b){
 // Shell behind the turntable: nine flutes on the west wall, a lit fan between them, two curled horns.
 b.at(-2.3,TOP,73.85,PI/2,()=>{
  b.box(4.1,.5,.2,0,.25,-.02,{c:[PLUM,WINE]});b.box(4.2,.07,.28,0,.53,-.04,{c:BR,bevel:.02})
  for(let i=0;i<9;i++){const a=PI*(i+.5)/9,h=PI/18*.92,r=1.86,R2=r+.12,c=mix(WINE,'#ff8f6b',i%2?.18:.45)
   b.slab([[.28*cos(a-h),.28*sin(a-h)],[r*cos(a-h),r*sin(a-h)],[R2*cos(a),R2*sin(a)],[r*cos(a+h),r*sin(a+h)],[.28*cos(a+h),.28*sin(a+h)]],.1,0,.95,-.02,{c:[mix(c,'#2c1230',.35),c],bevel:.02})
   b.bar([[.32*cos(a+h*1.08),.95+.32*sin(a+h*1.08),-.09],[1.84*cos(a+h*1.08),.95+1.84*sin(a+h*1.08),-.09]],.022,{c:BR,n:4})
   b.ball(.075,1.72*cos(a),.95+1.72*sin(a),-.1,{c:WARM,glow:true,detail:0});b.ball(.05,1.05*cos(a),.95+1.05*sin(a),-.09,{c:i%2?TEAL:ROSE,glow:true,gem:true})}
  b.box(3.9,.46,.1,0,.74,-.02,{c:[WINE,'#b8434a']})
  for(const s of [-1,1])b.bar([[s*2.0,.6,-.1],[s*2.15,1.2,-.12],[s*2.02,1.9,-.12],[s*1.75,2.2,-.12],[s*1.6,2.45,-.12],[s*1.78,2.62,-.12],[s*1.93,2.48,-.12]],t=>.07-.035*t,{c:BR,n:6,seg:16})
 })
 // the stand
 const x=-.72,z=73.85
 b.cyl(1.24,.14,x,TOP+.07,z,{c:'#2c1230',n:20,r2:1.18});b.cyl(1.12,.2,x,TOP+.24,z,{c:[WINE,'#c04a5a'],n:20});b.ring(1.13,.035,x,TOP+.33,z,{c:BR,rx:PI/2,n:24,m:5})
 for(let i=0;i<20;i++){const a=i*tau/20;b.ball(.036,x+1.15*cos(a),TOP+.23,z+1.15*sin(a),{c:WARM,glow:true,detail:0})}
 // crank post on the street side
 b.lathe([[.13,0],[.08,.12],[.05,.3],[.05,.82],[.09,.92]],.42,TOP,72.7,{n:7,c:[BR2,BR]});b.ring(.14,.025,.42,TOP+1.02,72.7,{c:WINE,n:12,m:5,ry:.5});b.ball(.05,.54,TOP+1.1,72.64,{c:ROSE,detail:0})
}
function garlands(b){
 // Pennant strings from the west door to the east door, high enough for a balloon on a stick.
 const C=[WINE,'#e0a33c',GREEN,'#8f79f0','#e86a4a']
 for(const [p,q,d] of [[[-2.2,3.35,67.4],[6.8,3.35,71.1],.5],[[-2.2,3.35,71.6],[6.8,3.35,66.2],.45],[[-2.2,3.3,75.6],[6.8,3.35,74.3],.4]]){
  const f=u=>[p[0]+(q[0]-p[0])*u,TOP+p[1]-4*d*u*(1-u),p[2]+(q[2]-p[2])*u]
  b.bar([0,.25,.5,.75,1].map(f),.012,{c:BR,n:4,seg:14})
  const ry=Math.atan2(q[2]-p[2],q[0]-p[0])
  for(let i=1;i<20;i++){const u=i/20,c=f(u);if(i%3)b.slab([[-.13,0],[.13,0],[0,-.32]],.012,...c,{c:C[i%5],ry});else b.ball(.05,c[0],c[1]-.06,c[2],{c:WARM,glow:true,detail:0})}
 }
}
function banners(b){
 // Cloth between lining panels: one crest for each side of the cast, sun and moon.
 const cloth=(x,z,a,c,sun)=>b.at(x,TOP,z,a,()=>{
  b.bar([[-.52,2.86,-.1],[.52,2.86,-.1]],.03,{c:BR,n:5});b.slab([[-.46,2.84],[.46,2.84],[.46,1.32],[0,1.08],[-.46,1.32]],.025,0,0,-.1,{c:[mix(c,'#1a0a20',.35),c]});b.bar([[-.46,1.32,-.12],[0,1.08,-.12],[.46,1.32,-.12]],.02,{c:BR,n:4,smooth:false})
  if(sun){b.cyl(.17,.03,0,2.1,-.125,{c:WARM,glow:true,rx:PI/2,n:12});for(let i=0;i<8;i++){const t=i*PI/4;b.slab([[-.035,.2],[.035,.2],[0,.36]],.02,0,2.1,-.12,{c:BR,rz:t})}}
  else{b.slab([[.05,.3],[-.2,.16],[-.24,-.12],[0,-.3],[.2,-.2],[-.02,-.12],[-.08,.08]],.02,0,2.1,-.125,{c:'#dfe8ff',glow:true});b.ball(.04,.14,2.2,-.13,{c:ROSE,glow:true,gem:true})}
 })
 cloth(6.86,75.15,-PI/2,WINE,true);cloth(-2.28,65.4,PI/2,GREEN,false);cloth(-1.55,76.0,0,'#5b3b9c',true);cloth(6.3,76.0,0,GREEN,false);cloth(2.85,76.0,0,WINE,true)
}
export function buildCastParade(){setLandMetal('collect');
 gatherStillModel('Cast Parade · window stage','props1',windowStage)
 gatherStillModel('Cast Parade · room','props1',b=>{niche(b);garlands(b);banners(b)})
 const g=geometry('fig_snorkmaw'),o=new T.Group();o.position.set(-.72,TOP+.34,-73.85);o.userData.plan=true;o.name='Cast Parade · Snorkmaw'
 for(const [k,m] of [['solid',solid],['glow',lit]])if(g[k]){const q=new T.Mesh(g[k],m);q.userData.plan=true;q.name=o.name;o.add(q)}
 ctx.group('props1').add(o);every(t=>o.rotation.y=.9+.75*sin(t*.22))
}
