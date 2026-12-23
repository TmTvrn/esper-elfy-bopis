// The Open Oven: the Canteen bakes behind a big street window on the Canopy Market. The giant oven stands in the middle, a cook
// on one side and the cooling rack on the other. The fire breathes, steam climbs to the hood, and on the hour the bell rings,
// the fire roars and the loaves on the sill jump one after another.
import {board} from '../../style/signage.mjs'
import {allergenCard,allergenRow} from '../../merchandise/allergen-friends.mjs'
import {mix,PI,sin,cos} from '../../core/prop-kit.mjs'
import {gatherStillModel,gatherMovingModel,gatherMovingCopies,hourActStrength,hourActSeconds,BR,BR2,setLandMetal} from '../../motion/merged-models.mjs'
import {TOP} from '../../core/place-model.mjs'
const X=-17.45,Z=12.1,W=3.1,BW=2.8,BX=-.15   // the back wall stops short, so the crew can walk round it
const DEEP='#4a1a2c',WINE='#6e2838',RED='#d2573a',PEACH='#f7a35c',CREAM='#fff0d0',TEAL='#1f8f86',MINT='#56d6b4',WARM='#ffd993',PINK='#ff4fa8',LIME='#c9f23c'
const loaf=(b,x,y,z,s=1,c='#e8a04a',plain)=>{b.ball(.13*s,x,y+.07*s,z,{c:[mix(c,'#7a3a14',.35),mix(c,'#fff0c0',.25)],s:[1.25,.75,.85],detail:1});if(!plain)for(const k of [-1,0,1])b.bar([[x+k*.07*s-.02,y+.145*s,z-.05*s],[x+k*.07*s+.02,y+.155*s,z+.05*s]],.012*s,{c:CREAM,n:3})}
function street(b){ // local: front -z is the street, +z the kitchen
 // base with fan tiles, a brass sill to lean on
 b.box(W,.62,.24,0,.31,.02,{c:[DEEP,WINE]});b.box(W+.08,.14,.36,0,.07,-.03,{c:'#2c0f1c',bevel:.03})
 for(let r=0;r<2;r++)for(let i=0;i<11-r;i++){const x=-1.4+.28*(i+r*.5);b.slab(Array.from({length:9},(_,k)=>{const a=PI*k/8;return [.14*cos(a),-.14*sin(a)]}),.03,x,.58-r*.17,-.11-.012*(1-r),{c:[[RED,PEACH],[TEAL,MINT],[BR2,BR]][(i+r)%3]})}
 b.chamfer(W+.1,.08,.46,0,.66,-.06,{c:[BR2,BR],r:.025})
 // jambs, head and three lights
 for(const s of [-1,1]){b.box(.26,2.2,.32,s*(W/2-.13),1.8,0,{c:[WINE,RED],bevel:.03});b.bar([[s*(W/2-.13),.72,-.18],[s*(W/2-.13),2.8,-.18]],.035,{c:BR,n:6});for(const y of [.76,2.84])b.cyl(.09,.07,s*(W/2-.13),y,-.17,{c:BR,n:8})}
 b.box(W,.34,.32,0,3.02,0,{c:[WINE,RED],bevel:.03});for(const x of [-.52,.52])b.box(.055,2.1,.07,x,1.78,-.02,{c:BR,bevel:.01})
 for(let i=0;i<3;i++){const x=(i-1)*1.0;b.bar(Array.from({length:9},(_,k)=>[x+.47*cos(PI*k/8),2.5+.34*sin(PI*k/8),-.03]),.028,{c:BR,n:5,seg:16});for(const s of [-1,1]){b.slab([[0,0],[s*.48,0],[s*.48,-.36],[s*.4,-.14],[s*.2,-.02]],.04,x,2.86,-.01,{c:WINE})}}
 // two slanting glints say glass; a whole pane would only gray the view
 for(const [x,w] of [[-1.05,.07],[-.92,.03]])b.slab([[-w,0],[w*.4,0],[w*.4+.34,1.5],[-w+.34,1.5]],.004,x-.15,.95,-.05,{c:'#fff6e0',glass:true})
 // striped awning with a scalloped edge
 for(let i=0;i<10;i++){const w=(W+.5)/10,x=-(W+.5)/2+w*(i+.5),c=i%2?CREAM:RED;b.box(w,.035,1.0,x,3.42,-.52,{c,rx:-.42});b.slab([[-w/2,.02],[w/2,.02],[w/2,-.12],[w*.25,-.2],[0,-.23],[-w*.25,-.2],[-w/2,-.12]],.03,x,3.2,-.98,{c:mix(c,WINE,.12)})}
 for(const s of [-1,1])b.bar([[s*(W/2+.1),2.75,-.12],[s*(W/2+.1),2.95,-.5],[s*(W/2+.1),3.2,-.92]],.025,{c:BR,n:5,seg:9})
 // upper wall: ribs, a round moon loaf between two wheat fans, brass flue
 b.box(W,1.85,.2,0,4.52,.04,{c:[WINE,mix(WINE,RED,.45)]});for(let i=0;i<5;i++)b.box(.1,1.8,.08,-W/2+.06+(W-.12)*i/4,4.52,-.08,{c:BR2,bevel:.015});b.box(W+.06,.09,.16,0,5.38,-.04,{c:BR})
 for(const s of [-1,1])b.at(s*1.12,4.9,-.1,0,()=>{for(let k=-2;k<=2;k++)b.bar([[0,-.2,0],[k*.09,.05,-.03],[k*.17,.26-.03*k*k,0]],t=>.035-.02*t,{c:[BR2,WARM],n:5,seg:7})})
 // lamps under the awning
 for(let i=0;i<9;i++)b.ball(.05,-1.4+i*.35,3.1,-.62,{c:i%2?WARM:CREAM,glow:true,detail:0})
 b.bar([[-1.42,2.9,-.12],[-1.42,2.98,-.45]],.022,{c:BR,n:5})
}
// The Canteen side has one window at a child's height (eye 1.05 m). Behind it stands Crumb, the smallest baker, on a flour tin.
const HOLE=[-1.32,-.66,.72,1.32]
function around(b,x,w,y0,y1,d,z,c0,c1){const [a,e,f,g]=HOLE,l=x-w/2,r=x+w/2,at=y=>mix(c0,c1,(y-y0)/(y1-y0));for(const [u,v,s,t] of [[l,r,y0,f],[l,r,g,y1],[l,a,f,g],[e,r,f,g]])if(v-u>.01&&t-s>.01)b.box(v-u,t-s,d,(u+v)/2,(s+t)/2,z,{c:[at(s),at(t)]})}
function lowWindow(b){b.box(.5,.03,.26,-1,.715,1.46,{c:'#c98a4a'});const [a,e,f,g]=HOLE,x=(a+e)/2,w=e-a,h=g-f
 b.bar([[a,f,1.78],[a,g-.16,1.78],[a+.16,g,1.78],[e-.16,g,1.78],[e,g-.16,1.78],[e,f,1.78]],.035,{c:CREAM,n:5,smooth:false})
 for(const s of[-1,1])b.slab([[0,0],[s*.17,0],[0,-.17]],.13,x-s*w/2,g,1.7,{c:'#8a1238'});b.box(w,.03,.2,x,f+.0,1.7,{c:[BR2,BR]});for(const u of[a,e])b.box(.03,h-.16,.13,u,(f+g)/2-.08,1.69,{c:[BR2,BR]});b.box(w-.32,.03,.13,x,g,1.69,{c:BR2})
 b.slab([[-.07,0],[.0,0],[.13,.5],[.08,.5]],.004,x-.12,f+.05,1.76,{c:'#fff6e0',glass:true})
 for(let i=0;i<3;i++)b.ball(.03,x-.12+i*.12,g+.07,1.78,{c:[LIME,PINK,CREAM][i],gem:true})
}
// Crumb: one round eye, four arms, a muffin for a hat. Feet at height 0, faces the window.
function crumb(b){
 b.lathe([[.15,0],[.17,.03],[.17,.24],[.15,.27],[0,.27]],0,0,0,{n:10,c:[TEAL,MINT]});b.box(.18,.1,.01,0,.14,.17,{c:CREAM})
 b.lathe([[.1,.27],[.17,.36],[.18,.52],[.11,.68],[0,.7]],0,0,0,{n:9,c:['#5a3aa8','#a98af0']});b.slab([[-.12,0],[.12,0],[.1,.24],[-.1,.24]],.02,0,.36,.17,{c:CREAM})
 b.ball(.17,0,.82,0,{detail:1,s:[1.08,.92,1],c:['#8d6ae0','#c8b0ff']});b.ball(.095,0,.84,.125,{detail:1,s:[1,1,.6],c:'#fffdf4'});b.ball(.048,0,.825,.18,{detail:1,s:[1,1,.5],c:'#241038'})
 b.bar([[-.06,.735,.135],[0,.712,.15],[.06,.735,.135]],.012,{c:'#3a1a5a',n:4,seg:3});for(const s of[-1,1])b.ball(.03,s*.12,.77,.11,{gem:true,c:'#ff9ac0'})
 b.lathe([[.1,.94],[.12,1.0],[.155,1.01],[.14,1.07],[.07,1.11],[0,1.12]],0,0,0,{n:10,c:['#c9782e','#ffd9a0']});b.ball(.035,0,1.13,0,{c:RED,detail:0})
 for(const s of[-1,1])b.bar([[s*.15,.6,.02],[s*.25,.72,.05],[s*.24,.88,.1]],.03,{c:'#a98af0',n:5,seg:4})
}
function kitchen(b){
 // brick back wall with a cream band; the Canteen sees its other side
 around(b,BX,BW,0,2.45,.08,1.66,DEEP,'#8e3b34');for(let r=0;r<8;r++)for(let i=0;i<6;i++)if(r>1||i>1)b.box(.4,.13,.03,-1.3+i*.43+(r%2)*.1,1.12+r*.165,1.61,{c:mix(['#b5533c','#c96a48','#a5432f'][(i*3+r)%3],'#ffcf90',.08*(r%3))})
 b.box(BW+.04,.1,.16,BX,2.48,1.66,{c:BR,bevel:.02});b.box(.08,2.45,1.62,-W/2+.04,1.22,.86,{c:[DEEP,'#8e3b34']});b.box(.12,.1,1.66,-W/2+.04,2.48,.86,{c:BR})
 b.box(W,.02,1.6,0,.012,.86,{c:'#5b2a30'});for(let i=0;i<8;i++)for(let j=0;j<4;j++)if((i+j)%2)b.box(.38,.012,.39,-1.36+i*.388,.024,.26+j*.4,{c:'#e9b98a'})
 b.box(W,2.95,.06,0,3.95,.18,{c:[WINE,mix(WINE,RED,.4)]})
 // Canteen side in the burger bar's colours: checks, a lit row of peepholes, trays on the ledge
 b.box(BW,.5,.06,BX,.3,1.74,{c:'#2a1650'});for(let i=0;i<14;i++)for(let j=0;j<2;j++)b.box(.18,.18,.03,-1.43+i*.19,.2+j*.18,1.78,{c:(i+j)%2?LIME:'#7a4bd8'});around(b,BX,BW,.625,1.775,.05,1.73,'#8a1238','#d81f5a');b.chamfer(BW+.06,.07,.24,BX,.62,1.82,{c:CREAM,r:.02})
 lowWindow(b);for(const x of [-.15,.7]){b.cyl(.27,.05,x,1.38,1.77,{c:BR,n:18,rx:PI/2});b.cyl(.21,.05,x,1.38,1.785,{c:['#ff7a2a','#ffe0a0'],glow:true,n:18,rx:PI/2})}for(let i=0;i<6;i++)b.box(.3,.03,.18,.95,.68+i*.035,1.84,{c:i%2?PINK:'#3fe0d8'});loaf(b,.35,.66,1.85);loaf(b,-.02,.66,1.85,.9,'#c9782e')
 // bench along the window, with the morning's work on it
 b.box(W-.5,.05,.3,0,.68,.3,{c:'#c98a4a',bevel:.01})
 b.at(1.12,.71,.3,0,()=>{b.lathe([[.08,0],[.2,.12],[.22,.16],[.19,.16]],0,0,0,{n:12,c:[TEAL,MINT]});b.ball(.15,0,.15,0,{c:CREAM,s:[1,.6,1]});b.bar([[-.24,.05,.05],[.0,.05,-.14]],.03,{c:'#c98a4a',n:6})})
 // cooling rack
 // on wall brackets, one loaf deep, so the smallest baker has room to stand
 b.at(-1.36,0,.86,0,()=>{for(const z of[-.42,.42])b.box(.05,1.9,.05,-.09,1.12,z,{c:'#d8d2e6'});for(let r=0;r<5;r++){const y=.35+r*.38;b.box(.28,.02,1.0,0,y,0,{c:'#a9a2c0'});for(let k=0;k<3;k++)loaf(b,.0,y+.01,-.32+k*.32,.8,['#e8a04a','#c9782e','#f2c46a','#d98a5a'][(r+k)%4],true)}})
 // hood and flue over the oven
 b.lathe([[1.12,0],[1.05,.14],[.4,.55],[.22,.62]],0,2.62,.92,{n:4,c:[BR2,BR],ry:PI/4,s:[1,1,.84]});b.cyl(.2,2.2,0,4.3,.92,{c:[BR2,BR],n:10});for(const y of [3.4,4.2,5])b.ring(.205,.03,0,y,.92,{c:'#fff0c0',rx:PI/2,n:14,m:5});b.box(1.2,.03,.9,0,2.61,.92,{c:'#ffcf80',glow:true})
 // end wall toward the dining room: checks, a lit porthole with a baker's paddle over it, and pennants along both walls
 b.at(-W/2-.02,0,.86,-PI/2,()=>{b.box(1.62,.5,.05,0,.3,0,{c:'#2a1650'});for(let i=0;i<8;i++)for(let j=0;j<2;j++)b.box(.18,.18,.03,-.665+i*.19,.2+j*.18,-.035,{c:(i+j)%2?LIME:'#7a4bd8'});b.box(1.62,1.15,.05,0,1.2,0,{c:['#8a1238','#d81f5a']});b.chamfer(1.66,.07,.2,0,.62,-.08,{c:CREAM,r:.02});b.cyl(.36,.05,0,1.28,-.04,{c:BR,n:20,rx:PI/2});b.cyl(.29,.05,0,1.28,-.055,{c:['#ff7a2a','#ffe0a0'],glow:true,n:20,rx:PI/2});for(const s of [-1,1])b.at(0,1.28,-.1,0,()=>{b.box(.055,.95,.03,0,0,-.012*s,{c:'#c98a4a',rz:s*.75,bevel:.008});b.slab([[-.1,0],[.1,0],[.12,.2],[.06,.3],[-.06,.3],[-.12,.2]],.025,-s*.32,.35,-.012*s,{c:['#c98a4a','#ffe0a8'],rz:s*.75})});for(let i=0;i<6;i++)b.slab([[-.13,0],[.13,0],[0,-.3]],.02,-.66+i*.265,2.3,-.03,{c:[LIME,PINK,CREAM][i%3]})})
 for(let i=0;i<10;i++)b.slab([[-.14,0],[.14,0],[0,-.34]],.02,-1.4+i*.28,2.36,1.73,{c:[LIME,PINK,CREAM][i%3]})
 // tools on a rail over the bricks, pots on the hob, heat lamps at both ends
 b.bar([[-1.4,2.28,1.52],[1.2,2.28,1.52]],.016,{c:BR,n:5});for(let i=0;i<4;i++){const x=[-1.35,-1.05,.82,1.1][i];b.bar([[x,2.28,1.5],[x,1.95,1.5]],.012,{c:'#d8d2e6',n:4});i%2?b.lathe([[.1,-.04],[.09,.04],[.0,.05]],x,1.9,1.5,{n:8,c:'#d8d2e6',rx:1.3}):b.box(.13,.18,.02,x,1.86,1.5,{c:BR,bevel:.005})}
 for(const [x,c,r] of [[-.4,TEAL,.2],[.34,RED,.24]]){b.lathe([[r*.86,0],[r,.05],[r,.26],[r*1.06,.28]],x,1.75,.72,{n:12,c:[mix(c,'#1a1020',.4),c]});b.ring(r,.02,x,2.02,.72,{c:BR,rx:PI/2,n:14,m:4});for(const s of [-1,1])b.ring(.05,.014,x+s*(r+.03),1.94,.72,{c:BR,n:8,m:4})}
 b.lathe([[.21,0],[.1,.07],[.03,.1]],.34,2.03,.72,{n:10,c:[mix(RED,'#1a1020',.3),PEACH]})
 for(const x of [-1.15,1.15]){b.bar([[x,3.0,.5],[x,2.62,.5]],.01,{c:BR2,n:4});b.lathe([[.2,-.02],[.1,.14],[.03,.18]],x,2.45,.5,{n:10,c:[TEAL,MINT]});b.cyl(.17,.02,x,2.44,.5,{c:CREAM,glow:true,n:10})}
}
// ---- the dining floor's own signs of use, and its long view out: worn lanes between the tables
// The wall by the kitchen half door: a tiled strip, a metal rail with the day's pans on hooks, and a shelf of loaves.
function pans(b){
 b.box(3.3,1.12,.04,0,1.2,.03,{c:[DEEP,WINE]});for(const y of [.62,1.78])b.box(3.38,.06,.08,0,y,0,{c:[BR2,BR]})
 for(let i=0;i<11;i++)for(let j=0;j<3;j++)b.box(.26,.3,.02,-1.45+i*.29,.83+j*.34,.0,{c:(i+j)%3?((i+j)%3===1?TEAL:'#17635f'):MINT,bevel:0})
 b.bar([[-1.55,1.68,-.12],[1.55,1.68,-.12]],.022,{c:BR,n:6});for(const x of [-1.5,0,1.5])b.bar([[x,1.68,0],[x,1.68,-.12]],.018,{c:BR2,n:4})
 ;[[-1.2,.17,RED],[-.72,.2,BR],[-.18,.15,PINK],[.32,.21,PEACH],[.84,.16,BR],[1.26,.13,LIME]].forEach(([x,r,c],i)=>{
  b.bar([[x,1.69,-.125],[x,1.42,-.1]],.018,{c:i%2?CREAM:BR2,n:4});b.cyl(r,.05,x,1.42-r,-.085,{c:[mix(c,'#2a1020',.35),c],n:12,rx:PI/2});b.cyl(r*.8,.01,x,1.42-r,-.116,{c:mix(c,'#fff0c0',.35),n:12,rx:PI/2})})
 b.box(3.1,.04,.2,0,.72,-.09,{c:[BR2,WARM]});for(let i=0;i<7;i++)b.ball(.105,-1.3+i*.43,.79,-.09,{c:i%3?['#c98336','#f2c27a']:['#9c5526','#d99a58'],s:[1.25,.75,.85],detail:0})
}
const lunch=b=>b.at(1.02,.9,-.26,0,()=>{b.box(.62,.38,.03,0,0,0,{c:[BR2,BR]});b.bar([[0,-.1,.02],[0,-.2,.16]],.012,{c:BR2,n:4})})
export function buildOpenOven(){setLandMetal('market');
 gatherStillModel('Canteen · pans by the kitchen door','props1',b=>b.at(-14.9,TOP,.17,PI,()=>pans(b)))
 gatherStillModel('Canteen · open oven','props1',b=>b.at(X,TOP,Z,PI,()=>{street(b);kitchen(b);lunch(b)}))
 // what is in the loaves, on a small slate on the sill; and the card that introduces all six, at a child's height under "Ask about ingredients"
 board({key:'loaves',level:'1',x:X-1.02,y:TOP+.9,z:Z+.275,ang:PI,p:{x:0,y:0,w:.56,h:.32,z:-.02},bg:'#2b1f3a',px:460,draw:(g,W,H,L)=>{L(g,'IN OUR LOAVES',W/2,H*.2,H*.2,W*.9,'#fff0d0','#2b1f3a','#2b1f3a');allergenRow(g,['gluten','milk','egg','sesame'],W*.07,H*.64,W*.092)}})
 for(const s of [-1,1])board({key:'allergens',level:'1',x:-15+s*.335,y:TOP+.42,z:2.0,ang:s*PI/2,p:{x:0,y:0,w:.84,h:.62,z:-.012},bg:'#fff3dc',px:560,draw:allergenCard})
 const w=(lx,y,lz)=>[X-lx,TOP+y,Z-lz],h=()=>hourActSeconds(X,Z,12),k=()=>hourActStrength(X,Z,12)
 // fire behind the oven door: nine tongues that lean and breathe
 for(const [c,s,d] of [[['#ff4a1a','#ff9a2a'],1,0],[['#ffa52a','#fff0a0'],.6,.012]])gatherMovingCopies('Canteen · fire','props1',9,b=>b.slab([[-.07,0],[.07,0],[.055,.12],[.02,.2],[0,.34],[-.03,.2],[-.06,.1]],.008,0,0,0,{c,glow:true}),(o,t,i)=>{const [x,y,z]=w(.05+(i-4)*.105,.72,.255-d),f=.75+.28*sin(t*1.6)+.22*sin(t*7+i*1.9)+.9*k();o.position.set(x,y,-z);o.rotation.set(0,PI,.18*sin(t*4+i*1.3));o.scale.set(s*1.15,Math.max(.2,f)*s*(1-.05*Math.abs(i-4)),1)})
 // steam from the open pot
 gatherMovingCopies('Canteen · steam','props1',9,b=>b.ball(.12,0,0,0,{c:'#fff4e6',glass:true,detail:1}),(o,t,i)=>{const u=(t*.22+i/9)%1,a=i*2.4,[x,y,z]=w(-.4+.09*sin(a+t)*(1+u),2.05+.62*u*(1+.4*k()),.72+.07*cos(a+t));o.position.set(x,y,-z);o.scale.setScalar(.35+1.1*Math.sin(u*PI)*(1+.6*k()));o.rotation.y=a})
 // loaves on the sill: they jump in turn on the hour
 gatherMovingCopies('Canteen · loaves','props1',6,b=>loaf(b,0,0,0,1.05),(o,t,i)=>{const s=h(),[x,y,z]=w(-.92+i*.3,.71,.27),j=s<0?0:Math.max(0,sin(s*4.2-i*.7))*hourActStrength(X,Z,12);o.position.set(x,y+.42*j,-z);o.rotation.set(0,.4*sin(i*2),j*1.2)})
 // Crumb kneads with the lower pair of hands, waves with one of the upper, and looks over the sill now and then
 const CR=[X+1,Z-1.18]
 gatherMovingModel('Canteen · Crumb','props1',[CR[0],TOP,CR[1]],b=>{b.at(0,.18,0,PI,()=>crumb(b));b.cyl(.17,.18,0,.09,0,{n:10,c:'#17635f'})},(o,t)=>{o.position.y=TOP+.03*Math.abs(sin(t*2.6));o.rotation.set(0,.32*sin(t*.7),.05*sin(t*2.6))})
 gatherMovingModel('Canteen · dough','props1',[CR[0],TOP+.735,Z-1.42],b=>{b.ball(.085,0,.04,0,{detail:1,s:[1.5,.62,.9],c:['#e8c890','#fff2d0']});for(const s of[-1,1])b.bar([[s*.15,-.1,.14],[s*.17,.02,.09],[s*.1,.1,.01]],.028,{c:'#a98af0',n:5,seg:4})},(o,t)=>{const k=sin(t*2.6);o.scale.set(1+.14*k,1-.2*k,1)})
 gatherMovingModel('Canteen · bell','props1',w(-1.42,2.98,-.45),b=>b.lathe([[.02,0],[.06,-.03],[.09,-.15],[.15,-.26],[.14,-.29],[.02,-.26]],0,0,0,{n:10,c:[BR,'#fff0b8']}),(o,t)=>{const s=h();o.rotation.z=s<0?.04*sin(t):.6*k()*sin(s*6)})
}
