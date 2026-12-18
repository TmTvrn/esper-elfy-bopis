// Two flanking departments from study 003, built with the hall's shared batches.
// The packages face -Z. The hanging instruments face the walk to the stage.
import {ensembleShelves} from './pocketjam-feature.js'
const pi = Math.PI, half = pi / 2
const ink = '#171833', grape = '#392867', blue = '#3052a0', cherry = '#e53b42'
const gold = '#ffb840', brass = '#c37533', shell = '#fff0cb', ice = '#76f2eb'
const green = '#098882', orchid = '#b26cf3', black = '#100f23', metal = '#b1bada'
const colors = [cherry, gold, green, orchid, blue]

export function addParade({ box, ball, put, label, solid, logo, figure }) {
  const drum = (x,y,z,d,h,c,rx=0,rz=0) => put('rod',x,y,z,d,h,d,c,rx,0,rz)
  const bead = (x,y,z,w,h,d,c) => put('bead',x,y,z,w,h,d,c)
  const face = (text,x,y,z,w,h,bg,fg) => label(text,x,y,z,pi,w,h,bg,fg)

  function sideWall(x,s,strings) {
    const rim=x+1.491*s, sign = strings ? 'STRUM  •  SLIDE' : 'RHYTHM  •  ROLL'
    const base = strings ? grape : blue
    box(rim+.007*s,1.636,32.604,.119,2.868,2.022,base)
    label(sign,rim+.075*s,2.81,32.61,s*half,1.82,.289,base,gold)
    for(const y of [.45,2.55]) box(rim+.055*s,y,32.61,.062,.058,1.932,gold)
    for(let j=0;j<3;j++) {
      const z=31.996+j*.613, color=colors[j*2], out=rim+s*.128
      const ring=(y,d,tint,offset=0)=>drum(out+offset*s,y,z,d,.062,tint,0,half)
      if(strings) {
        // Each plucked toy has a scalloped lower bout and a split tuning fork.
        box(out,1.752,z,.068,1.125,.112,brass)
        for(const side of [-1,1]) {
          box(out,2.298,z+side*.069,.076,.262,.067,color,side*.108)
          ball(out,2.439,z+side*.082,.079,gold)
        }
        ring(.933,.516,color)
        ring(1.256,.404,color,.01)
        ring(1.073,.223,shell,.042)
        ring(1.073,.154,ink,.055)
        for(const side of [-1,1])box(out+s*.099,1.549,z+side*.022,.012,1.312,.011,shell)
        box(out+s*.066,.838,z,.067,.046,.226,gold)
      } else {
        for(let i=0;i<3;i++) {
          const y=.878+i*.62
          ring(y,.512,colors[(j+2*i)%5])
          ring(y,.423,gold,.025)
          ring(y,.359,shell,.038)
          put('gem',out+s*.088,y,z,.047,.139,.118,color)
        }
      }
    }
  }

  function cabinet(x,keyboard) {
    const color = keyboard ? cherry : blue, top = keyboard ? 3.44 : 3.171
    solid('Noise Parade',x-1.737,x+1.737,31.13,33.715,0,3.3)
    box(x,.105,32.434,3.405,.21,2.498,ink)
    box(x,top/2+.094,32.859,2.96,top-.19,1.576,ink)
    for (const side of [-1,1]) {
      box(x+side*1.596,top/2,31.405,.105,top,.395,ink)
      box(x+side*1.599,top/2,31.194,.065,top-.104,.036,color)
      box(x+side*1.51,top/2,32.41,.072,top,2.248,ink)
      sideWall(x,side,side<0)
    }
    // Preserve the exact shelf tops used by the package fronts.
    for (const y of keyboard ? [.27,.93,1.59,2.25] : [.27,1.052]) {
      box(x,y-.043,31.613,3.106,.086,.883,ink)
      box(x,y-.025,31.159,3.133,.044,.036,gold)
    }
    const back = 33.66
    logo('noise',x,2.764,back+.029,0,2.64,.812)
    for(let i=-5;i<=5;i++) {
      const h=.58+.83*Math.cos(i*1.36)**2
      box(x+.248*i,1.46,back,.162,h,.036,colors[(i+5)%5])
      box(x+.248*i,1.548+h/2,back,.162,.059,.035,shell)
    }
    box(x,top,32.388,3.288,.138,2.415,color)
    box(x,top-.246,31.338,3.299,.489,.295,ink)
    logo('noise',x,top-.146,31.127,pi,2.563,.814)
    for(const side of [-1,1]) {
      put('gem',x+side*1.495,top-.203,31.177,.197,.251,.057,gold)
      for(let j=0;j<3;j++)ball(x+side*1.567,.357+j*.729,31.168,.064,ice)
    }
    return top
  }

  const keys=5.3
  cabinet(keys,true)
  ensembleShelves({box,label})
  // The giant keyboard has the familiar groups of two and three black keys.
  box(keys,2.561,31.71,3.111,.157,1.09,black,-.746)
  for (let i=0;i<21;i++) {
    const x=keys+(i-10)*.142
    box(x,2.657,31.624,.135,.092,.964,shell,-.746)
    if(![2,6].includes(i%7)) box(x+.072,2.841,31.68,.084,.117,.524,black,-.746)
  }
  face('MINI SYNTHS      ✦      MARBLE MUSIC',keys,2.239,31.141,3.09,.139,ink,shell)
  for(let i=-6;i<=6;i++) {
    if(i>=-5 && i<=0)continue
    const h=.248+.537*(.5+.5*Math.cos(i*1.47))
    box(keys+i*.204,3.495+h/2,32.139,.139,h,.346,colors[(6+i)%5])
    box(keys+i*.204,3.495+h,32.139,.15,.055,.35,shell)
  }
  // The equalizer climbs into a grinning LED toy above the piano.
  drum(keys-.526,3.567,32.074,1.121,.116,grape)
  figure('scoreblaze',keys-.526,3.625,32.074,1.302,pi+.178,'synth')

  const band=-5.3
  const top=cabinet(band,false)
  // A brass pocket orchestra, staggered in two tiers under the marquee.
  for(const [row,n,y,z] of [[0,5,1.055,31.509],[1,4,1.869,31.879]]) {
    if(row)box(band,y-.047,z,3.069,.092,.43,brass)
    for(let i=0;i<n;i++) {
      const x=band+(i-(n-1)/2)*.598, paint=colors[(i+2*row)%5]
      drum(x,y+.054,z,.421,.11,blue)
      if(!row && (i===1||i===3)){
        figure('scoreblaze',x,y+.11,z,.545,pi+(i-2)*.162,'orchestra')
        continue
      }
      put('spire',x,y+.261,z,.461,.393,.461,paint)
      bead(x,y+.478,z,.379,.32,.33,gold)
      bead(x,y+.485,z-.124,.269,.136,.112,ink)
      for(const s of [-1,1]) {
        ball(x+.065*s,y+.496,z-.179,.048,ice)
        put('rod',x+s*.17,y+.333,z-.073,.052,.241,.052,brass,0,0,s*.745)
      }
      put('gem',x,y+.697,z,.124,.231,.117,paint)
      if ((row+i)%2) {
        drum(x,y+.244,z-.17,.252,.19,brass)
        drum(x,y+.352,z-.17,.254,.037,shell)
      } else {
        put('spire',x,y+.32,z-.197,.223,.212,.223,gold,half)
        drum(x,y+.32,z-.308,.143,.022,ink,half)
      }
    }
  }
  for(let j=-8;j<=8;j++) ball(band+j*.178,2.673,31.314,.064,shell)
  face('TINY  ORCHESTRAS',band,1.033,31.138,2.457,.125,ink,shell)
  for (const s of [-1,1]) {
    const x=band+s*1.052
    box(x,top+.563,32.038,.728,1.039,.671,grape)
    box(x,top+.563,31.693,.672,.973,.033,ink)
    for(const [h,d] of [[.376,.518],[.854,.288]]) {
      drum(x,top+h,31.662,d,.057,metal,half)
      drum(x,top+h,31.623,d*.837,.044,black,half)
      bead(x,top+h,31.592,d*.356,d*.356,.083,blue)
    }
  }
  // Oversized chrome microphone with split grille and a turning yoke.
  drum(band,top+.117,32,.658,.147,brass)
  drum(band,top+.32,32,.139,.438,metal)
  for(const s of [-1,1]) {
    box(band+s*.409,top+.712,32,.074,.637,.113,brass)
    drum(band+s*.388,top+.962,32,.148,.221,gold,0,half)
  }
  box(band,top+.426,32,.87,.088,.117,brass)
  drum(band,top+1.015,32,.592,.632,metal)
  for (const off of [.716,1.316])bead(band,top+off,32,.594,.266,.594,metal)
  for (let i=-3;i<=3;i++)drum(band,top+1.014+i*.089,32,.603,.049,black)
  box(band,top+1.001,31.695,.077,.669,.043,shell)
}
