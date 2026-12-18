// Atlas references are scenes, not the isolated sculpture sheets. Aim from
// the approaching aisle so that the relationship to the stock is visible.
import { featureKit } from './feature-kit.js'
import { islandCasts } from './island-casts.js'
import { scentTrio } from './jewel-fronts.js'
import { airMail, twoPlayer, paperCastle } from './story-island.js'
import { STEP } from './levels.js'

const pi=Math.PI,half=pi/2
const paper='#fff1c9',ink='#211934',gold='#ffb437',cherry='#d73548', mint='#53ebd4', jade='#087579',
  sky='#69ceff',blue='#1757ab',pink='#ff77ad',plum='#6a3b85',berry='#992a5b',leaf='#70c356',wood='#804229'
const pop=[cherry,gold,jade,sky,pink,plum]
// Merchandise wraps the surfaces customers can reach. Refills have hanging
// tabs, the little display models sit in open boxes and books stand on end.
const packStyle={drums:'soft',gloop:'tub',harp:'card',compact:'card',claw:'open',fort:'open',bookhouse:'books',hatch:'nest',crayons:'sleeve'}
const inventory=(scene,...numbers)=>numbers.map(n=>String(scene).padStart(3,'0')+'-'+String(n).padStart(2,'0'))
const designs=[
  // model, level, x, z, department, scene, title, builder
  ['rail',0,4.8,12.35,25,16,'Alpine Express',viaduct],
  ['crayons',0,-5,13.15,15,22,'Ink Parade',press],
  ['claw',0,14.1,10,22,23,'Ladder Track',tread],
  ['drums',0,-14.1,11,40,40,'Cozy Construct',pillow],
  ['skycity',0,14.1,20.35,27,6,'Skypost',airfield],
  ['gloop',0,-14.3,20,21,20,'Gloop Lab',lab],
  ['gamepad',1,-14.4,10.4,33,58,'Two Player',pad],
  ['clawbox',1,14.25,11,35,30,'Catch Me',prizes],
  ['fort',1,14.3,20.9,36,42,'Brick Gate',gate],
  ['windup',1,-14.1,19.7,5,32,'Windwonder',clockmaker],
  ['harp',2,-14.36,20.55,46,36,'Palace Charms',jewels],
  ['bookhouse',2,14.42,11,7,9,'Afterlight',story],
  ['compact',2,-14.3,10,6,44,'Dress Circle',vanity],
  ['hatch',2,14.05,20,43,14,'Orchard Dragons',orchard]
]
export const exhibits=designs.map(([name,level,x,z,department,ref,title,build])=>({
  name,level,x,z,y:level*STEP,department,ref,title,build,
}))

// Each of these cabinets has a different cast on the far side.
export const returns=[
  ['clawbox','prize-acts','Catch Me • The second act',14.45,15.79,2.62],
  ['bookhouse','story-end','Afterlight • The last page',14.45,15.75,2.25]
]

export function buildIslands(ctx,exhibits){
  const poses=[]
  for(const e of exhibits){
    const {x,y,z,level,name,title,department:dept}=e
    const angle=({claw:-.23,drums:.31,skycity:-.19,windup:-.32,harp:.31,compact:-.16,hatch:.27})[name]||0
    const reverse=returns.find(([key])=>key===name)?.[1]
    const kit=featureKit(ctx,{x,z,level,dept,name:title,ry:pi+angle,reverse})
    const {box,put,foot,label,art}=kit
    const bead=(...a)=>put('bead',...a)
    const disk=(...a)=>put('rod',...a)
    const hero=(u,h,v,size,a=0,motion='still')=>poses.push({name,...kit.point(u,h,v,a),size,motion})
    // Merchandise on every exposed face. A high side rack can meet a low
    // bench, and the bridge supports can split to leave a walk-through.
    function rack(u,v,w,d,rows,dy,ids,base,trim,cols=3,reserveBack=false){
      const top=.18+rows*dy
      foot(u,v,w,d,top)
      box(u,.077,v,w,.154,d,base)
      box(u,top/2,v,w-.35,top,d-.35,ink)
      for(let j=0;j<=rows;j++){
        box(u,.15+j*dy,v,w+.035,.067,d+.035,trim)
        box(u,.166+j*dy,v,w+.048,.016,d+.048,paper)
      }
      let k=0
      for(let j=0;j<4;j++){
        const sn=[0,1,0,-1][j],cs=[1,0,-1,0][j]
        const span=j%2?d-.34:w,depth=(j%2?w:d)/2
        const style=packStyle[name]
        const count=j%2?Math.max(1,Math.round(span/.55)):cols
        for(let row=0;row<rows;row++){
          const upper=row>0 && row===rows-1
          const n=style==='card'&&upper?count+1:style==='books'&&row===0?Math.max(1,count-1):count
          // The working charms use the three existing rear ledges.
          // Keep the print order on the remaining returns unchanged.
          if(j===2&&reserveBack){k+=n;continue}
          const pitch=span/n, y=.15+row*dy
          for(let i=0;i<n;i++){
            const t=(i+.5-n/2)*pitch, h=y+.5*dy, id=ids[k++%ids.length]
            const a=u+t*cs+sn*depth,b=v-t*sn+cs*depth
            const tint=pop[(k+row)%pop.length],front=j*half
            const block=(offset,height,inset,width,H,D,color)=>box(a+offset*cs-inset*sn,height,b-offset*sn-inset*cs,width,H,D,color,0,front)
            if(style==='card' && (upper || rows===1)){
              block(0,h,.091,pitch-.043,dy-.124,.045,tint)
              block(0,y+dy-.069,.121,.038,.034,.253,paper)
              art(id,a-.063*sn,h-.028,b-.063*cs,front,pitch-.06,dy-.188)
            }else if(style==='tub' && upper){
              const r=Math.min(.4,pitch-.067),x=a-sn*.15,z=b-cs*.15
              disk(x,h,z,r,dy-.129,r,tint)
              disk(x,y+dy-.08,z,r+.028,.065,r+.028,paper)
              art(id,x+sn*r*.511,h,z+cs*r*.511,front,r*.77,dy-.216)
            }else if(style==='open' && upper && j===0){
              block(0,h,.2,pitch-.015,dy-.078,.05,ink)
              for(const sign of [-1,1])block(sign*(pitch/2-.032),h,.094,.041,dy-.078,.204,trim)
              block(0,y+.071,.091,pitch-.015,.085,.246,base)
              art(id,a,h+.035,b-.133,front,pitch-.097,dy-.18)
              if(name==='claw')for(const side of [-1,1]){
                disk(a+side*pitch*.199,h-.078,b,.136,.087,.136,ink,half)
                disk(a+side*pitch*.199,h-.078,b+.047,.069,.021,.069,gold,half)
              }
            }else if(style==='soft' && upper){
              bead(a-.129*sn,h,b-.129*cs,pitch-.021,dy-.051,.425,tint,0,front)
              block(0,y+.095,.022,pitch-.01,.12,.071,base)
              art(id,a+.059*sn,h,b+.059*cs,front,pitch*.53,dy*.49)
            }else{
              const spine=style==='books'&&row%2===0&&i%2===0&&pitch>.39
              const w=pitch-(spine ? .163 : .018),shift=spine ? .064 : 0
              if(spine)for(let q=0;q<2;q++){
                const f=-pitch*.5+.044+q*.062
                block(f,h,.096,.054,dy-.084,.195,q?base:tint)
                block(f,h+dy*.26,-.006,.045,.042,.016,gold)
              }
              block(shift,h,.102,w,dy-.085,.184,k%4?base:trim)
              art(id,a+shift*cs,h,b-shift*sn,front,w-.025,dy-.104)
              if((style==='nest' && upper) || (style==='sleeve' && row%2)){
                block(shift,y+.066,-.014,w,.077,.036,tint)
                block(shift,y+.065,-.038,.102,.034,.014,paper)
              }
            }
            if(i%2===0 && !j)block(0,y-.002,-.035,.141,.054,.026,paper)
          }
        }
      }
      return top
    }
    const banner=(text,u,h,v,w,H,color,fg=paper)=>{
      box(u,h,v,w+.09,H+.087,.101,gold)
      for(const k of [-1,1])label(text,u,h,v+k*.058,k<0?pi:0,w,H,color,fg)
    }
    const scene={...kit,rack,bead,disk,hero,banner}
    e.build(scene)
    islandCasts[name]?.(scene)
    ctx.stations.push({x,y,z,r:1.6,level})
  }
  return poses
}

