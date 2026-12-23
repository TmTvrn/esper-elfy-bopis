// Cooks and diners of the crew kitchen, painted into peopleFeast1 so Hide guests removes them.
import {cos,sin} from '../core/scene-context.mjs'
import {addScaled,mixPoints} from '../core/points.mjs'
import {seats} from '../building/fittings/shared.mjs'

export function buildKitchenDiners({paintInto,staff,sides,gem,ink,gold,silk,cream,line,bark,sea,aqua,teal,turn,brass,ember,tri,blade,lime,plum,rod,coral,soup,steam}){
 // ======================================================================================
 // 8. EXPRESSIVE ALIEN COOKS & DINERS (staff batch -> peopleFeast1)
 // ======================================================================================
 paintInto(staff)
 function face(x,h,z,yaw,r,squint=false){
    const f=(u,y,d)=>[x+r*(d*cos(yaw)-u*sin(yaw)),h+r*y,z+r*(d*sin(yaw)+u*cos(yaw))]
    for(const s of sides){
       gem(...f(.435*s,.024,.81),r*.198,r*(squint?.16:.262),r*.198,ink,ink,'#522444',6)
       gem(...f(.435*s,.082,.995),r*.082,r*.084,r*.082,gold,silk,cream,5)
    }
    line([f(-.22,-.24,.918),f(-.04,-.335,.938),f(.11,-.325,.942),f(.235,-.208,.9)],r*.046,ink)
 }
 function badge(p){
    gem(...p,.044,.048,.048,bark,gold,cream,5)
    gem(...addScaled(p,[.034,0,0]),.02,.024,.02,sea,aqua,cream,4)
 }
 // Seated left-row aliens:
 //  1. Violet leaf-fin alien waving cheerfully over a steaming mug (-45.85, 0.56).
 //  2. Golden saffron conical-crested diner chatting across lunch (-48.0, 0.56).
 for(const [x,z,wave] of [[-45.85,.56,true],[-48,.56,false]]){
    const chair=seats.find(q=>q.area==='CAFE'&&Math.hypot(q.x-x,q.z-z)<.01)
    if(chair)chair.occupied=true
    const skin=wave?['#733396','#c463d4','#ffd0f2']:['#bc4f14','#ffa622','#fff590']
    for(const s of sides){
       const a=x+.129*s
       line([[a,.56,z],[a,.56,z+.414],[a,.113,z+.458]],.074,teal)
       gem(a,.107,z+.491,.093,.09,.156,ink,teal,sea)
    }
    turn(x,.474,z,[[0,.151,ink],[.093,.222,sea],[.372,.198,teal],[.46,.246,sea],[.498,.16,aqua]],8,.803)
    // Pointed saffron/amber uniform shoulder mantle with gold piping & uniform patch.
    turn(x,.885,z,[[0,.284,brass],[.045,.264,ember],[.148,.165,gold],[.195,.166,'#bd391f']],9,.867)
    if(wave){
       // Dramatic folded teal-and-gold triangular front capelet tip!
       tri([x+.26,.90,z-.06],[x+.26,.90,z+.14],[x+.29,.64,z+.04],teal,sea,gold)
    }
    badge([x+.238,.964,z+.048])
    const hx=x-(wave?-.02:.065), hz=z+.075, head=wave?1.225:1.17
    if(wave){
       // Two long sweeping jade/lime leaf fins curving back from the crown + two swept lavender cheek fins!
       for(const s of sides)blade([hx+.03*s,head+.17,hz-.04],[hx-.14+.19*s,head+.53-.10*s,hz-.62],
          [.105,0,.034],[0,.27,0],sea,'#72c92d',lime)
       for(const s of sides)blade([hx+.09*s,head+.12,hz-.039],[hx+.27*s-.13,head-.11,hz-.45],
          [0,.13,0],[.12*s,.11,0],plum,skin[1],skin[2])
    }else{
       // Golden conical hood/crest plates for the saffron colleague.
       for(let i=0;i<3;i++)gem(hx-.18+.157*i,head+.212,hz-.03,.075,.192-.045*i,.128,ember,brass,silk,5,-.24)
    }
    gem(hx,head,hz,.298,.252,.284,...skin,10,.083)
    face(hx,head,hz,wave?.91:2.06,.295)
    for(const s of sides){
       const greeting=wave&&s===1
       const a=[x+s*.196,.878,z+.051], b=[x+s*.291,.832,z+.288],
         c=greeting?[x+.368,1.14,z+.445]:[x+s*.249,.92,z+.499]
       rod(a,b,.093,teal,sea,.079);gem(...b,.067,.066,.071,skin[0],skin[1])
       rod(b,c,.062,...skin.slice(0,2),.042)
       gem(...mixPoints(b,c,.83),.058,.058,.06,brass,gold,silk,5)
       gem(...c,.062,.082,.085,...skin,6)
       // Four expressive spread waving fingers in greeting!
       if(greeting)for(let k=-1.5;k<=1.5;k+=1){
          const d=addScaled(c,[k*.018,.138-.024*Math.abs(k),k*.046])
          rod(addScaled(c,[0,.02,.022*k]),d,.022,skin[1],skin[2],.017)
          gem(...d,.018,.02,.018,...skin,4)
       }
    }
 }
 // Distant seated colleagues leaning toward each other over lunch (sea-glass & sunset-plume aliens).
 for(const z of [2.04,5.44]){
    const x=-48.7
    turn(x,.889,z,[[0,.348,teal],[.041,.358,brass],[.178,.20,z<3?sea:ember]],9,.78)
    for(let i=0;i<3;i++)blade([x,1.33,z],[x-.2+i*.15,1.55+i*.06,z+.14],[.074,.014,.02],[0,.12,.03],teal,z<3?aqua:brass,z<3?lime:silk)
    if(z<3){
       // Sea-glass rounded head & cheerful tilted posture facing their saffron friend across the table.
       gem(x,1.18,z,.245,.235,.23,'#2a8f88','#79d9c8','#d4fff2',9)
    }
    badge([x+.301,.954,z-.033])
    face(x,1.18,z,-.887,.245,true)
 }
 // Right-queue shift workers:
 //  Near (-45.3, 5.95): turquoise crystalline fin-crested worker eagerly reaching for the server's bowl!
 //  Far (-47.9, 5.95): coral/plum worker waiting down the line.
 for(const [x,near] of [[-45.3,true],[-47.9,false]]){
    const z=5.95
    // Vibrant orange/copper mantle collar over dark teal work tunic.
    turn(x,1.227,z,[[0,.412,teal],[.052,.412,near?brass:sea],[.172,.236,near?ember:aqua],[.21,.24,gold]],9,.8)
    if(near){
       // Faceted crystalline turquoise-to-sky-blue head + 5 swept-back translucent aqua fin crests!
       gem(x,1.575,z,.298,.256,.282,'#198ea8','#5ce0eb','#d4ffff',10,.06)
       for(let k=0;k<4;k++)for(const s of sides){
          blade([x+.11*s,1.62+.04*k,z-.04],[x+s*(.27-.04*k),1.52+.16*k,z-.58+.04*k],
             [.062,.092,.012],[.08*s,.112,0],teal,'#45e2eb','#d4fff8')
       }
       // Central swept crown fin crest!
       blade([x,1.76,z-.02],[x-.02,1.98,z-.54],[.025,.085,0],[0,.14,0],sea,aqua,cream)
    }else{
       for(let k=0;k<3;k++)for(const s of sides){
          blade([x+.124*s,1.65,z-.047],[x+s*(.25-.036*k),1.543+.185*k,z-.526+.041*k],
             [.058,.09,.01],[.073*s,.108,0],plum,'#fe7b47',silk)
       }
    }
    face(x,1.572,z,1.071,.296)
    badge([x+.342,1.284,z-.073])
    for(const s of sides){
       const a=[x+.242*s,1.17,z+.055], b=[x+.31*s,1.169,z+.36],
             c=[x+.162*s-.11,near?1.49:1.28,z+.68]
       rod(a,b,.103,teal,sea,.08);gem(...b,.084,.08,.086,teal,sea)
       rod(b,c,.075,sea,aqua,.042)
       gem(...mixPoints(b,c,.77),.064,.063,.065,ember,brass,silk)
       gem(...c,.072,.058,.08,sea,aqua,cream)
    }
 }
 // HERO COOK 1: Buttery-enamel Cloche-Head Dinner Server leaning gently over the pass (-45.15, 7.32).
 {
    const x=-45.15, z=7.318
    // Three telescoping layered buttery-enamel chest bowls with glowing amber seam rings & persimmon leaf stamps.
    for(let i=0;i<3;i++){
       const y=1.608+i*.132, r=.31-i*.022, v=z-i*.054
       turn(x,y,v,[
          [0,r,bark],[.022,r*1.048,brass],[.082,r*.85,'#ffd485'],
          [.106,r*.63,cream],[.11,r*.5,'#ff5e1f'],[.142,r*.535,'#ffa044']
       ],12,.795,-.18)
       // Glowing amber chest stud + persimmon leaf stamp motif.
       gem(x,y+.112,v-.14,.044,.046,.04,ember,gold,cream,6)
       for(const a of [-.66,.13,.91]){
          const p=[x+r*sin(a),y+.026-r*sin(a)*.18,v-r*.818*cos(a)]
          tri(p,addScaled(p,[.028,.052,0]),addScaled(p,[-.028,.056,0]),ember,coral,gold)
       }
    }
    // Wide domed buttery-enamel cloche lid head with segmented seams, copper brim, broad happy smile & arched handle.
    const u=x-.02, h=2.032, v=z-.195
    turn(u,h,v,[
       [0,0,ember],[0,.334,gold],[.024,.358,bark],[.052,.352,brass],
       [.078,.338,silk],[.198,.268,cream],[.272,.128,'#ffe898'],[.284,0,brass]
    ],14,.92,-.225)
    const hood=(a,b)=>[u+.342*sin(a),h+b-.076*sin(a),v-.314*cos(a)]
    // Vertical cloche panel ribs & warm decorative rivets.
    for(const a of [-.92,-.32,.32,.92]){
       line([hood(a,.055),hood(a,.19),hood(a*.5,.26)],.01,bark,brass,4)
       gem(...hood(a,.062),.018,.018,.018,ember,gold,cream,4)
    }
    // Broad friendly curved dark smiling slot!
    const smile=[-.42,-.16,.14,.42,.68,.92].map((a,i)=>hood(a,.102+.0095*(i-2.5)**2))
    line(smile,.022,ink,ink,5)
    // Arched brass cloche lid handle on top.
    line([[u-.085,h+.262,v],[u-.082,h+.348,v],[u+.014,h+.376,v],[u+.075,h+.312,v],[u+.056,h+.255,v]],.027,bark,gold,6)
    // Articulated copper ball-and-socket shoulders & elbows, segmented forearms & 3-fingered hands.
    for(const s of sides){
       const a=[x+s*.278,1.98,z], b=[x+s*.535,1.68,z-.115],
             c=s<0?[x-.435,1.56,6.78]:[x+.645,1.91,6.91]
       for(const p of [a,b]){
          gem(...p,.098,.094,.098,bark,brass,silk,7)
          gem(...addScaled(p,[.022,0,-.072]),.054,.053,.054,plum,ember,gold,5)
       }
       rod(a,b,.069,gold,cream,.051,6);rod(b,c,.052,brass,silk,.078,6)
       gem(...c,.098,.06,.07,bark,brass,silk)
       for(let k=-1;k<=1;k++)rod(addScaled(c,[0,0,k*.04]),addScaled(c,[.132,.048,k*.052-.036]),.022,'#ffd172',cream)
    }
    // Steaming ivory broth bowl offered gently right out over the pass!
    soup(-45.505,1.595,6.77,.158,true)
 }
 // HERO COOK 2: Round basalt Kettle Sen whisking in a russet bowl further down the counter (-48.62, 7.38).
 {
    const x=-48.62, z=7.381
    // Olive-moss leafy wrap & apron over Kettle Sen's rounded torso.
    turn(x,1.599,z,[[0,.415,'#254438'],[.125,.41,'#6f8e36'],[.32,.325,'#a6bc48'],[.39,.195,teal]],9)
    blade([x-.23,1.96,z-.12],[x+.32,1.62,z-.3],[.11,.075,0],[0,0,-.34],teal,'#86af40',lime)
    blade([x+.22,1.94,z-.12],[x-.26,1.64,z-.28],[.09,-.06,0],[0,0,-.3],teal,'#66963a','#b7d95c')
    // Smooth faceted warm-basalt pebble head with tiny glossy eyes & warm amber glints.
    gem(x,2.10,z,.362,.232,.278,'#463542','#756665','#cbb79f',11,.085)
    for(const s of sides){
       gem(x+s*.148+.04,2.10,z-.242,.054,.058,.045,ink,plum,bark,6)
       gem(x+s*.148+.04,2.107,z-.274,.025,.026,.024,brass,silk,cream,5)
       const elbow=[x+.435*s,1.76,z-.18], hand=s>0?[x+.135,1.712,z-.526]:[x-.115,1.97,z-.462]
       rod([x+s*.235,1.875,z],elbow,.108,teal,'#789033',.084)
       rod(elbow,hand,.041,bark,'#cb8959',.054)
       gem(...hand,.061,.063,.068,bark,'#e09352',silk,5)
    }
    // Gentle serene smile on Kettle Sen's basalt face.
    line([[x-.055,2.01,z-.262],[x+.03,1.995,z-.268],[x+.11,2.01,z-.262]],.012,ink)
    // Russet ceramic mixing bowl with golden broth/batter + wire balloon whisk caught mid-turn.
    turn(x+.078,1.685,z-.48,[[0,.094,plum],[.072,.15,bark],[.136,.168,'#d47638'],[.148,.138,gold],[.148,0,'#f29f30']],10)
    steam(x+.078,1.85,z-.48,.95)
    rod([x-.158,2.06,z-.45],[x-.045,1.915,z-.492],.023,bark,gold,.018,5)
    for(const s of [-1,0,1])line([[x-.045,1.915,z-.492],[x+s*.06,1.85,z-.492],[x+.072,1.805,z-.474]],.007,silk,cream,4)
 }

}
