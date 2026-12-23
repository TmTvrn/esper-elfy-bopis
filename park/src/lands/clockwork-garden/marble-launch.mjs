// The chime post launch of the marble run and the glass phial at its return end.
import {cos,sin} from '../../core/scene-context.mjs'
export function buildMarbleLaunch(kit){
 const {sign,aura,quad,lathe,line,rod,blade,gem,block,hoop,face,orb,bloom,CX,CZ,jewel,ring,PI,BR,BR2,PLUM2,TEAL,CORAL,Y,TAU,gold,hot,ivory,wine,plus,sample}=kit
 const mast=(u,h,v=0)=>[CX+v,h,CZ+u]
 lathe(mast(0,0),[[0,.394],[.07,.409,gold],[.105,.371,hot],[.16,.326,BR2],[.57,.212,'#1b8e93'],[.616,.255,gold],[.686,.242,hot],[.72,.107,BR2],[2.48,.086,gold],[2.55,.13,hot],[2.586,0,gold]],14)
 // Scalloped brass gear-flange foot & corkscrew ratchet collar
 for(let i=0;i<14;i++){
  const a=i*TAU/14
  const r=(s,h)=>mast(s*cos(a),h,s*sin(a))
  rod(r(.33,.135),r(.216,.578),.014,gold)
  blade(r(.34,.119),r(.32,.289),.055,hot,[sin(a),0,cos(a)])
  gem(r(.425,.055),.038,.05,.038,gold)
 }
 ring(mast(0,.96),.24,.045,hot,16)
 for(let i=0;i<11;i++)block(CX+.091,.755+.159*i,CZ,.07,.06,.14,i%2?hot:BR)
 jewel(mast(0,2.603),.117,hot)
 const rack=face([-33.55,1.74,39.978])
 rod(mast(0,1.66),rack(.1,-.05),.048)
 lathe(rack(0,0),[[-.075,.31],[-.042,.36,gold],[0,.36,hot],[.024,0,wine]],12)
 for(let i=0;i<5;i++){
  const x=(i-2)*.131,lo=-.85+.051*i
  rod(rack(x,-.06,.188),rack(x,-.29,.188),.011)
  const t=['#51cafa','#bce841','#ffd334','#ff535a','#e86cff'][i]
  lathe(rack(x,lo,.188),[[0,.046],[.035,.052,hot],[-.3-lo,.052,t,1.62],[-.267-lo,.054,gold]],7)
  rod(rack(x,lo+.055,.239),rack(x,-.327,.239),.008,t)
  rod(rack(x+.018,lo+.07,.244),rack(x+.018,-.33,.244),.006,ivory)
  jewel(rack(x,-.275,.188),.032,hot);jewel(rack(x,lo+.02,.188),.028,gold)
 }
 rod(mast(0,.633,.12),rack(-.172,-1.06,.32),.02)
 line(sample(30,t=>rack(-.172-.153*t+.043*cos(t*TAU*5),-1.06+.384*t,.32+.04*sin(t*TAU*5))),.015,hot)
 jewel(rack(-.335,-.64,.32),.101,'#ff433c')
 for(const r of [.112,.17])hoop((u,v)=>rack(.131+u,-.532+v,.257),r,.009,ivory)
 block(CX,.287,CZ-.304,.51,.145,.057,PLUM2)
 sign('One note',CX,Y(.287),CZ-.338,.505,.13,'#2a1c3c',0,'#ffdf94')
 for(const r of [.257,.386]){
  line(sample(40,t=>mast(r*sin(3*PI*t),1+1.442*t,r*cos(3*PI*t))),.029,hot,5)
 }
 for(let i=0;i<=12;i++)rod(mast(0,1+.12*i),mast(.39*sin(i*PI/4),1+.12*i,.39*cos(i*PI/4)),.018,BR2)
 lathe(mast(0,.99,.31),[[-.122,.033],[-.047,.152,TEAL],[0,.158,hot]],10)
 orb(mast(0,1.089,.31),.112,'#25ebdc',ivory)

 // Phial holds the orange gather over a trumpet at the return end.
 {
  const f=(u,h,d=0)=>rack(u,h+.03,d)
  for(const s of [-1,1]){
   const feet=f(.137*s,.034,.015)
   line([feet,f(.109*s,.245,-.042*s),f(.017,.47,0)],.05,'#67f9e6',6)
   gem(feet,.094,.04,.087,TEAL)
  }
  for(let i=0;i<8;i++){
   const a=i*PI/8
   const tip=f(.384*cos(a),.27+.13*sin(a),-.24*sin(a)-.075)
   blade(f(0,.862,-.031),tip,.114,i%2?'#a0405b':'#712746')
   if(i%2===0)rod(f(.14*cos(a),.83,-.03),tip,.008,gold)
  }
  lathe(f(0,0),[[.33,.072],[.47,.145,TEAL],[.574,.104,'#52f6ed'],[.631,.123,BR],[.831,.155,TEAL],[.898,.165,wine],[.94,.062,hot],[1.09,.056,TEAL]],9)
  // A single scalloped cloak, with gold binding on the raised folds.
  const cape=(i,t)=>{
   const a=i*PI/12
   return f((.153+.296*t)*cos(a)-.09*t,.884-t*(.56+.055*cos(i*PI)),
     -.04-(.122+t*.226)*sin(a)-t*.044*cos(i*PI))
  }
  for(let i=0;i<12;i++){
   quad(cape(i,0),cape(i+1,0),cape(i+1,1),cape(i,1),i%2?'#792b48':'#a54850',.54,.34,.78,1.04)
   rod(cape(i,1),cape(i+1,1),.012,gold)
  }
  orb(f(0,1.284),.301,'#16839b','#ff463f')
  for(const s of [-1,1]){
   gem(f(.125*s,1.24,.263),.054,.079,.068,'#132841')
   jewel(f(.126*s,1.265,.319),.021,ivory)
   const elbow=s===1?f(.283,.754):f(-.316,.699),hand=s===1?f(.446,1.081):f(-.123,.49,.115)
   line([f(.13*s,.818),elbow,hand],.039,TEAL,5)
   jewel(elbow,.05,hot);jewel(hand,.072,'#633963')
  }
  for(let i=0;i<3;i++)rod(f(i*.044,.49,.163),f(.041+i*.044,.718,.124),.021,[gold,CORAL,'#6abaff'][i])
  rod(f(.091,1.114,.156),f(.966,1.075,.031),.021,hot)
  gem(f(.978,1.064,.021),.082,.071,.132,'#ff650d')
  // Glowing molten glass drips falling into the trumpet throat
  for(const [dy,r] of [[.02,.034],[-.065,.024],[-.135,.018]])jewel(f(.98,1.00+dy,.025),r,dy>0?ivory:'#ffaa33')
  const funnel=f(.985,.624)
  bloom(funnel,.418,10)
  orb(f(.976,.945),.13,'#ff6a12',hot)
  for(let i=0;i<9;i++){
   const a=i*2.4,r=.1+.045*(i%3)
   gem(f(.98+r*cos(a)*1.5,1.12+.055*i,.04+r*sin(a)),.03,.055,.03,i%3?hot:i%2?ivory:CORAL)
  }
  for(const i of [-1,0,1])gem(f(.98+.134*i,.969-.042*i*i),.026,.06,.026,hot)
  aura.halo((u,v)=>f(.98+u,1.05+v,.05),.36,'#ff8c28',.34,12)
  aura.halo((u,v)=>f(.985+u,.78+v,.08),.52,'#ff7426',.28,14)
  rod(mast(0,2.39),plus(funnel,[0,-.214,0]),.055)
 }
}
