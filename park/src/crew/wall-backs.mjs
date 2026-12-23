// The backs of things. Walls and cupboard ends that a crew member passes every day and that used to be blank: what gets pinned
// up, hung up and grown there. Also the big order board in Underway and the kitchen's roof terrace.
import * as T from 'three'
import {ctx,V} from '../core/scene-context.mjs'
import {fit} from '../style/walls.mjs'
import {mix,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {board} from '../style/signage.mjs'
import {every} from '../core/clock.mjs'
import {randomAt} from '../core/random.mjs'
import {drawDisc,drawText} from '../core/canvas.mjs'
import {emblem} from '../style/signs/pictograms.mjs'
const NAVY='#2c4560',INK='#1c1826',ORANGE='#ff9a52',POP='#ffd54a',WARM='#ffe4a6',CREAM='#fff4da',STEEL='#aeb8c4',WOOD='#c4935c',WOOD2='#8a5b3a',PLUM='#4a2a58',TEAL='#1f6a6f',TEAL2='#4cb6b0'
const LEAF=['#2f7565','#4f9f6a','#7fc58a','#3b8a78','#9ad07a'],BLOOM=['#ff7f9f','#ffd08a','#8b6fd6','#ff9a52','#7ef3ff'],SKIN=['#5fb88c','#8b6fd6','#ff9a7a','#4cb6b0','#ffb845','#ff7f9f','#7fc58a','#6fa8ff']


// a crew portrait on canvas: antennae, one to four eyes, a collar in the shift colour
function face(g,x,y,s,k,bg){g.save();g.translate(x,y);g.fillStyle=bg;g.fillRect(-s,-s,2*s,2*s);g.beginPath();g.rect(-s,-s,2*s,2*s);g.clip();const c=SKIN[k%8],n=1+(k*3)%4,l=mix(c,'#ffffff',.35)
 g.strokeStyle=l;g.lineWidth=s*.09;for(const q of[-1,1]){g.beginPath();g.moveTo(q*s*.22,-s*.3);g.quadraticCurveTo(q*s*.3,-s*.7,q*s*(.38+.1*(k%3)),-s*.74);g.stroke();drawDisc(g,q*s*(.4+.1*(k%3)),-s*.74,s*.1,POP)}
 g.fillStyle=[ORANGE,TEAL2,'#b4f53a'][k%3];g.beginPath();g.ellipse(0,s*1.05,s*.72,s*.5,0,0,tau);g.fill();g.fillStyle=c;g.beginPath();g.ellipse(0,s*.08,s*(.52+.06*(k%2)),s*.5,0,0,tau);g.fill()
 for(let i=0;i<n;i++){const u=(i-(n-1)/2)*s*.27,h=-s*.02-(n>2&&i%2?s*.12:0);if((k+i)%7===3){g.strokeStyle=INK;g.lineWidth=s*.05;g.beginPath();g.arc(u,h-s*.04,s*.1,.3,PI-.3);g.stroke()}else{drawDisc(g,u,h,s*(n===1?.2:.13),CREAM);drawDisc(g,u+s*.02,h+s*.01,s*(n===1?.1:.065),INK)}}
 g.strokeStyle=INK;g.lineWidth=s*.05;g.lineCap='round';g.beginPath();g.arc(0,s*.2,s*(.14+.05*(k%3)),.25,PI-.25);g.stroke();g.restore()}


/** Level 0: the power room side of the pack room, and the back of the finished order shelves. */
// The long cold bench at Drive Up turns its back on stock control: four glass freezer doors, frost low down, and what is inside.
function freezers(level,y){
 fit('bk|freezers',b=>{b.box(5.1,2.2,.06,0,1.1,.05,{c:['#1b3f5c','#2d6f93']});b.box(5.24,.12,.3,0,2.2,-.08,{c:ORANGE});b.box(5.2,.2,.14,0,.1,-.04,{c:INK})
  for(let i=0;i<4;i++)b.at(-1.89+i*1.26,0,0,0,()=>{b.box(1.12,1.84,.05,0,1.16,0,{c:'#0f3247'});b.box(1.0,1.66,.02,0,1.16,-.035,{c:['#4fb3cf','#bfeefa'],glow:true})
   for(let k=0;k<3;k++){b.box(.98,.035,.05,0,.72+k*.5,-.05,{c:'#dff5fa'});for(let j=0;j<4;j++){const h=.16+.12*randomAt(i*13+k*5+j);if(randomAt(i+k*7+j*3)>.14)b.box(.17,h,.04,-.36+j*.24,.74+k*.5+h/2,-.06,{c:['#ff7f9f',POP,'#8b6fd6','#7fc58a',ORANGE,CREAM][(i*2+k+j)%6]})}}
   for(let k=0;k<3;k++)b.ball(.17+.05*randomAt(k+i),-.32+k*.32,.36,-.06,{c:'#f2fbff',detail:0,s:[1,.6,.3]})
   b.box(.05,.6,.06,.46,1.15,-.1,{c:STEEL});b.ball(.045,-.42,1.94,-.07,{c:'#7dff9a',glow:true,gem:1})})
 },'crew',level,-52.55,y,24.14,PI,false)
 board({key:'bkfreezers',level,x:-52.55,y,z:24.14,ang:PI,p:{x:0,y:2.52,w:3.0,h:.42,z:-.06},bg:'#123a55',px:200,draw:(g,W,H)=>{drawText(g,'Frozen: last in, first out the door',W*.5,H*.54,H*.42,'#dff5fa','center')}})
}
// The first thing a shift sees: the crew's notice wall on the back of the returns bench, beside the clock.
function noticeWall(level,y){
 const X=-51.1,Z=30.33
 fit('bk|notice',b=>{b.box(2.62,2.32,.05,0,1.2,0,{c:['#17545a','#2d7f80']});b.box(2.74,.1,.16,0,2.37,-.03,{c:ORANGE});b.box(2.74,.1,.12,0,.1,-.02,{c:INK});for(const s of[-1,1])b.box(.1,2.3,.12,s*1.32,1.2,-.02,{c:[WOOD2,WOOD]})
   for(const u of[-.75,.75]){b.box(.8,.06,.12,u,2.44,-.3,{c:INK});b.box(.7,.03,.08,u,2.4,-.3,{c:WARM,glow:true});b.bar([[u,2.44,-.28],[u,2.42,-.02]],.018,{c:INK,n:4})}
   // a peg rail: one glove nobody has claimed, a radio, a whistle on a cord, a cap, a spare badge, a mug
   b.box(2.5,.13,.05,0,.76,-.04,{c:[WOOD2,WOOD]});for(let k=0;k<7;k++)b.cyl(.02,.14,-1.08+k*.36,.78,-.1,{c:'#e2b45c',rx:PI/2,n:6})
   b.slab([[-.075,0],[.075,0],[.1,-.2],[.13,-.36],[.07,-.34],[.03,-.44],[-.02,-.35],[-.08,-.41],[-.1,-.2]],.06,-1.08,.75,-.12,{c:['#c43f6a','#ff7f9f']});b.box(.17,.05,.07,-1.08,.73,-.12,{c:CREAM})
   b.slab([[-.06,-.07],[.06,-.07],[.06,.05],[0,.1],[-.06,.05]],.012,-.95,.62,-.17,{c:POP,rz:.25})
   b.box(.13,.24,.08,-.72,.6,-.12,{c:[INK,NAVY]});b.box(.09,.05,.02,-.72,.66,-.165,{c:'#7dff9a',glow:true});b.cyl(.012,.16,-.68,.8,-.12,{c:INK,n:4})
   b.bar([[-.42,.78,-.13],[-.3,.5,-.12],[-.36,.4,-.12],[-.42,.5,-.12],[-.34,.78,-.13]],.01,{c:'#7ef3ff',n:3});b.cyl(.04,.07,-.36,.38,-.13,{c:'#ffb845',rx:PI/2,n:7})
   b.ball(.17,0,.68,-.14,{c:[ORANGE,POP],detail:1,s:[1,.7,.8]});b.box(.26,.025,.16,0,.6,-.26,{c:ORANGE})
   for(const [u,c] of[[.36,'#86c95d'],[.72,'#8b6fd6']]){b.bar([[u-.05,.78,-.12],[u,.52,-.11],[u+.05,.78,-.12]],.008,{c,n:3});b.box(.13,.17,.015,u,.44,-.12,{c:CREAM});b.box(.13,.05,.018,u,.5,-.122,{c})}
   b.lathe([[.05,0],[.055,.13]],1.08,.62,-.13,{c:TEAL2,n:8});b.ring(.04,.012,1.15,.68,-.13,{c:TEAL2,n:8,m:4})
   // the tray below: lost and found small enough to fit in it, and a pair of boots drying
   b.box(1.1,.2,.26,-.6,.26,-.17,{c:[INK,NAVY]});b.box(1.14,.04,.3,-.6,.37,-.17,{c:POP});for(const [u,c] of[[-.95,'#ff7f9f'],[-.62,'#7fc58a'],[-.3,'#6fa8ff']])b.ball(.1,u,.4,-.17,{c,detail:0})
   for(const u of[.62,.84]){b.box(.14,.09,.27,u,.17,-.2,{c:['#a8261c','#e8432f']});b.lathe([[.065,0],[.075,.24]],u,.2,-.12,{c:'#e8432f',n:7});b.lathe([[.08,0],[.08,.04]],u,.42,-.12,{c:CREAM,n:7})}
 },'crew',level,X,y,Z,0,false)
 board({key:'bknotice',level,x:X,y,z:Z,ang:0,p:{x:0,y:1.57,w:2.46,h:1.46,z:-.04},bg:'#1c5f63',px:330,draw:(g,W,H)=>{
   // the twelve lands in crew colours along the top
   const K=['star','tide','pipe','dig','yard','orchard','market','clock','collect','midway','paper','cloud'];K.forEach((k,i)=>{const x=W*(.052+i*.0815),h=H*.105,r=H*.075;drawDisc(g,x,h,r*1.12,i%2?'#ffb845':'#ff9a52');drawDisc(g,x,h,r*.94,'#14343f');emblem(g,k,x-r*.66,h-r*.66,r*1.32,CREAM,'#14343f')})
   // who is on
   g.fillStyle='#c98f55';g.fillRect(W*.02,H*.215,W*.6,H*.765);g.fillStyle='#d9a468';g.fillRect(W*.03,H*.23,W*.58,H*.735);drawText(g,'On today',W*.045,H*.295,H*.09,INK);drawText(g,'swap with a friend',W*.595,H*.3,H*.036,INK,'right','700')
   const J=[['Pell','Picks','#5fb88c'],['Oona','Packs','#8b6fd6'],['Tuk','Dock','#ff9a7a'],['Mib','Cold','#4cb6b0'],['Bo','Bays','#ffb845'],['Fenn','Floats','#ff7f9f'],['Quill','Fixes','#6fa8ff'],['You','Carts','#fff4da']]
   J.forEach(([n,j,c],i)=>{const x=W*(.105+(i%4)*.145),h=H*(.5+(i/4|0)*.31),w=W*.128,t=H*.275;g.save();g.translate(x,h);g.rotate((randomAt(i*5)-.5)*.07);g.fillStyle='rgba(60,30,20,.3)';g.fillRect(-w/2+3,-t/2+5,w,t);g.fillStyle=i===7?POP:CREAM;g.fillRect(-w/2,-t/2,w,t)
     if(i<7)face(g,0,-t*.17,t*.235,i*3+1,c)
     else{g.strokeStyle=INK;g.setLineDash([6,5]);g.lineWidth=3;g.beginPath();g.arc(0,-t*.17,t*.2,0,7);g.stroke();g.setLineDash([]);drawText(g,'?',0,-t*.15,t*.26,INK,'center')}
     drawText(g,n,0,t*.18,t*.13,INK,'center');drawText(g,j,0,t*.36,t*.12,i===7?'#a8261c':'#1f6a6f','center','700');drawDisc(g,0,-t*.47,t*.04,['#e8432f','#6fa8ff','#5fb88c'][i%3]);g.restore()})
   // the slate
   g.save();g.translate(W*.81,H*.59);g.rotate(.025);const a=W*.33,q=H*.72;g.fillStyle='#8a5b3a';g.fillRect(-a/2-8,-q/2-8,a+16,q+16);g.fillStyle='#22332f';g.fillRect(-a/2,-q/2,a,q);const D=[['Today',.1,.15,'#ffd54a'],['160 orders today',.27,.08,CREAM],['Ice goes last',.41,.085,'#9fe8ff'],['Train at ten past',.55,.085,CREAM],['Cake at four',.69,.085,'#ffb0c4'],['Whose glove?',.86,.09,'#ffd54a']];for(const [t,v,s,c] of D)drawText(g,t,-a*.44,-q/2+q*v,q*s*1.05,c,'left','700')
   g.strokeStyle='#ffd54a';g.lineWidth=4;g.beginPath();g.moveTo(-a*.44,-q/2+q*.185);g.quadraticCurveTo(-a*.2,-q/2+q*.21,a*.02,-q/2+q*.18);g.stroke();g.restore()}})
}
export function buildGroundWallBacks({level='0',y=0}){
 noticeWall(level,y);freezers(level,y)
 // How an order moves, painted by whoever explains it most often: over the breakers
 fit('bk|flow',b=>{b.chamfer(3.5,1.5,.1,0,0,0,{c:[INK,NAVY],r:.04});b.box(3.56,.08,.16,0,.77,-.02,{c:ORANGE});for(const s of[-1,1])b.bar([[s*1.2,.75,-.03],[s*1.2,.98,-.12],[s*1.2,1.0,-.34]],.025,{c:INK,n:5});b.box(2.8,.05,.09,0,.98,-.34,{c:WARM,glow:true})},'crew',level,-62.6,y+3.08,25.34,0,false)
 board({key:'bkflow',level,x:-62.6,y:y+3.06,z:25.34,ang:0,p:{x:0,y:0,w:3.3,h:1.3,z:-.06},bg:'#10353f',px:230,draw:(g,W,H)=>{drawText(g,'What happens to an order',W*.03,H*.12,H*.12,CREAM)
   const S=[['Ordered','#6fa8ff'],['Picked','#ffb845'],['Packed','#ff7f9f'],['Checked','#7ef3ff'],['On its shelf','#7dff9a'],['Home','#ffd54a']];S.forEach(([t,c],i)=>{const x=W*(.09+i*.164),h=H*(.5+(i%2?.05:-.05));if(i<5){g.strokeStyle='#e0a868';g.lineWidth=H*.03;g.setLineDash([H*.05,H*.04]);g.beginPath();g.moveTo(x+H*.13,h);g.lineTo(x+W*.164-H*.13,H*(.5+(i%2?-.05:.05)));g.stroke();g.setLineDash([])}
     drawDisc(g,x,h,H*.135,c);g.fillStyle=INK;g.strokeStyle=INK;g.lineWidth=H*.025;const q=H*.06;if(i===0){g.fillRect(x-q*.6,h-q,q*1.2,q*2);g.fillStyle=c;g.fillRect(x-q*.4,h-q*.7,q*.8,q*1.1)}else if(i===1){g.strokeRect(x-q,h-q*.3,q*2,q);g.beginPath();g.arc(x,h-q*.3,q*.7,PI,0);g.stroke()}else if(i===2){g.fillRect(x-q,h-q*.8,q*2,q*1.7);g.fillStyle=c;g.fillRect(x-q*.15,h-q*.8,q*.3,q*1.7)}else if(i===3){g.beginPath();g.moveTo(x-q,h);g.lineTo(x-q*.2,h+q*.8);g.lineTo(x+q,h-q*.8);g.stroke()}else if(i===4){for(const u of[-1,0,1]){g.fillRect(x-q,h+u*q*.8,q*2,q*.2);g.fillRect(x-q*.7+(u+1)*q*.4,h+u*q*.8-q*.5,q*.5,q*.5)}}else{g.beginPath();g.moveTo(x-q*1.1,h);g.lineTo(x,h-q);g.lineTo(x+q*1.1,h);g.fill();g.fillRect(x-q*.75,h,q*1.5,q*.9)}
     drawText(g,t,x,H*.76,H*.075,CREAM,'center')});drawText(g,'About nine minutes. Ice goes last.',W*.5,H*.91,H*.075,POP,'center','700')}})
 // cable ladder, permit board, meters: left of the breakers
 fit('bk|permit',b=>{b.box(.92,1.25,.05,-.1,1.62,0,{c:['#c79a1e',POP],bevel:.02});b.box(.8,.2,.03,-.1,2.1,-.03,{c:INK});for(const s of[-1,1]){b.box(.34,.46,.02,-.1+s*.2,1.7,-.035,{c:CREAM,rz:s*.03});for(let k=0;k<4;k++)b.box(.24,.02,.01,-.1+s*.2,1.83-k*.08,-.05,{c:k?'#8a94a4':'#e8432f'});b.box(.1,.05,.03,-.1+s*.2,1.93,-.05,{c:STEEL})}for(let k=0;k<4;k++){b.cyl(.012,.06,-.42+k*.21,1.3,-.05,{c:STEEL,rx:PI/2,n:5});if(k!==2){b.box(.1,.13,.05,-.42+k*.21,1.21,-.06,{c:['#e8432f','#6fa8ff','','#7dd87d'][k],bevel:.01});b.ring(.035,.01,-.42+k*.21,1.3,-.06,{c:STEEL,n:8,m:3})}}
   for(const s of[-1,1])b.box(.05,4.7,.07,.62+s*.17,2.5,0,{c:STEEL});for(let k=0;k<15;k++)b.box(.34,.03,.04,.62,.3+k*.32,0,{c:STEEL});for(let k=0;k<4;k++)b.cyl(.03,4.7,.51+k*.075,2.5,-.05,{c:[ORANGE,'#6fa8ff',INK,'#7dd87d'][k],n:5})},'crew',level,-64.75,y,25.72,0,false)
 // the back of the order shelves: peg board, tool shadows with one tool out on loan, tape, a roster of rubber stamps
 fit('bk|tools',b=>{b.box(5.4,2.0,.05,0,1.22,.0,{c:['#d8a868','#e6c08a']});b.box(5.5,.08,.12,0,2.24,-.02,{c:ORANGE});b.box(5.5,.1,.1,0,.2,-.01,{c:NAVY});for(let i=0;i<9;i++)for(let k=0;k<4;k++)b.box(.03,.03,.01,-2.5+i*.62,.6+k*.42,-.03,{c:'#8a5b3a'})
   const S='#7a4c30' // shadow colour: where each tool goes back
   for(const [u,on] of[[-2.35,1],[-1.95,0]]){b.slab([[-.05,-.3],[.05,-.3],[.05,.1],[.17,.14],[.17,.26],[-.17,.26],[-.17,.14],[-.05,.1]],.012,u,1.6,-.03,{c:S});if(on){b.box(.06,.42,.05,u,1.5,-.07,{c:WOOD});b.box(.3,.11,.09,u,1.79,-.07,{c:STEEL,bevel:.02})}}
   for(let k=0;k<3;k++){const u=-1.45+k*.36;b.ring(.13,.05,u,1.62,-.08,{c:['#c98f55','#ff7f9f',TEAL2][k],n:14,m:5});b.cyl(.02,.12,u,1.74,-.06,{c:STEEL,rx:PI/2,n:5})}
   for(let k=0;k<4;k++){const u=-2.4+k*.34;b.box(.03,.3,.02,u,.95,-.05,{c:STEEL});b.ring(.05,.018,u-.04,.78,-.06,{c:ORANGE,n:8,m:4});b.ring(.05,.018,u+.05,.78,-.06,{c:ORANGE,n:8,m:4})}
   // roll of brown paper with a cutter, and the bag hook
   b.cyl(.15,1.2,-.35,1.0,-.2,{c:['#b07c48','#e0b070'],rz:PI/2,n:12});b.box(1.2,.5,.01,-.35,.73,-.33,{c:'#e0b070',rx:.08});for(const s of[-1,1])b.box(.05,.3,.3,-.35+s*.66,1.02,-.13,{c:NAVY,bevel:.02});b.box(1.2,.03,.04,-.35,.95,-.36,{c:STEEL})
   for(let k=0;k<5;k++){const u=.62+k*.22;b.cyl(.012,.14,u,1.0,-.08,{c:STEEL,rx:PI/2,n:4});b.slab([[-.09,-.36],[.09,-.36],[.08,0],[-.08,0]],.03,u,.98,-.08,{c:[CREAM,'#ffb845',TEAL2,'#ff7f9f','#8b6fd6'][k],rz:(k%3-1)*.06})}},'crew',level,-65.47,y,17.1,PI/2+PI,false)
 // the end of the shelves: broom, dustpan, a first aid tin
 fit('bk|end',b=>{b.box(.56,.1,.04,0,1.92,0,{c:[WOOD2,WOOD]});b.cyl(.017,1.35,-.16,1.2,-.06,{c:WOOD,n:6});b.box(.24,.06,.06,-.16,.55,-.06,{c:ORANGE});b.slab([[-.13,0],[.13,0],[.16,-.2],[-.16,-.2]],.05,-.16,.53,-.06,{c:POP});b.box(.02,.4,.02,.08,1.65,-.05,{c:INK});b.slab([[-.1,0],[.1,0],[.13,-.24],[-.13,-.24]],.05,.08,1.46,-.05,{c:TEAL2});b.box(.26,.2,.1,.16,.98,-.05,{c:['#c9d2da',CREAM],bevel:.02});b.box(.12,.035,.02,.16,.98,-.105,{c:'#7dd87d'});b.box(.035,.12,.02,.16,.98,-.105,{c:'#7dd87d'})},'crew',level,-65.08,y,19.96,PI,false)
 board({key:'bkteam',level,x:-65.47,y,z:17.1,ang:-PI/2,p:{x:1.55,y:1.66,w:1.9,h:.86,z:-.05},bg:'#251e40',px:230,draw:(g,W,H)=>{drawText(g,'Packers of the week',W/2,H*.13,H*.15,POP,'center');for(let i=0;i<4;i++){face(g,W*(.14+i*.24),H*.52,H*.23,i*3+2,['#5a3f86','#1f6a6f','#8d3f5c','#2f4a7a'][i]);drawText(g,['Ollo','Mip','Brae','Tuk'][i],W*(.14+i*.24),H*.87,H*.12,CREAM,'center','700')}}})
}

/** Level 1: the north wall of the sleep garden, the ends of the costume cupboards. */
export function buildUpperWallBacks({level='1',y=0}){
 fit('bk|sleep',b=>{const W=5.95 // slats in a slow wave, a moss picture of three moons, a shelf of borrowed pillows
   b.box(W,4.7,.05,0,2.38,.02,{c:['#241a3a','#3f2a56']});for(let i=0;i<30;i++){const u=-W/2+.1+i*(W-.2)/29,h=4.0+.45*sin(i*.42),lo=.5+.16*sin(i*.6+1);if(Math.abs(u+1.35)<1.25&&0)continue;b.box(.075,h-lo,.07,u,(h+lo)/2,-.05,{c:[i%2?WOOD2:'#9c6a44',i%2?WOOD:'#d8a868']})}
   b.box(W,.34,.4,0,.17,-.14,{c:[WOOD2,WOOD],bevel:.03});b.box(W-.12,.04,.3,0,.36,-.14,{c:'#4b3340'});for(let i=0;i<14;i++){const u=-W/2+.25+i*.42;b.ball(.17+.08*randomAt(i),u,.44,-.16,{c:LEAF[i%5],detail:0,s:[1.1,.9,.8]});if(i%3===1)b.ball(.05,u+.1,.62,-.24,{c:BLOOM[i%5],gem:1})}
   b.box(2.5,2.0,.1,-1.45,2.45,-.12,{c:[WOOD2,WOOD],bevel:.03});b.box(2.3,1.8,.05,-1.45,2.45,-.17,{c:'#2f5a4a'});for(let i=0;i<40;i++){const u=-2.5+2.1*randomAt(i*3),h=1.65+1.6*randomAt(i*7+2);b.ball(.16+.07*randomAt(i),u,h,-.18,{c:LEAF[(i*3)%5],detail:0,s:[1,1,.45]})}for(const [u,h,r,c] of[[-1.9,2.85,.3,'#ffe3a0'],[-1.05,2.35,.2,'#c8a4ff'],[-1.6,1.95,.13,'#7ef3ff']]){b.cyl(r,.06,u,h,-.29,{c,rx:PI/2,n:16});b.ball(r*.2,u+r*.3,h+r*.2,-.32,{c:mix(c,INK,.25),detail:0,s:[1,1,.3]})}
   b.box(2.7,2.0,.08,1.5,2.45,-.12,{c:['#8d5a2b','#e0a040'],bevel:.02});for(const u of[-1.45,1.5]){b.box(1.0,.07,.12,u,3.72,-.24,{c:INK});b.box(.9,.03,.08,u,3.67,-.24,{c:WARM,glow:true});b.bar([[u,3.72,-.2],[u,3.8,-.05]],.02,{c:INK,n:4})}
 },'crew',level,-62.55,y,17.99,PI,false)
 board({key:'bksleep',level,x:-62.55,y,z:17.99,ang:PI,p:{x:1.5,y:2.45,w:2.5,h:1.8,z:-.17},bg:'#2c4560',px:190,draw:(g,W,H)=>{drawText(g,'Night crew',W/2,H*.08,H*.1,POP,'center');for(let i=0;i<8;i++){const x=W*(.14+(i%4)*.24),h=H*(.33+(i>>2)*.42);g.save();g.translate(x,h);g.rotate((randomAt(i)-.5)*.1);g.fillStyle=CREAM;g.fillRect(-H*.17,-H*.17,H*.34,H*.39);face(g,0,-H*.02,H*.14,i,['#5a3f86','#1f6a6f','#8d3f5c','#2f4a7a','#7a4a2a'][i%5]);drawText(g,['Ollo','Zib','Mip','Oona','Brae','Pell','Tuk','Wim'][i],0,H*.175,H*.055,INK,'center','700');g.restore()}}})
 // the back of the costume lockers: a wall of sketches, two bolts of cloth, a curtain that hides nothing
 fit('bk|sketch',b=>{const W=6.1;b.box(W,1.95,.05,0,1.1,0,{c:['#5a2f5c','#8d5577']});b.box(W+.06,.08,.12,0,2.1,-.02,{c:'#e2b45c'});b.box(W,.1,.1,0,.18,-.02,{c:'#3a1f48'});for(let i=0;i<9;i++)b.bar([[2.05+i*.11,2.06,-.07],[2.05+i*.12,1.1,-.1],[2.03+i*.125,.12,-.08]],.055,{c:['#a8446a','#c8567f'][i%2],n:5,seg:4});b.box(1.2,.03,.03,2.5,2.05,-.08,{c:'#e2b45c'});for(let k=0;k<3;k++)b.cyl(.09,.85,-2.75+k*.24,.65,-.13,{c:[TEAL2,POP,'#8b6fd6'][k],n:10});b.box(.85,.05,.3,-2.5,.2,-.14,{c:[WOOD2,WOOD]})},'crew',level,-48.55,y,39.2,-PI/2,false)
 board({key:'bksketch',level,x:-48.55,y,z:39.2,ang:-PI/2,p:{x:-.25,y:1.2,w:4.1,h:1.5,z:-.04},bg:'#6f3f66',px:170,draw:(g,W,H)=>{for(let i=0;i<7;i++){const x=W*(.075+i*.142),h=H*(.5+.05*(i%2?1:-1)),c=['#5fb88c','#ff9a52','#8b6fd6','#4cb6b0','#ffb845','#ff7f9f','#6fa8ff'][i],w=W*.057;g.save();g.translate(x,h);g.rotate((randomAt(i)-.5)*.12);g.fillStyle=CREAM;g.fillRect(-w,-H*.4,2*w,H*.8);g.fillStyle='#e8432f';g.beginPath();g.arc(0,-H*.37,H*.02,0,tau);g.fill();g.strokeStyle=INK;g.lineWidth=H*.012;g.lineJoin='round'
   const wd=w*(.5+.2*(i%3));g.fillStyle=c;g.beginPath();g.moveTo(-w*.3,-H*.12);g.lineTo(w*.3,-H*.12);g.lineTo(wd,H*.26);g.lineTo(-wd,H*.26);g.closePath();g.fill();g.stroke();g.fillStyle=mix(c,'#ffffff',.55);g.fillRect(-w*.32,H*.02,w*.64,H*.03);for(let k=0;k<3;k++){g.beginPath();g.arc(0,H*(.08+k*.055),H*.012,0,tau);g.fill()}
   g.fillStyle='#fff';g.beginPath();g.ellipse(0,-H*.21,w*.3,H*.075,0,0,tau);g.fill();g.stroke();for(const q of[-1,1]){g.beginPath();g.moveTo(q*w*.12,-H*.28);g.lineTo(q*w*.3,-H*.34);g.stroke();g.beginPath();g.moveTo(q*w*.3,-H*.08);g.lineTo(q*w*(.6+.2*(i%2)),H*(i%3?.08:-.18));g.stroke();g.beginPath();g.arc(q*w*.1,-H*.21,H*.012,0,tau);g.fillStyle=INK;g.fill()}
   g.restore()}}})
 // the wardrobe door: what you check about yourself before you walk through it
 fit('bk|jamb',b=>{b.box(.6,1.5,.03,0,1.65,0,{c:['#8d5a2b','#e0a040'],bevel:.01});b.box(.46,.72,.02,0,1.92,-.02,{c:['#6f62a0','#dcecff']});for(let k=0;k<3;k++){b.box(.4,.16,.015,0,1.4-k*.2,-.02,{c:[CREAM,'#ffd9a0','#bfe9ff'][k]});b.box(.09,.09,.01,-.12,1.4-k*.2,-.035,{c:[ORANGE,TEAL2,PLUM][k]});b.box(.16,.02,.01,.06,1.4-k*.2,-.035,{c:INK})}},'crew',level,-40.15,y,35.58,0,false)
 // cupboard ends: a dressing mirror with bulbs on one, hooks with a hat, a scarf and a bag on the other
 fit('bk|mirror',b=>{b.box(.78,2.1,.05,0,1.1,0,{c:['#8d5a2b','#e0a040'],bevel:.02});b.box(.6,1.86,.03,0,1.12,-.03,{c:['#6f62a0','#dcecff']});b.slab([[-.26,-.7],[-.12,-.7],[.26,.5],[.12,.5]],.01,0,1.2,-.05,{c:'#f4f8ff'});for(const s of[-1,1])for(let k=0;k<6;k++)b.ball(.04,s*.34,.45+k*.28,-.05,{c:WARM,glow:true,detail:0});b.slab([[-.3,0],[.3,0],[.2,.16],[0,.24],[-.2,.16]],.05,0,2.12,-.02,{c:'#ff7f9f'});b.ball(.05,0,2.24,-.06,{c:POP,gem:1})},'crew',level,-52.6,y,35.96,0,false)
 fit('bk|hooks',b=>{b.box(.76,2.0,.04,0,1.1,0,{c:['#5a2f5c','#8d5577']});b.box(.7,.12,.05,0,1.86,-.03,{c:[WOOD2,WOOD]});for(const u of[-.24,0,.24])b.bar([[u,1.86,-.04],[u,1.82,-.14],[u,1.9,-.17]],.014,{c:'#e2b45c',n:5});b.lathe([[.17,0],[.17,.03],[.1,.05],[.09,.18],[.001,.2]],-.24,1.82,-.17,{c:['#8d3f5c','#ff7f9f'],n:10});b.box(.13,.95,.05,0,1.36,-.13,{c:TEAL2,rz:.05});for(let k=0;k<4;k++)b.box(.14,.06,.055,-.01,1.02+k*.2,-.132,{c:CREAM,rz:.05});b.slab([[-.13,-.3],[.13,-.3],[.1,0],[-.1,0]],.09,.25,1.62,-.13,{c:['#c79a1e',POP]});b.ring(.08,.012,.25,1.7,-.13,{c:WOOD2,n:9,m:3});b.box(.62,.3,.3,0,.2,-.14,{c:['#8d3f5c','#c8567f'],bevel:.04})},'crew',level,-48.1,y,35.96,0,false)
}

// ---- Underway: today's orders by dock door, on the corner everybody passes
const DOORS=[['Door 1','Drive Up','#2fd6c4',[['4471','Packed',.8],['4468','Checking',.6],['4470','Gift wrap',.5],['4475','Picking',.3]]],['Door 2','Counter','#ffb845',[['4466','Ready',1],['4472','Packed',.8],['4474','Picking',.35],['4479','New',.1]]],['Door 3','Home run','#ff7f9f',[['4459','On the train',1],['4463','Checking',.6],['4476','Picking',.4],['4480','New',.1]]]]
export function buildOrderBoard({level='B',y=0}){
 const X=-38.09,Z=23.2,W=9.0
 fit('bk|orders',b=>{b.box(W,3.05,.06,0,1.58,0,{c:['#16243a','#24405a']});b.box(W,.5,.1,0,.27,-.01,{c:[INK,NAVY]});b.box(W,.07,.14,0,.55,-.02,{c:ORANGE});b.box(W,.09,.16,0,3.1,-.02,{c:ORANGE});b.box(W-.4,.04,.08,0,2.98,-.08,{c:WARM,glow:true})
   b.chamfer(6.1,2.06,.12,0,1.78,-.07,{c:[INK,NAVY],r:.05})
   // crew in relief: on the left one leans into a cart, on the right one waves the next tug in
   const body=(u,h,c,coat,l,n)=>{b.slab([[-.32,0],[.32,0],[.2,.95],[-.2,.95]],.1,u,h,-.07,{c:[mix(coat,INK,.35),coat],rz:l});b.ball(.33,u-l*1.15,h+1.2,-.08,{c:[c,mix(c,'#ffffff',.3)],detail:1,s:[1.05,.92,.4]});for(let i=0;i<n;i++){const e=u-l*1.15+(i-(n-1)/2)*.22;b.ball(.095,e,h+1.25,-.2,{c:CREAM,detail:1,s:[1,1,.5]});b.ball(.046,e-.02,h+1.25,-.245,{c:INK,detail:0})}for(const s of[-1,1]){b.bar([[u-l*1.15+s*.12,h+1.45,-.08],[u-l*1.15+s*.26,h+1.72,-.08]],.025,{c,n:4});b.ball(.06,u-l*1.15+s*.27,h+1.75,-.08,{c:POP,gem:1})}b.box(.44,.07,.13,u-l*.5,h+.48,-.08,{c:CREAM,rz:l})}
   body(-4.0,.62,'#5fb88c','#ff9a52',-.16,3);b.bar([[-3.8,1.3,-.12],[-3.5,1.2,-.14],[-3.3,1.12,-.14]],.05,{c:'#8fd6b0',n:5});b.box(.5,.45,.12,-3.38,.88,-.1,{c:['#1f6a6f',TEAL2],bevel:.03});for(const u of[-3.52,-3.24])b.cyl(.08,.06,u,.64,-.12,{c:INK,rx:PI/2,n:9})
   body(3.95,.62,'#8b6fd6','#b4f53a',.06,2);for(const s of[-1,1]){b.bar([[3.92+s*.22,1.42,-.12],[3.92+s*.42,1.75,-.14],[3.9+s*.4,2.35,-.14]],.05,{c:'#b9a4f0',n:5});b.cyl(.045,.42,3.9+s*.4,2.52,-.15,{c:POP,glow:true,n:7})}
   for(const u of[-4.1,0,4.1]){b.box(.7,.06,.1,u,2.84,-.12,{c:INK});b.box(.6,.03,.07,u,2.8,-.12,{c:WARM,glow:true})}
   b.box(W-.2,.09,.24,0,.62,-.1,{c:[WOOD2,WOOD]});for(let i=0;i<6;i++)b.box(.24,.16,.18,-2.6+i*1.03,.74,-.1,{c:['#c98f55','#e0b070',TEAL2,'#ff7f9f'][i%4],bevel:.02,ry:(i%3-1)*.2})
 },'under',level,X,y,Z,-PI/2,false)
 board({key:'bkorders',level,x:X,y,z:Z,ang:-PI/2,p:{x:0,y:1.78,w:5.9,h:1.86,z:-.14},bg:'#0f1a2c',px:170,draw:(g,W,H)=>{drawText(g,'Going out today',W*.02,H*.09,H*.115,CREAM);drawText(g,'148 packed  ·  12 to go',W*.98,H*.09,H*.075,POP,'right','700')
   DOORS.forEach(([d,n,c,R],i)=>{const x=W*(.02+i*.327),w=W*.307;g.fillStyle=c;g.fillRect(x,H*.18,w,H*.15);drawText(g,d,x+w*.04,H*.257,H*.1,INK);drawText(g,n,x+w*.96,H*.257,H*.075,INK,'right','700');R.forEach(([o,s,v],k)=>{const h=H*(.35+k*.158);g.fillStyle=k%2?'#16243a':'#1c2e48';g.fillRect(x,h,w,H*.146);drawText(g,o,x+w*.04,h+H*.06,H*.095,CREAM);drawText(g,s,x+w*.96,h+H*.055,H*.065,v===1?'#7dff9a':CREAM,'right','700');g.fillStyle='#33476a';g.fillRect(x+w*.04,h+H*.118,w*.92,H*.014);g.fillStyle=c;g.fillRect(x+w*.04,h+H*.118,w*.92*v,H*.014)})})}})
 // the call light walks down the rows, one door at a time
 const m=new T.Mesh(new T.BoxGeometry(.03,.2,.05),new T.MeshBasicMaterial({color:POP}));m.name='call light';m.userData.plan=m.userData.moving=true;ctx.group('walls'+level).add(m)
 every(t=>{const k=Math.floor(t/2.4)%12,i=k%3,r=k/3|0,u=5.9*(.02+i*.327-.5)-.035,h=1.78+1.86*(.5-(.35+r*.158+.073));m.position.copy(V(X-.17,y+h,Z-u));m.scale.y=.7+.5*Math.abs(sin(t*3))})(0)
}

/** The north end of the roof: a terrace where the crew grows supper for the Free Kitchen and dries its aprons. */
export function buildRoofSupperTerrace({level='2',y=0}){
 fit('bk|terrace',b=>{
   for(const [z0,z1] of[[47.0,49.45],[52.75,55.2]])for(let i=0;i<Math.round((z1-z0)/.27);i++)b.box(9.1,.05,.25,-60.05,.03,z0+.13+i*.27,{c:['#9c6f4c','#b98a62','#a87a54'][(i*2+(z0>50?1:0))%3]})
   const crop=(x,z,k,s=1)=>{if(k===0){b.ball(.17*s,x,.62,z,{c:['#4f9f6a','#c9f08a'],detail:1,s:[1,.85,1]});for(let i=0;i<4;i++)b.ball(.11*s,x+.15*cos(i*1.57),.56,z+.15*sin(i*1.57),{c:LEAF[1],detail:0,s:[1,.5,1]})}
     else if(k===1){for(const f of[0,PI/2])b.box(.02,.42*s,.2,x,.72,z,{c:LEAF[2],ry:f});b.ball(.1*s,x,.52,z,{c:'#ff9a52',detail:0,s:[1,.7,1]})}
     else if(k===2){b.bar([[x,.48,z],[x+.05,.95,z],[x-.02,1.4*s,z]],.022,{c:LEAF[0],n:4});for(let i=0;i<4;i++){b.ball(.09,x+.12*cos(i*2.4),.74+i*.17,z+.12*sin(i*2.4),{c:['#ff5f7e','#ffd54a'][i%2],detail:0});b.ball(.1,x-.1*cos(i*2.4),.78+i*.17,z-.1*sin(i*2.4),{c:LEAF[i%5],detail:0,s:[1,.5,1]})}}
     else{for(let i=0;i<4;i++)b.lathe([[.001,.0],[.06,.05],[.05,.2],[.001,.3]],x+.1*cos(i*1.6),.48,z+.1*sin(i*1.6),{c:['#8b6fd6','#d8c4ff'],n:6})}}
   const bed=(x,z,w,k)=>{b.chamfer(w,.44,.95,x,.24,z,{c:[WOOD2,WOOD],r:.05});b.box(w+.06,.06,1.01,x,.45,z,{c:ORANGE});b.box(w-.14,.04,.81,x,.48,z,{c:'#4b3340'});const n=Math.round(w/.56);for(let i=0;i<n;i++)for(const r of[-1,1])crop(x-w/2+.26+i*(w-.4)/(n-.5),z+r*.2,(k+(i>>1))%4,.9+.2*randomAt(i+k));b.box(.03,.4,.03,x-w/2+.12,.66,z-.42,{c:WOOD});b.slab([[-.16,-.09],[.16,-.09],[.2,0],[.16,.09],[-.16,.09]],.03,x-w/2+.16,.86,z-.44,{c:CREAM})}
   bed(-62.6,47.7,2.7,0);bed(-59.4,47.7,2.7,2);bed(-56.7,47.7,1.6,1)
   // aprons and tea towels on two lines along the parapet
   for(const x of[-64.0,-59.9,-55.9]){b.lathe([[.22,0],[.18,.1],[.055,.16],[.05,2.3],[.09,2.34],[.001,2.46]],x,.05,54.6,{c:[NAVY,'#3f6a86'],n:8});b.box(.07,.07,.7,x,2.25,54.6,{c:ORANGE})}
   for(const [z,q] of[[54.35,0],[54.85,5]])for(const x0 of[-64,-59.9]){const L=x0<-60?4.1:4;b.bar([[x0,2.26,z],[x0+L/2,2.12,z],[x0+L,2.26,z]],.012,{c:CREAM,n:4});for(let i=0;i<5;i++){const x=x0+.55+i*.74,k=i+q+(x0<-60?0:3),c=SKIN[(k*3)%8];if(k%3===2){b.box(.42,.52,.025,x,1.9,z,{c:[CREAM,c],rz:.03});continue}b.slab([[-.12,.0],[.12,0],[.16,-.22],[.3,-.3],[.27,-.86],[-.27,-.86],[-.3,-.3],[-.16,-.22]],.03,x,2.16,z,{c:[mix(c,INK,.25),c],rz:(k%3-1)*.05});b.box(.26,.18,.02,x,1.62,z-.03,{c:CREAM});for(const s of[-1,1])b.box(.03,.12,.05,x+s*.09,2.17,z,{c:WOOD})}}
   // potting bench under a small striped awning
   b.at(-57.0,.05,53.6,0,()=>{b.box(1.9,.07,.6,0,.9,0,{c:[WOOD2,WOOD]});b.box(1.8,.05,.5,0,.3,0,{c:WOOD2});for(const s of[-1,1])for(const v of[-1,1])b.box(.07,.88,.07,s*.88,.44,v*.23,{c:WOOD2});for(let k=0;k<4;k++){b.lathe([[.08,0],[.11,.16],[.12,.18]],-.7+k*.32,.94,.08,{c:k%2?[TEAL,TEAL2]:['#c4633f','#ee8a55'],n:8});if(k!==1)b.ball(.1,-.7+k*.32,1.18,.08,{c:LEAF[k],detail:0})}b.chamfer(.5,.3,.34,.55,1.08,0,{c:['#c98f55','#e6c08a'],r:.04});b.ball(.14,.48,1.24,0,{c:'#8b6fd6',detail:0});b.ball(.12,.66,1.24,.04,{c:'#ff5f7e',detail:0});b.lathe([[.17,0],[.22,.3]],-.45,.33,0,{c:[NAVY,'#3f6a86'],n:9})})
   // crates packed for the lift, a hose on a reel
   b.at(-61.7,.05,53.5,.1,()=>{for(const [u,h,c] of[[0,0,'#4f9f6a'],[.02,.32,'#ff9a52']]){for(const s of[-1,1]){b.box(.7,.26,.04,u,h+.15,s*.23,{c:[WOOD2,WOOD]});b.box(.04,.26,.46,u+s*.34,h+.15,0,{c:WOOD})}for(let k=0;k<6;k++)b.ball(.1,u-.24+(k%3)*.24,h+.27,-.1+(k>2?.2:0),{c,detail:0})}})
   b.at(-55.6,.05,49.0,0,()=>{b.cyl(.05,.9,0,.45,0,{c:NAVY,n:6});b.ring(.2,.07,0,.72,-.08,{c:'#4cb6b0',n:12,m:5});b.bar([[.18,.6,-.08],[.3,.1,-.1],[-.1,.04,-.3],[-.5,.04,-.15]],.03,{c:TEAL2,n:5})})
 },'crew',level,0,y,0,0,false)
 fit('bk|tsign',b=>{for(const s of[-1,1])b.box(.06,1.1,.06,s*.6,.55,.03,{c:WOOD2});b.chamfer(1.7,.42,.06,0,1.0,0,{c:[WOOD2,WOOD],r:.04})},'crew',level,-60.95,y,48.5,PI,false)
 board({key:'bksupper',level,x:-60.95,y,z:48.5,ang:PI,p:{x:0,y:1.0,w:1.55,h:.3,z:-.035},bg:'#2f5a4a',px:220,draw:(g,W,H,L)=>L(g,'Supper grows here',W/2,H/2,H*.56,W*.92,CREAM,'#2f5a4a','#2f5a4a')})
}

export {face as crewFace}