function viaduct({rack,hero,box,put,ball,logo}){
  const kits=inventory(16,1,2,3,4,5)
  for(const k of [-1,1]){
    const x=k*1.36
    rack(x,0,1.03,2.26,3,.54,kits,'#0b4c56',gold,2)
    box(x,2.09,0,.66,.69,.93,wood)
    for(let j=0;j<3;j++){
      const u=k*(1.48-.24*j)
      put('spire',u,2.16,.59,.46,.83-.12*j,.46,jade)
      put('spire',u,2.4-.043*j,.59,.25,.39,.25,paper)
    }
    for(const v of [-.52,.52])box(k*.935,2.37,v,.69,.16,.14,wood,0,0,k*.55)
  }
  box(0,2.601,0,4.24,.24,1.42,wood)
  for(const k of [-1,1])box(0,2.743,k*.485,4.3,.073,.075,gold)
  for(let i=-9;i<=9;i++)box(i*.218,2.715,0,.135,.04,1.27,ink)
  // Trim the front beam and the south face of the trestle together.
  for(const side of [-1,1])box(0,2.524,side*.736,3.195,.389,.094,jade)
  crest(logo,'alpine',0,2.491,0,.804,2.953,.928)
  hero(.37,2.779,0,2.96)
  for(let i=0;i<5;i++)ball(-.45-i*.4,4.68+i*.224,-.21,.33+i*.101,paper)
}

function press({rack,hero,box,disk,figure,logo,bead,label,ball}){
  const inks=[cherry,gold,blue]
  const h=rack(-.87,0,1.75,1.65,4,.53,inventory(22,1,2,3,4),blue,gold)
  hero(-.88,h,0,2.31,.15)
  const y=rack(.876,.24,1.74,1.13,2,.434,inventory(22,6,7,9),berry,pink,3)
  box(.876,y+.035,.24,1.76,.067,1.16,paper)
  for(let j=0;j<3;j++){
    const u=.346+j*.51
    box(u,y+.074,.22,.34,.018,.96,inks[j])
    if(j===1){
      disk(u,y+.174,.53,.259,.164,.259,wood)
      disk(u,y+.312,.53,.115,.122,.115,wood)
      disk(u,y+.393,.53,.204,.056,.204,inks[j])
    }else{
      // The same stamp makes a red print and a foil one. The diagonal
      // shine on the second card follows Mercurial's silver curl.
      const foil=j===2,silver='#c4e2f4'
      box(u,y+.336,.297,.467,.519,.037,foil?sky:cherry)
      box(u,y+.333,.319,.432,.482,.012,foil?ink:paper)
      if(foil){
        for(const [i,c] of [blue,sky,silver,pink].entries()){
          const t=i*.043
          box(u-.144+t,y+.493+.018*i,.331,.034,.154,.008,c,0,0,-.74)
          box(u+.019+t,y+.146+.018*i,.331,.034,.154,.008,c,0,0,-.74)
        }
      }
      box(u,y+.095,.56,.443,.024,.368,foil?silver:gold)
      box(u,y+.114,.56,.412,.014,.337,foil?plum:berry)
      figure(foil?'chrome_splat':'gloaming_daub',u,y+.121,.562,.396,foil?-.228:.18)
      box(u,y+.052,.785,.493,.116,.071,foil?silver:gold)
      label(foil?'MERCURIAL':'GLOAMING DAUB',u,y+.052,.826,0,.467,.091,ink,paper)
    }
    disk(u,3.449,.153,.48,.507,.48,inks[j],0,0,half)
    for(let k=0;k<3;k++){
      const x=u+(k-1)*.142, drip=.13+.066*((k+j*2)%3)
      bead(x,3.347-drip*.5,.219,.147,drip,.092,inks[j])
    }
  }
  // Countertop presses behind the try-out stamps, under a poster that
  // still appears to be coming off the three-colour roller in scene 022.
  for(const k of [-1,1]){
    const u=.862+.394*k
    box(u,1.175,.014,.643,.09,.438,ink)
    box(u,1.248,.018,.489,.065,.34,paper)
    for(const t of [-1,1])disk(u+t*.267,1.561,-.028,.039,.778,.039,ink)
    box(u,1.46,.021,.514,.102,.375,k>0?blue:cherry)
    box(u,1.87,-.015,.645,.084,.236,ink)
    disk(u,1.786,.031,.079,.654,.079,gold)
    disk(u,2.098,.031,.039,.533,.039,ink,0,0,half)
    ball(u+k*.266,2.098,.031,.108,cherry)
  }
  for(const u of [.071,1.65]){
    box(u,2.272,-.258,.076,2.453,.093,blue)
    box(u,3.477,-.082,.076,.073,.58,ink)
  }
  disk(1.714,3.183,.162,.056,.57,.056,ink)
  disk(1.714,2.784,.163,.136,.39,.136,cherry)
  box(.861,2.821,.131,1.561,1.169,.097,paper)
  label('MAKE A BIGGER WORLD!',.861,2.906,.193,0,1.498,.214,paper,ink)
  logo('printshop',.861,2.507,.221,1.808,.568)
  logo('printshop',.861,2.668,.058,1.485,.518,pi)
  // The toy standing on the roller repeats the first brush stamp below.
  disk(.932,3.688,.153,.522,.081,.522,plum)
  figure('gloaming_daub',.932,3.7285,.153,1.281,-.17)
}

