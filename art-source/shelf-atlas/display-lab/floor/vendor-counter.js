// The gap between the Luna Line doors and Snack Express. The shallow
// brass counter leaves 3.34 m to Bolt Crew at the narrowest point.
const middle=5.58
export const tastingStop={name:'Tasting Counter',x:middle,z:4.02,yaw:0,pitch:.105}
export const vendors=['chromabyte','thrum','quantum-cookies']
export const pollinator={x:middle,y:3.106,z:.802}

const ink='#181337', grape='#522566', plum='#572197', wine='#922658'
const jade='#086862', teal='#074248', mint='#73ffde', gold='#ffbb53'
const cream='#fff2cf', copper='#b55831', honey='#ef7424', amber='#a43a18'
const chips=['#ee385d','#9eda3e','#ffbb2b']
const {sin,cos,PI}=Math

// Reuse the same square artwork at the head of the stand and on every
// package. Window trim, pouch seals and jar shoulders stay in geometry.
const cards=[],stock=[]
for(const [i,vendor] of vendors.entries()){
  const x=middle+(i-1)*1.65,jar=i===1
  cards.push({vendor,x,y:jar?2.126:2.37,z:.441,size:jar?.827:1.226})
  for(const upper of [false,true]){
    const count=upper?3:4,step=1.446/count
    for(let k=0;k<count;k++){
      const size=step*.84
      stock.push({vendor,jar,x:x+step*(k-(count-1)/2),base:upper?.933:.159,
        z:upper?.593:.737,w:size,paper:i===2?plum:ink})
    }
  }
}

export const vendorPrints=[...cards,...stock.map(({vendor,x,base,z,w,jar})=>({
  vendor,x,y:base+w*(jar?.492:.584),z:z+w*(jar?.491:.246)+.003,
  size:w*(jar?.632:.913)
}))]

