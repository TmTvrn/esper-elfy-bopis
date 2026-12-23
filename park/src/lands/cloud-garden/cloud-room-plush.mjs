// The Cloud Room's displays: the Prismmilk Pellune hero plush (studio sheet #105), moon cases, Baby Muscles (product #296),
// Nibbin soft bowls (#312 and #314, not a toy) and the Fuzzy Theory plush (#303).
import {FY,blob,PERI,PERI2,along,PI,GOLD,AMBER,WHITE,loop,put,BUTTER,y0,PLUM,INK,PEACH,CARD,BG,BG2,IRIS,add,pool,glow,NP,NG,NS,NY,NC} from './cloud-room-kit.mjs'
import {cos,sin,ctx,V} from '../../core/scene-context.mjs'
import {mixPoints} from '../../core/points.mjs'
import * as T from 'three'
import bmLetters from '../../../assets/logos/babymuscles-lettering.jpg?inline'
import {requestRedraw} from '../../core/redraw.mjs'
import {tau} from '../../core/math.mjs'

// Pellune: tall fuzzy periwinkle egg, three stacked amber eyes, hoop ears with dangling jade beads, a lighter belly, a long reaching arm
// and little toed feet. Seated on the throne, facing south (the door). Studio 105 (creature only).
export function pellune(px,ty,pz,fabric){
 const base=ty-FY
 const bodyY=ty+.62
 blob(px,bodyY,pz,.55,.62,.48,PERI)                                // body and head in one egg
 blob(px,ty+.433,pz-.333,.345,.298,.179,PERI2)                            // belly patch
 // Expressive plush stitchwork: blanket-stitched belly rim, subtle starry tummy badge, and hip cross-stitches.
 if(fabric){
    const {cord,hem,xstitch,star,bead}=fabric
    const bellyRim=along(18,t=>{
       const a=t*tau, ca=cos(a), sa=sin(a)
       const dz=.184*Math.sqrt(Math.max(.04,1-.81*ca*ca-.79*sa*sa))
       return [px+.31*ca,base+.433+.265*sa,pz-.333-dz]
    })
    hem(bellyRim,[0,.012,-.008],'#ffe7a8')
    star([px,base+.395,pz-.516],.068,.018,'#ffe396',0,5)
    // Plush embroidered cross-stitches along lower right & left hip curves (matching 05.png).
    for(const s of [-1,1]){
       xstitch(along(4,t=>[px+s*(.30+.05*sin(t*PI)),base+.26+t*.28,pz-.435+.05*t]),[.024,0,.008],'#ffe299',.009)
    }
    // Stitched satin paw-pad dot on Pellune's reaching right paw.
    bead([px+.62,base+.25,pz-.92],.038,.032,.018,'#ffd8e4',6)
    // Ear-hoop golden bead collars & stitched stalk cuffs.
    for(const s of [-1,1]){
       const cxr=px+s*.52, cyr=base+1.27, R=.27
       bead([cxr,cyr+R-.03,pz],.028,.028,.028,GOLD,6)
       bead([cxr,cyr+R-.19,pz],.032,.024,.032,GOLD,6)
       cord(along(8,t=>[px+s*.36+.05*cos(t*tau),base+1.03+.055*sin(t*tau),pz+.05*sin(t*tau)]),.012,'#ffe4a0',4)
    }
 }
 // Face: three stacked eyes (one over two), warm amber sheen, twin catchlights, cheek blush and a small smile.
 for(const [ex,ey] of [[0,1.0],[-.17,.84],[.17,.84]]){
    blob(px+ex,ty+ey,pz-.4,.111,.111,.06,'#512c72')                  // lilac socket
    blob(px+ex,ty+ey,pz-.44,.095,.095,.06,AMBER)
    blob(px+ex,ty+ey-.022,pz-.455,.072,.052,.042,'#ffd868')          // warm golden lower-iris glow
    blob(px+ex,ty+ey,pz-.47,.058,.06,.046,'#1d1229')
    blob(px+ex+.02,ty+ey+.025,pz-.514,.019,.019,.01,WHITE,true)
    blob(px+ex-.022,ty+ey-.018,pz-.512,.01,.01,.008,'#fff4cc',true)  // secondary soft catchlight
 }
 blob(px-.27,ty+.722,pz-.407,.062,.055,.036,'#ff8999');blob(px+.27,ty+.722,pz-.407,.062,.055,.036,'#ff8999')
 loop([[px-.1,ty+.62,pz-.43],[px,ty+.58,pz-.46],[px+.1,ty+.62,pz-.43]],.012,'#3a2040')
 // Hoop ears: a curved stalk rises from each side of the head into an open ring, with a jade bead on a thread.
 for(const s of [-1,1]){
    for(const t of [-.1,.07]){
       const x=px+s*.317,z=pz-.416
       for(const d of [-1,1])put('box',x,ty+.447+t,z,.01,.067,.016,BUTTER,0,0,.49*d)
    }
    const cxr=px+s*.52, cyr=ty+1.27, R=.27
    const stalk=[[px+s*.3,ty+1.0,pz],[px+s*.42,ty+1.07,pz],[px+s*.5,ty+1.13,pz]]
    loop(stalk,.058,PERI)
    const ring=[]
    for(let i=0;i<=22;i++){const a=-PI/2+s*(-.05)+i/22*tau*.97*(-s);ring.push([cxr+cos(a)*R,cyr+sin(a)*R,pz])}
    loop(ring,.062,PERI)
    ctx.beam([cxr,cyr+R-.02,pz],[cxr,cyr+R-.2,pz],.011,GOLD)
    blob(cxr,cyr+R-.27,pz,.078,.078,.078,'#2fdaa6',false,'round')
 }
 // Arms: the left rests on the knee, the right reaches forward and down toward the pit.
 blob(px-.55,ty+.5,pz-.1,.13,.3,.14,PERI)
 loop([[px+.5,ty+.72,pz-.1],[px+.7,ty+.55,pz-.42],[px+.62,ty+.28,pz-.8]],.09,PERI)
 blob(px+.62,ty+.26,pz-.83,.1,.08,.1,PERI2)
 // Legs seated cleanly on the throne cushion and front lip, with three toes and soft pad beads on each foot.
 for(const s of [-1,1]){
    blob(px+s*.28,ty+.08,pz-.48,.17,.13,.32,PERI)
    for(const t of [-1,0,1])blob(px+s*.28+t*.07,ty+.045,pz-.78,.05,.045,.055,PERI2)
    blob(px+s*.28,ty+.03,pz-.77,.09,.028,.025,'#f3c0dc')
 }
 // A soft tail curl behind her for the silhouette from the east.
 blob(px,ty+.2,pz+.52,.2,.2,.18,PERI)
}
// The east partition is only eight metres long. Keep the cases on its face,
// behind the footprint of A3/E. Their light is sewn into the vertex colours.
export function moonCases(fabric){
 const {pin,sew,panel,cord,hem,bead,orb,star}=fabric
 const X=-26.11
 const E=(z,y,d=0)=>[X-d,y,z]
 function strip(z,y,d,w,h,depth,c,lit=false){
    put('box',X-d,y0(y),z,depth,h,w,c,0,0,0,lit)
 }
 // A low relief diamond quilt. The nodes are pulled in towards the wall.
 for(let i=0;i<16;i++)for(let j=0;j<9;j++){
    const z=21+i*.5,y=j*.5
    const edge=[[0,0],[.5,0],[.5,.5],[0,.5]].map(([u,v])=>pin(E(z+u,y+v),PLUM,.56+.09*cos((u+z)*8)))
    sew(edge,Array(4).fill(pin(E(z+.25,y+.25,.035),'#99547f',.67+.2*sin(i*j+1))))
 }
 strip(25,.081,.067,8,.15,.116,'#7a345c')
 strip(25,3.59,.049,8,.035,.043,GOLD,true)
 function arch(z,r,h){
    const curve=(t,d=0)=>E(z+r*cos(t*PI),h+r*.78*sin(t*PI),d)
    const outline=d=>[E(z+r,.092,d),...along(20,t=>curve(t,d)),E(z-r,.092,d)]
    const edge=outline(.049).map(p=>pin(p,'#3a1838'))
    sew(edge,Array(edge.length).fill(pin(E(z,h*.68,.051),'#692744')))
    cord(outline(.133),.127,'#93446d',8)
    cord(outline(.254),.016,'#b25c75')
    const path=outline(.273)
    for(let i=1;i<path.length;i++)hem(along(i===1||i===path.length-1?19:3,t=>mixPoints(path[i-1],path[i],t)),[.005,.014,.008])
    for(const j of [-1,1])bead(E(z+j*r,h,.265),.054,.087,.087,GOLD)
    for(const t of [.25,.5,.75])bead(curve(t,.26),.036,.048,.048,GOLD,6)
    // Enamel cloud cameo at the crown of each deep bay, flanked by twin twinkling gold stars.
    const my=h+r*.41, scale=Math.min(.34,r*.225)
    for(const [d,k,c] of [[.085,1.08,GOLD],[.102,.95,'#351435']]){
       put('post',X-d,y0(my),z,scale*k,.023,scale*k,c,0,0,PI/2)
    }
    for(const j of [-1,0,1])bead(E(z+j*scale*.34,my+scale*(j?-.062:.122),.132),.039,scale*(j?.29:.37),scale*.334,GOLD)
    strip(z,my-scale*.225,.13,scale*.865,scale*.216,.05,GOLD)
    for(const s of [-1,1])star(E(z+s*scale*1.55,my-.04,.135),.062,.02,GOLD,PI/2,5)
 }
 // Lower woven nests hold individually styled smiling & sleeping jelly plushies.
 // Upper shadowboxes house five distinct miniature character plushies.
 const coats=['#9e86e6','#97d7b9','#f494b6','#8eb6ee','#f8a484']
 const inks=['#6c4ea8','#308d87','#ca507e','#5a54a8','#c45d62']
 // Ten original alien plushies: every slot gets its own anatomy (jelly dome, stalk eyes, spiral horns, frill, cyclops, mohawk pear,
 // wing-ears, three lobes, ring with a floating eye, twin heads). Faces look west into the room; u is along the wall, v up, d out.
 const ALC=['#a78df0','#7fd8bd','#f58db0','#ffcf4a','#86d6a0','#ff9a52','#8fb4f5','#f26f8f','#c8e84f','#d9a6f0']
 const ALA=['#e5dcff','#2fb48a','#c8325f','#ff8a2a','#7a3fb0','#2fb8a8','#f58db0','#ffd35a','#5a8a1a','#7a58c8']
 function alien(pt,k,cy){
    const c=ALC[k],a=ALA[k]
    const B=(u,v,d,ru,rv,rd,col,n=8)=>bead(pt(u,v,d),rd,rv,ru,col,n)
    const O=(u,v,d,ru,rv,rd,col,top,n=10)=>orb(pt(u,v,d),rd,rv,ru,col,top,n)
    const eye=(u,v,s=.04,d=.31,iris=GOLD)=>{
       B(u,v,d,s,s*1.12,.02,iris,6);B(u,v,d+.016,s*.62,s*.72,.014,'#221634',6);B(u+s*.22,v+s*.3,d+.03,s*.22,s*.22,.006,WHITE,5)
    }
    const blush=(u,v)=>B(u,v,.3,.03,.02,.014,'#ff7f98',5)
    const smile=(u,v,w=.05,d=.33)=>cord(along(6,t=>pt(u+w*(t-.5)*2,v-.022*sin(PI*t),d)),.009,INK,4)
    switch(k){
    case 0:{ // jelly dome with five trailing tendrils
       O(0,cy+.04,.21,.2,.15,.11,'#cbb9ff','#f1ecff')
       for(let j=-2;j<=2;j++){
          cord(along(6,t=>pt(j*.075+.025*sin(t*6+j),cy-.02-.2*t,.28-.03*t)),.013,c,4)
          B(j*.075,cy-.2,.27,.02,.02,.02,a,5)
       }
       eye(-.065,cy+.05,.036);eye(.065,cy+.05,.036);B(0,cy+.14,.28,.02,.02,.012,GOLD,5);smile(0,cy-.01,.03);blush(-.12,cy);blush(.12,cy)
       break}
    case 1:{ // teal blob on three eyestalks
       O(0,cy,.21,.18,.15,.11,c,'#d5f6e8')
       for(const [u,h,r,du] of [[-.1,.27,.036,-.05],[0,.33,.044,0],[.1,.24,.032,.05]]){
          cord(along(5,t=>pt(u+du*t,cy+.1+h*t*.7,.2+.06*t)),.014,a,4)
          B(u+du,cy+.1+h*.7,.26,r,r*1.1,.04,'#fff4dc',7);B(u+du,cy+.1+h*.7,.298,r*.55,r*.6,.012,'#221634',5)
       }
       smile(0,cy-.04,.06);B(-.09,cy-.15,.25,.05,.03,.06,a,5);B(.09,cy-.15,.25,.05,.03,.06,a,5)
       break}
    case 2:{ // blush alien with curled spiral horns and happy closed eyes
       O(0,cy,.21,.18,.17,.11,c,'#ffd8e6')
       for(const s of [-1,1]){
          cord(along(12,t=>pt(s*(.07+.1*sin(t*PI*1.15)),cy+.12+.2*t,.2+.05*t)),.022,'#f6dc7a',5)
          B(s*.07,cy+.32,.23,.025,.025,.025,'#2fdaa6',5)
          cord(along(5,t=>pt(s*.085+.048*(t-.5),cy+.05+.024*sin(PI*t),.322)),.012,INK,4)
          blush(s*.13,cy-.03)
       }
       B(0,cy-.06,.3,.014,.016,.02,'#ff6f8c',5);cord(along(5,t=>pt(.05*(t-.5),cy-.1-.012*sin(PI*t),.33)),.009,INK,4)
       break}
    case 3:{ // yellow frilled with scalloped skirt and fan crest
       O(0,cy,.21,.16,.16,.1,c,'#fff0a8')
       for(let j=0;j<9;j++){const u=-.18+j*.045;B(u,cy-.13,.24,.04,.03,.06,j%2?'#ff9c3a':'#ff7a52',6)}
       for(let j=-2;j<=2;j++)B(j*.05,cy+.19+.02*(2-Math.abs(j)),.2,.026,.07+.02*(2-Math.abs(j)),.03,j%2?'#ff9c3a':'#ff6f7a',6)
       eye(-.06,cy+.04,.034);eye(.06,cy+.04,.034);B(0,cy-.04,.3,.04,.028,.02,'#8e2a3a',6);B(0,cy-.03,.31,.024,.012,.016,'#ff8aa0',5);blush(-.11,cy-.03);blush(.11,cy-.03)
       break}
    case 4:{ // mint cyclops with a star antenna and tiny arms
       O(0,cy,.21,.17,.16,.11,c,'#e1fbe9')
       B(0,cy+.04,.3,.075,.085,.025,'#fff8ea',8);B(0,cy+.04,.322,.048,.054,.014,'#6f48c8',7);B(0,cy+.04,.334,.026,.03,.01,'#221634',6);B(.014,cy+.06,.342,.01,.01,.006,WHITE,5)
       cord(along(6,t=>pt(.03*sin(t*3),cy+.14+.16*t,.2)),.011,a,4);star(pt(.03*sin(3),cy+.33,.2),.04,.012,GOLD,PI/2,5)
       for(const s of [-1,1]){B(s*.19,cy-.01,.24,.05,.032,.04,c,6);B(s*.23,cy+.03,.24,.03,.03,.03,'#ffd1bf',5);B(s*.09,cy-.17,.27,.05,.025,.06,a,5)}
       smile(0,cy-.07,.045)
       break}
    case 5:{ // orange pear with a teal mohawk and three mismatched eyes
       O(0,cy-.04,.21,.19,.12,.11,c,'#ffd2a2');O(0,cy+.1,.21,.12,.1,.09,c,'#ffd8b0')
       for(let j=-2;j<=2;j++){const h=.09+.04*(2-Math.abs(j));panel([pt(j*.036-.02,cy+.18,.2),pt(j*.036+.02,cy+.18,.2),pt(j*.036+.01,cy+.18+h,.2),pt(j*.036-.01,cy+.18+h,.2)],j%2?'#2fb8a8':'#1f8ea0',.7,1.1)}
       eye(0,cy+.14,.03);eye(-.08,cy+.07,.044);eye(.085,cy+.08,.024)
       cord([pt(-.08,cy-.01,.33),pt(-.045,cy-.04,.335),pt(-.015,cy-.01,.335),pt(.015,cy-.04,.335),pt(.045,cy-.01,.335),pt(.08,cy-.04,.33)],.009,'#6a2e2a',4)
       break}
    case 6:{ // periwinkle with big round wing-ears and fan antennae
       O(0,cy,.21,.14,.16,.1,c,'#e0ebff')
       for(const s of [-1,1]){
          B(s*.19,cy+.06,.18,.09,.12,.02,'#a2bff8',9);B(s*.19,cy+.06,.2,.055,.08,.014,'#f9b4cf',8)
          for(const f of [-1,0,1])cord(along(4,t=>pt(s*(.05+.04*f*t),cy+.15+.16*t+.01*f,.22)),.008,a,4)
          B(s*.09,cy+.3,.22,.02,.02,.02,GOLD,5)
          eye(s*.055,cy+.05,.032);blush(s*.1,cy-.04)
       }
       B(0,cy-.01,.31,.014,.01,.018,a,5);smile(0,cy-.07,.03)
       break}
    case 7:{ // rose three-lobed body with a leaf sprout and a wink
       O(0,cy+.07,.21,.13,.12,.1,c,'#ffc2d0');O(-.1,cy-.07,.22,.1,.1,.09,'#ff8aa6','#ffd0dc',8);O(.1,cy-.07,.22,.1,.1,.09,'#ffa0b6','#ffd8e0',8)
       cord(along(4,t=>pt(.02*sin(t*3),cy+.17+.1*t,.2)),.014,'#8fa844',4)
       for(const s of [-1,1])B(s*.07,cy+.29,.2,.065,.03,.04,'#a8e060',6)
       eye(-.04,cy+.1,.034);cord(along(5,t=>pt(.05+.05*(t-.5),cy+.1+.018*sin(PI*t),.325)),.012,INK,4)
       smile(0,cy+.03,.035);blush(-.1,cy+.04);blush(.1,cy+.04)
       break}
    case 8:{ // lime ring body, an eye floating in the hole on thin spokes
       cord(along(14,t=>pt(.15*cos(t*tau),cy+.01+.15*sin(t*tau),.24)),.055,c,6)
       cord(along(14,t=>pt(.15*cos(t*tau),cy+.01+.15*sin(t*tau),.28)),.012,a,4)
       for(const j of [0,1,2,3])cord([pt(.15*cos(j*PI/2),cy+.01+.15*sin(j*PI/2),.24),pt(0,cy+.01,.26)],.007,a,4)
       B(0,cy+.01,.26,.065,.07,.04,'#fff8ea',8);B(0,cy+.01,.295,.04,.045,.014,'#d94c8a',7);B(0,cy+.01,.307,.02,.024,.008,'#221634',6)
       for(const j of [-1,0,1])B(j*.07,cy+.2+.015*(1-j*j),.24,.02,.045+.02*(1-j*j),.03,'#f08a3a',5)
       break}
    default:{ // lavender twin-head
       O(0,cy-.06,.21,.19,.1,.1,c,'#f0dcff')
       for(const [s,r] of [[-1,.1],[1,.085]]){
          O(s*.09,cy+.08,.22,r,r*1.05,.09,s<0?'#d9a6f0':'#e8b6f4','#f8e8ff',8)
          eye(s*.09,cy+.09,s<0?.04:.03,.31,s<0?GOLD:'#7ae0c8')
          B(s*.09,cy+.02,.31,.016,.012,.014,'#ff7f98',5)
       }
       cord(along(5,t=>pt(.2,cy+.1+.12*t,.2)),.011,a,4);B(.2,cy+.22,.2,.026,.026,.026,'#ffb27a',5)
       star(pt(0,cy+.2,.22),.045,.014,GOLD,PI/2,5);B(-.13,cy-.12,.25,.035,.025,.05,a,5);B(.13,cy-.12,.25,.035,.025,.05,a,5)
       break}
    }
 }
 function sample(z,y,i,boxed){
    const c=coats[i],ink=inks[i]
    const pt=(u,v,d)=>E(z+u,y+v,d)
    if(boxed){
       const profile=[[-.38,0],[.38,0],[.27,.63],[-.27,.63]]
       panel(profile.map(([u,v])=>pt(u,v,.092)),'#4b1d39')
       for(const s of [-1,1]){
          panel([pt(s*.38,0,.092),pt(s*.38,0,.325),pt(s*.28,.63,.325),pt(s*.28,.63,.092)],ink)
          cord([pt(s*.38,0,.327),pt(s*.28,.63,.327)],.014,GOLD)
       }
       cord([pt(-.28,.63,.327),pt(.28,.63,.327)],.015,PEACH)
       strip(z,y+.068,.311,.76,.136,.068,ink)
       for(let j=-2;j<=2;j++){
          const size=j?.042:.072
          put('box',X-.35,y0(y+.064),z+j*.115,.011,size,size,GOLD,PI/4)
       }
       alien(pt,i,.27)
    }else{
       const jCols=['#97d7b9','#ffbe48','#f28fb4','#ab93ed','#f68f73']
       const jInks=['#c49464','#8e68b4','#9c68a4','#6f559e','#b46874']
       const jc=jCols[i], jink=jInks[i]
       // Woven cross-hatched plush nest basket.
       bead(pt(0,.132,.201),.144,.178,.368,jink,12)
       for(let k=-2;k<=2;k++){
          cord(along(6,t=>pt(k*.115+.06*(t-.5),.04+.17*t,.345-.018*k*k)),.009,'#e8be8c',4)
       }
       bead(pt(0,.239,.21),.146,.065,.355,jc,12)
       alien(pt,i+5,.34)
    }
 }
 for(const [z,r,h,count] of [[24.28,1.69,2.36,3],[27.42,1.38,2.16,2]]){
    arch(z,r,h)
    for(const y of [.69,1.452,2.245]){
       strip(z,y-.046,.191,r*2-.16,.09,.34,'#8c4170')
       strip(z,y-.025,.364,r*2-.21,.015,.013,'#dc905c')
       for(let i=0;i<count;i++){
          const zz=z+.94*(i-(count-1)*.5)
          strip(zz,y-.084,.315,.56,.03,.121,'#ffbf43',true)
          strip(zz,y-.099,.347,.468,.018,.034,'#fff4a1',true)
          if(y>.7){
             const yb=y-.707
             panel([E(zz-.445,yb,.065),E(zz+.445,yb,.065),E(zz+.445,y-.095,.065),E(zz-.445,y-.095,.065)],'#963f39',.1,.92)
          }
          if(y<2)sample(zz,y,i+(count===2?3:0),y>.7)
       }
    }
 }
 // Dress the existing low plinth's boxes + add a grounded third coral steamer trunk below the 1.30 m stock row (leaving medallion & stock exposed).
 function trunkTrim(z,y,w,h,d,lidCol){
    strip(z,y+h*.37,d,w,.045,.04,lidCol)
    strip(z,y,d+.014,w*.55,h*.51,.032,'#ffd09a')
    strip(z,y+h*.268,d+.022,w*.17,h*.13,.042,'#8d4737')
    strip(z,y+h*.267,d+.042,w*.128,h*.078,.026,GOLD)
    for(const i of [-1,0,1])bead(E(z+i*.06*w,y+(i?-.025:.024)*h,d+.04),.014,h*.078,w*.068,'#a95648',6)
    for(const j of [-1,1]){
       hem(along(8,t=>E(z+j*.452*w,y+h*(t-.5)*.89,d+.006)),[0,0,.007])
       for(const v of [-1,1])bead(E(z+j*.46*w,y+v*.43*h,d+.018),.02,.034,.034,GOLD,5)
    }
    hem(along(8,t=>E(z+(t-.5)*.88*w,y-h*.42,d+.006)),[0,.008,0])
 }
 for(const [z,y,w,h,lid] of [[21.1,.63,.565,.522,'#fe9e69'],[20.969,1.165,.319,.308,'#7fd4d4']]){
    trunkTrim(z,y,w,h,1.11,lid)
 }
 // Companion coral steamer-trunk chest seated flush on the A3/E plinth north half (y 0.37..0.81, clear below 1.30 m portraits, x >= -27.18).
 put('box',-26.92,y0(.59),21.96,.48,.44,.72,'#e36f7d')
 put('box',-26.92,y0(.82),21.96,.50,.05,.74,'#f7968a')
 trunkTrim(21.96,.59,.72,.44,1.06,'#fe9e69')
}
// ---- Products 296: Baby Muscles --------------------------------------------------------------------------------------------
// Authored in a card frame: u to the right, v up, w out toward the guest. The card faces east and hangs on the west felt panel.
function babyMuscles(cx,cy,cz,s){
 const X=(u,v,w)=>[cx+w*s,cy+v*s,cz+u*s]
 const B=(kind,u,v,w,a,b,c,col,lit=false)=>put(kind,...X(u,v,w),a*s,b*s,c*s,col,0,0,0,lit)
 const E=(u,v,w,a,b,c,col,lit=false)=>blob(...X(u,v,w),a*s,b*s,c*s,col,lit)
 B('box',0,0,0,.04,1.34,1.0,CARD)                                         // the hanging card
 B('box',-.37,.64,0,.045,.14,.26,CARD)                                    // the card steps up at the top-left shoulder
 B('box',.0,0,.02,.012,1.2,.9,'#f6efdb')
 // Arm: fist, forearm, bicep with thumb ridge.
 E(-.3,.43,.14,.17,.15,.17,BG)
 for(const [du,dv] of [[-.07,.1],[0,.12],[.07,.1],[.12,.05]])E(-.3+du,.46+dv*.5,.2,.045,.05,.05,BG2)
 B('box',-.31,.17,.1,.21,.46,.25,BG);E(-.31,.17,.12,.12,.25,.14,BG)
 E(-.16,-.03,.13,.31,.14,.17,BG);E(-.12,.06,.2,.12,.045,.07,BG2)
 // Alien body with three eyestalks, one winking, and a wide smile.
 E(.2,-.06,.12,.26,.15,.15,BG)
 for(const [u,v,w2,closed] of [[.09,.15,0,true],[.26,.176,0,false],[.39,.06,0,false]]){
    loop([X(u*.8+.04,-.02,.12),X(u,v-.07,.12)].map(p=>p),.022*s,BG)
    E(u,v,.14,.065,.065,.06,'#fff8e8');E(u,v,.14,.07,.07,.045,IRIS)
    if(closed)loop([X(u-.035,v,.2),X(u,v-.015,.2),X(u+.035,v,.2)],.006*s,'#3a2a50',false)
    else E(u,v,.18,.034,.034,.03,'#1b1b2a')
 }
 E(.3,-.06,.2,.08,.04,.03,'#6b2c43')
 // Ring handle: the lower arc of a loop that tucks behind the arm, cable-tied to the card.
 const arc=[];for(let i=0;i<=20;i++){const a=PI*(1.12+.76*i/20);arc.push(X(cos(a)*.37-0,-.37+sin(a)*.22,.1))}
 loop(arc,.05*s,BG)
 B('box',-.3,-.22,.18,.03,.03,.14,'#fff8e8',false);B('box',.28,-.22,.18,.03,.03,.14,'#fff8e8',false)
 // Title. The sign plane faces +z (south) at angle 0, so turn it to face east.
 {const t=new T.TextureLoader().load(bmLetters,requestRedraw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  const o=new T.Mesh(new T.PlaneGeometry(.54*s,.54*s*4/7),new T.MeshBasicMaterial({map:t}));o.position.copy(V(...X(.2,.425,.03)));o.rotation.y=PI/2;add('cloud2',o)}
}
export function babyPanel(){
 const xb=-39.92, zc=22.6
 // Quilted backing, a stitched cloud for a sign, seven packs on hooks and a shelf of folded blanket rolls under them.
 put('box',xb,y0(1.15),zc,.1,2.3,4.2,'#6d4c96');put('box',xb+.07,y0(2.34),zc,.06,.1,4.2,'#e7a6b8')
 for(let i=0;i<6;i++)for(let j=0;j<3;j++)put('stone',xb+.05,y0(.45+j*.68),zc-1.75+i*.7,.07,.72,.74,(i+j)%2?'#8a65b4':'#7a57a5')
 babyMuscles(-39.8,y0(1.2),21.45,1.0)
 ctx.beam([-39.78,y0(1.66),22.3],[-39.78,y0(1.66),24.6],.014,'#e8ae48');ctx.beam([-39.78,y0(.98),22.3],[-39.78,y0(.98),24.6],.014,'#e8ae48')
 for(const [dz,dy] of [[22.65,1.35],[23.42,1.35],[24.2,1.35],[22.65,.68],[23.42,.68],[24.2,.68]])babyMuscles(-39.78,y0(dy),dz,.47)
 put('box',-39.72,y0(.28),23.42,.34,.05,2.2,'#e7a6b8');for(let i=0;i<8;i++)put('post',-39.7,y0(.4),22.5+i*.265,.1,.3,.1,['#ffd98c','#8fd6d0','#f2b8d8','#9fb4f0'][i%4],0,0,PI/2)
 for(const [z,y,r] of [[22.5,2.02,.24],[22.95,2.14,.32],[23.45,2.18,.36],[23.95,2.12,.31],[24.38,2.02,.23]])put('stone',-39.79,y0(y),z,.09,r*1.9,r*2.1,'#efe0f2')
 for(let i=0;i<13;i++)put('box',-39.71,y0(1.87+.02*(i%2)),22.42+i*.17,.015,.015,.09,'#c07ab0',.2)
 ctx.sign('Baby section',-39.69,y0(2.04),23.45,1.55,.24,'#efe0f2',PI/2,'#5a2f6a')
 pool(-39.0,y0(.03),22.6,1.6,2.2,'255,200,130')
 pool(-39.8,y0(1.2),22.6,1.8,1.4,'255,220,150',PI/2)
 glow(-38.9,y0(2.0),22.6,5,5.5)
}
// ---- Products 312 and 314: Nibbin soft rubber dishware ----------------------------------------------------------------------
// imgB45 (Local Astra's B5 master, Products 312-314): remodelled to the feeding set in the box art. One big green deep-scoop bowl with the asymmetrical
// rim (high on the left, scooping low to the right, opening toward the shopper) on a wide suction foot with a pull tab, and three nested bowls in
// salmon, purple and yellow stepping up out of each other, with a salmon scoop spoon in front. Soft rubber, solid colour inside and out (the inside only a
// shade deeper), thick rounded lips. Dishware, not a toy. The header wordmark is spaced and coloured after the #312 lettering.
const qx=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a)
const qz=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a)
const deeper=c=>new T.Color(c).multiplyScalar(.8)
// A bowl is an upturned hemisphere (the dome flipped over) in two shells. (x, z) is the centre of its rim and yr the height of that centre; tilt is an extra
// rotation (applied after the flip) that leans the opening. The lip is a soft torus on the rim, in the outer colour.
function bowl(x,yr,z,r,col,deep=.85,tilt=null){
 const flip=qx(PI),q=tilt?tilt.clone().multiply(flip):flip,ql=tilt?tilt.clone().multiply(qx(PI/2)):qx(PI/2)
 put('dome',x,yr,z,r,r*deep,r,col,q,0,0)
 put('dome',x,yr+.004,z,r*.94,r*deep*.94,r*.94,deeper(col),q,0,0)
 put('band',x,yr,z,r*.985,r*.985,r*.985,col,ql,0,0)
}
export function nibbin(){
 const px=-37.4, pz=19.5
 put('box',px,y0(.17),pz,2.4,.34,1.5,NP)                                    // purple plinth
 put('box',px,y0(.36),pz,2.2,.04,1.3,'#a98ae0')
 const T0=y0(.38)
 // The hero scoop bowl, left. Rim radius .37, depth .98 of it, leaning left-high (rz -.22) and toward the cart (rx +.24).
 {
  const hx=px-.55, hz=pz+.05, r=.37, deep=.98, bottom=T0+.075
  const tilt=qz(-.22).multiply(qx(.24))
  const off=new T.Vector3(0,r*deep,0).applyQuaternion(tilt)                  // from the bowl's lowest point up to the centre of its rim
  bowl(hx+off.x,bottom+off.y,hz-off.z,r,NG,deep,tilt)
  // suction foot: a wide thin disc, a short neck, and a pull tab at the front left edge
  put('post',hx,T0+.012,hz,.3,.024,.3,'#27826d')
  put('post',hx,T0+.05,hz,.16,.055,.16,NG)
  put('box',hx-.2,T0+.012,hz-.26,.09,.022,.06,NG,0,-.55,0)
 }
 // The nested trio, right: each bowl steps up out of the one below. Salmon outermost, purple inside it, yellow inside that.
 {
  const tx=px+.55, tz=pz+.05
  bowl(tx,T0+.27,tz,.31,NS,.88)
  bowl(tx,T0+.35,tz+.015,.245,NP,.88)
  bowl(tx,T0+.42,tz+.03,.185,NY,.88)
 }
 // The scoop spoon in front, salmon: a rounded bowl on a flat soft handle.
 {
  const sx=px-.15, sz=pz-.4
  blob(sx,T0+.026,sz,.1,.024,.125,NS)
  blob(sx,T0+.04,sz,.074,.014,.098,deeper(NS))
  blob(sx+.3,T0+.022,sz,.27,.018,.05,NS)
  blob(sx+.56,T0+.022,sz,.06,.018,.06,NS)
 }
 // Header: the Nibbin wordmark facing south, to the doorway. Chunky rounded letters in the #312 colours, set tight so neighbours nearly touch, on cream
 // with the box art's blue and salmon corner blobs and a small stack of three bowls before the N.
 wordmark(px,y0(1.48),pz-.7,1.6,.4)
 ctx.beam([px-.7,y0(.4),pz-.7],[px-.7,y0(1.28),pz-.7],.02,NY);ctx.beam([px+.7,y0(.4),pz-.7],[px+.7,y0(1.28),pz-.7],.02,NS)
 pool(px,y0(.03),pz,2.0,1.6,'255,205,130')
 glow(px,y0(1.2),pz,4,4.5)
}
function wordmark(x,y,z,w,h){
 const cw=1024,ch=Math.round(cw*h/w),cv=document.createElement('canvas');cv.width=cw;cv.height=ch
 const a=cv.getContext('2d')
 a.fillStyle=NC;a.fillRect(0,0,cw,ch)
 a.fillStyle='#4a86d6';a.beginPath();a.ellipse(0,0,cw*.2,ch*.52,0,0,PI/2);a.lineTo(0,0);a.fill()
 a.fillStyle=NS;a.beginPath();a.ellipse(cw,0,cw*.17,ch*.5,0,PI/2,PI);a.lineTo(cw,0);a.fill()
 a.lineWidth=ch*.03;a.strokeStyle='#2e9b82';a.strokeRect(ch*.03,ch*.03,cw-ch*.06,ch-ch*.06)
 // bowl-stack mark: cream, salmon and green pills
 const bx=cw*.075,by=ch*.62
 for(const [c,k] of [[NG,0],[NS,1],[NC,2]]){a.fillStyle=c;a.strokeStyle='#3a2a4a';a.lineWidth=5;a.beginPath();a.ellipse(bx,by-k*ch*.1,cw*.05-k*4,ch*.07,0,0,PI*2);a.fill();a.stroke()}
 const word=[['N',NY],['i',NS],['b',NG],['b','#4a86d6'],['i',NP],['n','#8fd6b5']]
 const size=ch*.88
 a.font=`900 ${size}px "Arial Rounded MT Bold","Trebuchet MS",Arial,sans-serif`;a.textBaseline='alphabetic';a.lineJoin='round'
 const track=-size*.045,ws=word.map(([c])=>a.measureText(c).width)
 const total=ws.reduce((p,v)=>p+v,0)+track*(word.length-1)
 let px=cw*.57-total/2
 for(let i=0;i<word.length;i++){
  a.lineWidth=size*.07;a.strokeStyle='#3a2a4a';a.strokeText(word[i][0],px,ch*.8)
  a.fillStyle=word[i][1];a.fillText(word[i][0],px,ch*.8);px+=ws[i]+track
 }
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}))
 m.position.copy(V(x,y,z));add('cloud2',m)
}
// ---- Products 303: Fuzzy Theory plush --------------------------------------------------------------------------------------------
// The creature only: a patchwork plush with an orange knit cap, cream face with star eyes, teal and pink ears, a green and a blue arm,
// a big purple belly, a blue leg and an orange leg. 0.9 m tall on a lilac felt perch, facing south.
export function fuzzy(px,pz,fabric){
 put('post',px,y0(.16),pz,.82,.32,.82,'#c9b8ee')
 put('post',px,y0(.34),pz,.7,.04,.7,'#e2d6f7')
 const b=y0(.36)
 blob(px-.2,b+.14,pz,.17,.2,.18,'#2a46c0');blob(px+.2,b+.14,pz,.17,.2,.18,'#f2702a')      // legs
 blob(px,b+.42,pz,.34,.32,.28,'#e2d6f7')
 blob(px-.18,b+.45,pz,.17,.28,.26,'#8cc43c');blob(px+.2,b+.45,pz,.17,.28,.26,'#7fb2f0')    // green and blue halves
 blob(px,b+.38,pz-.17,.24,.22,.14,'#6f2cc0')                                              // purple belly
 blob(px-.38,b+.43,pz-.05,.1,.2,.11,'#8cc43c');blob(px+.38,b+.43,pz-.05,.1,.2,.11,'#7fb2f0')
 blob(px,b+.78,pz,.27,.24,.23,'#fff2d8')                                                  // cream face
 blob(px,b+.92,pz+.01,.28,.14,.23,'#f2702a')                                              // knit cap
 for(const i of [-1,0,1])blob(px+i*.1,b+.84,pz-.2,.07,.045,.03,'#f2702a')
 blob(px-.2,b+1.04,pz+.02,.09,.2,.07,'#1e8e9c');blob(px+.2,b+1.0,pz+.02,.09,.19,.07,'#f58fb4')  // teal and pink ears
 for(const [ex,c] of [[-.1,'#a8d84a'],[.1,'#f58fb4']]){
    blob(px+ex,b+.78,pz-.22,.065,.07,.03,'#101018');blob(px+ex,b+.79,pz-.245,.024,.03,.012,c,true)
 }
 if(fabric){
    const {cord,hem,bead}=fabric
    // Chunky knit-cap pom-pom, cuff stitch trim, patchwork belly piping & rosy cheeks.
    bead([px,.36+1.06,pz+.01],.075,.07,.075,'#ff9a42',8)
    hem(along(10,t=>[px-.22+t*.44,.36+.86,pz-.225]),[0,.014,0],'#ffd89c')
    const belly=along(14,t=>{
       const a=t*tau, ca=cos(a), sa=sin(a)
       return [px+.21*ca,.36+.38+.19*sa,pz-.17-.146*Math.sqrt(Math.max(.04,1-.77*ca*ca-.75*sa*sa))]
    })
    cord(belly,.008,'#ffdc9c',4)
    for(const s of [-1,1])bead([px+s*.17,.36+.72,pz-.21],.032,.022,.018,'#ff8ca0',6)
 }
 loop([[px-.07,b+.68,pz-.22],[px,b+.655,pz-.23],[px+.07,b+.68,pz-.22]],.008,'#401a30',false)
 ctx.sign('Fuzzy Theory',px,y0(1.45),pz-.35,1.1,.26,'#f1e6ff',0,'#4a2e8a')
 pool(px,y0(.03),pz,1.2,1.1,'255,205,140')
 glow(px,y0(1.4),pz-.4,3,4)
}
