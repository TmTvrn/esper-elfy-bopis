// Ember Wick, Gallery 721. The little votive is strapped into two
// candle cups. A thread of beeswax takes the weight of the flying drops.
import {v,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,max,abs}=Math
const honey=0xffaf21,glow=0xffd644,wax=0xe7941a,gold=0xff9007,
  amber=0xca5c07,syrup=0x9f410b,toast=0x6c3319,light=0xfff0a1,
  white=0xfffeee,blue=0x6481fb,ice=0xa9cfff,wick=0x281c28,
  bark=0x39232a,soot=0x241f25,black=0x140f16,ash=0x564746,
  silver=0xd6c5b7,tin=0x90796a,metal=0x554239,rust=0x8a4224,
  rope=0xd1b084,hemp=0x9f784e,linen=0xffdb9d,ember=0xe03b14

export function emberWickCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,615-y,z)
  function coat(p,n,c,i,j){
    const spec=max(0,n.y*.45+n.z*.75-n.x*.51)**24
    return vertex(p,c,.82+n.z*.16+n.y*.15-n.x*.21+.13*sin(4.4*i+2.87*j),spec*.31)
  }
  const line=(rows,n=7)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,coat)
  function bands(x,z,rows,n){
    loft(rows.map(([y,w,d,c,k=0])=>w?ring(n,(a,j)=>{
      const s=sin(a),f=cos(a)
      return coat(q(x+w*s,y+k*f,z+d*f),v(s,0,f),c,y,j)
    }):[vertex(q(x,y,z),c)]))
  }

  // Raised rims, tarnished cups and leather straps over the toes.
  for(const s of [-1,1]){
    const x=212+s*86,z=-s*57,h=s<0?0:-10
    bands(x,z,[[615+h,0,0,metal],[615+h,42,46,metal],
      [610+h,51,53,tin],[588+h,58,59,metal],[585+h,63,65,silver],
      [579+h,64,66,tin],[575+h,60,63,silver],[577+h,54,56,bark],
      [582+h,0,0,metal]],14)
    const leg=[[vertex(q(x,601+h,z),amber)]]
    for(const [y,w,d,u,c] of [[589,51,53,gold,honey],[568,55,56,wax,wax],
      [551,47,50,honey,honey],[530,41,46,gold,wax],[497,43,43,wax,honey],
      [466,46,39,gold,honey],[442,47,40,amber,gold]]){
      leg.push(ring(12,(a,j)=>coat(q(x+w*sin(a)-s*(589-y)*.13,y+h,
        z+d*cos(a)-(.053-.16*s)*(589-y)),v(sin(a),0,cos(a)),j%3?c:u,y,j)))
    }
    leg.push([vertex(q(x-23*s,416,z-24),amber)])
    loft(leg)
    const strap=ring(14,(a,i)=>ring(5,b=>{
      const k=4*cos(b)
      return vertex(q(x-5*s+(48+k)*sin(a),550+h+4*sin(b)+6*sin(a),
        z-4+(51+k)*cos(a)),i%4===0?silver:metal,.87+.28*sin(b))
    }))
    loft(strap,true)
    for(const t of [-1,1]){
      line([[x-6,542+h,z+38*t,0,metal],[x+1,549+h,z+47*t,6,tin],
        [x+5,566+h,z+55*t,5,metal],[x+3,581+h,z+65*t,5,tin],
        [x+2,592+h,z+55*t,0,metal]],5)
    }
  }

  // The cloak has a ragged, fire-scorched edge. Each pleat has its
  // own length, charred tip and reflected light from the wax beneath.
  const coatRows=[[vertex(q(208,454,0),black)]]
  for(const [i,[y,w,d,c]] of [[479,140,110,black],[500,159,129,rust],
    [486,158,128,bark],[457,145,119,soot],[399,118,105,black],
    [353,129,113,ash],[297,149,119,soot],[265,146,112,ash],
    [247,123,104,black],[243,98,83,bark]].entries()){
    coatRows.push(ring(32,(a,j)=>{
      const f=cos(a),s=sin(a),r=(i===4?3:9)*(sin(12*a+i*.19)+.53*cos(7*a-i*.38))
      const k=i<4?[.69,1,.95,.65][i]:0
      const l=(j%2?10:-7)+21*sin(3*a)+14*sin(5*a)+12*cos(9*a)
      return vertex(q(214+(w+r)*s,y+l*k-14*s+6*f,(d+r)*f-10),
        i===1&&j%4===3?honey:c,.67+.24*f-.18*s+.31*sin(5*i+3*j))
    }))
  }
  coatRows.push([vertex(q(215,277,-8),soot)])
  loft(coatRows)
  for(const y of [396,407]){
    loft(ring(28,(a,i)=>ring(6,(b,j)=>{
      const r=7*cos(b),f=cos(a),s=sin(a)
      return vertex(q(214+(125+r)*s,y+7*sin(b)-10*s+7*f,(115+r)*f-10),
        (i+j)%3===0?hemp:rope,.93+.23*f-.18*s+.2*sin(b))
    })),true)
  }
  for(const [i,x] of [269,292,316,338].entries()){
    const y=402-5*i,z=100-11*i-3*i*i
    line([[x-8,y+5,z-24,0,hemp],[x-10,y+3,z+7,6,hemp],
      [x-5,y-1,z+16,6,rope],[x+4,y-3,z+15,6,linen],
      [x+8,y-9,z+6,5,hemp],[x+5,y-17,z-22,0,hemp]],5)
    line([[x-10,y-8,z-33,0,hemp],[x-5,y-12,z,7,linen],
      [x+2,y,z+9,8,hemp],[x+2,y+16,z+12,7,rope],[x+4,y+51,z+19,7,rope],
      [x+5,y+62,z+22,6,ember],[x+5,y+68,z+20,0,syrup]],6)
  }

  const mantle=[[vertex(q(205,302,1),black)]]
  for(const [i,[y,w,d,c]] of [[296,138,112,soot],[302,161,130,rust],
    [291,158,128,bark],[268,155,122,ash],[249,128,111,soot],[248,105,88,black]].entries()){
    mantle.push(ring(28,(a,j)=>{
      const s=sin(a),f=cos(a),r=6*sin(a*9+i*.2)
      return vertex(q(212+(w+r)*s,y-16*s+(i<3?13*sin(a*6)+9*sin(11*a):0),
        (d+r)*f-9),i===1&&j%4===3?amber:c,.75+.22*f-.29*s+.22*sin(i*7+j*3.1))
    }))
  }
  mantle.push([vertex(q(213,261,4),black)])
  loft(mantle)

  // Bell and chain. Links turn alternately through the depth of the cloak.
  for(let i=0;i<7;i++){
    const x=100-8*i-11*sin(i*.54),y=235+20*i,z=23+4*i+15*sin(i*.52)
    loft(ring(8,a=>ring(4,b=>{
      const f=cos(a),s=sin(a),w=8+4*cos(b),h=15+4*cos(b)
      const u=w*s,v=h*f,k=4*sin(b)
      const m=i%2?.81*u+.59*k:k,t=i%2?.59*u-.81*k:u
      return vertex(q(x+m-v*.4,y+v+m*.4,z+t),f>.42?silver:metal,1+.39*sin(b))
    })),true)
  }
  bands(49,53,[[425,0,0,black],[444,29,30,bark],[448,35,36,silver],
    [442,37,38,tin],[426,29,30,metal],[401,21,22,tin],[391,18,19,metal],
    [386,10,10,silver],[380,9,9,metal],[368,0,0,metal]],11)
  line([[57,346,49,0,tin],[53,361,47,5,metal],[49,374,51,5,tin],[49,386,52,0,tin]],5)

  line([[49,417,53,0,metal],[49,429,53,4,bark],[48,442,53,7,metal],
    [47,449,54,10,tin],[47,454,54,6,bark],[46,457,54,0,metal]],7)

  // A hot drip ending in a round bead, for both the rim and the hands.
  function drip(x,y,z,h,r){
    line([[x-2,y-12,z-6,0,wax],[x,y,z-2,r,wax],[x,y+h*.58,z+1,r*.54,honey],
      [x,y+h*.86,z+3,r,glow],[x,y+h,z+3,0,light]],7)
  }
  line([[125,310,-12,0,amber],[147,324,21,39,amber],[160,323,64,46,honey],
    [188,316,107,44,wax],[221,310,144,42,gold],[244,314,166,34,honey],
    [260,304,178,25,gold],[269,299,185,0,honey]],12)
  line([[317,310,-62,0,amber],[335,297,-26,39,amber],[348,300,22,41,honey],
    [368,298,62,42,wax],[380,286,90,35,honey],[395,276,102,0,gold]],11)
  for(const [x,y,z,a,b,d] of [[221,308,147,237,252,165],
    [235,318,159,269,277,203],[244,320,164,314,297,192],
    [355,293,59,393,230,77],[366,290,85,439,257,93],[374,297,91,431,269,126]]){
    line([[x-7,y+6,z-9,0,amber],[x,y,z,23,amber],
      [.55*x+.45*a,.55*y+.45*b,.55*z+.45*d,21,gold],
      [.25*x+.75*a,.25*y+.75*b,.25*z+.75*d,18,honey],
      [.10*x+.9*a,.10*y+.9*b,.10*z+.9*d,13,gold],[a,b,d,0,honey]],8)
  }
  for(const args of [[164,335,105,35,7],[210,345,162,32,9],[235,329,191,28,5],
    [358,321,81,30,7],[387,311,106,24,6],[410,299,110,20,5]])drip(...args)
  for(const [x,y,z] of [[183,266,123],[325,249,68]]){
    line([[x,y,z-46,0,black],[x,y,z-16,25,metal,23],[x,y,z,24,silver,23],
      [x,y,z+4,21,tin,20],[x,y,z+5,0,metal]],4)
    line([[x,y,z,0,metal],[x,y,z+5,5,tin],[x,y,z+9,0,silver]],6)
    for(const s of [-1,1]){
      line([[x+s*10,y,z-3,0,metal],[x+s*12,y,z+5,3.5,tin],
        [x+s*12,y,z+8,0,silver]],5)
    }
  }

  // Floppy pointed ears fold forward below the loose lip of the candle.
  for(const [x,y,z,s] of [[112,190,-6,-1],[333,152,-32,1]]){
    const ear=[[vertex(q(x-17*s,y,z),amber)]]
    for(const [i,[l,w,c]] of [[0,38,wax],[19,43,gold],[41,39,gold],
      [60,33,honey],[73,16,honey]].entries()){
      ear.push(ring(10,(a,j)=>{
        const h=sin(a),d=cos(a)
        return coat(q(x+l*s,y-.49*l+w*h,z+19*d+21*h*h),v(0,-h,d),d>.8?amber:c,i,j)
      }))
    }
    ear.push([vertex(q(x+77*s,y-47,z+1),light)])
    loft(s<0?ear.reverse():ear)
  }
  drip(76,202,6,52,9)
  drip(368,158,-20,27,6)

  const candle=[[vertex(q(220,271,0),amber)]]
  for(const [i,[y,r,c]] of [[260,87,amber],[251,113,wax],[222,121,wax],
    [173,125,honey],[137,127,wax],[109,131,gold],[94,137,honey],
    [85,125,glow],[85,109,honey],[95,102,amber],[104,99,syrup],
    [106,86,honey],[104,77,amber],[105,63,light],[106,55,amber],
    [104,39,honey],[105,22,amber],[105,13,gold]].entries()){
    candle.push(ring(24,(a,j)=>{
      const s=sin(a),f=cos(a),k=i>9?0:1
      const b=k*(2*sin(a*9)+4*sin(a*5+i*.6))
      return coat(q(218+(r+b)*s,y-.086*r*s+.096*r*f+b,
        (r+.67*b)*f),v(s,i>=7?.66:0,f),j%8===3&&i>=11?white:c,i,j)
    }))
  }
  candle.push([vertex(q(218,105,0),toast)])
  loft(candle)
  for(const [a,h,r] of [[.41,44,10],[.78,29,6],[1.13,39,8],[2,24,10],
    [2.45,72,8],[3.1,33,11],[4.35,46,10],[5,61,7],[5.65,34,8]]){
    const f=cos(a),s=sin(a)
    drip(218+132*s,96-12*s+13*f,132*f,h,r)
  }

  // Honeycomb cells just proud of the barrel.
  for(let i=0;i<4;i++)for(let j=0;j<9;j++){
    const a=-.42-.21*j-.105*(i%2),s=sin(a),f=cos(a),r=127-abs(i-1)*2
    const y=143+22*i-16*s+12*f
    const p=(u,h,k)=>q(218+(r+k)*s+u*f,y-h,(r+k)*f-u*s)
    loft([[vertex(p(0,0,-10),amber)],
      ring(6,b=>vertex(p(-13*sin(b),13*cos(b),5),wax)),
      [vertex(p(0,0,6),i%2?honey:gold)]])
  }

  // Dark amber glass eyes, a broad mouth curved around the barrel
  // and two little nuggets of wax for teeth.
  for(const [x,y,z,r] of [[201,177,121,25],[314,154,77,22]]){
    line([[x-4,y,z-32,0,amber],[x-2,y,z-5,r*1.25,syrup],[x,y,z+4,r,toast],
      [x+2,y-1,z+10,r*.81,bark],[x+3,y-2,z+15,r*.51,wick],
      [x+3,y-2,z+17,0,amber]],10)
    line([[x,y,z+5,0,toast],[x+4,y-10,z+16,5,light],[x+5,y-11,z+18,0,white]],5)
  }
  const smile=[[vertex(q(261,201,78),amber)]]
  for(const [w,h,k,c] of [[56,28,1,honey],[52,24,7,wax],[49,21,9,syrup],[40,16,8,toast]]){
    smile.push(ring(16,a=>{
      const u=cos(a),b=sin(a),t=.43+u*w/125
      return vertex(q(218+(124+k)*sin(t),205-u*11-h*b-7*u*u,(124+k)*cos(t)),
        b<-.71?amber:c,.8-.27*b)
    }))
  }
  smile.push([vertex(q(273,209,119),toast)])
  loft(smile)
  for(const [x,y,z] of [[250,192,129],[298,183,103]]){
    line([[x-4,y-13,z-7,0,gold],[x,y-5,z,11,honey],[x,y+4,z+1,10,linen],
      [x,y+11,z,7,honey],[x,y+13,z,0,amber]],7)
  }

  line([[218,114,0,0,black],[218,103,0,6,black],[215,87,1,4,wick],[215,73,1,0,blue]],6)
  line([[214,93,0,0,blue],[214,82,0,13,ice],[214,70,0,17,white],
    [212,55,0,13,white],[207,39,0,8,light],[203,29,0,5,honey],[196,13,0,0,gold]],10)
  line([[214,92,3,0,wick],[215,84,9,7,blue],[215,76,12,8,ice],
    [214,68,14,5,ice],[210,53,12,0,white]],7)

  // The six thrown drops grow towards the viewer.
  const stream=[[351,167,82,9],[373,184,114,11],[399,201,152,13],
    [434,219,192,17],[478,246,222,21],[533,279,255,29]]
  line([[314,145,50,0,gold],...stream.map(([x,y,z])=>[x,y,z,1.7,honey]),
    [557,292,260,0,glow]],5)
  for(const [x,y,z,r] of stream){
    line([[x-1.1*r,y-1.3*r,z-.63*r,0,syrup],[x-.61*r,y-.73*r,z-.44*r,r*.46,gold],
      [x-.22*r,y-.28*r,z-.21*r,r*.92,amber],[x,y,z,r,gold],
      [x+.22*r,y+.34*r,z+.19*r,r*.94,honey],[x+.4*r,y+.64*r,z+.34*r,r*.71,glow],
      [x+.58*r,y+.87*r,z+.53*r,0,light]],11)
    line([[x,y,z,0,gold],[x-r*.36,y-r*.21,z+r*.8,r*.23,light],
      [x-r*.42,y-r*.25,z+r*1.17,0,white]],6)
  }
  return finish(.637104,1,.507584)
}
