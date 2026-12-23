// The table-size Tidekeeper on her island in the Little Lagoon.
import {WLO,IX,IZ,TEAL,GOLD,CORAL,MINT,INDIGO,PLUM,PEARL,PEACH,PINK,AMBER} from './little-lagoon-layout.mjs'
import {sin,cos} from '../../core/scene-context.mjs'

export function buildTidekeeperIsland({put,beam,box,tube}){

 // =====================================================================================================================
 // Tidekeeper island (layered beach collar, dry-sand headland, stepped moss tiers & faceted quartz/coral shore rocks)
 // =====================================================================================================================
 const top=WLO+.14
 put('round',IX,WLO-.012,IZ,.73,.16,.60,'#c9b183',0,.4,0)                          // wet-sand tidal beach collar
 put('round',IX,WLO+.018,IZ,.66,.22,.54,'#f4e5bc',0,.4,0)                          // warm dry-sand beach tier
 put('round',IX+.01,WLO+.072,IZ,.52,.13,.43,'#6cc978',0,.28,0)                     // lower emerald headland shelf
 put('round',IX+.02,WLO+.102,IZ,.40,.095,.33,'#b3ec8d',0,.18,0)                    // sunlit upper moss terrace
 put('stone',IX-.30,WLO+.052,IZ+.12,.14,.10,.12,'#eea9a0',0,.5,0)                  // NW pink shore rock (hugs N06b collar)
 put('stone',IX-.23,WLO+.075,IZ+.16,.075,.065,.07,'#f7d0c4',0,1.1,0)               // secondary rose quartz pebble
 put('stone',IX+.29,WLO+.042,IZ-.14,.12,.085,.10,TEAL,0,1.2,0)                     // SE teal shore rock (hugs N06b collar)
 put('stone',IX+.22,WLO+.062,IZ-.19,.07,.055,.065,'#64ded0',0,.4,0)                // secondary aqua pebble
 put('stone',IX+.12,WLO+.045,IZ+.25,.10,.07,.08,'#e9b8a8',0,2.2,0)
 put('stone',IX-.11,WLO+.065,IZ-.22,.085,.055,.07,'#d8a4e8',0,.8,0)                // tiny amethyst beach cobble
 // tiny alien reeds (model plant helper is far too big, so these are hand-set)
 for(const [dx,dz,h,c] of [[-.22,-.16,.14,'#3c9e74'],[-.17,-.2,.10,'#aace60'],[.30,.1,.12,'#3c9e74'],[.25,.2,.08,'#75d9b4']]){
   beam([IX+dx,top-.02,IZ+dz],[IX+dx*1.15,top-.02+h,IZ+dz],.008,c)
   put('seed',IX+dx*1.15,top-.02+h,IZ+dz,.044,.044,.044,GOLD,0,0,0,true)
 }
 // coral shrub beside the figure
 for(const [dx,dy,c] of [[-.18,.16,CORAL],[-.15,.12,CORAL],[-.22,.10,'#ffa6b0']]){
   beam([IX-.14,top-.01,IZ+.04],[IX+dx-.02,top+dy,IZ+.04+dx*.3],.008,c)
   put('seed',IX+dx-.02,top+dy,IZ+.04+dx*.3,.024,.024,.024,'#ffd2d9',0,0,0,true)
 }

 // Tidekeeper is drawn at table scale, then enlarged by K about the island centre so he reads from the Sluice exit
 const K=1.35, qx=x=>IX+(x-IX)*K, qy=y=>top+(y-top)*K, qz=z=>IZ+(z-IZ)*K, qp=p=>[qx(p[0]),qy(p[1]),qz(p[2])]
 const sput=(k,x,y,z,w,h,d,...r)=>put(k,qx(x),qy(y),qz(z),w*K,h*K,d*K,...r)
 const sbox=(x,y,z,w,h,d,...r)=>box(qx(x),qy(y),qz(z),w*K,h*K,d*K,...r)
 const sbeam=(a,b,r,...q)=>beam(qp(a),qp(b),r*K,...q)
 const stube=(pts,r,...q)=>tube(pts.map(qp),r*K,...q)
 // --- the Tidekeeper: dome head, two gold eyes, water-twist body, leaf fins, coral crown, pink boat on the palm
 const bodyY=top+.02
 for(let i=0;i<6;i++){                       // spiral stack of translucent-teal lobes with crisp shadow collar separation
   const t=i/5, r=.095*(1-.55*t), y=bodyY+.03+i*.06, ox=sin(i*1.3)*.028, oz=cos(i*1.3)*.02
   sput('round',IX+ox,y-.018,IZ+oz,r*1.85,.034,r*1.85,'#167d85')
   sput('round',IX+ox,y,IZ+oz,r*2.15,.074,r*2.15,i%2?MINT:TEAL)
 }
 const hy=bodyY+.43
 sput('round',IX,hy,IZ,.27,.23,.24,INDIGO)                                       // dome head
 sput('round',IX,hy+.065,IZ+.012,.17,.10,.15,'#4658cf')                          // lighter crown facet
 for(const s of [-1,1]){
   sput('seed',IX+s*.062,hy+.004,IZ-.09,.088,.098,.045,GOLD,0,0,0,true)          // gold eyes
   sput('seed',IX+s*.058,hy+.004,IZ-.112,.032,.072,.02,PLUM)                     // slit pupils
   sput('seed',IX+s*.048,hy+.032,IZ-.119,.020,.020,.012,PEARL,0,0,0,true)        // crisp eye glints
   // leaf fins fan out behind each side of the head
   for(let k=0;k<3;k++)sput('tri',IX+s*(.11+k*.03),hy-.02+k*.035,IZ+.05+k*.012,.05+k*.01,.20-k*.03,.012,k%2?MINT:TEAL,0,s*(.5+k*.2),-s*(.75+k*.28))
 }
 sbox(IX,hy-.075,IZ-.098,.045,.011,.012,CORAL)                                   // smile
 // coral crown
 for(const [dx,dz,tx,tz] of [[-.04,0,-.09,.03],[.035,.01,.09,.01],[0,.03,0,.1]]){
   sbeam([IX+dx,hy+.09,IZ+dz],[IX+tx,hy+.20,IZ+tz],.011,CORAL)
   sput('seed',IX+tx,hy+.205,IZ+tz,.044,.044,.044,PEACH,0,0,0,true)
 }
 // the reaching arm and the pink sixth boat on the palm, held out toward the Sluice exit side
 const hx=IX+.30, hz=IZ-.18, hh=bodyY+.30
 stube([[IX+.05,bodyY+.2,IZ-.02],[IX+.17,bodyY+.30,IZ-.1],[hx,hh,hz]],.016,TEAL,false,true)
 sput('round',hx,hh,hz,.05,.025,.04,MINT)                                       // hand
 sput('round',hx,hh+.03,hz,.17,.04,.085,PINK,0,.3,0)                           // pink sixth boat (hull)
 sput('round',hx,hh+.045,hz,.11,.03,.055,'#ffd9e6',0,.3,0)                      // cup
 sput('tri',hx,hh+.058,hz,.114,.125,.012,PINK,0,.3)
 sput('seed',hx,hh+.18,hz,.032,.032,.032,AMBER,0,0,0,true)                      // seed lantern
 // the little floating orchard held above the head by three water jets
 const dy=hy+.34
 for(const [dx,dz] of [[-.05,.0],[.05,.02],[.0,-.05]])sbeam([IX+dx*.4,hy+.10,IZ+dz*.4],[IX+dx*1.6,dy-.02,IZ+dz*1.6],.005,'#bff6ff',true)
 sput('flute',IX,dy,IZ,.30,.045,.28,PLUM,0,.3,0)
 sput('flute',IX,dy+.026,IZ,.28,.014,.26,'#6edc8a',0,.3,0)
 for(const [dx,dz,c] of [[-.07,.02,PEARL],[.05,-.03,'#ffe0b3'],[.08,.06,PEARL]]){
   sbox(IX+dx,dy+.058,IZ+dz,.045,.04,.045,c)
   sput('tri',IX+dx,dy+.078,IZ+dz,.062,.035,.062,CORAL,0,.3)
   sput('seed',IX+dx,dy+.052,IZ+dz-.024,.02,.02,.01,GOLD,0,0,0,true)
 }
 sput('seed',IX-.06,dy+.12,IZ-.04,.03,.045,.03,MINT,0,0,0,true)                 // tiny tree glow
 sbeam([IX-.06,dy+.04,IZ-.04],[IX-.06,dy+.10,IZ-.04],.006,'#604457')
 for(const [dx,dy2,dz] of [[-.14,.05,-.16],[.19,.10,.06],[-.1,.2,.1],[.1,.26,-.08]])
   sput('seed',IX+dx,bodyY+dy2+.15,IZ+dz,.03,.04,.03,'#bff6ff',0,0,0,true)   // rising droplets
}
