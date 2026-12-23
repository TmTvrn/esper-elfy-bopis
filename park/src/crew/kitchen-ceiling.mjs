// Planted leaf rafts, skylight coffers, baffles and bell pendants over the crew kitchen.
import {sin,cos} from '../core/scene-context.mjs'
import {tau} from '../core/math.mjs'

export function buildKitchenCeiling({sides,box,gold,rod,brass,bark,silk,line,blade,teal,aqua,lime,tri,jade,lantern,turn,ink,sea,cream,paintInto,shade,quad,room}){
 // ======================================================================================
 // 4. OVERHEAD PLANTED LEAF RAFTS, SKYLIGHT COFFERS, CORK BAFFLES & PENDANT BELLS
 // ======================================================================================
 // Handsome warm-wood & brass coffer trim around the two central skylight wells.
 for(const sx of [-49,-44.5]){
    for(const s of sides){
       box(sx+s*1.86,4.91,2.9,.11,.22,2.82,'#9c563a',true)
       box(sx+s*1.80,4.80,2.9,.03,.03,2.66,gold,true)
       box(sx,4.91,2.9+s*1.36,3.82,.22,.11,'#9c563a',true)
       box(sx,4.80,2.9+s*1.30,3.66,.03,.03,gold,true)
    }
 }
 // Planted copper/terracotta leaf rafts, dangling peach lantern-fruits, scalloped cork baffles & jade pendant bells.
 for(const s of sides){
    const z=s<0?.79:5.48
    for(let i=0;i<4;i++){
       const x=-51.2+2.85*i, h=4.05+.1*sin(i)
       // Slim brass suspension cables & curved copper/terracotta arched irrigation trellis ribs.
       for(const a of sides){
          rod([x+a,5.08,z],[x+a,h,z],.017,brass,gold)
          rod([Math.max(-52.39,x+a*1.42),h+.22,z],[x,h,z],.105,bark,brass,.105,6)
          rod([Math.max(-52.39,x+a*1.42),h+.13,z],[x,h-.09,z],.024,brass,silk)
          // Curved outer copper rim ring arcing smoothly along the raft edge.
          const p0=[Math.max(-52.39,x+a*1.35),h+.18,z-s*.22], p1=[x+a*.65,h+.04,z-s*.34], p2=[x,h-.04,z-s*.26]
          line([p0,p1,p2],.024,bark,gold,5)
          // Dense overlapping folded jade, emerald & lime leaf fans curling down gracefully.
          for(let k=0;k<5;k++){
             const t=k*1.32+.48*i, u=x+a*(.22+.58*k/5), v=z+.15*cos(t)
             const droop=k===4?-.82:-.58+.36*sin(7*t)
             blade([u,h+.14,v],[Math.max(-52.39,u+.92*cos(t)),h+droop,v+.68*sin(t)],
                [-.31*sin(t),.13,.31*cos(t)],[0,.54,0],
                k%2?teal:'#185a34',k%2?'#2fb083':'#88c437',k%2?aqua:lime)
          }
       }
       // Paired dangling peach-to-coral faceted lantern-fruits at staggered heights.
       for(const j of [0,1]){
          const u=x+.88-.34*j, v=z-s*.16, y=h-.72-.34*j-.15*sin(i*6.7+s)
          rod([u,h+.04,v],[u,y+.15,v],.012,bark)
          // Tiny emerald calyx leaves capping each peach lantern-fruit.
          for(let c=0;c<3;c++){
             const ca=c*tau/3+.4
             tri([u,y+.16,v],[u+.08*cos(ca),y+.19,v+.08*sin(ca)],[u+.05*cos(ca+1.2),y+.13,v+.05*sin(ca+1.2)],teal,jade,lime)
          }
          lantern(u,y,v,.152-j*.032,( .152-j*.032)*1.42,true)
       }
       // On the right side above the serving queue: faceted teal-jade suspended geometric planter pods!
       if(s>0&&i<3){
          const px=x+1.32, py=3.74+.16*(i%2), pz=5.88
          rod([px,5.08,pz],[px,py+.26,pz],.015,brass)
          turn(px,py,pz,[[-.22,0,ink],[-.16,.32,teal],[.05,.46,sea],[.22,.36,'#54c9b2'],[.26,0,teal]],7)
          for(let k=0;k<4;k++){
             const ka=k*tau/4+.5
             blade([px,py+.18,pz],[px+.32*cos(ka),py-.38-.12*(k%2),pz+.32*sin(ka)],
                [.09*sin(ka),.04,-.09*cos(ka)],[0,.14,0],teal,jade,lime)
          }
       }
       // Dark jade faceted pendant bells over all 8 tables with glowing apricot-to-cream interiors.
       const v=3+s*1.7
       rod([x,5.09,v],[x,3.72,v],.018,bark)
       // Decorative brass top crown collar.
       turn(x,3.70,v,[[0,.12,bark],[.05,.15,brass],[.11,.08,gold],[.14,0,silk]],8)
       // Faceted dark petrol-jade fluted bell body + copper-gold lip bezel.
       turn(x,3.235,v,[
          [-.028,.415,teal],[.004,.432,gold],[.025,.435,brass],[.052,.418,'#103d45'],
          [.32,.34,'#1c585c'],[.48,.27,'#34786b'],[.50,.18,teal]
       ],10)
       // Luminous glowing apricot-to-butter-cream interior reflector & warm bulb.
       turn(x,3.245,v,[[-.195,0,cream],[-.13,.25,silk],[-.02,.34,gold],[0,.405,'#b84d20']],10)
       // Soft warm downward glow cone at the bell mouth.
       paintInto(shade)
       for(let g=0;g<8;g++){
          const a=tau*g/8, b=tau*(g+1)/8
          quad([x+.36*cos(a),3.22,v+.36*sin(a)],[x+.36*cos(b),3.22,v+.36*sin(b)],
             [x+.52*cos(b),2.86,v+.52*sin(b)],[x+.52*cos(a),2.86,v+.52*sin(a)],'#ffd678','#ffd678','#ff9c42','#ff9c42',.075)
       }
       paintInto(room)
       // Warm scalloped cork acoustic baffle clusters (4 overlapping stepped octagonal cork discs per bay).
       for(const [dx,dh,dz,rad] of [[-.52,-.04,-.08,.39],[-.12,.06,.12,.43],[.30,-.02,-.06,.41],[.68,.04,.10,.36]]){
          const u=x+dx, bz=z-s*.56+dz, by=4.68+dh
          rod([u,5.08,bz],[u,by+.15,bz],.011,brass)
          turn(u,by,bz,[[-.13,0,'#a6583c'],[-.13,rad,'#df814c'],[-.02,rad*1.04,'#f8ab5b'],[.09,rad*1.02,'#ffd082'],[.16,rad*.94,'#934735']],8)
       }
    }
 }

}
