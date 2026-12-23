// Small signs of who uses the Attic: a folding table on Paper Lane, slippers and a book by a nap pod, a mended quilt, scuffed boards.
import {mix,PI,sin} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import {addTopFloorMeshes} from '../../building/top-floor-groups.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
const F=12.08,GOLD='#e8ae48'
export function buildLivedInDetails(){
 const b=builder()
 // the folder's table between the paper houses: a kite half made, a finished pod, a glue pot, a stack of sheets, three-lens glasses, scraps on the floor
 b.at(-4.65,F,5.15,PI,()=>{b.chamfer(.86,.05,.6,0,.78,0,{c:['#5a2b2e','#a5583c'],r:.02});for(const x of [-.34,.34])for(const z of [-.22,.22])b.bar([[x,.76,z],[x*1.12,0,z*1.1]],.024,{c:'#4a2430',n:5,seg:2})
  for(let i=0;i<7;i++)b.box(.24,.008,.2,-.26,.81+i*.009,.1,{c:['#f7ead0','#e8583c','#f2c867','#3f74c8'][i%4],ry:.12*sin(i*3)})
  const p=[[0,.82,-.02],[.2,.83,.06],[.06,.96,.05],[-.12,.9,.08]];for(const [i,j,k,c] of [[0,1,2,'#e8583c'],[0,2,3,'#ff8a62'],[0,3,1,'#c8442e']]){b.tri(p[i],p[j],p[k],{c});b.tri(p[i],p[k],p[j],{c})}
  for(let i=0;i<5;i++){const q=6.2832*i/5,w=6.2832*(i+1)/5,a=[.02+.055*Math.cos(q),.9,.2+.055*Math.sin(q)],c=[.02+.055*Math.cos(w),.9,.2+.055*Math.sin(w)];b.tri([.02,.81,.2],a,c,{c:'#8fd6d0'});b.tri(a,[.02,1.02,.2],c,{c:'#c3efe8'});b.tri([.02+.03*Math.cos(q),.93,.2+.03*Math.sin(q)],[.02+.16*Math.cos(q),1.03,.2+.16*Math.sin(q)],[.02,1.05,.2],{c:'#5fb3ae'})}
  b.lathe([[.05,0],[.06,.07],[.045,.1],[.05,.11]],.3,.805,.12,{n:9,c:['#2f4f9c','#7fa4e6']});b.bar([[.3,.86,.12],[.35,1.0,.16]],.008,{c:'#a5583c',n:4,seg:2});for(let i=0;i<3;i++)b.ring(.032,.006,-.06+i*.07,.83,-.2,{c:GOLD,n:10,rx:1.3});b.bar([[.17,.83,-.2],[.27,.82,-.1]],.005,{c:GOLD,n:4,seg:2})
  for(let i=0;i<14;i++)b.box(.05+.04*randomAt2Offset(i,2),.004,.04,-.7+1.4*randomAt2Offset(i,3),.012,-.5+1*randomAt2Offset(i,4),{c:['#f7ead0','#e8583c','#f2c867','#3f74c8'][i%4],ry:i})})
 // two strips of tape mend the front of a paper house
 for(const [dy,r] of [[1.18,.35],[1.34,-.4]])b.box(.42,.055,.006,-7.38,F+dy,5.863,{c:dy>1.2?'#7fd0c8':'#ff9ab0',rz:r})
 // slippers left outside a nap pod, with a cup and a book face down on a cushion
 b.at(-23.75,F,6.15,-2.2,()=>{for(const s of [-1,1]){b.chamfer(.1,.035,.24,s*.09,.02,.02*s,{c:'#ff9ec4',r:.015});b.ball(.06,s*.09,.055,-.05+.02*s,{c:'#ffd0e2',s:[1,.75,1.1]});for(const q of [-1,1])b.bar([[s*.09+q*.02,.09,-.08],[s*.09+q*.05,.17,-.09]],.009,{c:'#ff7fb4',n:4,seg:2})}
  b.ball(.24,.62,.09,.1,{c:'#7f8fe0',s:[1.2,.42,1]});for(const s of [-1,1])b.box(.14,.012,.2,.62+s*.065,.215,.1,{c:s>0?'#f2c867':'#e0a53a',rz:-s*.35,ry:.2});b.lathe([[.045,0],[.055,.09],[.05,.1]],.36,.012,.28,{n:9,c:['#4fb8b0','#bff0e6']});b.ring(.03,.007,.42,.06,.28,{c:'#bff0e6',n:8})})
 // the quilt floor is rubbed thin before the bench: a patch, sewn with big stitches
 b.at(-22.6,F,19.0,.14,()=>{const n=4,w=1.24;for(let i=0;i<n;i++)for(let j=0;j<3;j++)b.box(w/n-.012,.01,.84/3-.012,(i-1.5)*w/n,.014,(j-1)*.28,{c:['#f2b8d8','#9fb4f0','#ffe0a0','#b9e6d8','#c8a8f0'][(i*2+j*3)%5]});for(let i=0;i<14;i++)for(const s of [-1,1]){b.box(.05,.014,.014,(i-6.5)*.092,.018,s*.42,{c:'#fff6dc',ry:.5});if(i<9)b.box(.014,.014,.05,s*.62,.018,(i-4)*.092,{c:'#fff6dc',ry:.5})}})
 // boards worn pale where people stand at the brass scopes
 for(const z of [32.7,35])for(let i=0;i<4;i++)b.box(.2,.006,.62-.13*Math.abs(i-1.5),38.28+i*.245,F+.031,z,{c:mix('#a5764f','#f0d6a8',.62-.1*Math.abs(i-1.5))})
 // The back boards of the front windows carry a paper-cut night valley, so the garden seat has something to look at under the sky strip.
 for(const [cx,seed] of [[-30.75,1],[-26.3,2]]){
  for(let j=0;j<4;j++){const n=9,w=3.7,top=[];for(let i=0;i<=n;i++)top.push([w*(i/n-.5),14.05-j*.42+.3*sin(i*1.35+seed*2.1+j*1.7)+.12*(i%2)])
   b.slab([[w/2,12.1],...top.reverse(),[-w/2,12.1]],.04,cx,0,-.37+j*.09,{c:[['#5d4aa0','#a48be0'],['#7a4f98','#d98cc0'],['#2f7f86','#6fd0bd'],['#23586a','#3f9f9a']][j]})}
  if(seed===1)b.ball(.21,cx+.95,14.3,-.36,{c:'#ffe3a6',n:10,s:[1,1,.15],glow:true})
  for(let i=0;i<9;i++)b.ball(.035,cx-1.6+i*.4,14.05+.42*randomAt2Offset(seed,i),-.36,{c:'#fff0c0',gem:true,glow:true})
  for(let i=0;i<4;i++){const x=cx-1.3+i*.85,y=12.62+.12*randomAt2Offset(i,seed);b.chamfer(.26,.3,.05,x,y,-.03,{c:'#f0c890',r:.02});b.tri([x+.19,y+.15,0],[x-.19,y+.15,0],[x,y+.42,0],{c:'#c8506e'});b.box(.08,.1,.02,x,y,.005,{c:'#ffd98c',glow:true})}
 }
 addTopFloorMeshes(b,'lived in')
}
