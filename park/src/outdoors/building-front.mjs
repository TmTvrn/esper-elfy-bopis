// The outside of the building, seen from the road, the Rail and the gardens: the great door with its stone fan and two toy
// statues, one crest for every land over the shop windows, the station front on the Rail side, and the pilasters, friezes
// and awnings that run round the upper floors. Everything is flat on the wall or above head height except the door piers.
import {define,place,mix,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {sign} from '../style/signage.mjs'
import '../people/figure-stands.mjs'
import {addStillModel,addMovingModel} from '../core/place-model.mjs'
import {crest} from '../style/crests.mjs'
import {LANDS} from '../core/lands.mjs'

const INK='#1b1236',PLUM='#3a1f57',PLUM2='#5c3a80',LILAC='#8a62ae',BERRY='#7d2f62',ROSE='#c9486a',CORAL='#f0745a',TEAL='#157a80',DEEP='#0c4750',SEA='#4db3b0',AQUA='#8effe6',GOLD='#f0bd55',GOLD2='#a8672a',WARM='#ffe39a',CREAM='#fff2d4',ORANGE='#e37a3a'
const EAST=PI/2
const star=(n,R,r,x=0,y=0)=>Array.from({length:n*2},(_,i)=>{const a=PI/2+i*PI/n,q=i&1?r:R;return[x+q*cos(a),y+q*sin(a)]})
const bulb=(b,r,x,y,z,c=WARM)=>b.ball(r,x,y,z,{c,glow:true,detail:0})
const bar=(b,pts,r,c,n=6)=>b.bar(pts,r,{c,n,smooth:false})

// ------------------------------------------------------------------ the great door, on the road
// Stones of the fan spring from the lit ring (radius 5.17 about the floor) and stop at a frame 5 m either side and 9 m up.
const R0=5.12,SIDE=5.02,TOP=9.0
const reach=a=>Math.min(SIDE/Math.max(1e-6,Math.abs(cos(a))),TOP/Math.max(1e-6,sin(a)))
function stone(b,a0,a1,k,depth,z,c){
 const P=[],n=4
 for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;P.push([R0*cos(a),R0*sin(a)])}
 for(let i=n;i>=0;i--){const a=a0+(a1-a0)*i/n,r=R0+(reach(a)-R0)*k;P.push([r*cos(a),r*sin(a)])}
 b.slab(P,depth,0,0,z,{c})
}
function fan(b){
 const lo=.262,hi=PI-lo,n=19,step=(hi-lo)/n
 stone(b,lo,hi,1,.12,.0,'#2a1745')                                    // closes the shoulders behind the stones
 for(let i=0;i<n;i++){
   const a=lo+step*i,m=a+step/2,tall=i%2===1,k=tall?1:.74,q=Math.abs(i-9)
   stone(b,a+.01,a+step-.01,k,tall?.46:.36,tall?-.32:-.27,tall?[DEEP,TEAL]:i%4===0?[BERRY,ROSE]:[PLUM,LILAC])
   const r=R0+(reach(m)-R0)*k,u=cos(m),v=sin(m)
   if(tall){                                                          // a gilt tongue down the middle and a lamp at the tip
     bar(b,[[u*(R0+.1),v*(R0+.1),-.57],[u*(r-.42),v*(r-.42),-.57]],.045,GOLD,5)
     b.cyl(.2,.07,u*(r-.3),v*(r-.3),-.57,{c:[GOLD2,GOLD],rx:PI/2,n:12});bulb(b,.13,u*(r-.3),v*(r-.3),-.63)
   }else if(q>1){b.slab(star(4,.2,.07),.05,u*(r-.34),v*(r-.34),-.47,{c:GOLD});bulb(b,.055,u*(r-.34),v*(r-.34),-.52,AQUA)}
   if(!tall&&q>1){const p=r+(reach(m)-r)*.5;if(reach(m)-r>.5)b.slab(star(8,.16,.06),.03,u*p,v*p,-.4,{c:WARM,glow:true})}
 }
 // the frame the fan stops at
 b.box(10.3,.16,.5,0,TOP+.06,-.48,{c:[GOLD2,GOLD]});b.box(10.5,.2,.66,0,TOP+.24,-.48,{c:[PLUM,PLUM2]});b.box(10.6,.06,.74,0,TOP+.37,-.48,{c:GOLD})
 for(let i=0;i<21;i++){const x=-4.9+i*.49;if(Math.abs(x)>.6)b.box(.2,.12,.1,x,TOP+.1,-.76,{c:i&1?TEAL:ROSE})}
 // the berth number over the door: a brass porthole with a lit 6 between two wings
 const Y=6.95
 for(const s of[-1,1])for(let i=0;i<4;i++){const l=2.35-i*.34,y=Y+.34-i*.27;b.slab([[s*.9,y],[s*l,y+.2],[s*(l-.13),y-.05],[s*.9,y-.2]],.1,0,0,-.62-.02*i,{c:i&1?[TEAL,SEA]:[GOLD2,GOLD]})}
 b.cyl(1.2,.2,0,Y,-.66,{c:[GOLD2,GOLD],rx:PI/2,n:40});b.cyl(1.03,.06,0,Y,-.77,{c:DEEP,rx:PI/2,n:40});b.cyl(.8,.06,0,Y,-.8,{c:INK,rx:PI/2,n:40});b.ring(.84,.035,0,Y,-.8,{c:GOLD,n:40,m:5})
 for(let i=0;i<20;i++){const a=i*tau/20;bulb(b,.05,.94*cos(a),Y+.94*sin(a),-.83,i&1?WARM:AQUA)}
 b.ring(.25,.085,0,Y-.2,-.85,{c:CREAM,glow:true,n:26,m:6});b.bar([[-.25,Y-.2,-.85],[-.27,Y+.08,-.85],[-.13,Y+.36,-.85],[.17,Y+.5,-.85]],.085,{c:CREAM,glow:true,n:6,seg:12})
 // stars either side of the wheel, where the wall was bare
 for(const [x,y,r] of[[4.75,10.2,.26],[3.3,9.95,.17],[5.75,11.6,.2],[4.9,12.2,.14],[5.95,9.9,.12],[5.2,18.75,.2],[6.0,17.9,.14],[3.9,19.35,.15]])for(const s of[-1,1])b.slab(star(8,r,r*.38),.04,s*x,y,-.42,{c:WARM,glow:true})
}
// A pier beside the door: steps, a shell niche with a drum for a statue, a cornice, and a lamp tower with a crystal flame.
// Drawn round x=0; s is the side of the door it stands on.
function pier(b,s){
 b.chamfer(3.0,.24,2.2,0,.12,-.98,{c:[INK,PLUM],r:.07});b.chamfer(2.74,.3,1.92,0,.39,-.86,{c:[PLUM,PLUM2],r:.06});b.box(2.8,.05,1.98,0,.565,-.86,{c:GOLD})
 // drum
 b.lathe([[.001,.55],[1.0,.55],[1.0,.66],[.9,.71],[.86,.98],[.94,1.04],[.94,1.12],[.001,1.12]],0,0,-1.18,{c:[DEEP,TEAL],n:28})
 b.ring(.945,.028,0,1.08,-1.18,{c:GOLD,rx:PI/2,n:32,m:5});b.ring(.9,.02,0,.71,-1.18,{c:AQUA,glow:true,rx:PI/2,n:32,m:4})
 b.at(0,0,-1.18,0,()=>b.around(18,()=>b.box(.07,.2,.05,0,.85,-.885,{c:GOLD})))
 b.chamfer(1.1,.23,.08,0,.85,-2.07,{c:[GOLD2,GOLD],r:.02})
 // niche: a lit back that fades up into violet, a halo behind the statue, a scallop shell in the arch
 b.box(1.96,3.6,.1,0,2.4,-.34,{c:['#ff9d52','#6a2a78'],glow:true})
 for(let i=0;i<7;i++){const a=PI*(i+.5)/7,w=PI/7*.46,P=[[.2*cos(a),.2*sin(a)],[.86*cos(a-w),.86*sin(a-w)],[.92*cos(a),.92*sin(a)],[.86*cos(a+w),.86*sin(a+w)]];b.slab(P,.1,0,3.25,-.46,{c:i&1?[ROSE,CORAL]:[CORAL,CREAM]})}
 b.cyl(.2,.14,0,3.25,-.5,{c:GOLD,rx:PI/2,n:14});b.ring(.78,.035,0,2.3,-.42,{c:WARM,glow:true,n:36,m:5});for(let i=0;i<16;i++){const a=i*tau/16;b.box(.03,i%2?.2:.12,.03,.92*cos(a),2.3+.92*sin(a),-.42,{c:GOLD,rz:a-PI/2})}
 for(const t of[-1,1]){
   b.chamfer(.4,3.0,1.2,t*1.15,2.06,-.84,{c:[PLUM,PLUM2],r:.04});b.chamfer(.2,2.6,.08,t*1.15,2.1,-1.46,{c:[DEEP,TEAL],r:.02})
   for(const y of[.86,1.7,2.54,3.36])b.slab([[0,-.15],[.075,0],[0,.15],[-.075,0]],.05,t*1.15,y,-1.51,{c:y>2.6||y<1?GOLD:WARM,glow:y>1&&y<3})
   for(const y of[.68,3.52])b.box(.46,.08,1.28,t*1.15,y,-.84,{c:GOLD});b.box(.035,2.75,.035,t*.955,2.1,-1.45,{c:GOLD})
 }
 const A=[[1.37,3.25],[1.37,4.55],[-1.37,4.55],[-1.37,3.25]];for(let i=0;i<=14;i++){const a=PI-PI*i/14;A.push([.95*cos(a),3.25+.95*sin(a)])}
 b.slab(A,1.16,0,0,-.84,{c:[PLUM2,LILAC]});const arc=[];for(let i=0;i<=16;i++){const a=PI*i/16;arc.push([.98*cos(a),3.25+.98*sin(a),-1.44])}bar(b,arc,.05,GOLD,6)
 for(let i=0;i<11;i++){const a=PI*(i+.5)/11;bulb(b,.045,1.13*cos(a),3.25+1.13*sin(a),-1.46)}
 // cornice, in line with the one along the front
 b.chamfer(3.0,.3,1.7,0,4.7,-.86,{c:[INK,PLUM],r:.05});b.box(3.06,.08,1.76,0,4.89,-.86,{c:GOLD});b.chamfer(2.8,.26,1.5,0,5.06,-.8,{c:[DEEP,TEAL],r:.05});b.box(2.86,.06,1.56,0,5.22,-.8,{c:[GOLD2,GOLD]})
 for(let i=0;i<9;i++)b.box(.16,.14,.08,-1.28+i*.32,4.68,-1.73,{c:i&1?GOLD:ROSE})
 // lamp tower
 b.at(-s*.42,0,0,0,()=>{
   b.chamfer(1.56,.9,1.16,0,5.7,-.72,{c:[PLUM,BERRY],r:.06});b.box(1.62,.07,1.22,0,6.18,-.72,{c:GOLD})
   b.chamfer(1.1,2.7,.92,0,7.55,-.68,{c:[BERRY,LILAC],r:.06})
   for(const t of[-1,1])for(let i=0;i<3;i++)b.chamfer(.11,2.35-.45*i,.6-.1*i,t*(.6+.11*i),7.38-.22*i,-.68,{c:i===1?[GOLD2,GOLD]:[DEEP,TEAL],r:.02})
   b.box(.2,2.2,.05,0,7.5,-1.15,{c:['#ff7a3c','#ffe9a8'],glow:true});for(const t of[-1,1])b.box(.05,2.36,.09,t*.15,7.5,-1.16,{c:GOLD});for(let i=0;i<6;i++)b.box(.36,.035,.1,0,6.5+i*.4,-1.17,{c:GOLD})
   b.box(1.34,.1,1.1,0,8.94,-.68,{c:GOLD});b.lathe([[.3,9.0],[.42,9.08],[.62,9.3],[.66,9.36],[.001,9.36]],0,0,-.68,{c:[GOLD2,GOLD],n:10})
   for(const [x,z,h,r,a,c] of[[0,-.68,1.35,.2,0,[CORAL,CREAM]],[.24,-.74,.86,.13,-.3,[ROSE,WARM]],[-.24,-.62,.92,.14,.28,[ROSE,WARM]],[.05,-.95,.62,.11,.1,[CORAL,WARM]],[-.08,-.44,.6,.1,-.12,[ROSE,CREAM]]])b.lathe([[.001,0],[r*.8,.06],[r,h*.42],[.001,h]],x,9.3,z,{c,n:5,rz:a,glow:true})
 })
}

