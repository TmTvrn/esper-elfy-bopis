// Every word in the park. Letters live on shared canvas pages, frames are kit parts in each land's own shape,
// and finishSigns() merges both, so hundreds of signs cost a few draw calls per level.
//
// sign({kind,land,level,x,y,z,ang,...}); ang turns the front as for props (0 faces south). x,y,z is:
//   shop times level exit door   the middle of the sign's back, on the wall
//   blade    the wall point under the bracket, y its middle (2.5); ang points out of the wall
//   hang     the middle of the board; drop is the rod length to the ceiling; lines:[{text,arrow,icon}]
//   price    the middle of the talker on the shelf edge
//   till     the floor under the post; n, open
//   banner   the middle of the cloth
//   floor    the middle of the lettering, y the floor; ang 0 is read facing north
//   facade   the middle of the lettering on a board that is already modelled; w, h its size
//   gate     a gate of the plan with names:[front, back]
// arrow is radians in the reader's view: 0 ahead, PI/2 right, -PI/2 left.
// Order: place props, K.finishProps(), maps(level) for each level, finishSigns().
import * as T from 'three'
import {ctx,V} from '../core/scene-context.mjs'
import * as K from '../core/prop-kit.mjs'
import {define,geometry,mix,shade as hood,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from './lands.mjs'
import {crest,MAP_PANEL,shade} from '../props/guest-amenities.mjs'
import {voice} from './land-letters.mjs'

export const LEVELS={B:'Underway',0:'Station',1:'Loop',2:'Attic'}
export const signIssues=[]
const FONT='"Fredoka","Nunito","Baloo 2","Fredoka","Varela Round",ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold","Segoe UI",system-ui,sans-serif'
const CAP=.72, CREAM='#fff4da', EXIT='#0b5c33', EXIT2='#eafff0'
// board: ground, letters, inlay line
const BOARD={tide:['#1f1740',CREAM,'#e2ac4f'],star:['#0a3138',CREAM,'#f0bd55'],pipe:['#1d1c24','#f2ffd2','#d5813f'],dig:['#2a1640',CREAM,'#f2a648'],
 yard:['#571f14',CREAM,'#2fc0c6'],market:['#4a1626',CREAM,'#f6c766'],clock:['#0f2b26',CREAM,'#dca445'],collect:['#14302a',CREAM,'#d9ad5b'],
 midway:['#1c0a2c',CREAM,'#5ff0e0'],paper:['#f7ebcf','#28274f','#c8361f'],cloud:['#f8ecf5','#3a2350','#c08a3a'],orchard:['#1b383c',CREAM,'#ff9ac0'],
 crew:['#1d3248',CREAM,'#ff9a52'],under:['#202a44',CREAM,'#ffb845']}
const land=k=>LANDS[k]?k:'crew'
export function Lstar(hex){const c=new T.Color(hex),Y=.2126*c.r+.7152*c.g+.0722*c.b;return Y>.008856?116*Math.cbrt(Y)-16:903.3*Y}
for(const [k,[bg,ink]] of Object.entries(BOARD))if(Math.abs(Lstar(bg)-Lstar(ink))<60)signIssues.push('contrast '+k)

// ---------- atlas
const entries=new Map(), quads=[], parts=[]
function tex(key,w,h,bg,draw){
 let e=entries.get(key)
 if(!e){e={w:Math.min(2040,Math.ceil(w)),h:Math.min(2040,Math.ceil(h)),bg,draw};entries.set(key,e)}
 return e
}
const world=(x,z,a,lx,lz)=>[x+lx*cos(a)-lz*sin(a),z+lx*sin(a)+lz*cos(a)]
// a textured rectangle at local (lx,ly,lz) of a sign standing at x,y,z and turned a; turn: extra yaw for side faces
function face(level,e,x,y,z,a,lx,ly,lz,w,h,{turn=0,mat='lit',flat=false}={}){
 const [X,Z]=world(x,z,a,lx,lz),g=new T.PlaneGeometry(w,h)
 if(flat)g.rotateX(-PI/2)
 g.rotateY(a+turn);g.translate(X,y+ly,-Z);quads.push({level:String(level),e,g,mat})
}
const part=(level,name,x,y,z,a)=>parts.push({level:String(level),name,x,y,z,a})
function frame(name,build){define(name,build,{ground:false});geometry(name);return name}

// ---------- letters
const font=(g,s,v)=>{g.font=v?`${s}px "${v.family}",${FONT}`:`800 ${s}px ${FONT}`}
// Draws one line, cap pixels high unless it must shrink to fit maxW. Returns the cap height used. v is the voice of a land
// (letters-land.mjs): its names have lower-case letters too, so a word with a tail sits a little higher.
function letters(g,text,x,y,cap,maxW,ink,inlay,bg,align='center',v=null){
 const C=v?.cap??CAP;let s=cap/C;font(g,s,v);let w=g.measureText(text).width+s*.16
 if(w>maxW){s*=maxW/w;font(g,s,v)}
 g.textAlign=align;g.textBaseline='alphabetic';g.lineJoin='round';g.lineCap='round'
 const by=y+s*C/2-(v&&!v.up&&/[gjpqy]/.test(text)?s*v.desc*.42:0)
 g.strokeStyle=inlay;g.lineWidth=s*.17;g.strokeText(text,x,by)
 g.strokeStyle=bg;g.lineWidth=s*.095;g.strokeText(text,x,by)
 g.fillStyle=ink;g.fillText(text,x,by)
 g.strokeStyle=ink;g.lineWidth=s*.03;if(!v)g.strokeText(text,x,by)
 return s*C
}
const need=(what,capM,dist)=>{if(capM<dist/40*.92)signIssues.push(`small letters ${what}: ${(capM*100).toFixed(0)} cm for ${dist} m`)}
const ground=(g,w,h,c)=>{g.fillStyle=c;g.fillRect(0,0,w,h)}
const poly=(g,pts)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
const circ=(g,x,y,r,stroke)=>{g.beginPath();g.arc(x,y,r,0,tau);stroke?g.stroke():g.fill()}
const oval=(g,x,y,rx,ry,a=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,a,0,tau);g.fill()}
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
const line=(g,pts,w)=>{g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
// arrow centred at x,y, size s, turned a
function arrowAt(g,x,y,s,a,c){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c
 poly(g,[[0,-s*.5],[s*.45,-s*.04],[s*.33,s*.08],[s*.11,-s*.13],[s*.11,s*.46],[-s*.11,s*.46],[-s*.11,-s*.13],[-s*.33,s*.08],[-s*.45,-s*.04]]);g.restore()}

// ---------- pictograms, drawn in a 100 x 100 box
// The park's guest: a wide head with two ear fins and one feeler, a bell-shaped cloak and short legs. x,y is the crown.
function being(g,x,y,h,{legs=true,arm,slim}={}){
 const s=h/100
 g.save();g.translate(x,y);g.scale(s,s)
 line(g,[[0,12],[3,3]],4);circ(g,4,3,4)
 oval(g,0,22,18,13)
 poly(g,[[-15,18],[-29,8],[-16,29]]);poly(g,[[15,18],[29,8],[16,29]])
 const k=slim?.65:1
 poly(g,[[-9*k,36],[9*k,36],[23*k,74],[0,79],[-23*k,74]])
 if(legs){line(g,[[-8,76],[-10,96]],9);line(g,[[8,76],[10,96]],9)}
 if(arm)line(g,arm,8)
 g.restore()
}
const bag=(g,x,y,s)=>{rr(g,x-s/2,y,s,s*.85,s*.12);g.lineWidth=s*.11;g.beginPath();g.arc(x,y,s*.25,PI,tau);g.stroke()}
const drop=(g,x,y,r)=>{g.beginPath();g.moveTo(x,y-r*1.9);g.quadraticCurveTo(x+r*1.3,y-r*.2,x+r*.87,y+r*.5);g.arc(x,y,r,PI/6,PI*5/6);g.quadraticCurveTo(x-r*1.3,y-r*.2,x,y-r*1.9);g.fill()}
const hand=(g,x,y,f)=>{g.save();g.translate(x,y);g.scale(f,1);rr(g,-4,0,26,13,6);line(g,[[18,4],[34,-1]],6);line(g,[[20,8],[37,8]],6);line(g,[[18,12],[32,18]],6);g.restore()}
const PICT={
 meet(g){g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i&1?20:46;g[i?'lineTo':'moveTo'](50+r*Math.sin(a),52-r*Math.cos(a))}g.closePath();g.fill()},
 seat(g){g.fillRect(12,22,76,12);g.fillRect(12,48,76,14);g.fillRect(18,62,10,26);g.fillRect(72,62,10,26);g.fillRect(18,30,8,20);g.fillRect(74,30,8,20)},
 pram(g){g.beginPath();g.moveTo(16,44);g.arc(48,44,32,Math.PI,0,true);g.closePath();g.fill();g.fillRect(48,12,8,32);g.lineWidth=8;g.beginPath();g.moveTo(78,44);g.lineTo(92,16);g.stroke();for(const x of[30,66]){g.beginPath();g.arc(x,86,9,0,Math.PI*2);g.fill()}},
 help(g){g.lineWidth=13;g.lineCap='round';g.beginPath();g.arc(50,32,21,Math.PI,Math.PI*2.35);g.quadraticCurveTo(50,54,50,66);g.stroke();g.beginPath();g.arc(50,86,8,0,Math.PI*2);g.fill()},
 wc(g){being(g,27,12,76);being(g,73,12,76,{slim:true});g.fillRect(48,14,4,74)},
 access(g){being(g,44,6,62,{legs:false});line(g,[[50,52],[72,52],[80,66]],8);oval(g,52,78,34,8);line(g,[[30,90],[40,90]],4);line(g,[[60,90],[74,90]],4)},
 lift(g){line(g,[[12,26],[12,92],[88,92],[88,26],[12,26]],6);being(g,50,32,58);poly(g,[[26,18],[36,4],[46,18]]);poly(g,[[54,6],[74,6],[64,20]])},
 stairs(g){poly(g,[[8,92],[8,74],[28,74],[28,58],[48,58],[48,42],[68,42],[68,26],[92,26],[92,92]]);being(g,24,6,56)},
 up(g){arrowAt(g,50,50,84,0,g.fillStyle)},down(g){arrowAt(g,50,50,84,PI,g.fillStyle)},
 firstaid(g){for(let i=0;i<4;i++){g.save();g.translate(50,50);g.rotate(i*PI/2);poly(g,[[0,-9],[17,-26],[0,-46],[-17,-26]]);g.restore()}circ(g,50,50,6)},
 aed(g){poly(g,[[50,92],[8,48],[10,24],[28,10],[50,28],[72,10],[90,24],[92,48]]);g.save();g.globalCompositeOperation='destination-out';poly(g,[[56,22],[34,56],[49,56],[42,82],[68,44],[52,44]]);g.restore()},
 quiet(g){g.beginPath();g.arc(42,54,34,.35*PI,1.72*PI);g.quadraticCurveTo(40,50,57,84);g.fill();for(const [x,y,s] of[[62,34,16],[78,14,11]])line(g,[[x,y],[x+s,y],[x,y+s],[x+s,y+s]],5)},
 sleep(g){line(g,[[8,30],[8,86]],8);line(g,[[8,72],[92,72],[92,86]],8);oval(g,27,56,13,11);rr(g,42,46,50,22,11);line(g,[[60,14],[74,14],[60,30],[74,30]],5)},
 lost(g){being(g,34,6,86);being(g,74,44,50);line(g,[[42,44],[58,66],[68,66]],6)},
 water(g){drop(g,50,28,13);line(g,[[24,52],[32,92],[68,92],[76,52]],7);poly(g,[[30,70],[70,70],[66,88],[34,88]])},
 wash(g){drop(g,38,30,8);drop(g,62,30,8);drop(g,50,18,8);hand(g,8,62,1);hand(g,92,62,-1)},
 baby(g){being(g,50,16,44,{legs:false});g.beginPath();g.arc(50,54,36,0,PI);g.fill();line(g,[[24,88],[40,96],[60,96],[76,88]],6)},
 exit(g){line(g,[[72,6],[94,6],[94,94],[72,94]],6);being(g,36,6,60,{legs:false});line(g,[[32,50],[20,70],[4,72]],9);line(g,[[40,50],[52,66],[48,90]],9);line(g,[[30,30],[12,40]],7);line(g,[[44,30],[62,40]],7)},
 pickup(g){bag(g,50,32,62);g.save();g.globalCompositeOperation='destination-out';line(g,[[34,60],[46,72],[68,48]],9);g.restore()},
 drive(g){poly(g,[[6,62],[18,44],[34,28],[68,28],[82,46],[96,52],[96,68],[6,68]]);oval(g,26,80,14,6);oval(g,76,80,14,6);g.save();g.globalCompositeOperation='destination-out';poly(g,[[36,34],[50,34],[50,47],[28,47]]);poly(g,[[56,34],[66,34],[75,47],[56,47]]);g.restore()},
 cart(g){line(g,[[4,16],[18,18],[30,62],[80,62]],7);poly(g,[[22,28],[94,28],[82,54],[30,54]]);oval(g,36,80,11,7);oval(g,74,80,11,7)},
 returns(g){rr(g,10,72,80,10,5);rr(g,20,56,26,12,3);circ(g,66,60,9);g.lineWidth=8;g.beginPath();g.arc(52,36,20,PI*.95,PI*2.05);g.stroke();poly(g,[[60,34],[86,34],[73,52]])},
 recycle(g){poly(g,[[24,30],[76,30],[68,94],[32,94]]);rr(g,16,18,68,8,4);rr(g,38,8,24,8,3)},
 food(g){g.beginPath();g.arc(50,52,40,0,PI);g.fill();rr(g,8,48,84,8,4);rr(g,32,90,36,7,3);for(const x of[32,50,68])line(g,[[x,38],[x-6,28],[x+4,18],[x-2,8]],5)},
 cafe(g){poly(g,[[18,42],[70,42],[62,88],[26,88]]);g.lineWidth=7;g.beginPath();g.arc(68,58,15,-PI/2,PI/2);g.stroke();rr(g,10,90,68,6,3);for(const x of[32,52])line(g,[[x,32],[x+6,22],[x,10]],5)},
 train(g){rr(g,8,26,84,48,22);g.save();g.globalCompositeOperation='destination-out';for(const x of[20,43,66])rr(g,x,36,16,18,6);g.restore();line(g,[[8,86],[92,86]],6);line(g,[[24,78],[36,78]],4);line(g,[[64,78],[76,78]],4);line(g,[[50,26],[50,12],[64,8]],5)},
 info(g){circ(g,50,20,11);rr(g,39,38,22,56,9);rr(g,30,38,20,10,4);rr(g,30,84,40,10,4)},
 tills(g){rr(g,8,66,84,26,6);rr(g,54,30,32,24,5);line(g,[[70,54],[70,66]],7);being(g,28,10,58,{legs:false})},
 crew(g){being(g,50,4,92);g.save();g.globalCompositeOperation='destination-out';poly(g,star2(50,56,11,5));g.restore()},
 noentry(g){circ(g,50,50,44);g.save();g.globalCompositeOperation='destination-out';rr(g,22,42,56,16,4);g.restore()},
 lockers(g){for(const x of[10,38,66]){rr(g,x,8,24,84,4);g.save();g.globalCompositeOperation='destination-out';for(const y of[18,26])g.fillRect(x+6,y,12,3);circ(g,x+18,52,3);g.restore()}},
 shower(g){line(g,[[14,94],[14,14],[40,14],[48,24]],7);poly(g,[[34,34],[66,22],[62,40]]);for(const [x,y] of[[46,48],[60,46],[74,42],[50,64],[66,62],[80,58],[56,80],[72,78]])line(g,[[x,y],[x+3,y+8]],5)},
 radio(g){rr(g,30,30,40,64,9);line(g,[[40,30],[40,6]],8);g.save();g.globalCompositeOperation='destination-out';rr(g,38,40,24,16,3);for(const y of[66,74,82])g.fillRect(40,y,20,4);g.restore();line(g,[[76,16],[84,28],[76,40]],4)},
 extinguisher(g){rr(g,32,30,30,64,12);rr(g,40,18,14,14,2);line(g,[[36,16],[62,10]],6);line(g,[[54,24],[70,26],[76,44],[76,62]],6);poly(g,[[70,60],[82,60],[86,74],[66,74]])},
 call(g){g.beginPath();g.arc(50,64,36,PI,tau);g.fill();rr(g,10,64,80,10,4);rr(g,22,78,56,10,4);circ(g,50,24,8);for(const s of[-1,1])line(g,[[50+s*26,22],[50+s*38,10]],5)},
 tickets(g){poly(g,[[6,28],[94,28],[94,42],[86,50],[94,58],[94,72],[6,72],[6,58],[14,50],[6,42]]);g.save();g.globalCompositeOperation='destination-out';poly(g,star2(40,50,14,6));for(let y=34;y<70;y+=10)g.fillRect(68,y,4,5);g.restore()},
 games(g){rr(g,8,32,84,42,20);circ(g,22,68,16);circ(g,78,68,16);g.save();g.globalCompositeOperation='destination-out';g.fillRect(22,46,22,7);g.fillRect(29.5,38.5,7,22);circ(g,66,45,5);circ(g,76,55,5);g.restore()},
 music(g){oval(g,28,76,15,11,-.3);oval(g,72,66,15,11,-.3);line(g,[[41,74],[41,20],[85,10],[85,64]],7);line(g,[[41,32],[85,22]],9)},
 show(g){rr(g,6,8,88,10,4);g.beginPath();g.moveTo(10,16);g.quadraticCurveTo(46,30,16,92);g.lineTo(10,92);g.fill();g.beginPath();g.moveTo(90,16);g.quadraticCurveTo(54,30,84,92);g.lineTo(90,92);g.fill();poly(g,star2(50,56,18,8))},
 meet(g){being(g,50,32,40);for(const [x,y,a] of[[18,18,.75*PI],[82,18,1.25*PI],[18,82,.25*PI],[82,82,1.75*PI]])arrowAt(g,x,y,30,a,g.fillStyle)},
 parking(g){PICT.drive(g);line(g,[[20,16],[80,16]],6)},
 check(g){line(g,[[16,54],[40,78],[86,26]],16)},cross(g){line(g,[[22,22],[78,78]],16);line(g,[[78,22],[22,78]],16)},
 phone(g){rr(g,28,6,44,88,10);g.save();g.globalCompositeOperation='destination-out';rr(g,34,16,32,60,3);circ(g,50,85,4);g.restore()}
}
function star2(x,y,R,r,n=5){return Array.from({length:n*2},(_,i)=>{const a=-PI/2+i*PI/n,q=i&1?r:R;return[x+q*cos(a),y+q*sin(a)]})}
export const ICONS=Object.keys(PICT)
// pictogram in a square of side s with its top left at x,y. Drawn on a spare canvas so cut-outs show the ground.
let spare
export function icon(g,name,x,y,s,c){
 spare??=document.createElement('canvas');const n=Math.ceil(s);spare.width=spare.height=n
 const h=spare.getContext('2d');h.scale(n/100,n/100);h.fillStyle=h.strokeStyle=c;(PICT[name]||PICT.info)(h)
 g.drawImage(spare,x,y,s,s)
}

