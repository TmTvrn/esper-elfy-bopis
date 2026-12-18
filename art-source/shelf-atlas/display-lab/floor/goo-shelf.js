// 020 puts the experiment in an enormous bottle, with sets piled below.
// Here the whole play kit is laid out as a little slime bottling line.
import {columns,gunkShelf,gunkSite} from './gunkworks-feature.js'

const ink='#190d33',plum='#420e59',berry='#93095b',rose='#fa2266',bubble='#ff89cb'
const teal='#165567',mint='#66ffe5',ice='#efffff',lime='#bafa15',grass='#37933b',gold='#ffbf24'
const {PI,cos,sin}=Math

// Rear of Bubbleworks, bay 31. The station faces +Z. Each vendor print
// matches the whole, uncropped artwork on its own physical package.
export const mixSite={x:gunkSite.x,z:gunkSite.z}
export const mixView={from:[-20.83,1.43,30.43],to:[mixSite.x,2.052,26.65]}
export const labTanks=[-.85,-.175,.5,1.175,1.85]
const pairs=[-.245,.344,.933]
// A sideways pair in the middle lets shoppers see the closed lids.
// Both neighbors keep their upright jars and full-size sleeve fronts.
export const lidPair={x:pairs[1],y:.489,z:.583}
const tins=[1.552,2.125]
export const sampleTin={x:tins[1],y:.376,z:.426}
export const lagoonTins=Array.from({length:3},(_,i)=>({x:2.683,y:.194+i*.154,z:.354}))
const face=(vendor,u,y,v,w,h)=>({vendor,x:mixSite.x+u,y,z:mixSite.z+v,w,h})
export const gooPrints=[
  face('gunkworks-mixing-kit',columns[1],.38,.105,.339,.452),
  ...pairs.map((u,i)=>i===1?face('slime-division-tubs',u,.239,.637,.28,.21):
    face('slime-division-tubs',u,.313,.637,.464,.348)),
  face('black-lagoon-ooze-tin',tins[0],.332,.633,.492,.369),
  face('black-lagoon-ooze-tin',sampleTin.x,.184,.633,.144,.108),
]

