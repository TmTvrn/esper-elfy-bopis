// What the show remembers, on the three bare walls backstage of Grin: a hundred nights of bills pasted over each other at
// the street end, the cast's height chart opposite the costumes, and the back of the great moon flat at the north end.
import {mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {gatherStillModel,BR,setLandMetal} from '../../motion/merged-models.mjs'
import {board} from '../../style/signage.mjs'
const G=1.52,INK='#22103a',WOOD='#c98f56',WOOD2='#7d5232',CREAM='#fff0d0',WARM='#ffdf9c'
const rnd=n=>{const s=Math.sin(n*91.7+13.1)*43758.5453;return s-Math.floor(s)}
// ---- painted bills. Each one is a small poster of its own, then all are pasted at a slant, oldest at the bottom.
const grin=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-r,y-r*.25);g.quadraticCurveTo(x,y+r*.35,x+r,y-r*.25);g.quadraticCurveTo(x,y+r*1.35,x-r,y-r*.25);g.fill();g.fillStyle='#fff6e0';for(let i=0;i<7;i++){const t=(i+.5)/7,u=x-r*.86+t*r*1.72,k=1-Math.abs(t-.5)*1.5;g.beginPath();g.moveTo(u-r*.11,y-r*.14+r*.22*k);g.lineTo(u+r*.11,y-r*.14+r*.22*k);g.lineTo(u,y-r*.1+r*.62*k);g.fill()}}
const rays=(g,x,y,R,c)=>{g.fillStyle=c;for(let i=0;i<14;i++){const a=i*tau/14;g.beginPath();g.moveTo(x,y);g.arc(x,y,R,a,a+tau/28);g.fill()}}
const eyes=(g,x,y,r,c)=>{for(const s of[-1,1]){g.fillStyle='#fff6e0';g.beginPath();g.arc(x+s*r*1.15,y,r,0,tau);g.fill();g.fillStyle=c;g.beginPath();g.arc(x+s*r*1.0,y+r*.15,r*.48,0,tau);g.fill()}}
const ART=[
 (g,w,h)=>{rays(g,w/2,h*.45,w,'#ffb13d');eyes(g,w/2,h*.33,w*.11,INK);grin(g,w/2,h*.52,w*.36,'#b3203f')},
 (g,w,h)=>{g.fillStyle='#ffe9a8';g.beginPath();g.arc(w*.5,h*.42,w*.33,0,tau);g.fill();g.fillStyle='#3a2478';g.beginPath();g.arc(w*.64,h*.36,w*.28,0,tau);g.fill();for(let i=0;i<12;i++){g.fillStyle='#ffe9a8';g.fillRect(w*rnd(i),h*.72*rnd(i+40),w*.03,w*.03)}},
 (g,w,h)=>{for(let i=0;i<7;i++){g.fillStyle=i%2?'#c42a48':'#fff0d0';g.fillRect(i*w/7,0,w/7+1,h*.7)}g.fillStyle='#ffcf52';g.beginPath();g.moveTo(w*.12,h*.7);g.lineTo(w*.5,h*.14);g.lineTo(w*.88,h*.7);g.fill();eyes(g,w/2,h*.5,w*.08,INK)},
 (g,w,h)=>{g.fillStyle='#ff7fb0';g.beginPath();g.ellipse(w/2,h*.48,w*.24,h*.26,0,0,tau);g.fill();for(const s of[-1,1]){g.strokeStyle='#ff7fb0';g.lineWidth=w*.05;g.beginPath();g.moveTo(w/2+s*w*.1,h*.3);g.quadraticCurveTo(w/2+s*w*.3,h*.2,w/2+s*w*.22,h*.08);g.stroke()}eyes(g,w/2,h*.42,w*.09,INK);grin(g,w/2,h*.56,w*.17,'#6b1450')},
 (g,w,h)=>{for(let r=6;r>0;r--){g.fillStyle=r%2?'#0f6b70':'#5ff0d8';g.beginPath();g.arc(w/2,h*.42,w*.08*r,0,tau);g.fill()}g.fillStyle='#ffd54a';g.beginPath();g.arc(w/2,h*.42,w*.09,0,tau);g.fill()},
 (g,w,h)=>{g.fillStyle='#fff6e0';g.beginPath();g.moveTo(w*.24,h*.2);g.quadraticCurveTo(w*.5,h*.08,w*.76,h*.2);g.quadraticCurveTo(w*.86,h*.5,w*.68,h*.72);g.lineTo(w*.5,h*.52);g.lineTo(w*.32,h*.72);g.quadraticCurveTo(w*.14,h*.5,w*.24,h*.2);g.fill();eyes(g,w/2,h*.33,w*.08,'#c42a48')}]