// ---------- land emblems, in a 100 x 100 box (blade icons and banners)
const EMBLEM={
 tide(g,a,b){drop(g,50,48,22);g.strokeStyle=b;g.lineWidth=6;for(const r of[18,32]){g.beginPath();g.ellipse(50,82,r+8,r*.3,0,0,tau);g.stroke()}},
 star(g,a,b){poly(g,star2(50,48,42,17,8));g.fillStyle=b;for(const s of[-1,1])for(let i=0;i<3;i++)rr(g,50+s*(30+i*4)-9,70+i*9,18,6,3);circ(g,50,48,9)},
 pipe(g,a,b){g.lineWidth=11;circ(g,50,50,34,true);for(let i=0;i<4;i++){const t=i*PI/4;line(g,[[50-34*cos(t),50-34*sin(t)],[50+34*cos(t),50+34*sin(t)]],6)}g.fillStyle=b;circ(g,50,50,11)},
 dig(g,a,b){poly(g,[[40,86],[34,30],[48,8],[62,30],[58,86]]);g.fillStyle=b;poly(g,[[36,86],[14,48],[18,34],[32,42],[44,86]]);poly(g,[[60,86],[76,46],[90,40],[90,56],[68,86]]);g.fillStyle=a;rr(g,10,84,80,9,3)},
 yard(g,a,b){g.lineWidth=12;g.beginPath();g.arc(50,58,38,PI,tau);g.stroke();line(g,[[12,58],[12,90]],12);line(g,[[88,58],[88,90]],12);g.fillStyle=b;circ(g,50,60,16);line(g,[[20,90],[80,90]],6)},
 market(g,a,b){for(let i=0;i<5;i++){g.fillStyle=i&1?b:a;poly(g,[[50,14],[10+i*16,52],[26+i*16,52]]);g.beginPath();g.arc(18+i*16,52,8,0,PI);g.fill()}g.fillStyle=a;line(g,[[50,52],[50,90]],7);circ(g,50,12,7)},
 clock(g,a,b){for(let i=0;i<10;i++){g.save();g.translate(50,50);g.rotate(i*tau/10);rr(g,-7,-44,14,16,3);g.restore()}circ(g,50,50,32);g.fillStyle=b;g.beginPath();g.arc(50,50,20,.35*PI,1.65*PI);g.quadraticCurveTo(44,50,59,68);g.fill()},
 collect(g,a,b){oval(g,50,52,24,32);rr(g,32,14,36,8,3);rr(g,32,82,36,8,3);circ(g,50,9,6);g.strokeStyle=b;g.lineWidth=5;for(const w of[10,23]){g.beginPath();g.ellipse(50,52,w,32,0,0,tau);g.stroke()}},
 midway(g,a,b){for(let i=0;i<6;i++){g.fillStyle=i&1?b:a;poly(g,[[50,14],[10+i*13.4,46],[23.4+i*13.4,46]])}g.fillStyle=a;rr(g,18,50,64,40,4);g.fillStyle=b;poly(g,[[38,90],[50,56],[62,90]]);circ(g,50,10,6)},
 paper(g,a,b){const P=star2(50,52,44,19);for(let i=0;i<10;i++){g.fillStyle=i&1?b:a;poly(g,[[50,52],P[i],P[(i+1)%10]])}},
 cloud(g,a,b){for(const [x,y,r] of[[30,72,15],[50,64,22],[72,72,15]])circ(g,x,y,r);rr(g,20,70,62,17,8);g.fillStyle=b;g.beginPath();g.arc(52,30,24,.15*PI,1.35*PI);g.quadraticCurveTo(44,40,73,41);g.fill()},
 orchard(g,a,b){g.beginPath();g.moveTo(50,10);g.bezierCurveTo(86,40,80,82,50,84);g.bezierCurveTo(20,82,14,40,50,10);g.fill();g.fillStyle=b;oval(g,22,82,22,9,.5);oval(g,78,82,22,9,-.5);line(g,[[50,84],[50,96]],6)},
 crew(g,a,b){rr(g,14,24,72,52,20);g.fillStyle=b;circ(g,50,50,14);rr(g,36,10,28,10,5);rr(g,22,80,56,10,5)},
 under(g,a,b){g.lineWidth=10;for(const r of[42,26]){g.beginPath();g.arc(50,68,r,PI,tau);g.stroke()}rr(g,6,68,88,9,3);g.strokeStyle=b;line(g,[[14,88],[86,88]],8);g.fillStyle=b;circ(g,50,58,8)}
}
export function emblem(g,k,x,y,s,a,b){g.save();g.translate(x,y);g.scale(s/100,s/100);g.fillStyle=g.strokeStyle=a;EMBLEM[k](g,a,b);g.restore()}

