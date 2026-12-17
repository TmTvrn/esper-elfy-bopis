// Scene 023. The wheel workshop and crane robot face each other across
// the entrance. Local +Z is the printed face, +X runs along each shelf.
import {shaft} from './lift-shaft.js'

const pi=Math.PI, gold='#ffbb14', light='#ffe485', ink='#181932', tire='#222234'
const dark='#303245', silver='#a4b6c4', ivory='#fff6da', blue='#50deef', orange='#e46525'

// A pair of punched tickets hangs from the outer lip of the Loop. The
// gaps between the two tickets and the two displays frame the Wonder Wheel.
function junction({put,label}){
  const grape='#643699',navy='#21173f',paper='#fff4cc',brass='#ffbe49'
  const y=4.15,z=5.13
  for(const side of [-1,1]){
    const x=1.506*side
    put('box',x,y,z,1.742,.488,.114,navy)
    for(const k of [-1,1]){
      const hook=x+k*.512
      put('rod',hook,4.637,z,.043,.545,.043,brass)
      put('rod',hook,4.85,z,.088,.118,.088,navy)
      put('box',x,y+k*.207,z,1.742,.031,.132,brass)
      for(const face of [-1,1])for(let i=-1;i<=1;i++)
        put('bulb',x+k*.803,y+i*.108,z+face*.059,.048,.048,.048,brass)
    }
    for(const face of [-1,1])
      label(side<0?'CHECKOUT':'LANTERN LIFT',x,y,z+face*.067,face<0?pi:0,1.537,.366,navy,paper)
    // Pin the arrow on the outer end. A traveller looking into the shop
    // sees checkout on their right (−X) and the lift on their left (+X).
    const pin=x+side*1.121
    for(const [d,col,depth] of [[.425,brass,.14],[.371,grape,.153]]){
      put('box',pin,y,z,d,d,depth,col,0,0,pi/4)
    }
    // Returning from the wheel, the same turn is toward the viewer.
    // Keep the arrows on the outer ends and aim the returns down.
    for(const face of [-1,1]){
      put('box',pin,y,z+face*.081,.261,.054,.014,paper,0,0,-face*side*pi/4)
      put('box',pin,y-face*.09,z+face*.083,.21,.055,.014,paper)
      put('box',pin+side*.085,y,z+face*.085,.055,.22,.014,paper)
    }

    // Enamel echoes on the compass carpet. The lift door is around the
    // back of the crane, a little deeper into the hall than the till turn.
    // Follow a shallow 1:3 diagonal before turning out, leaving room
    // for the whole cart to round the end of the wheel bar.
    const start=5.35,turn=side<0?8.01:9.38
    const marks=[
      [.97,start,Math.atan(1/3)],
      [.97+(turn-start)/3,turn,pi/2],
      // Reach the queue entrance via the bypass, or turn into the cabin.
      side<0?[6.3,turn,0]:[shaft.x,turn,pi]
    ]
    for(const [u,v,a] of marks){
      put('rod',u*side,.003,v,.674,.006,.674,brass)
      put('rod',u*side,.008,v,.613,.005,.613,paper)
      const angle=side*a
      for(const k of [-1,1]){
        const dx=.116*k,dz=.049
        put('box',u*side+dx*Math.cos(angle)+dz*Math.sin(angle),.014,v-dx*Math.sin(angle)+dz*Math.cos(angle),
          .346,.006,.095,grape,0,angle+k*.779)
      }
    }
  }
}

