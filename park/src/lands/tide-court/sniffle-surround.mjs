// Around the Sniffle cabinet: the Splash Targets trim, prize shelving, sunlit deck, lagoon backdrop and bunting.
import {sin,cos,ctx} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

export function buildSniffleSurround({useBatch,paint,box,mist,pipe,brass,sides,spin,copper,gold,sun,bead,sparkle,white,blue,hose,aqua,useFrame,berry,cream,plum,pink,ink,face,seeThrough,arc,shade,drop,shell,disc,colour,dapple,pi,mount,glass,group,dapples,guest}){
 useBatch(paint)

 // Keep the existing target pivots and shot. Trim the Splash Targets basin, corner bolsters,
 // glowing splash jet, red/green target enamel accents, and overhead amber score abacus.
 box(-2.75,.882,.49,2.086,.04,.043,0x1b3699,0x6ca8ff)
 box(-2.75,.9,.49,2.083,.009,.047,0xbcdbff,mist)
 box(-2.75,.855,.512,2.06,.016,.014,0x6be028,0xb8ff48)
 pipe([[-3.77,.891,-.281],[-3.77,1.74,-.281],[-3.702,1.82,-.281],[-3.632,1.845,-.281],[-1.851,1.845,-.281],[-1.759,1.77,-.281],[-1.759,.888,-.281]],.017,brass)
 for(const s of sides){
   spin(-2.75+s*1.01,1.72,-.281,[[-.025,.032,.032,copper],[0,.038,.038,gold],[.025,.032,.032,sun]],7)
   // Corner brass & lime bumpers framing the basin without touching the SPLASH TARGETS sign.
   box(-2.75+s*1.065,.78,.485,.088,.22,.072,0x1d2b78,0x456ee0)
   box(-2.75+s*1.065,.896,.495,.098,.026,.082,copper,sun)
   bead(-2.75+s*1.065,.76,.526,.024,.024,.014,gold,sun,6)
 }
 for(let j=0;j<8;j++){
   const x=-3.52+j*.157+(j>4?.326:0)
   bead(x,1.845,-.281,.075,.082,.075,j>4?0xe6384d:0xd97418,j>4?0xff94a8:0xffe466,8)
   sparkle(x-.022,1.878,-.204,.028,white)
 }
 for(const s of sides){
   for(const k of [1,2]){
     const p=[-2.03+.171*s/k,1.732-.102/k,-.229]
     pipe([[-2.03+s*.067,1.513,-.235],p],.023,0x91cf22)
     bead(...p,.041,.041,.039,0x58b81a,0xe8ff44)
   }
   bead(-2.03+s*.022,1.392,-.12,.012,.012,.013,white)
   box(-2.75+1.114*s,.336,.474,.065,.664,.012,0x201e58,0x3257a9)
 }
 // Crimson-coral faceted starburst spikes & wet splash sparkle around the left hit target.
 for(let k=0;k<5;k++){
   const a=-.85+k*.42
   pipe([[-3.47,1.34,-.24],[-3.47+.23*sin(a),1.34+.25*cos(a),-.22]],.021,[0xe82a3c,0xff6258,0xffa890],5)
 }
 sparkle(-3.45,1.36,-.16,.048,white)
 pipe([[-2.75,1.012,.493],[-2.75,1.081,-.014]],.062,[blue,0x164290,0x252055,0x3b62ba,0x3356b4],8)
 for(const z of [.412,.347,.12])pipe([[-2.75,1.084-z*.13,z],[-2.75,1.08-z*.13,z+.035]],.073,0xaeef29,9)
 for(let i=0;i<11;i++){
   const a=i*tau/11,r=.14+.062*sin(i*7)
   pipe([[-2.75,1.065,-.207],[-2.75+r*.65*cos(a),1.105+r*.68*sin(a),-.135],[-2.75+r*cos(a),1.06+r*sin(a),-.096]],.013,hose,4)
   if(i%2===0)bead(-2.75+r*cos(a),1.068+r*sin(a),-.088,.014,.018,.014,aqua,white,5)
 }

 // Right-edge prize shelving: lower Cabinet 13 window boxes, eye-level glowing stoppered
 // pastel-water specimen jars, upper pastel vials, scalloped umbrella blister cards & warm underlighting.
 useFrame((x,y,z)=>[2.75-z,y,.25+x])
 for(const [y,h] of [[.882,.035],[1.232,.034],[1.568,.03],[1.85,.02],[.37,.025],[.122,.02]]){
   box(.603,y,-.169,1.065,h,.352,0x56244c,berry)
   box(.603,y,.014,1.067,h+.009,.03,copper,sun)
   box(.603,y+.019,.023,1.068,.006,.02,cream)
   // Warm glowing under-shelf LED strip illuminating the merchandise below.
   if(y>.8)box(.603,y-h*.55,-.05,1.02,.009,.032,sun,white)
 }
 // Tiny cream price/category icon tabs mounted on the chamfered brass shelf noses.
 for(const [py,ic] of [[.882,0xffe14a],[1.232,0x34d8ff],[1.568,0xff96c8],[1.85,0xffc83c]]){
   box(.60,.003+py,.034,.11,.052,.012,cream,white)
   bead(.60,.003+py,.043,.017,.017,.008,ic,sun,6)
 }
 box(.599,1.22,-.268,1.067,.96,.035,plum,0x903d6c)
 const jarHues=[0x58f2ff,0xc896ff,0xff8ec8,0x8effc2]
 const cloudHues=[0xf4fbff,0xb2b8d8,0xffccf0,0xe8fff0]
 for(let j=0;j<4;j++){
   const u=.207+j*.262
   const hue=[pink,0x6fceff,0xffc044,0xb797ff][j]
   // Bottom visible tier (y = 0.903): plum Cabinet 13 window boxes with shawl dolls, lime bows & key seals.
   {
     const y=.903
     box(u,y+.13,-.174,.228,.26,.021,berry,plum)
     for(const s of sides){
       box(u+s*.104,y+.131,-.081,.021,.261,.164,berry,0xac255d)
       box(u+s*.101,y+.126,.004,.008,.217,.009,copper,sun)
       box(u,y+.132+s*.112,-.081,.225,.041,.162,plum,0xc23065)
       pipe([[u,y+.26,-.096],[u+s*.044,y+.291,-.095],[u+s*.063,y+.279,-.095],[u,y+.259,-.095]],.009,0xceec44,4)
     }
     const col=[0x9796eb,0x8ebfdc,0xc7a2ec,0x88bbe5][j]
     spin(u,y,-.087,[[.04,.053,.041,berry],[.064,.057,.047,hue],[.11,.035,.03,hue],[.114,.058,.042,cream],[.142,.034,.027,sun]],6)
     bead(u,y+.161,-.08,.064,.059,.049,col,0xe7dcff,7)
     for(const s of sides){
       bead(u+.023*s,y+.167,-.034,.011,.015,.009,ink)
       bead(u+.057*s,y+.132,-.061,.017,.033,.021,col)
       bead(u+.022*s,y+.04,-.063,.019,.019,.025,0x847e9e)
       face([[u,y+.117,-.033],[u+.025*s,y+.092,-.022],[u+.057*s,y+.135,-.039]],[cream,0xc56c58,white])
     }
     seeThrough(()=>face([[u-.1,y+.04,.003],[u+.1,y+.04,.003],[u+.1,y+.22,.003],[u-.1,y+.22,.003]],0x9c84d9))
     pipe(arc(u+.082,y+.059,.02,.017,.017,0,tau,6),.005,0xeaff67,4)
     box(u+.082,y+.032,.02,.009,.033,.009,0xeaff67)
     box(u+.069,y+.02,.02,.021,.008,.009,0xeaff67)
   }
   // Eye-level middle tier (y = 1.252..1.55): glowing stoppered pastel-water specimen jars with smiling storm clouds!
   {
     const jy=1.362, jz=-.095, jCol=jarHues[j], cCol=cloudHues[j]
     // Gilded coaster base & glowing pastel-water liquid pool inside the flask.
     spin(u,1.252,jz,[[0,.076,.076,copper],[.016,.072,.072,gold],[.024,.058,.058,sun]],8)
     spin(u,jy,jz,[[-.084,0,0,shade(jCol,.72)],[-.068,.082,.082,jCol],[-.018,.094,.094,shade(jCol,1.18)],[-.012,0,0,white]],9)
     // Smiling miniature storm cloud suspended in the glowing pastel water.
     for(let i=-1;i<=1;i++)bead(u+.034*i,jy+.012+(i===0?.018:0),jz+.014,.032,.028,.026,cCol,white,6)
     for(const s of sides)bead(u+.018*s,jy+.016,jz+.042,.006,.008,.006,ink)
     if(j%2)pipe([[u,jy-.01,jz+.035],[u-.012,jy-.032,jz+.035],[u+.01,jy-.048,jz+.035]],.006,0xffe44a,4)
     else drop(u,jy-.034,jz+.036,.014,aqua,white)
     // Beveled translucent round glass flask shell, curved specular glint, brass neck clamp & cork stopper.
     seeThrough(()=>bead(u,jy,jz,.104,.108,.104,0xb8f0ff,white,9))
     pipe([[u-.068,jy-.032,jz+.076],[u-.076,jy+.018,jz+.078],[u-.052,jy+.058,jz+.072]],.007,white,4)
     spin(u,jy,jz,[[.095,.046,.046,mist],[.116,.042,.042,gold],[.128,.05,.05,sun],[.14,.034,.034,copper],[.168,.038,.038,0xd48e48],[.178,0,0,jCol]],8)
     sparkle(u-.054,jy+.054,jz+.094,.024,white)
   }
   // Upper mid shelf (y = 1.59): slender glowing pastel-water teardrop specimen vials.
   {
     const vy=1.67, vz=-.09, vCol=jarHues[(j+2)%4]
     spin(u,vy,vz,[[-.07,0,0,shade(vCol,.75)],[-.052,.052,.052,vCol],[.015,.044,.044,mist],[.065,.02,.02,gold],[.09,.026,.026,copper],[.102,0,0,sun]],7)
     seeThrough(()=>bead(u,vy-.01,vz,.06,.068,.06,0xc4f6ff,white,7))
     sparkle(u-.032,vy+.012,vz+.055,.018,white)
   }
   // Lower shelf (y = 0.219): matching stoppered pastel storm flasks below the first ledge.
   const v=.219
   spin(u,v,-.083,[[-.068,0,0,shade(jarHues[j],.7)],[-.03,.068,.068,jarHues[j]],[-.005,0,0,mist]],8)
   seeThrough(()=>bead(u,v,-.083,.084,.089,.084,0xa2dfff,mist,8))
   for(let i=-1;i<=1;i++)bead(u+.038*i,v+.012*(i===0),-.073,.032,.029,.027,hue,white,5)
   for(const s of sides)bead(u+.021*s,v+.008,-.048,.005,.007,.005,ink)
   spin(u,v,-.083,[[.063,.035,.035,blue],[.079,.042,.042,hue],[.093,.026,.026,copper],[.113,.032,.032,sun]],7)
   // Top shelf (y = 1.956): scalloped blister cards with brass peg hook, miniature umbrella & drop charm.
   box(u,1.956,-.14,.208,.188,.031,0x502045,0x9c2458)
   box(u,1.956,-.122,.192,.172,.008,copper,gold)
   box(u,1.956,-.117,.176,.156,.008,plum,berry)
   shell(u,2.028,-.114,.048,hue)
   bead(u,2.075,-.12,.015,.015,.018,gold,sun,6)
   spin(u,1.95,-.075,[[.011,.088,.046,hue],[.048,.063,.034,hue],[.069,0,0,sun]],7)
   pipe([[u,1.988,-.056],[u,1.908,-.056],[u+.018,1.902,-.056],[u+.027,1.919,-.056]],.006,brass,4)
   drop(u-.043,1.911,-.063,.016,hue)
 }
 useFrame((x,y,z)=>[x,y,z])
 // Counter end, north lip of the hull tray. Nothing extends onto the aisle.
 box(-.855,.992,2.509,.023,.144,1.52,0x45345c,0x219589)
 box(-.859,1.082,2.529,.057,.026,1.55,copper,sun)
 box(-.848,.82,2.509,.028,.18,1.48,plum,0x5a2878)
 for(let i=0;i<15;i++){
   const z=1.803+i*.092
   face([[-.847,1.043,z],[-.847,1.043,z+.083],[-.837,.954,z+.041]],[cream,0x93ffe1,0x137d92])
   box(-.871,1.096,z,.028,.003,.059,ink)
   if(i%3===1)face([[-.832,.82,z],[ -.832,.865,z+.042],[-.832,.82,z+.084],[-.832,.775,z+.042]],[gold,0x9c64ff,pink,0x58e8ff])
 }
 for(let i=0;i<6;i++){
   const z=1.911+.013*sin(3*i)
   spin(-1.047,1+i*.031,z,[[0,.083,.083,copper],[.018,.082,.082,i%2?pink:gold],[.027,.085,.085,sun],[.03,0,0,i%2?0xffa8d4:cream]],10)
 }
 pipe([[-1.02,1.057,2.229],[-1.193,1.038,2.498]],.022,brass)
 bead(-1.016,1.08,2.199,.109,.088,.095,copper,cream,8)
 disc(-1.016,1.138,2.199,.076,.071,0xee55b4,0xffa6e8,8)
 sparkle(-1.022,1.148,2.212,.028,white)

 // Sunlit weathered deck planks with crisp golden/sky-blue sunlight bands, cool cerulean shadow dapples,
 // warm gold bounce pools & scalloped bunting-shadow silhouettes. Everything stays flush & walkable.
 const deckBase=[0x2e7f8c,0x358892,0x2c7a88,0x388e95,0x31838e]
 function deckCol(x,z,j){
   const c=colour(deckBase[j%5]).clone()
   // Subtle weathered wood-grain modulation along plank length.
   const grain=.95+.07*sin(x*2.7+j*1.9)
   c.multiplyScalar(grain)
   // Diagonal sunlit sky-blue & warm golden sunlight bands sweeping from upper-left across the open deck.
   const sunBeam=Math.exp(-(((x+.28-(z-1.25)*.46)/1.68)**2))*Math.min(1,Math.max(0,(z-.05)/.72))
   const stripe=.5+.5*sin((x*.78+z*.66)*3.4)
   c.lerp(colour(0x64d6ea),sunBeam*(.32+.24*stripe))
   c.lerp(colour(0xf0e08e),sunBeam*sunBeam*(.28+.22*(1-stripe)))
   // Cool cerulean shadow dapples cast by the right prize shelves, foreground left counter, and flanking games.
   const rightSh=Math.min(1,Math.max(0,(x-1.28)/1.15))*Math.min(1,Math.max(0,(z-.25)/.7))
   const leftSh=Math.min(1,Math.max(0,(-.58-x)/.95))*Math.min(1,Math.max(0,(z-1.15)/.75))
   const backSh=Math.exp(-(((z+.15)/.48)**2))*(Math.abs(x)>.75?.72:.45)
   c.lerp(colour(0x194b7a),Math.min(.78,rightSh*.62+leftSh*.56+backSh*.48))
   // Warm gold bounce pools in front of the Sniffle brass plinth, along the brass drain & under the yellow umbrella.
   const caseGold=Math.exp(-((x/.92)**2+((z-.52)/.44)**2))
   const drainGold=Math.exp(-(((z-.865)/.26)**2))*Math.exp(-(((x-.05)/1.75)**2))
   const umbGold=Math.exp(-(((x-1.58)/.68)**2+((z-.36)/.48)**2))
   c.lerp(colour(0xe8c468),Math.min(.55,caseGold*.38+drainGold*.24+umbGold*.30))
   return c
 }
 for(let j=0;j<22;j++){
   const z=-.29+j*.25,y=.002
   const left=-3.58,right=2.723, segs=28, dx=(right-left)/segs
   for(let s=0;s<segs;s++){
     const x0=left+s*dx, x1=x0+dx
     face([[x0,y,z],[x1,y,z],[x1,y,z+.246],[x0,y,z+.246]],
       [deckCol(x0,z,j),deckCol(x1,z,j),deckCol(x1,z+.246,j),deckCol(x0,z+.246,j)])
   }
   box(-.42,.003,z+.247,6.316,.002,.004,0x214a5e)
   for(let k=0;k<3;k++){
     const x=-3.1+2.189*k+.42*(j%4)
     box(x,.004,z+.124,.005,.002,.241,0x255264)
     disc(x+.039,.005,z+.039,.009,.009,copper,sun,5)
   }
 }
 // Crisp scalloped bunting-shadow silhouettes & warm golden/sky-blue sunlight dapple ribbons on the deck.
 dapple(()=>{
   const sy=.0055
   // Two sweeping catenary rows of triangular bunting-pennant shadows across the sunlit foreground planks.
   for(const [x0,z0,x1,z1,sag,n] of [[-1.68,1.16,.68,1.72,.20,8],[.68,1.68,2.38,1.38,.16,6]]){
     for(let i=0;i<n;i++){
       const t0=i/n, t1=(i+.86)/n, tm=(t0+t1)/2
       const px0=x0+(x1-x0)*t0, pz0=z0+(z1-z0)*t0+sag*sin(t0*pi)
       const px1=x0+(x1-x0)*t1, pz1=z0+(z1-z0)*t1+sag*sin(t1*pi)
       const tipX=x0+(x1-x0)*tm+.10, tipZ=z0+(z1-z0)*tm+sag*sin(tm*pi)+.31
       face([[px0,sy,pz0],[px1,sy,pz1],[tipX,sy,tipZ]],[0x153a76,0x1d4b8c,0x22569a])
     }
   }
   // Warm sunlit golden & sky-blue light bands catching the planks between shadow swags.
   for(const [x0,z0,w,d,c0,c1] of [
     [-1.35,1.02,1.15,.22,0xffe88c,0xfff6c8],[-.15,1.18,1.35,.26,0x92f4ff,0xffe99c],
     [-.85,1.88,1.45,.28,0xffe68a,0x8ef2ff],[.65,1.98,1.12,.22,0x7eeeff,0xe4fbff]
   ]){
     face([[x0,sy+.0006,z0],[x0+w,sy+.0006,z0+.18],[x0+w+.22,sy+.0006,z0+d+.18],[x0+.22,sy+.0006,z0+d]],[c0,c1,c1,c0])
   }
 })
 for(const [x,z,w,d] of [[0,.105,1.119,.41],[-1.04,.14,.36,.35],[1.741,-.008,.931,.331],[-2.7,.17,1.22,.421]]){
   disc(x,.006,z,w,d,0x161938,0x2e5f71,16)
 }
 // Flush brass drainage channel with sunlit gold lip bevels & dark slate drain slots.
 box(.127,.005,.865,4.714,.006,.095,copper,gold)
 for(const dz of [-.044,.044])box(.127,.0085,.865+dz,4.714,.003,.009,gold,sun)
 for(let j=0;j<77;j++)box(-2.15+.06*j,.009,.865,.033,.003,.059,0x203148)
 // Iridescent pastel wet puddles near the cabinet feet and Puddlepuff water table.
 for(const [x,z,r] of [[-1.404,.594,.205],[-.78,.47,.092],[.82,.49,.088],[1.123,.563,.125],[1.356,.68,.208],[2.016,.503,.175],[.827,1.12,.075]]){
   disc(x,.0115,z,r,r*.69,0xf498df,0x64d6f4,10)
   disc(x-.012,.0125,z,r*.78,r*.54,0x7be6f0,0xb296f6,10)
   disc(x+.014,.0132,z,r*.48,r*.33,0xffcce8,0x94f6ff,8)
   disc(x-r*.52,.014,z,r*.21,r*.09,white,mist,6)
 }

 // Enriched world behind & flanking the vitrine (flush against the west lagoon cutaway at z = -0.286..-0.268,
 // split cleanly left & right of the vitrine so nothing ever intersects the cabinet or foreground games).
 for(const [x0,x1] of [[-4.55,-.79],[.79,2.68]]){
   const w=x1-x0, xm=(x0+x1)/2
   // Sunlit seaside boardwalk railing with turned gilded brass newel post finials.
   box(xm,1.165,-.275,w,.042,.024,0xd9743a,0xffbe68)
   box(xm,1.186,-.274,w,.010,.028,gold,sun)
   box(xm,.97,-.276,w,.026,.020,0xb85a30,0xe69254)
   const posts=Math.max(2,Math.round(w/.32))
   for(let i=0;i<=posts;i++){
     const px=x0+w*i/posts
     const newel=i===0||i===posts||i%3===0
     box(px,1.02,-.276,newel?.046:.024,.31,newel?.024:.016,newel?0xb3562e:0x9e4b2c,newel?0xe88e4e:0xd47642)
     if(newel){
       spin(px,1.19,-.274,[[0,.032,.022,copper],[.02,.038,.026,gold],[.058,.028,.02,sun],[.095,0,0,white]],6)
       sparkle(px-.012,1.25,-.254,.018,white)
     }
   }
   // Shimmering distant sunlit lagoon water ripples & horizon glow band.
   for(let r=0;r<11;r++){
     const t=r/10, ry=.92+t*.71, thick=.012+(1-t)*.014
     const nSeg=5+Math.floor(t*4)
     for(let k=0;k<nSeg;k++){
       const sx=x0+(k+.25+.35*sin(r*3.1+k*5.3))*w/nSeg
       const sw=(.16+.26*(1-t))*(.7+.3*cos(r+k*2))
       if(sx-sw*.5>x0&&sx+sw*.5<x1){
         face([[sx-sw*.5,ry,-.286],[sx+sw*.5,ry,-.286],[sx+sw*.46,ry+thick,-.286],[sx-sw*.46,ry+thick,-.286]],
           r%3===0?[0x9cf8ff,white,mist,0x7cecf6]:r%3===1?[0xffe8a6,0xb6fbff,0x7de8f5,0x58d8e8]:[0x48d2e6,0x94f4ff,0xc8ffff,0x58dce8])
       }
     }
   }
   // Distant sunlit timber walking pier & repeating pier pilings dipping into the lagoon.
   box(xm,1.648,-.266,w,.036,.024,0xbc6d40,0xffc978)
   box(xm,1.666,-.264,w,.008,.026,0xffe4a0,sun)
   const pilings=Math.max(3,Math.round(w/.38))
   for(let i=0;i<=pilings;i++){
     const px=x0+w*i/pilings
     box(px,1.56,-.270,.022,.16,.014,0x763b2a,0xa85a38)
     face([[px-.04,1.46,-.284],[px+.04,1.46,-.284],[px+.025,1.49,-.284],[px-.025,1.49,-.284]],[0x156f88,0x1d89a2,0x34b4c6,0x1d89a2])
   }
 }
 // Broken hot-pink & rose-coral vertical pavilion reflections shimmering on the lagoon water,
 // plus crisp pavilion finial highlights & scalloped cream eave pearls across the distant shoreline.
 for(const [cx,r] of [[-4.2,.46],[-2.0,.32],[-1.3,.24],[1.48,.60]]){
   for(let k=0;k<6;k++){
     const ry=1.08+k*.088, rw=r*(1.35-k*.10)*(.75+.25*cos(k*2.1))
     if(cx+rw<-.79||cx-rw>.79){
       face([[cx-rw,ry,-.285],[cx+rw,ry,-.285],[cx+rw*.9,ry+.032,-.285],[cx-rw*.9,ry+.032,-.285]],
         k%2?[0xff84b8,0xffb4d8,0xff96c6,0xff74ac]:[0xff5c9c,0xff9cc6,0xffc4e0,0xff6ea8])
     }
   }
   // Golden finial & sunlit dome crest highlight on each distant pink-domed pavilion.
   spin(cx,1.67+r*1.40,-.19,[[0,.032,.024,gold],[.045,.046,.032,sun],[.11,0,0,white]],6)
   for(let e=-3;e<=3;e++)bead(cx+e*r*.28,1.67+r*.80,-.185,.024,.022,.02,cream,white,5)
 }
 // Sunlit emerald-lemon palm-frond highlights & soft diagonal upper-left morning sunbeams.
 for(const [px,py,dir,sc] of [[-4.42,2.78,1,.62],[-1.12,2.92,-1,.48],[2.18,2.52,-1,.46]]){
   for(let f=0;f<5;f++){
     const a=(-.55+f*.34)*dir
     const tip=[px+sin(a)*sc,py+cos(a)*sc*.65-.18*sc,-.185]
     face([[px,py,-.195],[px+sin(a)*.45*sc,py+cos(a)*.45*sc+.06,-.185],tip],[0x46b856,0xb8f042,0xfff078])
   }
 }
 dapple(()=>{
   for(const [x0,x1,x2,x3] of [[-4.55,-4.08,-2.45,-3.02],[-3.68,-3.30,-1.65,-2.12],[-2.82,-2.52,-1.05,-1.44]]){
     face([[x0,3.55,-.258],[x1,3.55,-.258],[x2,1.68,-.258],[x3,1.68,-.258]],[0xffebb2,0xfff6d2,0x8ae8f8,0xb8f4ff])
   }
 })

 // Festive overhead seaside bunting pennants: two main swags with punched cream drop emblems,
 // glowing teardrop festoon bulbs with warm amber halos, plus subtle upper-corner background swags.
 for(const s of sides){
   const line=Array.from({length:21},(_,i)=>{
     const t=i/20
     return [s*(.255+3.35*t),3.41-.642*sin(t*pi)+.11*t,.168-.341*t]
   })
   pipe(line,.015,brass)
   for(const p of [line[0],line[20]])pipe([p,[p[0],4.66,p[2]]],.008,copper,4)
   for(let i=1;i<20;i+=2){
     const p=line[i],q=line[i+1],x=(p[0]+q[0])/2,y=(p[1]+q[1])/2,z=p[2]
     const pal=[0xff5274,0xffdc34,0x2e64e6,0xff63b5,0x2ee0f4]
     const hue=pal[((i-1)/2)%pal.length]
     face([p,q,[x+.012,y-.305,z+.028]],[sun,hue,shade(hue,.86)])
     face([p,q,[x,y-.045,z+.012]],[cream,sun,gold])
     face([[x-.042,y-.082,z+.026],[x+.042,y-.082,z+.026],[x,y-.162,z+.031]],cream)
     if(i%4===1){
       const [u,v,d]=q
       pipe([q,[u,v-.132,d]],.009,brass)
       bead(u,v-.132,d,.016,.016,.016,gold,sun,6)
       drop(u,v-.174,d,.034,0xffd248,white)
       dapple(()=>bead(u,v-.176,d,.068,.078,.052,0xffe47a,sun,7))
     }
   }
   // Subtle upper-corner secondary seaside swag framing the sky window cleanly outside the shell crest.
   const backLine=Array.from({length:11},(_,i)=>{
     const t=i/10
     return [s*(1.85+2.35*t),3.52-.28*sin(t*pi),-.16]
   })
   pipe(backLine,.010,brass)
   for(let i=1;i<10;i+=2){
     const p=backLine[i],q=backLine[i+1],x=(p[0]+q[0])/2,y=(p[1]+q[1])/2
     const hue=[0xffdc34,0xff5c8a,0x3474f0,0x48e6f4][((i-1)/2)%4]
     face([p,q,[x,y-.21,-.14]],[sun,hue,hue])
   }
 }
 mount(paint,'Sniffle · rising tears and prize counter')
 mount(glass,'Sniffle · glassware',group,.28)
 mount(dapples,'Sniffle · sunlit dapples and glass sheen',group,.34)
 mount(guest,'Tideworks · umbrella guest',ctx.group('people0'))
}
