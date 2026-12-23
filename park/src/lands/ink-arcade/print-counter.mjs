// The paint and stencil ink counter of the print shop in Ink Arcade (level 0, x -14.0..-10.7, z 52.3..53.15 as authored).
// Coordinates: x, height, north (plan metres). Its default export also draws the Riftwick mineral stand and the Rotten Glitch
// figure, which belong to the same product run (317-328 and 337-339). Group names carry the level suffix: art30, art3G.
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import ppLogo from '../../../assets/logos/paintpuddle-logo.png?inline'
import {PI,tau as TAU} from '../../core/math.mjs'
import {frame,canvasMat,decal} from '../../props/shop-frame.mjs'
import {PP,ppWall,paintpuddle,scribblepop} from './stencil-kits.mjs'
import {understone} from '../diggings/riftwick-mineral-stand.mjs'
import {rotten} from '../grin/rotten-glitch-figure.mjs'
const L0=ctx.D.levels['0']+.08

                       // arc radius, sweep (radians either side of its spoke), half width

             // upright outline [viewer-right, up] with the lobe up

// Shared two-ink block for the relief drums, continuous proof and overhead fanfold.
function proofInk(g,w,h){
 g.fillStyle='#ffedc7';g.fillRect(0,0,w,h)
 for(const x of [.415,.5,.585]){
  g.lineWidth=w*.059;g.strokeStyle='#00898b';g.beginPath()
  for(let j=0;j<=36;j++)g.lineTo(w*(x+.12*sin(TAU*j/36)),h*j/36)
  g.stroke()
 }
 for(const [x,y,r] of [[.195,.26,.14],[.80,.74,.14]]){
  g.beginPath()
  for(let j=0;j<10;j++){
   const a=j*PI/5+.26,R=r*w*(j%2?.57:1)
   g.lineTo(w*x+R*cos(a),h*y+R*sin(a))
  }
  g.closePath();g.lineJoin='round';g.strokeStyle='#ec3d20';g.lineWidth=.045*w;g.stroke()
 }
 for(const [x,y] of [[.79,.18],[.9,.29],[.21,.83],[.12,.68]]){
  g.fillStyle='#ffa215';g.fillRect(x*w,y*h,.055*w,.055*w)
 }
 g.fillStyle='#aa6245'
 for(let i=0;i<16;i++)for(let x of [.024,.96])g.fillRect(x*w,(i+.25)*h/16,w*.014,h*.027)
}

