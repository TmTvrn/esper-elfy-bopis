// Black Lagoon tin, Blue Basin, foam blaster and Gunkworks displays around the Goo Sluice.
import * as T from 'three'
import {PI,plateMat,rng,imgMat,tinLid,basinHead,basinFront,fBadge,gunkHead,gunkWord,gunkStrip} from './goo-plates.mjs'
import {sin,cos,ctx,V} from '../../core/scene-context.mjs'
import {turnY} from '../../core/quaternions.mjs'
import blackLagoonUrl from '../../../assets/logos/black-lagoon-goo.png?inline'
import blueBasinBackUrl from '../../../assets/logos/blue-basin-backplate.png?inline'
import gunkPortholeUrl from '../../../assets/logos/gunkworks-porthole.png?inline'

export function buildGooProductDisplays({group,put,G,env,std,cube,gooM,sph,chromeM,ooze,M,glint,CHROME,dome}){
  // ======================================================================================================
  // goo2 seat, Products #158-176 (new verdicts). Rough blocking, same 'goo0' group.
  //   #158-159 Black Lagoon tin (look kept, radio retired): entrance pocket of the Sluice, beside the Nightsilk header.
  //   #160 Blue Basin: Agate Lagoon (S7), east side, beside the S7/I island (home of its stock).
  //   #169-170 Foam blaster (F badge only): exit pocket on the Sluice east wall.
  //   #171-174 Gunkworks: west outfall room of the Sluice, facing the Mondomold island (art-curio.mjs).
  //   #175-176 Mondomold spiral press retired (removed in art-curio.mjs).
  // ======================================================================================================
  {
    group('goo0')
    
    const qz=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a)
    const qx=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a)
    // frame(cx,fy,cz,th): local u runs along (-sin th, cos th), local v runs out of the front along (cos th, sin th), h is up.
    function frame(cx,fy,cz,th,k=1){            // k scales the whole local space (positions and sizes)
      const ry=th+PI/2,tx=-sin(th),tz=cos(th),nx=cos(th),nz=sin(th)
      const at=(u,h,v)=>[cx+(u*tx+v*nx)*k,fy+h*k,cz+(u*tz+v*nz)*k]
      const part=(kd,u,h,v,w,hh,d,c,roll=0,tilt=0,lit=false)=>{
        const [X,Y,Z]=at(u,h,v)
        if(!roll&&!tilt)put(kd,X,Y,Z,w*k,hh*k,d*k,c,0,ry,0,lit)
        else put(kd,X,Y,Z,w*k,hh*k,d*k,c,turnY(ry).multiply(qz(roll)).multiply(qx(tilt)),0,0,lit)
      }
      const box=(u,h,v,w,hh,d,c,roll=0,lit=false)=>part('box',u,h,v,w,hh,d,c,roll,0,lit)
      const ball=(u,h,v,w,hh,d,c,lit=false,kind='seed',roll=0)=>part(kind,u,h,v,w,hh,d,c,roll,0,lit)
      const disc=(u,h,v,r,t,c,lit=false)=>part('post',u,h,v,r,t,r,c,0,PI/2,lit)            // round plate facing out of the front
      const col=(u,h0,v,r,len,c,lit=false)=>part('post',u,h0+len/2,v,r,len,r,c,0,0,lit)      // upright cylinder, h0 is its foot
      const tube=(pts,r,c)=>ctx.tube(pts.map(p=>at(...p)),r*k,c,false,true)
      // a flat canvas plate; flip faces the back of the frame
      const plate=(key,cw,ch,draw,u,h,v,w,hh,flip=false)=>{
        const [X,Y,Z]=at(u,h,v),o=new T.Mesh(new T.PlaneGeometry(w*k,hh*k),plateMat(key,cw,ch,draw))
        o.position.copy(V(X,Y,Z));o.rotation.y=ry+(flip?PI:0);G.add(o);return o
      }
      // a glossy mesh in frame coordinates; ql is an optional local rotation
      const mesh=(geo,mat,u,h,v,sx,sy,sz,ql)=>{
        const [X,Y,Z]=at(u,h,v),m=new T.Mesh(geo,mat);m.position.copy(V(X,Y,Z));m.scale.set(sx*k,sy*k,sz*k)
        m.quaternion.copy(turnY(ry));if(ql)m.quaternion.multiply(ql);G.add(m);return m
      }
      return {at,part,box,ball,disc,col,tube,plate,mesh,ry,k}
    }
    const torusG=new T.TorusGeometry(1,.06,10,40)
    const flatQ=qx(PI/2)                                                              // lies a torus flat (axis up)
    const domeM=new T.MeshStandardMaterial({color:0xe8f6fa,transparent:true,opacity:.16,roughness:.04,envMap:env,envMapIntensity:1.3,depthWrite:false,side:T.DoubleSide})
    const coverM=new T.MeshStandardMaterial({color:0xcfe8ff,transparent:true,opacity:.1,roughness:.1,envMap:env,envMapIntensity:.25,depthWrite:false})
    const lidM=std(0xaab3bd,{roughness:.25,metalness:.9,envMapIntensity:1.1})
    const rr=rng(158)

    // ====================================================================================================
    // #158-159 BLACK LAGOON / NIGHTSILK specimen case (N21). Keep the #158 logo LOOK, retire the radio treatment (#159).
    // Collectible hinged glass specimen case on the same plinth footprint (1.24 m collector clearance to the trough curb
    // at x -30.4 preserved): riveted gunmetal base, front hinged latches, rear hinges, clear glass walls & lid, living
    // black goo with aware teal-iris eye swirl, reaching tendril, teal constellation nodes & floor uplights, plus framed N21 plaque.
    // ====================================================================================================
    {
      const f=frame(-28.7,0,19.78,PI,1.15)       // front faces west, toward the entrance; u runs south; 1.15 scale
      const kk=f.k
      f.box(0,.3,0,.8,.6,.8,'#0b1118')
      f.box(0,.62,0,.86,.04,.86,'#8fa2ad')
      f.box(0,.075,.402,.62,.03,.01,'#2fd0c0',0,true)                                  // teal edge, same as the Nightsilk curb
      ctx.sign('NIGHTSILK TIN',-29.173,.33*kk,19.78,.62*kk,.17*kk,'#05070c',-PI/2,'#dff7f5')
      // Collectible hinged specimen case: riveted gunmetal base tray, corner posts, top hinged collar, front clasps & rear hinges
      const GUN='#1b222a', GUN2='#2d3742', BRASS='#b08d57'
      f.box(0,.71,0,.68,.14,.56,GUN)                                                   // heavy gunmetal base
      f.box(0,.775,0,.7,.02,.58,GUN2)                                                  // lower glass gasket rim
      for(const su of [-1,1])for(const sv of [-1,1]){
        f.box(su*.32,.96,sv*.26,.04,.38,.04,GUN2)                                      // four corner pillars
        f.ball(su*.33,.67,sv*.27,.014,.014,.014,BRASS)                                 // brass corner rivets
        f.ball(su*.33,1.13,sv*.27,.014,.014,.014,BRASS)
      }
      for(let i=0;i<3;i++)for(const su of [-1,1])f.box(su*.342,.69+i*.022,0,.01,.01,.16,'#090d12') // side vent louvers
      // top hinged lid collar, two front hinged metallic latches (+v) and two rear hinges (-v)
      for(const sv of [-1,1])f.box(0,1.14,sv*.26,.7,.045,.045,GUN2)
      for(const su of [-1,1])f.box(su*.32,1.14,0,.045,.045,.56,GUN2)
      for(const su of [-.17,.17]){
        f.box(su,1.12,.286,.065,.11,.028,'#495564')                                    // front hinged clasp body
        f.box(su,1.08,.296,.042,.04,.018,BRASS)                                        // brass latch tab
        f.box(su,1.145,-.282,.075,.04,.032,'#495564')                                  // rear hinge knuckle
      }
      // Living black goo inside the glass case: glossy poured volume, undulating wave crests & wall drips
      f.mesh(cube,gooM,0,.86,0,.6,.14,.48)
      f.mesh(sph,gooM,0,.86,0,.28,.12,.22)
      f.mesh(sph,gooM,-.16,.88,.08,.14,.08,.12)
      f.mesh(sph,gooM,.17,.87,-.09,.13,.075,.11)
      for(const [du,dh,dv,r] of [[-.22,.89,.2,.055],[.14,.9,.2,.05],[0,.87,.21,.065],[-.08,.91,-.18,.055]]){
        f.mesh(sph,gooM,du,dh,dv,r,r*.85,r*.65)
      }
      // Aware teal-iris chrome eye swirl on the crown + reaching tendril toward the front glass
      f.mesh(torusG,chromeM,0,.968,0,.095,.095,.095,flatQ)
      f.part('band',0,.972,0,.11,.11,.11,'#35e8d4',0,PI/2,true)
      f.mesh(sph,chromeM,0,.968,0,.038,.018,.038)
      for(const [r,a0,arc] of [[.155,.2,2.4],[.155,PI+.2,2.4],[.22,1.6,2.0]])
        f.mesh(new T.TorusGeometry(r,.013,6,28,arc),chromeM,0,.94-.035*(r-.155),0,1,1,1,flatQ.clone().multiply(qz(a0)))
      put('seed',...f.at(.015,.98,.02),.014*kk,.008*kk,.014*kk,'#ffffff',0,0,0,true)   // pupil catchlight
      {
        ooze([[.1,.86,.1],[.15,.94,.16],[.18,1.01,.21],[.19,1.05,.245]].map(p=>f.at(...p)),.045*kk,.02*kk,gooM,18)
        const [X,Y,Z]=f.at(.19,1.055,.252);M(sph,gooM,X,Y,Z,.028*kk,.035*kk,.028*kk)
      }
      // Subtle teal constellation nodes + fine glowing filaments & 4 cyan under-glow uplights inside the living goo
      const nodes=[[-.2,.85,.235],[-.11,.9,.238],[-.02,.86,.236],[.08,.91,.237],[.18,.87,.235],[.12,.83,.236],[-.14,.83,.236]]
      for(const [u,h,v] of nodes)put('seed',...f.at(u,h,v),.011*kk,.011*kk,.011*kk,'#4ef5e2',0,0,0,true)
      for(const [a,b] of [[0,1],[1,2],[2,3],[3,4],[2,5],[1,6]]){
        ctx.tube([f.at(...nodes[a]),f.at(...nodes[b])],.0035*kk,'#2ed8c8',true,false)
      }
      for(const [u,v] of [[-.2,-.15],[.2,-.15],[-.2,.15],[.2,.15]])put('seed',...f.at(u,.788,v),.022*kk,.008*kk,.022*kk,'#46f2de',0,0,0,true)
      glint(...f.at(-.1,.955,-.12),.11*kk,.012*kk,.02*kk,CHROME,0,.3)
      // Clear glass case walls & clear top lid
      for(const sv of [-1,1])f.mesh(cube,domeM,0,.96,sv*.262,.62,.35,.012)
      for(const su of [-1,1])f.mesh(cube,domeM,su*.32,.96,0,.012,.35,.5)
      f.mesh(cube,domeM,0,1.142,0,.62,.012,.5)
      // Framed N21 collectible key-art plaque & #158 slip-cover disc on the east wall behind the case
      {
        const x=-28.225,z=19.78
        put('box',x+.022,1.42,z,.024,.52,.76,'#111820')
        const art=new T.Mesh(new T.PlaneGeometry(.72,.48),imgMat(blackLagoonUrl,T.DoubleSide))
        art.position.copy(V(x,1.42,z));art.rotation.y=-PI/2;G.add(art)
        const y=2.28
        put('post',x+.035,y,z,.57,.05,.57,'#0b0e13',0,0,PI/2)
        const lid=new T.Mesh(new T.CircleGeometry(.54,56),plateMat('tinlid',1024,1024,tinLid))
        lid.position.copy(V(x,y,z));lid.rotation.y=-PI/2;G.add(lid)
        const rim=new T.Mesh(new T.TorusGeometry(.56,.024,8,56),chromeM);rim.position.copy(V(x-.005,y,z));rim.rotation.y=-PI/2;G.add(rim)
      }
    }

    // ====================================================================================================
    // #160 BLUE BASIN pocket tide puzzle: keep the pack, minor refinement. A hero box on a plinth on the east side of Agate Lagoon
    // (S7), by the S7/I island that holds its stock. Plan: x -27.53..-26.6, z 47.95..49.65, back to the east wall.
    // Refinements: N55 blue-basin-backplate art under the physical 3D stepped walls & orange token, clear cover, tide gauge.
    // ====================================================================================================
    {
      const f=frame(-27.05,0,48.8,PI)           // front faces west; u runs south
      const NAVY='#1d3a6b',CREAM='#e8dfc8',ORANGE='#e8622c',WATER='#1aa8e0'
      f.box(0,.28,0,1.7,.56,.95,'#16315a')
      f.box(0,.575,0,1.74,.04,.99,'#e7dfcb')
      f.box(0,1.62,-.43,1.7,2.1,.06,'#10264a')                                        // backboard, h .57..2.67
      f.plate('bbhead',1700,430,basinHead,0,2.2,-.395,1.55,.39)
      // the box: opening 1.22 x .58 centred at h 1.26; the bottom panel carries the printed lettering and tilt icon
      const BV=-.33
      f.box(0,.7775,BV,1.5,.385,.1,NAVY);f.plate('bbfront',1500,385,basinFront,0,.7775,BV+.052,1.5,.385)   // box front, h .585..1.585
      f.box(0,1.5675,BV,1.5,.035,.1,NAVY)
      f.box(-.68,1.26,BV,.14,.58,.1,NAVY);f.box(.68,1.26,BV,.14,.58,.1,NAVY)
      f.box(0,1.26,BV-.04,1.22,.58,.02,'#060b16')                                     // the dark cut-out behind the window
      // cream stadium frame, water floor, and N55 caustic backplate mapped cleanly inside the stadium cavity under the 3D channels/token
      const FV=BV+.012
      f.box(0,1.26,FV,.62,.5,.03,CREAM);for(const s of [-1,1])f.disc(s*.31,1.26,FV,.25,.03,CREAM)
      f.box(0,1.26,FV+.014,.62,.4,.02,WATER);for(const s of [-1,1])f.disc(s*.31,1.26,FV+.014,.2,.02,WATER)
      {
        const st=new T.Shape()
        st.absarc(.31,0,.198,-PI/2,PI/2,false)
        st.absarc(-.31,0,.198,PI/2,PI*1.5,false)
        st.closePath()
        const sg=new T.ShapeGeometry(st,24)
        const pos=sg.attributes.position, uv=sg.attributes.uv
        for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)+.508)/1.016,(pos.getY(i)+.198)/.396)
        uv.needsUpdate=true
        f.mesh(sg,imgMat(blueBasinBackUrl,T.DoubleSide),0,1.26,FV+.026,1,1,1)
      }
      // stepped walls: [u, hangs from top or stands on the bottom, length, step side]
      for(const [u,from,len,side] of [[-.2,'top',.2,1],[.02,'bot',.22,-1],[.22,'top',.2,1],[.24,'bot',.12,-1],[-.4,'bot',.14,1]]){
        const hTop=1.26+.2,hBot=1.26-.2,top=from==='top'
        f.box(u,top?hTop-len/2:hBot+len/2,FV+.04,.034,len,.06,CREAM)
        const end=top?hTop-len:hBot+len
        for(let k=0;k<3;k++)f.box(u+side*(k+1)*.026,end+(top?1:-1)*(k*.03+.015),FV+.04,.022,.03,.06,CREAM)
      }
      // left ramp (pale, ridged) and the right goal pocket with its white diamond
      f.box(-.46,1.26,FV+.016,.2,.38,.02,'#d5dcd8');for(let k=0;k<4;k++)f.box(-.54+k*.05,1.26,FV+.03,.012,.36,.012,CREAM)
      f.box(.46,1.26,FV+.016,.2,.38,.02,'#dfe3df');f.box(.47,1.26,FV+.03,.07,.07,.012,'#f7f4ea',PI/4);f.box(.47,1.26,FV+.036,.04,.04,.01,'#97a4a8',PI/4)
      // orange corner tiles outside the frame, and the token in the water (stronger than in the print)
      for(const h of [1.26+.23,1.26-.23])f.box(-.57,h,FV+.03,.07,.07,.025,ORANGE,PI/4)
      f.box(-.04,1.31,FV+.05,.075,.075,.03,'#f5f1e4',PI/4);f.box(-.04,1.31,FV+.062,.055,.055,.03,ORANGE,PI/4)
      // tide gauge: tick marks along the top of the frame, longer every fifth
      for(let k=-8;k<=8;k++)f.box(k*.06,1.26+.262,FV+.02,.006,k%5?.016:.03,.008,'#1d3a6b')
      f.mesh(cube,coverM,0,1.26,FV+.07,1.2,.58,.006)                                   // clear cover
      for(const s of [-1,1])f.box(s*.7,.62,.05,.06,.1,.5,'#16315a')                  // easel feet
    }

    // ====================================================================================================
    // #169-170 FOAM BLASTER. A toy foam blaster in the Goo Sluice exit pocket on the east wall. The visual reference is the rising foam
    // from #169: a thin stream that puffs and swells up a steel channel. Only the F badge is cropped from #170 (redrawn; the wordmark,
    // the sprayer scene, the web page and the person are set aside). Plan: plinth x -28.98..-28.18, z 38.75..39.55; foam to y 2.15.
    // ====================================================================================================
    {
      const f=frame(-28.58,0,39.15,PI)          // front faces west
      const STEEL='#8d98a4',OR='#ff6a1a',FOAM='#f6e7a0',FOAM2='#fff3c0'
      f.box(0,.25,0,.8,.5,.8,'#2a323c');f.box(0,.52,0,.84,.04,.84,'#8e99a5')
      f.box(0,.3,.402,.7,.06,.01,OR)
      ctx.sign('FOAM BLASTER',-28.99,.2,39.15,.62,.16,'#10151c',-PI/2,'#ff9a50')
      // the gun lies along the front-back axis with its nozzle turned up under the channel
      f.box(0,.72,.02,.24,.26,.5,STEEL);f.box(0,.86,.02,.12,.03,.46,OR)
      f.part('box',0,.58,.17,.1,.26,.1,OR,0,.35)
      f.box(0,.77,.3,.12,.12,.12,'#3b4652')
      f.col(0,.8,-.22,.055,.17,'#3b4652')
      f.box(0,.97,-.22,.2,.07,.2,OR);put('seed',...f.at(0,1.01,-.22),.04,.015,.04,'#ffb060',0,0,0,true)
      f.tube([[0,.72,.28],[.18,.68,.4],[.32,.56,.36],[.34,.53,.2]],.025,'#1c232b')   // feed hose
      // the channel: steel back plate, two rails with lips, a top cap
      f.box(0,1.58,-.36,.5,1.24,.03,'#7f8a96')
      for(const s of [-1,1]){f.box(s*.24,1.58,-.22,.045,1.24,.3,'#98a3ae');f.box(s*.215,1.58,-.07,.05,1.24,.025,'#aab4bf')}
      f.box(0,2.2,-.22,.56,.04,.34,'#98a3ae');f.box(0,2.235,-.22,.4,.03,.2,OR)
      // the foam: a thin stream from the nozzle, then lumps that swell and fold as they rise
      const fr=rng(169)
      for(let k=0;k<7;k++)f.ball(0,1.02+k*.045,-.22,.014+.002*k,.03,.014+.002*k,FOAM)
      for(let k=0;k<34;k++){
        const t=k/33,h=1.3+t*.76,r=.03+.155*Math.pow(t,.7),u=.05*sin(k*1.9)*t
        f.ball(u,h,-.22+.01*sin(k),r,r*.9,r*.75,k%3?FOAM:FOAM2)
        if(k%2)f.ball(u+(fr()-.5)*.2*t,h+(fr()-.5)*.1,-.22+(fr()-.5)*.06,r*.62,r*.58,r*.5,FOAM2)
      }
      for(let i=0;i<16;i++){const a=fr()*PI*2,d=.12+.28*fr(),r=.025+.03*fr();f.ball(cos(a)*d*.9,.54+r,sin(a)*d*.9,r,r,r,i%2?FOAM:FOAM2)}   // spilled beads
      // the badge on the east wall, above the column
      const bd=new T.Mesh(new T.PlaneGeometry(.66,.78),plateMat('fbadge',512,600,fBadge));bd.position.copy(V(-28.19,2.78,39.15));bd.rotation.y=-PI/2;G.add(bd)
    }

    // ====================================================================================================
    // #171-174 GUNKWORKS. Keep the little gunk creature (#171), redesign its packaging, refine the logo (#173); #172 retired, #174 is a
    // reference only. New pack: a purple lab crate with a bubble window (N56 porthole art inside metallic bezel), a hazard-stripe band,
    // a carry handle and the refined logo. The creature stands beside it at 1.3 scale, piped to a lime beaker. West outfall room:
    // bench x -36.5..-35.0, z 36.85..39.35, the front faces west (towards Mondomold, 1.24 m aisle); two-faced logo header on back.
    // ====================================================================================================
    {
      const f=frame(-34.5,0,38.45,PI)           // front faces west; u runs south. Stands 2.3 m from Mondomold: people walk in past the sluice and read both fronts
      const LIME='#8cf01f',PURP='#3b1d6e'
      f.box(0,.38,0,2.5,.76,1.4,'#2f1a55');f.box(0,.78,0,2.54,.04,1.44,'#5b3596')
      f.box(0,.7,.722,2.5,.05,.02,'#9bff2a',0,true)
      f.box(0,1.76,-.74,2.5,2.0,.06,'#1c0f33')                                       // back panel, h .76..2.76
      f.plate('gunkhead',1600,660,gunkHead,0,2.14,-.705,2.1,.87)
      f.plate('gunkhead',1600,660,gunkHead,0,2.14,-.775,2.1,.87,true)
      f.tube([[-1.2,2.7,-.7],[-.4,2.74,-.7],[.4,2.74,-.7],[1.2,2.7,-.7]],.045,'#ff7a1a')
      for(const s of [-1,1]){f.disc(s*1.12,2.3,-.7,.11,.03,'#d8d2b0');f.disc(s*1.12,2.3,-.68,.12,.02,'#6b7480')}
      // the crate: purple body, steel studs, hazard band, N56 circular porthole window, logo band, handle
      const CV=0,CU=-.45
      f.box(CU,1.21,CV,1.0,.86,.6,PURP);f.box(CU,1.67,CV,1.04,.06,.64,'#2a1450')
      for(const su of [-1,1])for(const sh of [.82,1.6])f.box(CU+su*.5,sh,CV+.3,.07,.07,.07,'#9aa5b0')
      for(let k=0;k<14;k++)f.box(CU-.455+k*.07,.86,CV+.303,.035,.07,.01,k%2?'#ff7a1a':'#150a22')
      f.plate('gunkword',1600,440,gunkWord,CU,1.5,CV+.304,.94,.26)
      f.plate('gunkstrip',1000,150,gunkStrip,CU,.96,CV+.304,.7,.1)
      f.disc(CU,1.14,CV+.304,.225,.012,'#150a22')
      // N56 sleepy-alien porthole vignette recessed inside the physical metallic bezel & clear bubble glass dome
      f.mesh(new T.CircleGeometry(.202,48),imgMat(gunkPortholeUrl,T.DoubleSide),CU,1.14,CV+.315,1,1,1)
      f.mesh(dome,domeM,CU,1.14,CV+.316,.208,.208,.14,qx(PI/2))
      f.mesh(torusG,lidM,CU,1.14,CV+.317,.216,.216,.216)
      for(let k=0;k<8;k++){
        const a=k*PI/4
        f.ball(CU+cos(a)*.216,1.14+sin(a)*.216,CV+.326,.012,.012,.01,'#c8d2dc')       // metallic porthole bezel bolts
      }
      f.tube([[CU-.45,1.71,0],[CU-.38,1.84,0],[CU-.2,1.9,0],[CU-.02,1.84,0],[CU+.05,1.71,0]],.034,'#ff7a1a')
      for(const [du,len] of [[-.47,.1],[.46,.13]])f.ball(CU+du,1.62-len*.7,CV+.31,.03,len,.025,LIME)
      // the gunk creature (#171 kept): an alien blob, olive and mottled with a pink belly, teal crown plates, sleepy eyes, tongue out
      const creature=(u,h0,v,s)=>{
        const B=(du,dh,dv,w,hh,d,c,lit=false)=>f.ball(u+du*s,h0+dh*s,v+dv*s,w*s,hh*s,d*s,c,lit)
        B(0,.24,0,.3,.24,.27,'#c7ad45');B(0,.19,.12,.25,.19,.17,'#ee8c93')
        for(const [du,dv,r] of [[-.1,0,.09],[.1,.02,.09],[0,.07,.08],[0,-.08,.09],[-.17,-.04,.065],[.17,-.03,.065]])B(du,.45,dv,r,r*.5,r,'#57c8a8')
        B(-.29,.3,0,.07,.07,.07,'#57c8a8');B(.29,.3,0,.07,.07,.07,'#57c8a8')
        for(const sd of [-1,1]){
          B(sd*.15,.2,.2,.095,.085,.08,'#f2959d')
          B(sd*.1,.33,.225,.052,.052,.03,'#e9efc0');B(sd*.1,.332,.248,.012,.04,.01,'#2a1830')
          B(sd*.1,.362,.232,.06,.03,.04,'#a08e32')
          B(sd*.15,.04,.12,.065,.04,.07,'#e98a90');B(sd*.15,.04,-.1,.065,.04,.07,'#e98a90')
        }
        for(let k=-3;k<=3;k++)B(k*.03,.14+.016*(k*k/9),.3,.019,.014,.012,'#5a1c34')
        B(.03,.11,.31,.032,.012,.05,'#ff6f9a');B(.03,.108,.36,.026,.014,.026,'#ff6f9a')
        for(const [du,dh,dv] of [[-.2,.3,.1],[.18,.32,.08],[-.1,.38,-.1],[.1,.15,-.2],[-.22,.18,-.1],[.2,.2,-.12],[0,.36,.12],[-.05,.1,-.25]])B(du,dh,dv,.028,.016,.028,'#9c8a30')
        B(.29,.22,0,.045,.04,.04,'#8d98a4')                                              // side port
      }
      creature(.5,.8,0,1.3)
      // piped to a lime beaker with a purple spatula
      f.tube([[.9,1.08,0],[1.0,1.12,0],[1.06,1.1,0],[1.06,1.0,0]],.03,'#cfe8e8')
      f.col(1.06,.8,0,.13,.22,'#7ed321');f.ball(1.06,1.0,0,.115,.03,.115,'#b6ff3a')
      f.part('box',1.12,1.1,.04,.03,.3,.012,'#9a6bd8',0,.3)
      f.box(-1.12,.805,.35,.26,.02,.38,'#201030');f.box(-1.12,.818,.35,.2,.004,.06,LIME)    // the lab guide
      for(const [u,h,r] of [[.2,.82,.04],[.75,.815,.05],[-1.0,.81,.035]])f.ball(u,h,.5,r,r*.3,r,LIME)  // gunk puddles on the bench
    }
  }
}