// ---------- land frames
// Outline round a w x h board, at least m outside it, in that land's shape. u scales the ornament.
function outline(k,w,h,m,u){
 const X=w/2+m,Y=h/2+m,P=[],arc=(cx,cy,rx,ry,a0,a1,n)=>{for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;P.push([cx+rx*cos(a),cy+ry*sin(a)])}}
 const bumps=(x0,x1,y,amp,n)=>{for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,d=(x1-x0)/n;P.push([a,y],[a+d*.25,y+amp*.75],[a+d*.5,y+amp],[a+d*.75,y+amp*.75])}P.push([x1,y])}
 const n=Math.max(2,Math.round(w/(.42*Math.max(u,.4))))
 switch(k){
  case'tide':bumps(-X,X,-Y,-.035*u,n);P.push([X+.12*u,0]);bumps(X,-X,Y,.09*u,n);P.push([-X-.12*u,0]);break
  case'star':{const s=.07*u,c=Math.min(w*.22,.5);P.push([-X,-Y-s],[X,-Y-s],[X,-Y],[X+s,-Y],[X+s,Y-s],[X,Y-s],[X,Y],[X-s,Y],[X-s,Y+s],[c,Y+s],[c,Y+s*2],[-c,Y+s*2],[-c,Y+s],[-X+s,Y+s],[-X+s,Y],[-X,Y],[-X,Y-s],[-X-s,Y-s],[-X-s,-Y],[-X,-Y]);break}
  case'pipe':{const c=.07*u;P.push([-X+c,-Y],[X-c,-Y],[X,-Y+c],[X,Y-c],[X-c,Y],[-X+c,Y],[-X,Y-c],[-X,-Y+c]);break}
  case'dig':P.push([-X-.08*u,-Y-.05*u],[-w*.2,-Y],[w*.15,-Y-.04*u],[X+.05*u,-Y],[X+.02*u,0],[X+.1*u,Y+.04*u],[w*.3,Y+.02*u],[w*.05,Y+.1*u],[-w*.28,Y+.03*u],[-X-.06*u,Y+.08*u],[-X-.01,.05*u]);break
  case'yard':P.push([-X,-Y],[X,-Y],[X,Y]);for(let i=1;i<10;i++){const t=i/10;P.push([X-2*X*t,Y+.2*u*sin(PI*t)])}P.push([-X,Y]);break
  case'market':P.push([-X,-Y]);for(let i=0;i<n;i++){const d=2*X/n,a=-X+d*i;P.push([a+d*.2,-Y-.07*u],[a+d*.5,-Y-.1*u],[a+d*.8,-Y-.07*u],[a+d,-Y])}P.push([X,Y],[X*.6,Y+.07*u],[-X*.6,Y+.07*u],[-X,Y]);break
  case'clock':{const e=Math.min(Y*.62,.2*u+.02);arc(X,0,e,Y,-PI/2,PI/2,8);arc(-X,0,e,Y,PI/2,PI*1.5,8);break}
  case'collect':{P.push([-X,-Y],[X,-Y]);arc(X,0,.16*u,Y*.72,-PI/2,PI/2,6);P.push([X,Y]);arc(0,Y,w*.2,.1*u,0,PI,8);P.push([-X,Y]);arc(-X,0,.16*u,Y*.72,PI/2,PI*1.5,6);break}
  case'midway':P.push([-X,-Y],[X,-Y],[X+.09*u,Y],[X*.66,Y+.04*u],[X*.3,Y+.1*u],[0,Y+.26*u],[-X*.3,Y+.1*u],[-X*.66,Y+.04*u],[-X-.09*u,Y]);break
  case'paper':{const f=.1*u;P.push([-X,-Y],[X,-Y],[X+f*1.5,-Y*.5],[X+f*.4,0],[X+f*1.5,Y*.5],[X,Y],[0,Y+.05*u],[-X,Y],[-X-f*1.5,Y*.5],[-X-f*.4,0],[-X-f*1.5,-Y*.5]);break}
  case'cloud':bumps(-X,X,-Y,-.08*u,Math.max(2,n-1));arc(X,0,.13*u,Y,-PI/2,PI/2,6);bumps(X,-X,Y,.13*u,Math.max(2,n-1));arc(-X,0,.13*u,Y,PI/2,PI*1.5,6);break
  case'orchard':P.push([-X+.08*u,-Y],[X-.08*u,-Y],[X,-Y+.08*u],[X,Y]);for(let i=1;i<12;i++){const t=i/12;P.push([X-2*X*t,Y+.24*u*Math.pow(1-Math.abs(2*t-1),.6)])}P.push([-X,Y],[-X,-Y+.08*u]);break
  case'under':{const c=.1*u;P.push([-X+c,-Y],[X-c,-Y],[X,-Y+c],[X,Y],[X*.55,Y+.11*u],[0,Y+.15*u],[-X*.55,Y+.11*u],[-X,Y],[-X,-Y+c]);break}
  default:{const r=Math.min(.14*u,Y*.6);arc(X-r,-Y+r,r,r,-PI/2,0,4);arc(X-r,Y-r,r,r,0,PI/2,4);arc(-X+r,Y-r,r,r,PI/2,PI,4);arc(-X+r,-Y+r,r,r,PI,PI*1.5,4)}
 }
 return P.filter((p,i)=>{const q=P[(i+1)%P.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>1e-4})
}
// Metal edge and coloured surround, symmetric front and back; the board face is at |z| = .045.
function plate(b,k,w,h,u,z=0){
 const L=LANDS[k]
 b.slab(outline(k,w,h,.085*u,u),.04,0,0,z,{c:L.metal[0],bevel:.012})
 b.slab(outline(k,w,h,.04*u,u),.09,0,0,z,{c:k==='paper'?L.wall[1]:k==='cloud'?L.wall[2]:L.seat[0]})
}

// ---------- what makes each shop sign its land's
const gem=(b,r,x,y,z,c,glow=true)=>b.ball(r,x,y,z,{c,gem:true,glow})
// Rim-up profile and sides of the little shade over each board; it turns its back to the reader and its light to the name.
const HOOD={tide:[[[.13,-.1],[.1,.03],[.02,.1]],6],star:[[[.11,-.1],[.09,-.06],[.04,.02],[.015,.12]],8],pipe:[[[.1,-.11],[.08,.08],[.03,.1]],8],dig:[[[.13,-.08],[.1,.02],[.03,.12]],4],
 yard:[[[.11,-.1],[.11,.04],[.05,.1]],8],market:[[[.14,-.07],[.09,.02],[.02,.09]],10],clock:[[[.12,-.1],[.075,-.03],[.065,.06],[.01,.1]],8],collect:[[[.12,-.08],[.11,.02],[.04,.09]],6],
 midway:[[[.13,-.1],[.03,.1]],8],paper:[[[.13,-.09],[.07,.01],[.09,.02],[.02,.1]],8],cloud:[[[.12,-.08],[.13,0],[.08,.08],[.01,.1]],7],orchard:[[[.13,-.11],[.085,-.03],[.08,.04],[.015,.12]],6]}
