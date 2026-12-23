// The front cliff above the top floor. A row of small lit rooms (two thirds size, so the store reads a floor
// taller from the walk) and, on the west side, a railed ledge path with a lookout over the front walk.
// Guests are drawn small up there for the same reason. Walking mode reaches it by the west stair tower (play/sim/stroll.mjs).
import {define,place,PI,sin,cos,mix} from '../core/prop-kit.mjs'
import {hero} from '../core/hero-models.mjs'
import {crowd} from '../people/travellers.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
import {board} from '../style/signage.mjs'

const FACE=-2.6, SILL=17.95, DECK=20.15, BACK='#2a1a47', WOOD='#c9885a', RAIL='#35215a', GILT='#f0bd55'

// one tiny room: warm back wall, jambs and lintel standing proud of the rock, a table, a lamp, a curtain
define('cliff_room',b=>{
 b.box(.86,1.02,.05,0,.57,-.05,{c:'#ffcf7a',glow:true})
 for(const s of [-1,1])b.box(.13,1.16,.34,s*.49,.58,-.17,{c:OUT.stone2})
 b.box(1.24,.12,.44,0,.02,-.22,{c:OUT.stone})
 b.box(1.18,.16,.4,0,1.22,-.2,{c:OUT.stone}); b.box(.66,.13,.36,0,1.36,-.18,{c:OUT.stone2})
 b.box(.04,1.02,.03,0,.57,-.12,{c:BACK}); b.box(.86,.04,.03,0,.82,-.12,{c:BACK})
 b.box(.34,.05,.12,.2,.34,-.12,{c:BACK}); b.box(.05,.26,.05,.2,.21,-.12,{c:BACK}); b.ball(.075,.2,.44,-.13,{c:'#fff6d0',glow:true,detail:0})
 b.box(.17,.62,.04,-.34,.78,-.11,{c:'#c9486a'})
},{ground:false})

const rooms=()=>{for(const [x0,x1] of [[-37,-13.8],[14,37.6]]){const n=Math.round((x1-x0)/2.9)
  for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;place('cliff_room','out',x,SILL+(i%3===1?.12:0),FACE,0,1)}}}

