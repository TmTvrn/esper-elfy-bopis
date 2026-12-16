// Atlas references are scenes, not the isolated sculpture sheets. Aim from
// the approaching aisle so that the relationship to the stock is visible.
import { featureKit } from './feature-kit.js'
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
  ['rail',0,4.8,11.35,25,16,'Alpine Express',viaduct],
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

export function buildIslands(ctx,exhibits){
  const poses=[]
  for(const e of exhibits){
    const {x,y,z,level,name,title,department:dept}=e
    const angle=({claw:-.23,drums:.31,skycity:-.19,windup:-.32,harp:.31,compact:-.16,hatch:.27})[name]||0
    const kit=featureKit(ctx,{x,z,level,dept,name:title,ry:pi+angle})
    const {box,put,foot,label,art}=kit
    const bead=(...a)=>put('bead',...a)
    const disk=(...a)=>put('rod',...a)
    const hero=(u,h,v,size,a=0,motion='still')=>poses.push({name,...kit.point(u,h,v,a),size,motion})
    // Merchandise on every exposed face. A high side rack can meet a low
    // bench, and the bridge supports can split to leave a walk-through.
    function rack(u,v,w,d,rows,dy,ids,base,trim,cols=3){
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
    e.build({...kit,rack,bead,disk,hero,banner})
    ctx.stations.push({x,y,z,r:1.6,level})
  }
  return poses
}

function viaduct({rack,hero,box,put,ball,banner}){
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
  banner('ALPINE   ✦   EXPRESS',0,2.45,.743,2.48,.365,jade)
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
    }else figure('gloaming_daub',u,y+.083,.531,.396,(1-j)*.18)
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
  // The toy standing on the roller repeats the two brush stamps below.
  disk(.932,3.688,.153,.522,.081,.522,plum)
  figure('gloaming_daub',.932,3.728,.153,1.281,-.17)
}

function tread({rack,box,disk,hero,banner}){
  const ids=inventory(23,1,2,3,4,5)
  rack(0,-.644,3.55,.846,3,.576,ids,ink,gold,5)
  const h=rack(-1.108,.52,1.33,1.47,4,.45,ids,blue,gold,2)
  hero(-1.1,h,.36,1.53,-.09)
  rack(.673,.49,2.19,1.422,1,.47,ids,ink,gold,3)
  for(let j=0;j<10;j++)box(-.42+j*.216,1.919-.132*j,.611,.106,.12,.85,gold,0,0,-.55)
  for(const v of [.17,1.049])box(.58,1.234,v,2.481,.124,.123,blue,0,0,-.55)
  for(let j=0;j<3;j++){
    const u=.184+j*.568
    box(u,2.188,-.52,.478,.37,.44,gold)
    box(u+.107,2.457,-.52,.24,.2,.38,ink)
    for(const k of [-1,1])disk(u+k*.15,2.038,-.271,.23,.059,.23,ink,half)
  }
  banner('CLIMB  THE  RUNGS',.694,2.976,-.65,1.94,.42,ink,gold)
  for(const u of [-.13,1.51])box(u,2.4,-.838,.061,1.02,.061,gold)
}

function pillow({rack,hero,box,bead,disk,ball,banner}){
  const ids=inventory(40,4,5,6,7)
  const h=rack(.665,-.196,2.18,2.35,1,.575,ids,plum,pink,3)
  hero(.625,h,-.26,2.18,-.27)
  rack(-1.065,.22,1.26,1.38,4,.53,ids,'#166272',mint,2)
  for(let i=0;i<4;i++) {
    const x=-1.36+i%2*.59,z=.515-(i>>1)*.61
    bead(x,2.53,z,.575,.54,.6,pop[i])
    for(const k of [-1,1])ball(x+k*.104,2.596,z+.268,.076,ink)
    bead(x,2.786,z,.123,.283,.121,pop[i+1],0,0,i%2?-.48:.48)
  }
  disk(-1.49,3.16,-.323,.046,1.674,.046,gold)
  banner('COZY CONSTRUCT',-.732,3.647,-.293,1.94,.433,berry)
  for(let k=0;k<4;k++)box(-.204+k*.48,h+.083,.87,.48,.163,.237,pop[k])
}

