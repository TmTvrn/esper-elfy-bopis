// The clocks and the folding landscape sets are from 028 and 032.
// The second shelf visits the hat, card arch and mirror from 004
// with Pocket Circus performers and the original troupe boxes in 015.
const {PI,sin,cos}=Math
const gold='#ffc339',ivory='#fff3cb',brass='#be6421',ink='#110f32'
const pink='#ff3879',grape='#521e70',blue='#263898',aqua='#57f4ea'
const red='#e3273d',wine='#81163b',plum='#36133e',sky='#79ddff'

function casework({box},back,edge,rim){
  box(0,1.352,.019,5.89,2.704,.014,back)
  for(const s of [-1,1]){
    box(s*2.912,1.391,.297,.064,2.604,.537,edge)
    box(s*2.912,1.395,.574,.042,2.59,.022,rim)
  }
  for(const y of [.054,.795]){
    box(0,y,.329,5.89,.108,.623,edge)
    box(0,y+.017,.648,5.89,.026,.017,rim)
  }
}

export function timeTrial(kit){
  const {put,box,ball,art,label,logo,figure}=kit
  const dark='#15134a',orchid='#b997ff',pool='#15668d',berry='#982063'
  const disk=(x,y,z,d,t,c)=>put('rod',x,y,z,d,t,d,c,PI/2)
  casework(kit,ink,dark,aqua)
  const cast=[
    ['ronin_rewind_3d','ROGUE REWIND',berry,pink,1.003,.153,.352,2.418,5],
    ['cerebrax_3d','CEREBRAX',grape,orchid,1.313,0,.361,2.631,7],
    ['harvester_3d','HARVESTER',pool,aqua,1.123,-.108,.348,2.487,4]
  ]

  // Each take-home set opens like a book. The left page is a shallow
  // scenery carton. The right is a deeper, open-front figure tray.
  for(let i=0;i<6;i++){
    const [id,name,paper,foil]=cast[i%3]
    const x=(i-2.5)*.952,z=.553+.034*(i%3)
    const u=x-.198,v=x+.263
    box(x,.418,z-.392,.933,.62,.055,paper)
    box(x,.145,z-.208,.935,.074,.416,dark)
    box(u,.431,z-.147,.517,.486,.283,dark)
    box(u,.39,z,.514,.387,.014,gold)
    art(i<3?'028-06':'032-04',u,.39,z+.019,0,.493,.37)
    logo('trial',u,.651,z+.015,.445,.143)
    box(x+.072,.428,z-.197,.025,.591,.414,brass)
    box(x+.078,.435,z+.013,.019,.544,.011,gold)
    box(x+.454,.432,z-.209,.026,.576,.408,paper)
    box(v,.699,z-.193,.375,.058,.395,paper)
    disk(v,.474,z-.353,.324,.011,foil)
    put('rod',v,.207,z-.178,.337,.051,.329,foil)
    figure(id,v,.233,z-.174,.433)
    label(name,x,.145,z+.026,0,.745,.073,dark,ivory)
  }

  // Full-size selector cards. The little meter is die-cut into the side
  // rail so Ronin's folded wings have the whole depth of the centre slot.
  cast.forEach(([id,name,paper,foil,size,turn,z,top,n],i)=>{
    const x=-2.344+1.065*i,base=i===0?1.179:1.105
    const mid=(top+.85)/2
    box(x,mid,.035,1.026,top-.85,.017,paper)
    box(x,mid,.048,.856,top-1.017,.008,['#d14164','#8656aa','#3583b3'][i])
    box(x,top-.021,.073,.801,.075,.063,paper)
    box(x,top-.019,.108,.249,.03,.016,ink)
    box(x,top-.128,.061,.833,.024,.016,foil)
    for(const s of [-1,1]){
      const u=x+s*.456
      box(u,mid,.14,.057,top-.875,.175,paper)
      box(u,mid,.235,.024,top-.878,.019,foil)
      box(x+s*.409,top-.069,.142,.142,.065,.181,paper,0,0,-s*.769)
      box(x+s*.363,top-.212,.254,.117,.042,.036,ivory,0,0,-s*.807)
    }
    const rail=x-.367
    box(rail,1.614,.216,.095,.881,.055,ink)
    for(let j=0;j<8;j++){
      box(rail,1.247+.105*j,.254,.068,.071,.019,j<n?foil:blue,0,0,.194)
    }
    // A pressed hourglass on the badge matches the one in the wordmark.
    const badge=x+.345
    disk(badge,1.297,.258,.222,.042,gold)
    disk(badge,1.297,.289,.182,.023,ink)
    for(const s of [-1,1]){
      put('spire',badge,1.297+s*.031,.317,.084,.068,.021,foil,0,0,s>0?PI:0)
      box(badge,1.297+s*.067,.319,.106,.013,.024,ivory)
    }
    // Minute marks around the top segment of each open well.
    for(let t=-4;t<=4;t++){
      const a=t*.291
      box(x+.376*sin(a),top-.564+.368*cos(a),.06,.021,t%2?.04:.086,.01,
        t%2?foil:ivory,0,0,-a)
    }
    const h=base-.849
    box(x,.849+h/2,.345,1.022,h,.586,paper)
    box(x,base-.019,.349,1.027,.035,.59,foil)
    box(x,.963,.639,.948,.139,.019,ink)
    label(name,x,.962,.655,0,.894,.129,ink,ivory)
    figure(id,x+(i===0?.043:.021),base+.002,z,size,turn)
  })

  // A cutaway stopwatch. Its stem, two pushers and the gear trains sit
  // behind the enamel scale. The title crosses its lower quadrant.
  const cx=1.622,cy=1.698
  for(const [x,y,r,c] of [[.757,1.25,.314,pink],[2.453,1.321,.372,aqua],[2.527,2.037,.237,gold]]){
    for(let j=0;j<6;j++){
      box(x,y,.11,r*2,r*.302,.119,brass,0,0,j*PI/6)
    }
    disk(x,y,.174,r*1.639,.033,gold)
    disk(x,y,.198,r*1.244,.019,dark)
    for(let j=0;j<3;j++)box(x,y,.213,r*1.304,.041,.017,gold,0,0,j*PI/3)
    disk(x,y,.234,r*.638,.037,brass)
    disk(x,y,.262,r*.393,.022,c)
  }
  for(const s of [-1,1]){
    const a=s*.81
    put('rod',cx+.822*sin(a),cy+.822*cos(a),.25,.162,.218,.16,brass,0,0,-a)
    put('rod',cx+.931*sin(a),cy+.931*cos(a),.25,.269,.092,.228,s<0?pink:aqua,0,0,-a)
  }
  put('rod',cx,2.551,.25,.197,.162,.2,brass)
  put('rod',cx,2.625,.25,.391,.142,.294,gold)
  for(let i=-3;i<=3;i++)box(cx+i*.041,2.623,.393-.005*i*i,.018,.102,.019,brass)
  for(const [d,z,t,c] of [[1.658,.238,.248,brass],[1.615,.372,.035,gold],
    [1.493,.401,.023,blue],[1.424,.421,.026,ink],[1.075,.442,.013,dark]]){
    disk(cx,cy,z,d,t,c)
  }
  for(let j=0;j<36;j++){
    const a=j*PI/18,major=j%3===0
    box(cx+.628*sin(a),cy+.628*cos(a),.459,major?.048:.021,major?.129:.059,.022,
      major?gold:aqua,0,0,-a)
  }
  for(const [a,r,w,c] of [[-.839,.424,.072,ivory],[.624,.622,.046,pink]]){
    box(cx+r*.397*sin(a),cy+r*.397*cos(a),.488,w,r*1.166,.029,c,0,0,-a)
    put('gem',cx+r*sin(a),cy+r*cos(a),.502,.107,.165,.044,c,0,0,-a)
  }
  disk(cx,cy,.527,.199,.054,gold)
  ball(cx,cy,.567,.111,aqua)
  logo('trial',cx,1.343,.643,2.442,.787)
}

