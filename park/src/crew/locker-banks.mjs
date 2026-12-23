// The banks of two-tier lockers in the changing hall, with the open ones and the kit inside them.
import {TEALD,INK,BRASS,GOLD,IVORY,WHITE,SIG,AQUA2,AMBER,TEAL,TEAL2,AQUA,SUN,INDIGOD,INDIGO,INDIGO2,RUST,BUTTER,PLUMD,GREEN,CORAL,PI,STEEL,JEWEL} from './room-kit.mjs'
import {cos,sin} from '../core/scene-context.mjs'

export function buildLockerBanks({panel,facet,box,Y,ID,spin,jewel,line,bronze,bloom,XB,KIND,ZON,bx,beam}){
  function workKit(x,z,y,t,id){
    const back=x+.39,front=x+.755,halfZ=.296
    // Warm honey-lit recessed cavity back, ceiling, floor and beveled side jambs.
    panel(back,y,z,halfZ*2,.99,t?'#7b3d2b':'#502736',t?'#ffd173':'#e08a42')
    facet([[back,y-.49,z-halfZ],[back,y-.49,z+halfZ],[front,y-.49,z+halfZ],[front,y-.49,z-halfZ]],'#3f2238','#3f2238','#a86936','#a86936')
    facet([[back,y+.49,z-halfZ],[front,y+.49,z-halfZ],[front,y+.49,z+halfZ],[back,y+.49,z+halfZ]],'#ffc866','#ffefb0','#ffefb0','#ffc866')
    for(const s of [-1,1]){
      facet([[back,y-.49,z+s*halfZ],[back,y+.49,z+s*halfZ],[front,y+.49,z+s*halfZ],[front,y-.49,z+s*halfZ]],'#5c2d31','#ffd67a','#c67c35','#3d2236')
      box(x+.758,Y+y,z+s*.304,.04,.99,.026,TEALD)
    }
    // Rolled-up ribbed teal shutter slats + brass bottom rail + warm interior strip light.
    const slats=t?5:2
    for(let j=0;j<slats;j++){
      const b=y+.472-.034*j
      panel(x+.768,b,z,.58,.029,'#14505e','#52dcc0')
      panel(x+.762,b-.016,z,.58,.006,INK)
    }
    const barY=y+.472-slats*.034
    box(x+.765,Y+barY,z,.034,.024,.58,BRASS)
    box(x+.776,Y+barY,z,.018,.012,.09,GOLD,true)
    panel(x+.72,barY-.012,z,.54,.018,'#ffdf8a','#fffce0')
    box(x+.745,Y+y-.474,z,.06,.032,.604,BRASS)
    ID(id,x+.779,y+.442,z,.142,true)
    if(t){
      // Upper wood-and-brass shelf holding split-crest helmet & crew canteen.
      const shelf=y+.09
      facet([[back,shelf,z-halfZ],[front-.02,shelf,z-halfZ],[front-.02,shelf,z+halfZ],[back,shelf,z+halfZ]],'#9c572b','#f2b05c','#f2b05c','#9c572b')
      box(x+.73,Y+shelf-.008,z,.042,.024,.58,BRASS)
      // 3D sculpted ivory crew helmet with dark glossy visor & twin aqua-gold crest fins.
      const hx=x+.58,hz=z+.055
      spin(hx,hz,[[shelf+.008,.11,.13,INK],[shelf+.04,.132,.152,'#ffb45a'],[shelf+.095,.134,.152,IVORY],[shelf+.165,.104,.118,WHITE],[shelf+.198,0,0,WHITE]],10)
      facet([[hx+.122,shelf+.045,hz-.11],[hx+.128,shelf+.09,hz-.095],[hx+.132,shelf+.09,hz+.095],[hx+.122,shelf+.045,hz+.11]],INK,'#3b598a','#3b598a',INK)
      panel(hx+.135,shelf+.072,hz+.035,.055,.018,SIG,WHITE)
      for(const s of [-1,1]){
        facet([[hx-.03,shelf+.14,hz],[hx+.08,shelf+.15,hz+s*.02],[hx+.04,shelf+.235,hz+s*.075],[hx-.04,shelf+.21,hz+s*.055]],TEALD,AQUA2,AMBER,TEAL)
        jewel(hx+.02,shelf+.07,hz+s*.148,.022,.024,.014,BRASS,IVORY,6)
      }
      // Compact turquoise & coral crew canteen beside helmet.
      spin(x+.56,z-.18,[[shelf+.006,.056,.056,TEALD],[shelf+.02,.064,.064,TEAL2],[shelf+.115,.062,.062,AQUA],[shelf+.145,.034,.034,SUN],[shelf+.175,.028,.028,BRASS],[shelf+.185,0,0,GOLD]],8)
      // Brass hanging rail & three 3D layered indigo crew jackets with bright orange cuffs & collars.
      line([[x+.56,y+.02,z-.28],[x+.56,y+.02,z+.28]],.013,bronze,[0,1,0])
      for(const [ji,jz] of [z-.17,z,z+.17].entries()){
        const jx=x+.57+.015*(ji===1?1:0)
        // Brass coat hanger
        line([[jx,y+.035,jz],[jx,y-.012,jz],[jx-.075,y-.055,jz],[jx+.075,y-.055,jz],[jx,y-.012,jz]],.008,bronze)
        // Jacket body + orange collar + chest gold leaf + layered sleeves with orange cuffs
        spin(jx,jz,[[y-.42,.088,.062,INDIGOD],[y-.395,.092,.065,SUN],[y-.375,.09,.064,INDIGO],[y-.12,.082,.058,'#35316d'],[y-.055,.068,.048,INDIGO2],[y-.032,.042,.038,SUN],[y-.02,0,0,INK]],8)
        for(const s of [-1,1]){
          const sy=y-.36-.02*(ji%2)
          spin(jx+.055,jz+s*.048,[[sy,.032,.026,INK],[sy+.015,.036,.028,SUN],[sy+.042,.035,.027,AMBER],[y-.11,.034,.028,'#2e2c64'],[y-.065,.028,.024,INDIGO2]],6)
        }
        bloom(jx+.095,y-.19,jz,.042,GOLD,SUN)
      }
    }else{
      // Lower tier: mid shelf with tangerine/teal crew lunchbox & folded towel stack,
      // plus ribbed bottom boot drip tray holding 4 chunky 3D apricot work boots toe-out.
      const midY=y+.07
      facet([[back,midY,z-halfZ],[front-.02,midY,z-halfZ],[front-.02,midY,z+halfZ],[back,midY,z+halfZ]],'#73402c','#d9914b','#d9914b','#73402c')
      box(x+.73,Y+midY-.008,z,.04,.022,.58,BRASS)
      // Enameled tangerine & teal lunchbox with brass latch and top handle
      box(x+.57,Y+midY+.085,z+.11,.17,.145,.22,'#ef6e36')
      box(x+.57,Y+midY+.095,z+.11,.176,.038,.226,TEAL2)
      box(x+.658,Y+midY+.105,z+.11,.014,.045,.04,GOLD,true)
      line([[x+.57,midY+.16,z+.05],[x+.57,midY+.205,z+.065],[x+.57,midY+.205,z+.155],[x+.57,midY+.16,z+.17]],.01,bronze)
      // Folded spare striped towels beside the lunchbox
      for(let j=0;j<3;j++){
        const ty=midY+.034+j*.042
        box(x+.57,Y+ty,z-.13,.19,.036,.22,IVORY)
        box(x+.572,Y+ty,z-.13,.194,.038,.055,j%2?TEAL:SUN)
      }
      // Ribbed bottom steel drip tray
      for(let j=-5;j<=5;j++){
        const rz=z+.05*j
        facet([[back+.02,y-.465,rz-.012],[front-.01,y-.465,rz-.012],[front-.01,y-.452,rz],[back+.02,y-.452,rz]],'#28344c','#7c97ad','#9ab5c9','#384a68')
        facet([[back+.02,y-.452,rz],[front-.01,y-.452,rz],[front-.01,y-.465,rz+.012],[back+.02,y-.465,rz+.012]],'#384a68','#9ab5c9','#28344c','#1b2236')
      }
      // Four chunky 3D apricot work boots lined up toe-out toward the aisle
      for(let j=0;j<4;j++){
        const bz=z-.195+j*.13,bxp=x+.585
        // Dark charcoal lug sole + apricot rounded toe vamp projecting toward +x
        spin(bxp+.032,bz,[[y-.452,.118,.048,INK],[y-.422,.122,.05,'#3c3450'],[y-.40,.114,.048,RUST],[y-.355,.102,.044,SUN],[y-.325,.058,.038,AMBER]],8)
        // Tall boot shaft + padded honey collar + dark hollow
        spin(bxp-.018,bz,[[y-.36,.056,.045,RUST],[y-.29,.058,.046,SUN],[y-.23,.058,.047,AMBER],[y-.205,.063,.05,BUTTER],[y-.19,.042,.034,INK]],7)
        // Cream lace rungs on the front face
        for(let l=0;l<3;l++)panel(bxp+.042,y-.32+l*.036,bz,.036,.01,IVORY)
      }
    }
  }
  for(const [k,x] of XB.entries()){
     const kind=KIND[k], [a,b,dk]=ZON[kind], fx=x+.755
     const bulky=kind==='bulky',small=kind==='compact',n=bulky?7:small?22:14,tiers=bulky?1:small?3:2
     const pitch=8.8/n,th=2/tiers
     // Shadow reveal closes every sliver between doors; split around hero open locker i=11 for real 3D depth.
     if(k===3){
       bx(x+.736,x+.741,Y+.06,Y+2.105,21,27.92,'#192745')
       bx(x+.736,x+.741,Y+.06,Y+2.105,28.54,29.8,'#192745')
     }else bx(x+.736,x+.741,Y+.06,Y+2.105,21,29.8,'#192745')
     for(let i=0;i<n;i++){
        const z=21+pitch*(i+.5),hero=k===3
        for(let t=0;t<tiers;t++){
           const y=.06+th*(t+.5)
           // Exact bijection of all 202 unique IDs (1..202): hero bank top tier ends at 042 & 043 matching 01.png.
           const id=k===2?(i===0&&t===0?15:43+i*2+t):k===3?(t?30+i:16+i):[1,8,15,43,71,137][k]+i*tiers+t
           if(hero&&i===11){workKit(x,z,y,t,id);continue}
           const shade=(i+t)%2,indigoBay=hero&&i===8,skyBay=hero&&i===9
           const low=bulky||indigoBay?'#292252':small||skyBay?'#436f9c':shade?'#074352':'#0e4e59'
           const top=bulky||indigoBay?'#7479c4':small||skyBay?(shade?'#a5d8f7':'#cde5ff'):shade?'#39c598':'#39aec2'
           const w=pitch-.021,h=th-.019
           panel(fx,y,z,w,h,low,top)
           panel(fx+.002,y+h/2-.007,z,w,.013,top,IVORY)
           panel(fx+.002,y-h/2+.006,z,w,.011,INK,low)
           if(!small&&!skyBay){
             const grain=indigoBay?'#2b275c':shade?'#085056':'#104566',glow=indigoBay?'#a3a8ea':shade?'#b6f47e':'#6ee3ec'
             const edge=(v,d)=>[fx+.004,y+h*v,z+d*w]
             if(!bulky&&!indigoBay){
               // Paired mirrored botanical leaf husk relief: adjacent doors kiss along their shared seam.
               const pair=i%2?1:-1
               const mid=[fx+.015,y-.05,z+pair*w*.06]
               for(const s of [-1,1]){
                 const bias=s===pair?.47:.36
                 const outline=[edge(-.485,s*.16),edge(-.34,s*bias*.86),edge(-.05,s*bias),edge(.26,s*bias*.9),edge(.43,s*.24),edge(.485,-s*.05)]
                 const shades=[glow,shade?'#4cc871':'#25949f',grain,shade?'#1c7d6e':'#186680',top,glow]
                 for(let j=0;j<5;j++)facet([mid,outline[j],outline[j+1]],shade?'#1b7a69':'#145b74',shades[j],shades[j+1])
                 facet([edge(-.485,s*.16),edge(-.485,-s*.16),mid],low,low,grain)
                 facet([edge(.485,-s*.05),edge(.485,s*.05),mid],glow,glow,grain)
                 if(hero)for(let j=0;j<5;j++){
                   const p=outline[j],q=outline[j+1]
                   facet([p,q,[q[0]+.002,q[1],q[2]-.008*s],[p[0]+.002,p[1],p[2]-.008*s]],'#d8f58a','#8ce08e','#8ce08e','#d8f58a')
                 }
               }
             }else{
               panel(fx+.004,y-(bulky?.73:.32),z,bulky?.97:w*.82,bulky?.336:.21,INDIGOD,INDIGO2)
               for(let j=0;j<3;j++)panel(fx+.004,y+(bulky?.46:.28)+j*.052,z,bulky?.66:w*.66,.038,INK,'#444275')
             }
             // Recessed dark seed-petal vents framed in gleaming brass bevels.
             bloom(fx+.01,y+h*.282,z,bulky?.25:.155,GOLD,'#a86e22')
             bloom(fx+.016,y+h*.294,z,bulky?.205:.122,INK,'#4e2e44')
             if(hero)for(const sy of [-1,1])panel(fx+.012,y+sy*.364,z-w*.478,.024,.118,PLUMD,GOLD)
           }else if(skyBay){
             // Crisp sky-blue beveled inset panel echoing 01.png's compact rhythm accent.
             panel(fx+.005,y,z,w*.84,h*.86,'#5b8ec4','#b8e2ff')
             panel(fx+.007,y,z,w*.78,h*.8,'#6c9fd3','#95c9f0')
           }
           // Chunky glove-friendly recessed brass finger-cup latch + cast shadow.
           const pull=z+w*(i%2?-.245:.245),lockY=y-(small?.085:.095),width=small?.066:.088
           panel(fx+.013,lockY-.012,pull-.005,width+.028,.216,INK,low)
           panel(fx+.016,lockY,pull,width,.184,'#9e5e2e',GOLD)
           panel(fx+.018,lockY,pull,width*.56,.146,'#592e33',INK)
           if(small||hero||bulky)box(fx+.029,Y+lockY,pull+width*.37,.019,.138,.017,BRASS,true)
           if(id%5===1||id%9===0)panel(fx+.016,y+.024,z+w*.415,.033,.118,'#bf2958','#ff7d73')
           ID(id,fx+.018,y+(small?.115:bulky?.216:.152),z,small?.152:bulky?.305:.228,hero&&!skyBay)
           // Personal foreground locker stories matching 01.png (042 mascot+lotus pins, 043 postcard+woven patch).
           if(hero&&t===1&&i===12){
             // Door 042: smiling lime sprout mascot enamel pin & coral-pink lotus pin.
             const u=z+.15
             panel(fx+.015,y-.012,u-.006,.126,.126,'#093b44')
             jewel(fx+.022,y-.005,u,.01,.058,.056,'#9ee056',IVORY,8)
             for(const d of [-1,1])jewel(fx+.033,y+.002,u+d*.018,.004,.012,.009,INK,WHITE,5)
             line([[fx+.031,y-.022,u-.018],[fx+.031,y-.03,u],[fx+.031,y-.022,u+.018]],.004,INK)
             bloom(fx+.023,y+.048,u,.042,BRASS,GREEN)
             // Pink blooming lotus enamel pin directly underneath
             bloom(fx+.022,y-.135,u-.035,.095,'#ff6c8d','#ffe196')
             jewel(fx+.028,y-.105,u-.035,.008,.024,.022,GOLD,WHITE,6)
           }
           if(hero&&t===1&&i===13){
             // Door 043: tilted Wonder Wheel sunset postcard with magnet tacks + mended woven badge.
             const u=z-.04
             panel(fx+.014,y-.098,u-.012,.228,.16,'#0a3642')
             facet([[fx+.017,y-.168,u-.108],[fx+.017,y-.155,u+.106],[fx+.017,y-.018,u+.098],[fx+.017,y-.031,u-.116]],IVORY,IVORY,'#fff8dc','#fff8dc')
             facet([[fx+.019,y-.156,u-.096],[fx+.019,y-.145,u+.094],[fx+.019,y-.03,u+.087],[fx+.019,y-.041,u-.103]],'#ff9950','#ffb662','#4c3f8a','#6a50a8')
             jewel(fx+.023,y-.078,u+.032,.005,.029,.029,GOLD,WHITE,6)
             for(let j=0;j<3;j++)facet([[fx+.023,y-.148,u-.09+j*.055],[fx+.023,y-.075-j*.016,u-.048+j*.055],[fx+.023,y-.145,u-.005+j*.055]],PLUMD,INDIGO,PLUMD)
             for(const s of [-1,1])jewel(fx+.024,y-.033+s*.006,u+s*.085,.007,.014,.014,s>0?CORAL:GOLD,IVORY,6)
             // Much-mended woven turquoise & tangerine badge with stitched fringe
             const bu=u-.01,by=y-.275
             panel(fx+.014,by-.008,bu-.008,.175,.12,'#093640')
             facet([[fx+.017,by-.055,bu-.082],[fx+.017,by-.045,bu+.08],[fx+.017,by+.058,bu+.074],[fx+.017,by+.048,bu-.088]],'#27798a','#40b8a8','#e87938','#b84836')
             for(let j=0;j<7;j++)panel(fx+.02,by-.058,bu-.066+.022*j,.009,.026,RUST,GOLD)
             for(let j=0;j<5;j++)panel(fx+.02,by-.038+.02*j,bu+.082,.022,.008,AMBER,IVORY)
             bloom(fx+.023,by-.024,bu,.052,GOLD,'#ff835c')
           }
           if(hero&&t===1&&[5,7,10].includes(i)){
             const s=i%2?1:-1,u=z+s*.105
             jewel(fx+.021,y-.01,u,.009,.05,.052,i===10?'#ff8652':'#b4e058',IVORY,7)
             for(const d of [-1,1])jewel(fx+.03,y-.006,u+d*.016,.003,.011,.008,INK,WHITE,5)
             bloom(fx+.022,y+.032,u,.038,BRASS,AQUA2)
           }
        }
        // Sculpted brass gooseneck botanical sconces with glowing lotus-cupped amber lanterns.
        if(i%(small?3:bulky?1:2)===0){
          const ly=2.105
          panel(fx+.012,ly-.015,z,pitch*.72,.042,'#d47a2e','#ffe99e')
          // Wall mount medallion + curved brass gooseneck arm
          jewel(fx+.015,ly+.01,z,.016,.042,.042,BRASS,GOLD,6)
          line([[fx+.015,ly+.01,z],[fx+.075,ly+.065,z],[fx+.115,ly+.035,z]],.016,bronze,[0,0,1])
          // Glowing warm peach-amber faceted lotus orb + 4 cupped coral-gold petals
          jewel(fx+.115,ly-.028,z,.076,.082,.076,'#ffca78','#fffbe0',8)
          for(let p=0;p<4;p++){
            const pa=p*PI/2+PI/4,px=fx+.115+.068*cos(pa),pz=z+.068*sin(pa)
            facet([[fx+.115,ly-.105,z],[px,ly-.038,pz],[fx+.115+.042*cos(pa+.5),ly+.015,z+.042*sin(pa+.5)]],'#e06e3a','#ff9f64','#fff0b8')
          }
          // Subtle warm sconce highlight wash directly below on upper lintel edge
          panel(fx+.009,ly-.07,z,.32,.055,'#195e66','#ffd78a')
        }
     }
     // Stepped lintel cornice with brass molding strip & dark shadow reveal.
     bx(x-.03,x+.775,Y+2.1,Y+2.18,20.97,29.83,dk)
     panel(x+.778,2.14,25.4,8.84,.044,'#b0652c','#ffe38e')
     bx(x-.03,x+.78,Y,Y+.07,20.97,29.83,INK)
     panel(x+.782,.048,25.4,8.82,.034,'#a85d2e','#ffda7d')
     const back=k>0?ZON[KIND[k-1]][0]:INDIGO
     bx(x-.05,x-.012,Y+.05,Y+2.06,21,29.8,back)
     panel(x-.051,.931,25.4,8.8,1.385,'#1f4d5e',k===4?'#319489':back)
     if(k===4){
       // Hero left wall: crisp beveled pearl-ivory fascia peg rail + dark cast shadow + chunky brass hooks.
       bx(x-.112,x-.05,Y+1.585,Y+1.675,21.15,29.65,'#eef7f8')
       panel(x-.114,1.662,25.4,8.5,.024,'#dceef2',WHITE)
       panel(x-.052,1.545,25.4,8.5,.075,'#12414c','#1e5964')
       for(let i=0;i<19;i++){
         const z=21.32+i*.44
         bx(x-.135,x-.095,Y+1.535,Y+1.655,z-.026,z+.026,'#e89c30')
         box(x-.142,Y+1.555,z,.024,.042,.046,GOLD,true)
       }
     }else{
       beam([x-.07,Y+1.62,21.2],[x-.07,Y+1.62,29.6],.025,STEEL)
       for(let i=0;i<19;i++){
         const z=21.32+i*.44
         bx(x-.12,x-.06,Y+1.57,Y+1.62,z-.02,z+.02,AMBER)
       }
       for(let i=0;i<5;i++){
         const z=21.32+(i*4+k%3)*.44,c=JEWEL[(i+k)%7]
         line([[x-.09,1.411,z-.053],[x-.1,1.615,z],[x-.09,1.411,z+.053]],.012,INK)
         spin(x-.14,z,[[.99,.042,.092,INK],[1.042,.075,.139,c],[1.35,.07,.124,c],[1.428,.04,.08,BUTTER],[1.44,0,0,c]],6)
         panel(x-.216,1.15,z,.126,.058,PLUMD,AMBER)
       }
     }
     bx(x-.22,x-.05,Y+.08,Y+.12,21.2,29.6,'#46506e')
  }
}
