// Three ribbed listening shells with headphones at the front glass of the Listening Room.
import {cos,sin} from '../../core/scene-context.mjs'
export function buildListeningShells(kit){
 const {put,FL,tau,LIME,AMETH,COB,TAN,PINK,YEL,AQUA,VIO,CORAL,plate,carved,turned,wire,pool,PI}=kit
 // Hoops taper to a closed back panel; each carries a felt bench, a hook with headphones at cart height, and the product's colours.
 // x centres -17.0, -13.4, -9.8; open front z 61.6, back panel z 63.1; aisles between shells 1.9 m, 1.7 m to the Rift plinth.
 // =====================================================================================================
 function shell(cx,accent,accent2,name,emblem){
  const ZF=61.6
  for(let i=0;i<6;i++){
   const t=i/5,W=1.8*(1-.32*t*t),H=2.0*(1-.34*t*t)
   // Keep the same rib radii above the floor. Full toruses here used to
   // project their lower halves through the Fossil Dig ceiling.
   const arch=Array.from({length:21},(_,k)=>{
    const a=k*PI/20
    return [cx+W*.5*cos(a),FL+.024+(H-.024)*sin(a),ZF+i*.27]
   })
   const c=i===0?accent:i%2?'#f0e0c6':'#d98f6a'
   wire(arch,.048,[c,i?'#ffc696':accent2,'#ffefd9',c,'#814459'])
   for(const s of [-1,1])put('box',cx+s*W*.5,FL+.06,ZF+i*.27,.12,.09,.13,'#b9774c')
  }
  put('half',cx,FL,ZF+1.5,1.2,1.3,.1,'#5a3a5c')
  put('half',cx,FL,ZF+1.44,1.0,1.1,.03,'#7a5078')
  // bench and felt mat
  put('round',cx,FL+.27,ZF+.9,.55,.22,.36,accent2)
  put('box',cx,FL+.012,ZF-.55,1.5,.02,.95,accent,0,0,0,false)
  put('box',cx,FL+.024,ZF-.55,1.36,.012,.81,accent2)
  // hook, headphones: leaf cups on one band, at 1.15 m
  put('post',cx,FL+1.12,ZF+1.36,.025,.12,.025,'#e9b76a',PI/2)
  put('band',cx,FL+1.25,ZF+1.28,.15,.17,.9,'#2b2036')
  for(const s of [-1,1])put('seed',cx+s*.15,FL+1.2,ZF+1.28,.055,.085,.05,accent,0,0,0,true)
  plate(cx,FL+.72,ZF+1.418,.8,.16,0,'shell-'+name,carved(name.toUpperCase(),'#5a3a5c','#ffe3a0','#2b1a2e'))
  // outside back: the product emblem in light
  emblem(cx,ZF+1.57)
 }
 // emblems on the backs of the shells (seen from inside the room), lit
 const embTaffy=(cx,z)=>{for(const [dx,dy,c] of [[-.3,0,PINK],[0,.15,YEL],[.3,0,AQUA]])put('seed',cx+dx,FL+.95+dy,z,.13,.13,.05,c,0,0,0,true);put('band',cx,FL+.98,z,.48,.28,.05,VIO,0,0,0,true)}
 const embRift=(cx,z)=>{for(const [dx,s] of [[-.34,.17],[0,.24],[.34,.17]]){put('dome',cx+dx,FL+.8,z,s,s*.5,s,'#58b043',-PI/2,0,0);put('band',cx+dx,FL+.8,z-.01,s,s,.4,LIME,0,0,0,true)}}
 const embEcho=(cx,z)=>{for(let i=0;i<14;i++){const th=.2+i*.5,r=.3*Math.exp(-.17*th);put('seed',cx+r*cos(th),FL+1.0+r*sin(th),z,.04+.35*r*.5,.04+.35*r*.5,.04,i<8?COB:TAN,0,0,0,true)}}
 shell(-17.0,PINK,'#ff9ccf','Taffy Circuit',embTaffy)
 shell(-13.4,LIME,'#9a6bd8','Rift',embRift)
 shell(-9.8,COB,TAN,'Echo Mix',embEcho)

  // =====================================================================================================
 // Noise Parade keys, reworked: seven flush bloom pads wind from the front glass to the Taffy Circuit pod (no piano). Pad radius 0.3.
 // =====================================================================================================
 {
  const PAD=[[-15.2,60.9,CORAL],[-16.0,63.2,YEL],[-16.8,65.5,LIME],[-17.1,67.8,AQUA],[-16.8,70.1,COB],[-16.4,72.4,AMETH],[-16.3,74.7,PINK]]
  PAD.forEach(([x,z,c],i)=>{
   pool(x,FL+.016,z,.46,.46,c,.32,12)
   turned(x,FL+.012,z,12,[[.325,0,'#5d2a49'],[.312,.018,'#e89c46'],[.296,.024,'#ffe39b'],[.275,.02,'#4a2f4f']])
   put('post',x,FL+.016,z,.29,.024,.29,'#f3e7cf')
   put('post',x,FL+.032,z,.23,.012,.23,'#4a2f4f')
   for(let k=0;k<6;k++){const a=k*tau/6+i*.5;put('seed',x+.15*cos(a),FL+.046,z+.15*sin(a),.088,.024,.054,c,0,a,0,true)}
   put('seed',x,FL+.052,z,.068,.032,.068,'#fff4c2',0,0,0,true)
   if(i<PAD.length-1){const [x2,z2]=PAD[i+1];for(const t of [.38,.5,.62])put('seed',x+(x2-x)*t,FL+.03,z+(z2-z)*t,.034,.014,.034,c,0,0,0,true)}
  })
 }

 // =====================================================================================================
}