// ------------------------------------------------------------------ one crest per land over the shop windows, on the road
const ROW=[['tide','pipe','dig','yard','star','orchard','wheel'],['market','clock','collect','midway','paper','cloud']]   // the last bay east belongs to the Pond (front-store.mjs)
function bay(b,k){
 const L=LANDS[k]||LANDS.star,wheel=k==='wheel',dark=k==='paper'?'#28274f':L.wall[0],mid=k==='paper'?'#434184':L.wall[1],W=1.92
 b.chamfer(3.84,1.56,.1,0,4.5,-.05,{c:[dark,mid],r:.03})
 // rays from behind the crest, cut off at the frame
 const cy=4.62,edge=a=>Math.min((W-.1)/Math.max(1e-6,Math.abs(cos(a))),.6/Math.max(1e-6,Math.abs(sin(a))))
 for(let i=0;i<18;i++){if(i%2)continue;const a=tau*(i+.5)/18,w=tau/18*.5,P=[a-w,a,a+w].map(t=>{const r=edge(t);return[r*cos(t),r*sin(t)]});b.slab([[.4*cos(a+w),.4*sin(a+w)],[.4*cos(a-w),.4*sin(a-w)],...P],.03,0,cy,-.115,{c:i%4?L.seat[0]:mix(L.pop,mid,.35)})}
 b.cyl(.62,.06,0,cy,-.14,{c:[L.metal[1],L.metal[0]],rx:PI/2,n:28});b.cyl(.54,.05,0,cy,-.165,{c:mix(L.glow,mid,.5),rx:PI/2,n:28,glow:true});for(let i=0;i<14;i++){const a=i*tau/14;bulb(b,.028,.58*cos(a),cy+.58*sin(a),-.19,L.glow)}
 if(wheel){for(let i=0;i<8;i++){const a=i*tau/8;bar(b,[[0,cy,-.22],[.46*cos(a),cy+.46*sin(a),-.22]],.02,GOLD,4);b.ball(.055,.46*cos(a),cy+.46*sin(a),-.22,{c:[CORAL,TEAL,GOLD,ROSE][i%4],detail:0})}b.ring(.46,.03,0,cy,-.22,{c:GOLD,n:24,m:5});b.ball(.11,0,cy,-.24,{c:WARM,glow:true,gem:true})}
 else crest(b,k,0,cy-.46,-.36,2.5)
 // frame, corner rosettes, two lanterns
 for(const y of[3.75,5.25])b.box(3.9,.08,.16,0,y,-.1,{c:[L.metal[1],L.metal[0]]});for(const s of[-1,1]){b.box(.08,1.5,.16,s*W,4.5,-.1,{c:[L.metal[1],L.metal[0]]});for(const y of[3.75,5.25])b.cyl(.09,.2,s*W,y,-.1,{c:L.metal[0],rx:PI/2,n:8})
   b.at(s*1.42,4.62,-.12,0,()=>{b.bar([[0,.1,0],[0,.34,-.06],[0,.36,-.2],[0,.26,-.26]],.018,{c:L.metal[0],n:5,seg:8});b.lathe([[.03,-.2],[.1,-.1],[.11,.06],[.05,.16]],0,.06,-.26,{c:[mix(L.glow,CORAL,.35),L.glow],n:6,glow:true});b.cyl(.12,.03,0,.23,-.26,{c:L.metal[0],n:6,r2:.05});b.cyl(.05,.03,0,-.16,-.26,{c:L.metal[0],n:6})})}
}