function tread({rack,box,disk,hero,logo,figure,ball,label}){
  const ids=inventory(23,1,2,3,4,5)
  rack(0,-.644,3.55,.846,3,.576,ids,ink,gold,5)
  const h=rack(-1.108,.52,1.33,1.47,4,.45,ids,blue,gold,2)
  hero(-1.1,h,.36,1.53,-.09)
  const deck=rack(.673,.49,2.19,1.422,1,.47,ids,ink,gold,3)
  for(let j=0;j<10;j++)box(-.42+j*.216,1.919-.132*j,.611,.106,.12,.85,gold,0,0,-.55)
  for(const v of [.17,1.049])box(.58,1.234,v,2.481,.124,.123,blue,0,0,-.55)
  // A level carriage rides the ladder. Its two axles follow the incline,
  // with a taller bracket at the downhill end to keep the bus upright.
  const lift=.068,top=2.104
  box(lift,top-.054,.58,.896,.108,.926,ink)
  box(lift,top-.012,.58,.934,.026,.941,cherry)
  for(const sign of [-1,1]){
    const x=lift+sign*.316,y=1.919-(x+.42)*.132/.216+.138
    box(x,(top-.047+y)/2,.609,.109,top-.047-y,.746,blue)
    for(const v of [.229,.989]){
      disk(x,y,v,.201,.109,.201,ink,half)
      disk(x,y,v+(v>.6?.063:-.063),.122,.034,.122,gold,half)
    }
    box(lift+sign*.426,top+.048,.609,.054,.104,.863,gold)
  }
  for(let j=-2;j<=2;j++)box(lift+j*.109,top-.063,1.049,.063,.077,.018,gold,0,0,-.41)
  // A blue headboard picks the pale little bus out from the truck
  // convoy. Marker lamps and a pair of reflectors flank the lift.
  const board=lift-.008
  for(const [z,w,h,c] of [[.133,.677,.677,blue],[.152,.617,.616,sky]]){
    box(board,top+.316,z,w,h,.029,c)
    disk(board,top+.545,z,.574,.033,h*.571,c,half)
  }
  for(const k of [-1,1]){
    ball(board+k*.31,top+.585,.171,.056,paper)
    box(lift+k*.375,top-.064,1.048,.118,.066,.018,cherry)
    box(lift+k*.375,top-.064,1.064,.076,.032,.017,paper)
  }
  figure('busling',lift+.049,top+.001,.609,.89,-.918)
  // A bus stop tucked under the high end of the ramp. The punched
  // ticket and the three raised stops read uphill from right to left.
  disk(-.065,deck+.047,.796,.529,.094,.427,plum)
  disk(-.065,deck+.253,.796,.077,.466,.077,gold)
  box(-.065,deck+.48,.806,.589,.33,.119,plum)
  box(-.065,deck+.48,.869,.549,.281,.017,paper)
  label('BUS',-.065,deck+.48,.884,0,.409,.207,plum,paper)
  for(const side of [-1,1])disk(-.065+side*.269,deck+.48,.882,.069,.022,.069,ink,half)
  box(.58,1.234,1.117,2.48,.041,.02,paper,0,0,-.55)
  const digits=[['010','110','010','010','111'],['111','001','111','100','111'],['111','001','111','001','111']]
  digits.forEach((rows,i)=>{
    const x=1.36-.78*i,y=1.234-(x-.58)*Math.tan(.55)
    disk(x,y,1.142,.317,.055,.317,plum,half)
    disk(x,y,1.177,.264,.026,.264,gold,half)
    rows.forEach((row,j)=>{
      for(let k=0;k<3;k++)if(row[k]==='1')box(x+(k-1)*.037,y+(2-j)*.037,1.203,.038,.038,.026,ink)
    })
  })
  for(let j=0;j<3;j++){
    const u=.564+j*.48
    box(u,2.188,-.52,.425,.37,.44,gold)
    box(u+.107,2.457,-.52,.24,.2,.38,ink)
    box(u+.107,2.464,-.324,.171,.109,.015,sky)
    for(const k of [-1,1]){
      disk(u+k*.132,2.011,-.271,.21,.059,.21,ink,half)
      disk(u+k*.132,2.011,-.233,.104,.032,.104,paper,half)
    }
    ball(u-.146,2.244,-.291,.063,[cherry,gold,mint][j])
  }
  box(.79,3.374,-.681,1.846,.237,.143,ink)
  crest(logo,'ladder',.79,3.394,-.672,.19,2.196,.668)
  for(const u of [.06,1.52]){
    box(u,2.625,-.838,.061,1.447,.061,gold)
    box(u,3.313,-.762,.061,.069,.175,gold)
  }
}

// A cut-out crest can be read from either approach. A broad stand can
// carry the two decals on opposite faces with the same local centre.
function crest(logo,key,x,y,z,r,w,h){
  logo(key,x,y,z+r,w,h)
  logo(key,x,y,z-r,w,h,pi)
}

function pillow({rack,hero,box,bead,disk,ball,logo,figure}){
  const ids=inventory(40,4,5,6,7)
  const h=rack(.665,-.196,2.18,2.35,1,.575,ids,plum,pink,3)
  hero(.625,h,-.26,2.18,-.27)
  const tower=-1.065
  const y=rack(tower,.22,1.26,1.38,4,.53,ids,'#166272',mint,2)
  // 040's quilted crawl tube doubles as a nest. Point each pair of soft
  // toys toward its own opening, with the big version asleep on the roof.
  for(let i=0;i<=10;i++){
    const a=pi*i/10,x=tower+Math.cos(a)*.592,v=y+.201+Math.sin(a)*.552
    disk(x,v,.205,.272,1.428,.272,i%2?sky:mint,half)
    for(const k of [-1,1])ball(x,v,.205+k*.716,.24,paper)
  }
  for(const k of [-1,1])for(const t of [-1,1]){
    const x=tower+k*.236,z=.22+t*.391,c=k>0?pink:gold
    bead(x,y+.22,z,.472,.455,.486,c)
    for(const j of [-1,1])ball(x+j*.08,y+.244,z+t*.219,.062,ink)
    bead(x,y+.433,z,.127,.195,.136,leaf,0,0,k*.58)
  }
  bead(tower,3.537,.202,1.378,1.081,1.251,leaf)
  for(const k of [-1,1]){
    bead(tower+k*.429,3.188,.658,.43,.382,.53,mint)
    bead(tower+k*.213,3.592,.792,.195,.048,.057,ink,0,0,-k*.17)
    bead(tower+k*.326,3.488,.753,.177,.09,.077,pink)
    bead(tower+k*.136,4.123,.203,.206,.532,.297,jade,0,0,-k*.827)
  }
  ball(tower,3.482,.823,.084,berry)
  for(const x of [-.236,1.506]){
    disk(x,2.146,-1.33,.052,2.783,.052,gold)
    box(x,3.537,-.834,.069,.072,1.025,gold)
  }
  crest(logo,'cozy',.78,3.692,-.335,.046,2.421,.817)
  // A pair from the Oddle nursery play lookout and gatekeeper. The
  // piped cushions sit on the battlement and outside the zippered gate.
  for(const [x,b,z,c] of [[.526,2.454,.147,pink],[.401,h,.737,mint]]){
    box(x,b+.022,z,.496,.054,.421,berry,0,-.27)
    bead(x,b+.064,z,.658,.131,.544,c,0,-.27)
    bead(x,b+.063,z,.669,.026,.555,paper,0,-.27)
    for(const k of [-1,1])ball(x+k*.266-.047,b+.064,z+k*.074+.172,.072,gold)
  }
  figure('mendmoss',.526,2.574,.147,.558,-.077)
  figure('lustre_wane',.392,h+.119,.793,.445,.238)
  // From a flat pad to a folded corner to a freestanding cushion arch.
  // Leave a gap in front of the gatekeeper, including its tiny moon.
  function cushion(x,y,w,angle,color){
    bead(x,y,.856,w,.188,.283,color,0,0,angle)
    bead(x,y,.856,w+.013,.036,.304,paper,0,0,angle)
  }
  cushion(-.176,h+.091,.501,0,sky)
  cushion(.81,h+.08,.384,0,pink)
  cushion(.884,h+.227,.345,.65,mint)
  for(const side of [-1,1])cushion(1.374+side*.195,h+.212,.518,-side*1.106,mint)
  cushion(1.374,h+.435,.402,0,plum)
  // A sewn crescent pennant and a matching patch on the arch.
  disk(1.125,(h+3.133)/2,.169,.041,3.133-h,.041,gold)
  ball(1.125,3.153,.169,.095,gold)
  box(1.38,2.889,.169,.517,.377,.049,plum)
  for(const [y,z,d] of [[2.889,.204,.273],[h+.435,1.013,.154]]){
    disk(1.368,y,z,d,.028,d,gold,half)
    disk(1.417,y+.027,z+.019,d*.775,.019,d*.775,plum,half)
  }
  for(let i=0;i<6;i++)box(1.187+i*.074,2.737,.201,.037,.014,.015,paper)
}

