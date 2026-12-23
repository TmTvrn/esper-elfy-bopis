// Small demonstrations, within the original play and machine footprints.
// These are static samples. No input bindings, stock counts or prices.
import {ctx,V,cos,sin} from '../core/scene-context.mjs'
import {placeModel} from '../people/sculpted-cast.mjs'
import gamepad from '../../../art-source/shelf-atlas/display-lab/scenery/gamepad.glb?url&inline'
import {tau} from '../core/math.mjs'
const ink='#231d40', plum='#572c6b', cream='#ffedca', teal='#2ccdc5', gold='#ffc45a', red='#ff4772'

// G1 / island-gamepad. Two Player's original paired climbers from Display Lab,
// each with one half of the heart. The two handsets share one sculpt and texture.
export function twoPlayer(x,y,z){
 const {group,box,put}=ctx
 const stage=group('fit0')
 box(x,y+.436,z+.27,3.83,.87,1.29,plum)
 box(x,y+.85,z-.155,3.94,.11,1.52,ink)
 box(x,y+1.33,z+.195,3.62,.94,.23,ink)
 for(const s of [-1,1]){
   const u=x+.874*s, c=s<0?red:teal
   box(u,y+.815,z-.91,1.72,.067,.043,c,0,0,0,true)
   box(u,y+1.34,z+.069,1.711,.826,.04,c,0,0,0,true)
   box(u,y+1.34,z+.045,1.647,.759,.024,s<0?'#292357':'#143461',0,0,0,true)
   for(let i=0;i<5;i++){
      const a=u+s*(.667-i*.326),h=y+1.015+.076*i
      box(a,h,z+.026,.254,.048,.024,c,0,0,0,true)
      if(i===1){
        box(a,h+.164,z+.019,.213,.181,.033,c,0,0,0,true)
        for(const d of [-1,1]){
          box(a+d*.067,h+.05,z+.023,.054,.06,.02,cream)
          box(a+d*.047,h+.168,z-.002,.036,.077,.02,ink)
        }
      }
   }
   for(let i=1;i<=3;i++)box(u-s*(.806-.039*i),y+1.312+.072*i,z+.022,.078*i,.073,.034,red,0,0,0,true)
   box(u-s*.644,y+1.602,z+.022,.163,.073,.034,red,0,0,0,true)
   // Directional speaker to the outside of each player.
   box(x+1.842*s,y+1.314,z+.119,.172,.79,.212,plum)
   for(let i=-2;i<=2;i++)box(x+1.842*s,y+1.304+i*.068,z+.008,.108,.028,.027,cream)
   put('post',u,y+.929,z-.477,.404,.047,.254,c)
   placeModel(stage,'gamepad',gamepad,V(u,y+.953,z-.477),[.764,.438,.425])
 }
 box(x,y+.626,z-.845,1.554,.36,.112,ink)
 ctx.sign('Two Player',x,y+.626,z-.906,1.48,.32,ink,0,cream)
 ctx.sign('Two Player',x,y+1.33,z+.316,2.19,.43,ink,Math.PI,cream)
}

// GX / set-board. The two wheels of the Sector 13 vault show the solution
// from lockworks-feature.js. Preserve the low rim and both approaches.
export function gameNight(x,y,z){
 const {box,put,beam,sign}=ctx
 for(const s of [-1,1]){
   box(x+s*1.287,y+.406,z,.15,.81,1.2,plum)
   box(x+s*1.287,y+.057,z,.23,.111,1.41,teal)
 }
 box(x,y+.812,z,2.96,.135,1.549,ink)
 box(x,y+.892,z,2.88,.045,1.485,'#2f7382')
 const t=x-.697
 put('post',t,y+.94,z,.507,.056,.485,plum)
 beam([t,y+.94,z],[t,y+1.56,z],.047,gold)
 for(const s of [-1,1]){
    for(let i=0;i<2;i++){
       const h=y+1.114+i*.22,a=t+s*(.452-.171*i),rise=.067*s*(i?-1:1)
       beam([t,h,z],[a,h+rise,z],.026,gold)
       beam([a,h+rise,z],[a,h+.12+rise,z],.023,gold)
       put('round',a,h+.086+rise,z,.097,.113,.099,i===0?teal:red)
    }
 }
 put('round',t,y+1.535,z,.094,.06,.091,gold)
 const bx=x+.674
 box(bx,y+.96,z,1.18,.092,1.27,plum)
 for(const s of [-1,1]){
   const side=z+s*.246
   box(bx,y+1.243,side,1.04,.478,.492,ink)
   box(bx,y+1.49,side,1.09,.058,.508,'#ff8b12')
   for(const k of [-1,1]){
      const u=bx+k*.238
      put('post',u,y+1.238,z+s*.52,.197,.086,.197,gold,Math.PI/2)
      put('post',u,y+1.238,z+s*.572,.159,.029,.159,plum,Math.PI/2)
      for(let i=0;i<10;i++){
         const a=tau*i/10
         box(u+.18*sin(a),y+1.238+.18*cos(a),z+s*.566,.012,.022,.012,ink,0,0,-a)
      }
      const digit=k===s?'1':'3'
      box(u-.033*s,y+1.238,z+s*.596,.023,.176,.018,cream,0,0,0,true)
      if(digit==='3')for(const j of [-1,0,1])
         box(u,y+1.238+j*.078,z+s*.596,.103,.02,.018,cream,0,0,0,true)
      else box(u-.014*s,y+1.309,z+s*.596,.06,.026,.018,cream,0,0,0,true)
   }
    const h=y+.794,v=z+.784*s
    sign('Balance Tree',t,h,v,1.13,.2,ink,s<0?0:Math.PI,gold)
    sign('Sector 13',bx,h,v,1.11,.2,ink,s<0?0:Math.PI,'#ffaad3')
 }
}

// S6 / soft course. Follow the tracks through a padded tunnel, or use the
// parallel lane of alternating stepping pads. Keep the whole sample on its mat.
export function tumbleYard(x,y,z){
 const {box,put}=ctx
 box(x,y+.059,z,3.967,.118,3.475,plum)
 box(x,y+.127,z,3.876,.036,3.38,'#82caba')
 const u=x-.708
 for(let j=0;j<4;j++){
   const v=z-.574+j*.384, c=[red,'#ff925c',gold,teal][j]
   for(const s of [-1,1])box(u+s*.754,y+.399,v,.262,.506,.368,c)
   // Separate rolled foam blocks leave the middle hollow on both sides.
   for(let i=0;i<9;i++){
     const a=(i+.5)*Math.PI/9
     box(u+.754*cos(a),y+.648+.69*sin(a),v,.268,.258,.368,c,0,0,a)
   }
 }
 for(let i=0;i<5;i++){
   const a=x+1.04+.224*cos(Math.PI*i),v=z-1.241+i*.622,h=[.11,.196,.26,.196,.11][i]
   put('post',a,y+.145+h/2,v,.343,h,.294,[gold,red,plum,teal,gold][i])
   for(let j=0;j<3;j++)put('round',a+.123*cos(tau*j/3),y+.145+h,v+.123*sin(tau*j/3),.051,.014,.062,cream)
 }
 for(const s of [-1,1])for(let i=0;i<3;i++){
    put('round',u+(i%2?.144:-.136),y+.151,z+s*(.891+.286*i),.086,.015,.12,cream)
 }
}