function lamp(b,k,x,y){
 const L=LANDS[k],m=L.metal[0],z=-.3,H=HOOD[k]
 b.bar([[x,y-.1,.02],[x,y+.12,-.04],[x,y+.16,-.2],[x,y+.08,z]],.016,{c:L.metal[1],n:4,seg:6})
 if(H){const c={tide:[L.pop,m],pipe:L.metal,dig:L.seat,yard:[L.seat[0],L.seat[0]],market:[L.seat[0],m],collect:L.seat,midway:[L.seat[0],L.wall[2]],paper:[L.metal[0],L.wall[2]],cloud:[L.wall[2],L.seat[0]],orchard:[L.leaf[2],L.leaf[0]]}[k]||m
  hood(b,x,y,z,H[0],c,L.glow,{n:H[1],rx:.6,up:.0,r:.05})}
 else{b.chamfer(k==='crew'?.2:.34,.05,.12,x,y+.03,z,{c:m,r:.016});b.box(k==='crew'?.2:.34,.09,.016,x,y-.015,z-.052,{c:m});b.box(k==='crew'?.14:.3,.012,.05,x,y,z+.01,{c:L.glow,glow:true})}
}
const DRESS={
 tide(b,L,x,h){for(const s of[-1,1]){const P=[];for(let i=0;i<=14;i++){const t=i/14,a=-PI/2+t*PI*2.6,r=.21*(1-t*.72);P.push([s*(x-.06+r*cos(a)),-h*.42+r*sin(a)*.9,-.1])}b.bar(P,t=>.028*(1-t*.6),{c:L.metal[0],n:5,seg:18});gem(b,.075,s*(x+.19),0,-.09,L.pop);gem(b,.05,s*(x+.1),h*.36,-.09,'#39d8e6')}},
 star(b,L,x,h){for(const s of[-1,1]){for(let i=0;i<4;i++){const y=.17-i*.12,l=.42-i*.07;b.slab([[0,y],[s*l,y+.06],[s*(l-.04),y-.05],[0,y-.07]],.035,s*(x+.04),0,-.03,{c:i&1?L.seat[0]:L.metal[0]})}b.slab(star2(0,0,.15,.06,8),.05,s*x,.03,-.11,{c:L.metal[0]});gem(b,.05,s*x,.03,-.15,L.glow)}},
 pipe(b,L,x,h){const Y=h/2+.11,X=x+.05;b.bar([[-X,-Y,-.06],[-X,Y,-.06],[X,Y,-.06],[X,-Y,-.06],[x*.45,-Y,-.06]],.042,{c:L.metal[0],n:7,smooth:false})
  for(const [px,py,v] of[[-X,0,1],[X,0,1],[-X*.5,Y,0],[X*.5,Y,0]])b.cyl(.075,.05,px,py,-.06,{c:L.metal[1],n:8,rz:v?0:PI/2})
  b.ring(.13,.025,-X,-Y,-.14,{c:L.pop,m:4,n:12});b.cyl(.035,.1,-X,-Y,-.1,{c:L.metal[1],rx:PI/2,n:6});for(const a of[0,PI/2])b.box(.24,.022,.02,-X,-Y,-.14,{c:L.pop,rz:a})},
 dig(b,L,x,h){for(const s of[-1,1]){const px=s*(x+.06);b.chamfer(.17,h+.42,.14,px,-.02,-.02,{c:L.seat[0],r:.03});for(const y of[h*.38,-h*.38])b.chamfer(.23,.07,.19,px,y,-.02,{c:L.metal[1],r:.015})
   for(const [dx,dy,l,a] of[[0,0,.27,0],[.09,-.02,.18,-.6],[-.08,-.03,.15,.55]])b.lathe([[.045,0],[.055,l*.7],[.001,l]],px+dx,h/2+.19+dy,-.02,{c:[L.wall[1],L.wall[2]],n:5,rz:a*1})}},
 yard(b,L,x,h){for(const s of[-1,1]){b.cyl(.07,.16,s*(x+.1),0,-.03,{c:L.metal[1],rz:PI/2,n:8});b.cyl(.19,.08,s*(x+.21),0,-.03,{c:L.metal[0],rz:PI/2,n:12});b.cyl(.09,.11,s*(x+.21),0,-.03,{c:L.glow,rz:PI/2,n:10,glow:true})}
  const n=Math.round(x*2/.24);for(let i=0;i<n;i++){const a=-x+i*2*x/n,w=2*x/n,c=i&1?'#fff1d0':L.pop;b.tri([a+.02,-h/2-.08,-.05],[a+w/2,-h/2-.27,-.05],[a+w-.02,-h/2-.08,-.05],{c});b.tri([a+.02,-h/2-.08,-.05],[a+w-.02,-h/2-.08,-.05],[a+w/2,-h/2-.27,-.05],{c})}},
 market(b,L,x,h){const n=Math.max(4,Math.round(x*2/.34)),y0=h/2+.3,y1=h/2+.09,X=x+.12
  for(let i=0;i<n;i++){const a=-X+i*2*X/n,w=2*X/n,c=i&1?L.wall[2]:L.wall[1],t=[[a,y0,0],[a+w,y0,0]],f=[[a,y1,-.4],[a+w,y1,-.4]]
   b.tri(t[0],t[1],f[1],{c});b.tri(t[0],f[1],f[0],{c});b.tri(t[0],f[1],t[1],{c:L.seat[1]});b.tri(t[0],f[0],f[1],{c:L.seat[1]})
   b.tri(f[0],f[1],[a+w/2,y1-.1,-.4],{c});b.tri(f[1],f[0],[a+w/2,y1-.1,-.4],{c})}
  b.bar([[-X,y1,-.4],[X,y1,-.4]],.016,{c:L.metal[0],n:4,smooth:false})
  for(const s of[-1,1]){b.lathe([[.04,0],[.14,.06],[.16,.11]],s*(x+.06),-h/2-.11,-.1,{c:L.metal[0],n:10});for(const [dx,dy,c] of[[-.05,0,L.pop],[.06,.01,'#ff86a8'],[0,.07,L.leaf[1]]])b.ball(.065,s*(x+.06)+dx,-h/2+.02+dy,-.1,{c,detail:0})}},
 clock(b,L,x,h){const cog=(X,Y,R,c)=>{const v=[],n=10;for(let i=0;i<n;i++){const a=i*tau/n;for(const [d,q] of[[-.2,.78],[-.11,1],[.13,1],[.22,.78]])v.push([R*q*cos(a+d),R*q*sin(a+d)])}b.slab(v,.045,X,Y,-.07,{c});b.cyl(R*.4,.07,X,Y,-.07,{c:L.seat[0],rx:PI/2,n:10});gem(b,R*.17,X,Y,-.11,L.pop)}
  cog(-x-.14,-h*.3,.27,L.metal[0]);cog(-x-.2,h*.16,.15,L.metal[1]);cog(x+.15,h*.26,.21,L.metal[0])
  for(const s of[-1,1])b.ring(.3,.028,s*(x-.02),0,-.02,{c:L.leaf[1],m:4,n:12,arc:PI*.9,rz:s>0?-PI*.45:PI*.55})},
 collect(b,L,x,h){for(const s of[-1,1]){const X=s*(x+.2);b.lathe([[.02,-.42],[.06,-.36],[.025,-.3],[.045,-.1],[.09,0],[.045,.1],[.025,.3],[.07,.36],[.001,.46]],X,0,-.02,{c:L.metal[0],n:8})
   b.ring(.16,.024,s*(x-.02),0,-.09,{c:L.metal[0],m:4,n:14,s:[.7,1.25,1]});gem(b,.08,s*(x-.02),0,-.09,L.pop)}},
 midway(b,L,x,h){const P=outline('midway',x*2-.22,h,.135,1);let acc=.1
  P.forEach((p,i)=>{const q=P[(i+1)%P.length],d=Math.hypot(q[0]-p[0],q[1]-p[1]);for(;acc<d;acc+=.19){const t=acc/d;gem(b,.036,p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,-.075,(Math.round((p[0]+q[0]*t)*7)&1)?L.glow:L.pop)}acc-=d})},
 paper(b,L,x,h){for(const s of[-1,1]){const X=s*(x+.14);b.cyl(.095,h+.3,X,0,-.04,{c:'#f7ebcf',n:10});for(const y of[-1,1]){b.cyl(.115,.05,X,y*(h/2+.14),-.04,{c:L.pop,n:10});b.lathe([[.05,0],[.065,.05],[.001,.11]],X,y*(h/2+.16),-.04,{c:L.metal[0],n:8,rz:y<0?PI:0})}
   b.slab(star2(0,0,.11,.047),.03,X,0,-.15,{c:L.pop})}},
 cloud(b,L,x,h){for(const s of[-1,1])for(const [dx,dy,r] of[[.02,-h*.48,.17],[.22,-h*.4,.12],[-.19,-h*.53,.11]])b.ball(r,s*(x+dx),dy,-.02,{c:L.seat[0],s:[1.15,.85,.7],detail:1})
  for(const [s,l] of[[-1,.22],[1,.34]]){const X=s*x*.72,Y=-h/2-l-.1;b.bar([[X,-h/2,-.04],[X,Y,-.04]],.008,{c:L.metal[1],n:4,smooth:false})
   const v=[];for(let i=0;i<=9;i++){const a=.62+i*(tau-1.6)/9;v.push([.11*cos(a),.11*sin(a)])}for(let i=8;i>=1;i--){const a=.62+i*(tau-1.6)/9,k=1-.45*sin(PI*i/9);v.push([.11*cos(a)*k+.01*sin(PI*i/9),.11*sin(a)*k])}
   b.slab(v,.04,X,Y-.07,-.04,{c:L.metal[0]})}},
 orchard(b,L,x,h){const leaf=(X,Y,a,l,c)=>{const u=[cos(a),sin(a)],n=[-u[1],u[0]],P=[[X,Y,-.07],[X+u[0]*l*.45+n[0]*l*.25,Y+u[1]*l*.45+n[1]*l*.25,-.11],[X+u[0]*l,Y+u[1]*l,-.08],[X+u[0]*l*.45-n[0]*l*.25,Y+u[1]*l*.45-n[1]*l*.25,-.11]];b.tri(P[0],P[3],P[2],{c});b.tri(P[0],P[2],P[1],{c});b.tri(P[0],P[2],P[3],{c});b.tri(P[0],P[1],P[2],{c})}
  for(const s of[-1,1]){b.bar([[s*(x+.02),-h/2-.2,-.05],[s*(x+.16),-h*.15,-.05],[s*(x+.04),h*.3,-.05],[s*(x*.6),h/2+.2,-.05]],t=>.045*(1-t*.6),{c:L.seat[0],n:5,seg:14})
   for(const [dx,dy,a,c] of[[.12,-.2,s>0?.2:PI-.2,1],[.11,.14,s>0?.9:PI-.9,0],[-.06,.34,s>0?1.9:PI-1.9,1]])leaf(s*(x+dx),dy,a,.3,L.leaf[c])
   b.lathe([[.001,0],[.06,.05],[.07,.11],[.03,.19],[.008,.23]],s*(x+.19),-h/2-.18,-.08,{c:L.leaf[2],n:6})}},
 crew(b,L,x,h){for(const s of[-1,1])for(const t of[-1,1])b.chamfer(.18,.18,.13,s*(x-.01),t*(h/2+.03),-.02,{c:L.metal[0],r:.055})},
 under(b,L,x,h){const Y=h/2+.24;b.bar([[-x-.2,-h*.3,-.04],[-x-.2,Y,-.04],[x+.2,Y,-.04],[x+.2,-h*.3,-.04]],.032,{c:L.metal[0],n:6,smooth:false})
  for(const X of[-x*.6,0,x*.6]){b.box(.09,.13,.07,X,Y-.02,.0,{c:L.metal[1]})}
  for(const s of[-1,1]){b.chamfer(.13,.13,.13,s*(x+.2),-h*.3,-.04,{c:L.metal[1],r:.03})
   const n=4;for(let i=0;i<n;i++){const y=-h/2+i*h/n,X=s*(x+.07),c=i&1?L.pop:'#ffc93f';b.tri([X-.05,y,-.08],[X+.05,y+.07,-.08],[X+.05,y+h/n+.07,-.08],{c});b.tri([X-.05,y,-.08],[X+.05,y+h/n+.07,-.08],[X-.05,y+h/n,-.08],{c})}}}
}

// ---------- the kinds
function shop({land:k,level,x,y,z,ang=0,text,sub,w}){
 w=Math.min(6,Math.max(2.4,w||.42*String(text).length+.9))
 const L=LANDS[k],[bg,ink,inlay]=BOARD[k],bw=w-.56,bh=.62,PX=200
 const name=frame(`sg_shop_${k}_${Math.round(w*100)}`,b=>{
  b.at(0,0,-.075,0,()=>{plate(b,k,bw,bh,1);DRESS[k](b,L,bw/2,bh)
   // the back, seen from the other side of the room: the wall's own colour and the land's crest
   b.slab(outline(k,bw,bh,.05,1),.012,0,0,.05,{c:shade(L.wall[0])});crest(b,k,0,-.17,.075,.95,PI)
   for(const s of[-1,1])lamp(b,k,s*bw*.34,bh/2+(k==='market'?.34:.15))
   crest(b,k,0,bh/2+({midway:.34,orchard:.3,yard:.27,star:.2,under:.3,market:.34,dig:.14}[k]??.17),0,.95)})})
 part(level,name,x,y,z,ang)
 const e=tex(`shop|${k}|${w}|${text}|${sub||''}`,bw*PX,bh*PX,bg,(g,W,H)=>{ground(g,W,H,bg)
  g.strokeStyle=inlay;g.lineWidth=3;g.strokeRect(8,8,W-16,H-16)
  const v=voice(k,text),cap=letters(g,v?v.say(text):String(text).toUpperCase(),W/2,sub?H*.38:H/2,(sub?.29:v&&!v.up?.37:.34)*PX,W-44,ink,inlay,bg,'center',v)
  if(sub)letters(g,sub,W/2,H*.78,.12*PX,W-60,ink,bg,bg)
  need(`shop "${text}" (widen it)`,cap/PX,12)})
 face(level,e,x,y,z,ang,0,0,-.075-.049,bw,bh)
}

function blade({land:k,level,x,y=2.5,z,ang=0,text,icon:ic}){
 const L=LANDS[k],[bg,ink,inlay]=BOARD[k],S=.62,out=.54,PX=360
 const name=frame(`sg_blade_${k}`,b=>{
  b.chamfer(.14,.4,.04,0,.22,-.02,{c:L.metal[1],r:.012})
  b.bar([[0,.4,-.02],[0,.47,-.25],[0,.47,-out-.3]],.022,{c:L.metal[0],n:6});b.bar([[0,.1,-.03],[0,.28,-.2],[0,.45,-.3]],.014,{c:L.metal[0],n:5})
  for(const d of[-.17,.17])b.bar([[0,.47,-out+d],[0,.33,-out+d]],.01,{c:L.metal[1],n:4,smooth:false})
  b.ball(.04,0,.47,-out-.31,{c:L.metal[0],detail:0})
  b.at(0,0,-out,PI/2,()=>plate(b,k,S,S,.75))})
 part(level,name,x,y,z,ang)
 const e=tex(`blade|${k}|${text}|${ic||''}`,S*PX,S*PX,bg,(g,W,H)=>{ground(g,W,H,bg)
  g.strokeStyle=inlay;g.lineWidth=4;g.strokeRect(9,9,W-18,H-18)
  const s=H*.55,ix=(W-s)/2,iy=H*(text?.07:.22)
  if(ic)icon(g,ic,ix,iy,s,ink);else emblem(g,k,ix,iy,s,ink,inlay)
  if(text)need(`blade "${text}"`,letters(g,String(text).toUpperCase(),W/2,H*.79,.115*PX,W-22,ink,inlay,bg)/PX,4)})
 for(const s of[-1,1])face(level,e,x,y,z,ang,s*.049,0,-out,S,S,{turn:s*PI/2})
}