export function pocketCircus(kit){
  const {put,box,ball,art,label,logo,figure}=kit
  const marcel='copycat_marcel_3d',walker='stumbleshanks',jumper='snickerling'
  const drum=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  const glint=(x,y,z,w,c)=>{
    put('gem',x,y,z,w,w*.24,.017,c)
    put('gem',x,y,z+.005,w*.312,w*1.448,.018,c)
  }
  casework(kit,plum,wine,gold)

  // Three books of magic, three window boxes and two wide play sets.
  for(const [i,id] of ['004-01','004-02','004-03','015-05','015-06'].entries()){
    const book=i<3,w=book?.417:.971,z=.617-.031*(i%3)
    const x=book?-2.642+.441*i:1.381+.991*(i-3)
    box(x,.417,z-.188,w,.618,.376,book?wine:red)
    art(id,x,.417,z+.01,0,w-.012,.607)
  }
  const performers=[[walker,'STUMBLESHANKS',blue],[jumper,'SNICKERLING',grape],[marcel,'COPYCAT MIRRO',ink]]
  performers.forEach(([id,name,tint],i)=>{
    const x=-1.111+i*.789,z=.589+.033*(i%2)
    box(x,.417,z-.407,.765,.618,.034,tint)
    for(const s of [-1,1]){
      box(x+s*.362,.417,z-.215,.039,.616,.422,red)
      box(x+s*.354,.426,z+.006,.021,.571,.019,gold)
      put('bead',x+s*.284,.553,z-.047,.134,.211,.077,wine,0,0,-s*.616)
      glint(x+s*.256,.361,z-.372,.112,gold)
    }
    box(x,.155,z-.198,.764,.094,.41,wine)
    box(x,.664,z-.201,.764,.126,.41,red)
    logo('circus',x,.649,z+.027,.457,.164)
    label(name,x,.154,z+.03,0,.656,.083,wine,ivory)
    figure(id,x,.203,z-.202,.391)
  })

  // The cards at either end of the fan tilt out from the brim. Print
  // pips at local card coordinates so they follow the corners exactly.
  const hat=-1.909
  function card(x,y,z,a,tint,face=ivory){
    box(x,y,z,.64,1.079,.014,gold,0,0,a)
    box(x,y,z+.012,.602,1.041,.01,face,0,0,a)
    for(const u of [-.198,.198])for(const v of [-.395,.395]){
      const px=x+u*cos(a)-v*sin(a),py=y+u*sin(a)+v*cos(a)
      put('gem',px,py,z+.021,.098,.158,.014,tint,0,0,a)
    }
    put('gem',x,y,z+.024,.369,.533,.021,tint,0,0,a)
    put('gem',x,y,z+.037,.219,.312,.011,gold,0,0,a)
  }
  card(hat-.438,1.939,.038,.481,red)
  card(hat+.438,1.937,.04,-.481,ink)
  card(hat,2.132,.079,.056,gold,blue)
  // The whole high wire packs into the silk hat. The turned-up shoes
  // of Stumbleshanks balance on a tiny wheeled carriage over the brim.
  drum(hat,1.062,.339,1.192,.422,.511,ink)
  drum(hat,.874,.339,1.239,.048,.543,grape)
  drum(hat,1.238,.339,1.218,.149,.536,red)
  drum(hat,1.174,.339,1.228,.029,.547,gold)
  drum(hat,1.329,.339,1.587,.094,.612,ink)
  drum(hat,1.358,.339,1.598,.025,.619,blue)
  drum(hat,1.381,.339,1.094,.015,.491,plum)
  for(let j=-2;j<=2;j++){
    const a=j*.388
    glint(hat+.574*sin(a),1.034,.342+.264*cos(a),j%2?.067:.111,gold)
  }
  box(hat,1.241,.579,.827,.109,.069,red)
  label('HIGH WIRE',hat,1.241,.616,0,.795,.094,red,ivory)
  for(const s of [-1,1]){
    const post=hat+s*.615
    drum(post,1.491,.412,.051,.231,.051,red)
    ball(post,1.611,.412,.096,gold)
    box(hat+s*.389,1.528,.412,.461,.023,.022,ivory,0,0,s*.269)
    put('rod',hat+s*.153,1.503,.438,.081,.171,.081,blue,PI/2)
    put('rod',hat+s*.153,1.503,.532,.049,.025,.049,gold,PI/2)
    glint(hat+s*.716,1.755,.341,.15,gold)
    glint(hat+s*.627,1.89,.341,.061,ivory)
  }
  box(hat,1.465,.412,.356,.023,.022,ivory)
  box(hat,1.554,.432,.503,.049,.316,gold)
  figure(walker,hat-.073,1.579,.371,1.027,.259)

  // Three cups. Snickerling's spiral tail springs from the overturned
  // middle cup. The missing ball has escaped beside the right one.
  const table=.039
  box(table,1.746,.041,1.918,1.782,.024,wine)
  for(let j=-4;j<=4;j++){
    put('bead',table+j*.204,2.483,.081,.24,.394,.085,j%2?ivory:red)
  }
  logo('circus',table,2.281,.522,2.203,.791)
  box(table,.931,.333,1.977,.163,.566,red)
  box(table,1.011,.337,2.007,.047,.603,gold)
  for(let j=-5;j<=5;j++)if(Math.abs(j)>=3)ball(table+.18*j,.921,.62,.054,ivory)
  label('THREE CUPS',table,.926,.623,0,.882,.108,red,ivory)
  for(let i=-1;i<=1;i++){
    const x=table+.606*i,y=1.035,z=i?.391:.307
    drum(x,y+.108,z,.322,.214,.301,i?blue:grape)
    drum(x,y+.029,z,.388,.057,.355,gold)
    drum(x,y+.193,z,.338,.044,.318,red)
    drum(x,y+.223,z,.312,.021,.293,gold)
    glint(x,y+.122,z+.155,.084,ivory)
  }
  ball(table-.806,1.494,.324,.131,red)
  ball(table-.607,1.65,.337,.117,gold)
  ball(table+.827,1.103,.457,.135,ivory)
  drum(table-.04,1.28,.315,.397,.023,.311,aqua)
  figure(jumper,table,1.292,.339,.581,.087)
  glint(table+.662,1.563,.239,.16,gold)
  glint(table+.484,1.751,.222,.084,ivory)

  // Marcel's narrow mirrored theatre has a scalloped red velvet valance,
  // a brass proscenium and diagonal silvering clear of his porcelain mask.
  const stage=1.969
  for(const [w,h,z,c] of [[1.658,1.763,.083,wine],[1.512,1.64,.12,gold],
    [1.404,1.556,.159,blue],[1.295,1.492,.192,'#4177a8']]){
    put('rod',stage,1.797,z,w,.058,h,c,PI/2)
  }
  for(const s of [-1,1]){
    for(const j of [0,1]){
      box(stage+s*(.391+.083*j),1.748+s*.129,.231,j?.021:.065,.564,.015,sky,0,0,-.399)
    }
    const u=stage+s*.687
    box(u,1.537,.282,.141,1.363,.345,wine)
    box(u,1.532,.457,.042,1.24,.021,gold)
    put('bead',u-s*.065,2.105,.356,.234,.81,.196,red,0,0,-s*.171)
    put('bead',u-s*.103,1.373,.353,.245,.74,.203,red,0,0,s*.113)
    drum(u-s*.062,1.724,.356,.218,.081,.218,gold)
    glint(u-s*.06,1.726,.479,.122,ivory)
  }
  for(let j=-5;j<=5;j++){
    const a=j*.267
    ball(stage+.783*sin(a),1.797+.844*cos(a),.267,.069,j%2?gold:ivory)
  }
  drum(stage,.953,.355,1.541,.206,.568,red)
  drum(stage,1.034,.355,1.592,.045,.581,gold)
  label('MIRROR ACT',stage,.941,.653,0,.968,.111,red,ivory)
  figure(marcel,stage,1.058,.418,1.413,.052)
}
