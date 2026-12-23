// What a guest sees who walks past a map board from behind: one evening for every land, cut from flat shapes and drawn into the
// board itself. u runs to the right and v up for somebody standing behind it; the picture is 1.32 by 1.1 m. The Orchard Trail
// has its picture in hung-figures.mjs.
import * as T from 'three'
import {LANDS} from './lands.mjs'
const {PI,sin,cos,min,max}=Math,tau=PI*2,W=.66,H=.55
function brush(b,mid,z0,lamp){
 let z=z0;const p={}
 const cut=([u,v])=>new T.Vector2(max(-W,min(W,u)),max(-H,min(H,v)))
 p.poly=(pts,c,glow=false)=>{let q=pts.map(cut).filter((a,i,l)=>a.distanceTo(l[(i+1)%l.length])>1e-4);if(q.length<3)return;if(T.ShapeUtils.area(q)<0)q.reverse()
  const out=[];for(const t of T.ShapeUtils.triangulateShape(q,[]))for(const i of t)out.push([-q[i].x,mid+q[i].y,z]);z+=.0016;if(out.length)b.tri(...out,{c,glow:glow||lamp})}
 p.rect=(u,v,w,h,c,glow)=>p.poly([[u-w/2,v-h/2],[u+w/2,v-h/2],[u+w/2,v+h/2],[u-w/2,v+h/2]],c,glow)
 p.disc=(u,v,r,c,n=10,glow=false,ry=r)=>p.poly(Array.from({length:n},(_,i)=>[u+r*cos((i+.5)*tau/n),v+ry*sin((i+.5)*tau/n)]),c,glow)
 p.line=(pts,w,c,glow)=>{const L=[],R=[];pts.forEach((a,i)=>{const e=pts[max(0,i-1)],f=pts[min(pts.length-1,i+1)],d=Math.hypot(f[0]-e[0],f[1]-e[1])||1,x=-(f[1]-e[1])/d*w/2,y=(f[0]-e[0])/d*w/2;L.push([a[0]+x,a[1]+y]);R.unshift([a[0]-x,a[1]-y])});p.poly([...L,...R],c,glow)}
 p.hill=(v,a,f,ph,c,n=8)=>p.poly([[-W,-H],[W,-H],...Array.from({length:n+1},(_,i)=>[W-2*W*i/n,v+a*sin((1-i/n)*f+ph)])],c)
 p.stars=(l,c='#fff4d0',r=.012)=>{for(const [u,v,k=1] of l)p.poly([[u-r*k*.7,v],[u,v-r*k],[u+r*k*.7,v],[u,v+r*k]],c,true)}
 p.moon=(u,v,r,c,a=0,k=.55)=>p.poly([...Array.from({length:10},(_,i)=>{const t=a+.7+(tau-1.4)*i/9;return [u+r*cos(t),v+r*sin(t)]}),...Array.from({length:7},(_,i)=>{const t=a+tau-.95-(tau-1.9)*i/6;return [u+r*.42*cos(a)+r*.76*cos(t),v+r*.42*sin(a)+r*.76*sin(t)]})],c,true)
 return p
}
const gear=(u,v,r,n,a=0)=>Array.from({length:n*4},(_,i)=>{const t=a+(i+.5)*tau/n/4,q=(i%4)<2?r:r*.8;return [u+q*cos(t),v+q*sin(t)]})
const leaf=(u,v,l,a,w=.3)=>[[0,0],[.35,w*.7],[.7,w*.55],[1,0],[.7,-w*.45],[.35,-w*.7]].map(([x,y])=>[u+l*(x*cos(a)-y*sin(a)),v+l*(x*sin(a)+y*cos(a))])
const EVENING={
 // the spring under two moons
 tide(p,L){p.rect(0,0,2*W,2*H,['#b98ad0','#241a45']);p.stars([[-.52,.42],[.1,.46],[.3,.3],[.52,.44],[-.5,.14],[.56,.16]])
  p.disc(-.3,.3,.13,'#fff0c4',12,true);p.disc(.42,.36,.055,L.pop,8,true);p.hill(-.02,.06,5,.5,'#59438c');p.hill(-.12,.05,7,2,L.seat[1])
  p.disc(0,-.32,.56,L.metal[0],16,false,.2);p.disc(0,-.3,.5,L.leaf[0],16,false,.16);p.disc(0,-.29,.32,L.leaf[1],12,false,.09)
  for(const s of [-1,1]){p.line([[0,.2],[s*.12,.24],[s*.22,.1],[s*.27,-.26]],.035,'#9fe8ee');p.line([[0,.1],[s*.07,.12],[s*.12,-.02],[s*.14,-.27]],.028,'#d8fbff')}
  p.poly([[-.04,-.28],[.04,-.28],[.02,.3],[-.02,.3]],['#7fdde6','#f2ffff']);p.stars([[-.1,.33,1.6],[.09,.36,1.4],[0,.4,1.8],[-.3,-.02,1.3],[.31,.02,1.3]],'#c9fbff')},
 // the Sky Train crossing the stars
 star(p,L){p.rect(0,0,2*W,2*H,['#157a80','#0a1a33']);p.stars([[-.56,.44],[-.36,.3],[-.14,.46,1.6],[.1,.38],[.3,.47],[.56,.3,1.5],[-.5,.08],[.05,.22],[.42,.12],[-.24,.16]])
  p.disc(.34,.3,.13,['#e79a6a',L.pop],12);p.poly([[.12,.22],[.56,.34],[.57,.38],[.1,.25]],'#fff0c4');p.hill(-.3,.05,5,1,'#0c4d56');p.hill(-.4,.04,8,2,'#0a343c')
  for(const u of [-.46,-.08,.3])p.poly([[u-.03,-H],[u+.03,-H],[u+.014,-.17+u*.1],[u-.014,-.17+u*.1]],L.metal[1]);p.line([[-W,-.2],[W,-.07]],.035,L.metal[0])
  for(let i=0;i<3;i++){const u=-.42+i*.3,v=-.08+u*.1;p.poly([[u-.135,v-.075],[u+.13,v-.05],[u+(i>1?.2:.13),v+.01],[u+.1,v+.1],[u-.135,v+.08]],i&1?L.metal:['#c9483e','#ff8f5a']);for(const d of [-.075,.03])p.rect(u+d,v+.03+d*.1,.075,.055,L.glow,true)}
  p.poly([[.38,-.05],[W,-.2],[W,.08]],['#2c8f8c','#7fc9b4'])},
 // a tap that drips light into a pool
 pipe(p,L){p.rect(0,0,2*W,2*H,['#3f5a4e','#191d22']);for(const [u,v] of [[-.45,.02],[-.2,-.12],[.48,.06],[.34,-.1],[-.5,-.2]])p.rect(u,v,.17,.07,'#4f6a5d')
  p.poly([[.0,.1],[.12,.1],[.36,-.36],[-.24,-.36]],['#a8c84a','#5d7a3a']);p.disc(.06,-.38,.52,L.metal[1],16,false,.13);p.disc(.06,-.37,.44,L.leaf[1],14,true,.095);p.disc(.06,-.36,.2,'#efffb0',10,true,.045)
  p.line([[-W,.36],[-.3,.36],[-.02,.36]],.13,L.metal);p.rect(-.42,.36,.05,.19,L.metal[1]);p.rect(-.05,.36,.06,.2,L.metal[1]);p.poly([[-.02,.43],[.05,.42],[.12,.34],[.12,.2],[0,.2],[0,.29],[-.02,.29]],L.metal);p.rect(.06,.19,.17,.04,L.metal[1])
  p.rect(-.2,.46,.03,.1,L.seat[0]);p.rect(-.2,.5,.2,.035,L.glow)
  for(const [v,r] of [[.1,.028],[-.04,.034],[-.2,.04]])p.poly([[.06,v+r*2],[.06+r,v],[.06+r*.6,v-r*.8],[.06-r*.6,v-r*.8],[.06-r,v]],L.pop,true)},
 // a lantern in an amber cave
 dig(p,L){p.rect(0,0,2*W,2*H,['#a3653a','#4a2350']);p.disc(.02,.06,.4,'#d9803a',14);p.disc(.02,.06,.27,'#ffb65a',12,true)
  p.poly([[-W,H],[-W,-H],[-.34,-H],[-.47,-.2],[-.36,.05],[-.46,.26],[-.24,.4],[.06,.47],[.28,.39],[.4,.2],[.36,-.06],[.5,-.22],[.36,-H],[W,-H],[W,H]],[L.seat[1],'#2a1740'])
  p.hill(-.4,.03,7,0,'#5a3524')
  for(const [u,v,l,a,c] of [[-.42,-.4,.4,1.75,L.leaf[1]],[-.34,-.42,.28,1.3,L.wall[2]],[-.5,-.4,.26,2.1,L.leaf[0]],[.42,-.42,.36,1.35,L.pop],[.5,-.4,.26,1.0,'#2f9a98'],[.33,-.42,.2,1.8,L.wall[2]]])p.poly(leaf(u,v,l,a,.3),c)
  p.line([[.02,.46],[.02,.24]],.012,L.metal[1]);p.poly([[-.1,.17],[.14,.17],[.06,.26],[-.02,.26]],L.metal);p.poly([[-.08,-.08],[.12,-.08],[.14,.17],[-.1,.17]],['#ffd27a','#fff4c8'],true);p.rect(.02,-.1,.26,.05,L.metal[1]);p.line([[.02,-.08],[.02,.17]],.018,L.metal[1])},
 // a signal and the rails at sunset
 yard(p,L){p.rect(0,0,2*W,2*H,['#ffb066','#6a2f4e']);p.disc(-.12,.04,.2,'#fff0b0',14,true)
  p.poly([[-W,-.04],[-.5,.14],[-.34,.14],[-.28,.0],[-.12,-.04],[.12,-.03],[.24,.12],[.46,.12],[.54,.22],[W,.2],[W,-H],[-W,-H]],['#7a2f3a','#b4533c']);p.hill(-.12,.02,6,1,'#4f2740')
  for(let i=0;i<5;i++){const t=i/5,v=-.5+.36*(1-(1-t)*(1-t)),w=.62*(1-t)+.09;p.rect(-.1,v,w,.036*(1-t*.75),'#8a5b3a')}
  for(const s of [-1,1])p.poly([[-.1+s*.25,-H],[-.1+s*.215,-H],[-.1+s*.018,-.11],[-.1+s*.026,-.11]],L.metal[0])
  p.rect(.42,-.12,.04,.84,L.metal[1]);p.poly([[.3,.12],[.54,.12],[.54,.42],[.48,.47],[.36,.47],[.3,.42]],'#2b2233');p.disc(.42,.36,.062,L.pop,10,true);p.disc(.42,.21,.062,'#8f3a34',10);p.poly([[.44,.0],[.62,.05],[.62,-.04],[.44,-.06]],L.seat[0])},
 // a hill of fruit under the awnings
 market(p,L){p.rect(0,0,2*W,2*H,['#f7a35c','#5b2440']);p.disc(.4,.12,.08,'#fff0c4',10,true)
  const C=[L.leaf[2],'#ffd05a',L.pop,'#ff8a4a',L.leaf[1],'#b58af0'];for(let r=0;r<4;r++)for(let i=0;i<5-r;i++){const u=(i-(4-r)/2)*.2,v=-.25+r*.145;p.disc(u,v,.102,C[(i*2+r*3)%6],8);p.poly([[u-.05,v+.03],[u-.01,v+.065],[u-.03,v+.02]],'#fff2d8')}
  p.poly([[-.6,-.33],[.6,-.33],[.5,-.52],[-.5,-.52]],L.metal);p.rect(0,-.33,1.24,.04,L.seat[0])
  for(let i=0;i<6;i++){const a=-W+i*.22,c=i&1?L.metal[0]:L.seat[0];p.poly([[a,H],[a+.22,H],[a+.22,.36],[a+.165,.31],[a+.055,.31],[a,.36]],c)}
  p.stars([[-.56,.2,2],[-.36,.24,2],[.12,.26,2],[.56,.24,2]],L.glow)},
 // a crescent among gears and leaves
 clock(p,L){p.rect(0,0,2*W,2*H,['#5fb88c','#123a3a']);p.stars([[-.5,.42],[.5,.44],[.56,.18],[-.56,.12],[.2,.48]])
  p.poly(gear(-.36,-.28,.27,8),L.metal);p.disc(-.36,-.28,.13,L.metal[1],10);p.poly(gear(.38,-.34,.21,7,.2),L.leaf[2]);p.disc(.38,-.34,.09,L.metal[1],8);p.poly(gear(.03,-.42,.13,6),L.metal[0])
  p.moon(.02,.16,.27,L.glow,.35);for(const [u,v,l,a,c] of [[-.64,-.5,.5,1.15,L.leaf[0]],[-.6,-.52,.4,.5,L.leaf[1]],[.64,-.5,.52,2.0,L.leaf[0]],[.62,-.54,.38,2.65,L.leaf[1]],[-.66,.5,.34,-.5,L.seat[0]],[.66,.5,.32,-2.6,L.seat[0]]])p.poly(leaf(u,v,l,a),c)
  p.line([[.02,-.1],[.02,-.22]],.01,L.metal[0]);p.disc(.02,-.25,.04,L.pop,8,true)},
 // the shelf at night, and one box is awake
 collect(p,L){p.rect(0,0,2*W,2*H,[L.wall[0],'#12281f']);for(const v of [-.46,.02])p.rect(0,v,2*W,.045,L.metal)
  const C=[L.seat[0],'#3b7d57','#5a5f8a','#a9803f'];for(const [u,v,w,h,c] of [[-.48,-.24,.26,.36,0],[.13,-.27,.24,.3,2],[.46,-.22,.27,.4,3],[-.42,.21,.24,.33,2],[-.08,.19,.3,.29,1],[.42,.2,.25,.31,0]]){p.rect(u,v,w,h,C[c]);p.disc(u,v,min(w,h)*.36,'#1c2b28',8);for(const s of [-1,1])p.line([[u+s*.045-.022,v+.005],[u+s*.045,v-.012],[u+s*.045+.022,v+.005]],.009,'#7fa08c')}
  p.disc(-.17,-.22,.24,'#4f8a4a',12);p.rect(-.17,-.24,.27,.37,[L.pop,'#ff9a78']);p.disc(-.17,-.22,.115,L.glow,10,true);for(const s of [-1,1]){p.disc(-.17+s*.045,-.2,.03,'#2a1230',6)}p.line([[-.215,-.262],[-.17,-.28],[-.125,-.262]],.014,'#8f2742')},
 // tents, and fireworks over them
 midway(p,L){p.rect(0,0,2*W,2*H,['#6c1f7d','#140822'])
  for(const [u,v,r,c,n] of [[-.34,.26,.21,L.pop,9],[.3,.34,.17,L.leaf[2],8],[.02,.16,.13,L.wall[2],7]])for(let i=0;i<n;i++){const a=i*tau/n+.2,e=a+.09;p.poly([[u+r*.28*cos(a),v+r*.28*sin(a)],[u+r*cos(a),v+r*sin(a)],[u+r*.92*cos(e),v+r*.92*sin(e)]],c,true)}
  p.hill(-.38,.03,5,.5,'#241233')
  for(const [u,w,top,c] of [[-.32,.52,.02,L.seat[0]],[.34,.44,-.06,L.leaf[0]]]){const e=-.24;for(let i=0;i<5;i++){const a=u-w/2+i*w/5,q=a+w/5,t=x=>u+(x-u)*.86,k=i&1?'#fff0d8':c;p.poly([[u,top],[a,e],[q,e]],k);p.poly([[t(a),e],[t(q),e],[t(q),-.5],[t(a),-.5]],k)}
   p.poly([[u-.05,-.5],[u+.05,-.5],[u,-.29]],L.glow,true);p.poly([[u,top],[u,top+.1],[u+.09,top+.06]],L.glow)}},
 // mountains folded from paper
 paper(p,L){p.rect(0,0,2*W,2*H,['#f0b878','#28274f']);p.disc(.24,.2,.15,L.pop,14,true)
  for(const [u,v,w,c,d] of [[-.36,.2,.5,'#7a78b8','#5a58a0'],[.12,.06,.46,'#9a7fae','#6d5a90'],[.5,.14,.44,'#7a78b8','#5a58a0'],[-.14,-.04,.44,L.seat[0],L.seat[1]],[-.52,-.1,.4,'#e8c57c','#b28c5a'],[.4,-.12,.48,L.wall[2],'#c9ab7c']]){p.poly([[u,v],[u-w/2,-H],[u+w*.08,-H]],c);p.poly([[u,v],[u+w*.08,-H],[u+w/2,-H]],d);p.poly([[u,v],[u-w*.09,v-.12],[u+w*.02,v-.17]],'#fffaf0')}
  for(const [u,v,s] of [[-.12,.38,1],[-.42,.42,.7],[.52,.44,.6]]){p.poly([[u-.09*s,v],[u,v-.05*s],[u,v+.06*s]],'#fffaf0');p.poly([[u,v-.05*s],[u+.09*s,v],[u,v+.06*s]],L.seat[0])}
  p.poly([[-W,-.42],[-.2,-.5],[.2,-.44],[W,-.5],[W,-H],[-W,-H]],L.metal[0])},
 // the moon asleep on its cloud
 cloud(p,L){p.rect(0,0,2*W,2*H,['#c79ad8','#33214a']);p.stars([[-.54,.4,1.5],[-.3,.47],[.5,.42,1.6],[.56,.1],[-.58,.06]])
  p.moon(.0,.12,.32,L.glow,.5);p.line([[-.19,.13],[-.15,.1],[-.1,.12]],.016,'#7a4a6a');p.disc(-.2,.02,.03,L.leaf[2],6)
  for(const [u,v,r,c] of [[-.5,-.4,.2,L.leaf[1]],[.52,-.38,.22,L.leaf[1]],[-.28,-.26,.18,L.seat[1]],[.3,-.26,.17,L.seat[1]],[.0,-.24,.2,L.seat[0]],[-.2,-.34,.18,L.seat[0]],[.2,-.35,.19,L.seat[0]]])p.disc(u,v,r,c,10)
  p.rect(0,-.47,2*W,.16,L.leaf[1]);p.disc(-.36,-.5,.2,L.leaf[2],8);p.disc(.36,-.5,.22,L.leaf[2],8)
  for(const [u,v] of [[-.42,.24],[.4,.2]]){p.line([[u,H],[u,v]],.006,L.metal[0]);p.stars([[u,v,3.2]],L.metal[0])}},
 // a warm mug and a thank-you on the staff room table
 crew(p,L){p.rect(0,0,2*W,2*H,[L.wall[1],L.wall[0]]);p.rect(-.36,.22,.44,.42,L.wall[2]);p.rect(-.36,.22,.38,.36,['#7a5a9a','#1f2a52']);p.disc(-.3,.28,.06,'#fff0c4',8,true);p.stars([[-.46,.34],[-.44,.18]]);p.rect(-.36,.22,.02,.36,L.wall[2])
  p.rect(0,-.42,2*W,.26,['#8a5b3a','#c4935c']);p.disc(-.12,-.32,.24,'#8a5b3a',12,false,.05)
  p.poly([...Array.from({length:7},(_,i)=>{const t=PI/2-i*PI/6;return [.06+.13*cos(t),-.14+.12*sin(t)]}),...Array.from({length:7},(_,i)=>{const t=-PI/2+i*PI/6;return [.06+.075*cos(t),-.14+.068*sin(t)]})],L.seat[1])
  p.poly([[-.32,.02],[.08,.02],[.06,-.3],[.02,-.33],[-.26,-.33],[-.3,-.3]],[L.seat[1],L.seat[0]]);p.disc(-.12,.02,.2,'#6a3a24',12,false,.035);p.poly(gear(-.12,-.15,.085,5,.3),L.pop)
  for(const u of [-.2,-.05])p.line([[u,.07],[u+.03,.14],[u-.02,.21],[u+.02,.29]],.018,'#dff0f2')
  p.poly([[.24,-.34],[.54,-.3],[.5,.08],[.2,.04]],'#fff4da');p.poly([[.37,-.23],[.46,-.1],[.44,-.05],[.4,-.045],[.37,-.08],[.33,-.055],[.29,-.07],[.28,-.12]],'#e4596a')},
 // the last tugger of the evening, one lamp on
 under(p,L){p.rect(0,0,2*W,2*H,['#3a4570','#141a30']);p.poly([...Array.from({length:9},(_,i)=>[.6*cos(i*PI/8),-.2+.66*sin(i*PI/8)]),[-.6,-H],[.6,-H]],'#2b3558');p.poly([...Array.from({length:9},(_,i)=>[.46*cos(i*PI/8),-.2+.5*sin(i*PI/8)]),[-.46,-H],[.46,-H]],'#1d2544')
  p.rect(0,-.45,2*W,.2,L.metal[1]);p.rect(0,-.47,2*W,.02,L.metal[0]);for(const u of [-.3,0,.3])p.rect(u,.2,.14,.022,L.wall[1])
  p.poly([[.22,-.2],[W,-.42],[W,.02]],['#8a7a52','#c9b06a']);p.rect(-.44,-.3,.36,.05,L.wall[1]);p.rect(-.52,-.19,.17,.17,L.leaf[2]);p.rect(-.35,-.21,.15,.13,'#c79a66');p.rect(-.45,-.05,.16,.1,L.pop)
  p.poly([[-.22,-.32],[.22,-.32],[.22,-.16],[.12,-.12],[.02,-.12],[-.02,.06],[-.2,.06],[-.22,-.1]],[L.seat[1],L.seat[0]]);p.poly([[-.16,-.08],[-.03,-.08],[-.05,.02],[-.16,.02]],'#bfe6e2');p.rect(-.11,.08,.26,.03,L.metal[0])
  for(const [u,r] of [[-.56,.045],[-.36,.045],[-.12,.07],[.13,.07]]){p.disc(u,-.35,r,'#17131f',8);p.disc(u,-.35,r*.45,L.metal[0],6)}
  p.disc(.22,-.2,.042,L.glow,8,true)}
}
// these stand where little light falls on the back, so the whole picture is lit from inside like the maps in front
const DIM=/^(yard|clock|paper|star|dig|crew|under)$/
/** Paints the back of map_<land>: mid is the height of its middle, z the face it lies on. True when the land has a picture. */
export function mapBack(b,k,mid,z){const f=EVENING[k];if(!f)return k==='orchard';const L=LANDS[k],p=brush(b,mid,z+.002,DIM.test(k));f(p,L)
 for(const s of [-1,1]){p.rect(0,s*(H-.011),2*W,.022,L.metal[0]);p.rect(s*(W-.011),0,.022,2*H,L.metal[0])}
 return true}
export const mapScenes=Object.keys(EVENING)