export function tastingCounter({box,put,label,solid}){
  const cyl=(...p)=>put('rod',...p)
  const oval=(...p)=>put('bead',...p)
  const disc=(x,y,z,w,h,d,c)=>cyl(x,y,z,w,d,h,c,PI/2)
  const spark=(x,y,z,w,c)=>put('gem',x,y,z,w,w*1.34,w*.52,c)
  const sign=(word,x,y,z,w,h,bg,fg)=>label(word,x,y,z,0,w,h,bg,fg)
  solid(tastingStop.name,middle-2.55,middle+2.55,.12,1.16,0,3.86)
  // Low open bins below a projecting enamel lip. The first row is at a
  // child's height. A tasting dish sits in front of the taller retail row.
  box(middle,.464,.231,5.032,.926,.131,ink)
  for(const [y,h,d,c] of [[.08,.158,.916,teal],[.134,.025,.942,gold],
    [.743,.18,.936,ink],[.836,.029,.964,copper],[.892,.082,.986,cream]]){
    box(middle,y,.646,5.092,h,d,c)
  }
  for(const k of [-1.5,-.5,.5,1.5]){
    const x=middle+k*1.65
    box(x,.42,.639,.078,.521,.809,teal)
    cyl(x,1.64,.375,.115,3.102,.115,copper)
    for(const y of [.174,.641,1.044,1.514,1.748,2.972])cyl(x,y,.375,.144,.056,.144,gold)
    put('bulb',x,3.159,.375,.155,.155,.155,cream)
  }

  const ribbons=[wine,teal,grape]
  for(const [i,card] of cards.entries()){
    const {x,y,size}=card,c=ribbons[i]
    // Three nested arches, with a higher centre bay for the nectar organ.
    const crown=i===1?3.017:2.616
    for(const [w,z,tint] of [[1.645,.22,copper],[1.594,.269,gold],[1.51,.318,c]]){
      box(x,(crown+.82)/2,z,w,crown-.82,.08,tint)
      disc(x,crown,z,w,w,.08,tint)
    }
    box(x,y,.369,size+.063,size+.063,.075,gold)
    box(x,y,.414,size+.018,size+.018,.046,i===1?cream:i===2?plum:ink)
    const title=['CHROMABYTE','THRUM','QUANTUM COOKIES'][i]
    const price=['TRICOLOR CRISPS   $3','NECTAR   $4','PORTAL BITES   $3'][i]
    box(x,1.574,.461,1.537,.24,.117,copper)
    box(x,1.574,.519,1.514,.208,.032,gold)
    sign(title,x,1.574,.538,1.469,.175,i===1?cream:c,i===1?teal:cream)
    sign(price,x,.742,1.117,1.352,.14,ink,i===1?gold:cream)
    for(const s of [-1,1]){
      spark(x+s*.732,.742,1.12,.057,mint)
      if(i===1){
        for(let k=0;k<3;k++)spark(x+s*.592,1.862+k*.254,.396,k===1?.12:.063,gold)
      }else{
        for(let k=0;k<4;k++)put('bulb',x+s*.701,1.908+k*.303,.384,.055,.055,.055,cream)
      }
    }

    // Samples sit in a shallow scalloped dish, within the collision lip.
    cyl(x,.949,.978,.71,.032,.259,teal)
    cyl(x,.974,.978,.749,.018,.273,gold)
    cyl(x,.985,.978,.696,.012,.236,cream)
    if(i===0){
      for(let k=0;k<7;k++)cyl(x+(k-3)*.078,1.01+(.016*(k%2)),.985,.174,.025,.163,chips[k%3],.206,0,.379*sin(k))
      // The three curled crisps crest the arch at different angles.
      for(const k of [-1,0,1]){
        const u=x+k*.209,v=3.241-.068*Math.abs(k)
        put('bead',u,v,.456-k*.023,.266,.276,.071,chips[k+1],.34,0,-k*.592)
        for(const s of [-1,1])oval(u+s*.066,v+.026*s,.494-k*.023,.056,.062,.029,s===1?gold:cream)
      }
    }else if(i===1){
      for(const k of [-1,0,1]){
        cyl(x+.211*k,1.039,.978,.142,.097,.14,cream)
        cyl(x+.211*k,1.089,.978,.118,.009,.118,honey)
      }
      // Two slim copper brackets carry the hanging pollinator.
      box(x,3.747,.579,.059,.049,.49,gold)
      cyl(x,3.676,.805,.069,.147,.069,gold)
      // Nectar thread meets a flared brass receiver on the cartouche.
      cyl(x,2.568,.595,.049,.441,.037,copper,PI/2)
      cyl(x,2.6,.805,.241,.038,.241,gold)
      cyl(x,2.622,.805,.199,.009,.199,amber)
    }else{
      for(const k of [-1,0,1]){
        cyl(x+.204*k,1.011,.974,.172,.042,.172,honey)
        for(const s of [-1,0,1])cyl(x+.204*k+.043*s,1.035,.971+.036*cos(3*s),.036,.012,.036,ink)
      }
      // The cookie is the missing centre of a concentric, double portal.
      for(const [w,z,tint] of [[.484,.396,mint],[.422,.425,honey],[.345,.458,ink],[.279,.486,gold]]){
        disc(x,3.258,z,w,w,.048,tint)
      }
      for(let k=0;k<7;k++){
        const a=k*PI*2/7
        disc(x+.092*sin(a),3.258+.092*cos(a),.517,.033,.033,.016,grape)
      }
      for(const s of [-1,1])spark(x+s*.376,3.191,.453,.118,mint)
    }
  }

  for(const {jar,x,base,z,w,paper} of stock){
    if(jar){
      // A flattened amber flask leaves a broad paper face and a narrow
      // side window. The three-petal stopper doubles as the nectar measure.
      cyl(x,base+.46*w,z,w,.92*w,.916*w,amber)
      oval(x,base+.888*w,z,.996*w,.409*w,.911*w,honey)
      cyl(x,base+w,z,.538*w,.283*w,.539*w,copper)
      cyl(x,base+1.131*w,z,.672*w,.143*w,.669*w,gold)
      for(let k=0;k<3;k++){
        const a=k*PI*2/3
        oval(x+.155*w*sin(a),base+1.221*w,z+.155*w*cos(a),.213*w,.111*w,.213*w,teal)
      }
      box(x,base+.492*w,z+.411*w,.686*w,.687*w,.16*w,cream)
    }else{
      box(x,base+.563*w,z,w,1.126*w,.492*w,paper)
      for(const s of [-1,1]){
        box(x,base+1.178*w,z+s*.127*w,w,.344*w,.038*w,paper,-s*.826)
      }
      box(x,base+1.325*w,z,w*1.031,.083*w,.045*w,paper===plum?mint:gold)
      box(x,base+.036*w,z,.99*w,.051*w,.502*w,paper===plum?wine:teal)
    }
  }
}