// The ink counter. Coordinates in metres from the centre of its south edge, +z into the shop.
function printCounter(){
 const X=-12.35,Z=52.3,grp=ctx.group('art30')
 const plum='#452455',wine='#281633',coral='#fb553f',gold='#ec9034',lemon='#ffe28b',aqua='#37e7dc',berry='#eb2366',ivory='#fff0cc'
 const box=(x,y,z,w,h,d,c,L=false,ax=0,ay=0,az=0)=>ctx.box(X+x,L0+y,Z+z,w,h,d,c,ax,ay,az,L)
 const seg=(p,q,r,c,l=false)=>ctx.beam([X+p[0],L0+p[1],Z+p[2]],[X+q[0],L0+q[1],Z+q[2]],r,c,l)
 const disc=(x,y,z,r,d,c,l=false)=>seg([x-d/2,y,z],[x+d/2,y,z],r,c,l)
 const jar=(x,y,z,r,d,c,l=false)=>seg([x,y-d/2,z],[x,y+d/2,z],r,c,l)
 const gem=(x,y,z,a,b,d,c,l=false)=>ctx.put('stone',X+x,L0+y,Z+z,a,b,d,c,0,0,0,l)
 const spire=(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,l=false)=>ctx.put('spire',X+x,L0+y,Z+z,w,h,d,c,rx,ry,rz,l)
 // Two batches, one for shaded paper and one for the low-poly metal, glass and ink facets.
 const geo=()=>({pos:[],color:[],uv:[]}),flat=geo(),paper=geo()
 function point(M,[x,y,z],c,[u,v]=[0,0]){
  M.pos.push(x,y,-z);M.color.push(...new T.Color(c).toArray());M.uv.push(u,v)
 }
 function tri(a,b,c,col,hi=col){point(flat,a,col);point(flat,b,col);point(flat,c,hi)}
 function quad(a,b,c,d,lo,hi=lo){tri(a,b,c,lo,hi);tri(c,d,a,hi,lo)}
 function flatRect(x0,x1,z0,z1,y,c0,c1=c0){quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],c0,c1)}
 function flatStar(cx,cy,cz,R,r,n,col,hi=col,plane='xz',rot=0){
  const pt=k=>{
   const a=rot+k*PI/n, rd=k%2?r:R
   return plane==='xz'?[cx+rd*cos(a),cy,cz+rd*sin(a)]:plane==='xy'?[cx+rd*cos(a),cy+rd*sin(a),cz]:[cx,cy+rd*sin(a),cz+rd*cos(a)]
  }
  for(let k=0;k<n*2;k++)tri(pt(k),pt(k+1),[cx,cy,cz],col,hi)
 }
 function mesh(batch,map){
  const b=new T.BufferGeometry()
  for(const [key,attr,n] of [['position','pos',3],['color','color',3],['uv','uv',2]])b.setAttribute(key,new T.Float32BufferAttribute(batch[attr],n))
  const o=new T.Mesh(b,new T.MeshBasicMaterial({vertexColors:true,map,side:T.DoubleSide}))
  o.position.copy(V(X,L0,Z));grp.add(o)
 }
 // Local paths give the cross-section of a strip. Adjacent panels share the same winding and print phase.
 function print(path){
  for(let i=1;i<path.length;i++){
   const edge=(j,u)=>{const [x,y,z,w,v,c,t=0]=path[j];point(paper,[x+(u-.5)*w,y+(u-.5)*t,z],c,[u,v])}
   edge(i-1,0);edge(i-1,1);edge(i,1);edge(i,1);edge(i,0);edge(i-1,0)
  }
 }
 const head=(x,y,z,angle=0,s=1)=>frame(X+x,L0+y,Z+z,PI/2+angle,s)

 // ---- Painted floor contact shadows, dark berry work mat, sunlit canopy shafts & SW wax-star wayfinding ----
 // Exact floor heights relative to L0 (0.08): S2 inner field = 0, S2 peach border = -0.025, Station walkway = -0.08.
 // Deep mulberry contact shadow skirt hugging the Ink counter base inside S2 & across the peach threshold
 flatRect(-1.45,1.68,-.10,.96,.004,'#241136','#3d1d4f')                                 // tight counter base shadow on S2 mat
 flatRect(-1.62,1.72,-.29,-.11,-.021,'#3a1d44','#9b6b76')                               // feathered shadow across peach threshold
 flatRect(-1.64,-1.46,-.11,.98,-.021,'#3a1d44','#9b6b76')                               // west peach border shadow
 flatRect(-1.86,-1.65,-.28,1.02,-.075,'#5c3c55','#c79e88')                              // west walkway soft ambient shadow
 flatRect(-1.68,1.78,-.62,-.30,-.075,'#5c3c55','#c79e88')                               // south walkway soft ambient shadow
 flatRect(1.62,1.94,-.08,.96,.004,'#2b153c','#6e3a6b')                                  // east counter overhang shadow
 // Dark berry work mat & peach threshold accent along the counter frontage
 flatRect(-1.44,1.65,-.09,.02,.005,'#53234c','#6a2d5e')
 flatRect(-1.44,1.65,-.105,-.088,.006,'#f6bfa6','#ffd7b8')
 // FL-NW operable lift & foreground print rack painted floor contact shadow (Station walkway y = -0.075)
 flatRect(-1.72,-1.35,-2.45,-1.28,-.075,'#311b44','#9e7d82')
 flatRect(-1.35,-0.55,-1.30,-1.04,-.075,'#311b44','#9e7d82')
 // Slotted canopy sunlight shafts slanting cleanly across the cream aisle floor
 for(let i=0;i<4;i++){
  const sx=-1.25+i*.74
  quad([sx,-.074,-1.24],[sx+.36,-.074,-1.24],[sx+.58,-.074,-.34],[sx+.22,-.074,-.34],'#f6dfb8','#ffefc9')
 }
 // Inset wax-star wayfinding band along the visible SW marigold path (flush on Station walkway y = -0.074)
 for(const [wx,wz,rot] of [[-2.18,.48,.18],[-2.14,1.34,-.12],[-2.10,2.20,.24]]){
  flatStar(wx,-.074,wz,.20,.085,5,'#f7c244','#ffe484','xz',rot)
  flatStar(wx,-.073,wz,.12,.052,5,'#e09128','#f8c44a','xz',rot)
 }

 // Recessed shelving. Stock stops short of the rim to leave real cast shadow gaps.
 box(0,.39,.57,3.22,.73,.56,'#3a1a63');box(0,.41,.303,3.21,.64,.045,'#200f37')
 box(0,.063,.43,3.26,.126,.87,'#25104a')
 box(0,.025,-.012,3.28,.018,.012,'#199da4',true)                                        // reflected peacock-cyan floor bounce along toe-kick
 // Deep violet counter with a broad gilt edge and corner stars, as on the 03/04 sheet.
 box(0,.79,.43,3.3,.06,.9,'#4c2180')
 box(0,.806,-.022,3.33,.04,.022,gold,true);for(const x of [-1.658,1.658])box(x,.806,.43,.022,.04,.9,gold,true)
 for(const x of [-1.64,1.64]){box(x,.41,-.02,.07,.72,.03,'#4a1f7a');for(const y of [.1,.722])flatStar(x,y,-.04,.085,.03,4,gold,lemon,'xy',PI/2)}
 box(0,.723,.43,3.29,.085,.9,'#391866')
 // Low scalloped plum-and-brass paper guide lip on front & east rim (keeps full sightline to Paintpuddle & Wavy Stars)
 box(0,.828,-.014,3.29,.018,.016,'#522968')
 box(0,.838,-.018,3.29,.008,.009,gold,true)
 for(const y of [.138,.752]){
  box(0,y,.421,3.28,.038,.886,'#6a3398')
  box(0,y+.009,-.023,3.29,.017,.014,lemon,true)
 }
 // Warm recessed apricot under-shelf lighting inside every cubby bay
 for(const [cx,w] of [[-1.18,.72],[-.39,.68],[.35,.64],[1.15,.76]]){
  box(cx,.672,.085,w,.012,.038,'#ffcf75',true)
  flatRect(cx-w/2,cx+w/2,.01,.28,.159,'#1a1030','#2a3f5c')                              // subtle cyan-tinted cubby floor bounce
 }
 for(const x of [-1.587,-.77,-.004,.71,1.584]){
  box(x,.41,.15,.07,.56,.32,'#48207a')
  box(x-.022,.41,-.012,.009,.55,.008,'#b85378',true)
  gem(x,.682,-.03,.048,.058,.027,gold,true)
  flatStar(x,.682,-.046,.056,.024,4,gold,lemon,'xy',PI/4)                               // crisp 4-point beveled corner star medallion
 }
 const face=head(0,0,0)
 face.sign('Puddle Pods',-.029,.704,1.17,.71,.091,PP.ink,lemon)
 face.sign('Wavy Stars',-.029,.704,.39,.65,.091,'#2b1658',lemon)
 // Front-row Puddle Pods & Wavy Stars stock cartons + deep back-row gold-crown refill cartons
 for(let j=0;j<6;j++){
  const x=[-1.426,-1.18,-.934,-.617,-.397,-.177][j],z=.014+.012*(j%3),h=.458-.017*(j%2)
  box(x,.158+h/2,z+.125,.211,h,.248,j<3?'#f7be7f':'#792266')
  box(x,.158+h/2,z,.201,h-.016,.008,j<3?'#ffe8ba':'#561f69',true)
  box(x,.164+h,z+.019,.103,.008,.038,gold,true)
  box(x,.162+h-.04,z-.004,.198,.006,.006,j<3?'#d89452':'#b855c9',true)                  // crisp lid crease seam
  if(j<3){
   const path=Array.from({length:7},(_,i)=>[x+.039*cos(i*.94),.178+i*.045,z-.007])
   // Cropped teal tracks on the pod cartons.
   for(let i=1;i<7;i++)for(let k=-1;k<=1;k++){
    const edge=(j,d)=>[path[j][0]+k*.023+d,path[j][1],z-.007]
    quad(edge(i-1,-.009),edge(i-1,.009),edge(i,.009),edge(i,-.009),'#067f89',aqua)
   }
   seg([x-.064,.463,z-.018],[x+.064,.463,z-.018],.023,'#1bb3aa',true)
   for(let k=0;k<8;k++){
    const p=(a,t)=>[x+(.036+t)*cos(a*PI/4),.525+(.046+t)*sin(a*PI/4),z-.009]
    quad(p(k,-.009),p(k+1,-.009),p(k+1,.009),p(k,.009),'#027580','#11bdbe')
   }
   // Coloured pod indicator pips along the lower carton rim
   for(const [dx,pc] of [[-.052,PP.pink],[-.017,PP.orange],[.017,PP.yellow],[.052,PP.blue]])gem(x+dx,.188,z-.009,.011,.011,.006,pc,true)
   // Dark-indigo Doodlevolt refill sleeve tucked cleanly behind in the deep cubby recess
   box(x,.34,.265,.185,.34,.045,'#1d183b')
   flatStar(x,.45,.241,.048,.024,5,gold,lemon,'xy',0)
  }else{
   for(const [r,c] of [[.104,'#fc2b85'],[.075,'#32123d'],[.06,'#ffbe24']]){
    const star=k=>[x+r*(k%2?.59:1)*sin(k*PI/5),.385+r*1.28*(k%2?.59:1)*cos(k*PI/5),z-.014+r*.07]
    for(let k=0;k<10;k++)tri(star(k),star(k+1),[x,.385,z-.014+r*.07],c)
   }
   for(const [dx,dy,sc] of [[-.068,.52,aqua],[.068,.24,lemon]])flatStar(x+dx,dy,z-.012,.018,.007,4,sc,'#ffffff','xy',0)
   // Stacked slim stencil refill envelopes above the cartons
   box(x,.632,.14,.195,.018,.21,['#f12c91','#ffd91a','#ff7a1c'][j-3],true)
  }
 }
 // Flat-file drawers in Cubby 3: drawer #2 pulled slightly ajar with colorful fresh print corners peeking out
 for(let j=0;j<4;j++){
  const y=.222+j*.13,z=j===2?-.004:.05
  box(.353,y,z+.118,.611,.113,.245,['#118691','#22bcaf','#ec4779','#fe9646'][j])
  box(.353,y-.052,z-.004,.605,.009,.008,j<2?'#6ef5e8':'#ffb470',true)                   // cyan/warm lower drawer rim bounce
  box(.353,y,z-.011,.225,.063,.024,gold,true);box(.353,y,z-.026,.17,.035,.01,ivory,true)
  box(.353,y+.047,z-.011,.12,.021,.032,wine)
  for(const sx of [-.26,.26])gem(.353+sx,y,z-.008,.011,.011,.008,gold,true)              // brass drawer corner rivets
  if(j===2){
   // Peeking fresh colorful print sheets protruding 2.5 cm from the open berry drawer
   for(const [k,pc,ox] of [[0,ivory,-.12],[1,aqua,.01],[2,coral,.13],[3,lemon,-.04]]){
    quad([.18+ox,y+.048+k*.005,-.034],[.42+ox,y+.048+k*.005,-.034],[.44+ox,y+.05+k*.005,.02],[.19+ox,y+.05+k*.005,.02],pc,ivory)
   }
  }
 }
 function roll(x,y,z,r,w,phase=0){
  const path=[]
  for(let i=0;i<=16;i++){
   const a=TAU*i/16,l=Math.round(195+59*cos(a-.57))
   path.push([x,y+r*sin(a),z-r*cos(a),w,phase+i/16,'rgb('+l+','+(l-10)+','+(l-16)+')'])
  }
  print(path)
 }
 // Cubby 4: four staggered rolled color proofs with varied end-flanges & brass dowel cores
 for(const [y,z,r,ph,cap] of [[.265,.145,.102,.24,coral],[.495,.145,.096,.62,'#16b5a8'],[.265,.345,.082,.08,berry],[.515,.335,.076,.45,gold]]){
  roll(1.15,y,z,r,.615,ph)
  disc(1.15,y,z,.034,.78,gold)
  for(const x of [.834,1.466]){
   disc(x,y,z,r+.004,.024,cap)
   disc(x+(x<1.15?-.014:.014),y,z,.052,.012,lemon,true)
  }
 }
 // West end, matching flat files face the cross aisle, with index tabs and peeking proof paper on top drawer
 for(let j=0;j<3;j++){
  const y=.23+j*.171, pull=j===2?-.022:0
  box(-1.617+pull,y,.43,.024,.145,.797,['#633d79','#833965','#aa4969'][j])
  box(-1.635+pull,y+.04,.43,.02,.024,.69,'#d6706b')
  box(-1.65+pull,y,.43,.037,.062,.223,gold,true)
  box(-1.67+pull,y,.43,.01,.029,.145,ivory,true)
  for(const sz of [-.32,.32])gem(-1.638+pull,y,.43+sz,.01,.01,.01,gold,true)
  box(-1.64+pull,y+.048,.16,.012,.024,.09,[aqua,PP.yellow,PP.pink][j],true)
  if(j===2)quad([-1.665,y+.068,.18],[-1.62,y+.068,.18],[-1.62,y+.068,.66],[-1.665,y+.068,.66],ivory,aqua)
 }

 // ---- Tabletop painted contact shadows (y = 0.822) so every merchandising prop sits with real weight ----
 flatRect(-1.62,-1.04,.06,.66,.822,'#1d0b38','#4c2180')                                 // under Paintpuddle wedge
 flatRect(-1.14,-.74,.05,.46,.822,'#12283f','#4c2180')                                  // under teal brayer & paint swatch
 flatRect(-.56,.56,-.01,.49,.822,'#49325c','#4c2180')                                   // under Wavy Stars case, lid & paper
 flatRect(.64,1.24,.03,.32,.822,'#593f56','#4c2180')                                    // under fresh print sheets & coral brayer
 flatRect(1.24,1.62,.04,.41,.822,'#3c1f40','#4c2180')                                   // under Chrome Splat ink tin
 flatRect(-1.60,-1.24,.62,.83,.822,'#4d2e4c','#4c2180')                                 // under west ink bottles

 // The original merchandising proofs are on separate risers. Keep the swatch visible at the corner.
 paintpuddle(head(-.22,.82*(1-.98),-.012,0,.98))
 scribblepop(head(.09,.82*(1-.86),-.075,0,.86))

 // ---- Individually crafted loose Paintpuddle gel pods on a ceramic swatch saucer (west foreground corner) ----
 jar(-1.49,.828,.11,.105,.014,PP.cream)
 jar(-1.49,.836,.11,.095,.006,'#e3d4b8')
 for(const [px,pz,col,hi,ang] of [[-1.53,.095,PP.pink,'#ff94c8',.45],[-1.45,.125,PP.yellow,'#fff6a0',-1.15]]){
  ctx.put('round',X+px,L0+.855,Z+pz,.048,.026,.031,col,0,ang,0,false)
  gem(px-.008,.874,pz-.005,.018,.009,.011,hi,true)                                      // glossy pod specular highlight
  box(px,.846,pz,.074,.009,.044,'#f8f1e2',false,0,ang,0)                                // molded snap collar
  gem(px+.026,.855,pz,.01,.014,.014,'#dffaf8',true)                                     // clear snap clip nub
 }
 // ---- Cluster of 3 colorful glass ink bottles (west rear counter corner, clear of wedge & Doodlevolt) ----
 for(const [bx,bz,ic,ih,h] of [[-1.53,.72,berry,'#ff8ab8',.115],[-1.41,.76,'#f7b818','#fff38a',.132],[-1.31,.69,aqua,'#a2fff7',.105]]){
  box(bx,.82+h/2,bz,.078,h,.078,ic,true)
  box(bx,.82+h*.82,bz,.082,h*.36,.082,'#5e4976')                                        // shaded glass shoulder
  quad([bx-.038,.82+h*.15,bz-.041],[bx-.022,.82+h*.15,bz-.041],[bx-.022,.82+h*.92,bz-.041],[bx-.038,.82+h*.92,bz-.041],ih,'#ffffff')
  jar(bx,.82+h+.022,bz,.026,.036,gold,true)                                             // fluted brass screw cap
  jar(bx,.82+h+.043,bz,.028,.009,lemon,true)
 }
 // ---- Colorful fresh print sheets fan + brass star paperweight (east worktop, right of Wavy Stars paper) ----
 for(const [k,ox,oz,rot,accent] of [[0,.74,.14,-.14,aqua],[1,.82,.17,.08,coral],[2,.89,.14,-.05,berry]]){
  const y=.826+k*.005, c=cos(rot), s=sin(rot)
  const pt=(u,v)=>[ox+u*c-v*s,y,oz+u*s+v*c]
  quad(pt(-.11,-.08),pt(.11,-.08),pt(.11,.08),pt(-.11,.08),'#f5e4c2',ivory)
  // Screenprinted mini motif on each fresh sheet
  if(k===0)quad(pt(-.07,-.025),pt(.07,-.015),pt(.07,.025),pt(-.07,.015),'#047c86',accent)
  else if(k===1)flatStar(ox,y+.002,oz,.052,.024,5,accent,'#ff9642','xz',rot)
  else{
   flatStar(ox-.02,y+.002,oz,.042,.022,6,accent,'#ff7ec2','xz',rot)
   quad(pt(.02,-.04),pt(.07,-.04),pt(.07,.03),pt(.02,.03),PP.blue,aqua)
  }
 }
 // Tiny brass star paperweight pinning the fresh sheets
 jar(.73,.846,.09,.028,.014,gold,true)
 flatStar(.73,.856,.09,.026,.011,5,gold,lemon,'xz',.3)
 // ---- Second tactile coral-orange accent brayer roller + fresh ridged coral paint swatch ----
 const brx=1.08, brz=.11
 disc(brx,.862,brz,.042,.155,'#d43a1f')
 for(let k=-3;k<=3;k++)disc(brx+k*.021,.862,brz,.047,.009,k%2?coral:'#ff8252',true)     // tactile ribbed coral drum
 for(const dx of [-.085,.085]){disc(brx+dx,.862,brz,.022,.014,gold,true);seg([brx+dx,.862,brz],[brx+dx*.7,.885,brz+.09],.011,gold)}
 seg([brx-.06,.885,brz+.09],[brx+.06,.885,brz+.09],.012,gold,true)                      // brass axle yoke
 seg([brx,.885,brz+.09],[brx+.02,.875,brz+.22],.022,plum)                               // ergonomic plum handle
 gem(brx+.024,.874,brz+.23,.024,.022,.024,'#7a3ea0')
 // 3-strand fresh coral swatch rolled just south of the coral brayer
 for(let j=-1;j<=1;j++)quad([brx-.06,.825,brz-.048+j*.018],[brx+.06,.825,brz-.048+j*.018],[brx+.05,.825,brz-.082+j*.018],[brx-.05,.825,brz-.082+j*.018],coral,'#ff8d63')

 // The brand plaque fastens to the top of the peg bay. Leave the Doodlevolt tools below it.
 const logo=head(-.50,0,2.53,-.35)
 logo.B(.048,2.17,0,.11,1.12,2.08,'#6a2850')                                            // deep plum bevel shadow backing
 logo.B(.028,2.17,0,.095,1.07,2.035,'#fff1db')                                          // puffy cream 3D molded plaque border
 logo.B(.039,2.17,0,.107,1.053,2.016,'#923c62')
 logo.plane('pp-wall',512,264,ppWall,-.018,2.17,0,1.978,1.01)
 decal(logo,ppLogo,512/264,-.03,2.17,0,1.809)
 for(const z of [-.94,.94])for(const y of [1.712,2.636]){
  logo.D(-.027,y,z,.032,.016,'#b55a2c')
  logo.D(-.033,y,z,.022,.019,gold,true)
 }
 for(const x of [-1.25,.213])box(x,1.94,2.89,.052,.685,.129,wine)

 // ---- Ink Parade Working Press: heightened cast-iron/mulberry cheeks, brass rollers, bolts & tension rods ----
 const shaft=.557,low=1.486,high=1.95
 for(const x of [-.545,1.293]){
  // Stepped cast-iron mounting base with brass anchor hex bolts
  box(x,.858,.608,.22,.074,.50,wine)
  box(x,.896,.608,.185,.06,.451,'#3a1d4a')
  for(const dx of [-.082,.082])for(const dz of [-.20,.20])jar(x+dx,.905,.608+dz,.016,.024,gold,true)
  // Main structural cheeks with dark recessed web cutouts & beveled mulberry edge highlights
  box(x,1.454,.715,.118,1.147,.147,plum)
  box(x,1.46,.715,.126,.68,.072,wine)                                                   // recessed cast lightening pocket
  box(x,1.799,.625,.112,.931,.126,plum,false,.293)
  box(x,2.30,.60,.14,.085,.34,'#5c2c6d')                                                // beveled upper arch crown cap
  box(x,2.345,.60,.115,.022,.29,gold,true)                                              // gilded crown bevel strip
  for(const y of [low,high,2.217]){
   disc(x,y,shaft,.136,.148,plum)
   disc(x,y,shaft,.115,.162,'#5e2c6b')
   disc(x,y,shaft,.09,.182,'#cf673d')
   disc(x,y,shaft,.044,.235,lemon,true)
  }
  box(x,1.184,.521,.12,.14,.415,plum)
  box(x,1.199,.302,.112,.062,.023,gold,true)
  flatStar(x,1.20,.284,.044,.019,5,gold,lemon,'xy',0)                                   // embossed front cheek star crest
  seg([x,.9,.398],[x,1.51,.56],.046,'#993658')
  seg([x,.92,.386],[x,1.51,.545],.014,'#d96a88',true)                                   // cast rib edge catchlight
 }
 // Horizontal brass cross-tie tension rods & coiled press springs spanning between the cheeks
 for(const [ty,tz] of [[1.05,.58],[1.24,.36],[2.10,.79]]){
  disc(.374,ty,tz,.022,1.98,gold)
  for(const x of [-.63,1.38])disc(x,ty,tz,.036,.032,lemon,true)                         // outer hex tension nuts
 }
 // Grooved brass paper nip-guide bar with 5 tension spring fingers right at the emergence nip
 disc(.374,1.724,.295,.018,1.76,gold,true)
 for(let k=-2;k<=2;k++)box(.374+k*.28,1.724,.285,.028,.044,.032,lemon,true)
 // Two counter-rotating relief print drums with stepped cast-iron/brass end flanges & radial bolt rings
 for(const y of [low,high]){
  roll(.374,y,shaft,.23,1.504,y===high?.015:.49)
  for(const s of [-1,1]){
   const cx=.374+s*.785
   disc(cx,y,shaft,.232,.074,'#d63e26')
   disc(.374+s*.76,y,shaft,.238,.016,'#ff9a59',true)
   disc(.374+s*.832,y,shaft,.172,.044,'#341842')                                        // beveled cast-iron flange collar
   disc(.374+s*.842,y,shaft,.158,.038,'#803049')
   disc(.374+s*.864,y,shaft,.068,.07,gold,true)
   // Six radial brass bolt heads on each drum endcap
   for(let b=0;b<6;b++){
    const a=b*PI/3+(y===high?.25:0)
    gem(.374+s*.826,y+.188*sin(a),shaft+.188*cos(a),.015,.015,.015,lemon,true)
   }
  }
 }
 // Open-spoked brass drive wheel with spoke rivets, bevel flange, meshed lower pinion, bronze idler gear & sculpted crank
 function wheel(y,r,n,ox=-.702,oz=shaft){
  const m=n*2
  function at(i,s,dx=0){return [ox+dx,y+s*r*sin(i*TAU/m),oz+s*r*cos(i*TAU/m)]}
  for(let i=0;i<m;i++){
   const a=i*TAU/m
   quad(at(i,.81,-.039),at(i+1,.81,-.039),at(i+1,1,-.039),at(i,1,-.039),gold,i%4?'#ffc25f':lemon)
   quad(at(i,.81,.039),at(i+1,.81,.039),at(i+1,1,.039),at(i,1,.039),'#cf6632',gold)
   for(const j of [.81,1])quad(at(i,j,-.039),at(i+1,j,-.039),at(i+1,j,.039),at(i,j,.039),i%3?'#e78a23':'#b5561e','#883524')
   if(i%2===0)box(...at(i,1.036),.07,r*.121,.034,'#ffb229',false,a)
  }
  for(let i=0;i<6;i++){
   box(...at(i*m/6,.5),.055,r*.115,r*.8,'#faac39',false,i*PI/3)
   gem(...at(i*m/6,.89,-.044),.014,.014,.012,lemon,true)                                // rim spoke rivets
  }
  disc(ox,y,oz,r*.29,.146,'#bd5e2a')
  disc(ox-.073,y,oz,r*.219,.046,lemon,true)
  disc(ox-.103,y,oz,r*.119,.03,'#832e24')
 }
 wheel(high,.292,24);wheel(low,.149,12)
 wheel(1.42,.108,10,-.68,.305)                                                          // meshed lower-front bronze idler gear
 seg([-.813,high,shaft],[-.813,1.766,.373],.029,gold,true)
 disc(-.856,1.766,.373,.051,.103,gold)
 seg([-.907,1.766,.373],[-.907,1.528,.441],.025,lemon,true)
 // Tapered crimson hand crank grip with brass ferrule collar & domed end cap
 disc(-.916,1.528,.441,.042,.024,gold,true)
 disc(-.962,1.528,.441,.052,.11,coral,true)
 disc(-1.022,1.528,.441,.04,.024,'#af143b')
 gem(-1.038,1.528,.441,.02,.03,.03,lemon,true)
 // Under the valves the three colour stations have different ink levels, finial valves, highlight slivers & bubbles.
 disc(.374,2.228,shaft,.043,1.74,gold)
 const inks=[[berry,'#9d1243','#ff88b4'],['#ffb10a','#d34e0e','#fff985'],['#16d5da','#094f87','#83fff0']]
 for(const [k,x] of [-.18,.37,.92].entries()){
  const [c,shade,glint]=inks[k],h=2.395,l=[.26,.214,.161][k]
  disc(x,2.233,shaft,.057,.48,shade)
  for(const sx of [-.24,.24])disc(x+sx,2.233,shaft,.066,.024,'#a85c26')                 // bronze bearing collars
  for(let i=-3;i<=3;i++)disc(x+i*.061,2.233,shaft,.067,.038,c,true)
  // Brass metering T-valve & coloured feed pipe into each ink roller
  jar(x,h-.058,shaft,.044,.042,gold,true)
  const route=[[x,h-.03,.56],[x,h-.035,.347],[x+.099,h-.071,.321],[x+.099,2.206,.33]]
  for(let j=1;j<route.length;j++)seg(route[j-1],route[j],.023,c,true)
  for(const y of [h-.032,h+.371])jar(x,y,shaft,.095,.052,gold)
  for(const y of [h-.003,h+.342])jar(x,y,shaft,.089,.013,lemon,true)
  // Turned brass finial cap & petcock cross-valve on top of every pear reservoir
  jar(x,h+.418,shaft,.042,.048,gold,true)
  gem(x,h+.454,shaft,.028,.028,.028,lemon,true)
  disc(x,h+.42,shaft,.013,.11,gold,true)
  const profile=[[.063,0],[.133,.061],[.166,.143],[.17,l],[.166,.291],[.123,.33],[.063,.351]]
  const v=(i,j)=>[x+profile[j][0]*cos(i*PI/5),h+profile[j][1],shaft+profile[j][0]*sin(i*PI/5)]
  for(let i=0;i<10;i++)for(let j=0;j<6;j++){
   const glass=j>=3,s=[1,2,7].includes(i)
   const dark=glass?s?'#8685a8':'#4f385c':s?c:shade
   const light=glass?s?'#f8f6ef':'#b58d9f':s||j===2?glint:c
   quad(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),dark,light)
  }
  jar(x,h+l,shaft,.175,.014,glint,true)
  // Crisp vertical glass specular ribbon + extra luminous trapped ink bubbles
  quad([x-.154,h+.08,shaft-.05],[x-.138,h+.08,shaft-.075],[x-.126,h+.30,shaft-.072],[x-.142,h+.30,shaft-.046],'#fff6ee','#ffffff')
  for(const [dx,dy,r] of [[-.106,.074,.014],[-.093,.114,.021],[-.045,.131,.011],[.042,.088,.015],[-.02,.17,.012]])gem(x+dx,h+dy,.424,r,r,r,glint,true)
  gem(x-.156,h+.204,.52,.016,.073,.026,'#fff6ee',true)
 }

 // ---- Twin articulated brass & mulberry overhead press task lamps (casting warm apricot workshop depth) ----
 for(const [lx,dir] of [[-.545,1],[1.293,-1]]){
  const arm=[[lx,2.34,.58],[lx,2.62,.52],[lx+dir*.08,2.74,.38],[lx+dir*.14,2.68,.24]]
  for(let j=1;j<arm.length;j++){
   seg(arm[j-1],arm[j],.02,gold,true)
   gem(...arm[j],.028,.028,.028,'#b55a2c')
  }
  const [sx,sy,sz]=arm[3]
  // Faceted plum-and-brass conical shade with bright apricot-gold inner reflector & warm glowing bulb
  const nS=8, topR=.048, botR=.155, shH=.13
  for(let i=0;i<nS;i++){
   const a0=i*TAU/nS, a1=(i+1)*TAU/nS
   const t0=[sx+topR*cos(a0),sy,sz+topR*sin(a0)], t1=[sx+topR*cos(a1),sy,sz+topR*sin(a1)]
   const b0=[sx+botR*cos(a0),sy-shH,sz+botR*sin(a0)], b1=[sx+botR*cos(a1),sy-shH,sz+botR*sin(a1)]
   quad(t0,t1,b1,b0,plum,'#7a387c')
   quad(b0,b1,[sx+topR*.6*cos(a1),sy-.02,sz+topR*.6*sin(a1)],[sx+topR*.6*cos(a0),sy-.02,sz+topR*.6*sin(a0)],'#ffa640',lemon)
  }
  jar(sx,sy-shH+.006,sz,botR+.006,.014,gold,true)                                       // brass shade rim
  gem(sx,sy-.088,sz,.048,.054,.048,'#fff4c2',true)                                      // warm glowing task bulb
 }

 // ---- Compact multi-tier brass-wire drying print rack on the east rear corner of the press ----
 // Strictly inside counter footprint (x = 1.38..1.60, z = .54..0.84) so east guest aisle stays 100% open.
 for(const x of [1.39,1.59]){
  seg([x,.84,.82],[x,1.62,.78],.014,plum)
  seg([x,.84,.58],[x,1.62,.56],.014,plum)
  gem(x,1.63,.78,.018,.018,.018,gold,true);gem(x,1.63,.56,.018,.018,.018,gold,true)
 }
 const dryCols=[[aqua,'#047c86'],[coral,'#d63e26'],[berry,'#9d1243'],[PP.yellow,'#f5981a']]
 for(let t=0;t<4;t++){
  const ry=1.02+t*.165
  seg([1.38,ry,.57],[1.60,ry,.57],.009,gold,true)
  seg([1.38,ry+.045,.80],[1.60,ry+.045,.80],.009,gold,true)
  // Freshly printed colorful sheet resting at an angle on each drying tier
  const [c1,c2]=dryCols[t]
  quad([1.40,ry+.008,.56],[1.58,ry+.008,.56],[1.58,ry+.052,.79],[1.40,ry+.052,.79],'#f7e4c0',ivory)
  quad([1.43,ry+.016,.59],[1.55,ry+.016,.59],[1.55,ry+.044,.75],[1.43,ry+.044,.75],c2,c1)
 }

 // Lit ink bands on the upper drum and a loose fresh print curling forward off the nip
 for(const [bx,bc] of [[-.18,berry],[.37,'#ffb10a'],[.92,aqua]])disc(bx,high,shaft,.238,.07,bc,true)
 for(const [bx,bc] of [[.1,aqua],[.64,berry]])disc(bx,low,shaft,.238,.05,bc,true)
 print([[.62,1.74,.30],[.62,1.83,.17],[.62,1.9,.03],[.62,1.9,-.07],[.62,1.84,-.13],[.62,1.75,-.12],[.62,1.7,-.06]].map(([x,y,z],j)=>[x,y,z,.62,j*.2,['#ffffff','#fff1cb','#ffe7ae','#ffffff','#ffd79a','#fff6cd','#ffe7ae'][j],.03]))
 // Paper stock and output tray. The web advances from the rear roll into the nip, bends down, then concertinas.
 disc(.354,1.916,.834,.182,1.55,'#ffe3bb',true)
 for(const x of [-.442,1.144]){
  disc(x,1.916,.834,.082,.042,'#b85e2a')
  disc(x,1.916,.834,.068,.066,gold,true)
 }
 box(.331,1.121,.222,1.481,.056,.434,plum)
 box(.331,1.136,.002,1.485,.039,.018,gold,true)
 flatRect(-.39,1.05,.02,.42,1.151,'#ffdf9e','#fff2cf')                                  // warm task-lamp pool on catch tray
 const pleats=[[.83,1.728],[.56,1.718],[.309,1.718],[.19,1.7],[.116,1.62],[.085,1.49],[.073,1.382],[.138,1.177],[.081,1.289],[.021,1.159],[-.027,1.19]]
 print(pleats.map(([z,y],j)=>[.35,y,z,1.262,j*.17,['#c76753','#fff9ee','#ffe7ae','#ffe7ae','#ffffff','#fff1cb','#ffca83','#b86a46','#fff6cd','#ca784b','#fffce9'][j],j>5?.022*sin(j):0]))
 // Oversize folded proof, hung clear of the canopy sign, with crisp brass binder rings at every hanger.
 const zig=[]
 for(let j=0;j<=16;j++){
  const x=-1.59+j*.208,y=(j%2?2.78:3.2)+.074*cos(j*.36),z=1.04
  if(j%4===0){
   jar(x,(3.425+y)/2,z,.015,3.425-y,gold)
   box(x,y,z,.068,.079,.079,lemon,true)
   disc(x,y+.055,z,.034,.018,gold,true)
   gem(x,y-.032,z-.042,.016,.016,.016,coral,true)
  }
  zig.push([x,y,z])
 }
 for(let j=1;j<zig.length;j++){
  const edge=(i,t)=>{const [x,y,z]=zig[i];point(paper,[x,y+.1*t,z+.64*t],i%2?'#fff0b8':'#ff5a3c',[t,i*.5])}
  edge(j-1,0);edge(j-1,1);edge(j,1);edge(j,1);edge(j,0);edge(j-1,0)
 }
 // Brass incoming Star Post parcel tube with clear faceted glass sleeve, bolted flanges & star-sealed capsule inside.
 const pipe=[[-1.47,3.41,2.24],[-1.47,2.902,2.24],[-1.36,2.791,2.24],[-.639,2.791,2.24],[-.528,2.773,2.119],[-.521,2.396,.852],[-.52,2.281,.581]]
 for(let i=1;i<pipe.length;i++){
  if(i===3){
   // Scroll capsule inside the clear sleeve
   disc(-1.02,2.791,2.24,.046,.34,'#ffdca0',true)
   for(const sx of [-1.17,-.87])disc(sx,2.791,2.24,.052,.024,gold,true)
   // Faceted glass-sheen barrel around the capsule (upper/lower specular highlights, open visual clarity)
   for(let s=0;s<8;s++){
    const a0=s*TAU/8, a1=(s+1)*TAU/8, r=.078
    const p=(x,a)=>[x,2.791+r*sin(a),2.24+r*cos(a)]
    const cLo=[1,2].includes(s)?'#9cebf4':'#57467b', cHi=[1,2].includes(s)?'#ffffff':'#b9a8d8'
    if(s!==5&&s!==6)quad(p(-1.30,a0),p(-.72,a0),p(-.72,a1),p(-1.30,a1),cLo,cHi)
   }
  }else seg(pipe[i-1],pipe[i],.041,gold)
 }
 for(const x of [-1.32,-1.28,-.75,-.71]){
  disc(x,2.791,2.24,.086,.024,gold,true)
  for(let b=0;b<4;b++){const a=b*PI/2+.4;gem(x,2.791+.09*sin(a),2.24+.09*cos(a),.011,.011,.011,lemon,true)}
 }
 // Wall-mount brass hanger collars fastening the parcel tube
 for(const x of [-1.38,-.66])box(x,2.791,2.35,.045,.09,.14,'#8f4a24')
 flatStar(-1.02,2.792,2.155,.064,.028,5,berry,'#ff7bb2','xy',.18)

 const seg0=seg,gem0=gem,spire0=spire,tri0=tri
 {
  const S=1.55,PX=1.0,PY=1.164,PZ=.1,Tp=([x,y,z])=>[PX+(x-PX-.05)*S,PY+(y-PY)*S,PZ+(z-PZ)*S]
  const seg=(p,q,r,c,l)=>seg0(Tp(p),Tp(q),r*S,c,l)
  const gem=(x,y,z,a,b,d,c,l)=>gem0(...Tp([x,y,z]),a*S,b*S,d*S,c,l)
  const spire=(x,y,z,w,h,d,c,rx,ry,rz,l)=>spire0(...Tp([x,y,z]),w*S,h*S,d*S,c,rx,ry,rz,l)
  const tri=(a,b,c,col,hi)=>tri0(Tp(a),Tp(b),Tp(c),col,hi)
 // ---- Folded Origami Proof Minder with pleated collar & paint-dipped brushes ----
 const origami='#edaa82'
 for(const s of [-1,1]){
  const f=[1.05+s*.103,1.164,.107],k=[1.054+s*.12,1.247,.077]
  seg(f,k,.026,wine);seg(k,[1.045,1.297,.161],.033,'#703755')
  gem(...f,.067,.026,.042,origami)
  tri([1.041,1.457,.137],[1.051+s*.119,1.236,.143],[1.048,1.283,.032],s>0?origami:ivory,coral)
  const arm=[1.035+s*.16,1.417,.102],hand=s<0?[.87,1.552,.083]:[1.226,1.322,.072]
  seg([1.058,1.383,.182],arm,.024,origami,true);seg(arm,hand,.017,ivory,true)
  gem(...hand,.026,.034,.032,ivory,true)
 }
 // Pleated origami neck collar ruffles
 for(let p=0;p<6;p++){
  const a0=-.8+p*.32, a1=a0+.26, r=.088
  tri([1.04,1.42,.10],[1.04+r*sin(a0),1.365,.10-r*cos(a0)],[1.04+r*sin(a1),1.382,.10-r*cos(a1)],p%2?ivory:coral,origami)
 }
 // Slung painter brushes with brightly dipped cyan, magenta & yellow bristle tips
 const dipCols=[aqua,berry,PP.yellow]
 for(let i=0;i<3;i++){
  const tip=[1.247+i*.037,1.59+i*.051,.217]
  seg([1.047,1.287,.217],tip,.012,gold,true)
  gem(...tip,.021,.065,.02,'#341e49')
  spire(tip[0]+.006,tip[1]+.042,tip[2],.02,.038,.02,dipCols[i],0,0,-.34,true)
 }
 const folds=[[.849,1.537,.12],[1.051,1.763,.148],[1.213,1.55,.124],[1.038,1.405,.073]]
 for(let j=0;j<4;j++){
  tri(folds[j],folds[(j+1)%4],[.978,1.562,-.02],['#ffdab6','#ffd3ab','#e8986b','#ffd49d'][j],ivory)
  tri(folds[j],folds[(j+1)%4],[1.092,1.57,.289],origami,ivory)
 }
 tri(folds[1],[1.134,1.831,.156],[1.14,1.787,.145],ivory,origami)
 tri([1.134,1.831,.156],[1.14,1.787,.145],[1.218,1.738,.141],wine,origami)
 for(const x of [.922,1.04]){
  const v=i=>[x+(i%2?.026:.052)*cos(i*PI/10),1.558+(i%2?.025:.058)*sin(i*PI/10),-.014]
  for(let i=0;i<20;i++)tri(v(i),v(i+1),[x,1.558,-.016],'#6d3a55','#180e29')
  gem(x-.005,1.572,-.022,.009,.012,.009,'#ffffff',true)
 }
 seg([.946,1.485,.008],[.996,1.47,.007],.006,wine)
 seg([.996,1.47,.007],[1.055,1.51,.005],.006,wine)

 }

 // ---- Chrome-Violet Elastic Splat Mascot rising from its half-open brass-rimmed red ink tin ----
 const tx=1.431
 jar(tx,.946,.218,.168,.22,'#c81349')
 for(const y of [.846,1.05])jar(tx,y,.218,.178,.024,gold,true)
 jar(tx,1.065,.218,.157,.01,wine)
 // Properly sculpted propped-open circular red ink tin lid with gold beveled rim & brass hinge
 const lx=1.592, ly=1.08, lz=.222, lr=.168
 ctx.put('post',X+lx,L0+ly,Z+lz,lr,.028,lr,'#c81349',0,0,-.92,false)
 ctx.put('post',X+lx,L0+ly,Z+lz,lr+.01,.014,lr+.01,gold,0,0,-.92,true)
 ctx.put('post',X+lx-.012,L0+ly-.008,Z+lz,lr-.016,.01,lr-.016,wine,0,0,-.92,false)
 box(1.575,1.045,.222,.038,.028,.055,gold,true)                                        // brass tin hinge
 gem(tx,1.166,.186,.157,.149,.145,'#6d45b2',true)
 // Faceted chrome-lavender highlight crown + three glossy upturned droplet antennae
 for(const [x,y,z] of [[1.282,1.288,.149],[1.507,1.422,.216],[1.581,1.245,.196]]){
  tri([tx-.118,1.199,.139],[tx+.089,1.207,.107],[x,y,z],'#492880','#c9aaff')
  gem(x,y,z,.038,.043,.039,'#b6a2ff',true)
  gem(x-.019,y+.017,z-.017,.013,.012,.015,'#ffffff',true)
 }
 // Dripping violet ink bead over the tin's front brass rim
 gem(tx-.09,1.045,.046,.024,.032,.018,'#9d66ff',true)
 for(const x of [1.338,1.435]){
  gem(x,1.2,.076,.039,.054,.033,'#311347',true)
  gem(x-.005,1.205,.054,.022,.035,.024,'#ff6fc4',true)
  gem(x-.012,1.222,.036,.009,.011,.008,'#ffffff',true)
 }
 tri([1.307,1.16,.069],[1.466,1.162,.046],[1.366,1.095,.037],wine,berry)
 tri([1.322,1.15,.058],[1.453,1.155,.036],[1.363,1.129,.032],ivory)

 // ---- Two additional pocket-sized Mini Ink-Drop Alien Mascots (Berry-Pink & Cyan) ----
 function inkDropMascot(mx,my,mz,cBody,cHi,cDark,cEye,scale=1){
  // Glossy painted puddle base
  flatStar(mx,my+.004,mz,.095*scale,.072*scale,6,cDark,cBody,'xz',.2)
  // Plump teardrop alien body with curved top splash-tip & twin cheeky cheek-splats
  gem(mx,my+.072*scale,mz,.068*scale,.074*scale,.064*scale,cBody,true)
  spire(mx,my+.145*scale,mz,.042*scale,.072*scale,.042*scale,cHi,0,0,.18,true)
  for(const s of [-1,1]){
   gem(mx+s*.056*scale,my+.095*scale,mz+.006*scale,.022*scale,.028*scale,.022*scale,cHi,true)
   gem(mx+s*.026*scale,my+.086*scale,mz-.054*scale,.019*scale,.024*scale,.014*scale,'#241038',true)
   gem(mx+s*.025*scale,my+.089*scale,mz-.064*scale,.012*scale,.016*scale,.009*scale,cEye,true)
   gem(mx+s*.021*scale,my+.096*scale,mz-.070*scale,.005*scale,.006*scale,.005*scale,'#ffffff',true)
  }
  // Happy crescent grin
  tri([mx-.024*scale,my+.058*scale,mz-.058*scale],[mx+.024*scale,my+.058*scale,mz-.058*scale],[mx,my+.040*scale,mz-.062*scale],'#241038',ivory)
 }
 inkDropMascot(-1.16,.82,.04,berry,'#ff7ec2','#8c1242',aqua,.92)                        // Berry-Pink helper beside Paintpuddle swatch
 inkDropMascot(-.35,1.15,.14,'#16d5da','#83fff0','#0a6b8a',lemon,.96)                   // Cyan helper perched on west press tray lip

 // ---- Foreground Graphic Print Rack & Crisp Operable Lift FL-NW Reveal ----
 // Rack backing is trimmed back 11 cm on the north side (z_world <= 50.86) to cleanly reveal FL-NW's NW corner,
 // uninterrupted yellow safety bands, and a crisp illuminated operable lift badge & floor call column.
 const rack=frame(-13.707,0,50.492,0)
 rack.B(0,1.745,-.055,.011,2.58,.854,'#2b1d46')
 for(const z of [-.445,.355]){
  rack.B(-.014,1.714,z,.02,2.34,.034,'#653667')
  rack.B(-.027,1.714,z,.007,2.29,.008,'#bc5b72',true)
 }
 // Operable lift FL-NW corner trim, illuminated cyan [O] lift emblem & 4-deck floor status / call panel (z_local = +.375..+.505)
 // Chamfered brass & plum corner guard split cleanly around the 3 yellow safety bands (y = 0.30..0.39, 1.67..1.76, 3.04..3.13)
 for(const [y0,y1] of [[.42,1.64],[1.79,3.01]]){
  const ym=(y0+y1)/2, yh=y1-y0
  rack.B(-.008,ym,.505,.026,yh,.026,'#3a255c')
  rack.B(-.018,ym,.512,.012,yh-.02,.012,gold,true)
 }
 // Upper operable lift portal badge [O] + ▲/▼ travel arrows (y = 1.94..2.38, directly above mid yellow safety band)
 rack.B(-.012,2.14,.432,.024,.44,.118,'#1b1433')
 rack.B(-.019,2.14,.432,.012,.452,.128,gold)
 rack.B(-.025,2.14,.432,.008,.418,.102,'#191230')
 // Glowing cyan square-with-circle lift icon [O] in flat (rack local -> printCounter local: dx = -1.357, dy = -0.08, dz = -1.808)
 const liftX=-1.387, liftY=2.14-L0, liftZ=-1.376
 for(const [y0,y1,z0,z1] of [[.048,.062,-.044,.044],[-.062,-.048,-.044,.044],[-.062,.062,-.044,-.032],[-.062,.062,.032,.044]]){
  quad([liftX,liftY+y0,liftZ+z0],[liftX,liftY+y0,liftZ+z1],[liftX,liftY+y1,liftZ+z1],[liftX,liftY+y1,liftZ+z0],aqua,'#a2fff7')
 }
 for(let i=0;i<10;i++){
  const a0=i*TAU/10, a1=(i+1)*TAU/10
  quad([liftX,liftY+.026*sin(a0),liftZ+.026*cos(a0)],[liftX,liftY+.026*sin(a1),liftZ+.026*cos(a1)],
       [liftX,liftY+.015*sin(a1),liftZ+.015*cos(a1)],[liftX,liftY+.015*sin(a0),liftZ+.015*cos(a0)],aqua,'#ffffff')
 }
 // Glowing ▲ / ▼ direction chevrons above & below the [O] icon
 tri([liftX,liftY+.092,liftZ-.028],[liftX,liftY+.092,liftZ+.028],[liftX,liftY+.138,liftZ],lemon,'#ffffff')
 tri([liftX,liftY-.092,liftZ-.028],[liftX,liftY-.092,liftZ+.028],[liftX,liftY-.138,liftZ],aqua,'#ffffff')
 // Mid 4-deck lift readout (B · 0 · 1 · 2, active ground deck 0 lit bright) + glowing cyan call button (y = 1.06..1.54)
 rack.B(-.012,1.30,.432,.024,.46,.116,'#1b1433')
 rack.B(-.019,1.30,.432,.012,.472,.126,gold)
 rack.B(-.025,1.30,.432,.008,.438,.100,'#191230')
 for(let d=0;d<4;d++){
  const active=d===1                                                                    // deck 0 (Station) lit
  rack.B(-.031,1.34+d*.044,.432,.008,.024,.068,active?aqua:'#342a58',active)
  if(active)rack.B(-.034,1.34+d*.044,.432,.005,.012,.052,'#ffffff',true)
 }
 rack.D(-.029,1.18,.432,.034,.014,gold,true)                                            // brass call button collar
 rack.D(-.036,1.18,.432,.022,.012,aqua,true)                                            // glowing cyan call button

 // Hanging screenprint stacks on gleaming gold rails with wire-loop brass binder clips & curled sheet edges
 for(const [i,y] of [2.046,1.385,.879].entries()){
  const tilt=[-.082,.067,-.044][i],z=[-.014,.014,-.006][i]
  rack.B(-.018,y+.24,-.045,.026,.028,.834,gold,true)                                    // gleaming brass horizontal hanger rail
  rack.B(-.028,y+.248,-.045,.009,.009,.82,lemon,true)                                   // specular highlight strip on rail
  for(const bz of [-.435,.345])rack.B(-.022,y+.24,bz,.04,.044,.026,'#b55a2c')           // bronze rail end brackets
  for(let j=0;j<5;j++)rack.K('box',-.020-j*.009,y-.009+j*.003,z+.009*j,.010,.30,.45,[plum,'#9c5e5a','#c5836b','#edc594','#ffe0af'][j],tilt*(j-1.5)*.45,0,0,false)
  const m=new T.Mesh(new T.PlaneGeometry(.45,.30),canvasMat('press-imprint-'+i,288,192,(g,w,h)=>rackInk(g,w,h,i)))
  m.position.copy(V(-13.769,y,z+50.522));m.quaternion.setFromEuler(new T.Euler(0,-PI/2,-tilt,'YXZ'));grp.add(m)
  // Chunky brass binder clip + twin angled spring wire loops
  rack.B(-.067,y+.205,z,.033,.067,.088,'#cc6028')
  rack.D(-.082,y+.242,z,.034,.028,gold,true)
  rack.D(-.099,y+.242,z,.015,.014,wine)
  rack.B(-.082,y+.181,z,.012,.014,.082,lemon,true)
  for(const s of [-1,1])rack.L([-.072,y+.235,z+s*.026],[-.092,y+.295,z+s*.014],.006,lemon,true)
  rack.L([-.092,y+.295,z-.014],[-.092,y+.295,z+.014],.006,lemon,true)
 }
 // Bottom sticker & label tape dispenser: coral-star tape roll (north) + magenta/teal dot roll (south) + brass tear bar
 for(const z of [-.406,.315]){
  rack.B(-.042,.553,z,.09,.123,.034,plum)
  rack.D(-.067,.553,z+(z<0?.024:-.024),.052,.016,gold,true)                             // stepped brass flange collars
 }
 rack.L([-.067,.553,-.406],[-.067,.553,.315],.022,gold,true)
 rack.L([-.155,.395,-.38],[-.155,.395,.29],.010,gold,true)                              // toothed brass tear-off bar
 for(const [idx,z] of [-.182,.108].entries()){
  rack.K('post',-.067,.553,z,.097,.193,.097,ivory,PI/2,0,0,true)
  for(const s of [-1,1])rack.K('post',-.067,.553,z+s*.098,.048,.012,.048,'#9d4d24',PI/2,0,0,false)
  rack.B(-.163,.48,z,.005,.155,.191,ivory,true)
  if(idx===0){
   // Magenta & teal polka-dot sticker roll
   for(let i=0;i<3;i++)for(const s of [-1,1])rack.D(-.169,.429+i*.058,z+s*.041,.025,.007,(s<0)!=(i%2===1)?berry:'#00afae',true)
  }else{
   // Coral-red outlined wavy star sticker roll (matching 04.png bottom-right!)
   const sx=-1.357-.171, sz=-1.808+z
   for(let i=0;i<3;i++){
    const sy=.426+i*.054-.08
    flatStar(sx,sy,sz,.034,.017,5,'#ef4a1c','#fb553f','yz',0)
    flatStar(sx-.001,sy,sz,.019,.009,5,ivory,ivory,'yz',0)
   }
  }
 }
 // Freshly pulled proofs pegged on a sagging line over the press, the 03/04 garland.
 {
  const n=9,line=t=>[-1.02+2.5*t,3.13-.13*Math.sin(PI*t),.02]
  for(let i=0;i<10;i++)seg(line(i/10),line((i+1)/10),.012,gold,true)
  for(let i=0;i<n;i++){
   const [x,y,z]=line((i+.5)/n),t=i%2?.07:-.07,d=i%2?.075:-.02
   print([[x,y-.01,z,.27,i*.31,'#ffffff',t*.3],[x+.012,y-.2,z+d,.27,i*.31+.5,'#f3e6d4',t],[x,y-.4,z-d*.4,.27,i*.31+1,'#ffffff',t*1.5]])
   box(x,y,z-.012,.045,.07,.024,i%3===0?berry:i%3===1?aqua:gold,true)
  }
  for(const t of [0,1])seg(line(t),[line(t)[0],3.56,.02],.008,gold,true)
 }
 const map=canvasMat('ink-parade-block',256,224,proofInk).map
 map.wrapT=T.RepeatWrapping
 mesh(flat,null);mesh(paper,map)
}