// ------------------------------------------------------------------ upper floors, all round: pilasters, friezes, awnings
// All drawn on a wall at z=0 with the front towards -z and y from the ground, so one piece serves every bay.
define('palace_pier',b=>{b.chamfer(.82,4.1,.1,0,2.05,-.05,{c:[DEEP,TEAL],r:.03});for(const x of[-.22,0,.22])b.box(.1,3.3,.05,x,2.05,-.115,{c:[TEAL,SEA]});for(const y of[.14,3.92]){b.chamfer(.96,.22,.22,0,y,-.1,{c:[GOLD2,GOLD],r:.03})}
 b.slab([[-.4,3.62],[.4,3.62],[.24,3.38],[0,3.24],[-.24,3.38]],.08,0,0,-.15,{c:GOLD});b.lathe([[.02,0],[.09,.08],[.1,.3],[.03,.42]],0,2.3,-.24,{c:[CORAL,WARM],n:6,glow:true});b.cyl(.12,.05,0,2.76,-.24,{c:GOLD,n:6,r2:.04});b.cyl(.07,.04,0,2.28,-.24,{c:GOLD,n:6});b.box(.05,.05,.16,0,2.8,-.16,{c:GOLD})},{ground:false})
define('palace_foot',b=>{b.chamfer(1.0,.5,.3,0,.25,-.1,{c:[INK,PLUM],r:.05});b.box(1.04,.05,.34,0,.52,-.1,{c:GOLD});b.chamfer(.82,3.3,.12,0,2.18,-.06,{c:[DEEP,TEAL],r:.03});for(const x of[-.22,0,.22])b.box(.1,2.6,.05,x,2.0,-.13,{c:[TEAL,SEA]});b.chamfer(.96,.2,.26,0,3.76,-.1,{c:[GOLD2,GOLD],r:.03})
 b.bar([[0,3.2,-.14],[0,3.34,-.3],[0,3.2,-.44]],.025,{c:GOLD,n:5,seg:8});b.lathe([[.03,-.34],[.13,-.2],[.15,.0],[.06,.14]],0,2.98,-.44,{c:[CORAL,WARM],n:6,glow:true});b.cyl(.17,.05,0,3.14,-.44,{c:GOLD,n:6,r2:.05});b.cyl(.07,.05,0,2.62,-.44,{c:GOLD,n:6})})
define('palace_mast',b=>{
 for(const t of[-1,1])b.box(.1,18.6,.1,t*.7,9.5,-.05,{c:[GOLD2,GOLD]});b.box(.72,18.4,.1,0,9.5,-.05,{c:[DEEP,TEAL]});b.cyl(.24,18.2,0,9.5,-.1,{c:[TEAL,SEA],n:8})
 b.chamfer(1.9,.7,.7,0,.35,-.16,{c:[INK,PLUM],r:.07});b.box(1.96,.06,.76,0,.72,-.16,{c:GOLD})
 for(const y of[4.05,10.3,16.4]){b.chamfer(1.86,.34,.5,0,y,-.14,{c:[GOLD2,GOLD],r:.04});b.chamfer(1.6,.2,.4,0,y-.28,-.12,{c:[PLUM,PLUM2],r:.03});for(let i=0;i<5;i++)b.box(.18,.1,.06,-.64+i*.32,y-.28,-.35,{c:i&1?GOLD:ROSE})}
 for(let i=0;i<6;i++){const y=2.3+i*2.9;if(y>4.05-.5&&y<4.05+.5)continue;b.slab([[0,-.7],[.3,0],[0,.7],[-.3,0]],.12,0,y,-.34,{c:[GOLD2,GOLD]});b.slab([[0,-.5],[.19,0],[0,.5],[-.19,0]],.14,0,y,-.36,{c:i&1?[ROSE,WARM]:[SEA,AQUA],glow:true})}
 b.slab(star(8,.75,.3),.14,0,18.2,-.4,{c:[GOLD2,GOLD]});b.ball(.26,0,18.2,-.48,{c:WARM,glow:true,gem:true})})
