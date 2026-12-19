import {V,sin,cos,PI,abs,tau,mix,random,gold,warm,cream,aqua,brass,grape} from './facets.mjs'

// Threaded glass leaf fans. Each fold stays rooted in a point on the architecture.
export function gardens(b){
  const rand=random(3144)
  function fan(x,y,z,w,h,s,tones){
    const leaf=(t,v)=>{
      const q=(v-.5)*2
      const off=sin(t*PI)**.8
      return V(x+w*t+q*off*.37*h,y+h*(t-.3*t**3-.087*abs(q)),z+s*(.24*off*(1-q*q)+.38*t))
    }
    b.skin(5,2,leaf,(t,v)=>mix(...tones,.17+.54*t+.24*v))
    b.line(t=>leaf(t,.5),t=>.016*(1-t*.7),gold,8,4)
  }
  function blooms(x,y,z,s,sz=1){
    const c=rand()<.5?'#fec2cc':'#fc709d'
    for(let j=0;j<5;j++){
      const a=tau*j/5
      b.ball(x+cos(a)*.156*sz,y+sin(a)*.156*sz,z,.077*sz,.134*sz,.044*sz,c,5,3,a+PI*.5)
    }
    b.ball(x,y,z+s*.041,.092*sz,.088*sz,.065*sz,gold,6,4)
  }
  function hook(x,y,z,s,n){
    const left=rand()<.5?-1:1
    const edge=rand()*.315
    const twig=t=>V(x+left*(.11*sin(t*7)+edge*t),y-t*n,z+s*.15*cos(PI*t))
    b.line(twig,.017,'#4e7495',15,4)
    for(let j=0;j<7;j++){
      const k=(j+.36)/7,pt=twig(k)
      const dir=j%2?1:-1
      b.ball(pt.x+dir*.09,pt.y,pt.z,.123,.061,.078,
        mix('#365163','#23d4ad',j/7),5,3,dir*-.72)
    }
    const pt=twig(1)
    b.ball(...pt,.104,.168,.111,'#ff9446',6,3)
    b.ball(pt.x,pt.y-.077,pt.z,.075,.103,.079,cream,6,3)
  }
  // Dark pierced mountain wings. Rounded ledges surround bright medallions.
  for(const s of [-1,1]){
    const z=s<0?29.21:1.92
    for(const side of [-1,1]){
      for(const [u,y,sz] of [[3.6,2.56,1.9],[3.76,8.2,1.5],[3.53,13.52,1.81]]){
        const x=side*u,entrance=s===1&&y<3
        const level=entrance?4.14:y
        b.ball(x,level,z-.21*s,sz,entrance?1.67:3.25,.652,mix('#1f204a','#513168',rand()),7,6,side*.07)
        b.ball(x,level+.58,z+.48*s,1.17,2.01,.377,mix('#242361','#412851',rand()),6,5,side*.3)
        const ledge=V(x,level-.76,z+.95*s)
        b.ball(...ledge,1.32,.423,.661,'#34204e',8,4)
        for(let j=-2;j<=2;j++)fan(x,level-.66,z+s*1.08,j*.72,1.15+rand()*1.48,s,['#18305f','#1bcfb6'])
        for(const a of [-1,1]){
          hook(x+.65*a,level-.847,z+1.56*s,s,Math.min(entrance?.65:2,.48+rand()*1.31))
          blooms(x+.39*a,level-.37,z+1.56*s,s)
        }
        blooms(x+.04,level-.53,z+1.546*s,s,1.6)
      }
      for(const y of [5.4,10.8]){
        const x=side*10.97
        for(const d of [7.6,14.5,21.7]){
          b.ball(x,y-.28,d,.71,.72,1.76,grape,8,5)
          for(let j=0;j<6;j++){
            const k=(j-2.5)*.56
            b.ball(x,y+.12,d+k,.426,.29,.495,mix('#192d69','#3caa92',rand()),6,4)
            hook(x-.68*side,y-.26,d+k,side,.42+rand()*1.54)
          }
        }
      }
    }
    // Gilded alcove over the rear void. Six lamps repeat the orbit.
    b.line(t=>V(cos(PI*t)*4.39,9.83+6.13*sin(PI*t),z),.073,brass,32)
    for(let j=0;j<6;j++){
      const a=(j+.5)*PI/6, x=3.78*cos(a),y=10+5.16*sin(a)
      b.line([V(x,16.34,z+.16*s),V(x,y,z+.16*s)],.016,gold)
      b.ball(x,y,z+.16*s,.174,.39,.183,j===4?'#ff608d':'#df9058',6,4)
    }
  }
  // Entry soffit leaves stay above the 2.40 metre clear underside.
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const x=s*(.41+j*.226),z=4.76-.5*j
      b.ball(x,2.48,z,.43,.071,.51,mix('#1b3567','#49b692',rand()),7,4,s*.054)
      b.ball(x,2.47,z,.045,.054,.34,brass,6,3)
      const z0=s<0?.35:1.31
      b.ball(1.969*s,1.14+j*.215,z0+j*.116,.17,.256,.22,'#046576',6,4)
      if(j%2===1)blooms(1.987*s,1.33+j*.151,z0+j*.126,-1,.91)
    }
    for(const j of [-1,1]){
      const x=5.04*s,z=20+1.57*j
      for(let a=-1;a<2;a++)fan(x,.39,z,a*.18,.61+rand()*.56,j,['#276491','#30eed1'])
      blooms(x,.58,z+.23*j,j,.78)
      // These fans face the two seats. Keep the companion bay open at x 5.75.
      for(let k=0;k<5;k++){
        const w=k%2?-.37:.22,h=.81+k*.182
        const leaf=(t,q)=>V(s*(5.31-.54*t+.24*sin(PI*t)*(1-Math.abs(q))),
          .37+h*(t-.25*t*t*t)-.105*Math.abs(q)*sin(t*PI),
          20+j*(1.38+w*t+.197*q*sin(t*PI)))
        b.skin(6,2,(u,v)=>leaf(u,v*2-1),(u,v)=>mix('#102861','#36e3ac',.15+.51*u+.33*v))
        b.line(t=>leaf(t,0),.009,gold,6,4)
      }
      const tip=V(5.155*s,1.055,20+1.04*j)
      b.arc([V(4.8*s,.38,z),V(4.84*s,1.14,z),V(4.97*s,1.285,z-j*.364),tip],.014,gold,13,4)
      b.ball(...tip,.093,.176,.093,(u,v)=>mix('#ffdd84','#ff69ac',v),6,4)
      b.ball(tip.x,tip.y-.096,tip.z,.073,.095,.074,warm,6,4)
    }
  }
}