function ledge(b){
 const X0=-38,X1=-16.4,n=18,w=(X1-X0)/n
 for(let i=0;i<n;i++){const x=X0+w*(i+.5),c=i%3===0?OUT.stone:i%3===1?OUT.stone2:mix(OUT.stone,OUT.sand,.4)
   b.box(w-.04,.2,1.5,x,DECK-.1,FACE-.62,{c})
   b.box(w-.04,.07,.07,x,DECK-.02,FACE-1.39,{c:GILT})
   if(i%2===0){b.box(.18,.5,.5,x,DECK-.44,FACE-.2,{c:RAIL}); b.bar([[x,DECK-.66,FACE-.05],[x,DECK-.22,FACE-1.0]],.07,{c:RAIL,n:4,smooth:false})}
 }
 // the lookout: a half round that stands out over the walk, a roof on two posts and a seat under it
 const cx=-14.6,cz=FACE-.1,R=2.2,N=10,at=(i,r,y)=>{const a=-PI/2+PI*i/N;return[cx+sin(a)*r,y,cz-cos(a)*r]}
 for(let i=0;i<N;i++){const A=at(i,R,DECK),B=at(i+1,R,DECK),O=[cx,DECK,cz]
   b.tri(O,A,B,{c:i%2?OUT.cream:OUT.stone});b.tri(O,B,A,{c:i%2?OUT.cream:OUT.stone})
   const a=at(i,R,DECK-.24),d=at(i+1,R,DECK-.24);b.tri(A,a,d,{c:RAIL});b.tri(A,d,B,{c:RAIL})
   b.tri([cx,DECK-1.5,FACE],d,a,{c:'#432a66'})}
 const post=p=>{b.cyl(.04,.95,p[0],DECK+.47,p[2],{c:RAIL,n:5});b.ball(.075,p[0],DECK+.98,p[2],{c:GILT,detail:0})}
 const line=pts=>{for(const h of [.5,.92])b.bar(pts.map(p=>[p[0],DECK+h,p[2]]),.035,{c:h>.6?GILT:RAIL,n:4,smooth:false})}
 const run=[];for(let x=X0;x<=X1+.01;x+=1.35)run.push([x,0,FACE-1.3]);run.forEach(post);line(run)
 const bow=[[X1,0,FACE-1.3]];for(let i=1;i<=N;i++){const p=at(i>N-1?N:i,R-.08,0);if(p[0]>X1+.2||p[2]<FACE-1.3)bow.push(p)}
 bow.slice(1).forEach(post);line(bow)
 // seat and roof
 b.box(1.7,.09,.42,cx,DECK+.36,FACE-.36,{c:WOOD});b.box(1.7,.36,.07,cx,DECK+.64,FACE-.12,{c:WOOD})
 for(const s of [-1,1]){b.box(.09,.34,.36,cx+s*.7,DECK+.17,FACE-.34,{c:RAIL});b.cyl(.06,1.9,cx+s*1.35,DECK+.95,FACE-.3,{c:RAIL,n:6})}
 const top=[cx,DECK+2.75,FACE-.7],M=8,eave=i=>{const a=PI*2*i/M;return[cx+sin(a)*1.9,DECK+1.9,FACE-.7+cos(a)*1.25]}
 for(let i=0;i<M;i++){const A=eave(i),B=eave(i+1),c=i%2?'#f7e3b8':'#1f8f86';b.tri(top,A,B,{c});b.tri(top,B,A,{c});b.ball(.07,A[0],A[1]-.04,A[2],{c:'#ffdf9a',glow:true,detail:0})}
 b.ball(.14,top[0],top[1]+.08,top[2],{c:GILT,gem:true})
 // where the path comes out of the mountain: a lit arch at the far end
 const ex=X0-.2
 for(const s of [-1,1])b.box(.34,1.8,.55,ex+s*.78,DECK+.9,FACE-.15,{c:OUT.stone2})
 b.box(2.1,.34,.62,ex,DECK+1.93,FACE-.18,{c:OUT.stone});b.box(1.25,1.7,.06,ex,DECK+.85,FACE-.02,{c:'#160d28'})
 b.ball(.16,ex,DECK+1.55,FACE-.42,{c:'#ffd257',glow:true,detail:0})
 for(let x=X0+3.4;x<X1;x+=6.2){b.cyl(.035,1.5,x,DECK+.75,FACE-.1,{c:RAIL,n:5});b.ball(.12,x,DECK+1.55,FACE-.14,{c:'#ffdf9a',glow:true,detail:0})}
}

export function buildCliffRooms(){
 rooms()
 hero('Cliff walk','Site',ledge,false)
 hero('Cliff walk · steps','Site',steps,false)
 const S=(x,z,ang,pose='stand',age='adult')=>({x,z,ang,pose,age,s:.74})
 // all stand at the rail and look out, so the way along stays clear
 crowd('0',DECK,[S(-15.3,FACE-1.75,0,'look'),S(-14.6,FACE-1.8,.15,'look','child'),S(-19.5,FACE-1.14,0,'look'),
   S(-20.4,FACE-1.14,.2,'look','child'),S(-25.6,FACE-1.14,0,'look'),S(-30.2,FACE-1.14,-.3,'wave'),S(-34.5,FACE-1.14,0,'look')],931)
 // the choice is made at the stair doors, so the word is there; and once more at the foot of the open steps
 for(const [level,x,y,z,ang] of [['0',-35.95,0,9.3,PI],['1',-35.95,6,9.3,PI],['2',-35.95,12,9.3,PI],['roof',-40.17,15.1,7.1,-PI/2]])
   board({key:'cliffway',level,x,y,z,ang,p:{x:0,y:y>13&&level==='roof'?2.45:.55,w:1.1,h:.62,z:0},bg:'#fff3d6',px:220,draw:(g,W,H)=>{
     g.fillStyle='#2a1a47';g.textAlign='center';g.textBaseline='middle'
     for(const [t,v,k] of [['Cliff walk: steps only',.2,.2],['On wheels, see the lake and',.56,.13],['wheel from the Rail express',.76,.13]]){g.font=`700 ${H*k}px Inter, Arial, sans-serif`;g.fillText(t,W/2,H*v,W*.94)}}})
}