// a frieze of half suns, 5.24 m between two pilasters; y is its lower edge
define('palace_suns',b=>{b.chamfer(5.24,1.72,.08,0,.86,-.04,{c:[PLUM,PLUM2],r:.02})
 for(let i=0;i<4;i++){const x=-1.95+i*1.3;for(let j=0;j<7;j++){const a=PI*(j+.5)/7,w=PI/7*.42,R=j%2?.62:.84;b.slab([[.2*cos(a),.2*sin(a)],[R*cos(a-w),R*sin(a-w)],[(R+.08)*cos(a),(R+.08)*sin(a)],[R*cos(a+w),R*sin(a+w)]],.05,x,.22,-.1,{c:j%2?SEA:i%2?CORAL:GOLD})}
   b.cyl(.2,.1,x,.24,-.12,{c:[GOLD2,GOLD],rx:PI/2,n:12});bulb(b,.09,x,.24,-.2)}
 for(let i=0;i<5;i++)b.slab([[0,-.2],[.1,0],[0,.2],[-.1,0]],.05,-2.6+i*1.3+(i===0?.16:i===4?-.16:0),1.22,-.1,{c:AQUA,glow:true})
 b.box(5.3,.1,.2,0,.05,-.1,{c:[GOLD2,GOLD]});b.box(5.2,.03,.03,0,.13,-.2,{c:WARM,glow:true});b.box(5.34,.14,.34,0,1.74,-.13,{c:[GOLD2,GOLD]});b.box(5.36,.1,.44,0,1.86,-.17,{c:[PLUM,PLUM2]});for(let i=0;i<17;i++)b.box(.16,.1,.08,-2.48+i*.31,1.62,-.25,{c:i&1?ROSE:TEAL})},{ground:false})
// a frieze of comets
define('palace_comets',b=>{b.chamfer(5.24,1.22,.08,0,.61,-.04,{c:[DEEP,TEAL],r:.02});for(let i=0;i<3;i++){const x=-1.62+i*1.75;b.slab(star(8,.36,.15),.07,x,.64,-.12,{c:GOLD});bulb(b,.12,x,.64,-.18);for(let j=0;j<3;j++)b.slab([[.3,.1-j*.13],[1.24-.2*j,.22-.2*j],[1.1-.2*j,.06-.16*j],[.3,-.02-j*.1]],.05,x,.64,-.1,{c:[CORAL,GOLD,SEA][j]})}
 b.box(5.3,.09,.18,0,.05,-.09,{c:[GOLD2,GOLD]});b.box(5.34,.12,.28,0,1.22,-.12,{c:[GOLD2,GOLD]});b.box(5.2,.03,.03,0,1.12,-.24,{c:WARM,glow:true})},{ground:false})
// a striped awning, .7 m deep; y is where it meets the wall
define('palace_awning',b=>{const n=10,w=5.3/n;for(let i=0;i<n;i++){const x=-2.65+w*(i+.5),c=i&1?CREAM:[ORANGE,CORAL][0],d=mix(c,INK,.35),q=(p,r,s,t,cc)=>b.tri(p,r,s,p,s,t,{c:cc}),h=w/2
   q([x-h,-.62,-.74],[x+h,-.62,-.74],[x+h,0,0],[x-h,0,0],c);q([x+h,-.64,-.74],[x-h,-.64,-.74],[x-h,-.02,0],[x+h,-.02,0],d)
   b.slab([[-h,0],[h,0],[h,-.14],[h*.6,-.25],[0,-.3],[-h*.6,-.25],[-h,-.14]],.03,x,-.62,-.74,{c})}
 b.box(5.34,.05,.06,0,-.62,-.76,{c:GOLD});b.box(5.36,.12,.14,0,.02,-.05,{c:[GOLD2,GOLD]});for(let i=0;i<5;i++){const x=-2.12+i*1.06;b.cyl(.01,.16,x,-.72,-.4,{c:GOLD2,n:4});b.lathe([[.02,-.18],[.08,-.09],[.08,.02],[.02,.08]],x,-.86,-.4,{c:[CORAL,WARM],n:6,glow:true})}},{ground:false})