function airfield({rack,hero,box,bead,disk,ball,logo,figure}){
  const kits=inventory(6,1,2,3,4,5,6,7)
  const h=rack(.37,.13,2.94,1.79,2,.495,kits,blue,paper,5)
  rack(-1.46,-.17,.718,1.795,4,.51,kits,blue,sky,1)
  // A hanging blimp over a miniature city and a working-height runway.
  hero(.42,2.544,-.057,2.51,-.31,'floating')
  for(const x of [-.146,1.05]){
    const v=(x-.42)*.317
    disk(x,4.39,v,.022,1.04,.022,ink)
    box(x,4.905,(v+.139)/2,.064,.058,Math.abs(.139-v)+.054,blue)
  }
  box(.37,h+.02,.627,2.86,.03,.623,ink)
  for(const k of [-1,1]){
    box(.37,h+.042,.627+k*.271,2.839,.009,.014,paper)
    for(let j=-2;j<=2;j++)box(.37+k*1.271,h+.044,.627+j*.081,.217,.012,.046,paper)
  }
  for(let i=0;i<9;i++)box(-.569+i*.235,h+.05,.63,.116,.014,.032,paper)
  for(let i=0;i<6;i++){
    const x=-.809+i*.45,ht=[.52,.79,.616,.47,.87,.44][i]
    box(x,h+ht/2,-.271,.407,ht,.697,i%2?paper:cherry)
    box(x,h+ht,-.271,.431,.067,.72,jade)
    for(let j=1;j*.194<ht;j++)for(const k of [-1,1]){
      box(x+k*.087,h+j*.194,.09,.111,.107,.032,blue)
      box(x+k*.087,h+j*.194,-.633,.111,.107,.032,blue)
    }
    ball(x,h+.046,.932,.063,gold)
  }
  // Flight samples peel off the runway toward a larger one hanging from
  // the same rail as 006's airship. Keep the moving gondola lane clear.
  for(let i=0;i<3;i++){
    const x=-.468+i*.806,z=.64+.105*Math.cos(3*i),rise=.071+i*i*.084
    disk(x,h+.062,z,.279,.045,.244,blue)
    // The blue flight cradle catches the forward keel on both casts.
    disk(x,h+.059+.5*rise,z,.032,rise,.032,sky)
    disk(x,h+.065+rise,z+.069,.206,.012,.281,sky)
    figure('chromadrift',x,h+.071+rise,z,.51,.265-i*.129)
  }
  const x=-1.481
  disk(x,2.733,-.23,.28,1.052,.28,paper)
  disk(x,3.203,-.23,.832,.337,.832,blue)
  for(let j=0;j<10;j++){
    const a=j*pi/5
    box(x+.422*Math.sin(a),3.218,-.23+.422*Math.cos(a),.229,.194,.036,sky,0,a)
  }
  disk(x,3.417,-.23,.965,.118,.965,gold)
  airMail({box,disk,bead,logo})
  for(const s of [-1,1]){
    bead(x+s*.271,3.523,-.258,.566,.211,.482,paper)
    // Stagger the two hangers to follow the swept wings at this angle.
    const mount=x+(s<0 ? -.115 : .105)
    box(mount,4.857,.139,.045,.02,.152,ink)
    disk(mount,4.4975,s<0 ? .095 : .185,.017,.699,.017,ink)
  }
  box(-.137,4.901,.139,3.337,.068,.079,blue)
  figure('chromadrift',x,3.627,.166,1.09,.193)
}

function lab({rack,hero,disk,bead,ball,figure,logo}){
  const ids=inventory(20,1,2,3,4,5)
  rack(-1.214,0,1.08,1.888,4,.522,ids,ink,leaf,2)
  const h=rack(.535,.023,2.41,2.24,2,.514,ids,'#482a69',leaf,4)
  hero(1.011,h,-.106,1.513,-.182)
  // A jelly released from its mould beside the original experiment kit.
  disk(-.166,h+.036,-.111,.923,.071,.923,plum)
  disk(-.166,h+.089,-.111,.854,.034,.854,mint)
  figure('jellykeep',-.166,h+.106,-.111,.927,.057)
  disk(-1.215,2.96,0,1.096,1.37,1.096,leaf)
  bead(-1.21,3.565,0,1.12,1.11,1.11,leaf)
  for(const k of [-1,1]){
    bead(-1.208+k*.204,3.661,.48,.236,.23,.23,paper)
    ball(-1.208+k*.204,3.679,.598,.097,ink)
  }
  // A goopy, many-fingered sample escaping from an upturned jar.
  bead(-1.21,3.395,.518,.556,.267,.138,ink)
  for(const x of [-1.347,-1.219,-1.091])bead(x,3.495,.582,.091,.098,.04,paper)
  bead(-1.12,3.319,.577,.196,.101,.06,pink)
  bead(-1.481,3.907,.369,.082,.225,.075,paper,0,0,-.61)
  for(const k of [-1,1]){
    const x=-1.21+k*.744,y=3.102+k*.154
    bead(x,y,.02,.875,.325,.428,leaf,0,0,k*.65)
    bead(x+.274*k,y+.235,.048,.472,.494,.445,leaf)
    for(let i=-1;i<=1;i++)bead(x+.273*k+i*.147,y+.476-i*i*.068,.078,.144,.355,.128,leaf,0,0,-i*.342)
  }
  disk(-1.215,2.302,0,1.186,.152,1.186,plum)
  for(let i=0;i<5;i++)bead(-1.65+i*.2,2.285,.526,.18,.35+.199*(i%3),.198,leaf)
  logo('slime',-1.215,2.812,.612,1.598,.567)
  logo('slime',-1.215,2.812,-.612,1.598,.567,pi)
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
    const x=-.501+i*.347,v=.857-j*.26
    if(!j && (i===0 || i===3)){
      disk(x,h+.032,v,.313,.064,.313,plum)
      figure('jellykeep',x,h+.064,v,.29,i===0 ? .132 : -.146)
      continue
    }
    disk(x,h+.12,v,.224,.244,.224,pop[(j+i)%6])
    disk(x,h+.256,v,.249,.044,.249,paper)
  }
}

