// The tide-collector: Sniffle's cabinet at the west end of the Agate Lagoon aisle. Local x runs north across the cabinet and z
// points into the aisle. The original cast, chimes, water games, signs and scheduled stock stay in place.
import * as T from 'three'
import {ctx,V,cos,sin} from '../../core/scene-context.mjs'
import {sniffleShapes} from './sniffle-shapes.mjs'
import {buildSniffleWaterMachines} from './sniffle-water-machines.mjs'
import {buildSniffleSurround} from './sniffle-surround.mjs'

export function buildSniffleCabinet(){
 const {floor,group,paint,glass,dapples,guest,sides,pi,gold,sun,copper,brown,ink,cherry,berry,plum,cream,pink,aqua,blue,mist,white,violet,colour,shade,face,useBatch,useFrame,seeThrough,dapple,mount,spin,bead,drop,sparkle,box,cut,pipe,brass,disc,arc,shell}=sniffleShapes()
 // The accessories pick out the original fists, eyes, pooling silver and the three little lenses.
 for(const s of sides){
   bead(.051*s,.718,.16,.009,.011,.007,white)
   bead(.087*s,.634,.149,.025,.012,.006,0xe68ac8,pink)
   bead(.111*s,.612,.118,.027,.032,.023,0x807fdf,0xc3dcff)
   pipe([[.117*s,.59,.108],[.111*s,.547,.09],[.09*s,.51,.06]],.021,0x9886df)
   for(let i=0;i<3;i++){
     const x=s*(.012+.033*i)
     face([[x-.025,.511,.116],[x,.42+i*.012,.141-i*.01],[x+.027,.514,.118]],[cream,0xdfaf9c,white])
   }
   pipe([[.025*s,.69,.162],[.053*s,.673,.164],[.08*s,.689,.154]],.004,mist,4)
 }
 bead(0,.523,.13,.018,.018,.01,gold,sun)
 for(const [x,y] of [[.065,.834],[0,1.016],[-.065,1.172]]){
   drop(x,y,.131,.032)
   sparkle(x-.025,y+.012,.159,.018,white)
 }
 spin(0,1.315,0,[[-.033,.118,.079,0x8c9ebe],[-.014,.247,.191,0x8caed6],[.002,.266,.202,mist],[.013,.248,.194,0xdceaff],[.03,.145,.103,white]],14)
 for(const x of [-.17,.14])sparkle(x,1.319,.161,.035,white)
 for(let i=0;i<7;i++){
   const a=-pi*.4+i*pi*.8/6,x=.6*sin(a),y=1.55-.1*cos(a*1.4)
   pipe([[x,1.795,-.038],[x,y,-.038]],.006,brass)
   bead(x,1.786,-.038,.014,.014,.014,gold,sun,6)
   bead(x,y,-.038,.032,.035,.032,0xbe94e1,cream)
   bead(x-.012,y+.01,-.01,.009,.008,.005,white)
 }
 // Gilded chime rail & recessed velvet side liners with mint-violet up-bounce (leaves Sniffle & tears completely clear).
 pipe([[-.61,1.788,-.038],[0,1.796,-.038],[.61,1.788,-.038]],.01,brass)
 for(const s of sides){
   const wx=s*.712
   for(let j=0;j<4;j++){
     const y0=.085+j*.42, y1=y0+.42
     const cLo=[0x4c2f7a,0x362064,0x24194d,0x19123a][j], cHi=[0x362064,0x24194d,0x19123a,0x161032][j]
     face([[wx,y0,-.226],[wx,y0,.218],[wx,y1,.218],[wx,y1,-.226]],[cLo,shade(cLo,1.15),shade(cHi,1.1),cHi])
   }
 }
 // Beveled glass specular diagonal sheen kept strictly on outer corners & perimeter so Sniffle & tears stay 100% readable.
 dapple(()=>{
   face([[-.64,1.38,.256],[-.55,1.38,.256],[-.23,1.75,.256],[-.34,1.75,.256]],[aqua,mist,white,aqua])
   face([[-.64,1.16,.256],[-.60,1.16,.256],[-.40,1.39,.256],[-.44,1.39,.256]],[aqua,white,mist,aqua])
   face([[.34,.14,.256],[.42,.14,.256],[.64,.40,.256],[.64,.49,.256]],[aqua,mist,white,aqua])
   face([[-.655,1.752,.256],[.655,1.752,.256],[.655,1.772,.256],[-.655,1.772,.256]],[mist,white,white,mist])
   face([[-.655,.12,.256],[-.636,.12,.256],[-.636,1.755,.256],[-.655,1.755,.256]],[aqua,mist,white,aqua])
 })
 for(let i=0;i<17;i++){
   const x=(i%2?1:-1)*(.22+.371*(.5+.5*cos(i*8.6)))
   sparkle(x,.34+(i*.413)%1.05,-.221,i%3?.012:.023,i%3?0x79b9df:cream)
 }

 // Brass heels, carved gilded scroll corner pilasters, shell-relief base plinth, and finished lagoon-side back.
 box(0,.935,-.321,1.465,1.732,.021,plum,berry)
 shell(0,.59,-.336,.55,0xe4afd4)
 box(0,.066,.264,1.46,.124,.078,brown,cherry)
 box(0,.076,.304,1.34,.082,.018,plum,berry)
 box(0,.128,.274,1.44,.024,.072,copper,sun)
 box(0,.018,.282,1.46,.022,.078,copper,gold)
 // Hero central pearlescent scallop shell & symmetrical gilded C-scroll filigree along the base plinth.
 shell(0,.028,.324,.145,0xf0b2eb)
 for(const s of sides){
   pipe([[s*.13,.076,.316],[s*.22,.106,.318],[s*.33,.102,.318],[s*.41,.064,.317],[s*.48,.058,.316]],.011,brass)
   pipe(arc(s*.36,.078,.318,.044,.034,-2.4,.9,6),.009,brass)
   bead(s*.49,.074,.322,.022,.022,.014,gold,sun,6)
   // Carved gilded scroll corner pilasters & fluted brass stile ribs.
   box(s*.74,.93,.241,.123,1.73,.081,0x5e122b,cherry)
   box(s*.743,.976,.285,.068,1.61,.013,berry,0xf4593f)
   box(s*.68,.942,.265,.021,1.65,.065,copper,sun)
   box(s*.789,.952,.29,.018,1.66,.016,copper,gold)
   pipe([[s*.706,.30,.296],[s*.706,1.61,.296]],.011,brass)
   pipe([[s*.778,.30,.296],[s*.778,1.61,.296]],.011,brass)
   for(let j=0;j<5;j++){
     const ry=.44+j*.265
     bead(s*.742,ry,.302,.022,.026,.014,copper,sun,6)
     bead(s*.742,ry,.313,.009,.009,.008,cream,white,5)
   }
   for(const [cy,dir] of [[.32,1],[1.59,-1]]){
     pipe(arc(s*.742,cy,.304,.044,.044,0,pi*1.35*dir,7),.012,brass)
     bead(s*.742,cy,.312,.018,.018,.012,gold,sun,6)
   }
   box(s*.724,.928,-.01,.019,1.711,.444,0x542553,0x361d45)
   box(s*.71,.925,-.336,.025,1.716,.018,copper,gold)
   for(const h of [.195,1.725]){
     const sign=h<1?1:-1
     cut([[.56,-.091],[.607,-.125],[.809,-.125],[.809,.106],[.759,.145],[.69,.052],[.65,.015]].map(([x,y])=>[s*x,h+y*sign]),.31,.046,gold,copper,sun)
     pipe(arc(s*.695,h-.01*sign,.32,.056,.056,-.4,2.2,6),.011,brass)
     bead(s*.744,h-.036*sign,.324,.041,.041,.025,copper,sun,8)
     pipe([[s*.731,h-.049*sign,.348],[s*.757,h-.023*sign,.348]],.005,brown,4)
   }
   // Flared faceted brass fishtail feet with sunlit gold bevels.
   for(const z of [-.21,.223])
     spin(s*.723,0,z,[[.002,.146,.132,copper],[.028,.138,.128,gold],[.078,.112,.106,sun],[.124,.082,.092,copper],[.158,.098,.102,sun]],6)
   shell(s*.57,.034,.317,.109,0xe698c8)
 }
 // Scallop fan crest: seven iridescent coral/apricot/gold folded panes with gilded ribs, pearl valleys & backlit halo.
 dapple(()=>{
   const halo=arc(0,2.24,.07,.86,.82,-.12,pi+.12,14)
   for(let k=0;k<halo.length-1;k++)face([[0,2.24,.07],halo[k],halo[k+1]],[sun,0xffbe68,0xff94b8])
 })
 for(let i=-3;i<=3;i++){
   const mid=.366*i,h=.775-.022*Math.abs(i)
   const fan=(k,r,z)=>[.96*sin(mid+k*.183)*r,2.234+cos(mid+k*.183)*r,z]
   const rim=[fan(-1,h-.113,.103),fan(-.75,h-.038,.108),fan(-.36,h-.007,.113),fan(0,h,.12),
     fan(.36,h-.007,.113),fan(.75,h-.038,.108),fan(1,h-.113,.103)]
   const hue=[0xff618c,0xffa64e,0xff749e,0xffbe5c,0xff749e,0xffa64e,0xff618c][i+3]
   const tipHue=i%2?0xffe88c:0xffc2e6
   const root=fan(0,.035,.152),peak=fan(0,h*.62,.206)
   for(let k=0;k<6;k++){
     face([rim[k],rim[k+1],peak],[k===2||k===3?tipHue:hue,shade(hue,k%2?1.28:.96),k<3?sun:0xffc58c])
     face([rim[k],rim[k+1],fan(0,.01,.05)],[berry,pink,copper])
   }
   for(const edge of [rim[0],rim[6]])face([root,edge,peak],[white,hue,sun])
   pipe([root,peak,rim[3]],.011,brass)
   pipe([root,...rim,root],.021,brass)
   if(i<3)bead(...fan(1,h-.11,.135),.024,.024,.02,gold,sun,6)
 }
 const outline=[[0,2.411],[.25,2.393],[.374,2.422],[.488,2.375],[.555,2.313],[.702,2.285],[.787,2.211],[.81,2.086],[.769,1.96],[.692,1.884],[.524,1.882],[.388,1.912],[.295,1.855],[.237,1.82],[0,1.811]]
 const scroll=outline.concat(outline.slice(1,-1).reverse().map(([x,y])=>[-x,y]))
 cut(scroll,.312,.36,0x310e2c,berry,0x6b1741)
 pipe([...scroll,scroll[0]].map(([x,y])=>[x,y,.317]),.025,brass)
 for(const s of sides){
   shell(s*.702,1.917,.336,.142,0xd884e6)
   pipe([[s*.025,2.398,.338],...arc(s*.155,2.443,.338,.051,.052,-1.9,.96,6)],.018,brass)
   // Crown bezel petals cradling the opalescent teardrop jewel.
   pipe([[s*.03,2.365,.334],[s*.12,2.41,.348],[s*.165,2.505,.332]],.016,brass)
   bead(s*.165,2.508,.336,.024,.024,.018,gold,sun,6)
 }
 // Glowing opalescent cyan-aquamarine teardrop jewel at the crest peak.
 spin(0,2.515,.319,[[-.15,0,0,0x40f8ff],[-.085,.135,.108,0x00d4f0],[.02,.152,.118,0x7efaff],[.11,.095,.076,0xccfaff],[.34,0,0,white]],8)
 face([[-.11,2.52,.398],[-.03,2.67,.402],[-.055,2.47,.428]],[white,mist,0x9efcff])
 face([[.04,2.47,.418],[.105,2.54,.388],[.03,2.63,.398]],[0xffb8f2,0x86f6ff,white])
 sparkle(-.098,2.565,.425,.078,white)
 sparkle(.086,2.495,.412,.042,mist)
 // Hand-cut book serifs. Unit height 10 with separate side bearings, set on a shallow arch.
 const glyph={
   S:[[8,10],[8,6.8],[7,6.8],[6,8.28],[3.2,8.38],[2.63,7.35],[3.26,6.7],[6.5,5.48],[8,4.18],[8,1.89],[6.36,.29],[4.3,-.19],[1.5,.26],[0,0],[0,3.43],[1,3.43],[2.2,1.83],[5,1.75],[5.67,2.72],[5,3.65],[1.39,5.02],[.1,6.55],[.26,8.58],[2,9.92],[4.26,10.22],[6.67,9.71]],
   N:[[0,0],[0,1],[1,1.4],[1,8.55],[0,9],[0,10],[3.3,10],[7,4],[7,8.55],[6,9],[6,10],[10,10],[10,9],[9,8.6],[9,0],[7,0],[3,6.22],[3,1.38],[4,1],[4,0]],
   I:[[0,0],[0,1],[1.3,1.45],[1.3,8.55],[0,9],[0,10],[5,10],[5,9],[3.7,8.55],[3.7,1.45],[5,1],[5,0]],
   F:[[0,0],[0,1],[1,1.42],[1,8.53],[0,9],[0,10],[8,10],[8,6.88],[7,6.88],[6.3,8.34],[3.4,8.34],[3.4,5.9],[4.72,5.9],[5.3,6.5],[6,6.5],[6,3.6],[5.2,3.6],[4.7,4.23],[3.4,4.23],[3.4,1.4],[4.6,1],[4.6,0]],
   L:[[0,0],[0,1],[1,1.38],[1,8.52],[0,9],[0,10],[4.7,10],[4.7,9],[3.4,8.5],[3.4,1.65],[6,1.65],[7,3.3],[8,3.3],[7.7,0]],
   E:[[0,0],[0,1],[1,1.52],[1,8.55],[0,9],[0,10],[8,10],[8,7],[7,7],[6,8.34],[3.35,8.34],[3.35,5.96],[4.8,5.96],[5.26,6.61],[6,6.61],[6,3.5],[5.26,3.5],[4.8,4.22],[3.35,4.22],[3.35,1.67],[6,1.67],[7,3.3],[8,3.3],[8,0]]
 }
 let bx=-31.7
 for(const ch of 'SNIFFLE'){
   const w=Math.max(...glyph[ch].map(([u])=>u))
   const pts=glyph[ch].map(([u,v])=>{
     const x=(bx+u)*.0194
     return [x+.23*x*(v-5)*.019,2.086+v*.0215-.24*x*x]
   })
   cut(pts,.362,.052,0xffdf9f,0xb85731,white)
   bx+=w+1.4
 }
 const emblem=ctx.groups.detailsG?.getObjectByName('Cabinet 13')
 if(emblem){
   const badge=new T.Mesh(new T.PlaneGeometry(.636,.225),emblem.material)
   badge.name='Sniffle · Cabinet 13'
   badge.position.copy(V(-34.619,floor+1.965,48.3))
   badge.rotation.y=pi/2
   group.add(badge)
 }
 const {hose}=buildSniffleWaterMachines({mist,blue,aqua,sides,seeThrough,pipe,bead,white,brass,spin,copper,gold,sun,cream,cherry,dapple,face,box,berry,sparkle,brown,plum,shell,pink,ink,arc,pi,useBatch,guest,disc,violet,drop})
 buildSniffleSurround({useBatch,paint,box,mist,pipe,brass,sides,spin,copper,gold,sun,bead,sparkle,white,blue,hose,aqua,useFrame,berry,cream,plum,pink,ink,face,seeThrough,arc,shade,drop,shell,disc,colour,dapple,pi,mount,glass,group,dapples,guest})
}
export {buildSniffleCabinet as sniffle} // forward