// ------------------------------------------------------------------ the Rail side: a station door between two pilasters at z 15 and 21
const X=40.42,DOOR=18
function railDoor(b){
 b.at(X,0,DOOR,EAST,()=>{
   // name band and its lamps
   b.chamfer(6.7,1.62,.14,0,5.0,-.07,{c:[DEEP,TEAL],r:.05});for(const y of[4.16,5.84])b.box(6.9,.12,.3,0,y,-.12,{c:[GOLD2,GOLD]});b.chamfer(6.1,1.08,.1,0,4.98,-.17,{c:INK,r:.03})
   for(let i=0;i<21;i++)for(const y of[4.33,5.65])bulb(b,.045,-3.1+i*.31,y,-.19,i&1?WARM:CORAL);for(const s of[-1,1])for(const y of[4.66,4.99,5.32])bulb(b,.045,s*3.14,y,-.19)
   // clock on a rising sun
   for(let i=0;i<13;i++){const a=PI*(i+.5)/13,w=PI/13*.4,R=i%2?1.42:1.78;b.slab([[.66*cos(a-w),.66*sin(a-w)],[R*cos(a-w),R*sin(a-w)],[(R+.12)*cos(a),(R+.12)*sin(a)],[R*cos(a+w),R*sin(a+w)],[.66*cos(a+w),.66*sin(a+w)]],.09,0,6.42,-.1,{c:i%2?[TEAL,SEA]:i%4?[ROSE,CORAL]:[GOLD2,GOLD]});if(i%2===0)bulb(b,.06,(R-.06)*cos(a),6.42+(R-.06)*sin(a),-.18)}
   b.cyl(.78,.2,0,6.42,-.16,{c:[GOLD2,GOLD],rx:PI/2,n:32});b.cyl(.66,.05,0,6.42,-.27,{c:'#fff4cf',glow:true,rx:PI/2,n:32});for(let i=0;i<12;i++){const a=i*tau/12;b.box(i%3?.03:.05,i%3?.09:.15,.02,.55*cos(a),6.42+.55*sin(a),-.3,{c:INK,rz:a-PI/2})}
   // canopy in the station's own stripes, held by two rods
   const n=11,w=7.0/n;for(let i=0;i<n;i++){const x=-3.5+w*(i+.5),c=i&1?'#f3d9a4':ORANGE;b.box(w,.07,2.3,x,4.0,-1.2,{c,rx:-.12});const h=w/2;b.slab([[-h,0],[h,0],[h,-.16],[h*.6,-.27],[0,-.32],[-h*.6,-.27],[-h,-.16]],.04,x,3.86,-2.36,{c})}
   b.box(7.1,.09,.1,0,3.88,-2.36,{c:GOLD});b.box(7.0,.03,.04,0,3.8,-2.3,{c:WARM,glow:true});for(const s of[-1,1]){bar(b,[[s*2.8,3.92,-2.24],[s*2.8,5.7,-.2]],.035,GOLD);b.ball(.09,s*2.8,3.95,-2.24,{c:GOLD,detail:1})
     bar(b,[[s*3.5,4.14,-.1],[s*3.5,3.88,-2.36]],.05,GOLD)}
   for(let i=0;i<5;i++)for(const z of[-.8,-1.7]){b.cyl(.15,.05,-2.6+i*1.3,3.93-.02*(z<-1?2:0),z,{c:GOLD,n:10});b.cyl(.11,.04,-2.6+i*1.3,3.9-.02*(z<-1?2:0),z,{c:WARM,glow:true,n:10})}
   // threshold, and a compass set in the forecourt
   b.box(5.3,.02,.7,0,.09,.24,{c:[GOLD2,GOLD]})
   b.at(0,.034,-3.05,0,()=>{b.ring(2.1,.045,0,0,0,{c:GOLD,rx:PI/2,n:48,m:4,s:[1,1,.3]});b.cyl(2.05,.012,0,0,0,{c:'#3d2f5c',n:48});b.slab(star(8,1.9,.72),.012,0,.008,0,{c:'#f3d9a4',rx:-PI/2});b.slab(star(8,1.25,.5),.012,0,.016,0,{c:TEAL,rx:-PI/2,rz:0});b.slab(star(4,1.0,.3),.012,0,.024,0,{c:ORANGE,rx:-PI/2});b.cyl(.2,.02,0,.03,0,{c:WARM,glow:true,n:16})})
 })
}
// ------------------------------------------------------------------ enamel attraction posters
// Each picture is cut from flat sheets inside W by H either side of the middle; the frame, lamp and name plate are shared.
const W=.67,H=1.27
const SHOWS={
 train:['The Rail',(b,p)=>{p.sky(['#ffcf7a','#e0566a']);b.cyl(.3,.02,.1,.35,-.06,{c:'#fff2c0',glow:true,rx:PI/2,n:24});p.hill([[-W,-.2],[-.3,.3],[.05,-.1],[.4,.22],[W,-.15]],-.07,'#8a4a86');p.hill([[-W,-.55],[-.2,-.35],[.3,-.6],[W,-.42]],-.085,'#4b2f74')
   b.box(2*W,.06,.02,0,-.3,-.1,{c:CREAM});for(let i=0;i<4;i++)b.box(.06,.7,.02,-.5+i*.34,-.66,-.1,{c:CREAM});for(let i=0;i<3;i++){b.chamfer(.38,.2,.03,-.4+i*.41,-.16,-.11,{c:i===2?[ROSE,CORAL]:[ORANGE,GOLD],r:.03});for(const u of[-.09,.09])b.box(.09,.07,.01,-.4+i*.41+u,-.13,-.13,{c:AQUA,glow:true})}}],
 moon:['Moon Garden',(b,p)=>{p.sky(['#5a6bc0','#1b1450']);const P=[];for(let i=0;i<=14;i++){const a=.7+i*(tau-1.7)/14;P.push([.36*cos(a),.36*sin(a)])}for(let i=13;i>=1;i--){const a=.7+i*(tau-1.7)/14,k=1-.5*sin(PI*i/14);P.push([.36*cos(a)*k,.36*sin(a)*k])}b.slab(P,.03,-.05,.42,-.07,{c:'#ffe9a8',glow:true});p.stars([[-.45,.95],[.4,.85],[.5,.2],[-.5,.1],[.1,1.05]])
   p.hill([[-W,-.4],[-.35,-.15],[.1,-.42],[.45,-.2],[W,-.36]],-.08,'#4a3f8a');for(const [x,h,c] of[[-.42,.5,'#a6abdc'],[-.05,.72,'#dfe3fa'],[.34,.56,'#8579b0']]){b.box(.05,h,.02,x,-1.2+h/2,-.1,{c:'#2c2560'});b.ball(.15,x,-1.2+h,-.1,{c,detail:1,s:[1,.8,.3]})}}],
 wheel:['Wonder Wheel',(b,p)=>{p.sky(['#7fe6dc','#2a6fa8']);b.ring(.42,.045,0,.3,-.075,{c:GOLD,n:28,m:5});for(let i=0;i<8;i++){const a=i*tau/8;bar(b,[[0,.3,-.075],[.42*cos(a),.3+.42*sin(a),-.075]],.018,GOLD,4);b.ball(.08,.42*cos(a),.3+.42*sin(a),-.09,{c:[CORAL,ROSE,GOLD,PLUM2][i%4],detail:0,s:[1,1,.5]})}
   p.hill([[-W,-.5],[-.3,-.36],[.2,-.52],[W,-.34]],-.09,'#1f8f97');p.hill([[-W,-.86],[0,-.7],[W,-.9]],-.1,'#8effe6');b.slab([[-.3,0],[.3,0],[.2,-.14],[-.2,-.14]],.03,.05,-.46,-.12,{c:[ROSE,CORAL]});b.slab([[0,0],[.26,.02],[0,.42]],.02,.05,-.44,-.12,{c:CREAM})}],
 grin:['Grin Theatre',(b,p)=>{p.sky(['#5b2a7e','#22123f']);b.cyl(.5,.02,0,.12,-.055,{c:['#ff9d52','#ffe39a'],glow:true,rx:PI/2,n:30});b.cyl(.41,.03,0,.12,-.07,{c:['#7a3fa0','#a86ad0'],rx:PI/2,n:26})
   for(const s of[-1,1]){b.slab([[s*.08,.2],[s*.2,.34],[s*.3,.2],[s*.2,.15]],.02,0,0,-.09,{c:WARM,glow:true});b.slab([[s*.2,.46],[s*.4,.72],[s*.36,.34]],.02,0,0,-.08,{c:['#7a3fa0','#c48ae8']})}
   const u=[[-.3,.04],[-.16,-.05],[0,-.08],[.16,-.05],[.3,.04],[.2,-.17],[0,-.25],[-.2,-.17]];b.slab(u,.02,0,0,-.09,{c:CREAM,glow:true});for(let i=-2;i<3;i++)b.box(.014,.18,.01,i*.1,-.12+Math.abs(i)*.02,-.106,{c:'#5b2a7e'});b.box(.4,.014,.01,0,-.13,-.106,{c:'#5b2a7e'})
   for(const s of[-1,1])for(let i=0;i<4;i++)b.slab([[s*W,H],[s*(.2+.1*i),H],[s*(.36+.08*i),.5-.2*i],[s*(.5+.04*i),-.2-.2*i],[s*W,-H]],.015,0,0,-.075-.012*i,{c:i&1?ROSE:'#9c2f55'})
   for(let i=0;i<7;i++)b.ball(.06,-.54+i*.18,-1.2+.03*(i%2),-.11,{c:i&1?'#3a1f57':'#2a1745',detail:1,s:[1,1.3,.4]})}],
 skyway:['The Skyway',(b,p)=>{p.sky(['#ffd98a','#4d8fd0']);p.hill([[-W,.1],[-.42,.5],[-.2,.16],[.12,.72],[.4,.2],[W,.42]],-.055,'#8fa6da');p.hill([[-.02,.5],[.12,.72],[.24,.5],[.14,.56],[.06,.48]].map(q=>q),-.06,CREAM,true);p.hill([[-W,-.3],[-.25,.0],[.1,-.34],[.45,-.06],[W,-.25]],-.07,'#4a5fb0');p.hill([[-W,-.75],[-.1,-.55],[.35,-.8],[W,-.62]],-.085,'#1f8f97')
   bar(b,[[-W,.98,-.09],[W,.7,-.09]],.012,INK,4);b.at(.02,.36,-.1,0,()=>{bar(b,[[0,.48,0],[0,.24,0]],.016,INK,4);b.slab([[-.2,.24],[.2,.24],[.3,.12],[.26,-.2],[.16,-.32],[-.16,-.32],[-.26,-.2],[-.3,.12]],.04,0,0,0,{c:[ROSE,CORAL]});for(const s of[-1,1])b.slab([[s*.03,.16],[s*.18,.16],[s*.23,.08],[s*.21,-.06],[s*.03,-.06]],.02,0,0,-.03,{c:AQUA,glow:true});b.box(.56,.04,.05,0,-.12,-.01,{c:GOLD})})
   b.at(-.45,.86,-.08,0,()=>b.slab([[-.1,.08],[.1,.08],[.13,-.1],[-.13,-.1]],.02,0,-.1,0,{c:GOLD}));for(const [x,y] of[[-.3,-.95],[.05,-1.05],[.42,-.95]])b.ball(.13,x,y,-.1,{c:['#0f5d50','#46c07a'],detail:0,s:[1,1.3,.3]})}],
 dig:['The Diggings',(b,p)=>{p.sky(['#ff9a4a','#3a1f57']);for(const s of[-1,1])b.slab([[s*W,H],[s*.1,H],[s*.3,.7],[s*.22,.3],[s*.42,-.1],[s*.3,-.6],[s*W,-H]],.02,0,0,-.07,{c:s<0?'#4a2a5e':'#5a3468'});b.slab([[-.1,H],[.1,H],[.05,.86],[-.03,.8]],.02,0,0,-.075,{c:'#4a2a5e'})
   for(const [x,h,w,r,c] of[[-.2,.95,.14,.16,['#2f6fd0','#8effe6']],[.02,1.3,.17,-.03,['#7a3fd0','#e6b8ff']],[.24,.85,.13,-.2,['#c23a7c','#ffb0d0']],[-.4,.5,.1,.3,['#1f8f97','#b8fff0']],[.42,.5,.1,-.34,['#7a3fd0','#c9a8ff']]])b.at(x,-1.0,-.1,0,()=>{b.slab([[-w,0],[w,0],[w*.9,h*.72],[0,h],[-w*.9,h*.72]].map(([a,q])=>[a*cos(r)-q*sin(r),a*sin(r)+q*cos(r)]),.03,0,0,0,{c,glow:true});b.slab([[0,0],[w,0],[w*.9,h*.72],[0,h]].map(([a,q])=>[a*cos(r)-q*sin(r),a*sin(r)+q*cos(r)]),.01,0,0,-.02,{c:c[0]})})
   p.hill([[-W,-.95],[-.2,-.86],[.3,-1],[W,-.88]],-.13,'#2a1745');b.at(0,.62,-.1,0,()=>{bar(b,[[0,.6,0],[0,.16,0]],.012,INK,4);b.slab([[-.1,.16],[.1,.16],[.13,-.1],[-.13,-.1]],.03,0,0,0,{c:WARM,glow:true});b.box(.3,.04,.05,0,-.12,0,{c:GOLD});b.box(.2,.04,.05,0,.17,0,{c:GOLD})})}],
 lake:['The Lake',(b,p)=>{p.sky(['#ff8f7a','#2b2a6e']);b.cyl(.24,.02,-.22,.72,-.06,{c:'#fff2c0',glow:true,rx:PI/2,n:24});p.stars([[.4,1.05],[.1,1.1],[.52,.6]]);p.hill([[-W,.1],[-.3,.24],[.1,.06],[.4,.26],[W,.1]],-.065,'#5a3f8e');p.hill([[-W,-.05],[W,-.05]],-.075,['#0d4a6a','#2f9ab0'])
   for(const [x,r] of[[.4,.13],[.14,.19]])b.ring(r,.075,x,-.1,-.1,{c:[TEAL,'#7fe6b0'],n:18,m:6,arc:PI});b.bar([[-.12,-.1,-.1],[-.2,.18,-.1],[-.24,.38,-.1],[-.36,.44,-.1]],t=>.09-.03*t,{c:[TEAL,'#7fe6b0'],n:7,seg:10});b.ball(.12,-.4,.44,-.11,{c:['#2fa08a','#7fe6b0'],detail:1,s:[1.2,.85,.5]});b.ball(.03,-.42,.48,-.17,{c:WARM,glow:true,detail:0});for(const s of[0,1])b.bar([[-.33+s*.05,.52,-.1],[-.3+s*.07,.66,-.1]],.014,{c:GOLD,n:4})
   for(let i=0;i<6;i++)b.box(.34-.03*i,.018,.01,(i%2?.18:-.2)+.04*i,-.28-i*.14,-.1,{c:AQUA,glow:true});for(const [x,y,s] of[[-.4,-.42,1],[.36,-.55,1.25],[-.1,-.86,1.5]]){b.slab([[-.12*s,0],[.12*s,0],[.08*s,-.05*s],[-.08*s,-.05*s]],.02,x,y,-.12,{c:'#4a2a5e'});b.chamfer(.13*s,.15*s,.03,x,y+.08*s,-.12,{c:['#ff9d52','#ffe9a8'],glow:true,r:.02})}}],
 ink:['Ink Arcade',(b,p)=>{p.sky(['#1f8f97','#141033']);for(let i=0;i<6;i++)b.box(2*W,.012,.01,0,-1.2+.14*i*(1+i*.12),-.06,{c:AQUA,glow:true});for(let i=-4;i<5;i++)bar(b,[[i*.05,-.25,-.06],[i*.28,-H,-.06]].map(([x,y,z])=>[Math.max(-W,Math.min(W,x)),y,z]),.007,AQUA,4)
   // our own ink drop: a pointed cap, one eye, three feet
   const G=['000010000','000111000','001111100','011222110','112232211','111222111','011111110','010010010'],q=.118;G.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='0')b.box(q*.94,q*.94,.04,(x-4)*q,.8-y*q,-.08,{c:c==='2'?CREAM:c==='3'?INK:y<3?'#c9a8ff':y<6?'#9a6be0':'#7a3fd0',glow:c!=='3'})}))
   for(const [x,y] of[[-.45,1.08],[0,1.1],[.45,1.08]])b.slab(star(4,.08,.03),.02,x,y,-.07,{c:WARM,glow:true});b.slab([[-.16,0],[.16,0],[.1,.1],[.04,.1],[0,.24],[-.04,.1],[-.1,.1]],.03,.0,-.92,-.1,{c:CREAM,glow:true});for(let i=0;i<3;i++)b.box(.02,.09,.02,0,-.56+i*.16,-.1,{c:WARM,glow:true})}]
}
const boards=[]
function poster(b,x,y,key,ang,home){
 const [name,draw]=SHOWS[key]
 b.at(x,y,0,0,()=>{b.chamfer(1.5,2.7,.08,0,0,0,{c:[GOLD2,GOLD],r:.03})
   draw(b,{sky:c=>b.box(2*W,2*H,.02,0,0,-.045,{c}),hill:(P,z,c,free)=>b.slab(free?P:[[-W,-H],...P,[W,-H]],.02,0,0,z,{c}),stars:L=>{for(const [u,v] of L)b.slab(star(4,.07,.02),.02,u,v,-.065,{c:CREAM,glow:true})}})
   b.slab([[-.8,0],[.8,0],[.5,.2],[0,.32],[-.5,.2]],.12,0,1.36,-.02,{c:[GOLD2,GOLD]});bulb(b,.07,0,1.5,-.1);b.chamfer(1.36,.26,.06,0,-1.2,-.12,{c:[GOLD2,GOLD],r:.015})})
 boards.push({text:name,u:x,y:y-1.2,ang,...home})
}
function posters(b){                                                   // beside the Rail door; the rock covers the far end of this bay
 b.at(X-.24,0,12.2,EAST,()=>{
   b.box(4.94,3.86,.1,0,1.95,.02,{c:[PLUM,PLUM2]});b.chamfer(4.94,.6,.26,0,.3,-.1,{c:[DEEP,TEAL],r:.04});b.box(5.0,.06,.3,0,.62,-.1,{c:GOLD})
   b.at(0,0,-.05,0,()=>{poster(b,0,2.12,'moon',EAST,{x:X-.24,z:12.2});poster(b,1.6,2.12,'wheel',EAST,{x:X-.24,z:12.2})})
   for(const x of[-2.4,-.8,.8,2.4])b.box(.09,3.1,.1,x,2.2,-.06,{c:[GOLD2,GOLD]})
   for(const s of[0,1])b.box(1.3,.04,.06,s*1.6,3.62,-.14,{c:WARM,glow:true})
   // the side towards the lockers
   for(let i=0;i<7;i++)b.box(.05,3.4,.03,-2.3+i*.767,2.0,.085,{c:i%3?TEAL:GOLD});b.box(4.94,.1,.06,0,2.5,.1,{c:GOLD});for(let i=0;i<6;i++)b.slab(star(8,.2,.08),.03,-1.92+i*.767,3.1,.09,{c:i&1?GOLD:SEA})
 })
}
// Six of them hang on the closed panels at both ends of the road front, each over its own piece of plinth.
const HUNG=[[-38.9,'lake'],[-36.42,'ink'],[22.8,'grin'],[25.35,'skyway'],[36.42,'dig'],[38.9,'train']]
function gallery(b){
 for(const [x,key] of HUNG)b.at(0,0,-.2,0,()=>{
   b.box(1.86,3.0,.12,x,2.12,-.02,{c:[PLUM,PLUM2]});b.chamfer(1.96,.58,.34,x,.29,-.04,{c:[DEEP,TEAL],r:.03});b.box(2.0,.06,.4,x,.6,-.04,{c:GOLD});b.box(1.7,.025,.02,x,.44,-.22,{c:WARM,glow:true})
   for(const s of[-1,1])b.box(.1,3.0,.14,x+s*.9,2.12,-.04,{c:[GOLD2,GOLD]});b.box(1.96,.09,.18,x,3.62,-.05,{c:[GOLD2,GOLD]})
   b.at(0,0,-.1,0,()=>poster(b,x,2.06,key,0,{x:0,z:0}))
   b.at(x,3.7,-.1,0,()=>{b.bar([[0,.06,.12],[0,.1,-.1],[0,0,-.24]],.016,{c:GOLD,n:5,seg:6});b.lathe([[.03,.05],[.12,-.03],[.13,-.06],[.001,-.06]],0,0,-.24,{c:GOLD,n:9});b.cyl(.09,.02,0,-.06,-.24,{c:WARM,glow:true,n:9})})})
}