function airfield({rack,hero,box,put,disk,ball,banner}){
  const kits=inventory(6,1,2,3,4,5,6,7)
  const h=rack(.37,.13,2.94,1.79,2,.495,kits,blue,paper,5)
  rack(-1.46,-.17,.718,1.795,4,.51,kits,blue,sky,1)
  // A hanging blimp over a miniature city and a working-height runway.
  hero(.42,2.544,-.057,2.51,-.31,'floating')
  for(const x of [-.146,1.05])disk(x,4.39,(x-.42)*.317,.022,1.1,.022,ink)
  box(.37,h+.02,.627,2.86,.03,.49,ink)
  for(let i=0;i<12;i++)box(-.925+i*.235,h+.05,.63,.116,.014,.032,paper)
  for(let i=0;i<6;i++){
    const x=-.809+i*.45,ht=[.52,.79,.616,.47,.87,.44][i]
    box(x,h+ht/2,-.271,.407,ht,.697,i%2?paper:cherry)
    box(x,h+ht,-.271,.431,.067,.72,jade)
    for(let j=1;j* .194<ht;j++)for(const k of [-1,1])box(x+k*.087,h+j*.194,.09,.111,.107,.032,blue)
    ball(x,h+.046,.932,.063,gold)
  }
  disk(-1.46,2.86,-.23,.249,1.43,.249,paper)
  disk(-1.46,3.479,-.23,.581,.376,.581,blue)
  disk(-1.46,3.745,-.23,.69,.156,.69,gold)
  banner('SKYPOST',-1.462,2.758,.115,.961,.28,ink)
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

function pad({rack,hero,box,disk,ball,banner}){
  const ids=inventory(58,1,2,3,4,5,6)
  rack(-.55,-.65,2.56,.868,3,.582,ids,ink,sky,4)
  const h=rack(1.189,.112,.96,2.447,3,.574,ids,plum,mint,2)
  rack(-.473,.712,2.312,.888,1,.568,ids,ink,plum,4)
  // A gamepad bolted to the backboard over two separately stocked stations.
  box(-.108,3.029,-.652,3.46,2.31,.165,ink)
  for(const k of [-1,1]){
    box(-.108+k*1.671,3.029,-.561,.064,2.268,.043,sky)
    box(-.108,3.029+k*1.082,-.56,3.356,.066,.046,mint)
    const u=-.47+k*.587
    box(u,1.29,.292,1.068,.89,.161,ink)
    box(u,1.316,.383,.958,.671,.047,k>0?plum:blue)
    for(let i=0;i<6;i++)box(u+(i-2.5)*.151,1.115+Math.sin(i+k)*.075,.42,.136,.058,.032,mint)
    box(u-.195,1.4,.433,.131,.126,.053,gold)
    disk(u-.271,.913,.798,.048,.316,.048,ink)
    ball(u-.271,1.079,.798,.184,cherry)
    for(let j=0;j<3;j++)disk(u+.056+j*.127,.787,.818,.104,.075,.104,pop[j])
  }
  for(const sign of [-1,1])box(-.11+sign*.937,4.146,-.293,.057,.067,.714,mint)
  hero(-.127,h+.108,.079,2.565)
  banner('TWO CAN PLAY',-.113,4.331,.033,2.437,.354,blue)
}

function prizes({rack,hero,box,bead,ball,disk,banner}){
  const ids=inventory(30,1,2,3,6,8,9)
  rack(-.54,.124,2.36,1.856,2,.49,ids,ink,pink,4)
  const x=-.537
  for(const k of [-1,1])for(const a of [-1,1])box(x+k*1.076,2.305,.086+a*.847,.063,2.341,.074,sky)
  box(x,3.534,.111,2.31,.211,1.882,plum)
  banner('CATCH  ME',x,3.546,1.066,2.144,.451,berry)
  disk(-.774,3.247,0,.044,.427,.044,ink)
  hero(-.774,1.763,0,1.381,0,'grab')
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const u=x+(i-2)*.403,v=.622-.467*j,h=1.37+.065*((i+j)%3)
    bead(u,h,v,.424,.435,.442,pop[(i+j)%6],0,0,.166*i)
    for(const k of [-1,1])ball(u+k*.073,h+.035,v+.212,.067,ink)
  }
  // A little bowling lane extends out of the side of the prize case.
  const h=rack(1.165,.093,1.031,2.494,1,.616,ids,blue,gold,2)
  box(1.165,(h+1.135)/2,.071,1.024,1.135-h,2.463,blue)
  box(1.165,1.193,.071,1.05,.12,2.52,paper)
  for(let i=0;i<3;i++)for(let j=0;j<=i;j++){
    const u=1.165+(j-i*.5)*.237,v=-.33-i*.235
    bead(u,1.416,v,.201,.36,.201,paper)
    disk(u,1.6,v,.095,.182,.095,cherry)
    bead(u,1.725,v,.146,.159,.146,paper)
  }
  bead(1.16,1.444,.862,.389,.389,.389,plum)
  box(1.165,(1.18+h)/2,.071,1.026,1.18-h,2.49,ink)
  banner('10  PINS',1.178,1.008,1.339,.944,.238,blue)
}

function gate({rack,hero,box,disk,banner}){
  const ids=inventory(42,1,2,3,4,5,6,7,9)
  for(const k of [-1,1]){
    rack(k*1.343,0,1.091,2.22,3,.564,ids,blue,k<0?gold:leaf,2)
    for(let j=0;j<(k===1?3:2);j++){
      const h=2.016+j*.307
      box(k*1.343,h,.146,1.086,.302,1.268,pop[(k+j+2)%6])
      for(const l of [-1,1])for(const r of [-1,1])disk(k*1.343+l*.26,h+.174,.146+r*.39,.299,.094,.299,pop[(k+j+2)%6])
    }
  }
  box(0,2.499,.05,3.385,.356,1.604,cherry)
  banner('BRICK  CROSSING',0,2.519,.891,2.52,.379,blue)
  hero(.28,2.671,-.04,2.106)
}

