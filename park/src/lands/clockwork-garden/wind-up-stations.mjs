// The wind-up toy stations the marble passes: cam towers, Tick-Top, Cog Strider, Gear Bloom and the catch bowl.
import * as T from 'three'
import {cos,sin} from '../../core/scene-context.mjs'
import {mixPoints} from '../../core/points.mjs'
export function buildWindUpStations(kit){
 const {box,aura,lathe,line,rod,block,hoop,face,key,orb,bloom,wheel,escWheel,shadowPatch,jewel,ring,PI,BR,BR2,PLUM2,TEAL,CORAL,Y,TAU,ink,gold,hot,ivory,wine,plus,polar,sample}=kit
 for(const [hx,hz] of [[-30.9,45.9],[-31.2,49.6]]){
  box(hx,Y(4.687),hz,1.0,.03,.8,PLUM2);box(hx,Y(4.67),hz,1.1,.024,.9,BR)
  for(const s of [-1,1]){box(hx+.18*s,Y(4.654),hz+.18,.04,.03,.04,gold);rod([hx+.46*s,4.66,hz-.4],[hx+.46*s,4.66,hz-.46],.03,gold)}
  rod([hx-.2,4.652,hz+.3],[hx+.2,4.652,hz+.3],.012,hot);jewel([hx,4.646,hz+.3],.035,hot)
  for(const s of [-1,1])rod([hx+.28*s,4.66,hz-.22],[hx+.28*s,4.58,hz+.22],.014,gold)
  for(let i=0;i<4;i++)rod([hx-.28,4.652-.003*i,hz-.15+.1*i],[hx+.28,4.652-.003*i,hz-.15+.1*i],.01,BR)
 }
 // Cam towers and the twin flower lifts
 for(const [z,r] of [[48.471,.6],[49.728,.581]]){
  const f=face([-35.29,2.046,z])
  wheel(f,r,14,z>49?PI/14:0)
  lathe([-35.128,1.026,z],[[0,.247],[.06,.259,gold],[.122,.339,hot],[.157,.339,BR2]],12)
  shadowPatch([-35.128,1.035,z],.34,.38,'#281430')
  rod(f(0,-.94,.085),f(0,0,.085),.061)
  // Ornate brass A-frame cheek struts & bearing rivets anchoring wheel shafts
  for(const s of [-1,1]){
   rod(f(.26*s,-.98,.08),f(.05*s,-.12,.085),.022,BR)
   jewel(f(.22*s,-.92,.11),.028,hot)
  }
  for(const a of [.58,3.71]){
   const p=f(...polar(a,r*.855),.255)
   rod(f(...polar(a,r*.855)),p,.04)
   bloom(p,.225)
   orb(plus(p,[0,.143,0]),.114,z>49?'#ff3665':'#389aff')
  }
 }
 // Glowing miniature violet-gold lotus crest tucked between the twin cam wheels (below Track 3)
 {
  const lp=[-35.12,2.56,49.10]
  rod([-35.18,1.04,49.10],plus(lp,[0,-.12,0]),.022,BR)
  shadowPatch([-35.18,1.035,49.10],.11,.11,'#281430')
  bloom(lp,.175,6)
  orb(plus(lp,[0,.105,0]),.074,'#c26cff',ivory)
  aura.halo(face(plus(lp,[.06,.06,0])),.28,'#ff9ce4',.20,10)
 }
 // Tick-Top. The seesaw under the spring throws a coral hammer into the bell.
 {
  const p=face([-35.11,1.034,44.68])
  shadowPatch([-35.11,1.035,44.68],.31,.33,'#281430')
  shadowPatch([-35.04,1.035,44.68+.424],.12,.12,'#281430')
  shadowPatch([-35.11,1.035,44.68+1.21],.24,.24,'#281430')
  line(sample(32,t=>p(.124*sin(TAU*4*t),.05+.475*t,.124*cos(TAU*4*t))),.031,hot)
  lathe(p(0,0),[[0,.259],[.063,.235,gold],[.094,0,hot]],10)
  lathe(p(0,.421),[[0,.069],[.109,.218,hot],[.184,.342,'#14d6d1'],[.267,.37,'#ff4a57'],[.3,.36,hot],[.397,.205,TEAL],[.452,.124,wine],[.463,0,hot]],12)
  // Crisp concentric enamel & gold spinner bands + bottom brass finial tip
  ring(p(0,.605),.368,.022,ivory,16);ring(p(0,.722),.374,.024,hot,16)
  jewel(p(0,.395),.048,gold)
  key((a,b)=>p(a-.281,b+.906,-.084),.112)
  for(const s of [-1,1]){
   const q=p(.093*s,.91,.11)
   rod(p(.04*s,.738),q,.025);jewel(q,.101,hot)
   jewel(plus(q,[.085,.016,.009]),.042,ink)
  }
  bloom(p(0,1.041,-.069),.162)
  rod(p(0,.478,.137),p(.916,.307,.145),.043,TEAL)
  rod(p(.424,.003,.137),p(.424,.417,.137),.059)
  // Miniature brass ratchet gear on the seesaw pivot fulcrum
  escWheel((u,v,d=0)=>p(.424+u,.39+v,.178+d),.105,10,.3,hot)
  jewel(p(.909,.303,.149),.097,CORAL)
  // Brass bell with arched yoke frame & shiny specular glint
  hoop((u,v)=>p(1.21+u,.62+v),.26,.032,BR,12,0,PI)
  lathe(p(1.21,.288),[[0,.211],[.052,.225,hot],[.346,.131,gold],[.41,.067,hot],[.63,.031,gold]],9)
  rod(p(1.21,.34,.20),p(1.21,.64,.12),.01,ivory)
  rod(p(1.21,.908),p(1.21,.908,-.28),.05)
  jewel(p(1.21,.265),.081,CORAL)
  for(let i=-1;i<=1;i++)rod(p(1.45,.341),p(1.58,.341+i*.114),.014,ivory)
 }
 // Cog Strider, working bellows and glazed lantern.
 {
  const f=face([-35.12,1.41,47.323])
  block(-35.166,1.38,47.32,.492,.07,1.336,BR)
  for(const u of [-1,0,1]){
   const q=f(.392*u,.038,u?.122:-.14),k=f(.34*u,.292,u?.138:-.09),hip=f(.13*u,.685)
   shadowPatch([q[0],1.418,q[2]],.15,.15,'#3b2218')
   lathe(q,[[-.04,.135],[.031,.133,gold],[.074,.082,hot]],8)
   rod(q,k,.065);rod(k,hip,.065,'#7a4174')
   for(let i=0;i<5;i++)rod(mixPoints(k,hip,.12+i*.17),mixPoints(k,hip,.204+i*.17),.089,'#e99ad4')
   jewel(k,.086,BR)
  }
  lathe(f(0,0),[[.559,.144],[.63,.255,hot],[.73,.32,'#a766df'],[.964,.312,'#cd8df5'],[1.057,.224,'#bc84ea'],[1.104,.099,hot],[1.11,0,wine]],9)
  // Sculpted brass dome chimney crown & vent collar on lantern head
  lathe(f(0,1.08),[[0,.175],[.04,.185,gold],[.09,.125,BR2],[.14,.14,hot],[.175,0,gold]],8)
  ring(f(0,.73),.328,.024,gold,14);ring(f(0,.97),.318,.024,hot,14)
  for(const u of [-1,1]){
   const g=(x,y)=>f(x+u*.136,y+.843,.299)
   hoop(g,.128,.121,'#f79735',8);hoop((a,b)=>plus(g(a,b),[.012,0,0]),.098,.099,ivory,8)
   for(const s of [-1,1])rod(g(-.069*s,-.069),g(.069*s,.069),.011,BR2)
   aura.halo((a,b)=>plus(g(a,b),[.03,0,0]),.26,'#ffd978',.24,10)
  }
  // Secondary stubby brass balance arm with miniature pressure gauge on right flank
  {
   const sh=f(.22,.82,.04),el=f(.42,.74,.10),dialP=f(.44,.86,.13)
   rod(sh,el,.036,BR);jewel(el,.048,hot)
   hoop((u,v)=>plus(dialP,[.01,v,u]),.082,.078,ivory,10)
   hoop((u,v)=>plus(dialP,[.015,v,u]),.088,.02,gold,10)
   rod(plus(dialP,[.02,0,0]),plus(dialP,[.02,.048,.03]),.009,wine)
  }
  key((u,v)=>f(u+.11,v+1.279),.131)
  const cup=f(-.536,.697)
  rod(f(-.185,.785),cup,.055)
  jewel(f(-.36,.74),.055,hot)
  ring(cup,.187,.027,hot);ring(plus(cup,[0,-.153,0]),.121,.027,hot)
  for(let i=0;i<8;i++){
   rod(plus(cup,[.17*cos(i*PI/4),0,.17*sin(i*PI/4)]),plus(cup,[.109*cos((i+1)*PI/4),-.153,.109*sin((i+1)*PI/4)]),.014,hot)
   rod(plus(cup,[.17*cos(i*PI/4),0,.17*sin(i*PI/4)]),plus(cup,[.109*cos((i-1)*PI/4),-.153,.109*sin((i-1)*PI/4)]),.01,gold)
  }
  orb(plus(cup,[0,.072,0]),.124,'#ff6c12')
 }
}

