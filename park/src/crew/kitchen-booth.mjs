// Cherry and teal booth divider with marquetry and a hanging satchel.
import {cos,sin} from '../core/scene-context.mjs'
import {tau} from '../core/math.mjs'

export function buildBoothDivider({tri,brass,gold,cream,sides,blade,line,box,quad,plum,bark,ink,teal,turn,gem,paintInto,shade,room,silk,coral,ember}){
 // ======================================================================================
 // 5. NEAR-RIGHT CHERRY/TEAL BOOTH DIVIDER, RADIANT MARQUETRY & HANGING SATCHEL
 // ======================================================================================
 function emblem(x,h,z,r,rays=false){
    const p=(a,b)=>[x+r*a,h+r*b,z]
    const m=p(0,-.34)
    if(rays){
       for(let k=-3;k<=3;k++){
          const ang=k*.39, c=cos(ang), sn=sin(ang)
          tri(p(sn*.95,.12+c*.85),p(sn*1.48,.18+c*1.42),p(sn*1.48+c*.11,.18+c*1.42-sn*.11),brass,gold,cream)
       }
    }
    // Oversized faceted molten-gold steaming bowl.
    for(const s of sides){
       tri(p(s*1.02,-.02),p(0,-.02),m,brass,'#fff398','#ffbe33')
       tri(p(s*1.02,-.02),m,p(s*.6,-.65),'#ff941f',gold,'#d4521e')
       tri(p(0,-.82),m,p(s*.6,-.65),brass,'#ffd87c','#e5721d')
       // Side steaming golden leaf blades.
       blade(p(.14*s,.14),p(.88*s,1.02),[r*.17,r*-.15*s,0],[0,.07*r,-.005],brass,gold,cream)
    }
    line([p(-1.02,.01),p(1.02,.01)],r*.04,cream)
    line([p(-.38,-.82),p(.38,-.82)],r*.075,brass,gold)
    // Tall central golden leaf flame.
    blade(p(0,.28),p(0,1.52),[r*.23,0,0],[0,0,-.007],brass,gold,cream)
 }
 for(const [z,s] of [[3.57,-1],[2.03,1],[1.92,-1],[.38,1]]){
    const face=z+s*.041
    // Chamfered glowing amber-gold top rail & deep cherry molding.
    box(-41.25,1.40,z,2.115,.046,.094,'#ffb554',true)
    box(-41.25,1.36,z,2.112,.034,.089,'#9f3e24',true)
    // Warm vertical cherry/mahogany timber planks with recessed shadow seams.
    for(let i=0;i<14;i++){
       const x=-42.3+.15*i
       quad([x,0,face],[x+.146,0,face],[x+.146,1.34,face],[x,1.34,face],plum,bark,i%2?'#c9542b':'#9c3c27','#7a3028')
       quad([x+.146,0,face],[x+.15,0,face],[x+.15,1.34,face],[x+.146,1.34,face],ink,ink,plum,plum)
    }
    // Brass horizontal wainscot & frieze trim strips.
    for(const y of [.18,.93,1.325])box(-41.25,y,face+s*.007,2.078,.018,.016,gold,true)
    const v=face+s*.013
    // Radiant inlaid semicircular teal-and-copper sunburst marquetry panels with golden steaming bowl.
    for(const x of [-41.72,-40.76]){
       const u=[x,1.03,v], arc=[]
       for(let i=0;i<=12;i++){
          const a=tau*i/24
          arc.push([x+.455*cos(a),.94+.375*sin(a),v])
          if(i){
             const warm=i===3||i===4||i===6||i===7||i===9||i===10
             const c1=warm?(i===6||i===7?'#d95f2a':'#a83f25'):'#0e565e'
             const c2=warm?(i===6||i===7?'#ff983c':'#f27b32'):'#083846'
             tri(u,arc[i-1],arc[i],warm?'#8f3422':teal,c1,c2)
          }
       }
       tri(u,arc[0],arc[12],teal,'#07323f','#0d505c')
       // Raised chamfered brass arch molding + pumpkin piping line.
       line(arc,.014,brass,cream,5)
       line([arc[0],arc[12]],.012,brass,gold,4)
       emblem(x,1.085,v+s*.011,.155,false)
    }
 }
 // Practical curved brass J-hook & plump personal canvas/leather satchel hanging cleanly on the divider.
 for(const [x,z] of [[-42.135,3.48],[-41.05,2.12]]){
    const dir=z>3?-1:1
    const wallZ=z-dir*.054
    // Circular chamfered brass wall escutcheon plate & sculpted J-hook.
    turn(x,1.275,wallZ,[[0,.042,bark],[.015,.046,brass],[.02,.034,gold]],8)
    line([[x,1.275,wallZ],[x,1.265,z+dir*.022],[x,1.23,z+dir*.036],[x,1.268,z+dir*.046]],.016,brass,cream,5)
    gem(x,1.276,z+dir*.048,.026,.026,.024,brass,gold,cream,6)
    // Contact shadow of satchel against the cherry divider.
    paintInto(shade)
    quad([x-.115,.87,wallZ+dir*.004],[x+.115,.87,wallZ+dir*.004],[x+.125,1.11,wallZ+dir*.004],[x-.125,1.11,wallZ+dir*.004],ink,ink,plum,plum,.35)
    paintInto(room)
    // Twin taut leather straps looping over the hook down to brass side D-ring buckles.
    line([[x-.092,1.055,z],[x-.018,1.258,z+dir*.028],[x+.018,1.258,z+dir*.028],[x+.095,1.055,z]],.013,'#5c212e','#a84d35',5)
    for(const sx of [-.095,.095])gem(x+sx,1.052,z,.021,.025,.022,bark,gold,silk,5)
    // Plump faceted cream-canvas & warm-tan leather satchel body.
    turn(x,.895,z,[
       [0,0,bark],[.015,.108,'#9c4a2e'],[.065,.128,'#c87242'],
       [.165,.126,'#efc18e'],[.205,.105,cream],[.215,0,silk]
    ],8,.42)
    // Folded cream canvas front flap with stitched tan piping & small front brass clasp pocket.
    const fz=z+dir*.054
    quad([x-.092,.965,fz],[x+.092,.965,fz],[x+.106,1.088,fz],[x-.106,1.088,fz],'#f5d2a4','#f5d2a4',cream,cream)
    line([[x-.092,.965,fz+dir*.003],[x+.092,.965,fz+dir*.003]],.006,bark,brass,4)
    box(x,.948,fz+dir*.007,.044,.056,.016,bark,true)
    box(x,.955,fz+dir*.015,.026,.024,.008,gold,true)
    // Coral-orange three-leaf emblem inlaid on the satchel flap.
    const ez=fz+dir*.008
    blade([x,.99,ez],[x,1.078,ez],[.021,0,0],[0,0,dir*.008],bark,coral,gold)
    for(const sx of sides)blade([x,.995,ez],[x+sx*.052,1.052,ez],[.015,-.012*sx,0],[0,0,dir*.007],bark,ember,coral)
 }

 return {emblem}
}