export function boltCrew({fixture,solid,details,source,accents}) {
  details.push(junction)
  for(const side of [-1,1]){
    // Open the two wings towards the door so the back corners don't
    // pinch the cross aisle. Preserve the centres of both toy displays.
    const x=4.58*side, z=5.88, ry=-side*(pi-Math.atan(.5)), c=Math.cos(ry), s=Math.sin(ry)
    const X=(u,v)=>x+u*c+v*s, Z=(u,v)=>z-u*s+v*c
    // The crane is now the walker's own shelf. Use its tour title so
    // inspection, the store ledger and the boxed kits share a display.
    const {face}=fixture(22,x,z,0,ry,side>0?'Bolt Crew • Crane kits':'Bolt Crew • Wheel bar')
    // Two rows of four kits below the robot. One deep shelf under the
    // interchangeable wheels. The narrow-stock backs face the side aisles.
    for(let j=0;j<(side>0?2:1);j++)for(let i=0;i<4;i++){
      const p=source('023-0'+(1+(i+j+(side<0?1:0))%5)), u=(i-1.5)*.88
      face(u,.18+j*.724,.553,.836,.661,.36,0,'kit',p)
      face(-u,.18+j*.724,-.553,.836,.661,.36,pi,'kit',p)
    }
    // Project twelve short slices of the widest ledge into the room.
    const width=3.69,depth=1.24,slices=12,run=width/slices
    const dx=(run*Math.abs(c)+depth*Math.abs(s))/2, dz=(run*Math.abs(s)+depth*Math.abs(c))/2
    for(let i=0;i<slices;i++){
      const u=(i+.5)*run-width/2
      solid('Bolt Crew',X(u,0)-dx,X(u,0)+dx,Z(u,0)-dz,Z(u,0)+dz,0,4.6)
    }

    if(side<0)for(const k of [-1,1]){
      const v=k*.562
      accents.push({logo:'bolt',x:X(0,v),y:3.499,z:Z(0,v),ry:ry+(k<0?pi:0),w:1.995,h:.737})
    }
    const basket=1.324,deck=2.753,step=3.128
    if(side>0){
      const u=basket-.097,v=.259
      accents.push({model:'the_ladder_3d',display:'0/'+x+'/'+z,
        x:X(u,v),y:deck,z:Z(u,v),size:.573,ry:ry-.44})
    }
    details.push(({put,label})=>{
      const piece=(type,u,y,v,w,h,d,col,rx=0,rz=0)=>put(type,X(u,v),y,Z(u,v),w,h,d,col,rx,ry,rz)
      const box=(...args)=>piece('box',...args)
      const disk=(u,y,v,r,depth,col)=>piece('rod',u,y,v,r*2,depth,r*2,col,pi/2)
      const tag=(text,u,y,v,w,h,bg,fg)=>label(text,X(u,v),y,Z(u,v),ry+(v<0?pi:0),w,h,bg,fg)
      function beam(ax,ay,bx,by,v,w,d,col){
        box((ax+bx)*.5,(ay+by)*.5,v,Math.hypot(bx-ax,by-ay),w,d,col,0,Math.atan2(by-ay,bx-ax))
      }
      function wheel(u,y,v,r,hub,large=false){
        const n=large?22:12, depth=large?.9:r*.76
        if(large) piece('tire',u,y,v,r,r,1,tire)
        else disk(u,y,v,r*.88,depth,tire)
        for(let i=0;i<n;i++){
          const a=i*2*pi/n
          if(large && Math.cos(a)<-.32)continue
          for(const k of large?[-1,1]:[0]){
            const th=a+(k>0?.063:0)
            box(u+Math.sin(th)*r*.903,y+Math.cos(th)*r*.903,v+k*.244,r*(large?.187:.33),r*.158,depth*(large?.45:1.02),i%2?tire:dark,k*.15,-th)
          }
        }
        for(const k of [-1,1]){
          if(!large && Math.abs(v)>.36 && Math.sign(v)!==k)continue
          const face=v+k*depth/2
          disk(u,y,face,r*(large?.49:.68),.041,dark)
          disk(u,y,face+k*.026,r*(large?.455:.57),.036,hub)
          disk(u,y,face+k*.054,r*(large?.39:.435),.024,ink)
          if(large)continue
          disk(u,y,face+k*.069,r*.21,.024,silver)
          for(let j=0;j<5;j++){
            const a=2*pi*j/5
            disk(u+Math.cos(a)*r*.35,y+Math.sin(a)*r*.35,face+k*.084,r*.062,.015,ivory)
          }
        }
      }
      const ledge=(y,col=gold)=>{
        box(0,y,0,3.67,.09,1.22,ink)
        box(0,y,0,width,.046,depth,col)
      }
      box(0,.067,0,width,.13,1.2,ink)
      box(0,.86,0,3.58,1.52,.1,dark)
      ledge(.142);ledge(.866)
      const strip=(y,text)=>{
        box(0,y,0,3.62,.38,1.18,gold)
        for(const k of [-1,1]){
          tag(text,0,y,k*.604,2.62,.36,ink,ivory)
          for(let i=0;i<2;i++)for(const a of [-1,1])box(a*(1.45+i*.18),y,k*.607,.085,.36,.016,ink,0,-.4)
        }
      }
      for(const u of [-1.78,1.78])box(u,.89,0,.08,1.56,1.2,ink)
      if(side<0){
        // A die-cut rubber wheel rises out of the rim bar.
        strip(1.108,'ONE CHASSIS   /   TEN WAYS TO ROLL')
        for(let j=0;j<2;j++){
          const yy=1.36+j*.72
          ledge(yy,silver)
          for(let i=-2;i<=2;i++)for(const k of [-1,1])
            wheel(i*.674,yy+.365,k*.39,.323,[gold,silver,blue,orange,silver][(i+2+j)%5])
        }
        for(const u of [-1.77,1.77])box(u,2.07,0,.085,1.48,1.17,dark)
        ledge(2.8)
        wheel(0,3.486,0,1.529,gold,true)
        return
      }
      ledge(1.59)
      strip(1.834,'BOLT CREW   ✦   SMALL PARTS, BIG POSSIBILITIES')
      ledge(2.053,silver)
      // Four loose samples lead into the assembled crane, in the same
      // left-to-right order as the kits and with matching high-vis paint.
      for(let j=0;j<4;j++){
        const u=(j-1.5)*.88
        box(u,2.28,.39,.6,.19,.28,gold)
        box(u+.09,2.43,.38,.24,.16,.22,j%2?orange:dark)
        for(const d of [-1,1]){
          disk(u+d*.18,2.2,.558,.106,.096,tire)
          disk(u+d*.18,2.2,.611,.055,.02,silver)
        }
        box(u+.1,2.438,.504,.163,.085,.024,blue)
        if(j%2) beam(u-.25,2.36,u+.06,2.59,.34,.059,.072,gold)
      }
      box(-.25,2.57,-.11,2.15,.42,.74,ink)
      box(-.25,2.86,-.11,2.02,.27,.84,gold)
      for(const u of [-1.05,.59])wheel(u,2.58,-.11,.497,silver)
      for(const u of [-.96,.5])beam(-.23,3.47,u,2.86,-.18,.28,.59,dark)
      box(-.24,3.27,-.095,1.23,.57,.83,orange)
      box(-.24,3.42,-.095,1.35,.52,.89,gold)
      for(const k of [-1,1]){
        box(-.24,3.47,.361*k-.095,1.24,.285,.25,ink)
        for(const u of [-.58,.08])box(u,3.48,.5*k-.095,.213,.107,.032,blue,0,u<-.3?-.12:.12)
      }
      box(-.24,3.78,-.085,.72,.28,.61,dark)
      for(const k of [-1,1]){
        beam(-.24,3.89,1.09,4.71,k*.167-.09,.23,.118,gold)
        beam(-.24,3.75,1.09,4.57,k*.167-.09,.07,.09,ink)
        disk(-.24,3.86,k*.235-.09,.172,.077,silver)
      }
      beam(1.06,4.68,1.58,4.68,-.09,.196,.46,gold)
      disk(1.55,4.68,-.09,.157,.48,ink)
      box(1.55,4.28,-.09,.04,.72,.04,ink)
      disk(1.55,3.94,-.09,.153,.23,gold)
      for(const k of [-1,1]){
        beam(1.55,3.94,1.55+k*.222,3.68,-.09,.102,.16,ink)
        beam(1.55+k*.222,3.68,1.55+k*.105,3.51,-.09,.08,.16,gold)
      }
      // The Ladder's long feet straddle the loading platform next to
      // the joystick. Bright enamel shows through its fine brass legs.
      box(1.156,deck-.073,-.025,1.234,.099,1.095,dark)
      box(basket,deck-.014,-.025,.871,.028,1.13,silver)
      box(basket,deck+.338,-.045,.782,.678,.068,ink)
      for(const k of [-1,1]){
        const v=-.025+k*.556
        box(basket,deck+.339,-.045+k*.039,.731,.636,.019,k>0?blue:light)
        box(basket,deck-.069,v,.87,.102,.052,gold)
        for(let j=-2;j<=2;j++)box(basket+.106*j,deck-.069,v+k*.029,.054,.094,.014,ink,0,-.452)
        for(const s of [-1,1])disk(basket+s*.359,deck-.067,v+k*.03,.026,.021,ivory)
      }
      // The other aisle sees a pair of lift arrows on the cab door.
      for(const y of [deck+.305,deck+.496])for(const s of [-1,1])
        beam(basket,y,basket+s*.205,y-.119,-.103,.079,.026,ink)
      box(1.598,deck+.059,.373,.17,.118,.235,ink)
      box(1.598,deck+.153,.39,.032,.15,.032,silver,0,.216)
      piece('bulb',1.584,deck+.223,.39,.083,.083,.083,orange)
      // Three signal lamps in the cab match the signal on the unopened kit.
      for(const v of [.043,.266,.489]){
        box(.954,deck+.061,v,.052,.122,.047,ink)
        piece('bulb',.954,deck+.131,v,.063,.061,.063,v===.266?orange:ivory)
      }
      // Raised foil pack on the counterweight. Keep the same four aerials,
      // slatted visor and four pairs of runners as the copper walker.
      const u=-1.471,bronze='#a94b32'
      box(-1.471,step-.041,-.128,.744,.082,.626,gold)
      box(-1.471,step-.039,.191,.725,.043,.023,blue)
      box(-1.471,step+.335,-.401,.69,.67,.041,light)
      box(-1.471,3.368,-.5,.762,2.59,.173,ink)
      box(u,step+.331,-.12,.619,.662,.422,dark)
      box(u,step+.339,.101,.581,.595,.034,blue)
      box(u,step+.084,.131,.629,.145,.045,ink)
      tag('THE LADDER',u,step+.085,.157,.557,.102,ink,ivory)
      const cy=step+.429
      for(const side of [-1,1]){
        box(u+side*.289,cy-.021,.119,.04,.49,.049,gold)
        for(const i of [0,1]){
          beam(u+side*.038,cy+.044,u+side*(.062+.046*i),cy+.165,.138,.014,.017,ink)
          for(const k of [-1,1]){
            const foot=u+side*(.084+.108*i+.013*k)
            beam(u,cy-.026,foot,cy-.017,.136,.022,.024,bronze)
            beam(foot,cy-.017,foot,cy-.239,.136,.019,.024,bronze)
          }
        }
      }
      disk(u,cy,.151,.111,.035,bronze)
      disk(u,cy,.174,.084,.024,ink)
      for(let i=-1;i<=1;i++)box(u,cy+.043*i,.192,.145,.019,.017,light)
      for(const i of [-1,0,1])piece('bulb',u+.165*i,cy+.198,.151,.056,.056,.056,i?ivory:orange)
      // Bring the forward sign up to the lip so neither word slips
      // behind the carton when the shopper is looking up from a cart.
      box(u,4.282,-.134,.762,.761,.569,ink)
      for(const [v,y] of [[.157,4.47],[-.605,3.86]]){
        tag('BOLT',u,y,v,.728,.362,ink,ivory)
        tag('CREW',u,y-.364,v,.728,.362,ink,gold)
      }
    })
  }
}
