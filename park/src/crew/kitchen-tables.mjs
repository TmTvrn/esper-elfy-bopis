// Chairs, tables, sprout lamps and the tray feast of the crew kitchen.
import {sin,cos} from '../core/scene-context.mjs'
import {addScaled} from '../core/points.mjs'
import {seats} from '../building/fittings/shared.mjs'
import {tau} from '../core/math.mjs'

export function buildKitchenTables({shadow,box,brass,gold,teal,rod,sides,gem,ember,quad,bark,painting,paintInto,shade,cream,turn,plum,silk,berry,line,sea,lime,jade,aqua,tri,periwinkle,ink,blade,lantern,disc}){
 // ======================================================================================
 // 6. CHAIRS, TABLES, SPROUT LAMPS, TABLE PROPS & FOREGROUND LEFT TRAY FEAST
 // ======================================================================================
 // Stamped seed recesses, curved orange grab rails, dark teal padded seat caps & copper foot ferrules.
 for(const q of seats){
    if(q.area!=='CAFE')continue
    const {x,z,s}=q, back=z+s*.22
    shadow(x,.033,z,.49,.41,.59)
    for(const dx of [-.18,.18])for(const dz of [-.17,.17]){
       box(x+dx,.055,z+dz,.052,.09,.052,brass,true)
       box(x+dx,.098,z+dz,.056,.016,.056,gold,true)
       shadow(x+dx,.035,z+dz,.09,.074,.88)
    }
    // Subtle dark forest-teal beveled padded seat cap.
    box(x,.472,z,.48,.024,.45,teal,true)
    // Curved pumpkin-orange grab rail with warm rounded end-caps.
    rod([x-.252,.966,back],[x+.252,.966,back],.049,'#f25e14','#ffbe46',.049,7)
    for(const sx of sides)gem(x+sx*.254,.966,back,.049,.049,.049,ember,brass,gold,5)
    // Three recessed leaf/seed cutouts on both faces of the pistachio chair back.
    for(const a of sides){
       const v=back+a*.043
       for(let k=-1;k<=1;k++){
          const b=.76-.046*Math.abs(k)
          quad([x+k*.046,b,v],[x+k*.062-.024,b+.041,v],[x+k*.084,b+.096,v],[x+k*.062+.024,b+.041,v],brass,bark,'#521e28',bark)
       }
    }
 }
 function steam(x,h,z,s=1){
    const path=Array.from({length:10},(_,i)=>[x+s*.028*sin(i*1.18),h+s*.036*i,z+s*.013*sin(i*1.9)])
    const keep=painting();paintInto(shade)
    for(let i=1;i<path.length;i++){
       const a=path[i-1], b=path[i], w=s*(.014+.003*sin(i))
       quad(a,b,addScaled(b,[w,0,.007]),addScaled(a,[w,0,.007]),cream,cream,cream,cream,.68-.068*i)
    }
    paintInto(keep)
 }
 function soup(x,h,z,r,tallShoots=true){
    // Faceted ivory ceramic bowl filled with bright pumpkin-orange broth.
    turn(x,h,z,[
       [0,r*.54,plum],[r*.11,r*.61,brass],[r*.46,r*.92,'#f7c58c'],
       [r*.84,r,cream],[r*.86,r*.89,silk],[r*.77,r*.85,'#eb7d12'],[r*.77,0,'#ffd224']
    ],12)
    // Ring of glossy ruby seed pearls floating on the golden broth.
    for(let k=0;k<9;k++){
       const t=tau*k/9
       gem(x+r*.47*cos(t),h+r*.8,z+r*.43*sin(t),r*.115,r*.105,r*.11,'#960d36',berry,cream,4)
    }
    // Two exuberant curling spiral jade-lime shoots rising out of the broth.
    if(tallShoots)for(const s of sides){
       const pts=Array.from({length:12},(_,i)=>[
          x+r*.13*cos(i*.58+s*.4),
          h+r*(.83+i*.056+.155*sin(i*.62)),
          z+s*r*(.10+i*.036+.125*cos(i*.62))
       ])
       line(pts,r*.045,sea,lime,4)
       gem(...pts[pts.length-1],r*.055,r*.055,r*.055,jade,lime,cream,4)
    }
    steam(x,h+.13,z,.85)
 }
 // Tall faceted cold turquoise glass tumbler with creamy foam/frost rim.
 function tumbler(x,h,z,r){
    shadow(x,h+.001,z,r*1.65,r*1.55)
    turn(x,h,z,[
       [0,r*.7,teal],[.018,r*.75,aqua],[1.98*r,r*.98,'#0fa3c4'],
       [2.16*r,r,cream],[2.24*r,r*.99,silk],[2.24*r,.86*r,cream],[2.06*r,.85*r,'#66e3d8'],[2.06*r,0,aqua]
    ],9)
    // Geometric faceted crystal diamond panes around the glass exterior.
    for(let i=0;i<9;i++){
       const p=(a,b)=>[x+r*(.76+.13*b)*cos(a*tau/9),h+r*b,z+r*(.76+.13*b)*sin(a*tau/9)]
       tri(p(i,.28),p(i+1,.28),p(i+.5,1.46),aqua,'#24c4e0','#067f96')
       tri(p(i,1.46),p(i+1,1.46),p(i+.5,.28),'#88f7ec','#13a0bd','#0a5d72')
    }
 }
 // Steaming ceramic mug (periwinkle/cobalt or teal) with side loop handle.
 function ceramicMug(x,h,z,r,c1='#4f56a8',c2=periwinkle){
    shadow(x,h+.001,z,r*1.5,r*1.4)
    turn(x,h,z,[[0,r*.82,ink],[.02,r*.88,c1],[1.65*r,r,c2],[1.75*r,r*.98,cream],[1.75*r,r*.84,silk],[1.5*r,r*.82,bark],[1.5*r,0,'#c96f32']],9)
    line([[x+r*.92,h+r*1.35,z],[x+r*1.38,h+r*1.2,z],[x+r*1.36,h+r*.52,z],[x+r*.88,h+r*.42,z]],r*.14,c1,c2,4)
    steam(x,h+r*1.75,z,.55)
 }
 const table=.764
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const x=-51.2+i*2.85, z=1.3+j*3.4
    shadow(x,.033,z,1.16,.84,.64)
    // Beveled honey timber tabletop planks with subtle plank grain variation.
    for(let k=0;k<5;k++){
       const v=z-.397+k*.159
       quad([x-.697,table,v],[x+.697,table,v],[x+.697,table,v+.157],[x-.697,table,v+.157],
          '#de7633','#ffa448','#ffd578',k%2?'#ffbe5c':'#f49438')
    }
    box(x,.714,z,1.412,.03,.812,'#ba5222',true)
    // Tabletop sprout lamp in a faceted terracotta pot.
    shadow(x,.768,z,.29,.235)
    turn(x,.765,z,[[0,.09,bark],[.14,.128,ember],[.158,.13,brass],[.164,.112,gold],[.16,0,'#4f2724']],8)
    for(let k=0;k<5;k++){
       const a=k*tau/5+i*.8
       blade([x,.95,z],[x+.165*cos(a),1.19+.04*sin(a),z+.162*sin(a)],[.052*sin(a),0,-.052*cos(a)],[0,.07,0],sea,'#98dc46',lime)
    }
    lantern(x,1.165,z,.056,.082,true)
    // Individual table stories: steaming mugs, lunch bowls, folded visor, lidded lunch tin.
    if(i===2&&j===0){ // Waving violet alien's table: steaming periwinkle mug + bowl.
       ceramicMug(x-.32,.766,z+.08,.066)
       soup(x+.34,.766,z-.10,.118)
    }else if(i===1&&j===0){ // Distant saffron & sea-glass companions sharing lunch!
       soup(x-.35,.766,z-.10,.124)
       soup(x+.30,.766,z+.12,.114)
       ceramicMug(x+.38,.766,z-.22,.062,teal,sea)
    }else if((i+j)%2===0&&!(i===3&&j===1)){
       ceramicMug(x-.3,.766,z+.1,.064,teal,aqua)
    }
    if(i===2&&j===1){ // Colleague's folded teal-and-orange staff work visor on the near-right table.
       shadow(x+.36,.769,z,.31,.23)
       gem(x+.34,.803,z+.085,.162,.028,.185,teal,sea,aqua)
       turn(x+.34,.787,z,[[0,.162,teal],[.067,.172,ember],[.095,.17,brass],[.128,.135,sea],[.168,0,teal]],9,.89)
       gem(x+.458,.892,z+.095,.038,.034,.02,brass,gold,cream,5)
    }
    if(i===0&&j===1){ // Lidded teal-and-coral lunch tin with brass clasp.
       box(x-.38,.839,z,.386,.136,.27,teal)
       box(x-.38,.919,z,.4,.04,.289,'#fa8760')
       box(x-.38,.9,z+.15,.064,.066,.02,gold,true)
    }
 }
 // HERO FOREGROUND LEFT TRAY FEAST (nearest left table, facing the open seat by the aisle).
 {
    const tx=-43.067, tz=1.45, base=.801
    shadow(tx,.767,tz,.34,.30,.52)
    box(tx,.783,tz,.566,.032,.494,teal,true)
    for(const s of sides){
       box(tx+s*.274,.805,tz,.02,.032,.494,sea,true)
       box(tx,.805,tz+s*.238,.548,.032,.02,sea,true)
    }
    // 1. Ivory pumpkin broth bowl with tall curling jade shoots & ruby seed pearls on a dark saucer.
    disc(tx-.094,base,tz-.026,.132,.132,ink,12)
    soup(tx-.094,base+.003,tz-.026,.121,true)
    // 2. Tall cold faceted turquoise glass tumbler with creamy foam rim.
    tumbler(tx-.192,base,tz+.145,.065)
    // 3. Two-layer folded coral napkin with gleaming brass short spoon resting diagonally across it.
    box(tx+.182,.809,tz+.107,.158,.014,.206,'#e34234',true)
    box(tx+.178,.819,tz+.101,.146,.012,.188,'#ff5e42',true)
    rod([tx+.146,.834,tz+.184],[tx+.196,.836,tz+.062],.009,brass,silk,.007,6)
    gem(tx+.199,.836,tz+.045,.026,.012,.037,bark,gold,cream,7)
    // 4. Scalloped fluted pink-and-apricot dish filled with glossy faceted rose-pink fruit spheres.
    turn(tx+.188,base,tz-.108,[[0,.042,bark],[.054,.07,brass],[.063,.074,silk],[.06,0,'#e03e5c']],10)
    for(let k=0;k<8;k++){
       const a=tau*k/8
       tri([tx+.188+.062*cos(a),base+.056,tz-.108+.062*sin(a)],
           [tx+.188+.076*cos(a+.32),base+.072,tz-.108+.076*sin(a+.32)],
           [tx+.188+.062*cos(a+.64),base+.056,tz-.108+.062*sin(a+.64)],'#f27457','#ffb37c',cream)
    }
    for(let i=0;i<6;i++){
       const a=i*tau/5, rad=i<5?.034:0, dy=i<5?.863:.878
       gem(tx+.188+rad*cos(a),dy,tz-.108+rad*sin(a),.027,.027,.028,berry,'#ff6ea8',cream,5)
    }
    // 5. Toasted golden pinwheel roll with vivid purple spiral layers on a gold-rimmed dark saucer.
    const roll=[tx+.053,.88,tz+.145]
    disc(roll[0],base,roll[2],.098,.094,ink,12)
    disc(roll[0],base+.002,roll[2],.091,.087,gold,12)
    disc(roll[0],base+.004,roll[2],.084,.08,ink,12)
    gem(...roll,.086,.078,.073,'#943742','#f06e28',gold,10)
    // Sliced front face of the pinwheel roll facing the entering worker.
    const cut=(a,r)=>addScaled(roll,[.058-.37*r*sin(a),r*cos(a),r*sin(a)])
    for(let i=0;i<14;i++)tri(cut(0,0),cut(i*tau/14,.073),cut((i+1)*tau/14,.073),brass,silk,brass)
    line(Array.from({length:28},(_,i)=>addScaled(cut(i*.56,i*.00255),[.007,0,0])),.0074,'#6e2178','#c9469a',4)
 }

 return {steam,soup}
}
