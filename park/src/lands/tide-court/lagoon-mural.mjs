// North wall of the Agate Lagoon paint shop: a mural of the lagoon at sunrise, drips running down to the skirting, brush marks at
// the ends, and a last patch that is only drawn, with the ladder still in front of it.
import {mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {addStillModel} from '../../core/place-model.mjs'
const X0=-35.35, X1=-26.05, Z=52.06, W=X1-X0, SEA=['#1d2f6f','#1f5f9c','#1fa0b8','#4fd6c8','#b8f5e0'], SKY=['#3a1f66','#7a2f8f','#e0528f','#ff9a5c','#ffd98a']
const noise=i=>{const v=Math.sin(i*47.3+5.1)*43758.5;return v-Math.floor(v)}
function mural(b){
 // Seen from the north, so u runs from the viewer's left (east end) to the right (west end).
 b.at((X0+X1)/2,.08,Z,PI,()=>{
  const flat=(pts,d,c,o={})=>b.slab(pts,.02,0,0,-d,{c,...o}), H=4.55, done=-W/2+2.3      // left of `done` the paint has not reached yet
  b.box(W,H,.06,0,H/2,0,{c:'#d9c8bd'});b.box(W,.34,.16,0,.17,-.06,{c:'#3a2d5c',bevel:.02});b.box(W,.05,.2,0,.36,-.07,{c:'#e0a34a'})
  b.box(W+.1,.16,.24,0,H,-.08,{c:'#e0a34a',bevel:.04});for(const s of [-1,1])b.box(.16,H,.2,s*(W/2-.02),H/2,-.06,{c:'#5b3357',bevel:.03})
  // sky in five ragged washes, brushed unevenly at the open end
  SKY.forEach((c,i)=>{const y1=H-.1-i*.52,y0=y1-.62,P=[[W/2-.1,y0],[W/2-.1,y1]];for(let k=0;k<6;k++)P.push([done+noise(i*9+k)*.9+(k%2)*.35,y1-(y1-y0)*(k+.5)/6]);flat(P,.035+i*.002,c)})
  // agate sun: rings inside rings
  const sun=[1.5,2.55];['#fff0b0','#ffb84a','#ff6f61','#c23b7a','#ffe39a','#ff9ec4'].forEach((c,i)=>{const r=1.12-.17*i,P=[];for(let k=0;k<26;k++){const a=k*tau/26,q=r*(1+.045*sin(a*3+i)+.03*sin(a*5+i*2));P.push([sun[0]+q*cos(a),sun[1]+q*sin(a)])}flat(P,.05+i*.006,c)})
  // five swells, each with a cream crest line; the nearest are the darkest
  SEA.slice().reverse().forEach((c,i)=>{const y=2.05-i*.36,A=.16+.03*i,x0=done-.3+noise(i+40)*1.1,top=x=>y+A*sin(x*(1.7-.16*i)+i*1.9)+.05*sin(x*4+i),P=[[W/2-.1,.38],[x0,.38]]
   const n=30,L=[];for(let k=0;k<=n;k++){const x=x0+(W/2-.1-x0)*k/n;L.push([x,top(x)])}
   flat([...P,...L],.09+i*.012,c);flat([...L.map(([x,q])=>[x,q+.035]),...L.slice().reverse().map(([x,q])=>[x,q-.03])],.103+i*.012,'#fff2d4')
   for(let k=2;k<n;k+=5)b.slab([[-.16,0],[0,.035],[.16,0],[0,-.03]],.01,L[k][0],L[k][1]-.16,-.108-i*.012,{c:mix(c,'#ffffff',.45)})})
  // a long-necked lagoon creature with crystal fins, painted across the swells
  const neck=[];for(let k=0;k<=16;k++){const t=k/16;neck.push([-1.9+.55*sin(t*5.2)+t*.5,1.15+t*2.05,-.175])}
  b.bar(neck.map(([x,y,z])=>[x,y,z]),t=>.26-.15*t,{c:'#7a4fd0',n:6,seg:20,s:[1,1,.999]})
  b.slab([[-.34,0],[-.1,.22],[.2,.16],[.42,-.02],[.16,-.16],[-.16,-.14]],.05,-1.2,3.26,-.24,{c:'#8f66e0'});b.cyl(.075,.03,-1.12,3.32,-.29,{c:'#fff7d8',rx:PI/2,n:10});b.cyl(.036,.035,-1.1,3.31,-.3,{c:'#1b1230',rx:PI/2,n:8})
  for(let k=2;k<15;k+=2){const p=neck[k];b.slab([[0,-.1],[.34,.12],[0,.12]],.03,p[0]+.16,p[1],-.2,{c:['#4fd6c8','#ffd98a','#ff8fb0'][k/2%3]})}
  // wet drips off every colour, down over the skirting to the floor
  for(let i=0;i<26;i++){const x=done+.2+(W/2-.35-done)*(i+noise(i)*.6)/26,h=.35+noise(i+70)*.8,c=[...SEA,'#ff8fb0','#ffd98a','#7a4fd0'][Math.floor(noise(i+20)*8)];b.box(.045+.03*noise(i+3),h,.02,x,.62+h/2-.24,-.17,{c});b.ball(.045+.02*noise(i+3),x,.4,-.175,{c,detail:0,s:[1,1.5,.5]});if(i%4===0){b.box(.05,.36,.02,x,.19,-.155,{c});b.cyl(.14+.1*noise(i),.012,x,-.07,-.3,{c,n:9})}}
  // the unpainted patch: pencil lines, tape, colour tests
  for(let i=0;i<5;i++){const y=2.05-i*.36,P=[];for(let k=0;k<=8;k++){const x=-W/2+.2+(done+W/2-.1)*k/8;P.push([x,y+(.16+.03*i)*sin(x*(1.7-.16*i)+i*1.9),-.045])}b.bar(P,.009,{c:'#5b4a86',n:4,seg:16})}
  for(let i=0;i<6;i++){const y=1.1+i*.19;b.slab([[-.26,-.06],[.2+.08*(i%3),-.07],[.25,.06],[-.22,.07]],.012,-W/2+.62,y+1.6,-.05,{c:[...SEA,'#ff8fb0'][i]});b.box(.22,.025,.005,-W/2+1.12,y+1.6,-.05,{c:'#5b4a86'})}
  // pots, a tray and brushes on a dust sheet under the patch
  b.box(2.3,.012,.75,-W/2+1.35,-.07,-.62,{c:'#e9dcd0'})
  for(let i=0;i<5;i++){const x=-W/2+.45+i*.34,z=-.5-.18*(i%2),c=SEA[i];b.cyl(.13,.26,x,.06,z,{c:'#c9cfe0',n:12});b.cyl(.115,.01,x,.193,z,{c,n:12});b.ring(.13,.012,x,.19,z,{c,rx:PI/2,n:12,m:4});b.bar([[x-.13,.18,z],[x,.3,z-.09],[x+.13,.18,z]],.007,{c:'#7d8aa8',n:4})}
  b.bar([[-W/2+.8,.2,-.5],[-W/2+.66,.62,-.36]],.016,{c:'#c98b56',n:5});b.box(.1,.12,.04,-W/2+.83,.2,-.52,{c:'#1fa0b8',rz:.3})
  // two lamps that wash the finished end
  for(const x of [-1.6,2.6]){b.bar([[x,4.3,-.1],[x,4.42,-.5],[x,4.3,-.72]],.028,{c:'#e0a34a',n:6});b.lathe([[.18,-.12],[.13,.02],[.04,.08]],x,4.25,-.76,{c:'#8d5a2b',n:10});b.ball(.1,x,4.15,-.76,{c:'#ffe6b0',glow:true})}
 })
}
export function buildLagoonMural(){addStillModel('Lagoon · mural','props0',mural)}