function pad({rack,hero,box,disk,ball,logo}){
  const ids=inventory(58,1,2,3,4,5,6)
  rack(-.55,-.65,2.56,.868,3,.582,ids,ink,sky,4)
  const h=rack(1.189,.112,.96,2.447,3,.574,ids,plum,mint,2)
  rack(-.473,.712,2.312,.888,1,.568,ids,ink,plum,4)
  twoPlayer({box,disk,ball,logo})
  for(const k of [-1,1]){
    const u=-.47+k*.587,tint=k<0?'#fe486c':mint
    box(u,1.29,.292,1.068,.89,.161,ink)
    box(u,1.316,.383,.997,.711,.047,tint)
    box(u,1.316,.413,.951,.668,.028,k>0?'#401a6d':'#162c6e')
    // Each station carries one half of the heart on the return. Two
    // little runners climb inward to meet at the central screen seam.
    for(let j=0;j<5;j++){
      const x=u+k*(.369-j*.184),y=1.031+j*.061
      box(x,y,.441,.164,.046,.039,tint)
      if(j===1){
        box(x,y+.137,.447,.17,.165,.041,tint)
        for(const d of [-1,1]){
          box(x+d*.044,y+.04,.447,.049,.063,.04,paper)
          box(x+d*.042,y+.152,.473,.029,.068,.013,ink)
        }
      }
    }
    for(let j=1;j<=3;j++)box(u-k*(.408-.027*j),1.266+.057*j,.444,.054*j,.057,.037,cherry)
    box(u-k*.299,1.495,.444,.097,.059,.037,pink)
    disk(u-.271,.913,.798,.048,.316,.048,ink)
    ball(u-.271,1.079,.798,.184,cherry)
    for(let j=0;j<3;j++)disk(u+.056+j*.127,.787,.818,.104,.075,.104,pop[j])
  }
  hero(-.127,h+.108,.079,2.565)
}

function prizes({rack,hero,box,bead,ball,disk,banner,figure,logo,label}){
  const ids=inventory(30,8,8,9,9,1,2,3,6)
  rack(-.54,.124,2.36,1.856,2,.49,ids,ink,pink,5)
  const x=-.537
  for(const k of [-1,1])for(const a of [-1,1])box(x+k*1.076,2.305,.086+a*.847,.063,2.341,.074,sky)
  box(x,3.534,.111,2.31,.211,1.882,plum)
  crest(logo,'catch',x,3.487,.111,.971,2.384,.743)
  for(const k of [-1,1]){
    box(x,1.253,.107+k*.912,2.218,.176,.074,berry)
    label('GRAB  A  FRIEND',x,1.253,.107+k*.96,k<0?pi:0,1.67,.152,ink,pink)
    for(let i=-4;i<=4;i++)ball(x+i*.241,3.416,.077+k*.814,.093,i%2?pink:paper)
  }
  // 030's giant joystick sits above the working grabber. Keep the loose
  // prizes at opposite corners so the claw has room to descend.
  disk(x,3.748,.317,.863,.214,.863,ink)
  disk(x,3.845,.317,.623,.091,.623,cherry)
  disk(x,4.096,.317,.143,.523,.143,ink)
  bead(x,4.461,.317,.678,.663,.678,cherry)
  ball(x-.102,4.632,.57,.098,paper)
  disk(-.774,3.247,0,.044,.427,.044,ink)
  hero(-.774,1.763,0,1.381,0,'grab')
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const u=x+(i-2)*.403,v=.684-.512*j,h=1.37+.057*((i+j)%3)
    if(j!==1&&(i===0||i===4)){
      const side=j===0?1:-1
      figure('crinkleton',u,1.264,side*.655+.119,.565,(j===0?0:pi)+.084*(2-i))
      continue
    }
    bead(u,h,v,.424,.435,.442,pop[(i+j)%6],0,0,.166*i)
    for(const k of [-1,1])ball(u+k*.073,h+.035,v+(j===2?-.21:.21),.067,ink)
  }
  for(const k of [-1,1])figure('crinkleton',.139,1.648,.054+k*.279,.722,k<0?pi+.146:-.187)
  // A little bowling lane extends out of the side of the prize case.
  const h=rack(1.165,.093,1.031,2.494,1,.616,inventory(30,6,6,14,1,2,3),blue,gold,2)
  box(1.165,1.193,.071,1.05,.12,2.52,paper)
  for(let i=0;i<4;i++)for(let j=0;j<=i;j++){
    const u=1.165+(j-i*.5)*.237,v=-.33-i*.235
    bead(u,1.416,v,.201,.36,.201,paper)
    disk(u,1.6,v,.095,.182,.095,cherry)
    bead(u,1.725,v,.146,.159,.146,paper)
  }
  bead(1.16,1.444,.862,.389,.389,.389,plum)
  box(1.165,(1.18+h)/2,.071,1.026,1.18-h,2.49,ink)
  banner('10  PINS',1.178,1.008,1.339,.944,.238,blue)
  // Pink and yellow ticket strips curl in opposite positions round a
  // spindle. The top prize stands clear of the pins on a return shelf.
  const u=1.166
  for(const k of [-1,1])box(u+.476*k,1.685,-.942,.072,.853,.083,blue)
  box(u,2.096,-.851,1.127,.119,.681,gold)
  banner('STRIKE!',u,1.978,-.51,1.054,.217,ink,sky)
  figure('crinkleton',u,2.156,-.751,1.222,-.124)
  // The prize is a wind-up toy. Its brass key faces the pinsetter,
  // with a cherry button and two dark recesses in the tilted bow.
  const key=u-.041
  disk(key+.055,2.535,-1.003,.198,.112,.198,cherry,half)
  disk(key+.027,2.535,-1.08,.089,.14,.089,gold,half,.428)
  box(key,2.535,-1.137,.264,.081,.054,gold,0,0,-.461)
  for(const s of [-1,1]){
    const x=key+s*.118,y=2.535-s*.059
    disk(x,y,-1.136,.201,.059,.201,gold,half)
    disk(x,y,-1.166,.101,.008,.101,ink,half)
  }
  ball(key,2.535,-1.165,.081,cherry)
  disk(u,3.995,-.874,.208,1.198,.208,berry)
  box(.541,3.564,-.813,1.365,.113,.151,pink)
  for(const k of [-1,1])for(let i=0;i<16;i++){
    const a=k*half+i*.419,v=-.841+.552*Math.cos(a),t=u+.552*Math.sin(a)
    const y=3.521+i*.074
    box(t,y,v,.234,.208,.045,k>0?pink:gold,0,a,.294)
    box(t+.032*Math.sin(a),y,v+.032*Math.cos(a),.092,.054,.019,ink,0,a,.294)
  }
  disk(u,4.716,-.846,.333,.098,.334,gold)
}

