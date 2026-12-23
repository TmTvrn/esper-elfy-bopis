// Plant gallery: the works under the Goo Sluice, behind a long shop window on Tide Way. Teal goo, amber goo and clean
// spring water stand in three lit tanks. Pumps, valves and a catwalk between them show how the stuff gets upstairs.
import * as T from 'three'
import {ctx,V} from '../../core/scene-context.mjs'
import {fit} from '../../style/walls.mjs'
import {mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {every} from '../../core/clock.mjs'
import {board} from '../../style/signage.mjs'
import {liquid,ring} from '../../render/water.mjs'
const NAVY='#2b3558',INK='#1b1a2a',SLATE='#4b5a66',PALE='#b9c7bd',AMBER='#ffb845',POP='#ff7583',STEEL='#aeb8c4',STEEL2='#6d7a88',WARM='#ffe4a6'
export const TANKS=[[-33.4,'#1fd6c4','#0b6f78','#a6fff2'],[-23.2,'#ff9f2e','#a34a12','#ffe39a'],[-13.4,'#56b8ff','#1f5aa8','#d4f3ff']]
const pipe=(b,pts,r,c)=>{b.bar(pts,r,{c,n:7,smooth:false});for(const p of pts.slice(1,-1))b.ball(r*1.3,...p,{c:mix(c,INK,.25),detail:0})}
const valve=(b,x,y,z,r,c)=>{b.ring(r,r*.16,x,y,z,{c,n:12});for(let i=0;i<3;i++)b.box(r*.12,r*1.9,.04,x,y,z,{c,rz:i*PI/3});b.cyl(.05,.2,x,y,z+.1,{c:STEEL,rx:PI/2,n:6})}
const gauge=(b,x,y,z,r,t)=>{b.cyl(r,.07,x,y,z,{c:'#e9d9b4',rx:PI/2,n:12});b.cyl(r*.82,.075,x,y,z-.005,{c:INK,rx:PI/2,n:12});b.box(r*.09,r*.7,.02,x+sin(t)*r*.3,y+cos(t)*r*.3,z-.05,{c:POP,rz:-t});for(let i=-2;i<=2;i++)b.box(.02,.05,.01,x+sin(i*.5)*r*.62,y+cos(i*.5)*r*.62,z-.045,{c:WARM,glow:true})}
// A standing column of the same liquid the land above wears, slowly turning, with its surface on top.
function stand(level,tone,x,z,y,R=2.07,y0=.62,y1=2.9){
 const n=28,p=[],q=[],e=[],s=[],m=5
 const at=(k,j)=>{const a=k*tau/n,h=j/m;p.push(x+R*cos(a),y+y0+(y1-y0)*h,-(z+R*sin(a)));q.push(a*R*1.0,h*(y1-y0));e.push(h>.9?.8:.12+.25*h);s.push(.28)}
 for(let k=0;k<n;k++)for(let j=0;j<m;j++)for(const [a,b] of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])at(k+a,j+b)
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('uv',new T.Float32BufferAttribute(q,2));G.setAttribute('edge',new T.Float32BufferAttribute(e,1));G.setAttribute('speed',new T.Float32BufferAttribute(s,1));G.computeVertexNormals()
 const w=new T.Mesh(G,liquid(tone));w.name='water';w.userData.plan=true;ctx.group('water'+level).add(w)
 ring({level,y:y+y1,at:[x,z],r0:0,r1:R,speed:.35,tone,foam:.4})
}
export function plantGallery({level='B',y=0}){
 // origin at x -23, z 18: x runs -15..15, z back to 10
 const O=-23
 fit('pg|shell',b=>{
   const W=30,D=10,H=3.86
   b.box(W,.05,D,0,.03,D/2,{c:'#3a4757'});for(let i=0;i<20;i++)b.box(.05,.01,D-1,-14.2+i*1.5,.06,D/2,{c:INK})
   for(const z of[1.35,1.6])b.box(W,.012,.09,0,.065,z,{c:'#ffc93f'})
   b.box(W,H,.2,0,H/2,D-.1,{c:[NAVY,'#4a6478']});for(const s of[-1,1])b.box(.2,H,D,s*(W/2-.1),H/2,D/2,{c:[NAVY,'#4a6478']})
   b.box(W,.5,.3,0,.25,D-.3,{c:INK});b.box(W,.12,.24,0,1.1,D-.26,{c:'#4cd6c5'})
   b.box(W,.16,D,0,H+.1,D/2,{c:'#26323f'});for(let i=0;i<11;i++)b.box(.24,.3,D,-14.5+i*2.9,H-.12,D/2,{c:SLATE})
   // window wall: low plinth, coral frame, a pointed head every bay. Two bays are open so crew walk in.
   for(let i=0;i<=12;i++){const x=-W/2+i*2.5;b.box(.24,H,.34,x,H/2,.18,{c:[INK,NAVY],bevel:.03});b.box(.1,H-.5,.06,x,H/2,-.02,{c:AMBER})}
   b.box(W,.55,.34,0,H-.24,.18,{c:NAVY});b.box(W,.07,.08,0,H-.55,-.02,{c:AMBER});b.box(W-.4,.04,.1,0,H-.6,.4,{c:WARM,glow:true})
   for(let i=0;i<12;i++){const x=-W/2+i*2.5+1.25;if(i===3||i===9)continue
     b.box(2.26,.62,.3,x,.31,.18,{c:['#23404f','#2f6b74']});b.box(2.3,.08,.4,x,.66,.16,{c:AMBER});b.box(1.6,.2,.03,x,.36,.01,{c:'#4cd6c5'})
     for(const [u,w] of[[-.55,.1],[-.32,.22]])b.slab([[-w/2-.5,-1.2],[w/2-.5,-1.2],[w/2+.5,1.2],[-w/2+.5,1.2]],.01,x+u,2.0,.2,{c:'#c8f4f2',glass:true})
     for(const s of[-1,1])b.box(1.25,.06,.05,x+s*.55,2.98,.14,{c:AMBER,rz:-s*.42})}
 },'under',level,O,y,18,0,false)
 TANKS.forEach(([x,c,deep,hot],i)=>fit('pg|tank'+i,b=>{
   const R=2.25
   b.lathe([[R+.5,0],[R+.5,.3],[R+.2,.46],[R+.12,.62]],0,0,0,{c:[INK,SLATE],n:8});b.cyl(R+.3,.08,0,.5,0,{c:AMBER,n:16})
   // the liquid itself is the light
   b.cyl(.5,2.2,0,1.7,0,{c:[mix(deep,INK,.35),deep],glow:true,n:10})
   for(let k=0;k<14;k++){const a=k*2.4,r=R-.12;b.ball(.08+.06*(k%3),r*cos(a),.9+(k*.37)%1.8,r*sin(a),{c:hot,glow:true,detail:0})}
   for(const h of[.66,1.95,3.2])b.ring(R+.02,.07,0,h,0,{c:h===1.95?STEEL:AMBER,rx:PI/2,n:16,m:4})
   for(let k=0;k<8;k++){const a=k*PI/4+PI/8;b.box(.12,2.6,.12,(R+.06)*cos(a),1.92,(R+.06)*sin(a),{c:STEEL2,ry:a})}
   b.lathe([[R+.12,0],[R-.1,.22],[.7,.42],[.5,.62]],0,3.24,0,{c:[SLATE,STEEL],n:12})
   b.at(0,0,-(R+.32),0,()=>{b.box(1.1,.62,.08,0,.98,0,{c:INK,bevel:.03});gauge(b,-.28,1.0,-.06,.2,[.5,-.7,.1][i]);b.box(.42,.3,.03,.28,1.02,-.05,{c:mix(c,INK,.15),glow:true})})
 },'under',level,x,y,22.7,0,false))
 TANKS.forEach(([x],i)=>stand(level,['goo','amber','spring'][i],x,22.7,y))
 fit('pg|works',b=>{
   // pumps on yellow-edged plinths, in the two gaps
   for(const [u,c] of[[-5.3,'#1fd6c4'],[4.7,'#ff9f2e']])b.at(u,0,4.4,0,()=>{
     b.box(2.4,.3,1.5,0,.15,0,{c:SLATE,bevel:.05});b.box(2.5,.06,1.6,0,.3,0,{c:'#ffc93f'})
     b.cyl(.5,1.2,-.35,.95,0,{c:[NAVY,'#4f7f93'],rz:PI/2,n:10});for(let k=0;k<4;k++)b.cyl(.55,.05,-.75+k*.28,.95,0,{c:INK,rz:PI/2,n:10})
     b.lathe([[.62,0],[.7,.2],[.5,.42],[.2,.5]],.75,.95,0,{c:[mix(c,INK,.3),c],n:10,rz:-PI/2});b.cyl(.28,.3,.95,1.4,0,{c:STEEL,n:8})
     pipe(b,[[.95,1.5,0],[.95,2.9,0],[.95,2.9,2.6],[.95,3.5,2.6]],.16,c);valve(b,.95,2.0,-.26,.24,POP);b.ball(.09,-.9,1.62,0,{c:'#7dff9a',glow:true,detail:0})})
   // colour pipes run the length of the ceiling and drop into each tank
   for(const [z,h,c] of[[7.9,3.42,'#1fd6c4'],[8.35,3.42,'#ff9f2e'],[8.8,3.42,'#56b8ff']])b.cyl(.13,29.4,0,h,z,{c,rz:PI/2,n:7})
   TANKS.forEach(([x,c],i)=>pipe(b,[[x+23,3.3,4.7],[x+23,3.42,7.9+i*.45]],.14,c))
   // catwalk with a ladder
   b.box(26,.08,1.2,0,2.5,8.5,{c:'#a85a22'});b.box(25.8,.04,1.1,0,2.56,8.5,{c:STEEL2});for(let k=0;k<14;k++){const u=-13+k*2;b.box(.06,.9,.06,u,3.0,7.92,{c:AMBER});b.box(.1,2.45,.1,u,1.22,9.0,{c:SLATE})}
   // its belly: a rib and four rivets every metre and a half, a lamp between them, warning blocks along the edge
   for(let k=0;k<=16;k++){const u=-12.9+k*1.61;b.box(.13,.11,1.2,u,2.41,8.5,{c:['#7a3f18',AMBER]});for(let j=0;j<3;j++)b.box(.05,.04,.05,u,2.345,8.08+j*.42,{c:POP});if(k<16){b.cyl(.13,.05,u+.8,2.44,8.5,{c:'#ffe4a6',glow:true,n:8})}}
   for(let k=0;k<13;k++)b.box(1,.13,.02,-12+k*2,2.5,7.885,{c:POP})
   for(const h of[3.0,3.45])b.box(26,.05,.05,0,h,7.92,{c:AMBER})
   for(const s of[-.26,.26])b.box(.06,2.6,.06,9.6+s,1.3,7.7,{c:AMBER,rx:.1});for(let k=0;k<8;k++)b.box(.5,.04,.05,9.6,.25+k*.29,7.82-k*.028,{c:STEEL})
   // valve wall: the job. Eight wheels, eight dials, one flashing.
   b.box(7,1.5,.1,-1,1.3,9.7,{c:INK,bevel:.03});for(let k=0;k<8;k++){const u=-4+k*.86;valve(b,u,.95,9.5,.26,[POP,'#4cd6c5',AMBER][k%3]);gauge(b,u,1.65,9.58,.2,-.8+k*.23)}
 },'under',level,O,y,18,0,false)
 for(const u of[-6,6])for(const a of[PI/2,-PI/2])board({key:'pgbelly',level,x:O+u,y,z:26.5,ang:a,p:{x:0,y:2.32,w:1.0,h:.2,z:-.02},bg:'#ffd54a',px:220,draw:(g,W,H)=>{g.fillStyle='#1c1826';g.font=`900 ${H*.62}px Inter, Arial, sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('2.2 m · antennae down',W/2,H*.54)}})
 // slow bubbles rising in all three tanks
 const n=42,im=new T.InstancedMesh(new T.OctahedronGeometry(.07,0),new T.MeshBasicMaterial(),n),o=new T.Object3D(),col=new T.Color()
 for(let i=0;i<n;i++)im.setColorAt(i,col.set(TANKS[i%3][3]))
 every(t=>{for(let i=0;i<n;i++){const [x]=TANKS[i%3],a=i*2.399,r=2.12,h=((i*.618+t*(.05+.02*(i%4)))%1)*2.1+.78,s=.6+(i%5)*.22
   o.position.copy(V(x+r*cos(a+.2*sin(t*.4+i)),y+h,22.7+r*sin(a+.2*sin(t*.4+i))));o.scale.setScalar(s);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.instanceMatrix.needsUpdate=true})(0)
 im.frustumCulled=false;ctx.group('wallsB').add(im)
}
