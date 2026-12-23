// Two uniformed dock workers and a marshalling spotter in the receiving bay.
import {addScaled} from '../../core/points.mjs'
import {cos,sin} from '../../core/scene-context.mjs'

export function buildDockHandlers({mint,cobalt,orange,shade,both,block,ink,navy,steel,bar,drum,gold,ring,join,cap,sun,mix,orb,cream,glowDisc,plum,lime,tri,rose,paper}){
 // ======================================================================================================
 // 3. TWO DISTINCT UNIFORMED ALIEN DOCK WORKERS + DISTANT MARSHALING SPOTTER
 //    Coral inspector (petal crest, cobalt coveralls, yellow X-harness, scanner pistol);
 //    Lanky jade unpacker (glowing mint antennae, teal vest, elbow gloves lifting toy locomotive);
 //    Lime spotter (saffron vest, twin glowing marshaling wands).
 // ======================================================================================================
 function handler(x,z,inspect,spotter=false){
   const skin=inspect?'#f05177':spotter?'#7ccc51':'#25bfae',shine=inspect?'#ffb989':mint,coat=inspect?cobalt:spotter?orange:'#0a8396'
   const h=inspect?1.69:spotter?1.76:1.85
   shade(x,z,.54,.46,.145)
   // Chunky boots with yellow trim & knee guards on coveralls.
   for(const s of both){
     const u=x+s*.128
     block(u,.216,z-.049,.2,.215,.325,ink,navy,.038)
     block(u,.12,z-.049,.212,.042,.335,'#35305a',steel)
     bar([u,.285,z],[u+s*.012,.784,z],.095,inspect?'#2554b5':'#3b467a')
     drum(u,.355,z,.118,.062,gold,1,6)
     if(inspect)block(u,.58,z-.082,.12,.14,.065,navy,steel,.02)
   }
   // Torso & hi-vis reflective belt + crisp X-pattern harness straps (front & back).
   const lo=ring(x,.687,z,inspect?.305:.275,.215,1,8),hi=ring(x-.045,1.335,z-.066,inspect?.248:.22,inspect?.184:.165,1,8)
   join(lo,hi,navy,coat);cap(hi,coat)
   drum(x,.875,z-.01,.305,.072,sun,1,8,.238)
   if(inspect){
     for(const s of both)block(x+s*.23,.85,z+.06,.11,.13,.09,navy,gold,.02) // yellow-trimmed tool pouches
   }
   for(const s of both){
     bar([x+s*.165,.9,z+.164],[x-.058-s*.165,1.335,z+.082],.03,gold,.042)
     bar([x+s*.15,.9,z-.16],[x-.05-s*.15,1.32,z-.17],.028,sun,.038)
     const goal=spotter?[x+.54*s,1.58+s*.125,z-.14]:inspect?(s<0?[-49.31,1.35,64.93]:[-49.18,1.35,64.86]):[-53.72+s*.19,1.67,64.48]
     const joint=spotter?[x+s*.35,1.12,z-.18]:inspect?[x-.08+s*.24,1.08,z-.28]:[x+s*.27,1.25,z-.52]
     bar([x-.046+s*.19,1.275,z-.046],joint,.104,coat)
     if(inspect)drum(...mix([x-.046+s*.19,1.275,z-.046],joint,.62),.116,.07,sun,1,6) // short sleeve cuff trim
     bar(joint,goal,.078,inspect?skin:navy) // coral bare forearms vs jade dark elbow gloves
     orb(...goal,.095,.085,.092,inspect?skin:navy,inspect?shine:steel)
     if(spotter){
       const tip=addScaled(goal,[s*.095,.36,0])
       bar(goal,tip,.032,gold)
       orb(...tip,.05,.065,.05,sun,cream,6)
       glowDisc(tip[0]+.04,tip[1],tip[2],.24,.24,0,sun,.45)
     }
   }
   // Hip radio with glowing green LED & whip antenna.
   block(x+.186,.815,z+.172,.112,.242,.098,ink,plum,.02)
   orb(x+.196,.905,z+.224,.02,.02,.02,lime,cream,5)
   block(x+.198,.97,z+.165,.017,.135,.022,ink)
   drum(x-.05,1.395,z-.104,.132,.255,skin)
   const cx=x-.148,cz=z-.166
   orb(cx,h,cz,inspect?.306:.278,inspect?.268:.292,inspect?.286:.268,skin,shine,9)
   if(inspect){
     // Lush 3-fin swept-back coral petal crest with sunlit peach tips.
     for(let j=-1;j<=1;j++){
       const p=[cx+.02,h+.155,cz+j*.102],q=[cx+.275,h+.44-.045*j*j,cz+j*.18]
       const m=mix(p,q,.48)
       for(const s of both){
         const r=addScaled(m,[s*.115,-s*.065,0]),v=addScaled(m,[0,0,.078*s])
         tri(p,r,v,rose,skin,shine);tri(q,r,v,shine,skin,shine)
         tri(p,r,addScaled(m,[0,0,-s*.078]),rose,skin,skin);tri(q,r,addScaled(m,[0,0,-s*.078]),shine,skin,skin)
       }
     }
   }else if(spotter){
     for(const s of both){
       bar([cx+.18*s,h+.08,cz],[cx+.32*s,h+.22,cz+.05],.038,skin)
       orb(cx+.32*s,h+.22,cz+.05,.055,.055,.055,lime,cream,6)
     }
   }else for(const s of both){
     const mid=[cx+.135*s,h+.33,cz-.02],t=[cx+.185*s,h+.485,cz-.062]
     bar([cx+.105*s,h+.18,cz],mid,.022,skin);bar(mid,t,.02,skin)
     orb(...t,.068,.076,.068,mint,'#ffffff',7)
     glowDisc(t[0]+.02,t[1],t[2],.16,.16,0,mint,.42)
   }
   // Three expressive glossy alien eyes with crisp white catchlights.
   for(const j of [-1,0,1]){
     const t=-2.64+j*.76,p=[cx+.264*cos(t),h+.04-.056*j*j,cz+.264*sin(t)]
     orb(...p,.102,.118,.09,paper,cream)
     orb(...addScaled(p,[-.066,-.01,-.014]),.052,.068,.069,ink)
     orb(...addScaled(p,[-.083,.02,.036]),.025,.024,.025,'#ffffff')
   }
 }
 handler(-48.9,65.5,true)
 handler(-53.5,65.5,false)
 handler(-57,72.4,false,true)
}
