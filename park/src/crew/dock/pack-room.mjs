// The pack room. Three benches at hand height, each with paper, tape, labels, a scale and a parcel chute; tubes carry the
// finished parcels over the room to the ready shelves beside the gate, where every order has a numbered place.
import {fit} from '../../style/walls.mjs'
import {define,place,mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {board} from '../../style/signage.mjs'
const NAVY='#2c4560',BLUE='#5d7f9a',INK='#1c1826',ORANGE='#ff9a52',POP='#ffd54a',PALE='#c9dde0',STEEL='#b7bfc7',STEEL2='#77818e',WARM='#fff0c8',WOOD='#e0a868',WOOD2='#a8703f',KRAFT='#d2a06a',TEAL='#4cb6b0',PINK='#ff7583',GO='#7dff9a'
// Worker stands on the south side (-z). 5.4 m long, top at .94 m.
define('bench_pack',b=>{
 const L=5.4
 for(const x of[-2.5,-.85,.85,2.5]){b.chamfer(.14,.86,.9,x,.45,.02,{c:[INK,NAVY],r:.03});b.box(.2,.05,1,x,.03,.02,{c:ORANGE})}
 b.chamfer(L,.09,1.08,0,.93,0,{c:[WOOD2,WOOD],r:.03});b.box(L-.1,.02,.96,0,.98,0,{c:WOOD});b.chamfer(L+.04,.07,.07,0,.91,-.54,{c:ORANGE,r:.02})
 b.box(L-.3,.05,.8,0,.3,.06,{c:STEEL2});b.box(1.5,.012,.62,.1,.992,-.12,{c:'#2f6f74'});for(let i=0;i<9;i++)b.box(.012,.014,.6,-.6+i*.175,.995,-.12,{c:'#7fc9c4'})   // cutting mat with a grid
 // flat cartons on edge under the top, by size
 for(let i=0;i<22;i++)b.box(.035,.42+.05*(i%4),.62,-2.32+i*.062,.55,.05,{c:[KRAFT,'#b9854f','#e6bd86'][i%3],rz:(i%5-2)*.02})
 for(let i=0;i<4;i++)b.at(.98+i*.4,0,0,0,()=>{b.chamfer(.36,.3,.6,0,.5,0,{c:[mix([TEAL,PINK,POP,'#8b6fd6'][i],INK,.25),[TEAL,PINK,POP,'#8b6fd6'][i]],r:.03});b.box(.18,.06,.02,0,.52,-.31,{c:PALE})})
 // kraft paper on a yoke, its end pulled over the top
 for(const s of[-1,1])b.box(.05,.5,.1,-2.05+s*.42,1.2,.28,{c:ORANGE,bevel:.015});b.cyl(.2,.78,-2.05,1.36,.28,{c:[KRAFT,'#e6bd86'],rz:PI/2,n:14});b.cyl(.05,.92,-2.05,1.36,.28,{c:INK,rz:PI/2,n:8})
 b.box(.76,.012,.7,-2.05,1.0,-.15,{c:'#e6bd86'});b.box(.76,.012,.3,-2.05,1.07,.13,{c:'#dcae76',rx:-.55});b.box(.84,.05,.05,-2.05,1.04,-.02,{c:STEEL})
 // a box half packed: tissue, an oddly shaped toy, flaps open
 b.box(.62,.34,.5,.1,1.16,-.08,{c:[KRAFT,'#e6bd86']});b.box(.54,.02,.42,.1,1.335,-.08,{c:'#6d4a2d'});for(const [x,z,rz,rx] of[[-.36,0,.75,0],[.36,0,-.75,0]])b.box(.24,.015,.48,.1+x,1.41,-.08,{c:'#e6bd86',rz:-rz});b.box(.6,.015,.2,.1,1.41,.24,{c:'#dcae76',rx:.7})
 for(let i=0;i<7;i++)b.ball(.1,.1-.2+.066*i,1.35,-.08+.09*sin(i*2.1),{c:['#fff4ec','#ffd9e0','#f3f0ff'][i%3],detail:0});b.ball(.13,.14,1.45,-.06,{c:TEAL,detail:1});for(const s of[-1,1])b.bar([[.14+s*.05,1.54,-.06],[.14+s*.12,1.68,-.08]],.018,{c:POP,n:5});
 // tape gun, ribbon spools, pens
 b.at(.75,.99,-.2,.5,()=>{b.cyl(.09,.06,0,.09,0,{c:POP,rx:PI/2,n:12});b.cyl(.045,.07,0,.09,0,{c:INK,rx:PI/2,n:8});b.box(.24,.05,.05,.12,.06,0,{c:ORANGE,bevel:.01});b.box(.05,.15,.05,.2,.0,0,{c:ORANGE,rz:.5})})
 // label printer with a ticket coming out, and its scale
 b.chamfer(.38,.3,.36,1.3,1.13,.16,{c:[INK,NAVY],r:.05});b.box(.26,.02,.22,1.3,1.1,-.12,{c:'#ffffff',rx:.35});b.box(.22,.1,.02,1.3,1.22,-.03,{c:'#9eeee4',glow:true});b.box(.05,.2,.012,1.38,1.1,-.215,{c:PINK})
 b.chamfer(.46,.07,.4,-.95,1.03,-.1,{c:STEEL,r:.02});b.box(.42,.02,.36,-.95,1.075,-.1,{c:PALE});b.box(.3,.16,.04,-.95,1.14,.16,{c:INK,rx:-.2});b.box(.22,.08,.02,-.95,1.15,.13,{c:GO,glow:true})
 // pegboard back with ribbons, scissors and the next ticket
 for(const x of[-2.6,2.6])b.box(.07,1.5,.07,x,1.7,.46,{c:NAVY});b.box(5.2,.62,.04,0,1.62,.48,{c:['#3f6a86',BLUE]});b.box(5.26,.05,.08,0,1.95,.46,{c:ORANGE});b.box(5.26,.05,.08,0,1.3,.46,{c:ORANGE})
 for(let i=0;i<6;i++){const x=-1.35+i*.24,c=[PINK,POP,TEAL,'#8b6fd6','#86c95d','#ff9a52'][i];b.cyl(.1,.08,x,1.72,.4,{c,rx:PI/2,n:10});b.cyl(.035,.09,x,1.72,.4,{c:PALE,rx:PI/2,n:6});b.box(.035,.2,.012,x+.09,1.6,.37,{c})}
 for(const s of[-1,1]){b.ring(.05,.014,.45+s*.055,1.5,.42,{c:ORANGE,n:8,m:4});b.box(.03,.24,.015,.45-s*.03,1.68,.42,{c:STEEL,rz:s*.16})}
 b.box(.7,.44,.05,1.3,1.66,.43,{c:INK,bevel:.03})
 // on the back of the board: sheets of wrapping paper, one for every land, for the bench behind
 for(let i=0;i<9;i++){const c=['#c4633f','#2fb8b0','#8b6fd6','#ffd54a','#d44bb0','#5fb88c','#f3e2bd','#d2563f','#5d7f9a'][i],x=-2.2+i*.55;b.box(.42,.5,.02,x,1.6,.515,{c:[mix(c,INK,.2),c]});b.box(.44,.03,.05,x,1.87,.52,{c:ORANGE});for(let k=0;k<3;k++)b.box(.42,.035,.024,x,1.45+k*.14,.518,{c:mix(c,'#ffffff',.35),rz:.18})}
 // parcel chute: a round mouth with a sprung flap at the right end
 b.chamfer(.86,.94,.62,2.2,1.44,.18,{c:[NAVY,BLUE],r:.08});b.cyl(.33,.08,2.2,1.44,-.14,{c:ORANGE,rx:PI/2,n:14});b.cyl(.27,.1,2.2,1.44,-.145,{c:INK,rx:PI/2,n:14});for(let i=0;i<5;i++)b.box(.09,.44,.02,2.0+i*.1,1.42,-.2,{c:'#2f9aa0',rz:(i-2)*.05});for(let i=0;i<8;i++)b.ball(.022,2.2+.3*cos(i*PI/4),1.44+.3*sin(i*PI/4),-.19,{c:WARM,glow:true,gem:1})
 for(let i=0;i<4;i++)b.cyl(.03,.5,2.2,1.02,-.48+i*.09,{c:STEEL,rz:PI/2,n:6})
 // the lamp over the bench: the brightest thing in the crew wing
 b.chamfer(5.0,.13,.5,0,2.52,.05,{c:[NAVY,ORANGE],r:.05,top:[1,.5]});b.box(4.8,.03,.3,0,2.45,.05,{c:'#ffe9b8',glow:true});for(const x of[-2.6,2.6])b.bar([[x,2.4,.46],[x*.95,2.52,.2]],.03,{c:NAVY,n:5})
})
// Ready shelf: four columns, three rows, a tote in most places; front south.
define('ready_shelf',b=>{
 const W=2.7
 b.chamfer(W,.16,.66,0,.08,0,{c:INK,r:.03});for(const x of[-1.32,-.66,0,.66,1.32])b.box(.07,2.1,.62,x,1.1,0,{c:[NAVY,BLUE]});for(const y of[.2,.84,1.48,2.12]){b.box(W,.05,.62,0,y,0,{c:WOOD});b.box(W,.09,.03,0,y-.01,-.32,{c:ORANGE})}
 b.box(W,2.1,.04,0,1.1,.3,{c:'#2a3a4e'});b.chamfer(W+.14,.2,.74,0,2.26,0,{c:ORANGE,r:.06});b.box(W-.3,.03,.08,0,2.15,-.34,{c:'#ffe9b8',glow:true})
 for(let r=0;r<3;r++)for(let k=0;k<4;k++){if((r*4+k)%6===4)continue;const c=['#ffb845','#8fdcff','#8b6fd6','#4cb6b0'][(k+r)%4],x=-.99+k*.66,y=.24+r*.64
   b.chamfer(.52,.32,.48,x,y+.17,-.02,{c:[mix(c,INK,.35),c],r:.03});b.box(.55,.04,.51,x,y+.32,-.02,{c:mix(c,'#ffffff',.25)});b.box(.2,.12,.18,x-.08,y+.4,0,{c:KRAFT,ry:.3});if((r+k)%2)b.ball(.08,x+.12,y+.4,-.04,{c:PINK,gem:1});b.box(.16,.05,.02,x,y+.2,-.27,{c:INK})}
})
// Paths of the three parcel tubes, park metres [x, height, north]; park/moves-work.mjs sends parcels down them.
export const TUBES=[[-63.2,10.02,4.72],[-63.2,14.72,4.88],[-58.8,18.23,5.04]].map(([x,z,h])=>[[x,1.95,z],[x,h,z],[-65.05,h,z<17?z:17.1],[-65.05,h,17.1],[-65.05,2.4,17.1]].filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1],p[2]-a[i-1][2])>.05))
export function packRoom({level='0',y=0}){
 const at=(name,x,z,a)=>place(name,level,x,y,z,a)
 // worker faces south at the first two; the third backs onto the second aisle
 at('bench_pack',-61,10.2,PI);at('bench_pack',-61,14.9,PI);at('bench_pack',-61,18.05,0)
 for(const [z,a,t] of[[10.2,PI,['4471','2 of 3']],[14.9,PI,['4468','pack']],[18.05,0,['4470','gift']]])board({key:'tick'+t[0],level,x:-61,y,z,ang:a,p:{x:1.3,y:1.66,w:.6,h:.34,z:.395},bg:'#0f2233',px:420,draw:(g,W,H,L)=>{L(g,t[0],W*.06,H*.34,H*.34,W*.85,'#7ef3ff','#0f2233','#0f2233','left');L(g,t[1],W*.06,H*.76,H*.2,W*.85,'#ffd54a','#0f2233','#0f2233','left')}})
 at('ready_shelf',-65.0,15.7,PI/2);at('ready_shelf',-65.0,18.55,PI/2)
 for(const [z,n0] of[[15.7,4452],[18.55,4464]])for(let r=0;r<3;r++)for(let k=0;k<4;k++)board({key:'rdy'+(n0+r*4+k),level,x:-65.0,y,z,ang:PI/2,p:{x:-.99+k*.66,y:.835+r*.64,w:.34,h:.085,z:-.338},bg:INK,px:420,draw:(g,W,H,L)=>L(g,String(n0+r*4+k),W/2,H/2,H*.6,W*.9,'#fff4da',INK,INK)})
 // numbers over the three temperature racks, one for each column
 ;[[1,4480],[9,4486],[17,4492]].forEach(([z,n0])=>{for(let i=0;i<6;i++)board({key:'cub'+(n0+i),level,x:-55.8,y,z:z+.55+i*1.1,ang:-PI/2,p:{x:0,y:1.88,w:.5,h:.15,z:-.03},bg:INK,px:300,draw:(g,W,H,L)=>L(g,String(n0+i),W/2,H/2,H*.62,W*.9,'#fff4da',INK,INK)})})
 fit('pack|tubes',b=>{
   // the parcel tubes: up from each chute, along the ceiling, down behind the ready shelves
   for(const path of TUBES){
     b.bar(path,.24,{c:'#2fd0d6',glass:true,smooth:false,n:10})
     for(let i=1;i<path.length;i++){const a=path[i-1],c=path[i],L=Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]),n=Math.max(1,Math.round(L/2));for(let k=0;k<=n;k++){const t=k/n,p=a.map((v,j)=>v+(c[j]-v)*t),up=Math.abs(c[1]-a[1])>.1,ew=Math.abs(c[0]-a[0])>.1;b.ring(.26,.05,...p,{c:ORANGE,n:8,m:3,rx:up?PI/2:0,ry:!up&&ew?PI/2:0});if(k<n&&(k+i)%2===0)b.box(.26,.2,.26,...a.map((v,j)=>v+(c[j]-v)*(t+.5/n)),{c:[KRAFT,PINK,TEAL][(k+i)%3],ry:.3})}}}
   // the check stand, right beside the gate: read the bay number once more before the order leaves
   b.at(-64.35,0,8.95,PI/2,()=>{b.chamfer(.5,.95,.5,0,.48,0,{c:[NAVY,BLUE],r:.06});b.chamfer(.56,.06,.56,0,.97,0,{c:ORANGE,r:.02});b.box(.42,.3,.06,0,1.25,.12,{c:INK,rx:-.25,bevel:.02});b.box(.35,.22,.02,0,1.25,.08,{c:'#9eeee4',glow:true,rx:-.25})})
 },'crew',level,0,y,0,0,false)
 stations({level,y})
}
// The four steps, left to right as you come in from the clock: one long beam with a panel each, and the same number, colour
// and lamp again over the place itself and on its floor.
export const STEPS=[['1','Stage','#ffb52e',-56.6,-57.2,13],['2','Pack','#ff7f9f',-59.35,-61,12.55],['3','Check','#5fe0ff',-62.1,-64.1,8.6],['4','Hand off','#7dff9a',-64.75,-64.55,11.75]]
function stations({level,y}){
 const Z=21.2,H=3.2
 fit('pack|beam',b=>{b.box(11.3,.16,.2,-60.7,H+.58,Z,{c:[NAVY,BLUE],bevel:.04});for(const x of[-65.7,-61.4,-57.4])b.cyl(.03,.9,x,H+1.1,Z,{c:INK,n:5});STEPS.forEach(([,,c,x],i)=>{const w=i>2?2.05:2.5;b.slab([[-w/2,-.42],[w/2-.18,-.42],[w/2,0],[w/2-.18,.42],[-w/2,.42]].map(([u,v])=>[-u,v]),.12,x,H,Z,{c:[INK,NAVY]});b.box(w-.24,.05,.18,x,H-.47,Z,{c,glow:true});for(const s of[-1,1])b.box(.07,.2,.07,x+s*w*.35,H+.47,Z,{c:ORANGE})})},'crew',level,0,y,0,0,false)
 STEPS.forEach(([n,t,c,x,sx,sz],i)=>{const w=i>2?1.75:2.15,draw=(g,W,H,L)=>{g.fillStyle=c;g.beginPath();g.arc(H*.5,H/2,H*.45,0,7);g.fill();L(g,n,H*.5,H/2,H*.68,H*.7,INK,c,c);L(g,t,H*1.08,H/2,H*.46,W-H*1.15,'#fff4da','#1c1826','#1c1826','left')}
   // read from the north door, and from the bays on the way back in
   for(const a of[PI,0])board({key:'step'+n+(a?'n':'s'),level,x,y:y+H,z:Z,ang:a,p:{x:a?.06:-.06,y:0,w,h:.68,z:-.068},px:200,bg:'#1c1826',draw})
   fit('pack|lamp'+n,b=>{b.cyl(.022,1.0,0,.8,0,{c:INK,n:5});b.lathe([[.07,.36],[.2,.3],[.4,.05],[.46,0]],0,0,0,{c,n:14});b.lathe([[.07,.36],[.2,.3],[.4,.05],[.46,0]],0,-.012,0,{c:mix(c,INK,.3),n:14});b.cyl(.36,.05,0,.02,0,{c:mix(c,'#ffffff',.35),glow:true,n:12});b.ring(.46,.03,0,0,0,{c,glow:true,rx:PI/2,n:16,m:4})},'crew',level,sx,y+3.15,sz,0,false)
   const fx=[-57.9,-61,-63.6,-63.1][i],fz=[15.6,12.55,8.0,11.75][i],r=i===2?.5:.72
   fit('pack|disc'+n,b=>{b.cyl(r,.008,0,.004,0,{c:INK,n:24});b.ring(r*.92,.03,0,.006,0,{c,rx:PI/2,n:24,m:3})},'crew',level,fx,y+.035,fz,0,false)
   floorDigit(level,fx,y+.052,fz,n,c,r)})
}
// a number painted on the floor, its foot towards the north door
const DIGIT={1:[[0,.62,0,-.62,.2],[-.2,.42,.02,.62,.16]],2:[[-.32,.6,.3,.6,.2],[.3,.6,.3,.02,.2],[-.32,.02,.3,.02,.2],[-.32,.02,-.32,-.6,.2],[-.32,-.6,.34,-.6,.2]],3:[[-.32,.6,.3,.6,.2],[.3,.6,.3,-.6,.2],[-.18,.02,.3,.02,.2],[-.32,-.6,.3,-.6,.2]],4:[[-.32,.62,-.32,-.05,.2],[-.32,-.05,.36,-.05,.2],[.2,.62,.2,-.64,.2]]}
function floorDigit(level,x,y,z,n,c,r){fit('pack|dig'+n,b=>{for(const [u,v,p,q,w] of DIGIT[n]){const L=Math.hypot(p-u,q-v)+w;b.box(L*r,.008,w*r,(u+p)/2*r,0,(v+q)/2*r,{c,ry:Math.atan2(q-v,p-u)})}},'crew',level,x,y,z,PI,false)}
