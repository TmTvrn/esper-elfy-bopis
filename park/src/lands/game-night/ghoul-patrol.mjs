// Ghoul Patrol, Night Sweep (product 304): the display at the open east end of Relay Works that looks through to Game Night.
// All projecting sculpture lives high above the clear aisle.
import {thin} from '../../core/thin-mesh.mjs'
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import gpHead from '../../../assets/logos/ghoulpatrol-header.jpg?inline'      // Neon study, O ring recentred to 65%/72%
import {F0,W,canvasMat,texture,BLACK} from '../../props/wall-display-kit.mjs'
import {tau} from '../../core/math.mjs'

const PI=Math.PI
export function buildGhoulPatrol(kit){
 const {box,beam}=ctx
 const GHOUL={x:-4.55,z:75.2,face:'W'}
 {
  const G=kit.group
  const ink='#100b24',black='#080619',plum='#361249',grape='#7536a0',violet='#542492',orchid='#d668fb',pink='#ff3981',
        lime='#c4ff1c',mint='#83ffbd',aqua='#38f2ff',cyan='#1fd5ff',ice='#efffff',lemon='#ffe24d',gold='#ffb833',
        tangerine='#ff721d',blue='#3953ae',cobalt='#2452d6',navy='#182450'
  const two=[-1,1],loop=(n,f)=>Array.from({length:n},(_,i)=>f(cos(tau*i/n),sin(tau*i/n),i))
  // Metres right, up, out. Small turns and tilts are folded directly into
  // five static passes (0 extra draw calls). The cabinet angles slightly toward
  // a player arriving from the main aisle while protecting the open door & route.
  const bin=()=>({p:[],c:[],i:[],uv:[]}),shell=bin(),glass=bin(),flare=bin(),art=bin(),logos=bin()
  const shades=new Map()
  let transform=p=>p
  function place(x,y,z,spin,tilt,yaw,size,fn){
   const base=transform
   transform=([u,v,w])=>{
    const X=u*cos(spin)-v*sin(spin),Y=u*sin(spin)+v*cos(spin),Z=Y*sin(tilt)+w*cos(tilt)
    return base([x+size*(X*cos(yaw)+Z*sin(yaw)),y+size*(Y*cos(tilt)-w*sin(tilt)),z+size*(Z*cos(yaw)-X*sin(yaw))])
   }
   fn()
   transform=base
  }
  function vert(b,p,c,k=1,a=1){
   if(!shades.has(c))shades.set(c,new T.Color(c))
   const s=shades.get(c)
   b.c.push(s.r*k,s.g*k,s.b*k)
   if(b===glass||b===flare)b.c.push(a)
   return b.p.push(...transform(p))/3-1
  }
  function face(ps,c,b=shell,k=1,a=1){
   const v=ps.map((p,i)=>vert(b,p,Array.isArray(c)?c[i]:c,Array.isArray(k)?k[i]:k,Array.isArray(a)?a[i]:a))
   for(let i=2;i<v.length;i++)b.i.push(v[0],v[i-1],v[i])
  }
  function strip(b,a,r){
   for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length
    b.i.push(a[i],a[j],r[j],a[i],r[j],r[i])
   }
  }
  const cut=(w,h,r)=>r?[[-w+r,-h],[w-r,-h],[w,-h+r],[w,h-r],[w-r,h],[-w+r,h],[-w,h-r],[-w,-h+r]]:[[-w,-h],[w,-h],[w,h],[-w,h]]
  function slab(x,y,z,w,h,d,c,r=0,b=shell,a=1){
   const q=cut(w/2,h/2,r),f=q.map(([u,v])=>[x+u,y+v,z+d/2]),back=f.map(([x,y,z])=>[x,y,z-d])
   face(f,c,b,f.map(p=>1+(p[1]-y)*.56/h),a)
   face(back,c,b,.47,a)
   f.forEach((p,i)=>{
    const j=(i+1)%q.length
    face([p,f[j],back[j],back[i]],c,b,.53+.41*(p[1]+f[j][1]-2*y)/h,a)
   })
  }
  const label=(x,y,z,w,h,c,r=0,b=shell,a=1)=>face(cut(w/2,h/2,r).map(([u,v])=>[x+u,y+v,z]),c,b,1,a)
  const disc=(x,y,z,w,h,c,n=8,b=shell,a=1)=>face(loop(n,(u,v)=>[x+w*u,y+h*v,z]),c,b,1,a)
  function glowAt(x,y,z,w,h,c,a=.38,floor=false,b=flare){
   const m=vert(b,[x,y,z],c,1,a)
   const r=loop(12,(u,v)=>vert(b,[x+w*u,y+(floor?0:h*v),z+(floor?h*v:0)],c,1,0))
   r.forEach((k,i)=>b.i.push(m,k,r[(i+1)%12]))
  }
  // A loft follows a bent centreline. Each knot can pinch, flare, or flatten
  // the profile, and its paint graduates into the next knot.
  function loft(path,c,n=8,b=shell,a=1){
   let last,normal
   const pts=path.map(p=>new T.Vector3(...p.slice(0,3)))
   path.forEach(([, , ,r,tint=c,h=r],i)=>{
    const tangent=pts[Math.min(i+1,path.length-1)].clone().sub(pts[Math.max(i-1,0)]).normalize()
    normal??=Math.abs(tangent.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)
    const cross=new T.Vector3().crossVectors(tangent,normal).normalize()
    normal=new T.Vector3().crossVectors(cross,tangent)
    const ring=loop(n,(u,v,j)=>{
     const dir=normal.clone().multiplyScalar(u).addScaledVector(cross,v)
     const pos=pts[i].clone().addScaledVector(normal,u*r).addScaledVector(cross,v*h)
     return vert(b,pos.toArray(),tint,.81+.42*dir.y+.22*dir.z-.12*dir.x+(j===1?.15:0),a)
    })
    if(last)strip(b,last,ring)
    if((i===0||i===path.length-1)&&r>0)for(let j=2;j<n;j++)b.i.push(ring[0],ring[j-1],ring[j])
    last=ring
   })
  }
  function jewel(x,y,z,w,h,d,c,n=8,b=shell,a=1){
   loft([[x,y,z-d*.87,h*.48,c,w*.48],[x,y,z,h,c,w],[x,y,z+d*.76,h*.7,c,w*.7],[x,y,z+d,h*.27,c,w*.27]],c,n,b,a)
  }
  const wire=(pts,r,c,n=6,b=shell,a=1)=>loft(pts.map(p=>[...p,r]),c,n,b,a)
  function rivet(x,y,z,r=.018,c=gold){
   disc(x,y,z,r*1.28,r*1.28,ink,6)
   jewel(x,y,z+.003,r,r,r*.55,c,6)
   disc(x-r*.28,y+r*.28,z+r*.62,r*.28,r*.28,ice,5)
  }
  function gear3d(x,y,z,rOut,rIn,teeth,d,col,rimCol=gold){
   const n=teeth*2
   const ring=Array.from({length:n*2},(_,i)=>{
    const k=i>>1,rad=k%2?rOut:rIn
    const an=tau*(k+(i%2?.72:.14))/n
    return [x+rad*cos(an),y+rad*sin(an)]
   })
   const f=ring.map(([u,v])=>[u,v,z+d/2]),bk=ring.map(([u,v])=>[u,v,z-d/2])
   f.forEach((p,i)=>{
    const j=(i+1)%f.length
    face([p,f[j],bk[j],bk[i]],i%4<2?rimCol:col,shell,.85)
    face([[x,y,z+d/2],p,f[j]],[rimCol,col,col])
    face([[x,y,z-d/2],bk[j],bk[i]],col,shell,.58)
   })
   disc(x,y,z+d/2+.003,rIn*.66,rIn*.66,rimCol,12)
   disc(x,y,z+d/2+.006,rIn*.42,rIn*.42,navy,10)
   disc(x,y,z+d/2+.008,rIn*.28,rIn*.28,ink,10)
   disc(x,y,z-d/2-.003,rIn*.42,rIn*.42,navy,10)
  }
  // Crop the supplied header to the lobes of the original mould. A real
  // wheel in its open O catches the light independently of the print.
  const mould=[[.03,.40],[.06,.25],[.14,.21],[.18,.14],[.28,.012],[.34,.02],[.38,.12],[.49,.11],[.56,.085],[.66,.15],[.72,.15],[.78,.065],[.855,.09],[.90,.235],[.96,.25],[1,.45],[.927,.565],[.92,.72],[.96,.845],[.92,.95],[.76,.945],[.69,.97],[.54,.92],[.42,.96],[.31,.92],[.19,.98],[.11,.92],[.065,.75],[.083,.57]]
  function print(x,y,z,w,h,rect=null,r=.04){
   const b=rect?art:logos
   const v=vert(b,[x,y,z],ice)
   const uv=(u,v)=>rect?b.uv.push((rect[0]+rect[2]*u)/512,1-(rect[1]+rect[3]*v)/256):b.uv.push(u,1-v)
   uv(.5,.5)
   const contour=rect?cut(.5,.5,r).map(([u,v])=>[u+.5,v+.5]):mould
   const ring=contour.map(([u,v])=>{uv(u,v);return vert(b,[x+(u-.5)*w,y+(.5-v)*h,z],ice)})
   ring.forEach((k,i)=>b.i.push(v,k,ring[(i+1)%ring.length]))
  }
  // Three crisp handheld pixel worlds share a single 512 x 256 print with the main CRT.
  const monitor=[2,2,300,190],title=[2,198,300,54],levels=[[308,2,201,79],[308,87,201,79],[308,172,201,79]]
  const pixel=canvasMat('gpTransit',512,256,a=>{
   const rect=(x,y,w,h,c)=>{a.fillStyle=c;a.fillRect(x,y,w,h)}
   const oval=(x,y,w,h,c)=>{a.fillStyle=c;a.beginPath();a.ellipse(x,y,w,h,0,0,tau);a.fill()}
   const line=(p,c,w)=>{a.beginPath();p.forEach(([x,y])=>a.lineTo(x,y));a.strokeStyle=c;a.lineWidth=w;a.stroke()}
   const stars=(x,y,w,h)=>{for(let j=0;j<54;j++)rect(x+(j*73)%w,y+(j*39)%h,j%3?2:3,2,j%7===0?aqua:j%5?'#7658cd':'#fac9ff')}
   rect(0,0,512,256,black)
   const sky=a.createLinearGradient(0,0,0,194)
   sky.addColorStop(0,'#0e0c42');sky.addColorStop(.45,'#070426');sky.addColorStop(1,'#3a1968')
   rect(0,0,304,194,sky);stars(2,2,295,180)
   // Subtle retro scanlines & recessed indigo framing glow
   for(let y=4;y<192;y+=6)rect(2,y,300,1,'rgba(56,242,255,.06)')
   // Stacked luminous oval monorail platforms & glowing cyan signal pylons
   for(const [x,y,w] of [[104,42,78],[30,80,92],[229,78,79],[140,112,91],[228,157,72],[64,163,81]]){
    rect(x-5,y,10,195-y,'#3c1b75');rect(x-4,y,2,195-y,'#9d5be0');rect(x+2,y,2,195-y,'#21104a')
    oval(x,y+6,w,14,'#5c25ba');oval(x,y+2,w,14,'#e43dfc');oval(x,y,w,14,'#42249b')
    oval(x,y-2,w*.84,10,'#1e0c56');oval(x,y-1,w*.68,7,'#2c1670')
    oval(x,y+14,4,4,'#fff2ff')
    rect(x-1,y-24,3,22,'#48abff');rect(x-5,y-27,11,6,aqua);rect(x-2,y-31,5,11,ice)
   }
   // Highlighted green target platform reticle where the searchlight catches the ribbon ghost
   oval(72,159,42,8,'rgba(196,255,28,.35)');oval(72,159,28,5,lime);oval(72,159,18,3,'#eaffb8')
   // Stepped neon-purple & cyan transit tracks
   for(const p of [[[0,60],[57,60],[83,69],[112,69],[132,78],[310,78]],[[305,99],[275,111],[235,111],[211,119],[111,119],[65,128],[0,128]],[[301,145],[245,145],[206,154],[177,154],[122,171],[0,171]]]){
    line(p,'#a35fff',7);line(p,'#2e114b',4);line(p,aqua,1.5)
   }
   // Two-car orange monorail capsule with glowing cyan windows & motion streak
   rect(277,58,24,4,'rgba(255,184,51,.55)');rect(281,64,18,3,'rgba(56,242,255,.5)')
   for(const x of [192,237]){
    rect(x,52,40,20,'#ff5421');rect(x+5,47,30,27,tangerine);rect(x+4,51,32,12,lemon)
    for(const j of [7,21]){rect(x+j,52,12,9,'#2c0b46');rect(x+j+2,54,8,5,aqua)}
    rect(x+3,66,34,3,ice);rect(x+6,47,29,3,'#ffe970')
   }
   rect(188,57,5,6,ice)
   // Three hanging capture specimen canisters at upper right (with tiny glowing ghost silhouettes!)
   for(let i=0;i<3;i++){
    const x=215+24*i
    rect(x+2,8,12,6,blue);rect(x,14,16,19,[mint,pink,lemon][i]);rect(x+3,17,10,13,'#160b36')
    rect(x+5,20,6,7,ice);rect(x+6,22,1,2,ink);rect(x+9,22,1,2,ink)
   }
   // Cute 3-eyed yellow stock robot sprite with antenna & handheld scanner pad
   rect(240,108,4,10,aqua);rect(239,105,6,5,lemon)
   for(const x of [228,252]){rect(x,141,6,10,lemon);rect(x-4,149,13,5,tangerine)}
   rect(221,121,43,20,tangerine);rect(225,118,35,26,lemon);rect(225,124,35,14,navy)
   for(const x of [229,240,251])rect(x,128,5,6,'#55ffff')
   rect(210,129,11,9,aqua);rect(212,131,7,5,lime)
   line([[7,36],[28,15],[83,15]],aqua,3);line([[267,180],[282,166],[292,144]],'#f1b2ff',3)
   // Crisp backlit NIGHT SWEEP stencil plate
   rect(0,197,305,58,lime)
   a.strokeStyle=ink;a.lineWidth=4;a.strokeRect(5,202,295,48)
   for(const [rx,ry] of [[12,209],[293,209],[12,243],[293,243]])rect(rx-2,ry-2,4,4,ink)
   a.fillStyle=ink;a.font='italic 900 42px '+BLACK;a.textAlign='center';a.textBaseline='middle';a.fillText('NIGHT SWEEP',152,226,266)
   // Three distinct handheld pixel worlds matching 07.png
   levels.forEach(([x,y,w,h],i)=>{
    a.save();a.translate(x,y);rect(0,0,w,h,['#1b145c','#161f5e','#380e62'][i]);stars(0,0,w-5,h-5)
    if(i===0){
     // Stage 0: Golden haunted clocktower citadel + cyan crescent moon
     oval(34,20,10,10,aqua);oval(38,18,8,8,'#1b145c')
     for(let k=0;k<4;k++){
      rect(34+17*k,66-14*k,132-34*k,6,gold)
      rect(44+17*k,54-14*k,112-34*k,12,k%2?'#6b38b5':'#4b2490')
      for(const wx of [68,96,124])if(wx>44+17*k&&wx<146-17*k)rect(wx,57-14*k,7,7,lemon)
     }
     rect(95,8,10,16,lemon);rect(92,16,16,5,gold)
    }
    if(i===1){
     // Stage 1: Neon cyan/magenta ghost corridor & skyline arches
     for(let k=0;k<11;k++){
      const hh=16+(k*13)%44
      rect(12+k*16,72-hh,12,hh,k%3?aqua:pink);rect(15+k*16,75-hh,6,hh-4,'#3e1b85')
     }
     oval(100,44,32,22,'rgba(56,242,255,.35)');oval(100,44,18,12,mint);rect(95,41,3,5,ink);rect(103,41,3,5,ink)
    }
    if(i===2){
     // Stage 2: Cosmic saucer transit rings + vertical lime tractor beam & floating ghost
     for(let k=0;k<3;k++){
      oval(99,62-18*k,84-k*18,10,k===1?aqua:'#ff64de');oval(99,62-18*k,75-k*18,7,'#26094d')
     }
     a.fillStyle='rgba(196,255,28,.45)';a.beginPath();a.moveTo(99,14);a.lineTo(66,74);a.lineTo(132,74);a.closePath();a.fill()
     rect(95,8,10,10,lemon);oval(99,50,14,10,ice);rect(94,47,3,4,ink);rect(102,47,3,4,ink)
    }
    a.restore()
   })
  },false)
  pixel.map.magFilter=T.NearestFilter
  function eye(x,y,z,r,teeth=18){
   disc(x,y,z,r*1.16,r*1.16,'#8f2811',teeth)
   loft([[x,y,z,r,tangerine],[x,y,z+r*.32,r,'#ff8e21'],[x,y,z+r*.42,r*.76,gold]],tangerine,teeth)
   for(let j=0;j<teeth;j++){
    const t=tau*j/teeth
    face([[.80,-.10,.42],[1.11,-.10,.26],[1.11,.10,.26],[.80,.10,.42]].map(([u,v,d])=>[x+r*(u*cos(t)-v*sin(t)),y+r*(u*sin(t)+v*cos(t)),z+r*d]),j%2?tangerine:'#ffcf4d')
   }
   jewel(x,y,z+r*.4,.74*r,.74*r,.44*r,'#fff6de',10)
   disc(x-r*.14,y-r*.12,z+r*.85,r*.49,r*.49,'#75ec18',12)
   disc(x-r*.18,y-r*.16,z+r*.87,r*.30,r*.30,black,10)
   disc(x-r*.31,y+r*.04,z+r*.89,r*.13,r*.13,ice,6)
   disc(x-r*.05,y-r*.26,z+r*.89,r*.06,r*.06,mint,5)
   if(teeth>=20)glowAt(x-r*.14,y-r*.12,z+r*.90,r*.92,r*.92,lime,.28)
  }
  function sprite(x,y,z,s){
   place(x,y,z,0,0,0,s,()=>{
    loft([[-.22,-.10,0,.005],[-.13,-.052,0,.032],[-.065,-.062,0,.048],[0,0,0,.072],[.030,.056,0,.056],[.039,.074,0,.025]],'#f4ffde',8)
    loft([[-.20,-.09,0,.012],[-.06,-.06,0,.060],[0,0,0,.088],[.035,.066,0,.042]],mint,8,glass,.26)
    for(const u of [-.011,.036])disc(u,.022+u*.2,.072,.011,.022,plum,6)
    glowAt(-.025,0,.080,.24,.18,lime,.48)
   })
  }
  function hunt(x,y,z,size,large){
   place(x,y,z,0,0,0,size,()=>{
    print(0,0,0,1.15,.795,monitor,.10)
    // Convex smoked-glass CRT highlight bands on the main playfield
    if(large){
     face([[-.52,.36,.018],[-.34,.36,.018],[-.52,.10,.018]],[ice,aqua,aqua],glass,1,[.18,.08,.05])
     face([[.38,-.34,.018],[.52,-.34,.018],[.52,-.12,.018]],[orchid,ice,orchid],glass,1,[.07,.16,.07])
    }
    print(0,.732,.045,1.43,.757)
    print(0,large?-.404:-.462,.055,.78,.134,title,.13)
    const ex=.226,ey=.567
    eye(ex,ey,.052,.114,large?24:10)
    // Crisp multi-layered volumetric lime targeting beam sweeping down-left onto the ghost
    face([[ex-.024,ey-.022,.154],[-.56,-.31,.028],[-.10,-.31,.028]],['#a6ff12','#ceff09','#d8ff24'],glass,1,[.36,.44,.42])
    face([[ex-.024,ey-.022,.156],[-.44,-.308,.030],[-.16,-.308,.030]],lime,flare,.86,.44)
    if(large){
     // Crisp bright lime beam rim rays & elliptical platform spotlight pool
     face([[ex-.024,ey-.022,.157],[-.555,-.31,.031],[-.51,-.31,.031]],[ice,lime,lime],flare,1,.52)
     face([[ex-.024,ey-.022,.157],[-.14,-.31,.031],[-.10,-.31,.031]],[ice,lime,lime],flare,1,.46)
     disc(-.29,-.24,.031,.23,.065,lime,12,glass,.44)
     disc(-.29,-.24,.033,.15,.040,ice,10,flare,.50)
     glowAt(-.29,-.19,.036,.34,.25,lime,.48)
    }else{
     glowAt(-.305,-.178,.033,.29,.235,lime,.40)
    }
    sprite(-.26,-.164,.044,1.08)
   })
  }
  // ===================================================================================
  // HERO GHOUL PATROL ARCADE DEMO KIOSK
  // Deeply stepped violet/indigo cabinet with beveled neon-aqua side trim, backlit
  // marquee, volumetric targeting beam, twin joysticks + rotary dial & glowing buttons.
  // ===================================================================================
  place(.015,0,.17,0,0,.18,1,()=>{
   for(const side of two){
    slab(side*.49,.088,.048,.264,.176,.785,ink,.025)
    slab(side*.49,.107,.439,.256,.116,.028,'#514065',.016)
    // Beveled neon-aqua outer foot corner trim
    slab(side*.626,.095,.18,.024,.12,.48,aqua,.008)
    label(side*.49,.168,.455,.19,.018,aqua)
   }
   slab(0,.437,0,1.39,.608,.686,plum,.065)
   slab(0,.4,.345,1.26,.49,.065,ink,.059)
   for(const side of two){
    slab(side*.647,.4,.345,.086,.504,.14,grape,.031)
    // Vertical beveled neon-aqua side trim rails flanking the lower waist
    slab(side*.698,.405,.355,.026,.47,.075,aqua,.008)
    glowAt(side*.705,.405,.40,.06,.24,aqua,.22)
    label(side*.459,.429,.385,.18,.395,black,.04)
    for(let i=0;i<4;i++){
     slab(side*.459,.302+.087*i,.401,.135,.047,.046,grape,.012)
     label(side*.459,.302+.087*i,.426,.11,.012,orchid)
    }
   }
   // Lit cartridge/return pocket with parted purple rubber flaps & 3-eyed lilac imp stowaway
   slab(0,.44,.395,.67,.353,.05,grape,.05)
   label(0,.44,.422,.611,.291,black,.03)
   glowAt(0,.43,.43,.34,.20,pink,.30)
   jewel(0,.410,.447,.175,.140,.076,'#9c62e8')
   // Imp forehead ridge & tiny peeking fingers on lower rubber flap
   jewel(0,.495,.46,.078,.038,.034,orchid,6)
   for(const s of two)for(let f=0;f<2;f++)jewel(s*(.125+f*.032),.345,.538,.018,.022,.020,orchid,6)
   for(const u of [-1,0,1]){
    const y=.425-.019*Math.abs(u)
    disc(u*.094,y,.535,.044,.052,plum);disc(u*.094,y,.538,.033,.041,'#ff7b58')
    disc(u*.094,y,.540,.015,.023,lemon);disc(u*.094-.009,y+.012,.542,.007,.009,ice,5)
    glowAt(u*.094,y,.543,.11,.118,pink,.48)
   }
   for(const s of two)face([[-.3,.44+s*.137,.43],[.3,.44+s*.137,.43],[.24,.44+s*.091,.536],[0,.44+s*.073,.536],[-.245,.44+s*.087,.536]],['#4a2157',grape,'#572174',orchid,plum])
   // Sculpted upper hood with stepped violet/indigo cheeks & beveled neon-aqua trim
   slab(0,1.415,-.037,1.43,1.45,.678,ink,.176)
   slab(0,1.411,.303,1.42,1.193,.081,grape,.153)
   slab(0,1.422,.342,1.29,.953,.063,'#9954bd',.146)
   slab(0,1.422,.367,1.225,.883,.068,black,.126)
   // Glowing neon-aqua inner screen rim & beveled upper cheek accent rails
   for(const s of two){
    slab(s*.605,1.422,.404,.022,.74,.018,aqua,.006)
    slab(s*.716,1.41,.298,.034,1.02,.072,aqua,.012)
    slab(s*.726,1.41,.325,.018,.94,.026,ice,.005)
    glowAt(s*.735,1.41,.345,.075,.52,aqua,.24)
    // Stepped shoulder armor gussets & corner hex bolts
    slab(s*.685,1.89,.24,.095,.16,.18,violet,.025)
    rivet(s*.66,1.92,.335,.018,gold)
   }
   // Backlit NIGHT SWEEP stencil housing with aqua corner pips
   slab(0,1.018,.401,.855,.186,.10,plum,.064)
   slab(0,1.018,.446,.825,.156,.024,ink,.052)
   for(const s of two)rivet(s*.402,1.018,.460,.014,aqua)
   glowAt(0,1.018,.468,.46,.13,lime,.26)
   // Twin shoulder speaker grilles with neon-aqua & lime outer rings + corner bolts
   for(const s of two){
    for(const [r,c,z] of [[.182,aqua,.338],[.170,lime,.346],[.156,grape,.365],[.130,plum,.368],[.112,'#674c85',.37]])disc(.573*s,1.84,z,r,r,c,8)
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<6)disc(.573*s+.033*i,1.84+.032*j,.375,.011,.012,black,5)
    for(const y of [.967,1.65]){disc(.566*s,y,.407,.036,.036,plum);disc(.566*s,y,.409,.022,.022,'#d694ea',6);rivet(.566*s,y,.410,.011,aqua)}
    place(.72*s,1.375,-.01,0,0,s*PI/2,1,()=>{
     label(0,0,0,.53,.902,plum,.094)
     // Side vertical neon-aqua framing strips flanking the angled violet gills
     for(const sx of [-.275,.275])slab(sx,0,.012,.028,.86,.028,aqua,.008)
     for(let i=0;i<6;i++){
      const y=.32-i*.116
      face([[-.22,y,0],[.22,y,0],[.20,y-.077,.052],[-.20,y-.077,.052]],['#d756ef',grape,plum,grape])
      label(0,y-.068,.053,.36,.012,orchid)
     }
     for(const h of [-.56,-1.04])label(0,h,-.003,.61,.042,lime)
    })
   }
   place(0,1.44,-.383,0,0,PI,1,()=>{
    label(0,0,0,1.21,1.14,plum,.12);print(0,.225,.003,1.08,.59);eye(.17,.096,.006,.083,12)
    for(let i=0;i<5;i++)label(0,-.19-.065*i,.01,.87,.029,ink)
   })
   // Scalloped backlit GHOUL PATROL marquee header with stepped 3D purple/aqua rim & aura
   const rim=mould.map(([u,v])=>[(u-.5)*1.51,2.154+(.5-v)*.808,.442])
   const back=rim.map(([x,y])=>[x,y,.148])
   rim.forEach((p,i)=>{
    const j=(i+1)%rim.length
    face([[0,2.154,.442],p,rim[j]],'#b538c8')
    face([[0,2.154,.148],back[i],back[j]],plum)
    face([p,rim[j],back[j],back[i]],[orchid,grape,ink,plum])
   })
   wire([...rim,rim[0]],.016,aqua,5)
   glowAt(0,2.16,.43,.92,.54,orchid,.36)
   glowAt(0,2.16,.13,.88,.48,grape,.28)
   hunt(0,1.422,.405,1,true)
   // Tilted cantilevered control deck: rotary eyeball scanner + TWIN chunky joysticks + 3 glowing buttons
   place(0,.718,.457,0,-1.31,0,1,()=>{
    slab(0,0,0,1.52,.539,.173,ink,.062);slab(0,0,.094,1.427,.486,.043,'#534479',.045)
    for(const s of two){
     slab(.708*s,0,.078,.093,.545,.14,grape,.034)
     slab(.756*s,0,.084,.022,.50,.055,aqua,.008)
     label(.537*s,-.254,.095,.19,.024,lime)
     glowAt(.537*s,-.254,.10,.13,.04,lime,.26)
    }
    // Glowing neon-aqua front trim bar along the deck nose
    label(0,-.262,.092,.64,.022,aqua)
    glowAt(0,-.262,.098,.36,.04,aqua,.28)
    // Broad glowing orange rotary scanner eyeball dial on the left
    disc(-.41,-.020,.121,.220,.218,aqua,18)
    disc(-.41,-.020,.123,.202,.200,black,16)
    eye(-.41,-.020,.131,.152,24)
    // TWIN chunky arcade joysticks (primary orchid ball-top + companion neon-aqua ball-top)
    for(const [jx,jy,ballC,shaftC,bootC,tiers] of [[-.04,-.052,orchid,'#b294dc',grape,4],[.165,.058,aqua,'#96ecff',violet,3]]){
     disc(jx,jy,.120,.112,.112,black,12)
     for(let k=0;k<tiers;k++)loft([[jx,jy,.122+k*.021,.098-.015*k],[jx,jy,.145+k*.021,.068-.013*k]],k%2?bootC:ink,10)
     wire([[jx,jy,.122+tiers*.021],[jx,jy,.195+tiers*.014]],.023,shaftC,8)
     jewel(jx,jy,.210+tiers*.014,.068,.068,.068,ballC,10)
     disc(jx-.022,jy+.022,.272+tiers*.014,.020,.020,ice,6)
     glowAt(jx,jy,.220+tiers*.014,.13,.13,ballC,.28)
    }
    // Three glowing convex arcade action buttons (hot pink, lemon, electric lime)
    for(const [u,v,c] of [[.345,-.052,pink],[.508,-.018,lemon],[.430,.105,lime]]){
     disc(u,v,.121,.090,.089,ink,12)
     disc(u,v,.124,.078,.078,navy,10)
     jewel(u,v,.146,.070,.070,.048,c,10)
     disc(u-.020,v+.020,.194,.018,.018,ice,6)
     glowAt(u,v,.182,.14,.14,c,.34)
    }
    glowAt(-.38,.037,.24,.44,.24,lime,.28)
   })
  })

  // ===================================================================================
  // PLAYFUL GLOWING TRANSLUCENT-MINT/LIME HOLOGRAPHIC GHOST
  // Leaping dynamically out of the upper-left suction collar (strictly y >= 1.94m, clear of floor & door!)
  // ===================================================================================
  // Flanged metallic-violet suction collar with neon-aqua ring, golden rivets & glowing plasma lip
  loft([[-.49,1.939,.46,.192,plum],[-.634,2.02,.532,.250,grape],[-.674,2.061,.546,.264,orchid],[-.688,2.075,.556,.220,aqua],[-.694,2.082,.560,.195,ink]],grape,12)
  glowAt(-.685,2.07,.565,.30,.30,lime,.36)
  for(let k=0;k<6;k++){
   const an=tau*k/6
   rivet(-.645+.235*cos(an)*.35,2.03+.235*sin(an),.545+.235*cos(an)*.85,.014,gold)
  }
  // Sweeping S-curve comet tail: solid mint core + inflated translucent mint/lime holographic outer shell!
  const tailPts=[[-.669,2.05,.56,.118,'#00bf9a'],[-.79,2.24,.657,.152,mint],[-.988,2.367,.827,.126,'#45f0bf'],[-1.14,2.375,.949,.164,'#25d4a8'],[-1.32,2.403,1.178,.244,mint],[-1.469,2.585,1.29,.322,'#b8ffd4']]
  loft(tailPts,mint,10)
  loft(tailPts.map(([x,y,z,r],i)=>[x,y,z,r*1.26,i%2?lime:mint]),mint,10,glass,.26)
  for(const [gx,gy,gz,gr] of [[-.84,2.28,.72,.28],[-1.12,2.39,.96,.34],[-1.36,2.47,1.20,.42]])
   glowAt(gx,gy,gz,gr,gr,lime,.22)
  // Coiled hot-pink energy tether + sparkling holographic voxel crumbs spilling into the collar
  const tether=Array.from({length:27},(_,j)=>[-.718-j*.015+.052*cos(j*1.07),2.008+j*.01+.056*sin(j*1.07),.625+j*.012])
  wire(tether,.015,pink,5)
  for(let i=0;i<16;i++){
   const vx=-.56-.50*Math.abs(sin(i*1.92)),vy=2.06+.52*Math.abs(sin(i*.61)),vz=.46+.28*cos(i),vs=.030+(i%3)*.017
   const vc=[mint,lime,aqua,orchid][i%4]
   slab(vx,vy,vz,vs,vs*1.15,vs,vc)
   if(i%3===0)glowAt(vx,vy,vz+.025,vs*2.4,vs*2.4,vc,.28)
  }
  // Faceted GameCube-era holographic ghost head, 3 glowing eye sockets, scooped mouth & forked reaching arms
  place(-1.53,2.736,1.395,.54,.28,1.025,1,()=>{
   const headPts=[[0,-.56,-.34,.188,'#26c8a2',.212],[0,-.42,-.147,.312,mint,.310],[0,-.23,-.063,.462,'#88ffb8',.386],[0,.064,-.043,.498,'#c2ffe0',.406],[0,.30,-.025,.428,'#e8fff4',.356],[0,.47,-.015,.272,ice,.224],[0,.53,0,.110,ice,.108]]
   loft(headPts,ice,10)
   // Translucent glowing mint-to-lime holographic aura shell enveloping the head
   loft(headPts.map(([x,y,z,r,c,h],i)=>[x,y,z,r*1.17,i<3?lime:mint,h*1.17]),mint,10,glass,.24)
   // Three staggered plum eye wells with turquoise bevels, glowing hot-apricot pupils & pink glints
   for(const [x,y,w,h] of [[-.201,.151,.102,.184],[.181,.16,.116,.172],[-.014,-.026,.080,.142]]){
    jewel(x,y,.324,w*1.23,h*1.16,.054,'#5ed4b0')
    jewel(x,y,.352,w,h,.062,'#300d38')
    disc(x+.012,y-.045,.418,.036,.046,'#ff8437')
    disc(x+.019,y-.039,.421,.018,.028,'#fff8a8')
    disc(x-.018,y+.035,.422,.011,.014,ice,5)
    glowAt(x+.012,y-.045,.425,.135,.15,pink,.34)
   }
   // Expressive scooped mouth cavern with glowing lime inner rim & ice-mint lower lip
   jewel(.013,-.301,.262,.310,.178,.089,'#3dd496')
   jewel(.015,-.291,.288,.258,.140,.085,'#05573c')
   glowAt(.015,-.291,.36,.22,.11,lime,.26)
   wire([[-.224,-.34,.323],[-.114,-.408,.348],[.058,-.428,.338],[.218,-.368,.320]],.031,'#d4ffd2')
   // Dynamic 3-pronged forked ghostly arms reaching playfully outward & toward the cabinet hood
   for(const s of two){
    const armPts=[[s*.263,-.325,-.061,.130],[s*.491,-.341,.018,.080],[s*.640,-.170,.126,.120],[s*.792,-.224,.225,.084],[s*.805,-.435,.290,.018]]
    loft(armPts,'#b5ffbe',7)
    loft(armPts.map(([x,y,z,r])=>[x,y,z,r*1.22]),lime,7,glass,.22)
    loft([[s*.667,-.23,.155,.058],[s*.63,-.322,.222,.048],[s*.668,-.398,.268,.012]],mint,6)
    loft([[s*.735,-.20,.195,.046],[s*.845,-.27,.248,.038],[s*.915,-.35,.282,.010]],lime,6)
   }
   glowAt(0,0,-.37,1.24,1.06,mint,.38)
   glowAt(0,.08,.12,.85,.72,lime,.18)
  })

  // ===================================================================================
  // RIGHT-HAND 3-TIER RETAIL CONTROLLER & FIGURE RACK (G1/E)
  // Backlit royal-blue/violet frame with warm golden edge trim, 3 chunky handhelds,
  // boxed Ghoul Patrol blister packs + glowing transparent dome pods, & starter kits!
  // ===================================================================================
  // Top-row colorways: 0 Yellow/Teal, 1 Cobalt/Orange-Berry, 2 Translucent Lime/Violet
  const padColors=[['#ffc928','#10b8a8','#ff5e3a'],['#2569fc','#ff5e34',lime],['#14c27a',grape,lemon]]
  function controller(x,y,z,i,full){
   const [left,right,button]=padColors[i]
   place(x,y,z,full?0:.255,full?-.192:0,0,full?1:.843,()=>{
    if(i===1){
     // Split snap-together Cobalt + Orange/Raspberry pad with golden center locking clasp
     slab(-.134,0,0,.258,.256,.104,left,.050)
     slab(.134,0,0,.258,.256,.104,right,.050)
     slab(.134,-.086,.012,.22,.072,.088,pink,.024)
     slab(0,0,.008,.044,.260,.096,gold,.012)
     for(let k=0;k<3;k++)slab(0,.083-.077*k,.056,.048,.035,.018,lemon,.006)
     // Top shoulder triggers
     slab(-.17,.132,-.005,.12,.028,.062,aqua,.010)
     slab(.17,.132,-.005,.12,.028,.062,lemon,.010)
    }else if(i===0){
     // Chunky Yellow/Teal octagonal tactile handheld with contoured teal grips & bumpers
     slab(0,0,0,.538,.270,.096,left,.082)
     for(const s of two){
      slab(s*.215,-.006,.008,.138,.224,.098,right,.054)
      slab(s*.185,.134,-.005,.118,.026,.060,right,.010)
     }
     label(0,.128,.048,.16,.018,gold)
    }else{
     // Translucent Lime/Violet ghost-eared handheld with outer holographic glaze shell!
     slab(0,0,0,.538,.270,.094,left,.060)
     slab(0,0,0,.564,.292,.110,lime,.068,glass,.26)
     for(const s of two){
      slab(s*.208,-.024,.008,.154,.244,.096,right,.062)
      slab(s*.185,.136,-.005,.11,.026,.058,orchid,.010)
     }
    }
    // Recessed screen bezel with crisp pixel stage & inner aqua/gold highlight
    slab(0,.025,.056,.286,.188,.044,i===2?'#24104d':navy,.028)
    label(0,.025,.079,.256,.158,i===0?aqua:i===1?gold:lime,.020)
    print(0,.023,.081,.236,.140,levels[i],.073)
    // Tactile raised + D-pad on left grip
    const cross=i===1?lemon:i===2?orchid:'#1e1446'
    disc(-.204,-.003,.061,.064,.064,ink,10)
    for(const [w,h] of [[.100,.034],[.034,.100]])slab(-.204,-.003,.070,w,h,.032,cross,.005)
    disc(-.204,-.003,.088,.014,.014,ink,6)
    // 4 glossy domed action buttons on right grip
    const btnAlts=[['#ff5e3a','#10b8a8',lemon,'#ff5e3a'],[lime,lemon,pink,aqua],[lemon,pink,aqua,lime]][i]
    loop(4,(u,v,k)=>{
     const bx=.204+.039*u,by=.004+.038*v
     disc(bx,by,.062,.026,.026,ink)
     if(full){
      jewel(bx,by,.076,.022,.022,.020,btnAlts[k],6)
      disc(bx-.006,by+.006,.096,.006,.006,ice,4)
     }else disc(bx,by,.077,.021,.021,btnAlts[k])
    })
    // Ribbed center thumb roller wheel + dual speaker dot grids
    slab(0,-.102,.064,.160,.054,.032,ink,.014)
    for(let k=-3;k<=3;k++)label(k*.016,-.101,.083,.013,.040,i===1?orchid:k%2?lemon:tangerine)
    if(full)for(const s of two)for(let k=0;k<4;k++)disc(s*(.124+.014*(k%2)),-.076-.014*(k>>1),.061,.0055,.0055,ink,5)
    // Pad 2 signature sculpted glowing mint-white mini-ghost lobes gripping the shoulders
    if(i===2)for(const s of two){
     place(.196*s,.116,.062,s*-.34,0,0,.54,()=>{
      loft([[.12*s,-.185,0,.006],[s*.103,-.105,0,.045],[s*.03,-.099,0,.044],[0,0,0,.116],[0,.068,0,.086],[0,.102,0,.036]],'#d2ffde',7)
      loft([[s*.103,-.105,0,.056],[0,0,0,.134],[0,.095,0,.046]],lime,7,glass,.22)
      for(const t of two)disc(.039*t,.008,.124,.020,.040,plum)
      glowAt(0,.02,.11,.16,.16,mint,.24)
     })
    }
   })
  }
  function capsule(x,y,z,r,h){
   loft([[x,y,z,r],[x,y+h-r,z,r],[x,y+h-.42*r,z,.84*r],[x,y+h-.11*r,z,.49*r],[x,y+h,z,.14*r]],'#c4d0ff',12,glass,.22)
   // Crisp curved glass highlight streak + golden dome top finial cap
   wire([[x-r*.78,y+.048,z+r*.60],[x-r*.78,y+h-r,z+r*.60],[x-r*.60,y+h-r*.48,z+r*.58],[x-r*.40,y+h-r*.25,z+r*.44]],r*.042,ice,5)
   wire([[x+r*.66,y+.07,z+r*.68],[x+r*.66,y+h-r*1.1,z+r*.68]],r*.022,aqua,4,glass,.45)
   jewel(x,y+h+.004,z,r*.18,r*.10,r*.18,gold,8)
   glowAt(x,y+h-.010,z+.062,r*.88,r*.42,'#ffb84d',.62)
  }
  place(2.2,0,.65,0,0,0,1,()=>{
   // Bold backlit royal-blue/violet rear casework panels with luminous vertical gradient!
   slab(0,.955,-.254,1.91,1.789,.048,'#1d2466')
   slab(0,.928,-.059,1.92,1.55,.131,'#291e56')
   for(const [y0,y1,cBot,cTop] of [[.28,.88,'#1c2a7d','#4b229a'],[.90,1.34,'#223594','#632bb8'],[1.36,1.82,'#2640ad','#7a38cc']]){
    face([[-.90,y0,.010],[.90,y0,.010],[.90,y1,.010],[-.90,y1,.010]],[cBot,cBot,cTop,cTop])
    glowAt(0,(y0+y1)/2,.024,.92,(y1-y0)*.62,'#5e46ff',.18)
   }
   slab(0,.189,-.179,2.031,.27,.506,navy,.034)
   label(0,.28,.078,1.92,.018,gold)
   // Stepped electric royal-blue cheeks with sky-cyan inner bevels, hazard stripes & bolts
   for(const s of two){
    slab(s*.956,.974,-.214,.106,1.836,.68,cobalt,.043)
    slab(s*.968,.66,.079,.094,1.206,.252,blue,.041)
    slab(s*.918,.974,.115,.018,1.76,.024,'#60b4ff',.006)
    for(const h of [.179,.867,1.345,1.824])rivet(s*.969,h,h>1.3?.134:.210,.022,gold)
    // Crisp diagonal yellow/black hazard chevrons on lower cheek fronts
    for(let k=0;k<3;k++){
     const x=s*.966,y=.96+k*.088
     face([[x-.042,y,.208],[x+.042,y+.046,.208],[x+.042,y+.090,.208],[x-.042,y+.044,.208]],k%2?gold:lemon)
    }
    place(1.015*s,1,-.285,0,0,s*PI/2,1,()=>{
     label(0,0,.001,.556,1.48,navy,.082)
     print(0,.25,.004,.501,.33)
     eye(.078,.178,.009,.045,10)
     for(let i=0;i<3;i++)label(0,-.43+i*.083,.004,.398,.038,blue)
    })
   }
   // Top cornice header beam with warm golden-amber front molding strip
   slab(0,1.851,-.184,2.012,.096,.606,cobalt,.038)
   slab(0,1.856,.116,1.96,.024,.024,gold,.008)
   // Three bold coral-red shelves trimmed with warm golden edge piping
   for(const h of [.283,.905,1.358]){
    const edge=.203-h*.051
    slab(0,h-.028,edge-.265,1.918,.056,.533,'#c83245')
    slab(0,h-.024,edge,1.874,.054,.032,'#ff6953')
    slab(0,h+.002,edge+.016,1.86,.016,.014,gold,.004)
    label(0,h-.036,edge+.018,1.85,.010,lemon)
   }
   // Top row (3 chunky controllers on glowing cradles) + Bottom row (3 angled starter kits)
   for(let i=0;i<3;i++){
    const x=(i-1)*.595,[a,b]=padColors[i]
    // Recessed warm amber overhead task lamps under top canopy & shelf 2
    for(const h of [1.788,1.292]){
     slab(x,h,.049,.138,.036,.132,ink,.016)
     label(x,h-.014,.118,.104,.018,'#fff4b8')
     glowAt(x,h-.028,.134,.18,.12,'#ff9b30',.64)
    }
    // Glowing charging cradle with lime/aqua status bar & golden charging contacts
    slab(x,1.397,.065,.415,.072,.202,ink,.027)
    slab(x,1.434,.04,.34,.014,.09,navy,.005)
    for(const px of [-.04,.04])label(x+px,1.442,.085,.020,.014,gold)
    label(x,1.396,.168,.096,.014,i===1?aqua:lime)
    glowAt(x,1.397,.172,.12,.036,i===1?aqua:lime,.42)
    controller(x,1.572,.072,i,true)
    // Bottom row: subtly angled/stepped boxed controller starter kits with clear window glaze
    place(x,.538,.018,0,0,(i-1)*-.065,1,()=>{
     const boxSide=[grape,cobalt,'#128c64'][i]
     const boxFace=[violet,navy,'#184a54'][i]
     slab(0,0,0,.562,.504,.212,boxSide,.012)
     slab(0,.264,-.003,.214,.076,.046,cobalt,.023)
     label(0,.270,.022,.124,.026,ink,.009)
     label(0,-.004,.108,.514,.476,boxFace,.040)
     for(const s of two)for(let k=0;k<3;k++){
      const u=s*.254,y=-.008+s*(.026+k*.067)
      face([[u,y,.110],[u-s*.140,y+s*.114,.110],[u-s*.086,y+s*.114,.110],[u,y+s*.046,.110]],k===1?a:b)
     }
     controller(0,-.017,.138,i,false)
     // Translucent die-cut box window glaze with diagonal gloss glint
     label(0,-.022,.162,.42,.29,'#c8e2ff',.032,glass,.14)
     face([[-.18,.11,.165],[-.08,.11,.165],[-.18,-.06,.165]],[ice,aqua,aqua],glass,1,[.22,.08,.06])
     print(-.149,.174,.168,.268,.15);eye(-.107,.142,.170,.022,8)
     sprite(.214,-.172,.138,.365)
     label(0,-.233,.122,.32,.015,gold)
    })
    if(i!==2)slab(x+.299,.363,.111,.015,.156,.176,'#ff5f55')
   }
   // Middle row left: 3 boxed Ghoul Patrol Night Sweep blister packs with clear faceted blister domes!
   for(let i=0;i<3;i++){
    const x=-.744+.328*i
    slab(x,1.093,.055,.305,.380,.086,'#9935ac',.019)
    slab(x,1.278,.046,.128,.056,.025,grape,.016)
    label(x,1.287,.063,.086,.018,ink,.006)
    label(x,1.093,.102,.287,.363,black,.014)
    label(x,1.038,.105,.248,.176,grape,.028)
    hunt(x,1.039,.107,.197,false)
    // Clear protective blister dome over the mini game unit + specular streak
    slab(x,1.040,.122,.238,.205,.038,'#d4e4ff',.032,glass,.16)
    face([[x-.10,1.13,.144],[x-.04,1.13,.144],[x-.10,1.01,.144]],[ice,aqua,aqua],glass,1,[.24,.10,.05])
    slab(x+.158,.941,.099,.015,.080,.146,'#ff6056')
   }
   // Middle row right: 2 glowing transparent dome pods housing cute orange & periwinkle mini-ghouls!
   for(const i of [0,1]){
    const x=.335+i*.372
    loft([[x,.908,.04,.168,navy],[x,.956,.04,.156,grape],[x,.968,.04,.136,ink]],navy,12)
    // Hazard-striped gold & black pedestal band + glowing aqua/lime underlight ring inside pod!
    for(let k=-2;k<=2;k++)label(x+k*.056,.934,.206,.028,.034,k%2?ink:gold)
    disc(x,.970,.046,.124,.124,i?aqua:lime,12,glass,.42)
    glowAt(x,.974,.056,.14,.14,i?aqua:lime,.42,true)
    capsule(x,.96,.046,.157,.334)
    if(!i){
     // Cute orange trumpet-snout mini-ghoul figurine
     loft([[x,.965,.05,.092],[x,1.029,.05,.036],[x,1.103,.05,.048],[x,1.152,.05,.080]],'#ff8335',10)
     jewel(x,1.152,.055,.093,.086,.090,'#ff6335',10)
     loft([[x-.022,1.121,.107,.040],[x-.064,1.108,.16,.024],[x-.089,1.112,.190,.058]],'#ff9134',8)
     disc(x-.094,1.111,.202,.030,.046,'#8c1a16',8)
     for(const s of two){
      disc(x+s*.034,1.162,.145,.018,.026,plum)
      disc(x+s*.034-.005,1.168,.148,.006,.008,ice,5)
      label(x+s*.034,1.179,.146,.045,.018,lemon)
     }
    }else{
     // Cute periwinkle hollow figure-8 loop mini-ghoul figurine
     const c='#a894ff'
     loft([[x-.084,.965,.063,.024],[x+.042,.993,.106,.042],[x+.070,1.039,.086,.038],[x+.048,1.078,.063,.032],[x-.056,1.095,.086,.042],[x-.080,1.132,.122,.032],[x-.036,1.168,.098,.028],[x+.028,1.160,.074,.074],[x+.040,1.204,.071,.036]],c,9)
     for(const s of two){
      disc(x+.028+.026*s,1.160,.156,.015,.030,plum)
      disc(x+.023+.026*s,1.168,.159,.005,.008,ice,5)
     }
    }
   }
   // Glowing sculpted Gear Icon Panel above the rack (framing existing badge at local (0, 2.52, -.30) cleanly!)
   slab(0,2.14,-.30,.14,.54,.08,navy,.018)
   for(const s of two){
    slab(s*.185,2.94,-.30,.038,.48,.046,plum,.008)
    // Chamfered glowing orange/gold outer perimeter rails clearing the existing 0.50 m badge
    slab(s*.276,2.52,-.30,.048,.585,.118,tangerine,.014)
    slab(0,2.52+s*.276,-.30,.585,.048,.118,tangerine,.014)
    slab(s*.276,2.52,-.238,.020,.54,.014,gold,.006)
    slab(0,2.52+s*.276,-.238,.54,.020,.014,gold,.006)
    for(const t of two)rivet(s*.232,2.52+t*.232,-.236,.018,lemon)
   }
   // Sculpted 3D 8-tooth glowing orange gear standing proud on both front & rear faces + warm halo
   gear3d(0,2.52,-.236,.205,.142,8,.028,tangerine,gold)
   gear3d(0,2.52,-.364,.205,.142,8,.028,tangerine,gold)
   glowAt(0,2.52,-.218,.34,.34,'#ff9422',.36)
  })

  // ===================================================================================
  // OVERHEAD INDUSTRIAL PIPING, WARM AMBER SOFFITS & CORRIDOR ATMOSPHERE
  // Chunky riveted violet/lime ceiling conduits with glowing green slime-energy cuffs.
  // ===================================================================================
  slab(1.19,3.204,-.037,5.11,.198,1.561,'#812a65',.063)
  for(let k=0;k<7;k++){
   const x=-.976+k*.722
   slab(x,3.126,.731,.694,.129,.084,'#9f3065',.031)
   slab(x,3.104,-.032,.044,.040,1.372,plum)
   rivet(x,3.126,.778,.015,gold)
  }
  // Warm amber & buttery-peach glowing ceiling strip soffits
  for(const z of [-.672,.02,.591]){
   slab(1.21,3.087,z,4.983,.046,.144,'#f78449')
   slab(1.21,3.064,z,4.920,.026,.106,'#fff79a')
   glowAt(1.21,3.040,z,3.45,.38,'#ff9438',.52,true)
  }
  const pipes=[[[.996,3.075,.415],[.996,2.874,.415],[1.089,2.803,.415],[1.529,2.803,.415],[1.64,2.709,.415],[1.739,2.623,.415],[2.54,2.623,.415],[2.628,2.729,.415],[2.628,2.857,.415],[2.729,2.946,.415],[3.308,2.946,.415],[3.411,3.042,.415],[3.411,3.177,.415]],
   [[-.218,3.084,.762],[-.218,2.901,.762],[-.311,2.807,.762],[-.726,2.807,.762],[-.821,2.712,.762],[-.821,2.461,.762]]]
  pipes.forEach((path,j)=>{
   // Clear faceted ectoplasm glass conduit + churning acid-lime inner flow + dual glass highlights
   wire(path,.106,'#a488ff',8,glass,.38)
   wire(path.map(([x,y,z],i)=>[x,y-.016+.026*cos(i*1.64),z]),.036,lime,7)
   wire(path.map(([x,y,z])=>[x,y+.052,z+.084]),.010,'#b8ffff',5)
   wire(path.map(([x,y,z])=>[x,y-.072,z+.068]),.010,orchid,5)
   // Chunky riveted violet/grape mechanical collar cuffs with glowing neon-lime energy rings & slime drips!
   for(const i of j?[0,2,3,5]:[0,2,3,6,8,10]){
    const [x,y,z]=path[i]
    const dx=i===0||i===5||i===8?0:.052,dy=dx?0:.050
    wire([[x-dx,y-dy,z],[x+dx,y+dy,z]],.132,grape,10)
    wire([[x-dx*1.12,y-dy*1.12,z],[x-dx*.62,y-dy*.62,z]],.138,lime,10)
    wire([[x+dx*.62,y+dy*.62,z],[x+dx*1.12,y+dy*1.12,z]],.138,'#d995ff',10)
    glowAt(x,y,z+.11,.18,.18,lime,.28)
    for(const rs of two)rivet(x+rs*(dx?.02:.09),y+rs*(dy?.02:.09),z+.130,.011,gold)
    if(i===3||i===6||i===10||i===5)
     loft([[x+.067,y-.035,z+.025,.034],[x+.062,y-.172,z+.024,.010],[x+.062,y-.200,z+.024,.020],[x+.062,y-.222,z+.024,.003]],lime,6)
   }
  })
  // Cute surprised mini-ghost squished inside the upper right glass pipe elbow!
  sprite(2.98,2.947,.457,1.02)
  // Hanging sealed ghost specimen lantern between kiosk & gear panel
  wire([[.969,2.806,.415],[.829,2.767,.415],[.829,2.584,.415]],.028,ink)
  for(const y of [2.163,2.563]){
   wire([[.829,y-.030,.415],[.829,y+.030,.415]],.186,grape,10)
   wire([[.829,y+(y<2.3?.024:-.034),.415],[.829,y+(y<2.3?.036:-.022),.415]],.192,lime,10)
   for(const rs of [-1,0,1])rivet(.829+rs*.11,y,.600,.011,gold)
  }
  capsule(.829,2.176,.415,.156,.388)
  sprite(.854,2.313,.398,.88)
  wire([[.874,2.328,.429],[.909,2.413,.429],[.833,2.488,.431],[.86,2.535,.436]],.020,mint)
  glowAt(.829,2.337,.574,.31,.36,lime,.46)

  // ===================================================================================
  // CLEAN WALKABLE CONTROLLER AISLE FLOOR & SUBTLE PURPLE/AQUA FLOOR REFLECTIONS
  // 100% flat flush inlay (y <= 0.018m) — zero obstacles, door & passage wide open!
  // ===================================================================================
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
   const x=-3.628+1.548*i,z=.086+.954*j
   const [c0,c1,c2,c3]=(i+j)%2?['#5d679a','#605497','#734881','#545590']:['#545984','#55519b','#475ca3','#566bb7']
   face(cut(.771,.474,.031).map(([u,v])=>[x+u,.002,z+v]),[c0,c1,c1,c2,c2,c3,c3,c0])
  }
  for(let i=0;i<25;i++){
   const t=.38+i*.105
   face(cut(.066,.025,0).map(([u,v])=>[.21+(1.81+v)*cos(t)+u*sin(t),.007,(1.673+v)*sin(t)-u*cos(t)]),i%4?'#fb9bab':lemon)
  }
  for(const [x,z,w,h] of [[0,.206,1.53,.962],[2.2,.45,1.58,.815]]){
   glowAt(x,.011,z,w,h,black,.95,true,glass)
   glowAt(x,.012,z,w*.83,h*.72,black,.91,true,glass)
  }
  // Subtle purple, neon-aqua, lime, pink & warm-amber floor reflections along the clear controller aisle
  for(const [x,z,w,h,c,op] of [
   [-.373,1.12,.56,1.26,lime,.44],
   [.629,.72,.38,1.02,orchid,.38],
   [1.15,1.35,.72,.92,aqua,.30],
   [1.771,.98,.74,.82,pink,.40],
   [2.986,.858,.54,.76,tangerine,.38],
   [-.85,1.65,.78,.86,violet,.34],
   [-2.36,1.22,1.28,.58,'#39cfe0',.42]
  ]){
   glowAt(x,.016,z,w,h,c,op,true)
   glowAt(x,.017,z,w*.38,h*.82,c,op*.66,true)
  }
  function finish(b,name,material){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
   if(b.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
   else g.setAttribute('color',new T.Float32BufferAttribute(b.c,b===shell?3:4))
   g.setIndex(b.i)
   const obj=new T.Mesh(g,material)
   obj.name='Night Sweep · '+name;if(b===shell)thin(obj)
   obj.position.copy(V(GHOUL.x,F0,GHOUL.z));obj.rotation.y=W
   G.add(obj)
  }
  const surface={vertexColors:true,side:T.DoubleSide}
  finish(shell,'casework and moulded vinyl',new T.MeshBasicMaterial(surface))
  finish(glass,'glass, scanner and contact shade',new T.MeshBasicMaterial({...surface,transparent:true,depthWrite:false,forceSinglePass:true}))
  finish(flare,'reflections',new T.MeshBasicMaterial({...surface,transparent:true,depthWrite:false,forceSinglePass:true,blending:T.AdditiveBlending}))
  finish(art,'pixel worlds',pixel)
  finish(logos,'printed marquees',new T.MeshBasicMaterial({map:texture(gpHead),side:T.DoubleSide}))
 }
}
