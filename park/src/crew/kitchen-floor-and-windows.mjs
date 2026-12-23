// Terrazzo floor with inlay and leaf shadows, and the tall sunlit windows with the park rail and train.
import {sin,cos} from '../core/scene-context.mjs'
import {addScaled,mixPoints} from '../core/points.mjs'

export function buildKitchenFloor({quad,tri,box,teal,gold,paintInto,shade,plum,room}){
 // ======================================================================================
 // 2. HONEY TERRAZZO FLOOR, TEAL/BRASS INLAY GUIDES, SUNBEAMS & LEAF SHADOWS
 // ======================================================================================
 const floor=.026
 for(let i=0;i<13;i++){
    const x=-52.36+i*.9, tone=['#ffd994','#ffe3b0','#fff1cf','#f6cba0'][i%4]
    quad([x,floor,.19],[x+.9,floor,.19],[x+.9,floor,5.89],[x,floor,5.89],'#d29284','#ffc986',tone,'#eab9a0')
 }
 // Subtle restrained terrazzo flecks across the central cream walkway.
 for(let i=0;i<44;i++){
    const fx=-52.0+((i*2.37)%10.2), fz=2.48+((i*1.61)%1.08), fr=.025+.025*(i%3)
    const fc=['#e69b74','#c47f78','#f2b578','#89b8a8'][i%4]
    tri([fx-fr,floor+.001,fz],[fx+fr,floor+.001,fz-.018],[fx,floor+.001,fz+fr*1.2],fc)
 }
 // Slim teal & brass edge inlay strips guiding the eye down the central walkway.
 for(const z of [2.37,3.63]){
    box(-47.48,.027,z,9.71,.003,.032,teal,true)
    box(-47.48,.027,z+.028,9.71,.003,.011,gold,true)
 }
 // Warm golden sun pools + cool dappled violet foliage shadows across the floor.
 paintInto(shade)
 for(let i=0;i<6;i++){
    const x=-52.36+i*1.8
    // Warm apricot sunlit floor bands between window mullions.
    quad([x+.34,.029,.22],[x+1.48,.029,.22],[x+3.18,.029,5.72],[x+2.12,.029,5.72],'#ffe096','#fff2b8','#ffd68a','#ffca7a',.14)
    // Cool violet mullion & trellis shadow bars.
    quad([x,.03,.2],[x+.31,.03,.2],[x+2.08,.03,5.77],[x+1.55,.03,5.77],plum,plum,plum,plum,.19)
    // Dappled leaf shadows dancing across the central aisle.
    for(let j=0;j<10;j++){
       const h=.031, z=.52+j*.53, xx=x+.27*z+.34*sin(i*7+j), a=.19*sin(j*4)
       quad([Math.max(-52.4,xx-.41),h,z+a],[xx+.03,h,z-.14],[xx+.5,h,z-a],[xx+.22,h,z+.16],plum,plum,plum,plum,.14)
    }
 }
 // Slanting pale-apricot sunbeams pouring down from the upper-left windows.
 for(const sx of [-50.1,-47.2,-44.4]){
    quad([sx,4.45,.18],[sx+.92,4.45,.18],[sx+1.85,.65,3.25],[sx+.65,.65,2.75],'#fff2b2','#ffe69b','#ffca7e','#ffba70',.085)
 }
 paintInto(room)

}