// ------------------------------------------------------------------ the seed lantern on the summit, 9 m tall: the last light over the bay
const SUMMIT=[37,46.6,102]
function seed(b){
 const [px,py,pz]=SUMMIT
 b.at(px,py,pz,0,()=>{
   b.around(6,()=>b.bar([[0,-4.6,-3.2],[0,-2.2,-2.5],[0,-.4,-1.9],[0,.5,-1.2]],t=>.42-.2*t,{c:[GOLD2,GOLD],n:6,seg:9}))        // roots that hold the rock
   b.lathe([[.001,-1.2],[1.0,-1.0],[1.5,-.1],[2.0,.35],[2.05,.6],[1.5,.7],[.001,.7]],0,0,0,{c:[GOLD2,GOLD],n:12})
   for(const [n,r,h,w,o,c] of[[7,1.95,3.5,1.15,.35,[ROSE,CORAL]],[7,1.6,4.4,1.0,-.1,['#a83a4a','#f0a070']]])for(let i=0;i<n;i++)b.at(0,0,0,(i+(n===7&&o<0?.5:0))*tau/n,()=>{  // two rings of petals, folded along the middle, edged in gold; the light comes through the inner ring
     const P=[[0,.5,-r*.55],[0,h*.5,-r-.75-o],[0,h,-r*.95-o*2.2]],L=s=>[[s*.2,.5,-r*.5],[s*w,h*.42,-r-.35-o],[s*w*.72,h*.74,-r-.42-o*1.6]]
     for(const s of[-1,1]){const [a,m,q]=L(s),lit=o<0,f=(u,v,t,c)=>{b.tri(u,v,t,{c,glow:lit});b.tri(u,t,v,{c,glow:lit})};f(P[0],a,m,c[0]);f(P[0],m,P[1],mix(c[0],c[1],.35));f(P[1],m,q,mix(c[0],c[1],.6));f(P[1],q,P[2],c[1]);bar(b,[a,m,q,P[2]],.06,GOLD,4)}
     bar(b,P,.045,GOLD,4)})
   const SEED=[[.001,.7],[1.15,1.2],[1.75,2.7],[1.55,4.5],[.9,6.1],[.001,7.3]];b.lathe(SEED,0,0,0,{c:['#ff9d52','#fff3c8'],n:8,glow:true})
   for(let i=0;i<8;i++){const a=(i+.5)*tau/8;b.bar(SEED.map(([r,y])=>[(r+.05)*sin(a),y,(r+.05)*cos(a)]),.06,{c:GOLD,n:4,seg:14})}
   for(const [r,y] of[[1.8,2.7],[1.2,5.35]])b.ring(r,.07,0,y,0,{c:GOLD,rx:PI/2,n:16,m:5})
   b.lathe([[.3,7.0],[.36,7.2],[.12,7.4],[.08,8.0],[.001,8.1]],0,0,0,{c:GOLD,n:8});for(const ry of[0,PI/2])b.at(0,8.6,0,ry,()=>b.slab(star(4,.8,.2),.12,0,0,0,{c:WARM,glow:true}))
 })
}