function clockmaker({rack,hero,box,disk,bead,figure,logo,ball}){
  const ids=inventory(32,2,3,4,5,6,7)
  const h=rack(-.934,-.378,1.718,1.488,2,.608,ids,berry,gold)
  rack(.872,-.505,1.873,1.33,4,.603,ids,wood,gold)
  hero(-.931,h,-.447,1.702,.149)
  const y=rack(.038,.742,3.493,.778,2,.354,inventory(32,7,8,9),wood,gold,6)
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

function jewels({rack,hero,put,box,disk,banner}){
  const ids=inventory(36,3,4,5,6,8,13,14)
  const y=rack(-.267,-.355,2.766,1.366,3,.513,ids,berry,gold,4)
  hero(-.514,y,-.291,2.143,.17)
  // The tallest jewel is off the counter, half-way up a freestanding chain.
  rack(1.445,.023,.68,2.081,4,.485,ids,plum,gold,1)
  disk(1.401,3.295,-.513,.063,2.419,.063,gold)
  box(1.068,4.439,-.472,1.018,.044,.26,gold)
  for(let i=0;i<8;i++)put('bead',.708,4.383-i*.131,-.451,.093,.139,.093,paper)
  put('gem',.708,3.074,-.451,.766,.932,.642,pink)
  for(let j=0;j<3;j++){
    const u=-1.201+j*.921
    const h=rack(u,.811,.891,.868,1+j%2,.406,ids,ink,pink,2)
    for(let i=0;i<10;i++){
      const a=i*pi/5
      disk(u+Math.cos(a)*.309,h+.043,.813+Math.sin(a)*.278,.103,.097,.103,gold)
    }
    put('gem',u,h+.123,.83,.343,.294,.36,pop[j])
  }
  banner('PALACE',1.443,2.3,.59,.824,.302,berry)
}

function vanity({rack,hero,box,disk,bead,ball,banner}){
  const packs=inventory(44,5,6,9,10,11,12)
  rack(-1.127,-.112,1.198,1.86,5,.583,packs,berry,pink,2)
  const h=rack(.612,-.084,2.175,1.934,2,.469,packs,plum,pink,4)
  hero(.598,h,-.129,1.935,-.091)
  for(let i=0;i<21;i++){
    const t=i*pi/20,u=.596+1.287*Math.cos(t),y=2.924+1.328*Math.sin(t)
    bead(u,y,-.806,.447,.447,.354,pink)
    ball(u,y,-.626,.155,paper)
  }
  for(const u of [-.691,1.883])disk(u,2.02,-.81,.126,1.914,.135,gold)
  for(let i=0;i<5;i++){
    const u=-.337+i*.462
    disk(u,h+.056,.84,.335,.114,.335,gold)
    disk(u,h+.115,.84,.265,.031,.265,pop[i])
  }
  banner('DRESS CIRCLE',-1.171,3.389,.633,1.371,.382,berry)
}

function story({rack,hero,box,disk,bead,ball,banner}){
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
  banner('AFTERLIGHT',-.456,3.948,.544,2.777,.486,ink,gold)
  for(const s of [-1,1]){
    box(-.47+s*.578,4.516,.146,1.256,.754,.162,paper,0,0,s*.283)
    for(let i=0;i<3;i++)box(-.47+s*.626,4.36+i*.126,.242,.8,.027,.029,wood,0,0,s*.283)
  }
  const r=rack(1.326,-.166,.93,1.429,4,.557,ids,ink,gold,2)
  disk(1.341,r+.715,-.173,1.229,1.399,1.229,paper)
  for(const h of [r,r+1.398])disk(1.34,h,-.173,1.341,.124,1.341,gold)
  for(let j=0;j<10;j++){
    const a=j*pi/5
    box(1.34+.619*Math.sin(a),r+.327,-.173+.619*Math.cos(a),.274,.552+.268*(j%3),.055,ink,0,a)
  }
  ball(1.337,r+1.648,-.177,.297,paper)
}

function orchard({rack,hero,logo,put,disk,bead,ball,box}){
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
      disk(u,4.129+.22*Math.cos(j),v,.019,1.414,.022,gold)
      put('gem',u,3.486+.22*Math.cos(j),v,.227,.457,.227,paper)
    }
  }
  const shelf=rack(1.047,.978,1.391,1.115,1,.563,ids,berry,gold,2)
  for(let i=0;i<3;i++){
    const u=.606+i*.429
    disk(u,shelf+.059,1.022,.427,.117,.427,wood)
    bead(u,shelf+.342,1.022,.354,.584,.395,[mint,pink,gold][i])
    ball(u-.059,shelf+.46,1.162,.055,paper)
  }
  logo('hatch',1.042,3.215,.403,1.776,.534)
  logo('hatch',1.042,3.215,-.894,1.776,.534,pi)
}
