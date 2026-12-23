// Pearl stepping stones, petal boats and lagoon toys of the Little Lagoon table.
import {WLO,PEARL,PINK,INDIGO,AMBER,MINT,CORAL,WHI,PEACH,GOLD} from './little-lagoon-layout.mjs'
import {cos,sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

export function buildLagoonBoatsAndToys({put,face,quad,beam,ripple,shelfBounds,lagoonBounds,foamStrip,FOAM,FOAM2,FOAM3}){

 // =====================================================================================================================
 // Pearl stepping stones (echo the Pond's pearl trail) and petal boats
 // =====================================================================================================================
 // trail: from the south-west corner of the lagoon, curving to the island's west shore, and out the east side
 const pearls=[[-31.45,44.38],[-31.2,44.55],[-30.95,44.72],[-30.72,44.86],[-30.5,44.78],[-30.38,44.58],[-29.5,44.85],[-29.32,44.7],[-29.12,44.5]]
 pearls.forEach(([x,z],i)=>{
   const r=.07-i%3*.008
   put('round',x,WLO+.015,z,r*2,.05,r*2,PEARL)
   put('seed',x-r*.3,WLO+.04,z-r*.3,r*.9,r*.7,r*.9,'#ffffff',0,0,0,true)
 })
 // petal boat: beveled chine hull, cream gunwale & cup, two-panel cambered main sail + foresail jib, boom spar, lantern,
 // plus swept bow-wave & directional V-wake (N06b preserved). h = heading
 const boat=(x,y,z,h,c,sail,lantern=true,kind='sloop')=>{
   const fx=cos(h), fz=sin(h), px=-fz, pz=fx
   const pt3=(f,s,yy)=>[x+f*fx+s*px, y+yy, z+f*fz+s*pz]
   // kind: sloop (two-panel sail + jib), cat (twin hulls, wing sail), shell (clam-fan sail), junk (battened lug sail), schooner (two small masts), pod (wide drum hull, lantern mast)
   const HL=kind==='cat'?[[-.07,'#7ce9cf',.8,.5],[.07,PINK,.8,.5]]:kind==='pod'?[[0,c,.8,1.35]]:kind==='junk'?[[0,c,1.05,1.1]]:[[0,c,1,1]]
   for(const [lat,c,fs,ws] of HL){
   const pt3=(f,s,yy)=>[x+f*fs*fx+(s*ws+lat)*px, y+yy, z+f*fs*fz+(s*ws+lat)*pz]
   // Faceted beveled low-poly hull chine with crisp sunlit upper sheer, shaded lower chine, cream gunwale & dark keel shadow
   const bowTop=pt3(.132,0,.048), bowWat=pt3(.112,0,.014)
   const stnTopL=pt3(-.104,-.038,.042), stnTopR=pt3(-.104,.038,.042)
   const stnWatL=pt3(-.092,-.028,.014), stnWatR=pt3(-.092,.028,.014)
   for(const s of [-1,1]){
     const midTop=pt3(.012,s*.056,.044), midChine=pt3(.010,s*.050,.028), midWat=pt3(.008,s*.038,.014)
     const stnTop=s<0?stnTopL:stnTopR, stnWat=s<0?stnWatL:stnWatR
     const stnChine=pt3(-.098,s*.034,.027)
     const hi=s<0?1.12:.88, lo=s<0?.82:.64
     // Fore & aft sheer facets + lower chine bevel facets
     face(bowTop,midTop,midChine,c,hi); face(bowTop,midChine,bowWat,c,lo)
     quad(midTop,stnTop,stnChine,midChine,c,hi); quad(midChine,stnChine,stnWat,midWat,c,lo)
     face(bowWat,midChine,midWat,'#134f56',.85)
     // Crisp cream gunwale lip bevel along top sheer
     const gunInM=pt3(.010,s*.042,.047), gunInS=pt3(-.096,s*.026,.045)
     face(bowTop,midTop,gunInM,'#fff4dc',1.02)
     quad(midTop,stnTop,gunInS,gunInM,'#fff4dc',.96)
   }
   quad(stnTopL,stnTopR,stnWatR,stnWatL,c,.72)                                      // bevelled transom stern
   }
   put('round',x,y+.034,z,.14,.028,.062,'#fff0d8',0,h,0)                            // inner cream petal cup
   const mastBase=(f,yy=.034)=>pt3(f,0,yy)
   if(kind==='sloop'){
   // Two-panel cambered main sail + triangular foresail jib with sunlit/shaded facet contrast, boom spar & masthead pennant
   const mastTop=pt3(.005,0,kind==='pod'?.2:.252), boomFwd=pt3(.005,0,.064), boomAft=pt3(-.096,0,.060)
   const belly=pt3(-.044,.024,.138), jibFoot=pt3(.110,0,.056), jibMid=pt3(.048,-.014,.118)
   face(mastTop,boomFwd,belly,sail,1.16)                                            // sunlit luff facet of main sail
   face(mastTop,belly,boomAft,sail,.84)                                             // shaded leech facet of main sail
   face(boomFwd,boomAft,belly,sail,.96)                                             // lower cambered foot facet
   face(mastTop,pt3(.014,0,.068),jibMid,'#fff6e3',1.12)                             // crisp cream foresail jib (upper)
   face(pt3(.014,0,.068),jibFoot,jibMid,'#fff6e3',.88)                              // foresail jib (lower)
   face(mastTop,pt3(.005,0,.232),pt3(-.052,.010,.242),c,1.18)                       // tiny fluttering masthead pennant
   beam(pt3(.005,0,.034),mastTop,.0055,INDIGO)                                      // mast
   beam(boomFwd,boomAft,.0045,'#5e3b5c')                                            // horizontal boom spar
   }
   if(kind==='pod'){                                   // drum hull: ring of port lamps and a striped awning instead of a main sail
     for(let i=0;i<6;i++){const a=i*tau/6;put('seed',x+fx*.07*cos(a)+px*.08*sin(a),y+.055,z+fz*.07*cos(a)+pz*.08*sin(a),.026,.026,.026,i%2?AMBER:MINT,0,0,0,true)}
     const top=pt3(.005,0,.205)
     for(let i=0;i<6;i++){const a0=i*tau/6,a1=(i+1)*tau/6
       face(top,pt3(.005+.1*cos(a0),.11*sin(a0),.1),pt3(.005+.1*cos(a1),.11*sin(a1),.1),['#ff6096','#ffe278','#7ce9cf'][i%3],1+.1*(i%2))}
   }
   if(kind==='junk'){                                  // battened lug sail: three stacked coloured panels
     const mt=pt3(.005,0,.27)
     beam(pt3(.0,0,.034),mt,.006,INDIGO)
     for(let k=0;k<3;k++){const y0=.07+k*.065,y1=y0+.062,w0=.092-k*.018,w1=.092-(k+1)*.018
       quad(pt3(.0,.004,y0),pt3(-.095*w0/.092,.004,y0),pt3(-.095*w1/.092,.004,y1),pt3(.0,.004,y1),['#ff5266','#ffe278','#7ce9cf'][k],1.05)
       beam(pt3(-.095*w1/.092,.004,y1),pt3(.0,.004,y1),.004,'#5e3b5c')}
   }
   if(kind==='cat'){                                   // wing sail on a short crossbar, plus two pennant streamers
     beam(pt3(.02,-.07,.05),pt3(.02,.07,.05),.007,'#5e3b5c')
     const wt=pt3(.0,0,.24)
     face(wt,pt3(.04,0,.06),pt3(-.1,0,.06),sail,1.12)
     face(wt,pt3(-.1,0,.06),pt3(-.02,.012,.14),'#fff6e3',.9)
     beam(pt3(.0,0,.05),wt,.005,INDIGO)
     for(const s2 of [-1,1])face(pt3(.02,s2*.07,.05),pt3(.02,s2*.07,.15),pt3(-.05,s2*.07,.10),s2<0?'#7ce9cf':PINK,1.1)
   }
   if(kind==='shell'){                                 // scallop-fan sail: seven rainbow wedges from the mast foot
     const root=pt3(.0,0,.07)
     const cols=['#ff5266','#ff9a4d','#ffe278','#8cf0a0','#7ce9cf','#7aa0ff','#c8b3ff']
     for(let i=0;i<7;i++){const a0=-1.25+i*.36,a1=a0+.36,rr=.17
       face(root,pt3(.005+rr*.2*sin(a0),rr*sin(a0)*.9,.07+rr*cos(a0)),pt3(.005+rr*.2*sin(a1),rr*sin(a1)*.9,.07+rr*cos(a1)),cols[i],1+.1*(i%2))}
     beam(mastBase(.0),pt3(.0,0,.07),.006,INDIGO)
   }
   if(kind==='schooner'){                              // fore and aft small masts, one tall triangular sail each, mismatched colours
     for(const [f,hh,sc] of [[.07,.2,sail],[-.055,.16,'#fff6e3']]){
       const mt=pt3(f,0,hh), bf=pt3(f+.0,0,.062), ba=pt3(f-.075,0,.06)
       beam(pt3(f,0,.034),mt,.0045,INDIGO)
       face(mt,bf,pt3(f-.03,.014,.1),sc,1.12);face(mt,pt3(f-.03,.014,.1),ba,sc,.82)
       face(mt,pt3(f,0,hh-.02),pt3(f+.05,.01,hh-.03),'#ff5266',1.1)
     }
   }
   ripple(x,y+.012,z,.146,.01,PEARL,h)
   if(kind==='sloop')put('seed',x+fx*.005,y+.254,z+fz*.005,.030,.030,.030,AMBER,0,0,0,true)           // masthead seed finial
   if(kind==='junk')put('seed',x+fx*.005,y+.275,z+fz*.005,.030,.030,.030,CORAL,0,0,0,true)
   if(lantern)put('seed',x-cos(h)*.085,y+.058,z-sin(h)*.085,.04,.045,.04,AMBER,0,0,0,true)
   // Directional bow-wave foam strips, diverging Kelvin V-wake arms & nested stern chevrons (N06b)
   // Shelf WATER pad top is WHI+.006 (glow WHI+.010); Lagoon WATER pad top is WLO+.002 (glow WLO+.010)
   const b=y===WHI?shelfBounds:lagoonBounds
   const wy=y===WHI?WHI+.0138:WLO+.0124, wy2=y===WHI?WHI+.0124:WLO+.0112
   const pt=(f,s)=>[x+f*fx+s*px, z+f*fz+s*pz]
   for(const s of [-1,1]){
     const d=s>0?.00025:0                                                         // 0.25 mm port/starboard stagger prevents apex z-fighting
     const [bf0,bf1]=[pt(.132,s*.014),pt(.032,s*.062)]                            // swept bow-wave cheek foam
     foamStrip(bf0[0],bf0[1],bf1[0],bf1[1],wy+d,.014,.0022,FOAM,b)
     const [mh0,mh1]=[pt(.025,s*.064),pt(-.075,s*.074)]                           // hull-side foam edge
     foamStrip(mh0[0],mh0[1],mh1[0],mh1[1],wy2+d,.012,.0018,FOAM2,b)
     const [vw0,vw1]=[pt(-.060,s*.068),pt(-.185,s*.118)]                          // inner diverging V-wake arm
     foamStrip(vw0[0],vw0[1],vw1[0],vw1[1],wy+d,.015,.0022,FOAM2,b)
     const [ow0,ow1]=[pt(-.195,s*.123),pt(-.305,s*.168)]                          // outer diverging V-wake arm
     foamStrip(ow0[0],ow0[1],ow1[0],ow1[1],wy2+d,.012,.0018,FOAM3,b)
     const [c10,c11]=[pt(-.125,s*.005),pt(-.185,s*.066)]                          // primary stern V-chevron
     foamStrip(c10[0],c10[1],c11[0],c11[1],wy+d,.013,.0022,FOAM,b)
     const [c20,c21]=[pt(-.215,s*.008),pt(-.275,s*.088)]                          // secondary trailing V-chevron
     foamStrip(c20[0],c20[1],c21[0],c21[1],wy2+d,.011,.0018,FOAM3,b)
   }
 }
 for(const [x,z,sc,hull] of [[-31.05,43.80,'#ff4a5f','#ffb039'],[-29.34,43.80,'#fff3d2','#ff7a4a']]){
   put('round',x,WHI+.05,z,.36,.10,.17,hull); put('round',x,WHI+.085,z,.30,.04,.13,'#fff0d8')
   beam([x,WHI+.06,z],[x,WHI+.52,z],.011,INDIGO)
   face([x+.012,WHI+.51,z],[x+.012,WHI+.14,z],[x+.22,WHI+.14,z],sc,1.08)
   face([x-.012,WHI+.43,z],[x-.012,WHI+.14,z],[x-.15,WHI+.14,z],sc,.82)
   for(const r of [.24,.31])ripple(x,WHI+.012,z,r,.018,'#f2fffc',x)
 }
 boat(-30.55,WHI,43.92,.3,PINK,'#ff5266')                  // shelf: easy reach for the wheelchair side
 boat(-29.68,WHI,43.98,-.4,AMBER,'#ffe278',true,'junk')
 boat(-31.3,WLO,44.9,.7,CORAL,'#fff0d8',true,'shell')
 boat(-29.25,WLO,44.4,-.8,PEACH,PINK,true,'cat')
 boat(-30.7,WLO,44.52,1.9,'#c8b3ff','#fff0d8',true,'schooner')
 boat(-31.38,WHI,43.9,-2.5,'#7aa0ff','#fff0d8',false,'pod')
 // Lagoon toys, each its own design: striped lighthouse, pearl-diver bell, buoys, lily pads with gold buds.
 { const lx=-29.06, lz=44.92
   put('round',lx,WLO+.012,lz,.14,.05,.14,'#f4e5bc')
   for(let i=0;i<4;i++)put('post',lx,WLO+.04+i*.04,lz,.085-i*.012,.04,.085-i*.012,i%2?PEARL:'#ff5266')
   put('post',lx,WLO+.2,lz,.1,.012,.1,'#2b3aa0')
   put('seed',lx,WLO+.225,lz,.05,.05,.05,AMBER,0,0,0,true)
   put('dome',lx,WLO+.206,lz,.06,.03,.06,'#ff5266') }
 { const bx=-31.58, bz=44.7
   put('round',bx,WLO+.07,bz,.11,.10,.11,'#c8b3ff')
   put('post',bx,WLO+.02,bz,.14,.02,.14,GOLD)
   for(const a of [0,2.1,4.2])put('seed',bx+.056*cos(a),WLO+.075,bz+.056*sin(a),.03,.03,.03,MINT,0,0,0,true)
   put('seed',bx,WLO+.14,bz,.03,.03,.03,CORAL,0,0,0,true) }
 for(const [x,z,c] of [[-30.45,44.95,CORAL],[-29.62,44.28,AMBER],[-30.38,44.3,'#7aa0ff']]){
   put('round',x,WLO+.028,z,.07,.07,.07,c); put('post',x,WLO+.03,z,.074,.016,.074,PEARL); put('seed',x,WLO+.075,z,.02,.02,.02,PEARL,0,0,0,true) }
 for(const [x,z,c,r] of [[-29.9,43.72,'#6cc978',.15],[-30.6,43.98,'#8cf0a0',.12],[-29.25,43.68,'#b3ec8d',.11]]){
   put('round',x,WHI+.012,z,r,.014,r*.8,c,0,x*3,0); put('seed',x+.01,WHI+.035,z,.035,.05,.035,i_c(x),0,0,0,true) }
 function i_c(x){return x>-29.5?GOLD:x>-30.2?PINK:'#ffd9e6'}

 // a docked basket of spare petals on the shelf, at the near edge
 for(let i=0;i<4;i++)put('round',-29.0+(i%2)*.06,WHI+.012+i*.014,43.8+(i>1?.05:0),.10,.016,.05,[PINK,PEACH,'#c8b3ff',AMBER][i],0,.5+i*.7,0)
}
