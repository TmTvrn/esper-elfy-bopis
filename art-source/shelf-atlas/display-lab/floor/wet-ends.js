// Endcap displays for Bubbleworks and Build & Rescue. The aisle side of
// each kit is +Z. Leave the header and floor contact to the host rack.
import { sudsOrgan } from './bubbles.js'

const {PI,sin,cos}=Math
const shell='#fff7e9',gold='#ffbe23',ink='#191a35'

function kits({box,art},prefix,ids,base,edge,card){
  box(0,.042,.27,1.77,.084,.503,base)
  box(0,.063,.52,1.776,.024,.019,edge)
  const pitch=1.704/ids.length
  for(const [i,id] of ids.entries()){
    const x=(i+.5-ids.length/2)*pitch,z=.493-(i%2)*.022
    box(x,.277,z-.17,pitch-.013,.385,.327,card)
    art(prefix+id,x,.277,z,0,pitch-.029,.373)
    box(x,.034,.523,.132,.037,.011,shell)
  }
  box(0,.504,.269,1.784,.066,.509,base)
  box(0,.49,.524,1.789,.024,.02,edge)
}

// 035. The pink wand from the Bubbleform bar grows into a full hoop
// for the bubble trick. Match its colours to the loose loops in the cup.
export function bubbleEnd(kit){
  const {box,put,figure,logo,ball}=kit
  const ocean='#1678aa',deep='#154076',tide='#31c9dd',ice='#88fdfa'
  const rose='#ff68b4',lilac='#dfa7ff',violet='#6f49b8',lemon='#ffe85e'
  const pad=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  const disc=(x,y,z,d,c)=>put('rod',x,y,z,d,.014,d,c,PI/2)
  function pearl(x,y,z,d,c){
    disc(x,y,z,d,c)
    disc(x+.026*d,y+.024*d,z+.016,d*.868,ice)
    disc(x+.017*d,y-.023*d,z+.032,d*.734,'#aaacff')
    ball(x-.182*d,y+.207*d,z+.045,d*.149,shell)
    ball(x-.253*d,y+.032*d,z+.042,d*.072,shell)
  }
  function hoop(x,y,z,r,c,n){
    const w=r*.15
    for(let i=0;i<n;i++){
      const a=i*2*PI/n
      box(x+r*cos(a),y+r*sin(a),z,r*6.57/n,w,w,c,0,0,a+PI/2)
    }
  }
  box(0,.947,.031,1.735,1.889,.034,deep)
  kits(kit,'035-0',[1,2,3,5],shell,tide,lilac)

  // Take-home foam figures rest in scooped cartons on either side of
  // the wand pot. The scalloped lids are also the two outer stages.
  for(const s of [-1,1]){
    const x=s*.563,c=s<0?rose:ice
    box(x,.729,.069,.578,.384,.036,violet)
    for(const k of [-1,1])box(x+.271*k,.721,.277,.031,.364,.429,c)
    box(x,.565,.285,.577,.057,.446,c)
    box(x,.938,.282,.584,.048,.443,shell)
    for(let j=-2;j<=2;j++)
      put('bead',x+j*.111,.935,.464,.134,.083+(j%2)*.023,.075,c)
    pad(x,.98,.305,.462,.048,.34,ocean)
    pad(x,1.007,.305,.446,.015,.332,c)
  }
  sudsOrgan(put,-.563,.594,.393,.376)
  figure('polisher',.563,.594,.379,.389,-.167)
  for(const [y,w,h,c] of [[.608,.495,.142,ocean],[.68,.523,.04,lilac],[.703,.515,.015,ice]])
    pad(0,y,.28,w,h,.4,c)
  for(let i=-1;i<=1;i++){
    const x=i*.143,z=.34-i*.048,c=[lemon,rose,ice][i+1],y=.863-i*i*.041
    pad(x,(y+.615)/2,z,.028,y-.615,.028,c)
    hoop(x,y,z,.058,c,10)
  }
  for(const s of [-1,1])pad(s*.255,.769,.118,.034,.463,.034,tide)
  pad(0,.975,.286,.557,.072,.432,rose)
  pad(0,1.022,.286,.534,.031,.419,ice)
  hoop(0,1.385,.08,.333,rose,26)
  figure('bishop_bubblegulp_3d',0,1.038,.317,.697,.17)
  figure('bubble_wisp',-.563,1.015,.304,.579,.272)
  figure('lather',.563,1.015,.314,.574,-.179)

  // Bubbles rise from both wands and spill over the edge of the crest.
  for(const [x,y,d,c] of [
    [-.789,1.633,.184,lemon],[-.635,1.749,.239,lilac],[-.395,1.668,.104,ice],
    [.759,1.553,.187,rose],[.548,1.674,.176,lemon],[.722,1.811,.259,ice]
  ])pearl(x,y,.166,d,c)
  put('bead',0,1.889,.103,1.562,.459,.088,ocean)
  for(const s of [-1,1]){
    pearl(s*.726,1.938,.242,.291,s<0?rose:lilac)
    pearl(s*.487,2.006,.245,.188,s<0?ice:lemon)
  }
  logo('bubbles',0,1.908,.354,1.233,.373)
}

