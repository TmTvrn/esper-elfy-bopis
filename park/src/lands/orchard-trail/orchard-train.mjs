// Orchard station: the ruby-plum and buttercream express train and its seated riders.
import {addScaled} from '../../core/points.mjs'
import {aroundCircle} from '../../core/lists.mjs'
import {cos,sin} from '../../core/scene-context.mjs'

export function buildOrchardTrain({quad,gem,line,brass,sub,tri,tquad,ink,rod,tdisc,box,lamp,aqua,orb,loft,disc,hoop,mul,gold}){
 // ---- ARTICULATED RUBY-PLUM & BUTTERCREAM EXPRESS TRAIN ----
 // Winged-seed brass roundel (works along platform side z or angled nose cheeks).
 function emblem(x,y,z,sc=1){
   for(const s of [-1,1])for(let i=0;i<3;i++){
     const a=(.47-i*.088)*sc
     quad([x+s*.101*sc,y+(.09-i*.09)*sc,z],[x+s*a,y+(.235-i*.125)*sc,z],[x+s*(a-.064*sc),y+(.116-i*.124)*sc,z],[x+s*.111*sc,y+(.019-i*.09)*sc,z],'#ac4c23','#ffdc50','#ea8122','#ae5224')
   }
   gem(x,y,z,.132*sc,.208*sc,.033*sc,'#ac4924')
   gem(x,y+.01*sc,z-.021*sc,.102*sc,.184*sc,.042*sc,'#ffb415')
   gem(x-.025*sc,y+.056*sc,z-.058*sc,.025*sc,.078*sc,.018*sc,'#ffffa6')
 }
 // Car end caps taper into the roof. The lower jaw stays tight to the original shell.
 function cab(s){
   // Short overhang retains both lamps at the left edge of the oblique platform view.
   const point=(x,y,z)=>[s*(10.1+(x>0?x*.34:x)),y,60+z]
   const tiers=[
     [-.19,-.02,.25,1.48,'#38213b'],[.01,.05,.48,1.69,'#523253'],
     [.22,.16,.72,1.7,'#e57b2c'],[.9,.15,.68,1.7,'#ffbd39'],
     [1.05,.12,.65,1.7,'#9f2546'],[1.15,.08,.64,1.705,'#391d42'],
     [2.27,.03,.21,1.69,'#201a3b'],[2.39,.07,.3,1.71,'#fa452a'],
     [2.7,.03,.19,1.68,'#ff6b22'],[2.9,-.56,-.48,1.18,'#d82c58']]
   const profiles=tiers.map(([h,a,b,w])=>[point(-.42,12+h,-w),point(a,12+h,-w),point(b,12+h,-w*.67),point(b+.045,12+h,0),point(b,12+h,w*.67),point(a,12+h,w),point(-.42,12+h,w)])
   for(let i=1;i<profiles.length;i++){
     const lo=profiles[i-1],hi=profiles[i]
     for(let j=0;j<6;j++){
       let A=tiers[i][4],B=A
       if(i===6){A=['#143d57','#18718b','#0e798e','#28c5d6','#2ea8c2','#174259'][j];B='#0d2748'}
       if(i===3){A=j===0||j===5?'#f5dfa2':j%2?'#c05425':'#f2842c';B=j===0||j===5?'#fff3c4':j%2?'#ffad28':'#ffe170'}
       if(i===8){A='#ffb22c';B=j%2?'#df1e53':'#ff5b2e'}
       if(i===9){A=j%2?'#c92252':'#f2463a';B='#8b1a44'}
       quad(lo[j],lo[j+1],hi[j+1],hi[j],A,A,B,B)
     }
   }
   // Crisp brass crown spine, windshield brow molding and vertical mullions.
   line([profiles[7][3],profiles[8][3],profiles[9][3]],.042,brass,6)
   line([profiles[6][1],profiles[6][2],profiles[6][3],profiles[6][4],profiles[6][5]],.036,brass,6)
   line([profiles[4][1],profiles[4][2],profiles[4][3],profiles[4][4],profiles[4][5]],.028,brass,5)
   for(const j of [1,3,5])line([profiles[5][j],profiles[6][j]],.042,brass)
   // Subtle recessed cab driver seat & dash silhouette inside the wraparound glass.
   for(const k of [-1,1]){
     const a=profiles[5][3+k],b=profiles[5][3],c=profiles[6][3+k],d=profiles[6][3]
     const mix=(p,q,t,off=.009)=>addScaled(addScaled(p,sub(q,p),t),[s*off,0,0])
     // Dark cockpit silhouette behind specular reflections.
     const p0=mix(a,b,.32,.003),p1=mix(a,b,.64,.003),p2=mix(c,d,.78,.003),p3=mix(c,d,.46,.003)
     quad(p0,p1,addScaled(p1,[0,.42,0]),addScaled(p0,[0,.38,0]),'#0e1c36','#102440','#183254','#0d1d38')
     // Planar cyan-mint specular streaks + translucent glass sheen.
     quad(mix(a,b,.14),mix(a,b,.44),mix(c,d,.84),mix(c,d,.65),'#3be4ec','#82f7fc','#3e8cb5','#2c6a96')
     tri(mix(a,b,.58),mix(a,b,.69),mix(c,d,.93),'#a6ffff','#94f4f0','#316188')
     tquad(mix(a,b,.08,.014),mix(a,b,.92,.014),mix(c,d,.92,.014),mix(c,d,.08,.014),'#79f6ff','#c8ffff','#38a2c4','#2e7fa6')
     // Swept brass petal ribs on the scarlet roof crown.
     line([profiles[7][3],profiles[8][3+k],profiles[9][3+k]],.039,brass)
     // Sculpted 3D double-sided aerodynamic ear-fin crests with thickness and sunlit gold bevels.
     // Tall winged-seed ears, the train's silhouette on the 04/04 sheet.
     const ear=(x,y,z)=>point(-.36+(x+.36)*1.7,14.72+(y-14.77)*1.9,z)
     const root=ear(-.36,14.77,k*.48),tip=ear(-1.24,15.39,k*.92),lead=ear(-.48,15.27,k*.72),trail=ear(-.78,14.92,k*.64)
     const out=ear(-.68,15.13,k*1.02),inn=ear(-.64,15.08,k*.66)
     tri(root,tip,out,'#a21f44','#ffa63a','#fa442a');tri(root,lead,out,'#c52542','#ffc43d','#ff8c20');tri(lead,tip,out,'#ffe45e','#fff6a0','#ff7834')
     tri(root,trail,out,'#7b173c','#b8294a','#e84434');tri(trail,tip,out,'#a92145','#ff9438','#f55a2e')
     tri(root,tip,inn,'#6a1536','#d6522e','#a52146');tri(root,lead,inn,'#8a1d42','#f29e32','#c93836');tri(lead,tip,inn,'#f2c444','#ffe982','#d95b2e')
     line([root,lead,tip],.018,'#ffdf78',4)
     // Deep recessed brass headlight bezel housings with fluted rims, amber reflector & sunlit lens.
     for(const [u0,u1,r,c,seg] of [
       [.52,.72,.272,ink,12],[.70,.78,.244,brass,12],[.77,.815,.218,'#ffcb48',12],
       [.805,.832,.182,'#ff9418',12],[.828,.846,.142,'#ffe75a',10],[.842,.854,.086,'#ffffd4',8]
     ])rod(point(u0,12.58,k*.94),point(u1,12.58,k*.94),r,c,seg)
     // Specular top-left glint + subtle translucent headlamp bloom halo.
     gem(...point(.852,12.64,k*.94-.045),.038,.038,.038,'#ffffff')
     const hc=point(.86,12.58,k*.94)
     tdisc(hc,aroundCircle(10,a=>[hc[0],hc[1]+.31*cos(a),hc[2]+.31*sin(a)]),'#fff49e','#ff9e2c')
   }
   // Recessed lower nose vent grille between the headlamps.
   for(let j=-2;j<=2;j++)box(...point(.75,12.44+j*.055,0),.06,.024,.64,ink)
   // Side-mounted winged-seed emblem on the platform-facing buttercream nose cheek.
   if(s<0)emblem(-9.82,12.56,58.29,.76)
   // Chunky articulated coupler, brass bumper lugs and glowing turquoise hover shoe light.
   box(...point(.44,11.91,0),.34,.27,.58,ink)
   box(...point(.88,11.91,0),.13,.24,.44,'#6d4567')
   for(const k of [-1,1])box(...point(.85,11.92,k*.24),.16,.14,.07,'#d87e34')
   lamp(...point(.7,11.735,0),.16,.058,.52,aqua)
 }
 for(const s of [-1,1])cab(s)

 // Helper for sculpted low-poly alien commuters seated inside the hollow coaches (visible through doorways & windows).
 function seatedRider(x,z,bodyC,headC,hiC,crestC,faceZ=-1){
   orb(x,12.82,z,.17,.22,.16,bodyC,ink,hiC,8)
   orb(x,13.17,z+faceZ*.03,.155,.15,.145,headC,ink,hiC,8)
   for(const s of [-1,1]){
     gem(x+s*.065,13.19,z+faceZ*.15,.032,.038,.026,'#181228')
     gem(x+s*.055,13.205,z+faceZ*.17,.012,.014,.012,'#ffffff')
     rod([x+s*.07,13.29,z],[x+s*.13,13.42,z-faceZ*.04],.022,crestC,5)
   }
 }

 for(let x of [-7,0,7]){
   box(x,11.96,60,6.14,.21,3.02,ink)
   box(x,14.77,60,6.16,.15,3.28,'#af304e')
   box(x,14.88,60,5.97,.12,2.58,'#e94c42')
   // Sculpted ruby-plum aerodynamic roof fairing pods along each coach crown.
   for(const u of [-1.45,1.45]){
     loft(x+u,60,[[14.92,.58,.68,'#9d2647'],[15.05,.46,.52,'#e23e4a'],[15.11,.24,.28,'#ff9b36']],8)
   }
   for(let s of [-1,1]){
     const Z=60+s*1.661
     lamp(x,14.7,Z,6.13,.071,.066,'#ff962a')
     lamp(x,14.406,Z,6.11,.073,.039,'#a84b32')
     box(x,12.16,Z,6.12,.06,.042,'#4b2345')
     for(let j=-1;j<=1;j++){
       if(s<0&&j)continue
       const X=x+j*1.8,z=60+s*1.721
       const point=(u,h,o=0)=>[X+u,13.7+h,z+s*o]
       quad(point(-.69,-.447),point(.69,-.447),point(.69,.447),point(-.69,.447),'#58e7da','#1597ad','#0b3e5e','#176884')
       // Warm backlit passenger silhouette peering out through the platform-side center windows.
       if(s<0&&j===0){
         const sx=x===-7?.16:x===0?-.14:.12
         // Soft warm interior cabin glow band behind the silhouette.
         quad(point(-.64,-.42,.0015),point(.64,-.42,.0015),point(.64,.16,.0015),point(-.64,.16,.0015),'#17586c','#1a6b7d','#123f58','#10364c')
         // Alien commuter silhouette peering out the window (ears/crest + shoulders + glossy eyes).
         disc([X+sx,13.66,z-.0025],hoop(X+sx,13.66,z-.0025,.16,.001,10),'#193657')
         quad(point(sx-.26,-.43,.0025),point(sx+.26,-.43,.0025),point(sx+.18,-.06,.0025),point(sx-.18,-.06,.0025),'#152d4b','#1c3d62','#25537c','#1a395c')
         tri(point(sx-.15,.08,.0026),point(sx+.15,.08,.0026),point(sx,.26,.0026),'#1d4468','#285c84','#35799e')
         for(const e of [-1,1]){
           tri(point(sx+e*.08,.12,.0026),point(sx+e*.18,.28,.0026),point(sx+e*.14,.04,.0026),'#24567c','#499ec0','#1d4568')
           quad(point(sx+e*.06-.025,-.01,.003),point(sx+e*.06+.025,-.01,.003),point(sx+e*.06+.025,.04,.003),point(sx+e*.06-.025,.04,.003),'#9df7f0')
         }
       }
       for(const k of [-1,1]){
         const a=.25*k
         quad(point(a-.43,-.443,.004),point(a-.23,-.443,.004),point(a+.36,.444,.004),point(a+.26,.444,.004),'#8afff8','#51dedf','#2996b2','#4ac4d4')
         lamp(X+k*.71,13.7,z,.045,.92,.021,'#963e54')
         lamp(X,13.7+k*.474,z,1.43,.041,.019,k===1?'#ffd776':'#db5a3c')
       }
     }
     for(let e of [-1,1]){
       box(x+e*2.798,12.344,Z,.58,.078,.05,'#db6943')
       box(x+e*2.798,12.869,Z,.58,.048,.05,'#b23352')
     }
   }
   emblem(x,12.61,58.313)
   box(x,12.239,58.338,2.15,.062,.05,'#b44943')
   lamp(x,14.524,58.335,.78,.108,.045,'#ffb82d')
   for(let s of [-1,1]){
     const X=x+s*1.8
     // Jamb faces grow outward into the solid piers, never into the 1.4 m opening.
     for(const e of [-1,1]){
       const a=X+e*.779
       box(a,13.165,58.317,.15,1.922,.075,'#c82c3f')
       box(X+e*.855,13.165,58.325,.052,1.88,.062,'#881e3a')
       lamp(X+e*.722,13.16,58.26,.037,1.87,.056,'#ff962e')
       lamp(X+e*.811,13.163,58.27,.022,1.84,.03,aqua)
       // Recessed vermilion pocketed sliding door handle notch & brass rail trim.
       rod([X+e*.745,12.82,58.36],[X+e*.745,13.48,58.36],.018,brass,5)
     }
     box(X,14.244,58.305,1.71,.26,.083,mul)
     lamp(X,14.163,58.252,1.37,.054,.053,'#fff5ac')
     for(let j=-1;j<=1;j++)gem(X+.102*j,14.295,58.244,.037,.035,.022,j===0?aqua:'#ffd548')
   }
   // Warm illuminated cabin interior fittings: backlit route strip, hand loops, coral-plum seats & far-bench riders.
   lamp(x,14.02,61.47,5.46,.095,.033,'#4c3257')
   lamp(x,14.22,61.46,5.42,.14,.025,'#ffcf74')
   rod([x-2.72,14.269,61.015],[x+2.72,14.269,61.015],.032)
   for(let j=-3;j<=3;j++){
     const a=x+j*.762
     lamp(a,13.97,61.418,.06,.062,.05,[aqua,gold,'#ff306b'][Math.abs(j)%3])
     rod([a,14.27,61.015],[a,14.11,61.015],.019)
     line(aroundCircle(10,t=>[a+.086*cos(t),14.023+.086*sin(t),61.015]).concat([[a+.086,14.023,61.015]]),.016,'#ffbc42',4)
     box(a,12.986,61.388,.709,.578,.066,j%2?'#e8445d':'#ef7056')
     box(a,12.573,61.239,.704,.052,.447,j%2?'#921852':'#b2244f')
   }
   // Platform-side ceiling grab loops over the center pier bench only (100% clear of open doors!).
   rod([x-.88,14.27,58.96],[x+.88,14.27,58.96],.028)
   for(const u of [-.55,0,.55]){
     rod([x+u,14.27,58.96],[x+u,14.09,58.96],.017)
     line(aroundCircle(10,t=>[x+u+.082*cos(t),14.005+.082*sin(t),58.96]).concat([[x+u+.082,14.005,58.96]]),.015,'#ffca4b',4)
   }
   for(const j of [-1,1])rod([x+j*2.66,13.19,61.02],[x+j*2.66,14.27,61.02],.026)
   // Seated interior commuters on the far bench (z=61.0, completely clear of aisle & doors, visible through open doorways!).
   if(x===-7){
     seatedRider(-8.65,61.02,'#2d6d82','#52c5be','#b5fff4','#ffae38')
     seatedRider(-5.45,61.02,'#7a2c5a','#e88496','#ffd3bd','#ffda55')
   }else if(x===0){
     seatedRider(-1.62,61.02,'#36468c','#6b83e6','#b6c8ff','#ffb53c')
     seatedRider(1.68,61.02,'#8f3b2e','#f29e4c','#ffea94','#74f0b8')
   }else{
     seatedRider(5.35,61.02,'#265b6e','#4ab5b8','#a3f5e8','#ff9c42')
     seatedRider(8.62,61.02,'#6e2c52','#cf6f94','#ffc7d4','#ffe066')
   }
 }
 // Articulated accordion bellows couplings between cars.
 for(const x of [-3.5,3.5]){
   box(x,13.24,60,.798,2.38,2.86,ink)
   for(const u of [-.27,-.09,.09,.27])box(x+u,13.26,60,.096,2.46,3,'#543150')
   for(const u of [-.34,.34])lamp(x+u,14.52,58.48,.055,.12,.06,'#ffb83b')
 }
}