export function buildKitchenWindows({quad,box,tri,rod,line,silk,gem,sea,aqua,cream,blade,teal,jade,lime,berry,coral,brass,gold,ember,bark}){
 // ======================================================================================
 // 3. TALL SUNLIT LEFT WINDOW MULLIONS, LAVENDER SPIRES, CURVING PARK RAIL & TRAIN
 // ======================================================================================
 for(let i=0;i<7;i++){
    const x=-52.29+i*1.53
    // Luminous cerulean-to-aquamarine sky grading down to pale apricot-rose mist.
    quad([x,.1,.022],[x+1.53,.1,.022],[x+1.53,4.69,.022],[x,4.69,.022],'#fce2e8','#fff6c8','#7fdcff','#5cc2f8')
    // Slim dark plum-bronze mullions with sunlit warm-gold inner bevels + upper transom bar.
    box(x,2.44,.126,.064,4.74,.072,'#4d3145',true)
    box(x+.028,2.44,.166,.014,4.73,.014,'#ffc982',true)
    box(x+.765,3.82,.126,1.53,.046,.056,'#4d3145',true)
    box(x+.765,3.80,.156,1.53,.012,.012,'#ffc982',true)
    // Layered spiky faceted lavender/violet alien rock spires outside the window.
    for(let j=0;j<2;j++){
       const xx=x+.24+j*.74, h=1.65+1.62*(.5+.5*sin(i*4.3+j*7.9))
       const tip=[xx-.18,h,.046], l=[Math.max(-52.37,xx-.68),.31,.042], r=[xx+.66,.31,.042], m=[xx+.04,h*.64,.078]
       tri(l,tip,m,'#7c52a1','#e4c6ff','#9a8fe8')
       tri(m,tip,r,'#e38ec2','#fff8f2','#8b62a0')
       tri(l,r,m,'#6e4a96','#7653a4','#a870c4')
       // Secondary sunlit lavender crag shoulder.
       const sTip=[xx+.36,h*.72,.05], sM=[xx+.26,h*.44,.068]
       tri(m,sTip,sM,'#c892df','#fff0ea','#9468b4')
       tri(sM,sTip,r,'#9666b3','#e7b4da','#6f4d91')
    }
    // Graceful elevated curving park rail with sunlit golden deck, mint collars & plum piers.
    const arc=u=>[u,1.78+.46*cos((u+48)*.65),.108]
    const a=arc(x), b=arc(x+1.53)
    rod(a,b,.056,'#643278','#ffbf7a',.056,5)
    line([addScaled(a,[0,.095,0]),addScaled(b,[0,.095,0])],.018,silk)
    gem(...mixPoints(a,b,.5),.066,.064,.044,sea,aqua,cream,5)
    rod(a,[x+.11,.26,.108],.042,'#6f4480')
    // Sunlit tropical garden leaves & pink-coral star-blossoms outside the lower sill.
    for(let j=0;j<4;j++){
       const s=j%2?1:-1
       if(i===0&&s<0)continue
       blade([x,.27,.174],[x+s*(.44+.18*j),.92+.28*j,.184],[.17,.17*-s,.01],[.08,.41,0],teal,j%2?jade:'#8fd944',lime)
    }
    for(let f=0;f<2;f++){
       const fx=x+.36+f*.78, fy=.58+.22*f
       gem(fx,fy,.155,.058,.058,.038,berry,'#ff8ab4',cream,5)
       gem(fx+.07,fy+.06,.155,.038,.038,.028,coral,'#ffad84',silk,5)
    }
 }
 // Miniature sunlit jewel-colored express train gliding along the curving park rail outside!
 {
    const tr=u=>[u,1.94+.46*cos((u+48)*.65),.104]
    for(let c=0;c<2;c++){
       const u0=-45.32+c*.54, u1=u0+.47
       const p0=tr(u0), p1=tr(u1)
       // Cream-and-amber articulated car body with bright turquoise passenger windows.
       quad([p0[0],p0[1]-.05,.095],[p1[0],p1[1]-.05,.095],[p1[0],p1[1]+.18,.095],[p0[0],p0[1]+.18,.095],
          brass,gold,cream,silk)
       quad([p0[0],p0[1]+.18,.095],[p1[0],p1[1]+.18,.095],[p1[0]-.04,p1[1]+.26,.095],[p0[0]+.04,p0[1]+.26,.095],
          c?ember:sea,c?gold:aqua,cream,silk)
       for(let w=0;w<3;w++){
          const wx=u0+.08+w*.13, wy=tr(wx)[1]+.07
          quad([wx,wy-.045,.106],[wx+.09,wy-.045,.106],[wx+.09,wy+.055,.106],[wx,wy+.055,.106],teal,sea,aqua,cream)
       }
    }
    // Glowing golden nose lamp on the leading express car.
    gem(-45.34,tr(-45.34)[1]+.06,.106,.042,.042,.03,brass,gold,cream,5)
 }
 // Rich wooden window sill with sunlit copper reveal.
 box(-46.92,.3,.12,10.75,.13,.12,bark)
 box(-46.92,.37,.165,10.75,.024,.032,brass,true)

}
