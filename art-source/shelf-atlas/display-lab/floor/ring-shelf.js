// 020's monster assortment meets the little ring on the right of 043.
// The hanging figures use the folded card and gathered film of 03-sofubi.
const ink='#120b29',plum='#32114c',navy='#152057',ocean='#105072'
const pink='#ff3694',wine='#851250',red='#f32643',orange='#ff672d'
const sky='#2a80fd',mint='#15f6d5',ice='#a4ecff',lilac='#9677ff'
const brass='#be591d',gold='#ffc327',lemon='#ffef52',cream='#fff7dc'
const sides=[-1,1],{PI,sin,cos}=Math
const gorm={id:'gorm_the_guzzler',name:'GORM THE GUZZLER'}
const gullet={id:'lord_gullet',name:'LORD GULLET'}

export function vinylRing(kit){
  const {put,box,ball,figure,art,logo,label}=kit
  const disk=(x,y,z,w,h,c)=>put('rod',x,y,z,w,.004,h,c,PI/2)
  const gem=(x,y,z,w,h,c)=>put('gem',x,y,z,w,h,.012,c)
  function line([x,y,z],[u,v,b],d,c){
    const dx=u-x,dy=v-y,dz=b-z
    put('rod',(x+u)/2,(y+v)/2,(z+b)/2,d,Math.hypot(dx,dy,dz)+d*.28,d,c,
      Math.atan2(Math.hypot(dx,dz),dy),Math.atan2(dx,dz))
  }
  function flash(x,y,z,d,c){
    for(const a of [0,PI/2])put('gem',x,y,z,.265*d,d,.008,c,0,0,a)
    ball(x,y,z+.003,.141*d,cream)
  }
  box(0,1.365,.014,5.916,2.724,.022,ink)
  box(0,.043,.329,5.917,.082,.642,ink)
  box(0,.063,.65,5.886,.02,.009,gold)
  for(const s of sides){
    const c=s<0?mint:pink
    box(s*2.934,1.367,.278,.041,2.707,.506,plum)
    box(s*2.934,1.367,.534,.031,2.701,.016,c)
    box(s*2.351,1.394,.039,1.102,2.586,.021,s<0?navy:plum)
    box(s*1.782,1.394,.087,.034,2.584,.112,c)
  }

  // Two silkscreen circles, banks of bulbs and a deep ink gutter leave
  // space between the champions. The audience sees both of them head on.
  for(const s of sides){
    const x=s*.704,c=s<0?mint:pink
    disk(x,1.371,.029,1.244,1.244,s<0?ocean:wine)
    disk(x,1.371,.034,1.132,1.132,c)
    disk(x,1.371,.039,1.088,1.088,s<0?navy:plum)
    for(let i=0;i<3;i++){
      const u=s*(1.284+.126*i)
      gem(u,1.926+.091*i,.043,.062,.204,c)
      flash(s*(.812+.133*i),2.011+.157*i,.084,.071+.029*i,lemon)
    }
    const u=s*1.412
    box(u,2.421,.136,.485,.274,.128,navy,0,0,s*.296)
    for(const j of sides)for(let i=-1;i<=1;i++){
      const a=u+i*.137,b=2.424+j*.061+i*s*.041
      disk(a,b,.211,.118,.118,s<0?sky:red)
      ball(a,b,.236,.086,j<0?cream:lemon)
    }
  }
  logo('ring',0,2.331,.31,2.108,.687)

  // Colour-coded padded corners. The back ropes stand tall and the two
  // fine front cords dip over the apron to keep the sculpts visible.
  box(0,.442,.329,3.462,.709,.59,navy)
  box(0,.755,.334,3.485,.071,.611,red)
  box(0,.806,.334,3.476,.042,.614,cream)
  box(0,.768,.644,3.451,.013,.009,lemon)
  for(const s of sides){
    const x=s*1.529,c=s<0?sky:red
    for(const v of [.092,.589]){
      put('rod',x,1.183,v,.073,.769,.073,navy)
      put('bead',x,1.577,v,.097,.079,.097,c)
      for(let j=0;j<3;j++){
        const h=1.046+j*.228
        put('rod',x,h,v,.091,.156,.091,c)
        put('bead',x-s*.077,h,v,.156,.093,.095,ink)
        put('rod',x,h-.061,v,.093,.019,.093,cream)
        if(v<.2)line([x,h,v],[x,h,.589],.024,j===1?cream:c)
      }
    }
    box(s*1.529,.855,.341,.211,.057,.568,c)
    for(const [h,r,c] of [[1.046,.881,cream],[1.274,.968,gold]]){
      line([x-s*.099,h,.614],[s*1.043,r+.062,.644],.013,c)
      line([s*1.043,r+.062,.644],[0,r,.644],.013,c)
    }
  }
  for(let i=0;i<3;i++){
    const y=1.046+i*.228
    line([-1.523,y,.056],[1.523,y,.056],.018,[sky,cream,red][i])
  }
  // A sprung blue corner raises Gorm's broad grin to the level of
  // Gullet's jaws. Leave room between the rear and front ropes for
  // both casts, including the back of Gorm's belt.
  const spring=-.709
  for(const s of sides){
    const u=spring+s*.184
    put('rod',u,.923,.339,.212,.186,.22,navy)
    for(let i=0;i<3;i++)put('rod',u,.864+i*.054,.339,.231,.024,.245,mint)
  }
  put('rod',spring,1.019,.339,.842,.074,.532,sky)
  put('rod',spring,1.06,.339,.852,.019,.547,ice)
  figure(gorm.id,spring,1.07,.349,.703,.181)
  figure(gullet.id,.682,.828,.351,.883,-.047)
  // The referee's enamel badge hangs between the two spotlights.
  const badge=1.789
  for(const [d,z,c] of [[.353,.127,gold],[.313,.149,ink]])box(0,badge,z,d,d,.023,c,0,0,PI/4)
  label('VS',0,badge,.166,0,.254,.151,ink,lemon)

  // The team names sit above the leather belt. The buckle is a miniature
  // enamel crown with a ruby at its centre and brass snaps down the strap.
  box(0,.392,.619,2.413,.587,.031,ink)
  box(0,.355,.637,2.28,.249,.009,brass)
  box(0,.355,.644,2.251,.206,.005,plum)
  for(const s of sides){
    const c=s<0?mint:pink
    label(s<0?gorm.name:gullet.name,s*.751,.624,.648,0,s<0?1.185:.921,.112,ink,c)
    for(let i=0;i<3;i++)for(const j of sides){
      disk(s*(.824+i*.112),.356+j*.048,.65,.043,.043,gold)
    }
    for(const [d,z,tint] of [[.321,.644,brass],[.266,.649,gold],[.202,.654,wine]]){
      disk(s*.529,.356,z,d,d,tint)
    }
    gem(s*.529,.356,.653,.114,.163,lemon)
    const x=s*1.474
    box(x,.399,.634,.426,.618,.019,plum)
    art('020-03',x,.399,.65,0,.383,.582)
  }
  for(const [w,h,z,c] of [[.864,.491,.64,brass],[.801,.459,.645,gold],[.7,.384,.65,navy]]){
    disk(0,.355,z,w,h,c)
  }
  for(let i=-1;i<=1;i++){
    box(.117*i,.369,.654,.091,i?.164:.201,.004,gold,0,0,-i*.409)
    disk(.153*i,i?.447:.474,.656,.053,.053,lemon)
  }
  box(0,.289,.655,.318,.056,.004,gold)
  gem(0,.349,.653,.084,.103,red)

  // The tucked ends of each clear bag meet at the heat seal. A crease
  // catches the light where the bag swells around each different sculpt.
  function bag(x,y,name,card,burst,glint,width,front,figures){
    const base=y+.032,top=y+.9,fold=.411
    const a=width/2
    for(const s of sides){
      const edge=[
        [x+s*.427,top,fold],[x+s*(a-.039),top-.095,front-.087],
        [x+s*a,top-.306,front-.052],[x+s*(a-.022),base+.217,front-.036],
        [x+s*(a+.008),base+.041,fold+.051],[x+s*.413,base,fold]
      ]
      for(let i=1;i<edge.length;i++)line(edge[i-1],edge[i],.013,i===3?ice:glint)
      line(edge[1],[x+s*(a-.084),top-.186,front-.043],.009,cream)
      line(edge[4],[x+s*(a-.069),base+.135,front-.011],.012,ice)
      line(edge[2],[x+s*(a-.039),base+.488,front],.009,cream)
      line([x+s*.398,base,fold],[x+s*.303,base+.056,front-.031],.012,glint)
    }
    box(x,base,fold,.841,.021,.043,glint)
    box(x,base+.017,fold,.813,.009,.048,ice)
    // Fold-over card, two staples, a punched eyelet and a two-ink fan.
    box(x,top+.139,fold,1.002,.286,.043,card)
    box(x,top+.263,fold+.024,.992,.024,.009,burst)
    for(let i=0;i<6;i++){
      const angle=.1+i*PI/6
      put('gem',x-.132,top+.117,.442,.618,.103,.008,burst,0,0,angle*.264-.298)
    }
    logo('ring',x-.142,top+.124,.46,.546,.181)
    label('怪獣ソフビ',x+.303,top+.178,.459,0,.345,.096,cream,card)
    disk(x,top+.251,.448,.048,.048,ink)
    put('rod',x,top+.251,.265,.02,.414,.02,ice,PI/2)
    ball(x,top+.251,.486,.044,gold)
    for(const s of sides)box(x+.423*s,top+.023,.446,.061,.009,.01,ice)
    label(name,x,base+.064,front+.009,0,.656,.092,card,cream)
    for(const [id,dx,lift,z,size,yaw] of figures){
      // Turn the foot of the Ricketback card into a shallow shoe tray.
      if(id==='ricketback'){
        box(x,base+.057,fold,.589,.075,.033,card)
        box(x,base+lift-.009,fold,.59,.018,.277,glint)
      }
      if(id==='tonguesling'){
        box(x,base+.058,fold,.719,.076,.033,card)
        box(x,base+lift-.009,.39,.72,.018,.504,glint)
      }
      figure(id,x+dx,base+lift,z,size,yaw)
    }
  }
  bag(-2.351,1.441,'TONGUESLING',navy,sky,ice,.842,.631,[
    ['tonguesling',0,.113,.38,.735,.14]
  ])
  bag(2.351,1.441,'RICKETBACK',wine,orange,lilac,.762,.611,[
    ['ricketback',0,.112,.357,.749,-.16]
  ])
  // A practice bag hangs from two chains. The belt and gloves clip
  // onto a narrow folded insert under the header.
  bag(-2.351,.11,'TRAINING KIT',wine,pink,lilac,.862,.639,[])
  const punch=-2.539
  for(const s of sides)line([punch+s*.083,.812,.371],[punch,1.023,.397],.022,gold)
  put('rod',punch,.592,.368,.304,.43,.299,red)
  for(const y of [.42,.789]){
    put('rod',punch,y,.368,.312,.08,.31,wine)
    put('rod',punch,y,.368,.317,.019,.313,gold)
  }
  put('rod',punch,.607,.368,.311,.148,.306,cream)
  gem(punch,.608,.533,.113,.134,red)
  const gloves=-2.161
  box(gloves,.69,.255,.314,.697,.038,plum)
  box(gloves,.994,.321,.281,.039,.171,wine)
  for(const s of sides){
    const x=gloves+s*.091
    put('bead',x,.72,.367,.18,.237,.226,sky,0,0,-s*.201)
    ball(x-s*.046,.68,.46,.098,ice)
    box(x,.609,.369,.162,.069,.173,navy)
    box(x,.617,.461,.116,.029,.015,lemon)
  }
  box(gloves,.445,.378,.363,.123,.109,brass)
  disk(gloves,.445,.444,.244,.208,gold)
  disk(gloves,.445,.45,.195,.157,wine)
  gem(gloves,.445,.46,.078,.114,lemon)

  // Two tiers keep the silhouettes separate in the take-home ring.
  // The pair in the bag always matches the champions on stage.
  bag(2.351,.11,'CHAMPION PAIR',navy,sky,ice,.92,.592,[
    [gorm.id,-.208,.172,.363,.381,.125],
    [gullet.id,.191,.348,.371,.393,-.044]
  ])
  for(const s of sides){
    const x=2.351+(s<0?-.208:.191),h=s<0?.314:.49
    const riser=h-.044
    box(x,(riser+.218)/2,.367,.381,riser-.218,.299,navy)
    box(x,h-.022,.367,.385,.044,.334,s<0?mint:pink)
  }
}