function gate({rack,hero,box,disk,bead,ball,logo,art}){
  const ids=inventory(42,1,2,3,4,5,6,7,9,10,13,14,15,16,18)
  for(const k of [-1,1]){
    const u=k*1.343,trim=k<0?gold:leaf
    const h=rack(u,0,1.091,2.22,3,.564,ids,blue,trim,2)
    // Lit miniature builders in the two piers and a canister collection
    // behind them, as in 042. The centre of the gate stays walkable.
    box(u,2.109,.031,1.073,.477,1.095,ink)
    box(u,2.346,.016,1.104,.065,2.225,trim)
    for(const side of [-1,1]){
      box(u+side*.494,2.107,.016,.068,.462,2.168,ink)
      const x=u+side*.219,c=k<0?(side>0?mint:cherry):(side>0?gold:leaf)
      for(const t of [-1,1]){
        box(x+t*.069,h+.051,.857,.086,.101,.135,blue)
        box(x+t*.126,h+.182,.846,.061,.157,.085,c,0,0,t*.21)
      }
      box(x,h+.174,.859,.165,.185,.126,c)
      bead(x,h+.328,.862,.206,.173,.152,c)
      box(x,h+.327,.932,.137,.049,.035,ink)
      ball(x,h+.33,.952,.032,paper)
      disk(x,h+.199,-.855,.346,.398,.346,ink)
      disk(x,h+.407,-.855,.366,.039,.366,c)
      art('042-0'+(k<0?3+side:6+side),x,h+.205,-1.034,pi,.169,.352)
    }
  }
  box(0,2.499,.05,3.385,.356,1.604,cherry)
  for(const k of [-1,1]){
    for(let i=-4;i<=4;i++)disk(i*.365,2.512,.05+.82*k,.226,.07,.226,gold,half)
    box(0,2.344,.05+k*.819,3.394,.044,.032,paper)
  }
  crest(logo,'brick',0,2.661,.05,.889,2.298,.661)
  box(.28,2.741,-.04,2.104,.128,1.115,gold)
  hero(.28,2.805,-.04,2.106)
  // A jib lifts the next studded block just in front of the unfinished
  // tower. Its mast grows out of a three-colour assembly on one pier.
  const crane=-1.411
  for(let i=0;i<3;i++){
    box(crane,2.821+i*.283,.072,.942,.28,1.264,[blue,leaf,gold][i])
    for(const k of [-1,1])disk(crane+k*.239,2.981+i*.283,.517,.201,.058,.201,[blue,leaf,gold][i])
  }
  for(const k of [-1,1]){
    box(crane+.216*k,3.992,.155,.103,1.076,.343,gold)
    box(-.943,4.532+.134*k,.481,2.083,.085,.312,gold)
  }
  for(let j=0;j<4;j++){
    box(crane,3.608+j*.221,.291,.483,.062,.067,ink,0,0,j%2?.49:-.49)
    for(const k of [-1,1])box(-1.848+j*.497+k*.122,4.53,.517,.355,.065,.09,gold,0,0,k*.849)
  }
  box(crane,4.334,.188,.596,.422,.713,blue)
  box(crane,4.363,.557,.436,.217,.041,sky)
  box(-.72,4.524,.631,.289,.291,.225,ink)
  for(const k of [-1,1])disk(-.72+k*.104,4.134,.701,.032,.529,.034,ink)
  box(-.72,3.731,.716,.657,.318,.341,cherry)
  for(const k of [-1,1])disk(-.72+k*.171,3.938,.716,.181,.091,.181,cherry)
  for(const j of [0,1,2]){
    const x=1.485+j*.087
    box(x,2.81+j*.251,.014,.472,.248,.752,[leaf,blue,gold][j])
    for(const k of [-1,1])disk(x,2.953+j*.251,.014+k*.195,.197,.09,.197,[leaf,blue,gold][j])
  }
}

function clockmaker({rack,hero,box,disk,bead,figure,logo,ball}){
  const ids=inventory(32,2,3,4,5,6,7)
  const h=rack(-.934,-.378,1.718,1.488,2,.608,ids,berry,gold)
  rack(.872,-.505,1.873,1.33,4,.603,ids,wood,gold)
  hero(-.931,h,-.447,1.702,.149)
  const y=rack(.038,.742,3.493,.778,2,.354,inventory(32,7,8,4),wood,gold,6)
  // The brass podium steps up from the little wind-up parade.
  disk(1.079,y+.069,.727,1.178,.137,.762,wood)
  disk(1.079,y+.154,.727,1.211,.041,.793,gold)
  figure('windup_envoy',1.079,y+.175,.727,1.139,.44)
  for(let i=0;i<4;i++){
    const u=-1.431+i*.54
    disk(u,y+.042,.748,.482,.075,.467,ink)
    if(i%2){
      figure('windup_envoy',u,y+.08,.748,.458,.119)
      continue
    }
    bead(u,y+.24,.748,.36,.385,.34,pop[i])
    for(const k of [-1,1])disk(u+.079*k,y+.511,.75,.159,.031,.159,gold,half)
    disk(u,y+.423,.75,.042,.144,.042,gold)
    for(const k of [-1,1])bead(u+.061*k,y+.286,.898,.061,.086,.067,ink)
  }
  // Brass display case and gear frieze continuous with the key on the right.
  for(const u of [-1.764,-.134])for(const v of [-1.068,.332]){
    disk(u,2.362,v,.055,1.981,.055,gold)
    disk(u,1.49,v,.111,.198,.112,wood)
  }
  box(-.95,3.366,-.37,1.868,.136,1.572,wood)
  box(-.95,3.417,-.37,1.911,.069,1.628,gold)
  for(let i=0;i<10;i++)ball(-1.739+.174*i,3.275,.378,.074,paper)
  for(let i=0;i<3;i++){
    const u=-1.513+.55*i,r=i===1?.282:.224,y=3.705+(i===1?.078:0)
    disk(u,y,-.385,r*1.82,.102,r*1.82,gold,half)
    disk(u,y,-.385,r,.116,r,wood,half)
    for(let k=0;k<12;k++){
      const a=k*pi/6+i*.257
      box(u+Math.cos(a)*r,y+Math.sin(a)*r,-.385,.096,.062,.093,gold,0,0,a)
    }
  }
  box(.929,2.946,-.57,1.856,.652,.76,berry)
  logo('clockshop',.929,2.96,-.166,2.05,.653)
  logo('clockshop',.929,2.96,-.972,2.05,.653,pi)
  disk(.91,3.588,-.483,.18,.79,.18,gold)
  for(const k of [-1,1]) {
    disk(.91+.327*k,3.968,-.48,.818,.171,.818,gold,half)
    disk(.91+.327*k,3.968,-.48,.48,.181,.48,berry,half)
  }
}

function jewels({rack,hero,put,box,disk,banner,ball,figure,logo}){
  const ids=inventory(36,3,4,5,6,8,13,14)
  const y=rack(-.267,-.355,2.766,1.366,3,.513,ids,berry,gold,4,true)
  hero(-.514,y,-.291,2.143,-.222)
  // The pearl drop hangs clear of the open locket from the ramp. Its
  // brass stand also supports the crest seen on either side of the aisle.
  rack(1.445,.023,.68,2.081,4,.485,ids,plum,gold,1)
  const post=1.632,drop=1.112
  disk(post,2.157,-.412,.264,.077,.277,gold)
  disk(post,3.295,-.412,.066,2.419,.066,gold)
  box(.514,4.439,-.394,2.359,.062,.27,gold)
  for(const x of [-.484,1.263]){
    disk(x,4.589,-.393,.043,.288,.043,gold)
    ball(x,4.403,-.394,.117,paper)
  }
  crest(logo,'charms',.438,4.804,-.394,.151,2.512,.78)
  for(let i=0;i<8;i++)put('bead',drop,4.364-i*.131,-.318,.101,.142,.101,paper)
  disk(drop,3.508,-.318,.184,.106,.189,gold)
  put('gem',drop,3.074,-.318,.766,.932,.642,pink)
  for(let j=0;j<3;j++){
    const u=-1.201+j*.921
    const h=rack(u,.811,.891,.868,1+j%2,.406,ids,ink,pink,2)
    for(let i=0;i<10;i++){
      const a=i*pi/5
      disk(u+Math.cos(a)*.309,h+.043,.813+Math.sin(a)*.278,.103,.097,.103,gold)
      const t=a+pi/10
      ball(u+Math.cos(t)*.309,h+.065,.813+Math.sin(t)*.278,.094,paper)
    }
    put('gem',u,h+.123,.83,.343,.294,.36,pop[j])
    if(j===1){
      // The pearl stand catches Nacrelle’s curled ribbon over the bracelet.
      disk(u,h+.223,.83,.408,.059,.406,gold)
      disk(u,h+.26,.83,.37,.028,.366,paper)
      figure('nacrelle',u,h+.274,.83,.584,-.49)
    }
  }
  banner('CHARM BAR',1.443,2.3,.59,.824,.302,berry)
  for(const k of [-1,1])disk(1.443+k*.257,2.221,.59,.041,.203,.041,gold)
}

