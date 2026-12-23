// Freight Basin: rocks, planting and the soft banks.
import {WY,R,ST,put,DIP,SAND,lean,LEAF,pick,CORAL,AMB,MINT,turn,INK,PLUM,GOLD,BRONZE,SUN,fire,polar,tint,box,jewel,beam,X0,Z0,Z1,H,X1,tube,CREAM} from './freight-basin-kit.mjs'
import {cos,sin} from '../core/scene-context.mjs'
import {tau} from '../core/math.mjs'

// ---------------------------------------------------------------- rock, planting
export function rock(x,z,rx,rz,h,o={}){
 // Angular strata blocks on one dip, like the park's landform (guide §3): a few big masses, medium ledges, small cracks.
 // The third course projects as an overhang over a dark undercut band; the thickest rock sits at the base.
 const y0=o.y0??WY-.45, n=o.n??5, rot=o.rot??R()*3, th=h/n
 for(let j=0;j<n;j++){
   const f=1-j*.12*(1.25-.25*(o.steep??1)), y=y0+th*(j+.5), col=ST[Math.min(4,Math.floor(j*5/n))]
   const segs=j<2?1:2
   for(let s=0;s<segs;s++){
     const w=rx*2*f*(segs>1?.55+R()*.3:1), d=rz*2*f*(.72+R()*.28), ox=segs>1?(s?.4:-.4)*rx*f:0, oz=(R()-.5)*rz*.3
     const over=j===2?1.14:1
     put('box',x+ox*cos(rot)-oz*sin(rot),y,z+ox*sin(rot)+oz*cos(rot),w*over,th*(j===2?.8:1.02+.1*R()),d*over,col,DIP,rot+(R()-.5)*.25,.03*(R()-.5))
   }
   if(j===1||j===3)put('box',x,y-th*.38,z,rx*2*f*.8,th*.3,rz*2*f*.8,'#241d38',DIP,rot)
 }
 const ft=1-n*.12*(1.25-.25*(o.steep??1))
 put('box',x,y0+h+.03,z,rx*2*Math.max(.35,ft+.12),h*.05,rz*2*Math.max(.35,ft+.12)*.8,o.moss?'#559386':SAND,DIP,rot)
 for(let i=0;i<4;i++){
   const a=R()*tau,r=.3+R()*.45
   const sy=y0<WY?Math.min(y0+.28,WY-.06):y0+.15, hy=Math.max(.26,rx*.22*r+.15)
   put('stone',x+rx*cos(a)*(1.05+r*.2),sy,z+rz*sin(a)*(1.05+r*.2),rx*.3*r+.2,hy,rz*.28*r+.2,ST[1+i%3],R(),R(),R())
 }
}
export function tuft(x,z,n,hmin,hmax,spread,hue=0,y=WY,glow=.2){
 for(let i=0;i<n;i++){
   const a=R()*tau,r=Math.sqrt(R())*spread,px=x+r*cos(a),pz=z+r*sin(a),h=hmin+R()*(hmax-hmin)
   reed(px,pz,h,hue,y,glow)
 }
}
export function reed(x,z,h,hue,y,glow){
 const m=.08+R()*.2,a=R()*tau,[rx,rz]=lean(m,a),w=.1+.07*R(),col=LEAF[hue][Math.floor(R()*3)]
 put('spire',x+h/2*m*cos(a),y+h/2,z+h/2*m*sin(a),w,h,w,col,rx,0,rz)
 if(R()<glow)put('seed',x+h*m*cos(a),y+h,z+h*m*sin(a),.1,.14,.1,pick([CORAL,AMB,MINT]),0,0,0,true)
}
export function bush(x,z,r,hue,y=0){
 const c=LEAF[hue]
 for(let i=0;i<4;i++){
   const a=i*1.7+x,d=i?r*.55:0
   put('round',x+d*cos(a),y+r*.46,z+d*sin(a),r*(.95-i*.12),r*(.62+.08*i),r*(.9-i*.1),c[i%3],0,a)
 }
 if(R()<.8)put('seed',x+r*.3,y+r*.92,z-r*.2,.16,.16,.16,pick([CORAL,AMB]),0,0,0,true)
}
export function parasol(x,z,h,hue,y=0){
 const rose=hue===2,lo=hue===1?'#434782':rose?'#983864':'#095879'
 const cloth=hue===1?'#9c8bed':rose?'#ff597c':'#10bfba',hi=rose?'#ffc388':'#7dffdc'
 const r=h*.505,top=y+h-.32
 // Fan trusses spread radially from the dark plum centre to a scalloped valance.
 turn(x,0,z,[[-.43,.67,INK],[.34,.62,PLUM],[.45,.5,GOLD],[top-2.32,.29,INK],[top-1.83,.37,PLUM],[top-1.63,.44,GOLD],[top-.16,.77,BRONZE],[top+.4,.77,INK]],9)
 turn(x,top-.36*r,z,[[0,.38,GOLD],[.18,.68,SUN],[.36,.28,'#fff4b8']],9,fire)
 const n=12
 for(let j=0;j<n;j++){
   const a=tau*j/n, b=a+tau/n
   const p=(az,f,height)=>polar(x,top+height*r,z,az,f*r)
   for(const [from,to,k] of [[a,(a+b)/2,0],[(a+b)/2,b,1]]){
     tint([p(from,.26,.34),p(to,.26,.34),p(to,.79,.207),p(from,.79,.207)],[hi,cloth,k?cloth:lo,cloth])
     tint([p(from,.79,.207),p(to,.79,.207),p(to,1,0),p(from,1,0)],[cloth,cloth,k?lo:cloth,lo])
     tint([p(from,1,0),p(to,1,0),p(to,1,k?-.033:-.065),p(from,1,k?-.065:-.033)],[SUN,GOLD,BRONZE,GOLD])
     tint([p(from,.15,-.165),p(to,.15,-.165),p(to,1,-.024),p(from,1,-.024)],[BRONZE,lo,lo,INK])
   }
   for(const delta of [-.018,.018])tint([p(a,.071,-.442),p(a+delta,.961,-.035),p(a,.27,-.17)],[SUN,GOLD,BRONZE])
   tint([p(a,.21,.358),p(a+.028,.21,.358),p(a+.024,.8,.22),p(a,.8,.22)],SUN)
   tint([p(a,.8,.22),p(a+.024,.8,.22),p(a+.02,1.005,0),p(a,1.005,0)],GOLD)
   if(j%2===0){
     const [u,v,w]=p(a,.886,-.169)
     box(u,v+.06*r,w,.034,.24*r,.034,BRONZE)
     jewel(u,v-.08*r,w,.185,.37,j%4?GOLD:'#ff9155')
   }
 }
 turn(x,top,z,[[.31*r,.32*r,lo],[.419*r,.19*r,cloth],[.442*r,0,hi]],12)
 jewel(x,top+.46*r,z,.143,.26,SUN)
}
export function spray(x,z,h,hue,y=0){ // spray-palm: grounded trunk with arching fronds, tipped in colour
 const c=LEAF[hue],a0=R()*tau
 beam([x,-.45,z],[x,y+h,z],.12,'#6b4a52')
 put('flute',x,-.15,z,.28,.65,.28,'#593d45')
 for(let i=0;i<7;i++){
   const a=a0+i*tau/7,L=h*.62
   beam([x,y+h,z],[x+L*.55*cos(a),y+h+L*.32,z+L*.55*sin(a)],.07,c[i%2+1])
   beam([x+L*.55*cos(a),y+h+L*.32,z+L*.55*sin(a)],[x+L*cos(a),y+h-L*.18,z+L*sin(a)],.05,c[0])
   put('stone',x+L*.95*cos(a),y+h-L*.14,z+L*.95*sin(a),.28,.12,.4,c[2],0,a)
 }
}
export function berm(x,z,rx,rz,h,tiers=3,hue=0){
 // Level earth base skirt ensures zero floating edges above the -0.15 ground plate
 put('flute',x,-.45,z,rx*1.08,.85,rz*1.08,'#285e58')
 for(let i=0;i<tiers;i++){
   const f=1-i*.28
   put('flute',x+i*.5,-.1+h*(i+.5)/tiers,z,rx*f,h/tiers*1.05,rz*f,['#2e6a62','#377573','#559386'][Math.min(2,i)],DIP,.2*i)
 }
 put('flute',x+tiers*.4,-.1+h+.04,z,rx*.4,.12,rz*.4,'#7fbf8e')
}
// A bank in the park's layers (guide §5): landform, canopy, middle, ground, edge dressing.
export function bank(){
 // west bank: low rock edging grounded below WY, reed bed, berm, then canopy against the ridge
 for(const z of [83.2,86.2])rock(X0-1.2,z,1.6,1.8,1.7,{y0:WY-.45,n:3,steep:2,moss:true})
 for(let z=Z0+9;z<Z1-1;z+=3.1){
   const x=X0-.4+R()*.6
   rock(x,z,2.2+R(),2.3,1.95+R()*.6,{y0:WY-.45,n:3,steep:2,moss:true})
   if(R()<.6)put('flute',x+1.9,WY+.15,z+1,1.3,.01,1.1,'#f4fff9')
 }
 for(let z=Z0+8;z<Z1+2;z+=6)berm(X0-6.5+R()*2,z,5.8,5.2,2.2+R()*1.6,3)
 for(let z=Z0+11;z<Z1+1;z+=7.5)berm(X0-12.5+R()*2,z,5.4,5.0,2.4+R()*1.4,3)
 for(let z=Z0+9;z<Z1-3;z+=2.2)tuft(X0+.6,z,7,.8,2.6,1.3,[0,1,0,2][H(z,4)],WY-.1,.3)
 for(let z=Z0+10;z<Z1-3;z+=3.4)bush(X0-2.4+R(),z,1.1+R()*.6,[1,0,2][H(z)],-.12)
 for(let z=Z0+10;z<Z1;z+=5.1){parasol(X0-7.5+R()*2,z,7+R()*3,[0,1,0,2][H(z,4)],1.8);spray(X0-3.5,z+2.2,3+R()*1.2,[0,2][H(z,2)],.5)}
 for(let z=Z0+12;z<Z1;z+=7.3)parasol(X0-13+R()*2,z,11+R()*3,0,2) // far canopy against the ridge
 // hero plant: the tide-lily, tall enough to read from the freight road
 hero(X0-4,Z0+23.5)
 // north: a planted shelf behind the breakwater (kept west of the lighthouse so the lantern reads clean)
 for(let x=X0+5;x<-126;x+=3.2)tuft(x,Z1-.9,6,.8,2.3,1.5,H(x)===1?1:0,WY-.1,.3)
 for(let x=X0-3;x<-129;x+=6.4)berm(x,Z1+9+R()*2.5,5.6,4.5,2.4+R()*1.5,3)
 for(let x=X0+1;x<-131;x+=5.3){parasol(x,Z1+8+R()*3,5.5+R()*2,[2,0,1][H(x)],1.6);bush(x+2.4,Z1+5.5,1+R()*.5,[0,2][H(x,2)],-.05)}
 // east shoulder behind the harbour office: parasol grove, bushes, reeds against the plaza
 for(let z=Z1-14;z<Z1+14;z+=4.2)berm(-95+R()*3,z,5.6,5,2+R()*1.6,3)
 for(let z=Z1-12;z<Z1+14;z+=5.2){parasol(-96+R()*3,z,6+R()*3,[0,2,1][H(z)],1.8)}
 for(let z=Z1-6;z<Z1+14;z+=4.4)bush(-101.5+R()*1.5,z,1+R()*.5,[2,0][H(z,2)],-.12)
 for(let z=Z1+3;z<Z1+16;z+=4)bush(X1+6,z,1.1,[1,2][H(z,2)],-.12)
 // channel margins
 for(let z=Z1+4;z<137;z+=2.4){
   tuft(-124.3+(z-Z1)*.015,z,5,.8,2.4,1.1,0,WY-.1,.3);tuft(-117.1-(z-Z1)*.02,z,5,.8,2.4,1.1,[0,1,2][H(z)],WY-.1,.3)
 }
 // south-west end of the quay: a soft stop for the working wharf
 for(let x=X0-2;x<X0+2;x+=2)bush(x,Z0-4,1.5,[0,2][H(x,2)],-.1)
 parasol(X0-1.5,Z0-5,7,0,.2);spray(X0-3,Z0-2,3.4,2,.2)
}
export function hero(x,z){
 rock(x,z,2.3,2.3,1.0,{y0:-.55,n:3,moss:true})
 const pts=[[x,-.45,z],[x+.8,3,z-.5],[x+.2,6.4,z+.2],[x-1.2,9.5,z+.8]]
 tube(pts,.22,'#6b4a52',false,true)
 const tx=x-1.2,ty=9.5,tz=z+.8
 for(let i=0;i<9;i++){
   const a=i*tau/9, c=i%3===1?CORAL:i%3?'#ff9aa0':'#c85d86'
   put('stone',tx+1.35*cos(a),ty+.55+.12*(i%2),tz+1.35*sin(a),.95,.2,1.55,c,.5,-a,0)
 }
 put('seed',tx,ty+.7,tz,.8,.65,.8,AMB,0,0,0,true)
 for(let i=0;i<5;i++){
   const a=i*tau/5+.3;put('stone',tx+.6*cos(a),ty+.6,tz+.6*sin(a),.35,.18,.7,CREAM,.7,-a,0)
 }
 for(const [px,py,pz,r] of [[x+.4,2.4,z-.5,1.5],[x+.4,4.5,z,1.3]])put('dome',px,py,pz,r,r*.3,r*.9,'#2f8f86')
 for(let i=0;i<6;i++){const a=i*tau/6;put('spire',x+1.65*cos(a),.85,z+1.65*sin(a),.28,2.4,.28,'#2f8f86',-.45*sin(a),0,-.45*cos(a))}
}