export function gooCrew({box,put,ball,label,logo,figure,art}){
  const disc=(x,y,z,d,c)=>put('rod',x,y,z,d,.018,d,c,PI/2)
  const tank=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c)
  const strip=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c)
  function droop(x,y,z,r,h,c){
    box(x,y-h/2,z,r*2,h,r*1.75,c)
    ball(x,y-h,z,r*2,c)
    ball(x-.2*r,y-h,z+r*.938,r*.3,ice)
  }
  strip(0,1.36,.023,5.94,2.72,.046,plum)
  strip(0,.062,.329,5.94,.124,.653,ink)
  strip(0,.082,.658,5.921,.034,.012,lime)
  // A stepped tower of three screw-top tubs. Each face is a molded
  // part of the jar. The fangs are the handles for lifting the lid.
  for(let row=0;row<3;row++){
    const x=2.551+.048*(row-1),z=.329,y=.713+row*.642
    const c=[lime,'#9725d2',lime][row]
    tank(x,y+.247,z,.558,.501,c)
    tank(x,y+.531,z,.631,.113,ink)
    tank(x,y+.595,z,.582,.021,c)
    for(let i=-3;i<=3;i++){
      const a=i*.346
      box(x+.308*sin(a),y+.538,z+.309*cos(a),.058,.072,.016,c,0,a)
    }
    for(const k of [-1,1]){
      disc(x+k*.103,y+.324,.604,.176,ice)
      disc(x+k*.103+.02*(row-1),y+.321,.62,.113,ink)
      ball(x+k*.103-.011,y+.34,.636,.021,ice)
      put('spire',x+.078*k,y+.125,.622,.059,.067,.051,ice,0,0,PI)
    }
    put('bead',x,y+.155,.601,.314,.147,.03,plum)
  }
  // Dispenser on the left. Wavy fluid, clear grab rails, a huge button
  // and a bubbling flask-shaped laboratory as the creature's play area.
  const cx=-2.095
  strip(cx,1.607,.056,1.581,1.872,.018,ink)
  disc(cx,1.476,.076,1.511,teal)
  disc(cx,1.476,.097,1.338,berry)
  for(const side of [-1,1]){
    const x=cx+side*.704
    tank(x,1.534,.347,.083,1.513,teal)
    box(x,1.557,.393,.031,1.414,.021,mint)
    for(const h of [.803,2.201])tank(x,h,.347,.164,.116,gold)
  }
  strip(cx,2.393,.322,1.669,.235,.537,rose)
  strip(cx,2.32,.334,1.673,.044,.573,bubble)
  for(let i=-4;i<=4;i++){
    const x=cx+i*.158
    droop(x,2.277,.531,.075,.085+.115*(1+cos(i*2.87))*.5,lime)
  }
  tank(cx,2.549,.328,.51,.079,ink)
  tank(cx,2.648,.328,.376,.117,lime)
  label('SQUISH  PRESS',cx,2.406,.602,0,1.348,.144,berry,ice)
  for(const [a,b,d] of [[.477,1.941,.09],[.394,1.836,.144],[-.417,1.704,.101],[-.532,1.943,.134]]){
    disc(cx+a,b,.249,d,lime)
    disc(cx+a-.01,b+.012,.269,d*.55,teal)
  }
  for(let j=0;j<3;j++)strip(cx,.795+j*.051,.332,1.484-.159*j,.056,.559, [rose,lime,grass][j])
  figure('mudmaw',cx,1.079,.384,.623,.031)
  put('bead',cx,1.005,.337,1.003,.131,.592,lime)
  put('rod',cx,1.062,.35,.816,.034,.562,lime)
  for(let i=0;i<4;i++)droop(cx-.485+i*.27,.954,.626,.032,.025+i*.034,lime)
  // Mini lab. Slime travels through a clear tube over the packaging line.
  logo('goo',.492,2.103,.433,2.981,1.124)
  strip(.509,1.559,.223,3.198,.113,.273,ink)
  strip(.509,1.551,.37,3.236,.067,.02,mint)
  // Five tanks share the mini lab. Swarmhusk joins from the capsule window.
  for(const [i,x] of labTanks.entries()){
    disc(x,1.194,.061,.613,i%2?berry:teal)
    disc(x,1.194,.081,.566,ink)
    tank(x,1.527,.342,.128,.091,teal)
    tank(x,1.491,.342,.206,.045,gold)
    droop(x,1.473,.362,.028,.046,lime)
  }
  for(const [i,id] of ['spout_tortoise','bubblepox','tar_glutton','fangvial','swarmhusk'].entries()){
    const x=labTanks[i]
    tank(x,.846,.35,.521,.163,i%2?berry:teal)
    tank(x,.924,.35,.539,.037,i%2?rose:mint)
    figure(id,x,.943,.349,[.434,.435,.443,.469,.38][i],i===2?-.31:.028)
  }
  strip(0,.687,.328,5.925,.112,.628,ink)
  for(const [name,x,w,c] of [
    ['MINI LAB',-2.487,.821,bubble],['GUNKWORKS',-1.272,1.374,lime],
    ['SLIME DIVISION',.344,1.612,mint],['BLACK LAGOON',2.108,1.574,gold]
  ])label(name,x,.69,.65,0,w,.102,ink,c)
  // Keep the six original sets together in an inset rack.
  strip(-2.487,.375,.332,.916,.022,.564,rose)
  for(const [i,n] of [1,2,4,3,5,23].entries()){
    const x=-2.783+.297*(i%3),y=i<3?.244:.505
    strip(x,y,.356,.282,.23,.499,berry)
    art('020-'+String(n).padStart(2,'0'),x,y,.609,0,.269,.22)
  }
  gunkShelf({box,put,label})
  // Twin tubs in open-top sleeves with ribbed caps projecting above.
  for(const [j,x] of pairs.entries()){
    strip(x,j===1?.239:.314,.61,.552,j===1?.226:.364,.048,ink)
    for(const s of [-1,1]){
      const u=x+.135*s,c=s<0?'#6ebc15':'#802eca'
      if(j===1){
        const {y,z}=lidPair
        // Two jars rest lengthwise in the tray, 7 mm below the next shelf.
        strip(u,.244,.315,.26,.24,.451,plum)
        put('rod',u,y,.305,.249,.407,.249,c,PI/2)
        put('rod',u,y,z-.038,.267,.076,.267,ink,PI/2)
        for(let i=0;i<3;i++){
          const w=.06+.015*i
          strip(x+s*.209,.272-i*.024,.636,w,.007,.002,i?c:gold)
        }
        continue
      }
      tank(u,.33,.432,.249,.407,c)
      tank(u,.56,.432,.267,.076,ink)
      tank(u,.603,.432,.209,.014,c)
      for(let i=-2;i<=2;i++){
        const a=i*.507
        box(u+.133*sin(a),.561,.432+.133*cos(a),.019,.061,.009,'#382d42',0,a)
      }
    }
  }
  // The shorter sleeve carries the openable pocket tin. Both retain the
  // full illustration, with a stack of three lacquer tins at the end.
  strip(tins[0],.335,.398,.535,.419,.464,teal)
  tank(tins[0],.569,.353,.465,.056,ink)
  tank(tins[0],.599,.353,.421,.012,gold)
  strip(sampleTin.x,.184,.398,.535,.12,.464,teal)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)strip(sampleTin.x+s*.169,.166+i*.017,.632,.147-.028*i,.01,.004,[rose,bubble,mint][i])
    disc(sampleTin.x+s*.22,.207,.63,.022,gold)
  }
  for(const {x,y,z} of lagoonTins){
    tank(x,y,z,.476,.138,ink)
    tank(x,y+.048,z,.503,.052,teal)
    tank(x,y+.073,z,.464,.008,mint)
    disc(x,y,.601,.095,gold)
    for(let k=0;k<3;k++)strip(x,y-.012-.012*k,.618,.182+.018*k,.009,.013,k?rose:mint)
  }
}