export const hung=[] // the boards on rods, for park/moves-small.mjs
function hang({land:k,level,x,y,z,ang=0,lines,text,arrow,w,drop=.6,icon:ic}){
 lines=(lines||[{text,arrow,icon:ic}]).slice(0,4)
 const L=LANDS[k],[bg,ink,inlay]=BOARD[k],n=lines.length,PX=220,row=.34
 const bw=w||Math.min(3.4,Math.max(1.8,Math.max(...lines.map(l=>String(l.text).length))*.17+1.05)),bh=n*row+.08
 hung.push({x,y,z,ang,bw,bh,drop})
 const name=frame(`sg_hang_${k}_${Math.round(bw*100)}_${n}_${Math.round(drop*100)}`,b=>{
  plate(b,k,bw,bh,.8)
  for(const s of[-1,1]){const X=s*bw*.32,y0=bh/2+.07,y1=bh/2+drop
   b.bar([[X,y0,0],[X,y1,0]],.014,{c:L.metal[1],n:5,smooth:false});b.cyl(.055,.035,X,y1-.018,0,{c:L.metal[0],n:8});b.ball(.035,X,bh/2+.16,0,{c:L.metal[0],detail:0})}
  crest(b,k,0,bh/2+(['midway','orchard','yard'].includes(k)?.22:.14),0,.62)})
 part(level,name,x,y,z,ang)
 for(const back of[0,1]){
  const rows=lines.map(l=>{const a=(l.arrow??0)+(back?PI:0);return {...l,a:Math.atan2(sin(a),cos(a))}})
  const key=`hang|${k}|${bw}|`+rows.map(l=>[l.text,l.a.toFixed(2),l.icon||''].join()).join(';')
  const e=tex(key,bw*PX,bh*PX,bg,(g,W,H)=>{ground(g,W,H,bg)
   rows.forEach((l,i)=>{
    const rh=row*PX,cy=(H-rows.length*rh)/2+rh*(i+.5),right=sin(l.a)>.1,A=rh*.82,pad=14
    if(i){g.fillStyle=inlay;g.fillRect(pad,cy-rh/2-1.5,W-pad*2,3)}
    arrowAt(g,right?W-pad-A/2:pad+A/2,cy,A,l.a,ink)
    let x0=pad+(right?0:A+12),x1=W-pad-(right?A+12:0)
    if(l.icon){const s=rh*.72;icon(g,l.icon,right?x1-s:x0,cy-s/2,s,ink);right?x1-=s+10:x0+=s+10}
    need(`hang "${l.text}"`,letters(g,l.text,right?x1:x0,cy,.2*PX,x1-x0,ink,bg,bg,right?'right':'left')/PX,6)})})
  face(level,e,x,y,z,ang,0,0,back?.049:-.049,bw,bh,{turn:back?PI:0})
 }
}

function exit({level,x,y,z,ang=0,arrow=PI/2}){
 const name=frame('sg_exit',b=>{b.chamfer(.66,.28,.09,0,0,-.045,{c:'#e9e1d0',r:.025});b.chamfer(.1,.05,.07,-.22,.155,-.04,{c:'#342d44',r:.012});b.chamfer(.1,.05,.07,.22,.155,-.04,{c:'#342d44',r:.012});b.box(.6,.022,.03,0,-.15,-.05,{c:'#8dffb0',glow:true})})
 part(level,name,x,y,z,ang)
 const a=Math.atan2(sin(arrow),cos(arrow)),PX=500
 const e=tex('exit|'+a.toFixed(2),.6*PX,.23*PX,EXIT,(g,W,H)=>{ground(g,W,H,EXIT)
  const right=sin(a)>.1,s=H*.86
  g.save();if(!right){g.translate(W,0);g.scale(-1,1)}icon(g,'exit',W*.1,(H-s)/2,s,EXIT2);g.restore()
  arrowAt(g,right?W*.77:W*.23,H/2,H*.82,a,EXIT2)})
 face(level,e,x,y,z,ang,0,0,-.094,.6,.23)
}

function door({land:k,level,x,y,z,ang=0,icon:ic='info',text=''}){
 const [bg,ink,inlay]=BOARD[k],bw=.6,bh=.2,PX=600
 const name=frame(`sg_door_${k}`,b=>{b.at(0,0,-.05,0,()=>plate(b,k,bw,bh,.3))})
 part(level,name,x,y,z,ang)
 const e=tex(`door|${k}|${ic}|${text}`,bw*PX,bh*PX,bg,(g,W,H)=>{ground(g,W,H,bg)
  const s=H*.84
  icon(g,ic,H*.08,(H-s)/2,s,ink);g.fillStyle=inlay;g.fillRect(H*1.02,H*.14,4,H*.72)
  const words=text.split(' '),two=words.length>1&&text.length>8,mid=Math.ceil(words.length/2),x0=H*1.14,mw=W-x0-8
  if(two){letters(g,words.slice(0,mid).join(' '),x0+mw/2,H*.3,.062*PX,mw,ink,bg,bg);letters(g,words.slice(mid).join(' '),x0+mw/2,H*.71,.062*PX,mw,ink,bg,bg)}
  else need(`door "${text}"`,letters(g,text,x0+mw/2,H/2,.085*PX,mw,ink,inlay,bg)/PX,2.5)})
 face(level,e,x,y,z,ang,0,0,-.05-.049,bw,bh)
}

function levelSign({land:k,level,x,y,z,ang=0,text,sub}){
 const [bg,ink,inlay]=BOARD[k],bw=1.4,bh=1.4,PX=300,no=String(text??level),nm=sub??LEVELS[no]??''
 const name=frame(`sg_level_${k}`,b=>{b.at(0,0,-.06,0,()=>{plate(b,k,bw,bh,1);crest(b,k,0,bh/2+(['midway','orchard','yard','under'].includes(k)?.3:.18),0,.9)})})
 part(level,name,x,y,z,ang)
 const e=tex(`level|${k}|${no}|${nm}`,bw*PX,bh*PX,bg,(g,W,H)=>{ground(g,W,H,bg)
  g.strokeStyle=inlay;g.lineWidth=5;g.strokeRect(12,12,W-24,H-24)
  letters(g,no,W/2,H*.39,.7*PX,W-60,ink,inlay,bg)
  need('level name',letters(g,nm,W/2,H*.82,.22*PX,W-36,ink,inlay,bg)/PX,7)})
 face(level,e,x,y,z,ang,0,0,-.06-.049,bw,bh)
}

function times({land:k,level,x,y,z,ang=0,text='Today',rows=[],stand=false}){
 const L=LANDS[k],[bg,ink,inlay]=BOARD[k],bw=1.6,bh=1,PX=480
 const name=frame(`sg_times_${k}_${stand?Math.round(y*100):0}`,b=>{b.at(0,0,-.06,0,()=>{plate(b,k,bw,bh,.8);crest(b,k,0,bh/2+(['midway','orchard','yard'].includes(k)?.22:.14),0,.7)
  if(stand)for(const s of[-1,1]){b.chamfer(.08,y-bh/2,.08,s*.6,-(y+bh/2)/2,0,{c:L.metal[1],r:.02});b.chamfer(.16,.05,.4,s*.6,-y+.025,0,{c:L.metal[0],r:.015})}})})
 part(level,name,x,y,z,ang)
 const e=tex(`times|${k}|${text}|${JSON.stringify(rows)}`,bw*PX,bh*PX,bg,(g,W,H)=>{ground(g,W,H,bg)
  letters(g,text.toUpperCase(),W/2,H*.11,.085*PX,W-40,ink,inlay,bg);g.fillStyle=inlay;g.fillRect(24,H*.205,W-48,5)
  const R=rows.slice(0,7),rh=H*.77/Math.max(5,R.length)
  R.forEach((r,i)=>{const cy=H*.22+rh*(i+.5),cells=Array.isArray(r)?r:[r.time,r.name,r.where].filter(v=>v!=null)
   if(i&1){g.fillStyle=mix(bg,ink,.08);g.fillRect(14,cy-rh/2,W-28,rh)}
   const under=i&1?mix(bg,ink,.08):bg,cap=Math.min(.065*PX,rh*.6)
   letters(g,String(cells[0]),34,cy,cap,W*.2,ink,under,under,'left')
   letters(g,String(cells[1]??''),W*.27,cy,cap,cells[2]!=null?W*.47:W*.69,ink,under,under,'left')
   if(cells[2]!=null)letters(g,String(cells[2]),W-34,cy,cap,W*.22,ink,under,under,'right')})})
 face(level,e,x,y,z,ang,0,0,-.06-.049,bw,bh)
}

function price({land:k,level,x,y,z,ang=0,text='',sub=''}){
 const L=LANDS[k],bg=CREAM,ink='#241a36',PX=1400,band=Lstar(BOARD[k][0])>60?BOARD[k][1]:BOARD[k][0]
 const name=frame(`sg_price_${k}`,b=>{b.chamfer(.19,.13,.012,0,0,-.006,{c:L.metal[0],r:.003});b.box(.06,.025,.03,0,.072,0,{c:L.metal[1]})})
 part(level,name,x,y,z,ang)
 const e=tex(`price|${k}|${text}|${sub}`,.18*PX,.12*PX,bg,(g,W,H)=>{ground(g,W,H,bg);g.fillStyle=band;g.fillRect(0,0,W,H*.3)
  if(sub)letters(g,sub,W/2,H*.155,.018*PX,W-14,CREAM,band,band)
  need('price',letters(g,String(text),W/2,H*.65,.048*PX,W-24,ink,bg,bg)/PX,1.5)})
 face(level,e,x,y,z,ang,0,0,-.014,.18,.12)
}

function till({land:k,level,x,y=0,z,ang=0,n=1,open=true,text}){
 const L=LANDS[k],[bg,ink,inlay]=BOARD[k],PX=320,no=String(text??n),lampC=open?'#57f08c':'#ff5a5a'
 const name=frame(`sg_till_${k}_${open?1:0}`,b=>{
  b.lathe([[.17,0],[.18,.04],[.07,.09],[.045,.16]],0,0,0,{c:'#342d44',n:8});b.lathe([[.035,.14],[.03,1.9]],0,0,0,{c:L.metal[0],n:8});b.cyl(.05,.05,0,1.0,0,{c:L.seat[0],n:8})
  b.at(0,2.15,0,0,()=>plate(b,k,.36,.46,.5))
  b.cyl(.09,.05,0,2.47,0,{c:L.metal[1],n:10});b.lathe([[.08,2.49],[.085,2.56],[.055,2.63],[.001,2.65]],0,0,0,{c:lampC,n:10,glow:true})})
 part(level,name,x,y,z,ang)
 const e=tex(`till|${k}|${no}|${open}`,.36*PX,.46*PX,bg,(g,W,H)=>{ground(g,W,H,bg)
  letters(g,no,W/2,H*.34,.22*PX,W-16,ink,inlay,bg)
  g.fillStyle=open?'#0f6b3a':'#8d1f2c';g.fillRect(0,H*.66,W,H*.34)
  icon(g,open?'check':'cross',(W-H*.28)/2,H*.69,H*.28,'#ffffff')})
 for(const back of[0,1])face(level,e,x,y,z,ang,0,2.15,back?.049:-.049,.36,.46,{turn:back?PI:0})
}