export function buildGearBloomStation(kit){
 const {put,box,beam,line,hoop,orb,ring,run,FL,PI,BR,BR2,TIM,TIM2,CORAL,AMB,GLASS,Y,qOrient,disc,hot,ivory,plus}=kit
 // EAST / NE CORNER: Station 4 "Gear Bloom", the glass chute and the catch bowl.
 // ====================================================================================================================
 {
   const bx=-26.52,bz=51.15,bh=3.45
   box(-26.46,Y(3.1),51.2,.32,.04,.9,TIM2);box(-26.3,Y(3.1),51.2,.04,.46,.9,BR2)
   beam([-26.3,Y(2.8),51.0],[-26.46,Y(3.1),51.0],.014,BR2);beam([-26.3,Y(2.8),51.4],[-26.46,Y(3.1),51.4],.014,BR2)
   put('post',bx,Y(3.28),bz,.03,.3,.03,BR)
   put('dome',bx,Y(bh),bz,.17,.11,.17,BR,PI,0,0)
   for(let i=0;i<8;i++){                                           // eight open petals, alternating coral and gold
     const a=i/8*PI*2,out=[cos(a)*sin(.62),cos(.62),sin(a)*sin(.62)]
     put('spire',bx+cos(a)*.17,Y(bh+.08)+.07,bz+sin(a)*.17,.055,.26,.055,i%2?CORAL:BR,qOrient([-out[2],0,out[0]].map(v=>v||0),out))
   }
   put('stone',bx,Y(bh+.02),bz,.05,.05,.05,AMB,0,0,0,true)
   disc(-26.335,Y(3.45),bz+.25,.1,.03,[1,0,0],BR2);put('stone',-26.35,Y(3.45),bz+.25,.03,.03,.03,AMB,0,0,0,true)   // wind key plate
   // glass chute from the bloom, hugging the east post and falling to the bowl
   const chute=[[-26.6,3.38,51.05],[-26.58,3.1,50.85],[-26.55,2.5,50.62],[-26.55,1.9,50.4],[-26.62,1.4,50.28],[-26.85,1.05,50.3],[-27.1,.96,50.45]]
   const chuteCv=new T.CatmullRomCurve3(chute.map(p=>new T.Vector3(p[0],Y(p[1]),p[2])))
   const pipe=chuteCv.getSpacedPoints(22).map(p=>[p.x,p.y-FL,p.z])
   line(pipe,.06,GLASS,7)
   line(pipe.map(([x,y,z])=>[x-.052,y+.014,z-.025]),.008,ivory)
   function ferrule(u){
    const pos=chuteCv.getPoint(u),axis=chuteCv.getTangent(u)
    const v=new T.Vector3().crossVectors(axis,new T.Vector3(0,0,1)).normalize(),w=axis.clone().cross(v)
    const center=[pos.x,pos.y-FL,pos.z]
    hoop((i,j)=>plus(center,v.clone().multiplyScalar(i).addScaledVector(w,j).toArray()),.084,.031,hot,10)
   }
   box(-26.25,Y(1.32),50.45,.07,2.64,.45,TIM)
   // Bloom exit ferrule and shelf pass-through grommet with back-plate bracket.
   ferrule(0);ferrule(.166)
   beam([-26.3,Y(3.1),50.85],[-26.525,Y(3.1),50.85],.016,BR2)
   for(const [x,h,z] of chute.slice(2,5)){
     beam([-26.25,Y(h),z],[x+.056,Y(h),z],.018,BR2)
     ring([x,h,z],.086,.035,hot,10)
   }
   // Catch-bowl rim cradle supporting the lower chute bend and brass nozzle lip at the mouth.
   const rimP=chuteCv.getPoint(.924)
   ferrule(.924)
   beam([rimP.x,Y(.82),rimP.z],[rimP.x,rimP.y-.052,rimP.z],.014,BR2)
   put('stone',rimP.x,Y(.82),rimP.z,.03,.024,.03,BR2)
   ferrule(1)
   orb([-26.55,2.05,50.45],.107,'#c9a0ff')                              // marble 4: in the chute
   // bridge's last rail runs into the bloom, anchored at the east gallery panel clear of the wind key plate
   run([[-26.65,3.74,51.45],[-26.56,3.55,51.25],[bx,bh+.08,bz]])
   beam([-26.65,Y(3.72),51.45],[-26.28,Y(3.72),51.45],.014,BR2)
   beam([-26.65,Y(3.72),51.45],[-26.28,Y(3.44),51.62],.012,BR2)
   put('stone',-26.65,Y(3.72),51.45,.024,.018,.024,BR2)
 }
 // catch bowl at child height (rim 0.82 m) on a pedestal, with a lit pearl at its heart
}