export function buildBuildingFront(){
 addStillModel('Summit · seed lantern','Facade',seed)
 addStillModel('Great door · stone fan','Facade',fan)
 for(const s of[-1,1])addStillModel('Great door · pier '+(s<0?'west':'east'),'Facade',b=>b.at(s*6.32,0,0,0,()=>pier(b,s)),true)
 place('fig_countess_driftbell','out',-6.32,1.13,-1.18,0,.98);place('fig_lanterngrin','out',6.32,1.13,-1.18,0,1.04)
 for(const [x,text] of[[-6.32,'Countess Driftbell'],[6.32,'Lanterngrin']])sign({kind:'facade',land:'star',level:'0',x,y:.85,z:-2.115,ang:0,text,w:1.02,h:.16})
 addStillModel('Road front · land crests','Facade',b=>{for(const s of[-1,1])ROW[s<0?0:1].forEach((k,j)=>b.at(s*(8.25+4.5*j),0,-.19,0,()=>bay(b,k)))})
 for(const s of[-1,1])ROW[s<0?0:1].forEach((k,j)=>{if(LANDS[k])sign({kind:'facade',land:k,level:'0',x:s*(8.25+4.5*j),y:3.9,z:-.19-.2,ang:0,text:LANDS[k].name,w:2.3,h:.27})})
 // the long wall: x is the wall's face, a the way it looks
 const wall=(x,a,pier,skip)=>{
   const go=(n,z,y,dx=0,s=1)=>place(n,'out',x+(a>0?dx:-dx),y,z,a,s)
   for(const z of[9,27,45])go('palace_mast',z,0,.53)
   for(const z of[3,15,21,33,39,51]){if(pier.includes(z))go('palace_foot',z,0,-.03);if(!skip(z,1))go('palace_pier',z,6.04,-.03);go('palace_pier',z,11.8,-.03,[1,.66,1])}
   for(const z of[6,12,18,24,30,36,42,48]){if(!skip(z,0))go('palace_suns',z,4.02);if(!skip(z,1))go('palace_comets',z,10.3);go('palace_awning',z,16.2,.0)}
 }
 wall(X,EAST,[15,21,33],(z,l)=>l===0&&z===18)                          // the crew halls stand against the west wall
 addStillModel('Rail front · station door','Facade',railDoor);addStillModel('Rail front · travel pictures','Facade',posters);addStillModel('Road front · attraction posters','props0',gallery)
 for(const q of boards){const e=q.ang===EAST;sign({kind:'facade',land:'star',level:'0',x:e?q.x+.05+.155:q.u,y:q.y,z:e?q.z+q.u:-.3-.155,ang:q.ang,text:q.text,w:1.26,h:.18})}
 sign({kind:'facade',land:'star',level:'0',x:X+.23,y:4.98,z:DOOR,ang:EAST,text:'The Sixth Berth',w:5.7,h:.86})
 // hands of the clock over the Rail door keep the visitor's own time
 const hands=(name,len,w,turn)=>addMovingModel(name,'Facade',[X+.33,6.42,DOOR],b=>{b.slab([[-w,-.1],[w,-.1],[w*.6,len],[0,len+.06],[-w*.6,len]],.02,0,0,0,{c:INK});b.cyl(.05,.03,0,0,-.01,{c:GOLD,rx:PI/2,n:10})},(o,t)=>{const d=new Date(),s=t?d.getHours()*3600+d.getMinutes()*60+d.getSeconds():36480;o.rotation.set(0,EAST,0);o.rotateZ(-turn(s))})
 hands('Rail clock · hours',.3,.035,s=>s/43200*tau);hands('Rail clock · minutes',.47,.025,s=>s/3600*tau)
}