const BILLS=[['#e8622f','GRIN'],['#3a2478','MOON NIGHT'],['#ffe2a8','OPENING'],['#4fc4b8','THE GULP'],['#ffd54a','ENCORE'],['#c42a48','TOOTH DANCE']]
const bill=(g,L,W,H,x,y,w,h,a,k,n)=>{const [bg,name]=BILLS[k],dark=k===1||k===5||k===0;g.save();g.translate(x*W,y*H);g.rotate(a);w*=W;h*=W;g.fillStyle='rgba(10,4,20,.45)';g.fillRect(-w/2+3,-h/2+4,w,h);g.translate(-w/2,-h/2)
 g.beginPath();g.moveTo(0,0);for(let i=1;i<=6;i++)g.lineTo(w*i/6,h*.012*(rnd(n+i)-.5));if(n%3===0){g.lineTo(w,h*.72);g.lineTo(w*.86,h*.8);g.lineTo(w*.9,h*.9);g.lineTo(w*.7,h)}else g.lineTo(w,h);if(n%4===1){g.lineTo(w*.3,h);g.lineTo(w*.2,h*.9);g.lineTo(w*.06,h*.86);g.lineTo(0,h*.74)}else g.lineTo(0,h);g.closePath();g.clip()
 g.fillStyle=bg;g.fillRect(0,0,w,h);ART[k](g,w,h);g.fillStyle=dark?'#24102c':'#8f1a36';g.fillRect(0,h*.76,w,h*.24);L(g,name,w/2,h*.855,h*.12,w*.9,'#fff0c8',dark?'#24102c':'#8f1a36',bg);g.strokeStyle=dark?'#ffcf82':'#8f1a36';g.lineWidth=w*.02;g.strokeRect(w*.04,h*.03,w*.92,h*.94)
 g.fillStyle='rgba(60,30,40,.16)';for(let i=0;i<4;i++)g.fillRect(w*rnd(n+i*7),0,w*.02,h);g.restore()}
const PASTE=[[.1,.2,.24,.36,-.05,2],[.34,.17,.24,.36,.04,4],[.6,.2,.25,.37,-.03,0],[.88,.18,.25,.37,.05,3],[.12,.52,.25,.37,.06,5],[.9,.53,.25,.37,-.05,1],[.1,.85,.25,.37,-.04,3],[.36,.84,.25,.37,.05,1],[.64,.86,.25,.37,-.06,5],[.89,.86,.25,.37,.04,4],[.33,.48,.24,.35,-.07,4],[.68,.47,.24,.35,.06,2],[.5,.5,.42,.62,.025,0]]