function rackInk(g,w,h,k){
 const ink='#302259',mag='#e21d72',sea='#007b89',blue='#2551ba',cream='#ffebbf'
 const dot=(x,y,a,b,c)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fillStyle=c;g.fill()}
 const path=(pts,c)=>{g.beginPath();for(const p of pts)g.lineTo(...p);g.closePath();g.fillStyle=c;g.fill()}
 const star=(x,y,r,c,n=5)=>path(Array.from({length:n*2},(_,i)=>[x+(i%2?.55:1)*r*sin(i*PI/n),y-(i%2?.55:1)*r*cos(i*PI/n)]),c)
 g.fillStyle=cream;g.fillRect(0,0,w,h)
 // Subtle screenprint crop registration marks at corners
 g.strokeStyle='rgba(48,34,89,0.22)';g.lineWidth=2;g.strokeRect(8,8,w-16,h-16)
 for(let i=0;i<27;i++)for(let j=0;j<7;j++)dot(31+8*i+3*j,147+5*j-38*sin(i*.15),.55+j*.45,.55+j*.45,[blue,sea,mag][k])
 if(k===0){
  for(const [x,y] of [[63,64],[147,28],[231,45],[249,102]]){
   path([[113,128],[x,y],[184,123]],blue);dot(x,y,13,13,mag);dot(x-3,y-4,4.5,3.5,cream)
  }
  dot(149,107,74,47,mag);dot(148,98,68,41,ink)
  for(const x of [115,157]){dot(x,86,13,18,cream);dot(x+1,93,7,12,mag)}
  path([[98,110],[137,118],[193,98],[165,128],[123,131]],cream)
 }else if(k===1){
  g.save();g.translate(142,97);g.rotate(-.47)
  for(let j=0;j<3;j++){g.beginPath();g.ellipse(0,0,119-10*j,42-10*j,0,0,TAU);g.strokeStyle=j===1?'#16b5a8':sea;g.lineWidth=6.5;g.stroke()}
  g.restore();star(133,94,86,'#ef4a1c');star(133,94,58,cream)
  star(221,129,24,'#f5981a',4);star(61,49,18,'#f5981a',4)
 }else{
  for(let j=0;j<7;j++)path([[16+j,164-j*9],[258-j*8,21+j*6],[185,83]],mag)
  path([[172,86],[211,165],[150,132],[104,159],[146,81]],ink)
  path([[80,70],[151,17],[212,74],[152,128]],'#dd8b61');path([[86,68],[151,17],[193,68],[152,123]],cream)
  for(const x of [118,164])star(x,69,19,ink,12)
  path([[119,93],[142,97],[164,87],[144,102]],ink)
 }
 for(const [x,y] of [[34,86],[237,79],[84,26],[248,157]])star(x,y,8.5,k===1?'#fb770e':mag,4)
}

export default function buildInkCounter(){
 printCounter()
 understone()
 rotten()
}

