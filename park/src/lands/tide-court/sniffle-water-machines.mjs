// The bubble columns, lever, screw-driven workers, buttons, splash crown, gauge and pier visitors of the Sniffle cabinet.
import {cos,sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

export function buildSniffleWaterMachines({mist,blue,aqua,sides,seeThrough,pipe,bead,white,brass,spin,copper,gold,sun,cream,cherry,dapple,face,box,berry,sparkle,brown,plum,shell,pink,ink,arc,pi,useBatch,guest,disc,violet,drop}){

 // Twin flanking glass bubble-tube columns: brass caps, swirling aqua water gradients, rising pearl bubbles & return hoses.
 const hose=[mist,blue,0x056b9d,0x0954a0,aqua,0x5efded]
 for(const s of sides){
   const x=.975*s, z=.093
   const path=(s<0?[[1.712,.824,-.15],[1.48,.824,-.15],[1.39,.873,-.15],[1.35,1.04,-.15],[1.34,1.47,-.12],[1.29,1.616,-.1],[1.2,1.695,-.07],[.782,1.695,-.07]]:
     [[1.12,.788,-.233],[1.136,1.012,-.233],[1.237,1.174,-.212],[1.341,1.26,-.175],[1.4,1.401,-.122],[1.354,1.57,-.07],[1.224,1.695,-.07],[.782,1.695,-.07]]).map(([u,y,z])=>[s*u,y,z])
   seeThrough(()=>pipe(path,.074,mist,7))
   pipe(path,.047,hose,6)
   for(let bi=1;bi<path.length-1;bi++){
     const [a,y,d]=path[bi]
     bead(a,y+.008,d+.048,.017,.021,.016,mist,white,6)
     bead(a-s*.026,y-.018,d+.045,.011,.013,.011,aqua,mist,5)
   }
   pipe([[x,2.505,z],[x,2.605,z],[s*.914,2.652,z],[s*.832,2.652,z],[s*.761,2.556,z],[s*.761,2.176,z]],.03,brass)
   for(const h of [1.306,1.706,2.1])pipe([[s*.74,h,.035],[x,h,.08]],.054,brass)
   for(const [y,r] of [[1.167,.134],[1.463,.172],[1.595,.064],[1.792,.182],[2.482,.184]]){
     spin(x,y,z,[[-.042,.8*r,.8*r,copper],[-.022,r,r,gold],[.019,r,r,sun],[.032,.82*r,.82*r,copper]],10)
   }
   // Ornate stepped brass cap & dome finial crowning each glass bubble tube.
   spin(x,2.505,z,[[0,.165,.165,gold],[.028,.138,.138,sun],[.054,.082,.082,copper],[.075,.046,.046,gold]],10)
   for(let r=0;r<6;r++){
     const a=tau*r/6
     bead(x+.155*cos(a),2.486,z+.155*sin(a),.013,.013,.013,sun,cream,5)
   }
   // Tapered brass funnel + miniature pressure gauge dial on the waist spigot.
   spin(x,0,z,[[1.606,.038,.038,copper],[1.699,.064,.064,sun],[1.78,.154,.154,gold]],10)
   bead(x,1.695,z+.082,.042,.042,.018,copper,gold,8)
   bead(x,1.695,z+.096,.031,.031,.008,cream,white,8)
   pipe([[x,1.695,z+.104],[x+s*.02,1.712,z+.104]],.004,cherry,4)
   seeThrough(()=>spin(x,0,z,[[1.176,.11,.11,mist],[1.455,.152,.152,aqua],[1.481,0,0,aqua],[1.8,.152,.152,mist],[2.48,.152,.152,mist]],10))
   for(const [a,b] of [[1.218,1.419],[1.831,2.45]]){
     pipe([[x-.094,a,z+.088],[x-.105,b,z+.104]],.009,white,4)
     dapple(()=>face([[x-.112,a,z+.106],[x-.076,a,z+.128],[x-.084,b,z+.128],[x-.118,b,z+.106]],[aqua,white,mist,aqua]))
     for(let j=0;j<(a>1.4?8:3);j++)box(x+.063,a+.06+j*.068,z+.142,j%2?.081:.049,.011,.008,cream)
   }
   // Lower catch-cup swirling aqua water gradient & rising pearl bubbles.
   spin(x,0,z,[[1.182,.088,.088,0x0e62a8],[1.26,.106,.106,blue],[1.345,.12,.12,aqua],[1.372,0,0,mist]],10)
   pipe([[x,1.599,z],[x,1.339,z]],.023,hose)
   for(let j=0;j<8;j++){
     const a=j*2.35+s, h=1.22+(j/8)*.21
     bead(x+.078*cos(a),h,z+.078*sin(a),.015+.007*(j%3),.018+.007*(j%3),.015+.007*(j%3),j%2?mist:aqua,white,6)
   }
   // Upper bubble-tube swirling aqua-to-turquoise gradient, helical swirl ribbon, rising pearl bubbles & jewel float.
   const y=s<0?2.215:1.975
   spin(x,0,z,[[1.814,.128,.128,0x0c5c9e],[1.814+(y-1.85)*.55,.128,.128,0x19b8d8],[y-.05,.128,.128,0x5bf7ee],[y-.036,0,0,mist]],10)
   const helix=Array.from({length:13},(_,k)=>{
     const t=k/12, a=t*tau*1.45*s+.4
     return [x+.108*cos(a),1.84+t*(y-1.88),z+.108*sin(a)]
   })
   seeThrough(()=>pipe(helix,.016,[aqua,mist,0x64f2ff,white],5))
   for(let b=0;b<10;b++){
     const a=b*1.95*s+.6, by=1.85+b*.056
     const br=.012+.008*(b%3)
     bead(x+.086*cos(a),by,z+.086*sin(a),br,br*1.12,br,b%3?mist:0x7cfcff,white,6)
   }
   bead(x,y,z,.128,.132,.128,s<0?berry:0xee671e,s<0?0xff5ac4:sun,8)
   sparkle(x-.067,y+.05,z+.124,.044,white)
 }
 // Counterweighted lever above the valve box in the gap to the left.
 box(-1.036,.235,.058,.462,.423,.468,brown,berry)
 box(-1.036,.443,.056,.494,.038,.476,gold,sun)
 box(-1.036,.23,.299,.386,.333,.025,plum,cherry)
 shell(-1.036,.121,.325,.21,0xe5a8ef)
 const lever=[-.877,1.016,.227]
 pipe([[-.922,.465,.195],lever],.024,brass)
 bead(...lever,.06,.063,.06,cherry,pink,8)
 // Two screw-driven workers. The round one leans over the existing mango ring.
 for(const right of [false,true]){
   const x=right?1.085:-1.116,y=right?.849:.464,z=right?-.126:.129
   const skin=right?0xffa722:0xf4515c, hi=right?0xffef54:0xff9493
   for(let k=-1;k<=1;k++){
     const u=x+k*.073,d=z+(k?.011:-.052)
     bead(u,y+.021,d,.04,.023,.039,copper,gold)
     pipe(Array.from({length:12},(_,i)=>[u+.022*cos(i*1.6),y+.025+i*.011,d+.022*sin(i*1.6)]),.009,brass,4)
   }
   spin(x,y,z,[[.114,.143,.114,berry],[.141,.15,.118,hi],[.159,.127,.106,skin],[.31,.078,.078,hi,.037],[.326,0,0,hi,.037]])
   const hx=x+.058,hy=y+.348
   bead(hx,hy,z,.133,.13,.132,skin,hi,8)
   if(!right)spin(hx,hy,z,[[.03,.151,.144,skin],[.108,.112,.113,hi,-.036],[.199,0,0,pink,-.192]],7)
   bead(hx+.053,hy,z+.09,.091,.076,.061,ink,plum)
   for(const s of sides){
     bead(hx+.055+s*.036,hy+.01,z+.145,.013,.023,.009,gold,sun)
     const tip=[hx+(right?s*.065:-.128),hy+(right?.179:.202),z+s*.049]
     pipe([[hx,hy+.08,z],tip],.01,brass)
     bead(...tip,.022,.024,.022,gold,sun)
     const hand=right?[1.266+s*.029,.887,-.135+s*.033]:[-.882,.946+s*.034,.218+s*.018]
     pipe([[hx,y+.259,z+s*.08],[x+.113,y+(right?.137:.328),z+s*.127],hand],.031,skin)
     bead(...hand,.042,.039,.037,hi,cream)
     pipe(arc(x-.175,y+.251+s*.04,z,.039,.039,0,tau,7),.01,brass,4)
   }
   pipe([[x-.06,y+.25,z],[x-.142,y+.25,z]],.013,brass)
 }
 // The three original inflatable buttons seat over the new plungers with gleaming brass collars.
 for(const [x,c] of [[1.29,0xffad18],[1.64,0x227be8],[1.99,0xc64ef6]]){
   spin(x,0,-.169,[[.806,.106,.106,copper],[.818,.102,.102,gold],[.825,.088,.088,ink],[.854,.089,.089,c],[.874,0,0,cream]],10)
 }
 // Crown splash arcing up from the pressed yellow button toward the umbrella canopy.
 for(let j=0;j<9;j++){
   const a=tau*j/9,t=.22+.12*sin(j*2.48)+(j%3===0?.11:0)
   const tip=[1.32+.19*cos(a),.885+t,-.149+.125*sin(a)]
   pipe([[1.303,.862,-.156],[1.327+.095*cos(a),.925,-.149+.085*sin(a)],tip],.013,hose,4)
   bead(...tip,.017,.03,.018,aqua,mist)
   if(j%2===0)sparkle(tip[0],tip[1]+.04,tip[2]+.02,.024,white)
 }
 const route=arc(2.074,.897,-.342,.339,.343,.04,2.95,13)
 pipe(route,.024,hose,5)
 seeThrough(()=>pipe(route,.044,mist,6))
 bead(...route[3],.04,.041,.039,gold,sun)
 // Rainbow pressure gauge with gilded brass outer bezel arch and bold red-zone needle.
 pipe(arc(1.77,.883,-.296,.246,.246,.16,2.96,12),.016,brass)
 for(let j=0;j<7;j++){
   const a=.22+.386*j
   const at=(a,r)=>[1.77+cos(a)*r,.883+sin(a)*r,-.303]
   face([at(a,.151),at(a+.367,.151),at(a+.367,.233),at(a,.233)],[ink,ink,[cherry,pink,gold,sun,0xceff54,0x76ec96,aqua][j],white])
 }
 pipe([[1.77,.875,-.288],[1.958,1.018,-.288]],.014,cherry)
 bead(1.77,.889,-.28,.038,.038,.029,gold,sun)
 box(1.75,.716,.193,1.657,.029,.023,copper,sun)
 box(1.75,.741,.178,1.665,.025,.033,0x433b95,0x897cff)
 box(1.75,.692,.195,1.64,.014,.014,0x64df2c,0xb8ff4a)
 // Recessed art either side of the Puddlepuff legend, behind the knee space, plus corner brass rosettes.
 for(const s of sides){
   box(1.75+s*.784,.336,.079,.052,.67,.024,0x162058,0x4261c3)
   shell(1.75+s*.782,.472,.098,.088,pink)
   bead(1.75+s*.79,.722,.206,.028,.028,.018,gold,sun,6)
   pipe(arc(1.75+s*.71,.66,.194,.046,.032,0,pi,6),.009,brass)
 }
 // Caregiver & distant sunlit-pier park visitors belong to people0.
 useBatch(guest)
 const ux=2.532,uz=.314
 disc(ux,.009,uz,.174,.151,0x1c1739,0x2b585d)
 for(const s of sides){
   const x=ux+s*.074,z=uz+s*.056
   spin(x,0,z,[[.028,.056,.068,0x201541],[.104,.056,.072,0x4443af],[.327,.066,.071,0x333789],[.336,.072,.072,0x9b9de6],[.345,.06,.067,ink],[.43,.054,.056,cherry],[.617,.078,.081,0xc55049]],8)
   bead(x-.031,.064,z+.029,.093,.061,.078,0x292060,0x6660d0)
   pipe([[x-.042,.11,z+.052],[x-.046,.29,z+.052]],.008,0x95b8ff,4)
 }
 spin(ux,0,uz,[[.492,.169,.146,0x203f59],[.527,.185,.157,0x87dbbd],[.57,.176,.15,0xd2ffc1],
   [.966,.117,.114,0x45bfad],[1.147,.149,.133,0x95eec2,-.034],[1.21,.061,.07,cream,-.056],[1.351,.053,.047,cherry,-.091]],10)
 for(const s of sides){
   face([[ux-.077,1.04,uz+.125],[ux-.077+s*.09,1.185,uz+.096],[ux-.079,1.228,uz+.069]],[0x278f93,cream,sun])
 }
 const grip=[2.23,1.047,.302]
 pipe([[2.393,1.142,.293],[2.333,.963,.293],grip],.055,0x75d7ac,7)
 pipe([[2.621,1.127,.359],[2.656,.935,.439],[2.427,1.008,.454]],.067,0x75d7ac,7)
 for(const [x,y,z] of [[2.325,.982,.299],[2.527,.98,.45]]){
   bead(x,y,z,.079,.074,.071,0x6ea384,cream)
 }
 // Folded towel with two woven stripes over the nearer wrist.
 spin(2.484,0,.477,[[.656,.087,.053,cream],[.681,.087,.053,violet],[.698,.084,.052,cream],
    [.72,.083,.049,violet],[.742,.084,.05,cream],[.953,.067,.041,0xffdfac],[1.06,.071,.051,cream],[1.074,0,0,sun]])
 bead(2.385,1.026,.448,.065,.068,.046,cherry,0xff815d)
 const hx=2.374,hy=1.402
 for(let j=-2;j<=2;j++){
   const a=.524*j+.46,r=.354-.029*Math.abs(j)
   const point=(u,v,w)=>[hx+u*cos(a)+v*sin(a),hy-u*sin(a)+v*cos(a),uz+w]
   const outline=[[0,0],[-.102,r*.629],[-.09,r*.89],[-.041,r],[.048,r],[.095,r*.876],[.107,r*.643]]
   for(let i=0;i<outline.length;i++){
     const p=point(...outline[i],0),q=point(...outline[(i+1)%outline.length],0)
     face([p,q,point(0,r*.69,.086)],[0xffa276,0xff7452,i<3?0xffc49c:0xf75248])
     face([p,q,point(0,r*.66,-.079)],[pink,berry,cherry])
   }
 }
 bead(hx,hy,uz,.161,.174,.135,berry,0xff6b4b,9)
 bead(hx-.062,hy-.019,uz+.081,.127,.118,.096,ink,0x3d142e,9)
 for(const s of sides)bead(hx-.106+s*.047,hy-.029-s*.012,uz+.165+s*.016,.023,.04,.017,gold,sun)
 // Brass crook actually passes through the mitt, up to a glowing pleated citrus-yellow canopy.
 const cap=[1.553,1.793,-.003]
 pipe([[2.213,.917,.311],[2.249,.884,.317],[2.308,.892,.339],[2.328,.932,.342],grip,[2.043,1.445,.143],[1.925,1.626,.058],cap],.014,brass)
 bead(...grip,.058,.066,.054,cherry,0xff765b)
 for(let j=-1;j<=1;j++)bead(2.204,1.048+j*.026,.343,.039,.018,.016,berry,0xff7954)
 const canopy=(a,r,h)=>[cap[0]+r*cos(a),cap[1]+h+r*.222*cos(a),cap[2]+r*sin(a)]
 for(let i=0;i<10;i++){
   const a=tau*i/10,b=tau*(i+1)/10
   const p=canopy(a,.468,-.245),q=canopy(b,.468,-.245),v=canopy((a+b)/2,.454,-.196)
   const u=canopy(a,.305,-.093),w=canopy(b,.305,-.093)
   face([cap,u,w],[cream,i%2?0xffcc22:0xffe43a,sun])
   face([u,p,v],[sun,0xf49c24,gold])
   face([u,w,v],[cream,0xfff266,0xffc214])
   face([w,v,q],[sun,gold,0xec8b18])
   pipe([cap,u,p,v,q],.006,cream,4)
   if(i%2===0){
     drop(p[0],p[1]-.067,p[2],.024)
     drop(p[0],p[1]-.16-(i%4)*.04,p[2],.016,aqua,white)
   }
 }
 // Splash droplets bouncing off the top of the yellow umbrella canopy.
 for(const [dx,dy,dz] of [[-.14,.04,.12],[-.02,.08,.18],[.11,.05,.09],[-.22,-.03,.04]]){
   bead(cap[0]+dx,cap[1]+dy,cap[2]+dz,.016,.024,.016,aqua,white,5)
 }
 bead(...cap,.045,.055,.043,gold,sun)
 // Miniature colorful alien park visitors strolling along the distant sunlit lagoon pier.
 for(const [px,coat,head,h] of [
   [-3.68,0xff6b96,0x7ce6ff,.175],[-3.42,0x64d6ff,0xffdf6c,.15],
   [-2.82,0xffc842,0xc898ff,.165],[-1.58,0x8df096,0xff9ec4,.16],
   [-1.08,0xb484ff,0xffee88,.17],[1.06,0xff825e,0x8af6ff,.165],[1.96,0x5ec8ff,0xff96c8,.155]
 ]){
   const py=1.655, pz=-.256
   spin(px,py,pz,[[0,.028,.018,ink],[.045,.034,.022,coat],[.105,.024,.018,coat],[.115,0,0,cream]],6)
   bead(px,py+h*.76,pz,.029,.031,.02,head,white,6)
   pipe([[px,py+h*.92,pz],[px+.014,py+h*1.12,pz]],.004,gold,4)
 }
 return {hose}
}