// The last flight, open to the air: out of the west stair tower and up to the deck. The walk carries it (play/sim/stroll.mjs).
function steps(b){
 const X=-40.9,Z0=6.4,Z1=FACE-.6,Y0=15.1,n=26,rise=(DECK-Y0)/n,run=(Z0-Z1)/n
 for(let i=0;i<n;i++){const z=Z0-run*(i+.5),y=Y0+rise*(i+1)
   b.box(1.5,.16,run+.03,X,y-.08,z,{c:i%2?OUT.stone:OUT.stone2});b.box(1.3,rise+.34,run,X+.1,y-.3-rise/2,z,{c:'#4a3866'})}
 b.box(3.9,.2,1.75,X+1.2,DECK-.1,Z1-.33,{c:OUT.stone})
 // a landing with a lit door at the foot, and brackets back to the wall, so nothing hangs in the air
 b.box(1.7,.22,1.5,X+.05,Y0-.11,Z0+.7,{c:OUT.stone});b.box(.12,2.1,1.0,-40.1,Y0+1.05,Z0+.7,{c:'#2a1c46'});b.box(.06,1.7,.7,-40.19,Y0+.87,Z0+.7,{c:'#ffc86a',glow:true})
 for(const [x,z] of [[X-.55,Z0+1.4],[X-.55,Z0]])b.cyl(.035,.95,x,Y0+.47,z,{c:RAIL,n:5})
 b.bar([[X-.55,Y0+.95,Z0+1.4],[X-.55,Y0+.95,Z0]],.04,{c:GILT,n:4,smooth:false})
 b.bar([[X-.4,Y0-.2,Z0+.7],[-40.1,Y0-1.3,Z0+.7]],.09,{c:'#4a3866',n:4,seg:1,smooth:false})
 for(let i=2;i<n;i+=4){const z=Z0-run*i,y=Y0+rise*i;b.bar([[X-.3,y-.5,z],[-40.1,y-1.7,z]],.09,{c:'#4a3866',n:4,seg:1,smooth:false})}
 const x=X-.74,rail=[[x,Y0+.95,Z0],[x,DECK+.95,Z1],[x,DECK+.95,Z1-1.2],[X+3,DECK+.95,Z1-1.2]]
 b.bar(rail,.04,{c:GILT,n:4,smooth:false});b.bar([[X+.72,Y0+.95,Z0],[X+.72,DECK+.95,Z1]],.04,{c:GILT,n:4,smooth:false})
 for(let i=0;i<=n;i+=4){const z=Z0-run*i,y=Y0+rise*i;for(const u of [x,X+.72])b.cyl(.035,.95,u,y+.47,z,{c:RAIL,n:5})}
 for(const p of [[x,Z1-1.2],[X+.9,Z1-1.2],[X+2.9,Z1-1.2]])b.cyl(.035,.95,p[0],DECK+.47,p[1],{c:RAIL,n:5})
 // the thing to find: three speckled eggs in the arch corner, and one already looking out
 for(const [u,w,c] of [[0,0,'#9fe3ee'],[.17,.07,'#f7e3b8'],[.05,.17,'#ff9ab8']])b.ball(.09,-36.75+u,DECK+.1,-2.75+w,{c,detail:1,s:[1,1.35,1]})
 b.ring(.22,.045,-36.67,DECK+.03,-2.67,{c:'#8a5a44',rx:PI/2,n:10,m:4})
 b.bar([[-36.58,DECK+.12,-2.75],[-36.53,DECK+.34,-2.8]],.018,{c:'#86c95d',n:4,seg:1,smooth:false});b.ball(.055,-36.53,DECK+.37,-2.8,{c:'#86c95d',detail:1});b.ball(.022,-36.53,DECK+.38,-2.85,{c:'#160d28',detail:0})

}
export {buildCliffRooms as shelfwalk} // forward
