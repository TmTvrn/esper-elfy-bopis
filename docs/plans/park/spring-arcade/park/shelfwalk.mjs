// The front cliff above the top floor. A row of small lit rooms (two thirds size, so the store reads a floor
// taller from the walk) and, on the west side, a railed ledge path with a lookout over the front walk.
// Guests are drawn small up there for the same reason. It reads as walkable; no floor plan reaches it.
import {define,place,PI,sin,cos,mix} from './kit.mjs'
import {hero} from './loop-kit.mjs'
import {crowd} from './people.mjs'
import {OUT} from './props-out.mjs'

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

export function shelfwalk(){
 rooms()
 hero('Cliff walk','Site',ledge,false)
 const S=(x,z,ang,pose='stand',age='adult')=>({x,z,ang,pose,age,s:.74})
 // over the walk they face south; along the ledge they stroll east or west
 crowd('0',DECK,[S(-15.3,FACE-1.75,0,'look'),S(-14.6,FACE-1.8,.15,'look','child'),S(-13.3,FACE-1.3,-.5,'wave'),
   S(-19.5,FACE-.75,PI/2,'walk1'),S(-20.4,FACE-.7,PI/2,'walk2','child'),S(-25.6,FACE-1,0,'look'),
   S(-30.2,FACE-.7,-PI/2,'walk2'),S(-34.5,FACE-.8,PI/2,'carry')],931)
}
