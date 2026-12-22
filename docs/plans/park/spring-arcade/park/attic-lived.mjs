// Small signs of who uses the Attic: a folding table on Paper Lane, slippers and a book by a nap pod, a mended quilt, scuffed boards.
import {builder,mix,PI,sin,cos} from './kit.mjs'
import {hash} from './hub.mjs'
import {put} from './attic-trail.mjs'
const F=12.08,GOLD='#e8ae48'
export function lived(){
 const b=builder()
 // the folder's table between the paper houses: half a bird, a glue pot, a stack of sheets, three-lens glasses, scraps on the floor
 b.at(-4.65,F,5.15,PI,()=>{b.chamfer(.86,.05,.6,0,.78,0,{c:['#5a2b2e','#a5583c'],r:.02});for(const x of [-.34,.34])for(const z of [-.22,.22])b.bar([[x,.76,z],[x*1.12,0,z*1.1]],.024,{c:'#4a2430',n:5,seg:2})
  for(let i=0;i<7;i++)b.box(.24,.008,.2,-.26,.81+i*.009,.1,{c:['#f7ead0','#e8583c','#f2c867','#3f74c8'][i%4],ry:.12*sin(i*3)})
  const p=[[0,.82,-.02],[.2,.83,.06],[.06,.96,.05],[-.12,.9,.08]];for(const [i,j,k,c] of [[0,1,2,'#e8583c'],[0,2,3,'#ff8a62'],[0,3,1,'#c8442e']]){b.tri(p[i],p[j],p[k],{c});b.tri(p[i],p[k],p[j],{c})}
  b.lathe([[.05,0],[.06,.07],[.045,.1],[.05,.11]],.3,.805,.12,{n:9,c:['#2f4f9c','#7fa4e6']});b.bar([[.3,.86,.12],[.35,1.0,.16]],.008,{c:'#a5583c',n:4,seg:2});for(let i=0;i<3;i++)b.ring(.032,.006,-.06+i*.07,.83,-.2,{c:GOLD,n:10,rx:1.3});b.bar([[.17,.83,-.2],[.27,.82,-.1]],.005,{c:GOLD,n:4,seg:2})
  for(let i=0;i<14;i++)b.box(.05+.04*hash(i,2),.004,.04,-.7+1.4*hash(i,3),.012,-.5+1*hash(i,4),{c:['#f7ead0','#e8583c','#f2c867','#3f74c8'][i%4],ry:i})})
 // two strips of tape mend the front of a paper house
 for(const [dy,r] of [[1.18,.35],[1.34,-.4]])b.box(.42,.055,.006,-7.38,F+dy,5.863,{c:dy>1.2?'#7fd0c8':'#ff9ab0',rz:r})
 // slippers left outside a nap pod, with a cup and a book face down on a cushion
 b.at(-23.75,F,6.15,-2.2,()=>{for(const s of [-1,1]){b.chamfer(.1,.035,.24,s*.09,.02,.02*s,{c:'#ff9ec4',r:.015});b.ball(.06,s*.09,.055,-.05+.02*s,{c:'#ffd0e2',s:[1,.75,1.1]});for(const q of [-1,1])b.bar([[s*.09+q*.02,.09,-.08],[s*.09+q*.05,.17,-.09]],.009,{c:'#ff7fb4',n:4,seg:2})}
  b.ball(.24,.62,.09,.1,{c:'#7f8fe0',s:[1.2,.42,1]});for(const s of [-1,1])b.box(.14,.012,.2,.62+s*.065,.215,.1,{c:s>0?'#f2c867':'#e0a53a',rz:-s*.35,ry:.2});b.lathe([[.045,0],[.055,.09],[.05,.1]],.36,.012,.28,{n:9,c:['#4fb8b0','#bff0e6']});b.ring(.03,.007,.42,.06,.28,{c:'#bff0e6',n:8})})
 // the quilt floor is rubbed thin before the bench: a patch, sewn with big stitches
 b.at(-22.6,F,19.0,.14,()=>{const n=4,w=1.24;for(let i=0;i<n;i++)for(let j=0;j<3;j++)b.box(w/n-.012,.01,.84/3-.012,(i-1.5)*w/n,.014,(j-1)*.28,{c:['#f2b8d8','#9fb4f0','#ffe0a0','#b9e6d8','#c8a8f0'][(i*2+j*3)%5]});for(let i=0;i<14;i++)for(const s of [-1,1]){b.box(.05,.014,.014,(i-6.5)*.092,.018,s*.42,{c:'#fff6dc',ry:.5});if(i<9)b.box(.014,.014,.05,s*.62,.018,(i-4)*.092,{c:'#fff6dc',ry:.5})}})
 // boards worn pale where people stand at the brass scopes
 for(const z of [32.7,35])for(let i=0;i<4;i++)b.box(.2,.006,.62-.13*Math.abs(i-1.5),38.28+i*.245,F+.031,z,{c:mix('#a5764f','#f0d6a8',.62-.1*Math.abs(i-1.5))})
 put(b,'lived in')
}
