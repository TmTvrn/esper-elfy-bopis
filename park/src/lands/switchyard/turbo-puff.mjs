// The Turbo Puff racer (Pitlane Puff) in Crawler Canyon.
import {PI,rig,slab,STEEL,GUN,INK,canyonMark} from './toy-display-kit.mjs'
import {cos,sin,ctx} from '../../core/scene-context.mjs'
import puffMark from '../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/retail__turbo-slug-pocket-racer/mark.webp?inline'

export const puffBurst=(g,w,h)=>{
 g.fillStyle='#c4151c';g.fillRect(0,0,w,h)
 g.fillStyle='#ffe9b8';g.beginPath()
 for(let i=0;i<28;i++){
  const t=i*PI/14,r=i%2?.32:.49
  g.lineTo(w*(.5+cos(t)*r),h*(.5+sin(t)*r))
 }
 g.fill()
}
// ===== R2 · Turbo Puff, Pitlane Puff (Vehicles #2) ==================================================================================
export function turboPuff(g,face){
 const OR='#ff8a1c', RED='#d4202a', CREAM='#fff0d0'
 const f=rig(28.8,0,78.3,0,1)
 const top=slab(f,-.54,0,3.66,1.68,.28,'#2d1f2a','#ffd9a0','#ff7a3a')
 // Warm honey-wood pit-lane deck planks & dark steel corner bumper blocks (matches 03.png slatted pit deck).
 for(let i=0;i<6;i++){
  const pz=-.71+i*.284
  const p0=f.W(-2.29,top+.006,pz), p1=f.W(1.21,top+.006,pz), p2=f.W(1.21,top+.006,pz+.244), p3=f.W(-2.29,top+.006,pz+.244)
  face([p0,p1,p2,p3],i%2?'#d6833e':'#e4964c',i%2?'#f2ad62':'#ffbe74',i%2?'#f2ad62':'#ffbe74',i%2?'#c67334':'#d88642')
 }
 for(const sx of [-1,1])for(const sz of [-1,1]){
  f.K('box',-.54+sx*1.84,.15,sz*.84,.12,.30,.12,'#1b1622')
  f.K('seed',-.54+sx*1.84,.30,sz*.84,.028,.028,.028,STEEL)
 }
 const B=rig(28.8,top,78.3,-.125,1.3), {K,M,W}=B
 const wheels=[-.557,.519]
 // Tangerine flanks taper under the nose. A three-plane chamfer catches the sunset above the bolt.
 const sections=[[-.872,.286,.748],[-.604,.384,.826],[-.286,.37,.761],[.162,.367,.76],[.49,.398,.857],[.745,.326,.803],[.917,.265,.654]]
 for(let j=1;j<sections.length;j++){
  const flank=([x,r,y],s)=>[[x,.279,r*.71*s],[x,.411,r*s],[x,y-.082,r*s],[x,y,r*.78*s],[x,y,0]].map(p=>W(...p))
  const tones=[['#773033','#ac3222','#df4617','#c03413'],['#b83713','#dc4815','#ff9725','#fb751a'],['#ff981d','#ffa425','#ffe092','#ffc95c'],['#ff9b1b','#ffbf39','#ff9b1b','#ff9d24']]
  for(const s of [-1,1]){
   const p=flank(sections[j-1],s),q=flank(sections[j],s)
   for(let k=0;k<4;k++)face([p[k],q[k],q[k+1],p[k+1]],...tones[k])
   if(j===1)face([...p,W(sections[0][0],.279,0)],'#8c2426','#b32c16','#d34d1a','#ffae34','#ff8021','#772031')
   if(j===sections.length-1)face([...q,W(sections[j][0],.279,0)],'#953437','#d84b16','#ff7f14','#ffaf44','#ff8b21','#b52f1a')
  }
 }
 // Sculpted hood air scoop ridge & chamfered nose cowl.
 K('round',.76,.56,0,.174,.226,.337,OR)
 K('box',.54,.875,0,.34,.055,.20,'#ffad32',false,0,0,-.14)
 K('box',.68,.855,0,.04,.045,.15,'#261928',false,0,0,-.14)
 K('box',-.019,.322,0,1.524,.118,.56,'#893129')
 for(const wx of wheels)M([wx,.336,-.42],[wx,.336,.42],.056,GUN)
 // Ribbed bucket, padded safety hoop and a tilted steering yoke.
 K('box',-.084,.768,0,.395,.094,.395,INK)
 K('box',-.285,.9,0,.103,.347,.432,GUN,false,0,0,.181)
 for(let i=-2;i<=2;i++)K('round',-.235,.908,i*.074,.057,.167,.043,'#473646',false,0,0,.181)
 M([-.376,1.206,-.202],[-.376,1.206,.202],.038,OR)
 M([.339,.75,0],[.24,.967,0],.035,GUN)
 M([.24,.967,-.14],[.24,.967,.14],.026,'#da4435')
 for(const sx of [-1,1]){
  M([-.33,.745,sx*.247],[-.376,1.206,sx*.202],.038,OR)
  M([.177,.936,sx*.145],[.32,1.01,sx*.145],.046,INK)
  M([.32,1.01,sx*.145],[.326,1.016,0],.029,GUN)
  const zap=[[-.322,.396],[.023,.574],[-.137,.577],[.203,.725],[.34,.738],[.019,.62],[.169,.614]]
  const bolt=(...ids)=>face(ids.map(i=>W(...zap[i],sx*.396)),'#ffe199','#fff9db','#ffedc3')
  bolt(0,1,6);bolt(1,2,5);bolt(1,5,6);bolt(2,3,5);bolt(3,4,5)
  // Cast fenders and knobby tyres with inset six-point turbine hubs.
  for(const wx of wheels){
   K('round',wx,.651,sx*.381,.353,.155,.194,OR)
   K('post',wx,.336,sx*.425,.314,.219,.314,'#211927',false,PI/2)
   K('post',wx,.336,sx*.542,.214,.036,.214,'#613548',false,PI/2)
   const polar=(t,r,d)=>W(wx+r*cos(t),.336+r*sin(t),sx*d)
   for(let i=0;i<12;i++){
    const a=i*PI/6,b=a+PI/6
    K('box',wx+.313*cos(a),.336+.313*sin(a),sx*.427,.046,.125,.231,i%2?'#403144':'#312537',false,0,0,a)
    face([polar(a,.209,.566),polar(b,.209,.566),polar(b,.168,.567),polar(a,.168,.567)],'#fbd18b','#fff6cb','#ad7359','#df9664')
    face([polar(a,i%2?.084:.171,.578),polar(b,i%2?.171:.084,.578),polar(a,0,.594)],i%2?'#ffd778':'#ff9a20',i%2?'#f66b16':'#fff49a','#f83b17')
   }
   K('stone',wx,.336,sx*.597,.062,.062,.028,RED)
  }
  // Expressive alien pit-buggy face: stacked twin glowing amber headlamp pods per side + protective cowls.
  for(const [hy,hr] of [[.625,.084],[.515,.072]]){
   K('post',.912,hy,sx*.178,hr,.062,hr,GUN,false,0,0,PI/2)
   K('post',.948,hy,sx*.178,hr*.78,.024,hr*.78,'#ffdf77',true,0,0,PI/2)
   K('seed',.960,hy+.01,sx*.178,hr*.34,hr*.34,hr*.22,'#fff9e0',true)
  }
  // Sculpted twin curved chrome exhaust header pipes snaking from the flank into the snail turbo.
  M([-.22,.46,sx*.36],[-.46,.54,sx*.42],.030,STEEL)
  M([-.46,.54,sx*.42],[-.66,.74,sx*.37],.032,'#c97b42')
  M([-.66,.74,sx*.37],[-.72,.88,sx*.28],.030,STEEL)
  M([-.34,.42,sx*.35],[-.56,.52,sx*.43],.024,'#9da5b8')
  M([-.56,.52,sx*.43],[-.74,.74,sx*.36],.026,'#c97b42')
  K('post',-.46,.54,sx*.42,.042,.038,.042,'#e76622',false,0,0,.55)
  K('post',-.66,.74,sx*.37,.044,.036,.044,'#e76622',false,0,0,.85)
 }
 // Cheeky sculpted front bumper smile, central radiator mesh & chrome bumperette rivets.
 K('box',.855,.436,0,.132,.081,.664,'#923429')
 K('box',.92,.438,0,.045,.068,.46,'#251b2a')
 for(let i=-2;i<=2;i++)K('box',.942,.438,i*.078,.014,.052,.024,'#ffad32')
 for(const sx of [-1,1])K('seed',.92,.438,sx*.28,.026,.026,.026,STEEL)
 // the turbo: a silver snail housing, red fan face on both sides, a red collar, wastegate cap, then the swirled cream exhaust cone
 K('post',-.7,.928,0,.271,.56,.271,STEEL,false,PI/2)
 K('post',-.7,1.22,0,.085,.08,.085,RED)                                        // anodized red turbo wastegate cap
 K('post',-.7,1.27,0,.052,.03,.052,'#ffad32')
 for(const sx of [-1,1]){
  K('post',-.7,.928,sx*.305,.276,.068,.276,'#e76622',false,PI/2)
  K('post',-.7,.928,sx*.344,.223,.032,.223,'#691633',false,PI/2)
  const fan=(a,r,d)=>W(-.7+r*cos(a),.928+r*sin(a),sx*d)
  for(let i=0;i<10;i++){
   const a=i*PI/5
   face([fan(a,.035,.398),fan(a+.143,.218,.364),fan(a+.388,.218,.365)],'#ffc770','#e12e18','#ff7450')
  }
  K('round',-.7,.928,sx*.393,.067,.067,.052,STEEL)
  for(let i=0;i<6;i++){
   const a=i*PI/3
   K('seed',-.7+cos(a)*.26,.928+sin(a)*.26,sx*.336,.016,.016,.016,STEEL)        // riveted turbo shroud bolts
  }
 }
 K('post',-.99,.93,0,.177,.193,.177,RED,false,0,0,PI/2)
 for(let i=0;i<6;i++){
  const r=.229-i*.034
  K('round',-1.127-i*.121,.93+.018*sin(i*2),.02*cos(i*2),.135-i*.013,r,r,i%2?CREAM:'#ffdfad',false,i*.7,0,-.28)
  K('band',-1.10-i*.121,.93+.016*sin(i*2),.018*cos(i*2),r*.92,r*.92,.14,'#d99559',false,0,PI/2,-.22)
 }
 K('stone',-1.79,.932,0,.048,.042,.042,CREAM)
 // header: a red burst board behind the toy with flames, facing the aisle
 const bd=rig(28.37,0,80.5,0,1)
 bd.K('box',0,2.01,0,3.14,3.774,.1,'#88122c');bd.K('box',0,2.01,-.06,3.0,3.62,.03,'#c4151c')
 bd.PL(g,'turbopuff',512,384,puffBurst,0,2.67,-.12,2.95,2.22,-PI/2)
 canyonMark(g,bd,puffMark,2.67,-.146,2.91,1)
 for(const s of [-1,1]){
  bd.K('box',s*1.511,2.891,-.089,.021,1.818,.018,'#ff6141',true)
  f.K('box',-.54+s*1.65,.18,-.85,.059,.146,.018,'#ffad32',true)
  // Symmetrical sculpted 3D flame wedges framing both lower corners of the crimson Turbo Puff backdrop.
  for(let i=0;i<5;i++){
   bd.K('tri',s*(-1.32+i*.15),.54+i*.08,-.092,.32,.76-i*.09,.035,i%2?'#ffc23a':'#ff8a1c',false,0,0,s*PI/2.4)
  }
 }
 bd.K('box',0,3.832,-.076,2.929,.025,.035,'#ff8057',true)
 for(const sx of [-1,1])bd.K('post',sx*1.55,.9,-.2,.07,1.8,.07,'#2d1f2a')
 ctx.sign('Turbo Puff  ·  Pitlane',28.3,.184,77.40,2.4,.18,'#2d1f2a',0,'#ffd9a0')
}
