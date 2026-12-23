// The dispatch clerks of Star Post and the small goods beside them.
import {face,amber,shine,GOLD,compass,PI,bronze,CREAM,teal,INK,turn} from './star-post-shapes.mjs'
import {cos,sin} from '../../core/scene-context.mjs'

// Small postal automata on belt-mounted swivel bases. The north-facing
// side of each mast stays clear of the terminal behind it. At five, the
// receipt points toward the parcel carrier in visitors.mjs (-25, 8).
export function dispatchClerk(b,x,k,{patch,offset,rings,pebble,cord,stitch,expression}){
 const navy='#0d2852',azure='#175680',ice='#bafff4',rose='#fb3583'
 const [skin,light,low,fin,edge]=[
   ['#68e3dc',ice,'#219797',rose,'#ff8047'],
   ['#ffda32','#fff4a1','#ed8133','#8b41cb','#ff74e8'],
   ['#9a97fb','#dedcff','#5857ba','#4b64bf','#93b7ff'],
   ['#ff644f','#ffbe7a','#d33362','#aa226b','#ffa473']][k]
 const r=[.237,.243,.277,.222][k],h=[1.831,1.88,1.856,1.807][k]
 const body=face(x+[.165,-.065,.023,.04][k],0,5.753,[-3.28,-2.62,-3.02,-2.37][k])
 const tilt=[-.155,.145,-.064,.202][k],dip=[.23,.065,.135,.21][k]
 const H=(u,v,t=0)=>body(u*cos(tilt)-v*sin(tilt),h+u*sin(tilt)+v*cos(tilt)-dip*t,t+v*dip)
 rings(body,[[1.211,.123,.131],[1.251,.144,.14,amber],[1.276,.136,.128,shine],
   [1.315,.133,.12,navy],[h-.311,r,.137,azure],[h-.275,r*.98,.139,navy],
   [h-.225,.122,.103,azure],[h-.197,.112,.112,GOLD]],8)
 rings(H,[[-.226,0,0],[-.175,.161,.153,low],[-.096,r*.944,.201,skin],
   [.042,r,.212,skin],[.144,r*.8,.185,light],[.186,0,0,light]],12)
 expression(H,r,.207,.211)
 const hat=(u,v,d=0)=>H(u,v+.157-.1*u,d-.022)
 rings(hat,[[-.031,0,0],[-.027,.235,.208,navy,.066],[-.01,.235,.21,shine,.065],
   [0,.195,.187,navy],[.022,.202,.183,GOLD],[.113,.245,.199,azure,-.036],
   [.124,.236,.189,'#72bcd2',-.035],[.124,0,0,navy]],10)
 compass(b,offset(hat,0,.071,.18),.061,.064,.021)
 for(const s of [-1,1]){
   const flap=body(s*.135,h-.252,.111)
   b.tri(flap,body(s*.169,h-.306,.116),body(0,h-.453,.158),GOLD,1.41,.63,1.23)
   b.tri(flap,body(s*.047,h-.285,.12),body(0,h-.439,.161),azure)
   const fan=(i,d=0)=>H(s*(r*.8+.163*sin(.64+i*.47)),.006+(i-1.45)*[.103,.083,.032,.09][k],-.087-.02*(i%2)+d)
   for(let j=0;j<4;j++){
     const root=H(s*.16,-.049,.012),tip=fan(j+.5,.054)
     b.tri(root,fan(j),tip,j%2?fin:edge,.46,.81,1.36)
     b.tri(root,tip,fan(j+1),fin,.54,1.51,1)
     stitch(fan(j),tip,.005,shine)
   }
   if(k===2){
     const feeler=Array.from({length:10},(_,j)=>{const a=j*.59,r=.12-.007*j
       return [H(s*(.22+r*sin(a)),.252-r*cos(a),-.037+j*.019),.017-j*.0009]})
     cord(feeler,'#ff8841',5)
     pebble(H,s*.175,.231,.132,.034,.036,.032,GOLD,5)
   }
   if(k===3){
     const lens=Array.from({length:13},(_,j)=>[H(.094*s+.091*cos(j*PI/6),.087*sin(j*PI/6),.234-s*.026*cos(j*PI/6)),.011])
     cord(lens,shine,4)
     stitch(H(s*.181,0,.208),H(s*.231,.006,.022),.01,GOLD)
   }
   const hand=body(...[
     [[-.178,1.39,.251],[.087,1.568,.235]],
     [[-.25,1.305,.194],[.243,1.503,.275]],
     [[-.186,1.335,.141],[.191,1.515,.352]],
     [[-.142,1.439,.242],[.149,1.452,.223]]
   ][k][s>0?1:0])
   const elbow=body(.246*s,h-.484,.058)
   const m=f=>elbow.map((v,j)=>v+(hand[j]-v)*f)
   cord([[body(.158*s,h-.31,.034),.083],[elbow,.076],[m(.52),.067,azure],
     [m(.61),.071,shine],[m(.8),.067,GOLD],[hand,.047,skin]],navy,6)
   const origin=body(0,0),grip=(u,v,d=0)=>body(u,v,d).map((t,j)=>t-origin[j]+hand[j])
   pebble(grip,0,0,0,.057,.05,.052,skin,6,light)
   for(let i=0;i<3;i++)pebble(grip,-s*.023,.032-i*.03,.038,.047,.018,.022,skin,5,light)
 }
 if(!k){
   // The clerk is stamping the folded top before the bag comes off the belt.
   const bag=offset(body,-.048,1.219,.227)
   for(const s of [-1,1]){
     b.quad(bag(-.139,0,s*.116),bag(.139,0,s*.116),bag(.124,.261,s*.031),bag(-.124,.261,s*.031),'#ffbd80',.61,.89,1.34,1.15)
     b.quad(bag(s*.139,0,-.116),bag(s*.139,0,.116),bag(s*.124,.261,.031),bag(s*.124,.261,-.031),'#b45f3a')
   }
   compass(b,(u,v,t)=>bag(u,.121+v,.082-v*.322+t),.09,.097,.014)
   rings(offset(body,.044,1.475,.254),[[0,.081],[.021,.087,bronze],[.039,.08,GOLD],[.054,.029,bronze],[.118,.023,bronze],[.136,.05,amber],[.143,0,shine]].map(([y,r,c])=>[y,r,r,c]),8)
 }else if(k===1){
   const reader=(u,v,t=0)=>body(.233+u,1.595+v-.19*t,.303+t+.19*v)
   rings(reader,[[-.118,.041,.04],[0,.044,.039,navy],[.024,.092,.071,rose],[.081,.091,.077,navy],[.112,0,0,azure]],6)
   patch(offset(reader,0,.056,.078),.073,.038,bronze)
   patch(offset(reader,0,.056,.08),.06,.024,'#ff255f')
   patch(offset(reader,0,.056,.083),.056,.006,CREAM)
 }else if(k===2){
   const path=[[.327,1.535],[.393,1.598],[.462,1.609],[.518,1.576],[.558,1.469],[.546,1.39]]
   const p=(j,s)=>body(.19+s*.073,path[j][1],path[j][0])
   for(let i=1;i<path.length;i++)b.quad(p(i-1,-1),p(i-1,1),p(i,1),p(i,-1),CREAM,.72,.92,1.18,1.12)
   for(let i=0;i<4;i++)patch(offset(body,.19,1.466+.023*i,.564-.008*i),i%2?.05:.032,.005,bronze)
 }else{
   rings(body,[[1.218,.104,.084,teal,.245],[1.374,.147,.122,'#ed7c49',.245],[1.392,.15,.123,shine,.245]],6)
   pebble(body,0,1.451,.23,.111,.125,.115,'#1669ce',8,'#58caff')
   for(const s of [-1,1]){
     pebble(body,s*.046,1.477,.328,.021,.026,.017,INK)
     pebble(body,s*.081,1.553,.241,.023,.062,.034,'#6ab8fd',5,ice)
   }
 }
 // Shallow dish with two tokens, slatted conveyor and raised ruby scan plate.
 const axis=(t,u,v)=>[x-.146+u,t,4.993+v]
 turn(b,axis,[[1.216,.071],[1.235,.092,amber],[1.244,.089,shine],[1.223,0,bronze]],9)
 for(const s of [-1,1])turn(b,(t,u,v)=>axis(t,u+.025*s,v),[[1.235,.03],[1.24,.031,GOLD],[1.244,0,s>0?rose:shine]],6)
 for(let i=0;i<10;i++){
   const z=5.19+i*.077
   patch((u,v)=>[x+u,1.215,z+v],.267,.036,i%2?'#333355':'#191633')
 }
 for(const [y,w,d,c] of [[1.233,.106,.176,INK],[1.234,.092,.157,'#a01243'],[1.236,.092,.009,'#ff8590']])
   patch((u,v)=>[x+.067+u,y,4.966+v],w,d,c)
}
// Small useful things on a till front, one kind to a bay: batteries, cards, stamps, wrap, pins. No food at the tills.
export function sundry(b,F,kind,seed){
 const brick=(u,v,w,h,d,c,z=0)=>{
   const p=(s,t,e)=>F(u+s*w/2,v+t*h/2,z+e*d)
   b.quad(p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1),c,.8,.95,1.2,1.1)
   b.quad(p(-1,1,1),p(1,1,1),p(1,1,0),p(-1,1,0),c,1.3)
   for(const s of [-1,1])b.quad(p(s,-1,1),p(s,-1,0),p(s,1,0),p(s,1,1),c,.6)
 }
 const gem=(u,v,z,r,c)=>{const p=k=>F(u+r*sin(k*PI/2),v+r*cos(k*PI/2),z);for(let k=0;k<4;k++)b.tri(p(k),p(k+1),F(u,v,z+r*.45),c,.7+.2*k)}
 const hue=j=>['#ff5c8a','#2fd6c4','#ffcf3a','#7a5cff','#ff8a3a','#4aa8ff'][(j+seed)%6]
 if(kind===0)for(let j=0;j<6;j++){
   const u=(j%3-1)*.145,v=j<3?.12:.35
   brick(u,v,.122,.19,.008,'#1a2140');brick(u,v+.065,.122,.05,.012,hue(j))
   for(const s of [-1,1]){brick(u+s*.026,v-.028,.034,.11,.03,s<0?'#ffb53a':'#2fd6c4');brick(u+s*.026,v+.032,.018,.012,.024,'#ffe9b0')}
 }
 if(kind===1)for(let j=0;j<6;j++){
   const u=(j%3-1)*.145,v=j<3?.115:.35
   brick(u,v,.125,.18,.018,j%2?'#fff2d8':hue(j));gem(u,v+.02,.019,.042,j%2?hue(j):'#fff2d8');brick(u,v-.055,.07,.012,.021,'#c78a35')
 }
 if(kind===2)for(let j=0;j<12;j++){
   const u=(j%4-1.5)*.11,v=.09+Math.floor(j/4)*.15
   brick(u,v,.09,.115,.012,'#fff4dc');brick(u,v,.066,.09,.016,hue(j));gem(u,v,.017,.026,'#fff4dc')
 }
 if(kind===3)for(let j=0;j<7;j++){
   const u=(j-3)*.062
   brick(u,.235,.05,.43,.05,hue(j));for(let k=0;k<4;k++)brick(u,.08+k*.105,.051,.022,.052,k%2?'#fff2d8':'#ffcf6b')
 }
 if(kind===4)for(let j=0;j<6;j++){
   const u=(j%3-1)*.145,v=j<3?.12:.35
   brick(u,v,.122,.17,.008,'#f6ecff');gem(u,v-.012,.01,.044,hue(j));gem(u,v+.058,.01,.012,'#ffcf6b')
 }
}