function vanity({rack,hero,box,disk,bead,ball,put,logo,figure,label}){
  const packs=inventory(44,5,6,9,10,11,12)
  const boutique=rack(-1.127,-.112,1.198,1.86,5,.583,packs,berry,pink,2)
  const h=rack(.612,-.084,2.175,1.934,2,.469,packs,plum,pink,4)
  hero(.598,h,-.129,1.935,-.091)
  // The perfume bow window leads to Sillage's fitted atomizer set.
  // Inset stones follow the gilt rim of the open powder well.
  const stage=.553,well=.318
  disk(stage,1.523,well,.494,.031,.445,gold)
  disk(stage,1.596,well,.616,.115,.514,berry)
  disk(stage,1.662,well,.637,.035,.533,gold)
  disk(stage,1.685,well,.568,.023,.488,pink)
  for(let j=-4;j<=4;j++){
    const a=j*.351,x=stage+.308*Math.sin(a),z=well+.257*Math.cos(a)
    if(j%2)ball(x,1.598,z,.044,paper)
    else put('gem',x,1.598,z,.078,.091,.047,mint,0,a)
  }
  figure('sillage',stage,1.697,well,.862,-.417)
  box(stage,1.646,.601,.202,.067,.124,gold)
  box(stage,1.646,.683,.673,.16,.055,gold)
  label('SILLAGE',stage,1.646,.714,0,.628,.129,ink,paper)
  // Dressing-room bulbs wrap the open compact. On the reverse a second
  // row frames the gilt silhouette and the drop of a pendant.
  for(let i=0;i<21;i++){
    const t=i*pi/20,u=.596+1.287*Math.cos(t),y=2.924+1.328*Math.sin(t)
    bead(u,y,-.806,.447,.447,.354,pink)
    for(const k of [-1,1])ball(u,y,-.806+k*.17,.155,paper)
  }
  for(const u of [-.691,1.883])disk(u,2.02,-.81,.126,1.914,.135,gold)
  for(const k of [-1,0,1]){
    const x=.643+k*.581,y=3.608-.244*k*k
    disk(x,y+.271,-.761,.031,.591,.031,gold)
    put('gem',x,y,-.761,.262,.386,.248,k?mint:gold)
    ball(x,y-.193,-.76,.108,paper)
  }
  // A tasselled squeeze bulb like the one in Gallery 504. The little
  // fitted case opposite repeats the three samplers on the window tray.
  // Leave the back ledge open for the working fragrance bar.
  const bulb=-.201
  disk(bulb,h+.03,.621,.347,.06,.301,gold)
  put('gem',bulb,h+.196,.621,.383,.362,.308,'#d4afff')
  disk(bulb,h+.331,.621,.124,.086,.123,gold)
  box(bulb-.037,h+.384,.621,.247,.028,.031,gold)
  bead(bulb+.157,h+.384,.621,.172,.128,.16,berry)
  ball(bulb+.194,h+.409,.67,.053,pink)
  for(let i=-1;i<=1;i++){
    bead(bulb+.222+.019*i,h+.278,.644,.028,.161,.028,i?berry:pink,0,0,.181*i)
  }
  box(1.401,h+.044,.741,.557,.088,.283,plum)
  box(1.401,h+.078,.741,.565,.028,.295,gold)
  box(1.401,h+.203,.605,.558,.319,.032,plum)
  scentTrio(put,1,1.401,h+.092,.741,.755)
  // Three tiers of fashion in 044 become a lit bay window on the tall
  // rack. Each side displays a different miniature dress on a brass form.
  for(const k of [-1,1]){
    const x=-1.13,v=-.112+.493*k,c=k>0?pink:mint
    disk(x,boutique+.038,v,.507,.071,.44,gold)
    disk(x,3.633,v,.052,1.091,.052,gold)
    put('spire',x,3.431,v,.756,.525,.617,c)
    put('spire',x,3.774,v,.439,.373,.361,c,pi)
    disk(x,3.645,v,.294,.074,.256,berry)
    for(const s of [-1,1]){
      bead(x+s*.211,3.899,v,.197,.226,.197,c)
      disk(x+s*.534,3.677,v+k*.316,.061,1.181,.061,gold)
    }
    ball(x,4.137,v,.147,gold)
    put('gem',x,3.634,v+k*.141,.17,.188,.106,gold)
  }
  box(-1.127,4.257,-.112,1.29,.11,1.925,berry)
  box(-1.128,3.685,-.107,1.21,1.143,.064,berry)
  for(let j=0;j<5;j++)for(const k of [-1,1])bead(-1.627+j*.25,4.221,-.112+k*.928,.282,.215,.16,j%2?paper:pink)
  crest(logo,'dress',-.907,4.636,-.112,.944,2.318,.734)
}