function banner({land:k,level,x,y,z,ang=0}){
 const L=LANDS[k],[bg,ink,inlay]=BOARD[k],W0=.9,H0=2.1,H=2.4,PX=240
 const base=L.wall[1]
 hung.push({x,y,z,ang,bw:1.2,bh:H,drop:.05}) // banners stir in the same breeze
 const name=frame(`sg_banner_${k}`,b=>{
  b.bar([[-.56,H/2+.02,0],[.56,H/2+.02,0]],.022,{c:L.metal[0],n:6,smooth:false})
  for(const s of[-1,1]){b.ball(.05,s*.58,H/2+.02,0,{c:L.metal[0],gem:true});b.bar([[s*.4,H/2+.02,0],[0,H/2+.26,0]],.006,{c:L.metal[1],n:3,smooth:false})}
  // the cut of the hem is the land's
  const y0=H/2-H0,d=H-H0,pts={tide:[[.45,0],[.3,-.7],[.15,-.2],[0,-1],[-.15,-.2],[-.3,-.7],[-.45,0]],star:[[.45,0],[.45,-.4],[.2,-.4],[0,-1],[-.2,-.4],[-.45,-.4],[-.45,0]],
   pipe:[[.45,0],[.45,-.5],[.3,-.8],[-.3,-.8],[-.45,-.5],[-.45,0]],dig:[[.45,0],[.3,-.9],[.12,-.3],[-.05,-.7],[-.25,-.25],[-.4,-.8],[-.45,0]],yard:[[.45,0],[.45,-1],[0,-.15],[-.45,-1],[-.45,0]],
   market:[[.45,0],[.375,-.6],[.3,-.1],[.15,-.75],[0,-.1],[-.15,-.75],[-.3,-.1],[-.375,-.6],[-.45,0]],midway:[[.45,0],[.34,-.9],[.23,0],[.11,-.9],[0,0],[-.11,-.9],[-.23,0],[-.34,-.9],[-.45,0]],
   paper:[[.45,0],[.45,-.7],[.225,-.35],[0,-.7],[-.225,-.35],[-.45,-.7],[-.45,0]],crew:[[.45,0],[.45,-.35],[.3,-.55],[-.3,-.55],[-.45,-.35],[-.45,0]]}
  const P=pts[k]||[[.45,0],[.4,-.45],[.25,-.75],[0,-.9],[-.25,-.75],[-.4,-.45],[-.45,0]]
  b.slab(P.map(([a,c])=>[a,c*d]),.008,0,y0,0,{c:base})
  const T2=P.slice(1,-1).map(([a,c])=>[a,y0+c*d,0]);b.bar([[-.45,y0,0],...T2.reverse(),[.45,y0,0]],.012,{c:L.metal[0],n:4,smooth:false})})
 part(level,name,x,y,z,ang)
 const e=tex('banner|'+k,W0*PX,H0*PX,base,(g,W,Hp)=>{
  const gr=g.createLinearGradient(0,0,0,Hp);gr.addColorStop(0,mix(L.wall[1],L.wall[2],.7));gr.addColorStop(.6,mix(L.wall[1],L.wall[2],.25));gr.addColorStop(1,base);g.fillStyle=gr;g.fillRect(0,0,W,Hp)
  g.fillStyle=L.metal[0];g.fillRect(12,0,6,Hp*.93);g.fillRect(W-18,0,6,Hp*.93);g.fillRect(12,28,W-24,5)
  g.fillStyle=bg;g.beginPath();g.ellipse(W/2,Hp*.42,W*.39,W*.55,0,0,tau);g.fill();g.strokeStyle=inlay;g.lineWidth=7;g.stroke()
  emblem(g,k,W*.18,Hp*.42-W*.32,W*.64,ink,inlay)
  g.fillStyle=ink;for(const [yy,s] of[[.12,1],[.73,.8],[.83,.55]]){poly(g,star2(W/2,Hp*yy,W*.09*s,W*.038*s,k==='star'?8:4))}})
 for(const back of[0,1])face(level,e,x,y,z,ang,0,(H-H0)/2,back?.006:-.006,W0,H0,{turn:back?PI:0,mat:'paint'})
}

function floor({land:k,level,x,y=0,z,ang=0,text,w,h=.8}){
 const L=LANDS[k],PX=128,no=String(text).toUpperCase(),dark='#241a33'
 w=Math.min(10,w||Math.max(h*1.2,no.length*h*.56+h*.7))
 const e=tex(`floor|${k}|${no}|${w}|${h}`,w*PX,h*PX,null,(g,W,H)=>{
  g.fillStyle=L.metal[0];rr(g,0,0,W,H,H*.46);g.fillStyle=dark;rr(g,6,6,W-12,H-12,H*.42)
  g.strokeStyle=L.floor[3];g.lineWidth=2;g.beginPath();g.roundRect(13,13,W-26,H-26,H*.36);g.stroke()
  letters(g,no,W/2,H/2,H*.52,W-H*.6,CREAM,L.metal[0],dark)})
 need(`floor "${text}"`,h*.5,12)
 face(level,e,x,y,z,ang,0,.006,0,w,h,{mat:'paint',flat:true})
}

// the lettering on a figure's stand (figures.mjs); x,y,z,ang are the stand's
const NAMED={plinth:[.25,.531,.33],case:[.3,.435,.33],dome:[.62,.263,.27],podium:[.2,1.223,.41]}
function name({land:k,level,x,y=0,z,ang=0,text,stand='plinth'}){
 const [h,out,w]=NAMED[stand],PX=900,e=tex(`name|${text}|${w}`,w*PX,.075*PX,'#241a36',(g,W,H)=>{ground(g,W,H,'#241a36')
  need('name plate',letters(g,String(text),W/2,H/2,.036*PX,W-16,CREAM,'#241a36','#241a36')/PX,1.8)})
 face(level,e,x,y,z,ang,0,h,-out,w,.075)
}

// lettering for a board that is already modelled on a wall: x,y,z is the middle of the lettering, just proud of the board
function facade({land:k,level,x,y,z,ang=0,text,w=2,h=.3,cap=.56}){
 const [bg,ink,inlay]=BOARD[k],PX=Math.min(260,1500/w),v=voice(k,text),t=v?v.say(text):String(text).toUpperCase()
 const e=tex(`facade|${k}|${t}|${w}|${h}`,w*PX,h*PX,bg,(g,W,H)=>{ground(g,W,H,bg);g.strokeStyle=inlay;g.lineWidth=Math.max(2,H*.018);g.strokeRect(H*.06,H*.06,W-H*.12,H-H*.12);letters(g,t,W/2,H/2,cap*(v&&!v.up?1.08:1)*H,W-H*.5,ink,inlay,bg,'center',v)})
 face(level,e,x,y,z,ang,0,0,0,w,h)
}
// The name on both faces of a gate between two lands, in the framed board and the letters of the land you are walking into:
// the front tells you what lies ahead, the back what lies behind you. gate() in walls.mjs leaves the place over the arch free.
function gateName({names,to,from,level,x,y=0,z,ang=0,w=5,h=3.6,depth=1.4}){
 const out=Math.max(1.2,depth)/2+.33
 for(const [i,k] of[to,from].entries())if(names[i]){const a=ang+i*PI,[X,Z]=world(x,z,a,0,-out);shop({land:land(k),level,x:X,y:y+h+.72,z:Z,ang:a,text:names[i],w:Math.min(w+.7,Math.max(3,.42*names[i].length+1.1))})}
}
// A framed board beside a stair door: where the flight goes, up and down, under the crest of the land above.
function stairsSign({land:k,level,x,y,z,ang=0,up,down,crest:ck}){
 const L=LANDS[k],[bg,ink,inlay]=BOARD[k],rows=[up&&[0,`Up: ${up}`],down&&[PI,`Down: ${down}`]].filter(Boolean),n=rows.length
 const bw=1.02,bh=n*.23+.1,PX=300
 const name=frame(`sg_stairs_${k}_${ck||k}_${n}`,b=>{
  b.at(0,0,-.035,0,()=>{b.chamfer(bw+.09,bh+.09,.05,0,0,.01,{c:shade(L.wall[1]),r:.015});b.chamfer(bw+.03,bh+.03,.02,0,0,-.022,{c:L.metal[0],r:.006})
   crest(b,ck||k,0,bh/2+.06,0,.7)})})
 part(level,name,x,y,z,ang)
 const e=tex(`stairs|${k}|${up||''}|${down||''}`,bw*PX,bh*PX,bg,(g,W,H)=>{ground(g,W,H,bg)
  rows.forEach(([a,t],i)=>{const rh=.23*PX,cy=(H-n*rh)/2+rh*(i+.5),A=rh*.72,pad=12
   if(i){g.fillStyle=inlay;g.fillRect(pad,cy-rh/2-1.5,W-pad*2,3)}
   arrowAt(g,pad+A/2,cy,A,a,ink)
   need(`stairs "${t}"`,letters(g,t,pad+A+10,cy,.1*PX,W-A-pad*2-14,ink,bg,bg,'left')/PX,3)})})
 face(level,e,x,y,z,ang,0,0,-.072,bw,bh)
}
// A painted disc at a fork of the brass line, for someone who cannot read yet: a shell for the bathrooms, a star for
// the tills, a door for the way out, each with its own arrow (headings: 0 north, + towards east).
function disc({level,x,y=.02,z,shell,till,out}){
 const PX=300,w=1.25,rows=[['shell',shell],['star',till],['door',out]].filter(r=>r[1]!=null),dark='#241a33',brass='#e0a34a'
 const e=tex('disc|'+rows.map(r=>r[0]+r[1].toFixed(2)).join(),w*PX,w*PX,null,(g,W)=>{const c=W/2
  g.fillStyle=brass;g.beginPath();g.arc(c,c,c-2,0,PI*2);g.fill();g.fillStyle=dark;g.beginPath();g.arc(c,c,c-14,0,PI*2);g.fill()
  rows.forEach(([what,h],i)=>{const cy=c+(i-(rows.length-1)/2)*W*.25,ax=W*.33,ix=W*.66,s=W*.11
   arrowAt(g,ax,cy,W*.19,h,CREAM);g.fillStyle=g.strokeStyle=['#ff9ac0','#ffd24a','#8dffb0'][['shell','star','door'].indexOf(what)];g.lineWidth=9;g.lineJoin='round';g.beginPath()
   if(what==='shell'){g.moveTo(ix,cy+s);for(let k=0;k<=5;k++){const a=-PI*.92+k*PI*.168;g.quadraticCurveTo(ix+cos(a-.13)*s*2.2,cy+s+sin(a-.13)*s*2.2,ix+cos(a)*s*1.9,cy+s+sin(a)*s*1.9)}g.closePath();g.fill()
    g.strokeStyle=dark;g.lineWidth=5;for(let k=1;k<5;k++){const a=-PI*.92+k*PI*.168;g.beginPath();g.moveTo(ix,cy+s);g.lineTo(ix+cos(a)*s*1.6,cy+s+sin(a)*s*1.6);g.stroke()}}
   else if(what==='star'){for(let k=0;k<10;k++){const a=k*PI/5,r=k%2?s*.55:s*1.25;g.lineTo(ix+sin(a)*r,cy-cos(a)*r)}g.closePath();g.fill()}
   else{g.moveTo(ix-s*.75,cy+s*1.1);g.lineTo(ix-s*.75,cy-s*.35);g.arc(ix,cy-s*.35,s*.75,PI,0);g.lineTo(ix+s*.75,cy+s*1.1);g.closePath();g.fill();g.fillStyle=dark;g.beginPath();g.arc(ix+s*.35,cy+s*.3,s*.13,0,PI*2);g.fill()}
  })})
 face(level,e,x,y,z,0,0,0,0,w,w,{mat:'paint',flat:true})
}
// A place to wait for help beside a public stair: a marked square of floor, a seat folded against the wall, a call
// button with its lamp, and the sign that says so. The same colours in every land, because it is safety kit.
function refuge({level,x,y=0,z,ang=0}){
 const BG='#14506b'
 const name=frame('sg_refuge',b=>{
  b.chamfer(.5,.42,.06,.18,.52,-.05,{c:'#2f9d8f',r:.02});b.chamfer(.5,.05,.09,.18,.29,-.05,{c:'#e9e1d0',r:.012})   // the seat, folded up
  for(const s of[-1,1])b.box(.04,.04,.1,.18+s*.2,.3,-.02,{c:'#342d44'})
  b.chamfer(.2,.3,.07,-.28,1.05,-.045,{c:'#e9e1d0',r:.02});b.cyl(.05,.03,-.28,1.02,-.09,{c:'#d2363c',rx:PI/2,n:12});b.ball(.022,-.28,1.14,-.085,{c:'#8dffb0',glow:true})
  b.chamfer(.82,.34,.03,0,1.56,-.02,{c:'#e9e1d0',r:.012})})
 part(level,name,x,y,z,ang)
 const e=tex('refuge',.76*300,.28*300,BG,(g,W,H)=>{ground(g,W,H,BG);icon(g,'access',10,(H-64)/2,64,CREAM)
  need('refuge',letters(g,'Refuge',82,H*.37,.1*300,W-92,CREAM,BG,BG,'left')/300,3);letters(g,'Wait here. Press to call.',82,H*.74,.045*300,W-92,CREAM,BG,BG,'left')})
 face(level,e,x,y+1.56,z,ang,0,0,-.04,.76,.28)
 const f=tex('refuge floor',300,300,null,(g,W)=>{g.fillStyle='#e9e1d0';g.fillRect(0,0,W,W);g.fillStyle=BG;g.fillRect(14,14,W-28,W-28);icon(g,'access',W*.2,W*.2,W*.6,CREAM)})
 const [fx,fz]=world(x,z,ang,0,-.62)
 face(level,f,fx,y+.03,fz,ang,0,0,0,1,1,{mat:'paint',flat:true})
}
const KINDS={refuge,disc,stairs:stairsSign,shop,blade,hang,exit,door,level:levelSign,times,price,till,banner,floor,name,facade,gate:gateName}
export function sign(o){
 const f=KINDS[o.kind];if(!f)throw Error('No sign kind '+o.kind)
 f({...o,land:land(o.land),level:o.kind==='level'?String(o.level??'0'):String(o.level??'0')})
}