// ---- the cast, cut out of board, feet on the rail: [name, height, body colour, shape]
const CAST=[['Nib',.62,'#ffd04a',0],['Bramble',1.35,'#58b85a',1],['The Gulp',1.02,'#ff7a5a',2],['Mab',1.72,'#ff8fc4',3],['Lady Crescent',2.12,'#ffe6a4',4],['Devoura',2.42,'#a45ce0',5]]
function person(b,h,c,k){
 const dk=mix(c,INK,.4),w=[.2,.24,.36,.2,.22,.27][k],hr=[.17,.19,.0,.19,.22,.2][k],hy=h-hr-(k===3?.28:k===5?.36:k===4?.05:.08),pair=(x,y,r,z=-.05)=>{for(const s of[-1,1]){b.cyl(r,.02,x+s*r*1.1,y,z,{c:'#fff8e4',rx:PI/2,n:10});b.cyl(r*.5,.02,x+s*r*.95,y-r*.1,z-.014,{c:INK,rx:PI/2,n:8})}}
 if(k===2){b.slab([[-.36,0],[.36,0],[.42,.35],[.36,.75],[.18,.98],[-.18,.98],[-.36,.75],[-.42,.35]],.05,0,0,0,{c:[dk,c]});b.slab([[-.3,.5],[0,.4],[.3,.5],[.22,.18],[-.22,.18]],.03,0,0,-.03,{c:'#6b1430'});for(let i=0;i<5;i++)b.slab([[-.05,0],[.05,0],[0,-.1]],.02,-.22+i*.11,.47-.02*(2-Math.abs(i-2)),-.05,{c:'#fff6e0'});pair(0,.72,.1);return}
 b.slab([[-w,0],[w,0],[w*.8,hy*.45],[w*.45,hy-hr*.7],[-w*.45,hy-hr*.7],[-w*.8,hy*.45]],.05,0,0,0,{c:[dk,c]});b.slab([[-w*.78,hy*.42],[w*.78,hy*.42],[w*.74,hy*.5],[-w*.74,hy*.5]],.02,0,0,-.03,{c:BR})
 for(const s of[-1,1])b.slab([[0,0],[.06,.02],[w*.7+.08,-hy*.3],[w*.7,-hy*.34]].map(([x,y])=>[s*x,y]),.04,s*w*.4,hy*.8,-.01,{c:dk})
 const q=[];for(let i=0;i<12;i++){const a=i*tau/12;q.push([hr*cos(a)*(k===1?1.25:1),hr*sin(a)])}b.slab(q,.055,0,hy,-.005,{c:[c,mix(c,'#ffffff',.3)]});pair(0,hy+.02,hr*.28);b.bar([[-hr*.45,hy-hr*.38,-.045],[0,hy-hr*.62,-.045],[hr*.45,hy-hr*.38,-.045]],.012,{c:'#8f1a36',n:4,seg:4})
 if(k===0||k===1)for(const s of[-1,1])b.slab([[0,0],[.06,0],[.05,.16]].map(([x,y])=>[s*x,y]),.03,s*hr*.5,hy+hr*.75,0,{c:dk})
 if(k===3)b.slab([[-.24,0],[.24,0],[.12,.08],[.1,.3],[-.1,.3],[-.12,.08]],.05,0,hy+hr*.7,-.01,{c:['#8f1a36','#d23a52']})
 if(k===4){b.slab([[-.3,-.12],[-.1,.02],[.1,.02],[.3,-.12],[.26,.12],[.1,.24],[-.1,.24],[-.26,.12]],.04,0,hy+.02,.02,{c:['#e88a3a','#ffd27a']})}
 if(k===5)for(const s of[-1,1])b.slab([[0,0],[.1,0],[.24,.2],[.2,.4],[.12,.2]].map(([x,y])=>[s*x,y]),.04,s*.06,hy+hr*.8,0,{c:['#b3203f',BR]})
}
export function buildBackstageWalls(){setLandMetal('midway');
 // the street end
 board({key:'bills',level:'G',x:-41.93,y:G,z:55.93,ang:PI,p:{x:0,y:1.5,w:3.16,h:2.72,z:-.05},bg:'#2b1838',px:230,draw:(g,W,H,L)=>{g.fillStyle='#3a2246';g.fillRect(0,0,W,H);for(let i=0;i<60;i++){g.fillStyle=['#e8d9b8','#c4633f','#8a6fb0'][i%3];g.globalAlpha=.5;g.fillRect(W*rnd(i),H*rnd(i+90),W*.05*rnd(i+30),H*.03)}g.globalAlpha=1;PASTE.forEach(([x,y,w,h,a,k],n)=>bill(g,L,W,H,x,y,w,h,a,k,n))}})
 // the long wall
 board({key:'heights',level:'G',x:-43.92,y:G,z:67.5,ang:PI/2,p:{x:0,y:2.77,w:3.0,h:3.0,z:-.12},bg:'#1d5f66',px:170,draw:(g,W,H,L)=>{g.fillStyle='#1d5f66';g.fillRect(0,0,W,H);for(let i=0;i<6;i++){g.fillStyle=i%2?'#236f74':'#1d5f66';g.fillRect(i*W/6,0,W/6,H)}for(let i=0;i<=30;i++){const y=H-i*H/30;g.fillStyle='#ffe9b8';g.fillRect(0,y-1,i%5?W*.035:W*.08,i%5?1.5:3);g.fillRect(W-(i%5?W*.035:W*.08),y-1,W*.08,i%5?1.5:3);if(i%5===0&&i&&i<30){g.globalAlpha=.35;g.fillRect(0,y-1,W,1.5);g.globalAlpha=1;L(g,String(i/10),W*.12,y-H*.02,H*.04,W*.08,'#ffe9b8','#1d5f66','#1d5f66')}}
  CAST.forEach(([n,h],i)=>{const x=W*(i+.62)/6.25,y=H-h*H/3;g.fillStyle='#ffd54a';g.fillRect(x-W*.055,y-2,W*.11,3);L(g,n,x,y-H*.028,H*.034,W*.15,'#fff6dc','#1d5f66','#1d5f66');for(let k=1;k<4;k++){g.fillStyle='rgba(255,246,220,.5)';g.fillRect(x-W*.03,y+k*H*.018*(1+rnd(i+k)),W*.045,1.5)}})}})
 // the north end: canvas from behind, the moon showing through it, and the stencil for the crew
 board({key:'moonflat',level:'G',x:-42.2,y:G,z:84.0,ang:0,p:{x:0,y:1.62,w:2.9,h:3.5,z:-.06},bg:'#d9c8a6',px:170,draw:(g,W,H,L)=>{g.fillStyle='#d9c8a6';g.fillRect(0,0,W,H);for(let i=0;i<40;i++){g.fillStyle=i%2?'rgba(150,110,80,.13)':'rgba(255,248,225,.2)';g.fillRect(W*rnd(i),0,W*.05*rnd(i+9),H)}
  g.globalAlpha=.38;g.fillStyle='#5b3f98';g.fillRect(0,0,W,H*.8);g.fillStyle='#ffdf8a';g.beginPath();g.arc(W*.5,H*.4,W*.37,0,tau);g.fill();g.fillStyle='#5b3f98';g.beginPath();g.arc(W*.64,H*.35,W*.29,0,tau);g.fill();g.fillStyle='#2a8a86';g.beginPath();g.moveTo(0,H*.82);g.quadraticCurveTo(W*.3,H*.66,W*.55,H*.8);g.quadraticCurveTo(W*.8,H*.9,W,H*.72);g.lineTo(W,H);g.lineTo(0,H);g.fill();g.globalAlpha=1
  L(g,'7',W*.29,H*.46,H*.34,W*.4,'#3a1a2c','#a08f94','#a08f94');L(g,'GRIN · MOON',W*.5,H*.735,H*.075,W*.8,'#3a1a2c','#b7a69c','#b7a69c');L(g,'THIS SIDE BACK',W*.5,H*.93,H*.05,W*.6,'#fff0c8','#5f7f74','#5f7f74')}})
 gatherStillModel('Grin · what the show remembers','propsG',b=>{
  b.at(-41.93,G,55.93,PI,()=>{ // a batten above and below, a lamp on two arms, the paste pot on its hook
   for(const h of[.12,2.88])b.box(3.26,.09,.09,0,h,-.05,{c:[WOOD2,WOOD],bevel:.012});for(const s of[-1,1])b.box(.09,2.85,.09,s*1.6,1.5,-.05,{c:[WOOD2,WOOD],bevel:.012})
   for(const s of[-1,1]){b.bar([[s*.9,2.9,-.06],[s*.9,3.1,-.22],[s*.9,2.98,-.42]],.018,{c:BR,n:5,seg:5});b.lathe([[.16,0],[.12,.09],[.03,.15]],s*.9,2.88,-.44,{n:10,c:['#8f1a36',BR]});b.ball(.075,s*.9,2.87,-.44,{c:WARM,glow:true,detail:1})}
   b.bar([[1.2,.5,-.08],[1.2,.52,-.2],[1.2,.44,-.22]],.014,{c:BR,n:4});b.lathe([[.1,0],[.13,.22],[.12,.22]],1.2,.18,-.22,{n:10,c:['#5c6672','#b7bfc7']});b.cyl(.115,.02,1.2,.38,-.22,{c:'#f4ead0',n:10});b.bar([[1.2,.36,-.22],[1.27,.66,-.16]],.017,{c:WOOD,n:5});b.box(.12,.1,.05,1.28,.7,-.155,{c:'#f4ead0',rz:-.2})
  })
  b.at(-43.92,G,67.5,PI/2,()=>{
   b.box(3.06,3.06,.05,0,2.77,-.08,{c:'#123f46'});for(const s of[-1,1])b.box(.07,3.12,.09,s*1.54,2.77,-.1,{c:[WOOD2,BR],bevel:.012});b.box(3.2,.12,.2,0,4.36,-.12,{c:['#8d5a2b',BR],bevel:.02});b.box(3.16,.07,.26,0,1.25,-.14,{c:['#8d5a2b',BR],bevel:.012})
   CAST.forEach(([,h,c,k],i)=>b.at(3*((i+.62)/6.25-.5),1.285,-.19,0,()=>person(b,h-.02,c,k)))
   for(const s of[-1,0,1]){b.bar([[s*1.05,4.4,-.16],[s*1.05,4.5,-.38]],.016,{c:BR,n:4});b.lathe([[.13,0],[.1,.08],[.03,.13]],s*1.05,4.38,-.42,{n:9,c:['#8f1a36',BR]});b.ball(.06,s*1.05,4.37,-.42,{c:WARM,glow:true,detail:1})}
   b.box(.05,.02,.36,1.38,1.285+.62+.9,-.3,{c:WOOD});b.box(.05,.3,.03,1.38,1.285+.62+.76,-.14,{c:WOOD}) // the sliding stick
  })
  b.at(-42.2,G,84,0,()=>{const pine=(x,y,w,h,rz=0,z=-.1,c=[WOOD2,WOOD])=>b.box(w,h,.08,x,y,z,{c,rz,bevel:.01})
   for(const s of[-1,1])pine(s*1.42,1.62,.13,3.56);for(const y of[-.1,1.12,3.34])pine(0,y,2.96,.13);pine(-.92,.52,.09,1.35,-.9,-.11);pine(.92,.52,.09,1.35,.9,-.11);pine(1.02,2.3,.09,2.2,.42,-.11)
   for(const x of[-1.42,1.42])for(const y of[-.1,1.12,3.34]){b.slab([[-.2,-.05],[.2,-.05],[.05,.2],[-.05,.2]],.03,x*.97,y+(y>3?-.1:.02),-.16,{c:'#e6b57a',rz:y>3?PI:0});for(const q of[-.07,.07])b.ball(.018,x*.97+q,y+(y>3?-.1:.02),-.185,{c:INK,detail:0})}
   // a line made fast, a sandbag, and a lamp someone forgot to unclip
   b.box(.3,.05,.06,.62,1.12,-.18,{c:BR});b.box(.06,.08,.08,.62,1.12,-.15,{c:BR});for(let k=0;k<3;k++)b.ring(.1+.02*k,.018,.62,.93-.04*k,-.2-.01*k,{c:'#e8d9b8',n:12,m:4,s:[1,1.4,1]});b.bar([[.62,1.15,-.2],[.66,2.2,-.18],[.6,3.4,-.14]],.016,{c:'#e8d9b8',n:4})
   b.bar([[-1.2,3.34,-.16],[-1.2,3.2,-.36]],.018,{c:INK,n:4});b.lathe([[.15,0],[.12,.12],[.04,.18]],-1.2,3.04,-.42,{n:10,c:[INK,'#c42a48'],rx:-.35});b.ball(.08,-1.2,3.04,-.43,{c:WARM,glow:true,detail:1})
   for(const x of[.98,1.24])b.lathe([[.001,0],[.17,.05],[.15,.24],[.05,.3],[.09,.36]],x,1.19,-.2,{n:8,c:['#8a4a2f','#c4793f']})
  })
 })
}