// 023. The Bolt Crew tread surrounds Quakewright. One articulated
// grabber lifts a crystal while a carrier waits at the sorting chute.
export function quarryEnd(kit){
  const {box,put,figure,logo,ball}=kit
  const black='#14141d',tire='#292938',iron='#464861',steel='#aec2cb'
  const orange='#ee691b',ice='#72f6ff',rust='#a34b37',rock='#683743'
  const disc=(x,y,z,d,t,c)=>put('rod',x,y,z,d,t,d,c,PI/2)
  function arm(x,y,u,v,z,w,d,c){
    box((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),w,d,c,0,0,Math.atan2(v-y,u-x))
  }
  function pivot(x,y,z,r){
    disc(x,y,z,r,.075,black)
    disc(x,y,z+.043,r*.72,.028,gold)
    disc(x,y,z+.068,r*.38,.034,iron)
  }
  box(0,1.038,.025,1.733,2.071,.025,ink)
  kits(kit,'023-0',[1,2,3],ink,gold,iron)

  // A low mine cart doubles as the pedestal. Its two wheels sit between
  // the piles of loose crystals in front of the smaller creatures.
  box(-.09,.716,.267,.548,.357,.415,orange)
  for(const s of [-1,1]){
    const x=-.09+s*.195
    disc(x,.71,.456,.291,.114,black)
    disc(x,.71,.504,.206,.025,steel)
    disc(x,.71,.522,.127,.016,tire)
    for(let j=0;j<8;j++){
      const a=j*PI/4
      box(x+.143*sin(a),.71+.143*cos(a),.472,.077,.033,.111,iron,0,0,-a)
    }
    const u=s<0?-.628:.559
    box(u,.566,.269,.474,.058,.446,rust)
    for(let j=-2;j<=2;j++){
      const v=u+.092*j,h=.068+.082*(.5+.5*sin(j*4+s))
      put('gem',v,.575,.46,.118,h,.106,j%2?rock:rust,0,0,.309*j)
      if(j*s>0)put('gem',v,.61,.442,.052,h+.077,.061,ice,0,0,-j*.247)
    }
  }
  box(-.09,.919,.278,.634,.103,.465,gold)
  for(let j=-2;j<=2;j++)box(-.09+j*.109,.92,.519,.051,.082,.018,black,0,0,-.476)
  figure('slate_porter',-.638,.595,.268,.43,.165)
  figure('shalegrin',.544,.596,.259,.442,-.257)

  // A shallow die-cut wheel and bright hub behind the dark excavator.
  const cx=-.09,cy=1.349
  disc(cx,cy,.044,.947,.011,tire)
  disc(cx,cy,.053,.828,.006,gold)
  disc(cx,cy,.059,.722,.005,'#ffe492')
  for(let i=0;i<21;i++){
    const a=i*2*PI/21
    box(cx+.467*cos(a),cy+.467*sin(a),.052,.094,.092,.023,i%2?iron:black,0,0,a)
  }
  figure('quakewright_3d',cx,.971,.307,.746,.149)

  // The lift leans out from the right rail to leave the logo in the clear.
  for(const [x,y] of [[.795,1.052],[.747,1.817]])
    box(x,y,.111,.131,.139,.16,iron)
  arm(.803,.994,.748,1.82,.186,.114,.094,orange)
  arm(.803,.994,.748,1.82,.246,.047,.037,black)
  arm(.745,1.822,.41,1.979,.249,.126,.122,gold)
  arm(.745,1.822,.41,1.979,.316,.041,.029,iron)
  for(const [x,y,d] of [[.795,1.052,.147],[.747,1.817,.215],[.411,1.974,.186]])
    pivot(x,y,.299,d)
  for(const s of [-1,1]){
    box(.411+s*.042,1.789,.305,.019,.283,.022,steel)
    arm(.411,1.651,.411+s*.133,1.505,.318,.049,.073,gold)
    arm(.411+s*.133,1.505,.411+s*.092,1.376,.317,.041,.069,steel)
  }
  pivot(.411,1.652,.345,.128)
  put('gem',.411,1.389,.312,.181,.272,.174,ice,0,0,-.127)
  for(let i=0;i<3;i++){
    const x=-.784+i*.087
    box(x,1.422,.096,.063,.488-.097*i,.126,orange,0,0,-.153)
    disc(x,1.133,.083,.071,.109,iron)
    ball(x,1.133,.144,.047,ice)
  }
  box(-.291,1.92,.111,1.113,.352,.162,black)
  logo('bolt',-.291,1.917,.224,1.098,.381)
}