// ---------- floor plan on the map boards
import {finds,placeName,WING} from './place-names.mjs'
const ROOM_LAND={S1:'star',S1F:'collect',HELP:'star',S3:'pipe',S7:'tide',S2:'paper',S4:'collect',S5:'dig',SD:'dig',G1:'midway',GX:'midway',R1:'yard',R2:'yard',R3:'yard',S6:'orchard',S8:'yard',L1:'collect',
 L4:'market',DIN:'market',L2:'clock',L3:'clock',L5:'paper',L6:'collect',SHOW:'midway',REST1:'clock',REST:'orchard',A3S:'paper',A3:'cloud',A2:'tide',A1:'star',A4:'orchard',DUG:'crew'}
// where the placed boards are: read back from the instanced meshes, so call after finishProps()
function placedProps(level,prefix){
 const out=[],m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3()
 for(const o of ctx.groups['props'+level]?.children||[])if(o.isInstancedMesh&&o.name.startsWith(prefix)&&o.material===K.solid)
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.decompose(p,q,s);const e=new T.Euler().setFromQuaternion(q,'YXZ');out.push({x:p.x,y:p.y,z:-p.z,ang:e.y,s:s.x,land:o.name.slice(prefix.length)})}
 return out
}
export function maps(level,{spots,plan}={}){
 level=String(level)
 const P=plan||ctx.P||ctx.D, rooms=Object.entries(P.rooms||ctx.D.rooms)
 const lands=(P.lands||[]).filter(l=>String(l.level)===level&&l.outline?.length>2)
 spots=spots||placedProps(level,'map_')
 if(!spots.length)return 0
 const on=r=>String(r.level)===level||(level==='0'&&r.level==='G')
 const items=(P.items||ctx.D.items||[]).filter(i=>i.l===level&&i.b&&(i.k==='stair'||i.k==='lift')&&i.p!=='WORK')
 const waters=placedProps(level,'water_')
 spots.forEach(spot=>{
  const a=spot.ang||0,h=spot.heading??a,f=[-sin(h),cos(h)],r=[f[1],-f[0]]
  const back=(spot.px??spot.x)<-44||level==='B'                                   // crew side boards show crew rooms
  const shown=rooms.filter(([,q])=>on(q)&&(level==='B'||(q.b[0]+q.b[2]/2<-44)===back))
  const corners=q=>{const [X,Z,w,d]=q.b;return[[X,Z],[X+w,Z],[X+w,Z+d],[X,Z+d]]}
  // a guest board leaves the staff wing off, and so has room for every name
  const east=o=>o.reduce((s,p)=>s+p[0],0)/o.length>=WING,drawnLands=back||level==='B'?lands:lands.filter(l=>east(l.outline))
  const all=[...drawnLands.flatMap(l=>l.outline),...shown.flatMap(([,q])=>corners(q))]
  if(!all.length)all.push([spot.x-20,spot.z-15],[spot.x+20,spot.z+15])
  const me=[spot.px??spot.x,spot.pz??spot.z],near=(v,i)=>v>Math.min(...all.map(p=>p[i]))-12&&v<Math.max(...all.map(p=>p[i]))+12
  if(near(me[0],0)&&near(me[1],1))all.push(me)
  const U=p=>p[0]*r[0]+p[1]*r[1],W2=p=>p[0]*f[0]+p[1]*f[1]
  const u0=Math.min(...all.map(U)),u1=Math.max(...all.map(U)),v0=Math.min(...all.map(W2)),v1=Math.max(...all.map(W2))
  const PX=500,key=`map|${level}|${h.toFixed(2)}|${me.map(v=>v.toFixed(0))}`
  const e=tex(key,MAP_PANEL.w*PX,MAP_PANEL.h*PX,'#1b1830',(g,W,H)=>{
   ground(g,W,H,'#1b1830')
   const head=0,pad=10,sc=Math.min((W-pad*2)/(u1-u0||1),(H-pad*2)/(v1-v0||1))
   const at=p=>[W/2+(U(p)-(u0+u1)/2)*sc,head+(H-head)/2-(W2(p)-(v0+v1)/2)*sc]
   const shape=(pts,fill,stroke)=>{g.beginPath();pts.map(at).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=2.5;g.stroke()}
   const tone=k=>{const L=LANDS[land(k)];return mix(L.floor[1],L.wall[2],.45)}
   if(drawnLands.length){for(const l of drawnLands)shape(l.outline,tone(l.land),'#fff4da');for(const [,q] of shown)shape(corners(q),'rgba(255,255,255,.12)','rgba(27,24,48,.7)')}
   else for(const [id,q] of shown)shape(corners(q),tone(ROOM_LAND[id]),'#fff4da')
   // taken rectangles keep icons and words apart
   const taken=[],free=(x,y,w,h)=>!taken.some(t=>x<t[0]+t[2]&&x+w>t[0]&&y<t[1]+t[3]&&y+h>t[1])&&x>2&&x+w<W-2&&y>head&&y+h<H-2
   const [hx,hy]=at(me),here=[Math.min(W-30,Math.max(30,hx)),Math.min(H-44,Math.max(head+30,hy))]
   const hw=190,hbx=Math.min(W-hw-6,Math.max(6,here[0]-hw/2)),hby=here[1]+22>H-34?here[1]-52:here[1]+20
   taken.push([here[0]-20,here[1]-22,40,44],[hbx,hby,hw,30],[0,0,128,46],[W-86,0,86,46]) // you, the floor's name and the north needle
   const mid=b=>[b[0]+b[2]/2,b[1]+b[3]/2]
   const label=(text,pt)=>{const [px,py]=at(pt),words=text.split(' ')
    for(const size of [21,19,17,15,13]){font(g,size)
     const two=words.length>1?[words.slice(0,Math.ceil(words.length/2)).join(' '),words.slice(Math.ceil(words.length/2)).join(' ')]:null
     for(const lines of g.measureText(text).width>110&&two?[two,[text]]:two?[[text],two]:[[text]]){
      const w=Math.max(...lines.map(t=>g.measureText(t).width))+10,h=lines.length*(size+2)+4
      for(const [dx,dy] of[[0,0],[0,-.8],[0,.8],[-.6,0],[.6,0],[0,-1.5],[0,1.5],[-.6,-1],[.6,1],[.6,-1],[-.6,1],[-1.1,0],[1.1,0],[0,-2.3],[0,2.3]]){const x=px-w/2+dx*w,y=py-h/2+dy*h;if(!free(x,y,w,h))continue
       g.fillStyle='rgba(27,24,48,.92)';rr(g,x,y,w,h,8);g.fillStyle='#fff4da';g.textAlign='center';g.textBaseline='middle';lines.forEach((t,i)=>g.fillText(t,x+w/2,y+3+(size+2)*(i+.5)));taken.push([x,y,w,h]);return}}}
    ;(globalThis.mapDrops??=[]).push(`${level} ${me.map(v=>v.toFixed(0))} ${text}`)}
   if(drawnLands.length){
    const byName=new Map();for(const l of drawnLands){if(l.land==='crew'&&!back)continue;const name=placeName(l.land,level),c=l.outline.reduce((s,p)=>[s[0]+p[0]/l.outline.length,s[1]+p[1]/l.outline.length],[0,0]),d=Math.hypot(c[0]-me[0],c[1]-me[1])
     if(!byName.has(name)||d<byName.get(name).d)byName.set(name,{c,d})}
    for(const [name,{c}] of [...byName].sort((a,b)=>a[1].d-b[1].d))label(name,c)}
   else{const seen=new Set();for(const [,q] of [...shown].sort((p,q)=>q[1].b[2]*q[1].b[3]-p[1].b[2]*p[1].b[3])){if(seen.has(q.name))continue;seen.add(q.name);label(q.name,mid(q.b))}}
   const badge=(name,pt,colour='#1b1830')=>{const [px,py]=at(pt),s=26
    for(const [dx,dy] of[[0,0],[16,0],[-16,0],[0,16],[0,-16],[28,0],[-28,0],[0,28],[0,-28]]){const x=px+dx-s/2,y=py+dy-s/2;if(!free(x-2,y-2,s+4,s+4))continue
     g.fillStyle='#fff4da';rr(g,x,y,s,s,6);icon(g,name,x+2,y+2,s-4,colour);taken.push([x,y,s,s]);return}}
   const found=back||level==='B'?[]:finds(P,ctx.D,level),pic={exit:['exit','#14683a'],aid:['firstaid','#14683a'],aed:['aed','#14683a'],help:['help'],returns:['returns'],meet:['meet','#9d1029'],till:['tills'],pram:['pram'],quiet:['quiet','#3a2a70'],seat:['seat']}
   const put=(...kinds)=>{for(const kind of kinds)for(const m of found)if(m.kind===kind)badge(pic[kind][0],[m.x,m.z],pic[kind][1])}
   // the most wanted first: way out, bathrooms, lifts and stairs, care, safety
   put('exit')
   for(const [,q] of shown)if(/Pond|Reed|toilet|washroom|bathroom/i.test(q.name))badge('wc',mid(q.b))
   for(const c of P.cores||[])if(String(c.level)===level&&c.kind==='lift'&&(c.box[0]<-44)===back)badge('lift',mid(c.box))
   for(const i of items)if(level==='B'||(mid(i.b)[0]<-44)===back)badge(i.k==='lift'?'lift':'stairs',mid(i.b))
   put('aid','aed','help')
   for(const [id,q] of shown)if(id==='S1'||id==='DUG')badge('pickup',mid(q.b),'#8d1f2c')
   put('meet','till','returns','quiet','pram')
   for(const w of waters)if((w.x<-44)===back||level==='B')badge('water',[w.x,w.z],'#0d5a78')
   put('seat')
   for(const i of P.icons||[])if(String(i.level)===level)badge(i.icon,[i.x,i.z])
   // you are here: a ring and a wedge pointing the way you are facing, which is up
   g.fillStyle='#ffffff';circ(g,...here,19);g.fillStyle='#d2203c';circ(g,...here,14);g.fillStyle='#ffffff';poly(g,[[here[0],here[1]-11],[here[0]+8,here[1]+8],[here[0],here[1]+4],[here[0]-8,here[1]+8]])
   g.fillStyle='#ffffff';rr(g,hbx,hby,hw,30,15);g.fillStyle='#9d1029';font(g,19);g.textAlign='center';g.textBaseline='middle';g.fillText('YOU ARE HERE',hbx+hw/2,hby+16)
   // head line: floor, and a north needle turned with the plan
   g.fillStyle='#2d2850';rr(g,4,4,124,40,10);rr(g,W-84,4,80,40,10)
   letters(g,`${LEVELS[level]||level}`,66,24,24,112,'#fff4da','#2d2850','#2d2850')
   const na=Math.atan2(U([0,1]),W2([0,1]));arrowAt(g,W-28,24,34,na,'#ffd24a');letters(g,'N',W-64,24,18,28,'#fff4da','#2d2850','#2d2850')})
  const s=spot.s||1
  face(level,e,spot.x,spot.y,spot.z,a,0,MAP_PANEL.y*s,MAP_PANEL.z*s,MAP_PANEL.w*s,MAP_PANEL.h*s)
 })
 return spots.length
}