function story({rack,hero,box,disk,bead,ball,put,figure,logo}){
  const ids=inventory(9,1,2,3,4,5,11,12)
  const h=rack(-.486,-.03,2.56,2.127,2,.596,ids,ink,gold,4)
  // Lit storybook with curtain folds, a moon and a projecting lantern.
  box(-.479,2.629,-1,2.698,2.608,.093,ink)
  disk(.091,3.323,-.877,.864,.044,.864,paper,half)
  for(const k of [-1,1])for(let j=0;j<3;j++){
    const u=-.479+k*(1.055+.094*j)
    bead(u,2.677,-.61+j*.358,.243,2.633,.62,j===0?cherry:berry)
    disk(u,2.319,-.61+j*.358,.237,.114,.575,gold)
  }
  hero(-.458,h,.026,1.861)
  // 009's gilt header sits below a pop-up spread. Keep the narrow edge
  // of each paper tower visible when walking around the lantern.
  box(-.469,3.964,-.121,2.644,.141,1.795,wood)
  paperCastle({box,bead,disk,put,ball,logo})
  for(let i=0;i<9;i++)ball(-1.608+.283*i,1.392,.992,.087,paper)
  // The reverse of the stage is another shadow scene seen through a
  // theatre proscenium, with a cut-paper treeline against the amber moon.
  disk(-.819,2.462,-1.08,1.829,.053,1.829,gold,half)
  disk(-.819,2.462,-1.112,1.716,.049,1.716,paper,half)
  for(let i=0;i<7;i++){
    const x=-1.582+i*.366,t=[1.32,.839,.66,.473,.912,1.279,1.73][i]
    box(x,h+.254,-1.151,.079,.509,.058,ink)
    for(let k=0;k<2;k++)put('spire',x,h+t*(.49+.246*k),-1.153,.525-k*.1,t*.618,.079,ink)
  }
  figure('sporelight_drifter',-.831,2.408,-1.36,.726,pi-.197)
  // A second layer of cut paper echoes the castle on the book jacket.
  // Pinprick windows carry the light of the moon into the dark pines.
  const dusk='#352051'
  box(-.087,h-.017,-1.138,.928,.034,.259,gold)
  for(const [x,eave,w,z] of [[-.359,1.981,.218,-1.207],[.173,1.938,.28,-1.207],[-.106,2.257,.323,-1.219]]){
    box(x,(h+eave)/2,z,w,eave-h,.046,dusk)
    put('spire',x,eave+w*.534,z-.002,w*1.39,w*1.157,.067,plum)
    for(const s of [-1,1])box(x+s*w*.211,eave-.148,z-.026,.041,.112,.016,paper)
    ball(x,eave+w*1.113,z-.009,.042,gold)
  }
  box(-.106,h+.156,-1.246,.097,.312,.017,gold)
  disk(-.106,h+.311,-1.246,.097,.019,.097,gold,half)
  for(const x of [-1.746,.782])bead(x,2.483,-1.098,.204,2.393,.194,berry)
  const r=rack(1.326,-.166,.93,1.429,4,.557,ids,ink,gold,2)
  // The woodland silhouette lamp from the reference becomes a carousel
  // of pocket lights with one full-sized drifter on the glowing crown.
  const cx=1.552,cz=-.198,model='sporelight_drifter'
  disk(cx,r+.584,cz,.746,1.14,.746,paper)
  for(const y of [r+.034,r+1.144])disk(cx,y,cz,1.377,.097,1.377,gold)
  for(let j=0;j<8;j++){
    const a=j*pi/4,x=cx+.427*Math.sin(a),v=cz+.427*Math.cos(a)
    if(j%2===0){
      disk(x,r+.14,v,.39,.141,.39,plum)
      figure(model,x+.114*Math.sin(a),r+.211,v+.114*Math.cos(a),.661,a+.127)
    }else{
      box(x,r+.382,v,.054,.604,.054,ink,0,a)
      for(let k=0;k<3;k++)put('spire',x,r+.425+k*.196,v,.37-k*.064,.366,.094,ink,0,a)
    }
  }
  disk(cx,r+1.238,cz,1.023,.139,1.023,plum)
  disk(cx,r+1.327,cz,.724,.043,.724,mint)
  figure(model,cx,r+1.459,cz,1.599,.258)
  for(let i=0;i<15;i++){
    const a=i*.965
    ball(cx+.556*Math.cos(a),r+1.32+i*.109,cz+.492*Math.sin(a),i%3?.052:.103,i%2?mint:paper)
  }
}

function orchard({rack,hero,logo,put,disk,bead,ball,box,figure,label}){
  const ids=inventory(14,1,2,3,4,5,6,7)
  const h=rack(-.727,-.141,2.025,1.993,2,.482,ids,'#402349',gold,4)
  hero(-.726,h,-.064,2.541,.217)
  rack(1.011,-.261,1.343,1.247,5,.549,ids,wood,gold,2)
  disk(1.482,3.946,-.408,.367,2.228,.448,wood)
  box(.337,4.468,-.432,2.707,.296,.248,wood,0,0,.375)
  for(let j=0;j<8;j++){
    const u=1.619-j*.419,v=Math.sin(j*2)*.313
    bead(u,5.006-u*.08+v,v,1.31,1.171,1.249,j%3?jade:leaf)
    if(j%2===0){
      // Vary the strands so the crystals clear both the crest and the
      // little dragon's horns, including on the approach from the ramp.
      const tip=[3.939,3.903,3.686,4.083][j/2],anchor=5.006-u*.08+v
      disk(u,(anchor+tip)/2,v,.019,anchor-tip,.022,gold)
      put('gem',u,tip,v,.227,.457,.227,paper)
      disk(u,tip+.187,v,.108,.066,.106,gold)
    }
  }
  const shelf=rack(1.047,.978,1.391,1.115,1,.563,ids,berry,gold,2)
  // The parent Hatchwood crest stays above the collection name.
  box(1.047,shelf-.018,1.556,1.437,.231,.087,gold)
  label('ORCHARD DRAGONS',1.047,shelf-.018,1.608,0,1.394,.193,'#402349',paper)
  for(let i=0;i<3;i++){
    const u=1.047+(i-1)*.474
    disk(u,shelf+.059,1.022,.427,.117,.427,wood)
    if(i===1){
      // Halfway between the sealed mint egg and Cinderling's empty
      // crown. Two little horns have pushed the pink lid back on its rim.
      bead(u,shelf+.196,1.022,.451,.256,.423,pink)
      disk(u,shelf+.276,1.022,.442,.036,.431,berry)
      for(let j=0;j<7;j++){
        const a=j*2*pi/7
        put('gem',u+.191*Math.cos(a),shelf+.289,1.022+.189*Math.sin(a),
          .184,j%2?.184:.126,.081,pink,0,half-a)
      }
      bead(u,shelf+.304,1.02,.33,.13,.299,plum)
      bead(u,shelf+.445,.865,.381,.188,.362,pink,-1.268)
      disk(u,shelf+.431,.915,.374,.027,.356,berry,-1.268)
      disk(u,shelf+.426,.93,.335,.015,.322,'#ffbbbe',-1.268)
      put('gem',u,shelf+.508,.975,.064,.081,.027,paper,-.301)
      for(const s of [-1,1]){
        bead(u+.071*s,shelf+.361,1.068,.138,.094,.15,jade)
        put('spire',u+.099*s,shelf+.436,1.067,.109,.178,.112,gold,-.184,0,-.292*s)
        disk(u+.085*s,shelf+.39,1.077,.116,.023,.118,paper,-.184,0,-.292*s)
      }
    }else if(i===2){
      // A second hatchling has kicked the top away. Lower the opening
      // on the front so Cinderling's ash trail clears the shell.
      bead(u,shelf+.193,1.022,.412,.208,.408,gold)
      disk(u,shelf+.27,1.022,.407,.046,.408,wood)
      for(let j=0;j<9;j++){
        const a=(j+.5)*2*pi/9,lip=Math.sin(a)>.2?.068:j%2?.121:.103
        put('gem',u+.19*Math.cos(a),shelf+.266,1.022+.186*Math.sin(a),
          .133,lip,.064,gold,0,half-a)
      }
      figure('cinderling',u,shelf+.294,1.022,.465,-.34)
    }else{
      bead(u,shelf+.342,1.022,.354,.584,.395,mint)
      ball(u-.059,shelf+.46,1.162,.055,paper)
    }
    // Wing feathers on the mint egg, overlapping scales on its siblings.
    if(i===0){
      for(const side of [-1,1])for(let j=0;j<3;j++){
        bead(u+side*(.083-.013*j),shelf+.378-.052*j,1.201,.178-.031*j,.059,.056,gold,0,0,side*.549)
      }
    }else{
      for(let j=-1;j<=1;j++){
        const y=shelf+.183+Math.abs(j)*.047
        put('gem',u+j*.088,y,1.224-.021*Math.abs(j),.116,.135,.054,j?jade:mint)
      }
    }
  }
  logo('hatch',1.042,3.215,.403,1.776,.534)
  logo('hatch',1.042,3.215,-.894,1.776,.534,pi)
}
