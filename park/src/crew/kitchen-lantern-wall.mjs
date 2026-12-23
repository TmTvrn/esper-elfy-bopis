// Back wall of the crew kitchen: indigo and copper slats round the split-seed lantern.
import {sin,cos} from '../core/scene-context.mjs'
import {addScaled,mixPoints} from '../core/points.mjs'
import {tau} from '../core/math.mjs'

export function buildLanternWall({quad,box,ink,brass,bark,paintInto,shade,tri,room,turn,ember,gold,silk,gem,cream,sides,line,blade,teal,aqua,rod,lantern}){
 // ======================================================================================
 // 1. BACK-WALL INDIGO/COPPER SLAT WALL & MONUMENTAL 3D SPLIT-SEED LANTERN
 // ======================================================================================
 const wall=-52.395, axis=3.02
 // Deep indigo-to-plum wall backing with a warm radial amber sunrise bounce behind the seed.
 for(let i=0;i<16;i++){
    const z0=.18+i*.405, z1=z0+.405
    for(let j=0;j<8;j++){
       const h0=.05+j*.62, h1=h0+.62
       const tint=(z,h)=>{
          const d=Math.hypot((z-axis)*.68,(h-2.85)*.82)
          return d<1.25?'#6a294f':d<2.1?'#45204d':d<3.0?'#2e1c47':'#21173b'
       }
       quad([wall-.065,h0,z0],[wall-.065,h0,z1],[wall-.065,h1,z1],[wall-.065,h1,z0],
          tint(z0,h0),tint(z1,h0),tint(z1,h1),tint(z0,h1))
    }
 }
 // Horizontal copper baseboard & cornice trim across the back wall.
 box(-52.42,.12,3.4,.05,.24,6.44,ink,true)
 box(-52.405,.24,3.4,.04,.045,6.44,brass,true)
 box(-52.405,4.96,3.4,.05,.07,6.44,bark,true)
 // 21 vertical copper-and-plum architectural slats with sunlit amber inner bevels.
 for(let i=0;i<21;i++){
    const z=.28+i*.31
    box(-52.435,2.52,z,.038,4.92,.054,i%2?'#99513c':'#6e3447',true)
    box(-52.412,2.52,z+.018,.013,4.92,.014,i%2?'#ffad5c':'#df7d46',true)
 }
 // Soft radiant sunrise halo behind the suspended pearl cluster.
 paintInto(shade)
 for(let i=0;i<14;i++){
    const a=tau*i/14, b=tau*(i+1)/14
    tri([wall+.04,2.88,axis],[wall+.04,2.88+1.52*sin(a),axis+1.35*cos(a)],[wall+.04,2.88+1.52*sin(b),axis+1.35*cos(b)],'#ff884a','#ff3e7a','#ff3e7a',.26)
 }
 paintInto(room)
 // Central sculpted golden stem calyx anchoring the split-seed shell and sweeping leaves.
 turn(wall+.22,1.22,axis,[[0,.09,bark],[.18,.22,ember],[.38,.36,brass],[.52,.29,gold],[.62,.14,silk]],8,1.18)
 gem(wall+.44,1.56,axis,.12,.22,.16,ember,gold,cream,6)
 // Two deeply carved honey-orange shell halves curling open around the pearl hollow.
 for(const s of sides){
    const rows=[
       [1.14,.05,.035],[1.56,.46,.28],[2.06,1.06,.48],[2.62,1.38,.55],
       [3.16,1.4,.52],[3.7,1.18,.39],[4.14,.8,.22],[4.48,.41,.028]
    ]
    let lastOuter, lastInner
    const lip=[], outerRib=[], midRib=[]
    const outerCols=['#e05819','#ff9d2e','#fff39c','#ffbe3c','#a63317']
    const innerCols=['#5a1d44','#bd3c26','#ff9836','#ffe27a','#fff5b3']
    for(const [j,[h,u,r]] of rows.entries()){
       const ring=[-1,-.64,.04,.64,1].map((v,i)=>[wall+.08+r*[.16,.56,.96,.58,.12][i],h+(i===2?.06:0),axis+s*(u+v*r)])
       // Concave luminous inner wall tucked toward the pearls.
       const inner=[
          ring[0],
          [wall+.12+r*.42,h-.02,axis+s*(u-.56*r)],
          [wall+.18+r*.22,h-.01,axis+s*(u-.34*r)],
          [wall+.09+r*.12,h,axis+s*(u-.12*r)]
       ]
       lip.push(ring[0])
       midRib.push(ring[2])
       outerRib.push(ring[3])
       if(lastOuter){
          for(let i=0;i<4;i++){
             const a=lastOuter[i],b=lastOuter[i+1],c=ring[i+1],d=ring[i]
             // Alternate chiseled facet brightness for crisp GameCube low-poly diamond relief.
             const k1=(.66+.24*sin(j*.55))*(i===2?1.08:1)
             const k2=(.8+.2*sin(j*.55))*(i===1?1.05:.95)
             tri(a,b,c,outerCols[i],outerCols[i+1],outerCols[i+1],k1)
             tri(c,d,a,outerCols[i+1],outerCols[i],outerCols[i],k2)
          }
          for(let i=0;i<3;i++){
             quad(lastInner[i],lastInner[i+1],inner[i+1],inner[i],innerCols[4-i],innerCols[3-i],innerCols[3-i],innerCols[4-i])
          }
       }
       lastOuter=ring; lastInner=inner
    }
    // Beveled golden inner lip + raised copper meridian ribs curving along each shell half.
    line(lip,.042,'#ff9630',cream,5)
    line(midRib,.03,brass,silk,4)
    line(outerRib,.022,bark,gold,4)
    // Five broad overlapping enamel blue-green leaves fanning wide outward with raised brass midribs.
    const fronds=[
       [1.24,1.72,.21,-.24,.54,.84,'#78e0a8'],
       [1.46,2.42,.30,-.14,.48,.52,'#2fb896'],
       [1.72,3.06,.42,-.26,.46,.42,'#36c49b'],
       [1.58,2.62,.28,.22,.42,.34,'#1c9487'],
       [1.22,2.14,.18,.38,.36,.28,'#68cf86']
    ]
    for(const [i,[h,u,dy,dz,bx,by,midCol]] of fronds.entries()){
       const p=[wall+.1,h,axis+s*.14], q=[wall+.16,h+.84+dz,axis+s*u]
       blade(p,q,[.024,dy,-s*.14],[bx,by,.08*s],teal,midCol,i%2?'#b9f492':aqua)
       line([p,addScaled(mixPoints(p,q,.38),[bx*.85,by*.85,0]),addScaled(mixPoints(p,q,.7),[bx*.8,by*.74,0]),q],.022,brass,silk)
    }
 }
 // Six faceted plum-to-hot-pink suspended pearls with lemon hearts on beaded brass rods.
 for(const [u,h,r,dx] of [[-.22,3.96,.29,.31],[.29,3.56,.38,.37],[-.37,2.98,.43,.41],[.56,2.76,.26,.34],[.12,2.24,.30,.36],[-.23,1.88,.16,.31]]){
    rod([wall+.09,h+r*1.3,axis+u],[wall+.09,4.96,axis+u],.013,brass,gold)
    gem(wall+.09,h+r*1.75,axis+u,.034,.034,.034,bark,brass,silk,5)
    lantern(wall+dx,h,axis+u,r)
 }

}
