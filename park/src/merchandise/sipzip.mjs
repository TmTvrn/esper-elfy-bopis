// SipZip, the reusable water bottle: the bottle tower, its water-wisp sculpture and the kiosk. Product sheets #60-64.
import {cos,sin} from '../core/scene-context.mjs'
import {bubble,W,ICE,PI,enamelShop,COPPER,BRASS,IVORY} from './pack-printing.mjs'
import {tau} from '../core/math.mjs'

// ---- The bottle tower (product sheets #60-64). SipZip is a reusable water bottle, not a toy and not a drink. ----
// Restyled toward #64: tall capsule bottles with a half-full glowing liquid, a pale gel shell above the waterline and a
// clear tape band wrapped on a slant, in the six colours of the #62 logo (cyan, blue, pink, orange, green, purple). Caps
// follow #60: a bent straw (blue, orange), a pink spout, a carry loop (green, cyan). The #62 logo sits on a dark plate with
// the two round i-dots as lit balls on the pole. Two towers (the blockout's whole SipZip stock): one beside the Canyon
// Daypack on the Adventure Club trail wall (High Orchard), one at the east end of Pantry Row, near the Sky Canteen cafe.
const SZ=[['#18c8e8','#bff1fa','loop'],['#2a5cff','#b8c9ff','straw'],['#ff3fa0','#ffc0df','spout'],['#ff8a1f','#ffd2a0','straw'],['#7fe030','#d4f6a8','loop'],['#8a4cf0','#d8c4fa','spout']]
function capsule(F,x,y,z,k,tilt){
 const {put,beam,col,ball}=F
 const [c,pale,cap]=SZ[k%6], r=.08, H=.34, Lq=.17
 ball(x,y+r,z,r*.99,r*.9,r*.99,c,true)                               // glowing liquid, round bottom
 col(x,y+r,z,r*.99,Lq,c,true)
 col(x,y+r+Lq-.004,z,r*1.0,.012,'#ffffff',true)                      // waterline
 col(x,y+r+Lq+.008,z,r*.985,H-2*r-Lq-.008,pale)                      // pale gel shell above the water
 ball(x,y+H-r,z,r*.985,r*.9,r*.985,pale)                             // capsule top
 col(x,y+H-.02,z,r*.72,.05,c)                                        // cap
 col(x,y+H+.03,z,r*.78,.012,'#ffffff')
 // clear tape band wrapped on a slant, as on the #60 pink bottle and the #64 capsules
 put('post',x,y+.2,z,r*1.13,.032,r*1.13,'#f3ecff',.42*tilt,0,.3*tilt)
 const t=y+H+.03
 if(cap==='straw'){beam([x,t,z],[x+.015,t+.12,z],.0075,c);beam([x+.015,t+.12,z],[x+.065,t+.16,z],.0075,c)}
 else if(cap==='spout'){beam([x,t,z],[x,t+.04,z],.016,c);beam([x,t+.04,z],[x-.04,t+.075,z],.014,c)}
 else{beam([x,t,z-.03],[x,t+.06,z-.03],.007,c);beam([x,t,z+.03],[x,t+.06,z+.03],.007,c);beam([x,t+.06,z-.03],[x,t+.06,z+.03],.007,c)}
}
export function sipzip(F,B){
 const {put,box,sign,col,ball,plate}=F
 col(0,B,0,.5,.08,'#2a0f4a'); col(0,B+.08,0,.52,.015,'#18c8e8',true); col(0,B,0,.07,1.9,'#d9e4f2')
 for(let t=0;t<3;t++){
  const y=B+.35+t*.52, r=.36-t*.06
  col(0,y,0,r*2+.1,.04,'#efe6ff')
  const n=8-t*2
  for(let k=0;k<n;k++){
   const a=k*tau/n+t*.3
   capsule(F,cos(a)*r*.78,y+.04,sin(a)*r*.78,k+t*2,k%2?1:-1)
  }
 }
 ball(0,B+2.02,-.13,.1,.1,.1,'#ff8a1f',true)                          // the two i-dots from the logo
 ball(0,B+2.02,.13,.1,.1,.1,'#7fe030',true)
 box(-.31,B+2.42,0,.04,.34,.9,'#2a0f4a')
 plate('sipzip-logo',512,128,(a,w,h)=>{a.fillStyle='#1c0a33';a.fillRect(0,0,w,h);bubble(a,'SipZip',['#18c8e8','#2a5cff','#ff3fa0','#ff8a1f','#7fe030','#8a4cf0'],w,h)},-.335,B+2.42,0,.86,.3)
 SZ.forEach(([c],i)=>{box(-.31,B+2.2,-.3+i*.12,.03,.05,.09,c,0,0,0,true);ball(-.31,B+2.2,-.3+i*.12,.015,.05,.045,c,true)})
 sign('Water bottles',-.31,B+2.08,0,.7,.12,'#ffffff',W,'#2a0f4a')
}
// Water-wisp shop sculpture, perched on the left of the top tier. The crest curls back over
// the visor, with the scarf blowing out beneath the original #62 logo.
function waterWisp(S){
 const {hose,gem,lathe,star}=S
 const blue='#167ce8', tide='#00d6ee', aqua='#62f9ff', deep='#114fbb', lime='#d3e722'
 // Grounded contact shadow puddle beneath the wisp on the top carousel tier.
 lathe(.05,1.431,.04,[[0,0,'#2b1a46'],[0,.22,'#4d3166'],[0,.29,'#8e6fa0']],14,.82)
 hose([[.11,1.43,0,.205,deep],[.06,1.51,.01,.166,blue],[-.015,1.615,0,.13,tide],[-.026,1.76,0,.084],[0,1.89,0,.074],[.036,1.965,.01,.139],[.025,2.08,0,.186],[.005,2.18,0,.168],[-.043,2.275,0,.127,blue],[-.037,2.363,.005,.097],[.022,2.45,.005,.071],[.113,2.483,.018,.05,aqua],[.2,2.46,.02,.031],[.258,2.407,.03,0]],tide,12,.86)
 // Crisp hanging droplet under the curled wave crest with bright specular tear glint & mist bead.
 hose([[.252,2.27,.04,0],[.252,2.286,.04,.028,deep],[.252,2.312,.04,.031],[.252,2.38,.04,0,aqua]],tide,8)
 gem(.244,2.316,.068,.009,.014,.005,ICE,ICE,6)
 gem(.206,2.392,.054,.011,.011,.008,aqua,ICE,6)
 // Splash curling up from the base, and translucent caustic glints following the crest & tail wave.
 hose([[.24,1.431,.045,.015],[.114,1.494,.1,.096],[-.076,1.536,.11,.093],[-.198,1.622,.064,.067],[-.219,1.717,.055,.052],[-.17,1.785,.065,.041,tide],[-.092,1.805,.074,.018,aqua],[-.056,1.778,.08,0,aqua]],blue,9)
 hose([[-.135,2.237,.088,0],[-.116,2.345,.078,.009],[-.017,2.46,.055,.007],[.066,2.503,.051,.004],[.163,2.503,.037,0]],ICE,4)
 hose([[-.185,1.625,.124,0],[-.195,1.71,.108,.007],[-.152,1.78,.105,.006],[-.095,1.798,.096,0]],ICE,4)
 // Curved coral visor with polished warm-gold rim chamfers and three glowing plum-magenta lenses.
 lathe(.023,2.068,.019,[[-.091,.184,'#ff952d'],[-.08,.222,'#ffe078'],[-.066,.227,'#ff4625'],[.048,.227,'#ff7960'],[.061,.223,'#ffd294'],[.073,.197,'#ff633a']],16,.9,.07)
 for(const i of [-1,0,1]){
  const u=.065+i*.141,y=2.066-i*.008,d=[.211,.223,.12][i+1],r=i?.047:.094
  gem(u,y,d,r*1.04,r*1.04,.025,'#ffbf76','#dc2f48')
  gem(u,y,d+.014,r*.9,r*.9,.037,i?'#ef0076':'#7f0047','#490034')
  gem(u-.32*r,y+.42*r,d+.048,.22*r,.13*r,.005,'#fff2e9','#ffa2db',6)
 }
 hose([[-.002,2.036,.279,0],[.025,2.064,.281,.009],[.06,2.078,.282,.014],[.095,2.072,.281,.01],[.128,2.044,.279,0]],'#fffca8',6)
 // Rib-knit lime collar with sculpted vertical knit ridges and striped rippling tail.
 for(let i=0;i<5;i++){
  const y=1.745+i*.026,r=.124-.018*sin(i*PI/4)
  lathe(-.016,y,0,[[-.017,r-.008,'#77891a'],[-.003,r+.004,lime],[.014,r,'#fffa48']],14,.93)
  hose([[.04,y,-.023,.018],[.173,y+.041,-.02,.019],[.296,y+.01,-.016,.018],[.44,y+.082,-.008,.019],[.543,y+.059,0,.019],[.663,y-.015,.025,.017],[.731,y+.037-.012*i,.035,0]],i===4?'#fff843':i===2?'#9eb818':lime,5)
 }
 for(let j=-3;j<=3;j++){
  const a=j*.36
  hose([[-.016+.122*sin(a),1.735,.115*cos(a),.006],[-.016+.116*sin(a),1.862,.108*cos(a),.006]],j%2?'#f4f85a':'#8fa416',4)
 }
 // Drinking flask and mouthpiece. The offset of successive rings inclines the flask into the grip.
 lathe(.325,1.53,.166,[[0,0,'#66002e'],[0,.073,'#a10042'],[.018,.09,'#ff317a'],[.034,.089,'#9b0035'],[.182,.09,'#ff0072',-.024],[.185,.091,'#ffdfec',-.024],[.194,.091,'#fa409f',-.025],[.239,.085,'#c70058',-.03],[.261,.057,'#ff69b2',-.032],[.268,.065,'#86002d',-.033],[.306,.058,'#ff2686',-.038],[.318,0,'#ff95d4',-.039]],12,1,.24)
 // Diagonal grip wrap, specular gleam & mini charm on the wisp's pink SipZip flask.
 hose([[.255,1.575,.236,0],[.248,1.67,.242,.007],[.238,1.765,.234,.005],[.232,1.815,.22,0]],'#ffe4f2',4)
 for(let j=0;j<2;j++)hose(Array.from({length:9},(_,l)=>{
  const a=tau*l/8;return [.312+.09*sin(a),1.665+.038*sin(a)+.012*j,.166+.09*cos(a),.006]
 }),j?'#fff5e9':'#ffc8e4',4)
 gem(.28,1.635,.252,.024,.03,.008,ICE,'#ff9bd0',6)
 star(.28,1.635,.262,.016,'#ff1d86',4,.45,1.2)
 hose([[.286,1.836,.166,.019],[.269,1.893,.171,.021],[.223,1.926,.18,.02],[.137,1.95,.14,.02],[.102,1.953,.115,.023]],'#ff0c7c',8)
 gem(.104,1.95,.122,.033,.033,.019,'#e91273','#7c004e')
 hose([[-.049,1.64,.042,.061],[.025,1.54,.124,.063],[.133,1.542,.19,.05],[.202,1.612,.218,.039],[.226,1.681,.22,.045]],tide,9)
 for(let j=0;j<3;j++){
  const y=1.58+.064*j,u=.245-j*.012
  hose([[.2,y-.01,.204,.029],[u,y+.018,.237,.026],[u+.053,y+.042,.253,.02,aqua],[u+.078,y+.037,.259,0,aqua]],tide,7)
 }
 // Articulated thumb wrapping near the upper flask rim.
 hose([[.215,1.69,.218,.024],[.232,1.74,.235,.02],[.26,1.765,.236,.014,aqua],[.278,1.762,.232,0,aqua]],tide,6)
}
export function sipzipKiosk(F,B){
 const {box,sign,beam,put}=F, S=enamelShop(-16.55,B,15.4)
 const {lathe,hose,gem,star}=S
 // Painted floor contact shadow under the SipZip pedestal.
 lathe(.4,.003,.15,[[0,0,'#201232'],[0,.54,'#2d1946'],[0,.64,'#47355c']],18)
 lathe(.4,0,.15,[[0,.49,'#220e39'],[.071,.5,'#503377'],[.08,.52,'#2ed1ff'],[.094,.52,ICE],[.1,0,'#372052']],16)
 for(const u of [.16,.64]){
  lathe(u,.1,-.075,[[0,.046,COPPER],[.08,.036,BRASS],[.09,.028,'#24415e'],[1.31,.028,'#73b1c2']],8)
  for(const y of [.35,.87,1.39]){
   hose([[u-.02,y-.164,-.073,.024],[u+.066,y-.028,.061,.038]],BRASS,6)
   gem(u+.062,y-.032,.072,.024,.024,.014,'#ffef9a',COPPER,6)
  }
 }
 for(let t=0;t<3;t++){
  const y=.35+t*.52, r=.82-.12*t
  lathe(.4,y,.15,[[-.026,0,'#463057'],[-.026,r-.054,'#905477'],[-.018,r-.012,'#ffc280'],[-.011,r,'#e3c9eb'],[.014,r,ICE],[.019,r,'#adfaff'],[.034,r,'#e6bde2'],[.04,r-.017,'#ffeedf'],[.04,0,'#ae8ab7']],20)
  const set=[[1,2,3,4,0,4,5,2],[3,4,5,2,0,1],[4,5,0,2]][t]
  for(const [i,k] of set.entries()){
   const front=i<(t?3:4)
   const u=front?[.087,.184,.407][t]+i*[.211,.221,.181][t]:[.117,.195,.698][t]+(i-(t?3:4))*.217
   const d=front?[.543,.45,.346][t]-.031*(i-1)**2:[.084,.108,.064][t]
   const h=y+.04,[c,pale,cap]=SZ[k]
   // Per-colourway silhouettes (tall slim, squat wide, standard) so the tower reads as individually designed bottles.
   const hs=[1.06,1,.9,1.05,.94,1.03][k], rs=[.92,1,1.12,.94,1.08,1.02][k]
   lathe(u,h+.001,d,[[0,0,'#4e225b'],[0,.084,'#945582'],[0,.118,'#e4bad5']],10,.88)
   lathe(u,h+.002,d,[[0,.062,c],[.017,.087,pale],[.035,.088,c],[.207,.088,c],[.212,.088,ICE],[.217,.088,c],[.257,.087,pale],[.284,.055,pale],[.296,.055,c],[.298,.065,'#4d2349'],[.303,.069,pale],[.337,.068,c],[.347,.06,pale],[.347,0,c]].map(([y_,r_,c_])=>[y_*hs,r_*rs,c_]),10,1,.18)
   if(front)hose([[u-.05,h+.05,d+.074,0],[u-.052,h+.145,d+.078,.007],[u-.05,h+.24,d+.074,.005],[u-.042,h+.272,d+.06,0]],ICE,4)
   if(cap==='loop')hose([[u-.029,h+.342*hs,d,.009],[u-.029,h+.389*hs,d,.01],[u-.014,h+.412*hs,d,.01],[u+.023,h+.421*hs,d,.01],[u+.046,h+.409*hs,d,.009],[u+.047,h+.381*hs,d,.009],[u+.021,h+.349*hs,d,.009]],c,6)
   else hose([[u,h+.342*hs,d,.017],[u,h+.388*hs,d,.014],[u+.018,h+.407*hs,d,.014],[u+(cap==='spout'?.045:.08),h+.43*hs,d,.014],[u+(cap==='spout'?.045:.08),h+.432*hs,d,.009,'#3f1e54']],c,7)
   // Slightly slanted silk grip around each flask, with a molded charm & distinct colorway icon hanging off the near end.
   for(let j=0;j<3;j++)hose(Array.from({length:11},(_,l)=>{
    const a=tau*l/10;return [u+.09*sin(a),h+.16+.049*sin(a)+.011*j,d+.09*cos(a),.007]
   }),['#dfafd8','#fff5e9','#ffdee5'][j],4)
   const cu=u-.038, cy=h+.12, cd=d+.087*Math.max(1,rs)+.004
   gem(cu,cy,cd,.033,.042,.01,ICE,'#f9be90',8)
   if(k===0)hose([[cu,cy-.022,cd+.012,0],[cu,cy-.01,cd+.012,.015],[cu,cy+.005,cd+.012,.012],[cu,cy+.024,cd+.012,0]],c,5)        // cyan water drop
   else if(k===3)hose([[cu+.008,cy+.024,cd+.012,.005],[cu-.011,cy+.003,cd+.012,.007],[cu+.011,cy-.003,cd+.012,.007],[cu-.008,cy-.024,cd+.012,.005]],c,4) // orange bolt
   else if(k===4)star(cu,cy,cd+.012,.024,c,3,.52,1.25)                                                                         // green leaf
   else if(k===1)star(cu,cy,cd+.012,.022,c,5,.65,1.05)                                                                         // blue berry cluster
   else star(cu,cy,cd+.012,.025,c,4,.38,1.25)                                                                                  // pink & purple sparkle star
  }
 }
 waterWisp(S)
 S.finish('SipZip • water wisp and flask carousel')
 // Sculpted beveled hexagonal plum-and-brass canopy header framing the approved logo overlay (logo sits at x -.347, z +/-.43).
 box(-.302,B+2.42,0,.063,.374,.93,'#5a103e')
 box(-.323,B+2.42,0,.023,.343,.891,'#1c0a33')
 box(-.305,B+2.618,0,.072,.034,.78,BRASS)
 box(-.305,B+2.222,0,.068,.026,.78,COPPER)
 for(const s of [-1,1]){
  beam([-.27,B+2.29,.394*s],[-.27,B+2.95,.394*s],.01,BRASS)
  put('post',-.27,B+2.64,.394*s,.022,.035,.022,COPPER)
  // Chamfered wing shields & brass ear tabs giving the arcade hexagon silhouette
  box(-.308,B+2.42,s*.485,.058,.24,.065,'#5a103e')
  box(-.322,B+2.42,s*.515,.042,.15,.045,BRASS)
  put('stone',-.344,B+2.42,s*.518,.014,.018,.018,IVORY,0,0,0,true)
  box(-.338,B+2.4,s*.457,.033,.049,.037,BRASS)
  box(-.316,B+2.154,s*.346,.047,.157,.022,BRASS)
  put('stone',-.348,B+2.157,s*.345,.009,.014,.014,IVORY)
 }
 box(-.305,B+2.156,0,.04,.154,.699,COPPER)
 box(-.314,B+2.075,0,.046,.016,.71,BRASS)
 sign('Water bottles',-.328,B+2.156,0,.68,.129,'#fff1d9',W,'#281034')
}