// ---------- one atlas, a few meshes per level
function pack(){
 const list=[...entries.values()].sort((a,b)=>b.h-a.h),G=8,S=2048,pages=[]
 let x=G,y=G,row=0,page=null
 for(const e of list){
  if(page&&x+e.w+G>S){x=G;y+=row+G;row=0}
  if(!page||y+e.h+G>S){page={list:[],used:0};pages.push(page);x=G;y=G;row=0}
  e.x=x;e.y=y;e.page=pages.length-1;page.list.push(e);x+=e.w+G;row=Math.max(row,e.h);page.used=Math.max(page.used,y+e.h+G)
 }
 for(const p of pages){
  const c=document.createElement('canvas');c.width=S;c.height=2**Math.ceil(Math.log2(p.used));const g=c.getContext('2d')
  for(const e of p.list){
   if(e.bg){g.fillStyle=e.bg;g.fillRect(e.x-G/2,e.y-G/2,e.w+G,e.h+G)}
   g.save();g.translate(e.x,e.y);g.beginPath();g.rect(0,0,e.w,e.h);g.clip();e.draw(g,e.w,e.h);g.restore()
  }
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;p.tex=t;p.h=c.height
  p.mats={lit:Object.assign(new T.MeshBasicMaterial({map:t,alphaTest:.5}),{userData:{safe:true}}),paint:new T.MeshStandardMaterial({map:t,alphaTest:.5,roughness:.6,metalness:.05,polygonOffset:true,polygonOffsetFactor:-2})}
 }
 return pages
}
function merged(list,names){
 const geo=new T.BufferGeometry()
 for(const [n,size] of names){
  const total=list.reduce((s,g)=>s+g.attributes[n].count,0),a=new Float32Array(total*size);let o=0
  for(const g of list){a.set(g.attributes[n].array,o);o+=g.attributes[n].count*size}
  geo.setAttribute(n,new T.BufferAttribute(a,size))
 }
 return geo
}
// Call once, after every sign() and maps(). Returns what it built, for the budget sheet.
// Fills the blank panel a prop carries. p is the panel the prop exports; draw(g,W,H,letters) paints it.
export function board({key,level,x,y,z,ang=0,p,s=[1,1,1],bg='#1b2a3c',px=200,draw}){
 face(level,tex('board|'+key,p.w*px,p.h*px,bg,(g,W,H)=>draw(g,W,H,letters)),x,y,z,ang,p.x*s[0],p.y*s[1],p.z*s[2]-.006,p.w*s[0],p.h*s[1])
}
export function finishSigns(){
 const pages=pack(),buckets=new Map(),put=(level,mat,g)=>{const k=level+'|'+mat;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(g)}
 for(const {level,name,x,y,z,a} of parts){
  const src=geometry(name),m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,a,0)),new T.Vector3(1,1,1))
  for(const kind of['solid','glow'])if(src[kind])put(level,kind,src[kind].clone().applyMatrix4(m))
 }
 for(const {level,e,g,mat} of quads){
  const p=pages[e.page],uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(e.x+uv.getX(i)*e.w)/2048,1-(e.y+(1-uv.getY(i))*e.h)/p.h)
  put(level,mat+':'+e.page,g.toNonIndexed())
 }
 let meshes=0,tris=0
 for(const [k,list] of buckets){
  const [level,mat]=k.split('|'),text=mat.includes(':'),[m,pg]=mat.split(':')
  const geo=merged(list,text?[['position',3],['normal',3],['uv',2]]:[['position',3],['normal',3],['color',3]])
  const mesh=new T.Mesh(geo,text?pages[+pg].mats[m]:m==='glow'?K.lit:K.solid);mesh.name='signs_'+mat
  ctx.group('props'+level).add(mesh);meshes++;tris+=geo.attributes.position.count/3
 }
 const out={pages:pages.length,sizes:pages.map(p=>'2048x'+p.h),meshes,tris,signs:parts.length,issues:[...new Set(signIssues)]}
 entries.clear();quads.length=0;parts.length=0
 return out
}

// ---------- review sheet. Each kind has its own patch of ground, seen from the distance it is read at.
export const ownFloor=false
export function sheet(){
 const K6=['tide','pipe','market','clock','paper','cloud'],NAMES={tide:'Tide Court',star:'Star Post',pipe:'Goo Sluice',dig:'Fossil Dig',yard:'Skiff Works',market:'Sky Canteen',clock:'Clock Garden',collect:'Figure Vault',midway:'The Midway',paper:'Print Shop',cloud:'Cloud Room',orchard:'High Orchard',crew:'Crew Rest',under:'Laundry'}
 // shops: two columns of seven, at z=0
 Object.keys(LANDS).forEach((k,i)=>sign({kind:'shop',land:k,level:'0',x:i<7?-3.3:3.3,y:1.1+(i%7)*1.55,z:0,text:NAMES[k]}))
 sign({kind:'shop',land:'star',level:'0',x:11,y:5,z:0,text:'Star Post',sub:'Tickets and pickup',w:6})
 sign({kind:'shop',land:'midway',level:'0',x:11,y:3,z:0,text:'Games',w:2.4})
 // blades at x=30, hangs at x=50
 const ic=['water',null,'cafe',null,'show','quiet']
 K6.forEach((k,i)=>{sign({kind:'blade',land:k,level:'0',x:28+i*1.25,z:0,text:['Water','Sluice','Cafe','Clocks','Shows','Rest'][i],icon:ic[i]||undefined,ang:PI/2})
  sign({kind:'hang',land:k,level:'0',x:48+(i%3)*3.6,y:i<3?3.9:2.2,z:0,lines:[{text:'Bathrooms',arrow:-PI/2,icon:'wc'},{text:NAMES[k],arrow:0},{text:'Lifts',arrow:PI/2,icon:'lift'}]})})
 // doors at x=70, with exits above
 ICONS.forEach((n,i)=>{const words={wc:'Bathrooms',lift:'Lift',stairs:'Stairs',firstaid:'First aid',quiet:'Quiet room',lost:'Lost children',water:'Water',crew:'Crew only',noentry:'No entry',extinguisher:'Fire point',aed:'AED',access:'Access',check:'Open',cross:'Closed'}
  sign({kind:'door',land:Object.keys(LANDS)[i%14],level:'0',x:67.9+(i%6)*.86,y:2.55-Math.floor(i/6)*.34,z:0,icon:n,text:words[n]||n[0].toUpperCase()+n.slice(1)})})
 ;[0,PI/2,-PI/2].forEach((a,i)=>sign({kind:'exit',level:'0',x:68.6+i*1.6,y:3.05,z:0,arrow:a}))
 // lobby numbers at x=90, times boards and tills
 ;['B','0','1','2','1','2'].forEach((n,i)=>sign({kind:'level',land:['under','star','clock','paper','market','cloud'][i],level:'0',text:n,x:87.5+i*2,y:1.9,z:0}))
 const rows=[['10:30','Grin Theatre','Ground'],['11:00','Cast Parade','Loop'],['11:45','Tide train','Station'],['12:30','Crystal Choir','Attic'],['13:15','Night lagoon','Station']]
 K6.forEach((k,i)=>sign({kind:'times',land:k,level:'0',x:110+(i%3)*2.2,y:i<3?2.9:1.4,z:0,text:i&1?'Train times':'Shows today',rows}))
 K6.forEach((k,i)=>{sign({kind:'till',land:k,level:'0',x:130+i*.9,z:0,n:i+1,open:i%3!==1})
  sign({kind:'price',land:k,level:'0',x:140+i*.24,y:1,z:0,text:['4.50','12','7.25','30','2','18.90'][i],sub:['Kite','Puzzle','Tin boat','Lantern','Sticker','Plush'][i]})})
 Object.keys(LANDS).forEach((k,i)=>sign({kind:'banner',land:k,level:'0',x:150+(i%7)*1.3,y:i<7?4.3:1.6,z:0}))
 K6.forEach((k,i)=>sign({kind:'floor',land:k,level:'0',x:170+(i%2)*5,z:Math.floor(i/2)*1.6,text:['Tide Walk','Dock 3','Market Lane','Clock Walk','Paper Lane','7'][i]}))
 // map boards: rooms only on the Station floor, a mocked land plan on the Loop
 // lv, where it stands on the sheet, and where on the plan its reader is
 const boards=[['0',190,0,'tide',0,0,6],['0',192.4,0,'pipe',PI/2,20,30],['1',194.8,0,'market',0,0,10],['1',197.2,0,'clock',PI,0,44]]
 for(const [lv,x,z,k] of boards)K.place('map_'+k,lv,x,0,z,0)
 K.finishProps()
 const spots=lv=>boards.filter(q=>q[0]===lv).map(([,x,z,,a,px,pz])=>({x,y:0,z,ang:0,px,pz,heading:a}))
 maps('0',{spots:spots('0')})
 const mock=[['market',[-36,0],[20,13]],['clock',[-36,38],[12,15]],['midway',[24,22],[17,15]],['tide',[-16,14],[32,30]],['collect',[3,46],[14,12]],['paper',[24,39],[14,14]]].map(([l,[x,z],[w,d]])=>({land:l,level:'1',outline:[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]}))
 maps('1',{spots:spots('1'),plan:{rooms:ctx.D.rooms,lands:mock}})
 window.signReport=finishSigns()
}
