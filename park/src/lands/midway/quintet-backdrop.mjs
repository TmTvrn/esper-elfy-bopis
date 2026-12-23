// Behind and above the band: star cloth, gears, marquee, ceiling arches, music wheel and spotlights.
import * as T from 'three'
import {V,cos,sin} from '../../core/scene-context.mjs'
import {turnY} from '../../core/quaternions.mjs'
import {randomAt} from '../../core/random.mjs'
import {addScaled} from '../../core/points.mjs'
export function buildBandBackdrop(kit){
 const {FL,TAN,PINK,YEL,AQUA,COPPER,PLUM,PLUM2,TEAL,plateQ,facePlate,marquee,ST,fS,gold,sun,ink,bronze,ox,rose,white,berry,navy,X,Y,Z,sides,unit,tint,glow,face,quad,plane,basis,spin,bar,path,band,gem,star,halo,inkBlack,lamp,block,cog,shadowDisc,PI,tau}=kit
  // Fly loft and indigo starcloth. The reeds and gears stop clear of the gold reveal,
  // with a central pocket of deep indigo velvet behind the conductor's face.
  block([0,2.354,.092],7.6,4.706,.044,'#191631')
  quad([-3.78,.04,.118],[3.78,.04,.118],[3.78,4.68,.118],[-3.78,4.68,.118],'#26153c','#100c26')
  for(let i=0;i<96;i++){
   const p=[randomAt(i)*7.1-3.55,.45+randomAt(123+i)*3.75,.134]
   if(i%5)gem(p,.012,i%3?'#d88cb6':'#ffd596')
   else star(p,.046,gold,sun)
  }
  // Multi-depth interlocking clockwork gear backdrop (keeping central pocket behind Maestro's hat clean).
  for(const [x,y,r,z,c,hc] of [
   [-3.05,2.22,.52,.16,'#7a3a28',TAN],
   [-2.68,1.56,.58,.195,'#a65530',TAN],
   [-1.72,1.94,.52,.235,'#c87a32',rose],
   [-1.12,1.35,.40,.17,'#86402c',TEAL],
   [-.78,2.28,.51,.18,'#b56530',TAN],
   [.88,2.30,.44,.175,'#9a4c2d',AQUA],
   [1.24,1.82,.65,.255,'#c47432',TAN],
   [2.05,1.42,.42,.18,'#8c422c',PINK],
   [2.58,1.98,.52,.20,'#b36230',TAN],
   [3.08,2.35,.45,.165,'#7e3d2a',TEAL],
   [0.08,1.12,.56,.155,'#6b3129',bronze]
  ])cog([x,y,z],r,13,Z,.078,c,hc)
  for(const s of sides){
   // Stepped 9-rank calliope organ pipes with beveled mouths, gold collars & brass rack rail.
   for(let i=0;i<9;i++){
    const x=s*(1.74+.105*i),h=2.76-.118*Math.abs(i-4.5)
    spin([x,.22,.222],Y,[[.01,.047,ox],[h-.2,.047,COPPER],[h-.12,.04,gold],[h-.07,.008,bronze]],6)
    band([x,.88,.222],Y,.053,.014,gold,6)
    band([x,h-.22,.222],Y,.053,.016,sun,6)
    block([x,.62+i*.06,.272],.044,.07,.014,ink)
   }
   bar([s*1.68,1.38,.275],[s*2.64,1.38,.275],.024,bronze,.024,gold,6)
   // Lush sculpted crimson-to-burgundy velvet proscenium wing curtains with gold tie-backs & tassels.
   const cur=(i,t)=>[s*(3.66-i*.082*t),2.94-t*.92+sin(i*.235)*(.60-.30*t),.43+(i%2)*.095]
   for(let i=0;i<16;i++){
    const foot=k=>[s*(3.68-k*.028),.036,.37+(k%2)*.12]
    quad(cur(i,1),cur(i+1,1),cur(i+1,.26),cur(i,.26),i%2?berry:'#68173c',i%2?'#4a122c':rose)
    quad(cur(i,.26),cur(i+1,.26),foot(i+1),foot(i),i%2?berry:ox,i%2?'#ad163f':'#491331')
   }
   for(let j=0;j<3;j++)bar([s*3.18,2.54+j*.042,.56],[s*3.67,2.68+j*.042,.56],.03,gold)
   bar([s*3.18,2.54,.57],[s*3.12,2.24,.59],.018,gold,.012,sun,5)
   gem([s*3.12,2.18,.59],.048,gold,sun,.075,.048,6)
   // Ornate proscenium pillar with contact shadow, vertical gold inlay ribs & faceted crystal lantern crown.
   shadowDisc([s*3.707,0,.496],.3,.28,.01,10)
   spin([s*3.707,0,.496],Y,[[0,.195,ox],[.06,.188,bronze],[.13,.176,gold],[.19,.145,bronze],[.25,.134,PLUM],[2.545,.138,PLUM2],[2.61,.176,gold],[2.71,.162,bronze],[3.445,.156,PLUM2],[3.505,.198,sun],[3.64,.148,bronze]],10)
   for(const a of [-.45,0,.45])bar([s*3.707+.135*sin(a),.26,.496+.135*cos(a)],[s*3.707+.142*sin(a),3.42,.496+.142*cos(a)],.014,gold,.014,sun,4)
   lamp([s*3.707,3.82,.496],.242,'#ffe498')
   for(let i=0;i<6;i++){
    const a=i*PI/3
    path(Array.from({length:6},(_,k)=>{
     const th=(k/5-.5)*PI*.88
     return [s*3.707+.248*cos(th)*cos(a),3.82+.248*sin(th),.496+.248*cos(th)*sin(a)]
    }),.011,gold,4)
   }
   lamp([s*3.707,4.085,.496],.084,PINK)
  }
  // Bowed crown rail, scalloped velvet valance, rich gold filigree and chasers.
  // Keep the header's one word clear of the helmet and the blade's second inscription only on the lift-facing side.
  const marqueeP=(x,h,z=0)=>[x,3.324+h-.277*(x/3.72)**2,1.042+z-.513*(x/3.72)**2]
  for(let i=0;i<24;i++){
   const a=-3.72+i*.31,b=a+.31
   for(const [lo,hi,z,c,d] of [[-.485,.485,0,'#29112c','#642249'],[-.475,-.443,.019,bronze,sun],[.43,.468,.019,bronze,gold],[-.337,-.311,.019,bronze,gold],[.311,.34,.019,bronze,gold]]){
    quad(marqueeP(a,lo,z),marqueeP(b,lo,z),marqueeP(b,hi,z),marqueeP(a,hi,z),c,d)
   }
   for(const s of sides)quad(marqueeP(a,s*.48),marqueeP(b,s*.48),marqueeP(b,s*.48,-.358),marqueeP(a,s*.48,-.358),gold,ox)
   quad(marqueeP(a,-.48,-.358),marqueeP(b,-.48,-.358),marqueeP(b,.48,-.358),marqueeP(a,.48,-.358),ox,PLUM)
   // Sweeping crimson velvet corner swag valance tucked under outer marquee flanks.
   if(i<6||i>=18){
    const dip=.32*sin(((i<6?i:23-i)+.5)/6*PI)
    quad(marqueeP(a,-.47,-.05),marqueeP(b,-.47,-.05),marqueeP(b,-.47-dip,-.14),marqueeP(a,-.47-dip,-.14),i%2?berry:rose,ox)
    bar(marqueeP(a,-.47-dip,-.14),marqueeP(b,-.47-dip,-.14),.014,gold,.014,sun,4)
   }
  }
  for(const s of sides){
   for(let i=0;i<37;i++){
    const p=marqueeP(i*.199-3.582,s*.389,.044)
    spin(addScaled(p,Z,-.018),Z,[[0,.056,bronze],[.018,.048,gold]],6)
    lamp(p,.05,[YEL,PINK,AQUA,YEL][i%4])
   }
   for(let k=0;k<2;k++){
    const curl=Array.from({length:15},(_,j)=>{
     const t=j/14
     return marqueeP(s*(1.70+1.66*t),.205*sin(t*PI*(k+1)+k*PI)*sin(t*PI),.046)
    })
    path(curl,.024,gold)
    gem(curl[7],.032,gold,sun)
   }
   star(marqueeP(s*3.30,0,.054),.106,gold,sun)
  }
  facePlate(fS,0,3.312,1.088,3.52,.665,'hdr',(a,w,h)=>{
   a.font='bold '+Math.round(h*.944)+'px Georgia, serif'
   a.textAlign='center';a.textBaseline='middle'
   for(const [offset,c] of [[8,'#230f24'],[5,'#a94910'],[2,'#ffb230'],[0,'#fff4bf']]){
    a.fillStyle=c;a.fillText('MIDWAY',w/2,h*.494+offset,w*.94)
   }
  })
  // West flank carnival frieze cleanly above N17 backstage door pediment (h_fS 2.74..3.52 > pediment crown 2.59).
  {
   block([-4.58,3.12,.22],1.66,.76,.18,PLUM)
   for(const dy of [-.38,.38]){
    block([-4.58,3.12+dy,.25],1.72,.06,.22,gold)
    block([-4.58,3.12+dy*.94,.36],1.7,.022,.03,sun)
   }
   for(const [gx,gr,hc] of [[-4.98,.21,TEAL],[-4.58,.25,rose],[-4.18,.21,TAN]]){
    cog([gx,3.12,.33],gr,10,Z,.068,gold,hc)
   }
   for(const sx of sides){
    const sc=Array.from({length:9},(_,j)=>{
     const t=j/8
     return [-4.58+sx*(.62+.18*t),3.12+.22*sin(t*PI*1.5)*sx,.34]
    })
    path(sc,.018,gold,4)
    gem([-4.58+sx*.78,3.12,.35],.034,gold,sun)
   }
  }
  const blade=[-3.78,2.85,1.744]
  block(blade,.119,.912,2.776,PLUM)
  plateQ(27.55,FL+ST+2.85,33.136,2.55,.7,turnY(-PI/2),'blade',marquee('MIDWAY','#2e1747','#ffd43a','#ffb845'))
  for(const s of sides){
   block(addScaled(blade,Y,s*.417),.149,.054,2.784,gold)
   for(let i=0;i<13;i++)lamp([-3.851,2.851+s*.36,.494+i*.211],.035,[PINK,YEL,AQUA][i%3])
  }
  for(let i=-1;i<=1;i++){
   const P=plane([-3.716,2.85,1.744+i*.621],Z,Y,X)
   cog(P(0,0),i?.219:.329,10,X,.077,gold,i?TEAL:rose)
   gem(P(0,0,.145),.079,i?AQUA:PINK)
  }
  // Vaulted theater ceiling canopy with radiating brass arch ribs (strictly overhead h >= 4.08, clear of all aisles).
  block([0,4.725,3.61],10.8,.024,7.2,'#14152c')
  for(let i=0;i<11;i++){
   const a=-PI*.72+i*PI*1.44/10,sa=sin(a),ca=cos(a)
   const rMax=Math.min(5.2,
    sa>0.05?(5.25-.25)/sa:sa<-0.05?(-5.25-.25)/sa:9,
    ca>0.05?(5.369-.18)/ca:ca<-0.05?(5.369-7.05)/ca:9)
   if(rMax>3.65){
    const r1=3.32+(rMax-3.32)*.55
    const p0=[.25+3.32*sa,4.66,5.369-3.32*ca]
    const p1=[.25+r1*sa,4.48,5.369-r1*ca]
    const p2=[.25+rMax*sa,4.12,5.369-rMax*ca]
    path([p0,p1,p2],.052,bronze,5)
    path([addScaled(p0,Y,-.032),addScaled(p1,Y,-.032),addScaled(p2,Y,-.032)],.022,gold,4)
    gem(p2,.055,gold,sun)
   }
  }
  // Suspended music wheel. 3D beveled piano keys, inner brass escapement rail,
  // sculpted pleated crimson velvet swags, and four barn-door theater spotlights.
  const wheel=(a,r,h)=>[.25+r*sin(a),h,5.369-r*cos(a)]
  const arcPanel=(a,b,r,z,R,H,c,d)=>quad(wheel(a,r,z),wheel(b,r,z),wheel(b,R,H),wheel(a,R,H),c,d)
  for(let i=0;i<88;i++){
   const a=i*tau/88,b=(i+1)*tau/88
   arcPanel(a,b,2.504,4.434,3.275,4.424,ox,navy)
   arcPanel(a,b,3.285,4.463,3.285,3.947,rose,ox)
   arcPanel(a,b,3.285,3.947,3.178,3.947,bronze,gold)
   arcPanel(a,b,3.178,3.947,3.178,4.424,gold,bronze)
   // Tapered white keys with crisp dark divider seams.
   arcPanel(a+.005,b-.005,3.146,4.041,2.668,4.041,white,'#f3a974')
   arcPanel(a-.004,a+.004,3.146,4.038,2.668,4.038,ink,'#3a1932')
   arcPanel(a+.003,b-.003,2.668,4.041,2.668,4.34,sun,bronze)
   // True 3D beveled black keys dropping below the white keyboard plane.
   if(i%7!==2&&i%7!==6){
    const ka=a-.02,kb=a+.02,hTop=4.038,hBot=3.984,r0=2.688,r1=2.968
    arcPanel(ka,kb,r0,hBot,r1,hBot,ink,'#381a34')
    quad(wheel(ka,r0,hTop),wheel(ka,r1,hTop),wheel(ka,r1,hBot),wheel(ka,r0,hBot),'#4c2344',ink)
    quad(wheel(kb,r0,hTop),wheel(kb,r1,hTop),wheel(kb,r1,hBot),wheel(kb,r0,hBot),'#4c2344',ink)
    quad(wheel(ka,r1,hTop),wheel(kb,r1,hTop),wheel(kb,r1,hBot),wheel(ka,r1,hBot),'#5c2c50',ink)
   }
   arcPanel(a,b,2.486,4.148,2.646,4.148,gold,bronze)
   arcPanel(a,b,2.486,4.148,2.486,4.43,sun,bronze)
   // Inner brass escapement rail connecting the staggered golden hammers.
   arcPanel(a,b,2.21,4.28,2.29,4.28,bronze,gold)
   if(i%2===0){
    bar(wheel(a,3.249,4.069),wheel(a,3.49,4.069),.112,bronze,.094,gold,4,true)
    const hTip=3.92+i%3*.11
    bar(wheel(a,2.524,4.279),wheel(a,2.23,hTip),.032,gold,.026,sun)
    gem(wheel(a,2.23,hTip),.106,gold,white)
   }
   if(i%11===0)bar(wheel(a,2.894,4.39),wheel(a,2.894,4.745),.054,bronze,.034,gold)
   // Sculpted faceted crimson-magenta velvet drapery swags tucked behind the outer gear teeth.
   if(i%4===0){
    const m=(a+b)/2+tau*1.5/88
    for(let k=0;k<4;k++){
     const t0=k/4,t1=(k+1)/4
     const a0=a+t0*tau*4/88,a1=a+t1*tau*4/88
     const dip0=.36*sin(t0*PI),dip1=.36*sin(t1*PI)
     const rOut0=3.34+.28*sin(t0*PI),rOut1=3.34+.28*sin(t1*PI)
     quad(wheel(a0,3.28,4.48),wheel(a1,3.28,4.48),wheel(a1,rOut1,4.22-dip1),wheel(a0,rOut0,4.22-dip0),k%2?berry:rose,k%2?ox:'#9e1848')
     bar(wheel(a0,rOut0,4.22-dip0),wheel(a1,rOut1,4.22-dip1),.016,bronze,.016,gold,4)
    }
    gem(wheel(m,3.30,4.38),.045,gold,sun)
   }
  }
  // Four theatrical stage spotlights with mounting yokes, brass barn-door flaps, and 2-layer volumetric light cones.
  for(const s of sides){
   for(let j=0;j<2;j++){
    const p=[s*(3.482-j*.894),4.19,2.354+j*.677],dir=unit([-s*.499,-1,-.308]),c=j?AQUA:'#ff9658'
    bar(addScaled(p,Y,.54),addScaled(p,Y,.14),.046,bronze,.038,gold,6)
    bar(addScaled(p,[-s*.18,.16,0]),addScaled(p,[s*.18,.16,0]),.026,gold,undefined,undefined,5)
    for(const sy of sides)bar(addScaled(p,[sy*.18,.16,0]),addScaled(p,[sy*.18,0,0]),.022,bronze,.022,gold,5)
    spin(p,dir,[[0,.14,ink],[.081,.198,bronze],[.104,.208,gold],[.29,.204,navy],[.325,.208,gold],[.369,.175,ink],[.37,.14,c]],10)
    const q=addScaled(p,dir,.375)
    halo(q,.34,c,dir,.26)
    const [su,sv,sw]=basis(dir),P=plane(q,su,sv,sw)
    // Four angled brass barn-door flaps around each theater spotlight lens.
    for(let k=0;k<4;k++){
     const ang=k*PI/2+PI/4,u0=cos(ang),v0=sin(ang),tu=-v0,tv=u0
     const e0=P(.18*u0-.12*tu,.18*v0-.12*tv,-.01),e1=P(.18*u0+.12*tu,.18*v0+.12*tv,-.01)
     const f0=P(.30*u0-.15*tu,.30*v0-.15*tv,.14),f1=P(.30*u0+.15*tu,.30*v0+.15*tv,.14)
     quad(e0,e1,f1,f0,bronze,ink)
    }
    // Two-layer soft volumetric cone (tighter luminous core + wider soft outer feather).
    for(const [r0,r1,len,op] of [[.08,.3,2.2,.014],[.12,.52,2.6,.005]]){
     for(let i=0;i<8;i++){
      const a=i*tau/8,b=a+tau/8
      face([P(r0*cos(a),r0*sin(a)),P(r0*cos(b),r0*sin(b)),P(r1*cos(b),r1*sin(b),len),P(r1*cos(a),r1*sin(a),len)],[tint(c,op),tint(c,op),inkBlack,inkBlack],glow)
     }
    }
   }
  }
  // Night-park glazed arcade above the through route: everything stays 2.7 m or more over the floor.
  {
   const base=2.36,top=3.86
   for(let n=0;n<3;n++){
    const u0=3.92+n*1.56,u1=u0+1.56,mid=(u0+u1)/2,N=10
    const arch=t=>[u0+(u1-u0)*t,base+.34+.88*Math.sqrt(Math.max(0,sin(t*PI))),.1]
    for(let i=0;i<N;i++){
     const a=arch(i/N),b=arch((i+1)/N)
     quad(a,b,[b[0],top,.1],[a[0],top,.1],'#4a1650','#24123c')
     quad([a[0],base,.04],[b[0],base,.04],[b[0],b[1],.04],[a[0],a[1],.04],'#6a3f86','#141b4e')
     bar(a,b,.055,bronze,.055,gold,5)
    }
    for(const t of [.25,.5,.75])bar([u0+1.56*t,base,.07],arch(t),.018,bronze,.018,gold,4)
    for(let i=0;i<9;i++)gem([u0+.14+i*.16,base+.16+(i*7%3)*.11,.09],.024,i%2?'#ffd596':'#7fe8ff')
    lamp([mid,top-.13,.16],.075,[YEL,PINK,AQUA][n])
    star([u1,base+.98,.17],.14,gold,sun)
   }
   for(let n=0;n<4;n++){
    const u=3.92+n*1.56
    bar([u,base-.04,.14],[u,top,.14],.065,bronze,.065,gold,6)
    lamp([u,base-.12,.14],.07,'#ffb86a')
   }
   for(const [h,r] of [[base,.05],[top,.075]])bar([3.92,h,.14],[8.6,h,.14],r,gold,r,sun,6)
  }
}

