// Settled drips and leaks under the Goo Sluice pipes; the grating walkway stays clear.
import * as T from 'three'
import {L,PI} from './goo-plates.mjs'
import {cos,sin} from '../../core/scene-context.mjs'

export function buildGooDrips({group,std,M,cyl,sph,put,gooM,cube}){
  // ======================================================================================================
  // N14: TRACE GOO DRIP FROM SUSPENDED FIGURE / OVERHEAD LEAKS TO COLLECTORS & DRY ROUTE
  // Every settled residue element sits directly beneath a gravity drip path in theatre.mjs (sluice) or
  // the Nightsilk overhead pipe weep, keeping the amber dry grating walkway (local x -1.775..+1.775,
  // amber guides |x| 1.745..1.935) 100% clean, obvious, and slip-free.
  // ======================================================================================================
  {
    group('goo0')
    const slimeGlossM=std(0x6bd826,{roughness:.08,emissive:0x265c0a,emissiveIntensity:.26,envMapIntensity:1.05})
    const slimeAcidM=std(0xb9f536,{roughness:.06,emissive:0x62a810,emissiveIntensity:.42,envMapIntensity:1.15})
    const slimeDeepM=std(0x1f6e38,{roughness:.09,emissive:0x0b2e16,emissiveIntensity:.18,envMapIntensity:.95})
    const tealEdgeM=std(0x28c7b8,{roughness:.08,emissive:0x10544e,emissiveIntensity:.28,envMapIntensity:1.1})
    const brassLipM=std(0xd49b46,{roughness:.24,metalness:.82,envMapIntensity:1.25})
    const amberDryM=std(0xffc24d,{roughness:.28,emissive:0xc97b18,emissiveIntensity:.28,envMapIntensity:.65})
    const drainIron=0x0c141d

    const coneG=new T.ConeGeometry(1,1,8)
    const ringG=new T.TorusGeometry(1,.16,6,20)
    const ringThinG=new T.TorusGeometry(1,.09,6,24)

    // Settled catchment meniscus puddle + raised rim collar (optional central splash crown for heavy falls).
    const splashPool=(lx,ly,lz,r,matPool,matRim,crown=false)=>{
      const [X,,Z]=L(lx,0,lz)
      M(cyl,matPool,X,ly,Z,r,.016,r)
      M(ringThinG,matRim,X,ly+.009,Z,r*.94,r*.94,r*.42,PI/2)
      if(crown){
        M(ringG,matRim,X,ly+.014,Z,r*.46,r*.46,r*.34,PI/2)
        M(sph,matRim,X,ly+.021,Z,r*.18,r*.11,r*.18)
      }
    }
    // Hanging lip-drip icicle with glossy top cling collar and terminal droplet bead.
    const lipIcicle=(lx,lyTop,lz,len,r,matStem,matTip)=>{
      const [X,,Z]=L(lx,0,lz)
      M(sph,matStem,X,lyTop,Z,r*1.45,r*.72,r*1.45)
      M(coneG,matStem,X,lyTop-len*.5,Z,r,len,r,PI)
      M(sph,matTip,X,lyTop-len,Z,r*.75,r*1.05,r*.75)
    }

    // 1. GLOXNOR (suspended/braced overhead figure, theatre.mjs L606-698) -> WEST GREEN COLLECTOR TANK (y 1.335).
    // Braced left-hand runoff fingers (z 4.53), forearm drip (-3.64, 4.96), jaw/chin/crown drools (z 6.12..6.28),
    // and west flank cascades (-4.37, -4.00 at z 6.19).
    for(const [lx,lz,r,crown] of [
      [-3.57,4.53,.17,false],[-3.26,4.53,.18,false],[-2.94,4.53,.17,false],[-2.63,4.53,.16,false],
      [-3.64,4.96,.24,true],
      [-3.67,6.28,.21,false],[-3.32,6.28,.28,true],[-2.97,6.28,.22,false],[-3.06,6.12,.24,true],
      [-4.37,6.19,.24,false],[-4.00,6.19,.22,false]
    ]) splashPool(lx,1.343,lz,r,slimeGlossM,slimeAcidM,crown)

    // Gloxnor cheek drip (-2.56, 3.45 -> 2.48, 6.21) hits the upper rust/iron tank rail (x -2.51..-2.47, y 1.60/1.48),
    // wraps a glossy rim splash collar, hangs lip icicles inboard into the tank, and pools directly below at y 1.343.
    {
      const [rx,,rz]=L(-2.51,0,6.21)
      M(sph,slimeGlossM,rx,1.628,rz,.095,.055,.15)
      M(sph,slimeAcidM,rx+.02,1.535,rz,.085,.065,.13)
      lipIcicle(-2.57,1.47,6.17,.135,.028,slimeGlossM,slimeAcidM)
      lipIcicle(-2.55,1.48,6.26,.105,.022,slimeGlossM,slimeAcidM)
      splashPool(-2.58,1.343,6.21,.22,slimeGlossM,slimeAcidM,true)
    }

    // 2. OVERHEAD CUT-PIPE LEAK (2.54, 5.12, 5.79) -> RAISED CATCH BASIN (2.54, 3.80, 4.78) -> WEST TANK DUMP (-3.64, 9.42).
    // Brimming glossy meniscus inside the raised catch basin + east-rim (collector-side, x >= 2.92) splash collars & icicles.
    splashPool(2.54,3.848,4.64,.44,slimeGlossM,slimeAcidM,true)
    for(const [ang,len,r] of [[-.28,.19,.03],[.12,.25,.034],[.46,.22,.028],[.68,.33,.036]]){
      const lx=2.54+.655*cos(ang), lz=4.78+.655*sin(ang)
      const [X,,Z]=L(lx,0,lz)
      M(sph,slimeGlossM,X,3.808,Z,.062,.038,.072)
      lipIcicle(lx,3.79,lz,len,r,slimeGlossM,slimeAcidM)
    }
    // Traced basin-rim overflow drip at (3.05, 5.20) clears the z=4.3 crossing plate (ends z 4.75) and lands directly
    // inside the east Nightsilk collector trough (x 2.30..3.60), >1.0 m clear of the dry walkway.
    {
      const [dx,,dz]=L(3.05,0,5.20)
      M(sph,slimeAcidM,dx,2.22,dz,.042,.072,.042)
      splashPool(3.05,.448,5.20,.16,slimeGlossM,slimeAcidM,true)
    }
    // Copper return dump into west green tank (-3.64, 2.66 -> 1.29, 9.42): prominent glossy catchment splash collar.
    splashPool(-3.64,1.344,9.42,.46,slimeGlossM,slimeAcidM,true)
    for(const [dx,dz,r] of [[.44,-.20,.055],[-.38,.32,.048],[.24,.45,.044]]){
      const [X,,Z]=L(-3.64+dx,0,9.42+dz)
      M(sph,slimeAcidM,X,1.348,Z,r,.022,r)
    }

    // 3. WEST TANK RECEDING FALLS (x -2.95), WALL SPOUTS (z 11.5, 13.9, 16.3) & RIB RIM DRIPS (x -2.60).
    // Radii at z 11.9 (0.19) and z 13.6 (0.17) stay cleanly clear of Quiver Glop's plinth (z 12.10..13.42 at x -2.95).
    for(const [lz,r] of [[9.9,.34],[11.9,.19],[13.6,.17],[15.0,.30],[16.15,.28],[17.1,.26]]){
      splashPool(-2.95,1.343,lz,r,slimeGlossM,slimeAcidM,true)
    }
    for(const lz of [11.5,13.9,16.3]){
      splashPool(-2.88,1.343,lz,.26,slimeGlossM,slimeAcidM,true)
      splashPool(-3.28,1.343,lz-.15,.15,slimeGlossM,slimeAcidM,false)
    }
    // Rib edge drips over the west tank top rail (skip z=12.73 directly beside Quiver Glop's plinth & front sign).
    for(const lz of [2.61,7.25,9.98,14.83,16.33,17.68]){
      const [rx,,rz]=L(-2.51,0,lz)
      M(sph,slimeGlossM,rx,1.622,rz,.075,.042,.11)
      M(sph,slimeGlossM,rx+.03,1.505,rz,.065,.045,.095)
      lipIcicle(-2.55,1.46,lz,.13,.024,slimeGlossM,slimeAcidM)
      splashPool(-2.60,1.343,lz,.18,slimeGlossM,slimeAcidM,false)
    }
    // West tank lower copper-pipe weep icicles (x -2.23, y 0.50) & subtle edge-catch droplets tucked into the tank-foot
    // drain slot at x -2.085 (strictly WEST of the brass drain-lip curb x -2.021..-2.069, zero intrusion on dry lane).
    for(const [lz,len] of [[2.65,.15],[4.60,.17],[6.25,.16],[10.05,.14],[15.35,.15]]){
      lipIcicle(-2.23,.505,lz,len,.022,slimeGlossM,slimeAcidM)
      const [ex,,ez]=L(-2.085,0,lz)
      M(cyl,slimeDeepM,ex,.014,ez,.024,.012,.085)
      M(sph,slimeAcidM,ex,.021,ez,.016,.01,.045)
    }

    // 4. EAST OVERHEAD PIPE WEEP (x 3.45) -> NIGHTSILK TROUGH RIM SPLASH COLLARS, LIP ICICLES & RECESSED EAST DRAIN.
    // Splash collars and impact rings are part of the liquid surface above.
    // Recessed east collector drain channel between east rust curb (x 2.075) and Nightsilk plinth (x 2.30), z 2.35..14.55.
    // Stays cleanly south of the sump base (z 14.6) and skips slats under the three crossing plates (z 4.3, 9.9, 13.6).
    {
      const [dx,,dz]=L(2.185,0,8.45)
      put('box',dx,.009,dz,.21,.018,12.2,drainIron)
      for(let z=2.5;z<=14.4;z+=.28){
        if((z>3.8&&z<4.8)||(z>9.4&&z<10.4)||(z>13.1&&z<14.1))continue
        const [gx,,gz]=L(2.185,0,z)
        put('box',gx,.020,gz,.19,.008,.065,0x1c2a41)
      }
    }
    // West trough lip over-spill collars (under crest curls z 6.95, 7.45 and mid-run z 11.4), outer plinth icicles,
    // and settled catchment meniscus puddles inside the recessed east drain gutter (x 2.21, >= 0.14 m east of brass lip).
    for(const [lz,len] of [[6.95,.19],[7.45,.15],[11.4,.17]]){
      const [wx,,wz]=L(2.34,0,lz)
      M(sph,gooM,wx,.452,wz,.07,.034,.115)
      lipIcicle(2.285,.415,lz,len,.021,gooM,tealEdgeM)
      lipIcicle(2.285,.412,lz+.08,len*.72,.016,gooM,gooM)
      splashPool(2.21,.015,lz,.078,gooM,tealEdgeM,false)
    }
    // Settled green edge-catch puddle in the recessed east drain channel near the overhead catch basin (z 5.18).
    splashPool(2.20,.015,5.18,.072,slimeDeepM,slimeAcidM,false)

    // 5. UNMISTAKABLE DRY ROUTE FRAMING: brushed brass drain-lip separators along the outer rust curbs (|x| 2.045)
    // and clean warm-amber dry-edge highlight strips hugging the outer grating edge (|x| 1.755).
    // Full length z 2.05..17.95 on west side; east side stops cleanly before the sump base (z 14.55 outer / 14.95 inner).
    {
      const [wlx,,wlz]=L(-2.045,0,10.0)
      M(cube,brassLipM,wlx,.044,wlz,.048,.024,15.9)
      const [wdx,,wdz]=L(-1.755,0,10.0)
      M(cube,amberDryM,wdx,.041,wdz,.026,.012,15.9)

      const [elx,,elz]=L(2.045,0,8.30)
      M(cube,brassLipM,elx,.044,elz,.048,.024,12.5)
      const [edx,,edz]=L(1.755,0,8.50)
      M(cube,amberDryM,edx,.041,edz,.026,.012,12.9)
    }

    // 6. PASS 2 SLUICE DEPTH (0 extra draw calls — all instanced ctx.put):
    //    - Industrial pipework: bolted brass/iron flanges, valve handwheels, pressure-gauge collars & ceiling lamp halos
    //    - Layered bubbling green goo surface domes with specular lime/chartreuse caps & tank apron porthole polish
    //    - Deeper wet-vs-dry contrast on Nightsilk trough (cyan-teal lip filament, sculpted obsidian wave sheen, weep collars)
    //    - Crisp amber walkway curb framing & painted contact shadows along tank/plinth feet (strictly |x| >= 1.785)
    {
      const putL=(kind,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,lit=false)=>put(kind,...L(x,y,z),w,h,d,c,rx,ry,rz,lit)
      const IRON_D=0x0d151f, IRON_M=0x1e2c3a, BRASS_B=0xf0b23c, BRASS_D=0xb87a2e, COP_HI=0xe86b24
      const VAL_RED=0xd9482e, DIAL_CR=0xf5efd8, LAMP_LO=0xffd95c, LAMP_HI=0xfff0a0
      const AO_SHAD=0x050a0e, AO_CURB=0x060d14, AMBER_HI=0xffcb45, AMBER_SD=0xe07a22

      // 6a. Hero cut-pipe mouth hollow bolted copper-brass flange collar (2.54, 5.12, 5.79) & neck clamp collars
      putL('band',2.54,5.12,5.83,.70,.70,3.4,IRON_D,0,0,0)
      putL('band',2.54,5.12,5.71,.69,.69,2.8,COP_HI,0,0,0)
      putL('band',2.54,5.12,5.70,.61,.61,2.6,COP_HI,0,0,0)
      putL('band',2.54,5.12,5.69,.53,.53,2.2,BRASS_D,0,0,0)
      putL('band',2.54,5.12,5.67,.47,.47,1.8,IRON_D,0,0,0)
      for(let k=0;k<8;k++){
        const a=k*PI/4+PI/8, bx=2.54+.63*cos(a), by=5.12+.63*sin(a)
        putL('box',bx,by,5.70,.16,.16,.11,COP_HI,0,0,a)
        putL('post',bx,by,5.63,.058,.085,.058,BRASS_B,PI/2)
        putL('seed',bx,by,5.585,.030,.030,.016,0xffe89c,0,0,0,true)
      }
      for(const cz2 of [6.19,6.98]){
        putL('band',2.54,5.12,cz2,.68,.68,3.2,IRON_M,0,0,0)
        for(let k=0;k<6;k++){
          const a=k*PI/3
          putL('post',2.54+.72*cos(a),5.12+.72*sin(a),cz2,.032,.055,.032,BRASS_B,0,0,a-PI/2)
        }
      }

      // 6b. Bolted flange collars on foreground arched pipe ribs & overhead side mains + ceiling bulkhead lamp halos
      const ribs=[2.53,7.17,9.9,12.65,14.75,16.25,17.6]
      ribs.forEach((rz,i)=>{
        const r=.365-.018*i, ry=9.17-i*.72
        // Warm luminous ceiling bulkhead lamp core + brass bezel ring
        const lr=.27-i*.018
        putL('post',0,ry-.745,rz,lr,.036,lr,LAMP_HI,0,0,0,true)
        putL('band',0,ry-.728,rz,lr*1.12,lr*1.12,1.15,BRASS_D,PI/2)
        if(i>4)return
        // Bolted brass/iron elbow flanges at upper arch shoulders & lower side bends
        for(const s of [-1,1]){
          putL('band',s*1.27,ry-.39,rz,r+.098,r+.098,1.25,BRASS_D,0,s*.48,0)
          putL('band',s*2.32,4.74,rz,r+.084,r+.084,1.2,IRON_M,PI/2-.35,0,s*.28)
          for(let k=0;k<6;k++){
            const a=k*PI/3, rad=r+.092
            putL('seed',s*2.32+rad*cos(a)*.65,4.74+rad*sin(a)*.5,rz-rad*.72,.028,.028,.028,BRASS_B)
          }
        }
      })
      // Side pendant lamp luminous cores + overhead main pipe flange bolt studs
      for(const s of [-1,1]){
        for(let z=s<0?8:3;z<18;z+=2.5){
          putL('post',s*3.86,3.505,z,.27,.028,.27,LAMP_LO,0,0,0,true)
          putL('band',s*3.86,3.525,z,.35,.35,1.1,BRASS_D,PI/2)
        }
        for(const mx of [3.45,4.43]){
          for(const mz of [2.57,6.17,10.17,13.57]){
            putL('band',s*mx,4.68,mz,.475,.475,1.15,BRASS_D,0,0,0)
            for(let k=0;k<6;k++){
              const a=k*PI/3
              putL('seed',s*mx+.47*cos(a),4.68+.47*sin(a),mz-.065,.026,.026,.026,BRASS_B)
            }
          }
        }
      }

      // 6c. Industrial valve handwheels (instanced torus + 3 crossed spokes + brass hub) & brass pressure-gauge collars
      const valveWheel=(vx,vy,vz,r,facing,col=VAL_RED)=>{
        // facing: 'z' faces south, 'x' faces aisle east/west
        const ry=facing==='x'?PI/2:0
        putL('band',vx,vy,vz,r,r,1.55,col,0,ry,0)
        putL('post',vx,vy,vz,r*.24,.09,r*.24,BRASS_B,facing==='z'?PI/2:0,0,facing==='x'?PI/2:0)
        for(let k=0;k<3;k++){
          const a=k*PI/3
          if(facing==='z') putL('post',vx,vy,vz,.022,r*1.92,.022,IRON_M,0,0,a)
          else putL('post',vx,vy,vz,.022,r*1.92,.022,IRON_M,a,0,0)
        }
        // Mounting stem back into pipe
        if(facing==='z') putL('post',vx,vy,vz+.11,.045,.20,.045,IRON_D,PI/2)
        else putL('post',vx+(vx>0?.11:-.11),vy,vz,.045,.20,.045,IRON_D,0,0,PI/2)
      }
      const gaugeCollar=(gx,gy,gz,r,facing)=>{
        const ry=facing==='x'?PI/2:0
        const rxC=facing==='z'?PI/2:0, rzC=facing==='x'?PI/2:0
        const dn=facing==='z'?[0,0,-.042]:[gx>0?-.042:.042,0,0]
        putL('post',gx,gy,gz,r*1.12,.068,r*1.12,IRON_D,rxC,0,rzC)
        putL('band',gx+dn[0]*.7,gy,gz+dn[2]*.7,r*1.06,r*1.06,1.3,BRASS_B,0,ry,0)
        putL('post',gx+dn[0],gy,gz+dn[2],r*.90,.018,r*.90,DIAL_CR,rxC,0,rzC,true)
        // Red needle + brass center pin
        putL('box',gx+dn[0]*1.28,gy+r*.22,gz+dn[2]*1.28,facing==='z'?.018:.012,r*.66,facing==='x'?.018:.012,0xd82820,0,0,facing==='z'?-.55:0,true)
        putL('seed',gx+dn[0]*1.32,gy,gz+dn[2]*1.32,.022,.022,.022,BRASS_B)
      }
      // 5 hero valves: cut-pipe neck, copper return pipe, east & west mains, west tank lower feed manifold (all clear of dry lane)
      valveWheel(1.88,5.12,6.45,.26,'x',VAL_RED)
      valveWheel(2.14,3.76,7.45,.24,'x',COP_HI)
      valveWheel(3.04,4.48,4.35,.26,'x',VAL_RED)
      valveWheel(-3.04,4.48,8.45,.25,'x',COP_HI)
      valveWheel(-2.14,.61,3.22,.135,'x',VAL_RED)
      // 5 brass pressure gauges: cut-pipe collar, east main, copper return elbow, and 2 west tank stanchions (clear of Quiver Glop)
      gaugeCollar(3.22,5.38,6.18,.18,'z')
      gaugeCollar(3.45,4.16,3.45,.17,'z')
      gaugeCollar(1.65,4.02,8.92,.16,'z')
      gaugeCollar(-2.34,1.32,4.19,.13,'x')
      gaugeCollar(-2.34,1.32,8.07,.13,'x')

      // 6d. West green tank: layered bubbling goo surface domes with specular lime/chartreuse caps & tank apron portholes
      // Top liquid surface bubbles (y 1.338), strictly skipping Quiver Glop plinth footprint (z 11.95..13.60)
      for(let i=0;i<34;i++){
        const bz=2.45+i*.445
        if(bz>11.95&&bz<13.60)continue
        const bx=-2.48-.88*((Math.sin(i*2.37)+1)*.5)
        const br=.105+.155*(Math.sin(i*4.13)**2)*(bz<10.5?1.12:.85)
        const bh=br*(.78+.22*(i%3)/2)
        // Base emerald meniscus collar -> buoyant glowing dome -> offset cream-lime specular highlight cap
        putL('band',bx,1.344,bz,br*1.04,br*1.04,.85,0x2f9418,PI/2)
        putL('dome',bx,1.338,bz,br,bh,br,i%3?0x9ef51c:0xc8ff2c,0,0,0,true)
        putL('seed',bx+br*.30,1.338+bh*.68,bz-br*.26,br*.34,br*.14,br*.24,0xfbffae,0,.35,-.45,true)
      }
      // Foreground bay glass-behind bubbles + stanchion copper-orange corner bolts + glowing lower apron porthole frames
      for(let i=0;i<=8;i++){
        const rz=2.25+1.94*i
        // Bold orange-copper corner rivet bolts at top & knee of each angled tank stanchion (echoing 02.png struts)
        putL('post',-2.44,1.56,rz,.068,.06,.068,COP_HI,0,0,PI/2)
        putL('seed',-2.405,1.56,rz,.036,.036,.036,0xffc966,0,0,0,true)
        putL('post',-2.165,.57,rz,.062,.06,.062,COP_HI,0,0,PI/2)
        putL('seed',-2.132,.57,rz,.034,.034,.034,0xffc966,0,0,0,true)
        if(i===8)continue
        // Lower tank apron beveled copper-orange porthole lamp bezel & bright glowing warm-gold core
        const lz=rz+.90
        putL('box',-2.086,.34,lz,.032,.36,.44,0xc85528)
        putL('box',-2.074,.34,lz,.024,.30,.38,IRON_D)
        putL('seed',-2.068,.34,lz,.028,.135,.27,0xffe46e,0,0,0,true)
        putL('box',-2.050,.34,lz,.024,.31,.034,IRON_D)
        // Larger translucent-look lime domes visible behind the front tank window (skip Quiver Glop sign zone z 12.15..13.35)
        for(let j=0;j<3;j++){
          const tz=rz+.38+j*.56
          if(tz>12.15&&tz<13.35)continue
          const r=(i<4?.16:.12)+.065*(Math.sin(i*3.1+j*2.2)**2)
          const h=.78+.28*(Math.sin(i*1.7+j*2.9)**2)
          putL('dome',-2.25,h,tz,r*.88,r*.44,r*.88,0x49b814,0,0,-PI/2)
          putL('dome',-2.235,h+.01,tz,r*.80,r*.41,r*.80,j%2?0xb8f81e:0x8ee616,0,0,-PI/2,true)
          putL('seed',-2.165,h+r*.36,tz-r*.22,.022,r*.24,r*.30,0xfcffb6,0,0,0,true)
        }
      }

      // 6e. Nightsilk trough wet-vs-dry contrast: electric cyan-teal specular lip filament, sculpted obsidian wave sheen & weep collars
      for(const [z0,z1] of [[2.32,3.82],[4.78,9.42],[10.38,13.12],[14.08,15.20]]){
        putL('box',2.348,.456,(z0+z1)/2,.018,.012,z1-z0,0x3feae0,0,0,0,true)
        putL('box',3.552,.454,(z0+z1)/2,.014,.010,z1-z0,0x278a8c,0,0,0,true)
      }

      // 6f. Deepened dry amber grating walkway framing & painted tank/plinth contact shadows (STRICTLY |x| >= 1.785, zero encroachment on |x| < 1.775)
      // Recessed dark-navy curb shadow channels under/between the amber dash blocks
      putL('box',-1.86,.0365,10.0,.145,.006,15.9,AO_CURB)
      putL('box',1.86,.0365,8.50,.145,.006,12.9,AO_CURB)
      // Dark seam grooves separating amber rail from N14 brass drain-lip rails (|x| = 1.985)
      putL('box',-1.985,.037,10.0,.040,.008,15.9,AO_SHAD)
      putL('box',1.985,.037,8.30,.040,.008,12.5,AO_SHAD)
      // Luminous warm-amber top specular caps & orange chamfer edges on every curb dash block (west i=0..19, east i=0..15)
      for(let i=0;i<20;i++){
        const dz=2.45+i*.79
        putL('box',-1.84,.052,dz,.088,.005,.36,AMBER_HI,0,0,0,true)
        putL('box',-1.895,.044,dz,.018,.014,.37,AMBER_SD)
        if(dz<=14.4){
          putL('box',1.84,.052,dz,.088,.005,.36,AMBER_HI,0,0,0,true)
          putL('box',1.895,.044,dz,.018,.014,.37,AMBER_SD)
        }
      }
      // Bolted brass rivets along both N14 brass drain-lip rails (|x| = 2.045)
      for(let z=2.35;z<=17.65;z+=1.2){
        putL('post',-2.045,.058,z,.018,.010,.018,BRASS_B)
        if(z<=14.35) putL('post',2.045,.058,z,.018,.010,.018,BRASS_B)
      }
      // Painted ambient-occlusion contact shadow strips strictly OUTSIDE brass drain-lips (|x| > 2.07)
      // West tank foot contact shadow + subtle wet-emerald edge sheen tucked west of the -2.045 brass drain-lip
      putL('box',-2.115,.006,10.0,.090,.008,15.9,AO_SHAD)
      for(let i=0;i<8;i++){
        const sz=2.65+i*1.94
        putL('box',-2.095,.012,sz,.022,.006,.48,0x217a36)
      }
      // East Nightsilk plinth foot contact shadow + round sump base contact shadow ring (all x >= 2.03)
      putL('box',2.275,.006,8.40,.060,.008,12.3,AO_SHAD)
      putL('post',2.93,.005,16.3,.90,.008,.90,AO_SHAD)
    }
  }
}
