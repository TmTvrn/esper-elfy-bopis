// The aisle rail with hung kit, the benches, the dry-lane floor and the towel stack of the changing hall.
import {times} from '../core/lists.mjs'
import {cos,sin,V} from '../core/scene-context.mjs'
import {PI,INK,PLUMD,GOLD,IVORY,WHITE,AQUA,AMBER,SKY,RED,AQUAD,BLUE,SIG,INDIGO2,SUN,PLUM,TEAL,INDIGO,BRASS,mixc,INDIGOD,TEALD,RUST,AQUA2} from './room-kit.mjs'
import * as T from 'three'
import {requestRedraw} from '../core/redraw.mjs'
import bathBrigade from '../../../art-source/shelf-atlas/display-lab/prints/logos/bath-brigade.webp?url&inline'
import {randomAt} from '../core/random.mjs'

export function buildLockerBenches({bronze,line,facet,spin,jewel,box,Y,group,panel,bloom,ZON,KIND,XB,bx,rect,sign}){
  // on the bench, so all the gear stays inside the existing shoe-tray profile.
  {
    const x=-56.4,hook=i=>21.32+.44*i
    const loop=(z,w,y,c=bronze)=>line([[x-.142,y,z+w],[x-.125,1.568,z+.032],[x-.106,1.602,z],[x-.125,1.568,z-.032],[x-.142,y,z-w]],.015,c)
    const shadow=(z,w,y,h)=>facet(times(10,i=>[x-.053,y+h*cos(i*PI/5),z+w*sin(i*PI/5)]),'#154652')
    const z=hook(18),u=hook(17)
    shadow(z,.204,1.19,.302);shadow(u,.232,1.11,.355)
    // Open raspberry Bath Brigade wash capsule. Lid, hinge, brass clasp, soap pearls, bar soap & three combs.
    loop(z,.024,1.43,INK)
    const rose='#ff3c74',wine='#7d0939'
    spin(x-.148,z,[[.932,0,0,PLUMD],[.964,.068,.116,wine],[1.076,.09,.188,'#b50e51'],[1.224,.082,.182,rose],[1.26,.074,.168,'#ff9db0'],[1.242,.064,.156,'#a30e3d'],[1.212,0,0,wine]],12)
    line([[x-.102,1.252,z-.146],[x-.102,1.252,z+.146]],.018,bronze)
    // Open concave lid angled upward + gleaming brass latch tab
    spin(x-.102,z,[[1.256,.028,.15,wine],[1.326,.05,.182,'#c21756'],[1.41,.052,.132,rose],[1.462,0,0,'#ff9a80']],10)
    jewel(x-.144,1.346,z,.014,.08,.142,'#891242',rose)
    jewel(x-.148,1.432,z,.014,.02,.028,GOLD,IVORY)
    // Peach bar soap + glowing iridescent pearl bubble inside open rim
    box(x-.168,Y+1.258,z+.015,.052,.048,.092,'#ffc391')
    jewel(x-.176,1.268,z+.105,.048,.048,.048,'#9bc2ff',WHITE,8)
    jewel(x-.214,1.288,z+.114,.011,.013,.013,WHITE)
    // Three colorful spiral-tipped grooming combs peeking out
    for(const [i,c] of [AQUA,'#ffab3f','#ffefa8'].entries()){
      const a=z-.018-i*.046,y=1.378+.026*sin(i*PI/2)
      line([[x-.182,1.23,a+.022],[x-.18,y,a],[x-.18,y+.016,a-.022],[x-.18,y+.003,a-.04],[x-.18,y-.012,a-.024]],.009,c)
      for(let j=0;j<6;j++)line([[x-.181,y-.024-j*.013,a+.005+j*.002],[x-.181,y-.028-j*.013,a-.029+j*.002]],.0035,c)
    }
    // Use the supplied wordmark only on the physical name patch. Vite embeds
    // the source in the offline build. Downsample on decode for a tiny GPU map.
    const patch=document.createElement('canvas')
    patch.width=256;patch.height=84
    const tex=new T.CanvasTexture(patch);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    const patchArt=new Image()
    patchArt.onload=()=>{
      patch.getContext('2d').drawImage(patchArt,0,0,256,84)
      tex.needsUpdate=true;requestRedraw()
    }
    patchArt.src=bathBrigade
    const badge=new T.Mesh(new T.PlaneGeometry(.296,.097),new T.MeshBasicMaterial({map:tex,alphaTest:.2,transparent:true}))
    badge.position.copy(V(x-.244,Y+1.124,z+.006));badge.rotation.y=-PI/2
    group('crewfit1').add(badge)
    // Ravine Club trail pack: three strata of sandstone, stitched canyon arch,
    // glowing turquoise river zip, olive side pouches with brass buckles & dangling straps.
    const ochre='#fc7824',olive='#8a722a',ox='#8c2628'
    loop(u,.058,1.42,olive)
    spin(x-.144,u,[[.84,.058,.118,'#3e2235'],[.878,.084,.174,olive],[.94,.09,.196,'#a3402d'],[1.232,.088,.192,'#d64419'],[1.348,.078,.158,ochre],[1.408,.052,.09,'#ffb53b'],[1.428,0,0,AMBER]],10)
    for(const s of [-1,1]){
      const h=u+s*.17
      line([[x-.134,1.342,h-s*.054],[x-.104,1.324,h],[x-.094,1.16,h+.028*s],[x-.086,.935,h],[x-.145,.885,h-s*.026],[x-.152,.785,h-s*.018]],.024,olive)
      jewel(x-.156,1.052,h,.064,.124,.055,olive)
      line([[x-.115,1.195,h+.03*s],[x-.184,1.195,h+.036*s],[x-.214,1.192,h-.058*s]],.016,bronze)
      box(x-.15,Y+1.192,h+.038*s,.038,.066,.026,INK)
      box(x-.15,Y+1.192,h+.053*s,.024,.044,.008,GOLD,true)
    }
    const stitch=(a,r,c,dx=.232)=>line(a.map(([v,h])=>[x-dx,h,u+v]),r,c)
    stitch([[.148,1.144],[.135,1.262],[.092,1.344],[.044,1.375],[-.058,1.38],[-.133,1.302],[-.148,1.245]],.015,bronze,.212)
    for(const [i,c] of [ox,'#c63d21',ochre].entries()){
      const h=1.006+.082*i
      stitch([[.136,h-.022],[.088,h+.026],[.035,h+.042],[-.06,h+.004],[-.108,h+.022],[-.142,h-.002]],.035,c,.218)
      stitch([[.136,h-.008],[.088,h+.047],[.035,h+.062],[-.06,h+.025],[-.108,h+.043],[-.142,h+.019]],.006,AMBER,.248)
    }
    jewel(x-.222,1.272,u+.058,.017,.054,.052,'#441a2e',ox)
    stitch([[.122,1.216],[.118,1.282],[.095,1.324],[.056,1.336],[.022,1.321],[.004,1.281],[.003,1.234]],.017,bronze,.234)
    const river=[[.068,1.26],[.051,1.24],[-.007,1.216],[-.017,1.188],[.034,1.14],[.012,1.112],[-.098,1.076],[-.14,1.036]]
    stitch(river,.023,'#082657',.251);stitch(river,.015,'#00c8f5',.26)
    stitch(river,.004,SKY,.274)
    stitch([[-.137,1.04],[-.142,1.004],[-.124,.986]],.01,bronze,.256)
    jewel(x-.228,.952,u,.022,.058,.136,ox,RED)
    stitch([[.036,.984],[-.006,.971],[.024,.954],[.042,.948],[.005,.93]],.014,AMBER,.25)
    stitch([[.036,.984],[-.006,.971],[.024,.954],[.042,.948],[.005,.93]],.008,AQUAD,.258)
    // Trioptic brass-rimmed alien goggles on leather strap with buckle.
    const g=hook(16)
    loop(g,.06,1.356,'#8d5228')
    box(x-.136,Y+1.47,g-.048,.02,.042,.034,GOLD,true)
    shadow(g,.175,1.268,.154)
    line([[x-.145,1.332,g-.088],[x-.145,1.248,g],[x-.145,1.332,g+.088]],.018,bronze)
    for(const s of [-1,0,1]){
      const h=1.248+.086*Math.abs(s),p=g+.089*s
      jewel(x-.134,h,p,.074,.09,.088,INK,BLUE,8)
      jewel(x-.198,h,p,.024,.076,.078,GOLD,IVORY,8)
      jewel(x-.215,h,p,.017,.058,.058,'#2534b0',SIG,8)
      jewel(x-.233,h+.025,p+.019,.004,.015,.016,WHITE)
    }
    // Folded striped work towel right beside goggles (hook 15), plus forked rain capes & extra towels along the rail.
    for(const [i,a] of [[15,true],[12,false],[9,true],[6,false],[2,true]]){
      const p=hook(i),h=a?.835:.58
      shadow(p,.178,1.045,a?.312:.512)
      line(times(13,j=>[x-.116,1.51+.09*cos(j*PI/6),p+.086*sin(j*PI/6)]),.014,bronze)
      for(let j=0;j<6;j++){
        const edge=(l,r)=>{
           const bot=h+(a?.028*sin(l):.216*(1-Math.abs(l-3)/3)),spread=.068+.118*r
           return [x-.144-(l%2)*.044,1.474*(1-r)+bot*r,p+(l-3)*spread/3]
        }
        const c=a?IVORY:INDIGO2
        for(const [v,w,t] of [[0,.65,c],[.65,.75,a?SUN:PLUM],[.75,.83,c],[.83,.925,a?TEAL:INDIGO],[.925,.975,c],[.975,1,BRASS]]){
          const d=mixc(t,INK,.44)
          facet([edge(j,v),edge(j+1,v),edge(j+1,w),edge(j,w)],...((j%2)?[t,d,d,t]:[d,t,t,d]))
        }
      }
    }
    // Constellation of punched shift tokens dangling from a brass ring (hook 14).
    const tk=hook(14)
    line(times(11,j=>[x-.116,1.515+.072*cos(j*PI/5),tk+.068*sin(j*PI/5)]),.012,bronze)
    for(const [j,c] of [SUN,TEAL,RED].entries()){
       const p=tk+.072*(j-1),y=1.355-.086*j
       line([[x-.124,1.47,tk],[x-.124,y,p]],.008,bronze)
       jewel(x-.128,y,p,.022,.074,.073,c,IVORY,8)
       for(let i=0;i<3;i++)jewel(x-.15,y+.024*sin(i*2.1),p+.024*cos(i*2.1),.003,.009,.009,INK,INK,5)
    }
    // Carved botanical dado band + gleaming twin-bar brass shoe rack + neatly paired alien shoes (fixed strap alignment).
    panel(x-.054,.255,25.4,8.7,.43,'#1b4554','#2c7874')
    panel(x-.057,.478,25.4,8.7,.028,'#9d6332',GOLD)
    for(let i=0;i<25;i++){
      const lz=21.43+i*.332
      line([[x-.058,.08,lz-.15],[x-.058,.29,lz-.12],[x-.058,.44,lz],[x-.058,.29,lz+.12],[x-.058,.08,lz+.15]],.007,bronze)
      bloom(x-.061,.178,lz,.168,'#e59268',IVORY)
    }
    // Twin-bar curved brass shoe rail with wall standoffs
    line([[x-.058,.176,21.25],[x-.215,.176,21.25],[x-.215,.176,29.55],[x-.058,.176,29.55]],.019,bronze)
    line([[x-.058,.125,21.25],[x-.19,.125,21.25],[x-.19,.125,29.55],[x-.058,.125,29.55]],.014,bronze)
    for(const sz of [22.2,24.6,26.8,28.8])line([[x-.058,.176,sz],[x-.215,.176,sz]],.014,bronze)
    for(const [j,p] of [27.92,27.46,27.22,26.96,25.88,25.64].entries()){
      const s=j===0?1:.52,xc=x-.145
      // Contact shadow under sole
      facet([[xc-.08*s,.121,p-.2*s],[xc+.08*s,.121,p-.2*s],[xc+.08*s,.121,p+.2*s],[xc-.08*s,.121,p+.2*s]],'#122c38')
      spin(xc,p,[[.122,.075*s,.195*s,INK],[.122+.046*s,.08*s,.205*s,SUN],[.122+.072*s,.074*s,.196*s,IVORY],[.122+.122*s,.058*s,.18*s,j>3?INDIGO:TEAL],[.122+.16*s,.038*s,.116*s,j>3?INDIGOD:TEALD],[.122+.17*s,0,0,INK]],10)
      line([[xc-.052*s,.122+.095*s,p+.136*s],[xc-.01*s,.122+.204*s,p+.056*s],[xc+.026*s,.122+.198*s,p-.134*s],[xc-.042*s,.122+.084*s,p-.134*s]],s*.019,IVORY)
    }
  }
  // Benches retain their 460 mm footprint, half-metre seat and clear 1.4 m break.
  for(const k of [0,1,2,3,4]){
     const [a,b,dk]=ZON[KIND[k]], bx0=XB[k]+2
     for(const [z0,z1] of [[21.5,25.0],[26.4,29.2]]){
        // Warm persimmon beveled frame + amber top chamfer
        bx(bx0-.23,bx0+.23,Y+.416,Y+.492,z0,z1,'#ef733d')
        bx(bx0-.2,bx0+.2,Y+.12,Y+.145,z0+.1,z1-.1,dk)
        // 5 sculpted beveled emerald-mint seat slats with dark shadow grooves between them
        for(let j=0;j<5;j++){
          const sx=bx0-.208+j*.084
          facet([[sx,.503,z0+.028],[sx+.077,.503,z0+.028],[sx+.077,.503,z1-.028],[sx,.503,z1-.028]],'#70ceb8','#8fe3c9','#c7fad8','#7cdac7')
          if(j<4)facet([[sx+.077,.496,z0+.028],[sx+.084,.496,z0+.028],[sx+.084,.496,z1-.028],[sx+.077,.496,z1-.028]],'#174f4c')
        }
        for(const z of [z0+.2,z1-.2]){
          bx(bx0-.2,bx0+.2,Y,Y+.43,z-.042,z+.042,dk)
          bx(bx0-.184,bx0+.184,Y+.12,Y+.31,z-.046,z+.046,INK)
          box(bx0,Y+.356,z,.315,.022,.102,BRASS,true)
          // Brass-capped feet on each bench leg
          for(const sx of [-1,1])box(bx0+sx*.16,Y+.028,z,.075,.056,.092,GOLD,true)
        }
        // Sculpted lotus emblem medallion on bench ends facing the camera (matching 01.png lower-left!)
        if(k===3){
          for(const [ez,dir] of [[z1,1],[z0,-1]]){
            const fz=ez+dir*.004
            facet([[bx0-.17,.42,fz],[bx0+.17,.42,fz],[bx0+.14,.482,fz],[bx0-.14,.482,fz]],'#291a3d','#291a3d','#422a5a','#422a5a')
            // Glowing 3-petal apricot-gold lotus relief on bench end
            for(const s of [-1,0,1]){
              const h=s?.055:.075,dx=s*.078
              facet([[bx0,.426,fz+dir*.003],[bx0+dx*.5-.024,.426+h*.52,fz+dir*.003],[bx0+dx,.426+h,fz+dir*.003],[bx0+dx*.5+.024,.426+h*.52,fz+dir*.003]],'#ff904d','#ffd77d','#fff7cc','#ff904d')
            }
          }
        }
        for(const s of [-1,1])panel(bx0+s*.202,.369,(z0+z1)/2,z1-z0-.39,.094,'#884430','#ffda6d')
        if(k===3){
          // Neatly tucked striped alien gym duffels inside the recessed under-seat bag cradle
          for(const s of [-1,1]){
            const z=s>0?z1-.54:z0+.54
            spin(bx0,z,[[.146,.145,.202,INK],[.208,.178,.228,INDIGO],[.326,.144,.194,INDIGOD],[.348,.112,.18,AMBER]],8)
            for(const d of [-1,1])panel(bx0+d*.181,.246,z,.074,.178,RUST,SUN)
          }
        }
     }
     rect([bx0+.35,20.4],[bx0+.65,30.2],Y,a)
     bx(bx0+.35,bx0+.65,Y+.012,Y+.02,20.4,20.46,dk)
  }
  // The dry lane: pale sea-glass terrazzo with crisp baked plinth/bench shadows,
  // sweeping teal-and-dual-gold inlaid stripes and dappled warm/aqua skylight pools.
  {
    const floor=(x,z)=>[x,.009,z],lo=-58.518,hi=-56.67
    const xs=[lo,lo+.155,-57.96,-57.64,-57.504,-57.03,hi]
    for(let j=0;j<19;j++){
      const z=21+j*.46
      const tile=(i,t)=>{
        const gap=t>=9&&t<=11
        return [i===0?'#9e5b34':i===1?'#ffdf9e':i<4?'#b4d8d4':gap?'#a2c9c2':i===4?'#4d546d':i===5?'#352c4b':'#6da396','#bddad8'][i===2&&t%2?1:0]
      }
      for(let i=0;i<6;i++)facet([floor(xs[i],z),floor(xs[i+1],z),floor(xs[i+1],z+.46),floor(xs[i],z+.46)],tile(i,j),tile(i+1,j),tile(i+1,j+1),tile(i,j+1))
      // Sweeping turquoise inlaid ribbon flanked by crisp golden brass edge seams
      for(const s of [0,1]){
        const at=(t,r)=>[lo+.13+s*.75+.032*sin(.98*t)+r,.012,21+.46*t]
        for(const [l,h,c] of [[-.012,0,BRASS],[0,.052,TEALD],[.052,.065,GOLD]])facet([at(j,l),at(j,h),at(j+1,h),at(j+1,l)],c)
      }
      // Clean terrazzo mineral chips (trimmed count, crisper readable scale)
      for(let i=0;i<7;i++){
        const x=lo+.21+randomAt(j*33+i)*.59,p=z+.43*randomAt(j*17+i+52),r=.008+.011*randomAt(j*64+i)
        facet([[x,.011,p-r],[x+r,.011,p],[x,.011,p+r]],i%3?'#8eb6b8':'#fff8cf')
      }
      // Dappled warm apricot & swimming aqua light pools cast from the skylight baffles
      const x=lo+.33+.21*sin(j*1.63),c=j%2?'#ffedb8':'#9afef0'
      for(let i=0;i<8;i++){
        const p=t=>[x+.128*sin(t*PI/4),.011,z+.19+.185*cos(t*PI/4)+.05*sin(t*PI/4)]
        facet([[x,.011,z+.19],p(i),p(i+1)],c,'#bad9d7','#bad9d7')
      }
    }
  }
  // Folded striped towel stack on the far bench + framed aqua "← SHOWERS" blade sign with brass hangers & droplet emblem.
  {
    for(let j=0;j<3;j++){
      const y=.536+j*.068
      box(-57.3,Y+y,24.75,.34,.062,.38,IVORY)
      for(let i=0;i<3;i++)box(-57.24-.038*i,Y+y,24.75,.025,.065,.388,[SUN,TEAL,SUN][i])
    }
    // Physical beveled casing, twin brass suspension rods & sculpted water-droplet emblem for "← SHOWERS"
    const sx=-56.736,sy=1.934,sz=21.15
    bx(sx-.86,sx+.86,Y+sy-.195,Y+sy+.195,sz-.032,sz-.004,'#065d68')
    for(const rx of [sx-.62,sx+.62])line([[rx,sy+.195,sz-.018],[rx,3.92,sz-.018]],.014,bronze)
    // Brass border trim around sign face + sculpted glowing droplet icon at left/right end
    line([[sx-.86,sy-.195,sz],[sx+.86,sy-.195,sz],[sx+.86,sy+.195,sz],[sx-.86,sy+.195,sz],[sx-.86,sy-.195,sz]],.016,bronze,[0,0,1])
    jewel(sx-.76,sy-.025,sz+.018,.048,.052,.016,AQUA2,WHITE,7)
    facet([[sx-.8,sy-.01,sz+.022],[sx-.72,sy-.01,sz+.022],[sx-.76,sy+.09,sz+.022]],AQUA2,AQUA2,WHITE)
    sign('←  Showers',sx+.04,Y+sy,sz+.004,1.52,.31,'#087f87',PI,IVORY)
  }
}
