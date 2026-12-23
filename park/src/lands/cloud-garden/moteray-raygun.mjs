// The Moteray ray gun on the north wall of the Crystal Choir, its particle wave frozen mid-fire. Product sheet #379.
import * as T from 'three'
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {word,rr,FONT,glow,geoSph,geoDisc,rig,lamp,pool} from '../../props/posed-display-kit.mjs'
import moteArt from '../../../assets/logos/prevn47-moteray-wave.jpg?inline'

const PI=Math.PI
const F2=ctx.D.levels['2']+.08
const moterayHeader=(a,W,H)=>{
 a.fillStyle='#f4ead2';rr(a,0,0,W,H,H*.2);a.fill()
 a.fillStyle='#1d1740';rr(a,H*.06,H*.06,W-H*.12,H-H*.12,H*.15);a.fill()
 word(a,'MOTERAY',W*.36,H*.5,H*.5,'#ff5fa8','#08051a',H*.06)
 word(a,'vaporizer ray',W*.78,H*.38,H*.19,'#ffcf5a',null,0,'800',FONT)
 word(a,'turns it to confetti',W*.78,H*.66,H*.15,'#9bd2ff',null,0,'700',FONT)
}

//  #379 MOTERAY (separate toy; the wave and particles of the junk-removal logo are the visual reference only, nothing else is used).
//  A chunky retro vaporizer ray gun fires at a lump of alien stone: a plane of light sweeps through it, everything behind the wave
//  front has come apart into cubes and then into glowing motes. Level 2, A2, north wall, 4.2 m display. The frame is frozen mid-fire.
//  Colours: ivory body, teal rings, mustard grip, hot pink and amber beam. Deliberately not the logo's lime.
export function buildMoterayRaygun(){
  const g=rig('toys42',-29.5,F2,51.15), top=.5
  const {K,M,TU,mesh,plate,cone,ring}=g
  K('box',0,.25,0,4.6,.5,1.3,'#4a3a6a');K('box',0,.5,0,4.68,.04,1.38,'#c9b8ff')
  K('box',0,.06,-.67,4.6,.08,.04,'#ff5fa8',true)
  plate('moteback',768,256,moteArt,0,1.3,.64,4.5,1.5,0)                       // faces the walk (south); sits against the wall
  plate('motehead',640,160,moterayHeader,-.5,2.45,.6,2.3,.58,0)
  plate('motefront',512,96,moterayHeader,-1.2,.25,-.7,1.3,.26,0)
  // --- the gun, drawn about 1.4 m long (1.4x), barrel axis u 1.0, muzzle at f -.37
  const byg=.86
  const gr=rig('toys42',-28.72,F2-.2,51.15,{s:1.4}), Kg=gr.K, Mg=gr.M, TUg=gr.TU, ringg=gr.ring   // the gun is drawn 1.4x so it reads beside the wave
  Kg('box',-1.74,top+.21,0,.2,.42,.2,'#f0b429',false,0,0,.28);Kg('box',-1.76,top+.14,0,.22,.05,.22,'#7a5a14',false,0,0,.28);Kg('box',-1.7,top+.3,0,.22,.05,.22,'#7a5a14',false,0,0,.28)
  Kg('round',-1.45,byg,0,.38,.17,.14,'#f4ead2');Kg('round',-1.2,byg-.01,0,.2,.14,.12,'#f4ead2')
  Kg('box',-1.4,byg-.2,0,.5,.1,.15,'#ff6a5c')                                          // battery pod
  Kg('saw',-1.62,byg+.1,0,.34,.3,.03,'#ff6a5c');Kg('saw',-1.58,byg+.04,.12,.26,.2,.025,'#1fb8c7',false,.9);Kg('saw',-1.58,byg+.04,-.12,.26,.2,.025,'#1fb8c7',false,-.9)
  Mg([-1.25,byg,0],[-.88,byg,0],.075,'#cfd5e2')
  for(const [f,r,c] of [[-1.12,.15,'#1fb8c7'],[-1.0,.13,'#f4ead2'],[-.9,.115,'#1fb8c7']])Kg('post',f,byg,0,r,.06,r,c,false,0,0,PI/2)
  Kg('post',-.85,byg,0,.09,.05,.09,'#fff2d6',true,0,0,PI/2)
  ringg(.12,-.83,byg,0,'#ff4fa0',.014,true,20)
  gr.mesh(geoSph,new T.MeshStandardMaterial({color:'#7fe0ec',transparent:true,opacity:.4,roughness:.1,depthWrite:false}),-1.4,byg+.2,0,.17,.17,.17)
  TUg(Array.from({length:14},(_,j)=>[-1.4+.07*cos(j*1.2)*(.4+j*.03),byg+.12+.017*j,.09*sin(j*1.2)]),.014,'#ff4fa0',true,true)
  Kg('seed',-1.4,byg+.2,0,.06,.06,.06,'#ff9ad6',true)
  Mg([-1.52,byg-.07,.02],[-1.52,byg-.16,.05],.02,'#4a3a6a')                             // trigger
  Kg('box',-1.0,byg+.14,0,.04,.04,.03,'#1d1740')
  // --- the wave: a hot core, expanding shock rings, and a cone of motes behind the front at f = 1.3
  const by=1.004, fm=-.37, fr=1.9
  M([fm,by,0],[fr,by,0],.035,'#fff2d6',true)
  cone([fr,by,0],[fm,by,0],.58,glow('#ff5fa8',.1))                                  // base at the front, apex at the muzzle
  cone([fr,by,0],[fm,by,0],.36,glow('#ffb547',.12))
  const rings=[[-.1,.2,'#ffb547'],[.4,.32,'#ff4fa0'],[.9,.44,'#ffb547'],[1.4,.56,'#fff2d6']]
  for(const [f,R,c] of rings){ring(R,f,by,0,c,.012,true,30);mesh(geoDisc,glow(c,.07),f,by,0,R,R,1,0,PI/2,0)}
  mesh(geoDisc,glow('#fff2d6',.2),fr,by,0,.62,.62,1,0,PI/2,0)                        // the wave front plane
  ring(.62,fr,by,0,'#ffffff',.02,true,32)
  // motes: hundreds would be too many to read, so ~120 cubes in the cone, fewer and bigger further down the beam
  for(let i=0;i<120;i++){
   const f=-.3+2.1*randomAt(i+1), cr=.07+.5*(f-fm)/2.27, rad=cr*Math.sqrt(randomAt(i+2)), an=randomAt(i+3)*2*PI
   const sz=(.02+.035*randomAt(i+4))*(.7+.5*(f-fm)/2.3)
   K('box',f,by+rad*sin(an),rad*cos(an),sz,sz,sz,['#fff2d6','#ffb547','#ff4fa0','#9bd2ff'][i%4],true,randomAt(i)*3,randomAt(i+8)*3,0)
  }
  // the target: a voxel boulder 0.74 m across centred at f 1.78. Voxels before the front are shrunk, hot and blown outward;
  // voxels past it are still solid stone. A hint of the plinth stays under it.
  K('box',1.9,top+.06,0,.9,.1,.9,'#6a5a8a')
  const cx0=1.9,cy0=top+.42,vs=.12
  for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let c=-3;c<=3;c++){
   const d=Math.hypot(a,b*.9,c)
   if(d>3.1)continue
   const f=cx0+a*vs, u=cy0+b*vs, l=c*vs, seed=a*49+b*7+c+1000
   if(f>=fr+.04){K('box',f,u,l,vs*.96,vs*.96,vs*.96,(a+b+c)%2?'#7d6e9c':'#a897c4',false,0,.2*(b&1),0)}
   else{
    const k=(fr-f)/(fr-(cx0-3*vs)+.001)              // 0 at the front, 1 at the near edge
    const out=.02+.18*k*randomAt(seed), sz=vs*(.8-.55*k)
    K('box',f-out*.8,u+(randomAt(seed+1)-.5)*.2*k,l+(randomAt(seed+2)-.5)*.2*k,sz,sz,sz,k<.5?'#ffb547':randomAt(seed+3)<.5?'#ff4fa0':'#fff2d6',true,randomAt(seed)*3,randomAt(seed+5)*3,randomAt(seed+9)*3)
   }
  }
  lamp('night2',-29.5,F2+1.5,50.6,'#ff4fa0',3,6);pool('night2',-28.6,F2+.02,50.2,1.5,'#ff4fa0',.22)
}
