// The checkout lanes with their lit numbers.
import {ctx} from '../../core/scene-context.mjs'
import {ink,ivory,jewel} from './shared.mjs'

// Star Post lane beacons use the same seven bars at both ends. Geometry keeps
// single digits full width and the tenth lane readable from either approach.
const digits=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
function laneNumber(x,y,z,tag,trim){
 const {box,put}=ctx
 box(x,y,z,.674,.638,.142,ink)
 for(const s of [-1,1]){
   box(x+s*.324,y,z,.043,.56,.166,trim)
   box(x,y+s*.299,z,.643,.039,.161,trim)
   Array.from(tag).forEach((digit,k)=>{
      const cx=x+s*(k-(tag.length-1)/2)*.25
      for(const bar of digits[digit]){
         const h='agd'.indexOf(bar)
         if(h>=0)box(cx,y+.193*(1-h),z-s*.077,.19,.039,.014,ivory,0,0,0,true)
         else box(cx+s*('bc'.includes(bar)?.089:-.089),y+('bf'.includes(bar)?.096:-.096),z-s*.077,.039,.177,.014,ivory,0,0,0,true)
      }
   })
 }
 put('round',x,y+.399,z,.084,.084,.084,trim,0,0,0,true)
}
export function checkout([x,z,w,d],y,h,tag,body,trim){
 const {pad,box,beam}=ctx, u=x+w/2,v=z+d/2
 pad([x,z,w,.18],y,h,body)
 pad([x,z+d-.18,w,.18],y,h,body)
 pad([x,z+.18,w,d-.36],y,.32,body)
 pad([x,z+.18,w,d-.36],y+h-.16,.16,body)
 box(u,y+.595,v,.09,.56,d-.36,ink)
 // Recess the five original impulse blocks into each till. They remain
 // abstract facings, separate from the stock manifest on the adjacent runs.
 for(let j=0;j<5;j++){
    const t=v+(j-2)*.51, c=jewel[(j+Number(tag))%jewel.length]
    box(u,y+.596,t,.636,.49,.443,c)
    for(const s of [-1,1]){
       box(u+s*.321,y+.663,t,.012,.072,.396,ivory)
       box(u+s*.321,y+.521,t,.012,.089,.244,ink)
    }
 }
 for(const s of [-1,1])box(u+s*.32,y+.36,v,.051,.082,d-.36,trim)
 // Dark scan bed, amber rollers and the receipt slot face the arriving cart.
 box(u,y+h+.07,v,.555,.024,d-.16,ink)
 for(let j=0;j<7;j++)box(u,y+h+.087,z+.22+j*.16,.488,.014,.113,'#46405a')
 box(u,y+h+.092,v+.461,.364,.02,.398,'#167b80')
 box(u,y+h+.104,v+.461,.324,.009,.026,'#8effe6',0,0,0,true)
 box(u,y+h+.19,v,.236,.218,.14,ink)
 box(u,y+h+.176,v+.076,.163,.025,.019,ivory)
 beam([u,y+h,v+.956],[u,y+2.58,v+.956],.048,ink)
 laneNumber(u,y+2.45,v+.956,tag==='8'?'6':tag,trim)   // till 8 now stands sixth
}