export function buildStageDoorCallLamp(kit){
 const {TAN,gold,sun,bronze,Y,Z,spin,bar,lamp}=kit
  // Hanging key and call lamp stay on the outer backstage jamb.
  const hook=[-5.325,1.19,.396]
  bar([-5.325,1.19,.25],hook,.029,bronze,.037,gold)
  bar(hook,addScaled(hook,Y,-.267),.021,gold)
  for(const h of [-.241,-.133])spin(addScaled(hook,Y,h),Z,[[-.023,.067,bronze],[.023,.067,gold],[.031,.044,sun],[-.023,.044,bronze]],8,false)
  spin([-5.325,1.464,.286],Z,[[0,.114,bronze],[.093,.11,gold]],8)
  lamp([-5.325,1.464,.399],.081,TAN)
}

export function finishQuintetMeshes(kit){
 const {G,fS,color,solid,glow}=kit
  for(const b of [solid,glow]){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(b.xyz,3))
   geo.setAttribute('color',new T.Uint8BufferAttribute(b.rgb,3,true))
   geo.setIndex(b.ix)
   const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,...(b===glow?{transparent:true,depthWrite:false,blending:T.AdditiveBlending}:{})})
   const mesh=new T.Mesh(geo,mat)
   mesh.name=b===glow?'Quintet • footlight wash':'Quintet • wind-up bandstand'
   mesh.position.copy(V(...fS.at(0,0,0)))
   G.add(mesh)
  }
}
