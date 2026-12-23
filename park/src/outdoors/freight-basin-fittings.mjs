// Freight Basin: quay fittings (walls, piles, cleats, pallets, crane) and the dock crew figures.
import {QY,R,pick,ST,box,put,TIM,H,CORAL,WY,AMB,CREAM,INK,GOLD,BRONZE,SUN,beam,shade,PLUM,jewel,turn,tint,sculptTube,fire} from './freight-basin-kit.mjs'
import {badge} from './freight-basin-boats.mjs'
import {cos,sin} from '../core/scene-context.mjs'
import {reed} from './freight-basin-banks.mjs'

// ---------------------------------------------------------------- quay
export function wall(axis,f,u0,u1,wd,skip=[]){
 for(let c=0;c<5;c++){
   const yb=QY-1.24+c*.22, h=.22, off=.07*(4-c)
   for(let u=u0;u<u1-.01;){
     const L=Math.min(u1-u,1.4+R()*2.5), mid=u+L/2
     if(!skip.some(([a,b])=>mid>a&&mid<b)){
       const col=c<1?'#2b3550':c<=2?'#2a6a6e':pick([ST[1],ST[2],ST[3],ST[2]]), fc=f+wd*off-wd*.6
       if(axis==='x')box(mid,yb+h/2,fc,L-.05,h-.02,1.2,col);else box(fc,yb+h/2,mid,1.2,h-.02,L-.05,col)
     }
     u+=L
   }
 }
 // dressed coping stones, a hand's width proud of the face
 for(let u=u0;u<u1-.01;){
   const L=Math.min(u1-u,1.9+R()*1.4), mid=u+L/2
   if(!skip.some(([a,b])=>mid>a&&mid<b)){
     if(axis==='x')box(mid,QY-.07,f-wd*.35,L-.04,.18,.9,ST[4]);else box(f-wd*.35,QY-.07,mid,.9,.18,L-.04,ST[4])
   }
   u+=L
 }
}
export function piles(axis,f,u0,u1,wd,skip=[]){
 for(let u=u0+1.5;u<u1;u+=3){
   if(skip.some(([a,b])=>u>a&&u<b))continue
   const p=f+wd*.3, x=axis==='x'?u:p, z=axis==='x'?p:u
   put('post',x,-.35,z,.17,1.9,.17,TIM[H(u/3,2)])
   put('dome',x,.6,z,.2,.12,.2,H(u/3)===0?CORAL:TIM[3])
 }
 // waling rail at the waterline, scuffed and wet, kept clear of skipped openings like the slipway
 let segs=[[u0,u1]]
 for(const [a,b] of skip)segs=segs.flatMap(([s,e])=>b<=s||a>=e?[[s,e]]:[...(s<a?[[s,a]]:[]),...(b<e?[[b,e]]:[])])
 for(const [s,e] of segs){
   if(e-s<.2)continue
   if(axis==='x')box((s+e)/2,WY+.22,f+wd*.38,e-s,.16,.14,TIM[0]);else box(f+wd*.38,WY+.22,(s+e)/2,.14,.16,e-s,TIM[0])
 }
}
export function bollard(x,z,col=CORAL){
 put('post',x,QY+.3,z,.26,.6,.26,'#3b3358');put('post',x,QY+.62,z,.38,.12,.38,col)
 put('dome',x,QY+.66,z,.3,.2,.3,col)
}
export function cleat(x,y,z,ry=0){ // compact marine horn cleat seated flush on deck
 box(x,y+.02,z,.24,.04,.14,'#2b3048',0,ry)
 box(x,y+.065,z,.14,.06,.08,'#3b3358',0,ry)
 box(x,y+.105,z,.40,.045,.09,AMB,0,ry)
}
export function rope(x,z,r=.5,c=CREAM){ // a coil of mooring line on the deck
 for(let i=0;i<3;i++)put('band',x,QY+.04+i*.045,z,r-i*.04,r-i*.04,3.4,c,Math.PI/2)
}
export function parcel(x,y,z,w,h,d,colour){
 box(x,y+h*.5,z,w,h,d,colour)
 box(x,y+h*.8,z,w+.025,.048,d+.025,INK)
 box(x,y+h*.91,z,w+.036,h*.18,d+.036,colour)
 for(const s of [-1,1]){
   box(x+s*w*.365,y+h*.5,z,.077,h+.035,d+.046,GOLD)
   box(x,y+h*.5,z+s*d*.361,w+.045,h+.032,.067,BRONZE)
   box(x+w*.5+.023,y+h*.77,z+s*d*.36,.048,.126,.115,SUN)
 }
 box(x,y+h+.046,z,.11,.09,.264,INK)
 badge((u,v,t)=>[u,v,t],x+w*.5+.02,y+h*.44,z,Math.min(h*.43,d*.28))
}
export function pallet(x,y,z,cols,rot=0,n=2){
 const w=n===3?1.68:1.25
 for(const s of [-.38,0,.38])box(x+w*s,y+.066,z,.126,.125,1.06,BRONZE)
 for(let i=0;i<6;i++)box(x,y+.144,z+(i-2.5)*.18,w,.066,.156,i%2?TIM[3]:TIM[2])
 parcel(x,y+.185,z,w-.14,.48,.93,cols[0])
 parcel(x+.04,y+.702,z,w-.39,.34,.74,cols[1])
}
// Fin-crested port crew. Local u is forward, v is across the shoulders.
export function crew(x,y,z,a,role,scale=1){
 const courier=role==='courier',marshal=role==='marshal',steward=role==='steward',s=scale
 const at=(u,h,v)=>[x+s*(cos(a)*u-sin(a)*v),y+s*h,z+s*(sin(a)*u+cos(a)*v)]
 const dot=(kind,u,h,v,w,b,d,c,rz=0,lit=false)=>put(kind,...at(u,h,v),w*s,b*s,d*s,c,0,a,rz,lit)
 const rod=(p,q,w,c,lit=false)=>beam(at(...p),at(...q),w*s,c,lit)
 const skin=courier?'#58d8ff':marshal?'#df84e8':'#e2a6f2'
 const fin=courier?'#2556c4':marshal?'#9c38b8':'#ff7fb8'
 const coat=courier?'#7e244c':marshal?'#ff7414':'#f3e0c2'
 if(!courier)shade(x,y+.004,z,.36*s,.32*s)
 for(const d of [-1,1]){
   const u=d*(courier?.175:.073),h=courier&&d<0?.075:0
   rod([0,.47,d*.112],[u,h+.095,d*.139],.088,INK)
   dot('post',u*.75,h+.19,d*.136,.098,.055,.098,GOLD)
   dot('round',u+.045,h+.072,d*.14,.16,.092,.106,INK)
   const elbow=[courier?-d*.11:.066,.685,d*.308]
   const hand=courier?[d*.215,.515,d*.325]:marshal?[.25,.98+d*.11,d*.48]:[.31,.92+d*.18,d*.49]
   rod([0,.826,d*.19],elbow,.084,coat)
   rod(elbow,hand,.068,courier?skin:steward?coat:PLUM)
   dot('stone',...hand,.098,.104,.092,skin)
   if(marshal){
     const end=[.41,hand[1]+.44,d*.62]
     rod(hand,end,.038,'#d0ff4e',true)
     rod(hand,[.31,hand[1]+.13,d*.52],.056,INK)
     jewel(...at(...end),.065*s,.085*s,'#f4ff9c',true)
   }
 }
 turn(x,y,z,[[.30*s,0,INK],[.30*s,.292*s,INK],[.37*s,.292*s,GOLD],[.42*s,.278*s,coat],[.84*s,.196*s,coat],[.92*s,.138*s,steward?GOLD:PLUM]],10)
 dot('round',0,.885,0,.256,.108,.272,courier?'#b82452':steward?GOLD:PLUM)
 dot('round',.034,1.14,0,.314,.318,.324,skin)
 for(const d of [-1,1]){
   dot('round',.218,1.158,d*.225,.089,.125,.064,INK)
   dot('stone',.252,1.216,d*.26,.028,.033,.025,CREAM,0,true)
   dot('stone',.212,1.03,d*.21,.064,.022,.032,'#ff95a2')
 }
 if(steward){
   // Friendly twin swept axolotl ear-frills and a third bright brow eye for the hatch steward.
   dot('round',.27,1.26,0,.052,.058,.045,INK)
   dot('stone',.295,1.275,0,.018,.02,.018,CREAM,0,true)
   for(const d of [-1,1])for(let k=0;k<3;k++){
     const ey=1.08+k*.105
     tint([at(.02,ey,d*.28),at(-.08,ey+.05,d*.50),at(-.14,ey-.03,d*.46),at(.0,ey-.05,d*.28)],[skin,fin,'#ffc4df',skin])
   }
   dot('round',.04,1.435,0,.24,.082,.265,CORAL)
   dot('stone',.21,1.395,0,.13,.032,.21,GOLD)
 }else{
   for(let j=0;j<3;j++){
     const v=(j-1)*.162,dy=j===1?.155:0
     const l=at(-.09,1.33+dy,v-.1),r=at(-.09,1.33+dy,v+.1),m=at(-.405,1.32+dy,v),t=at(-.665+Math.abs(v)*.78,1.105+dy,v*1.55),b=at(-.16,1.085,v)
     for(const side of [l,r]){
       tint([side,m,t,b],[skin,skin,fin,fin])
       tint([side,m,at(.11,1.325,v)],[skin,fin,CREAM])
     }
   }
 }
 if(courier){
   // Cross-body strap, saffron leather satchel with beveled flap & buckle, and fluttering gold-trimmed cape.
   rod([-.16,.89,-.15],[-.277,.58,.152],.032,SUN)
   dot('box',-.26,.525,.052,.175,.32,.42,'#e8781b')
   dot('box',-.294,.622,.052,.148,.182,.448,GOLD)
   dot('box',-.36,.535,.052,.042,.085,.09,SUN)
   badge(at,-.375,.60,.052,.145,CREAM)
   tint([at(-.15,.91,.15),at(-.54,.54,.23),at(-.68,.335,.13),at(-.29,.395,-.09)],['#b02b58','#8c204b','#d43d67','#6c1a40'])
   tint([at(-.15,.91,-.15),at(-.50,.56,-.20),at(-.62,.37,-.12),at(-.28,.405,.04)],['#9a2450','#751b42','#b8325b','#5b1636'])
   tint([at(-.68,.335,.13),at(-.62,.37,-.12),at(-.57,.42,-.10),at(-.63,.385,.12)],[GOLD,SUN,GOLD,BRONZE])
   dot('round',-.15,.89,.13,.065,.065,.065,GOLD)
   dot('round',-.15,.89,-.13,.065,.065,.065,GOLD)
 }else if(marshal){
   for(const d of [-1,1])rod([-.156,.82,d*.125],[-.255,.49,d*.048],.028,SUN,true)
   dot('box',.19,.62,0,.09,.07,.16,GOLD)
 }
}
export function lamp(x,z,ry){
 const dx=ry?-1:0,dz=ry?0:1,u=x+dx*1.08,w=z+dz*1.08
 shade(x,.012,z,.29,.29,'#312145')
 turn(x,0,z,[[-.05,.24,INK],[.12,.22,BRONZE],[.18,.20,GOLD],[.46,.18,PLUM],[.54,.145,GOLD],[.60,.095,BRONZE],[2.35,.092,PLUM],[2.42,.125,GOLD],[2.48,.088,BRONZE],[4.16,.086,INK],[4.32,.135,PLUM],[4.42,0,GOLD]],8)
 beam([x,4.24,z],[u,4.58,w],.075,PLUM)
 beam([x,3.88,z],[x+dx*.56,4.38,z+dz*.56],.038,BRONZE)
 sculptTube([[x+dx*.14,3.72,z+dz*.14],[x+dx*.42,4.08,z+dz*.42],[x+dx*.74,4.42,z+dz*.74]],.026,GOLD,5,true)
 // Bright frosted warm honey-amber globe + wide scalloped plum-and-coral hood with gold rim.
 turn(u,4.39,w,[[-.265,0,GOLD],[-.22,.135,'#ffd85a'],[-.10,.255,'#fff4a3'],[.10,.272,'#fffce0']],10,fire)
 turn(u,4.39,w,[[.085,0,BRONZE],[.085,.425,GOLD],[.125,.44,BRONZE],[.28,.275,PLUM],[.34,.095,'#ff6d85'],[.44,0,GOLD]],10)
}
export function planter(x,z){
 box(x,QY*.5+.2,z,3.4,.75,1.2,ST[2]);box(x,QY*.5+.62,z,3.5,.12,1.3,ST[4])
 box(x,QY*.5+.54,z,3.26,.08,1.06,'#3a2e38')
 for(let i=0;i<16;i++){
   const px=x+(R()-.5)*2.84, pz=z+(R()-.5)*.82, h=.8+R()*1.4
   reed(px,pz,h,H(x),QY*.5+.52,.35)
 }
}
export function crane(x,z){ // compact wharf davit at the west cargo bay, kept clear of the lighthouse sightline
 put('flute',x,QY+.42,z,.78,.88,.78,'#3b3358');beam([x,QY-.05,z],[x,5.2,z],.26,CORAL);put('dome',x,5.2,z,.46,.36,.46,CREAM)
 const tx=x+2.8, ty=5.9, tz=z+3.2
 beam([x,4.5,z],[tx,ty,tz],.15,CREAM);beam([x-.15,5.0,z],[tx,ty,tz],.09,TIM[3])
 beam([tx,ty,tz],[tx,2.9,tz],.03,'#241d38');put('band',tx,2.8,tz,.28,.28,2,AMB,Math.PI/2,0,0,true)
 put('stone',tx,2.65,tz,.18,.18,.18,CORAL)
 for(let i=-1;i<=1;i+=2)beam([x+i*.7,QY-.05,z+.25],[x+.05,4.7,z],.07,TIM[2])
}
