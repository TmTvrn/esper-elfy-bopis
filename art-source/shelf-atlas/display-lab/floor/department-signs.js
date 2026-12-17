// Department names come from the directory. These triples specify fascia,
// accent and enamel colours. The silhouettes share the shelf's solid batch.
const paper='#fff4d5',ink='#171530'
const tones={
  rocket:['#1a356a','#f24338','#ffc537'], lagoon:['#073f58','#10b8ad','#affff0'],
  lime:['#342161','#8646db','#c0f932'], coral:['#712344','#f45476','#ffbf81'],
  night:['#1a204b','#7052df','#75f3ff'], orchard:['#164a4d','#4cb561','#ffda69'],
  rose:['#562352','#e856a6','#ffd093'], pool:['#124574','#33adf1','#ffc73d'],
  brass:['#552542','#d65e34','#ffd777'], fern:['#114c51','#1fb2a3','#ffbb39'],
  berry:['#402061','#9953c5','#ffc6dc'], cobalt:['#132b63','#ff7a29','#8de8ff']
}
// Left and right ends have distinct treatments. The high side points
// toward the main approach and carries the silhouette of the department.
const designs=[
  ['rocket','burst'],['brass','steps'],['pool','towers'],['berry','sprout'],
  ['cobalt','robot'],['rose','crown'],['lagoon','towers'],['coral','gem'],
  ['night','controller'],['lime','cartridge'],['pool','pocket'],['night','signal'],
  ['cobalt','wing'],['rocket','clock'],['coral','burst'],['lagoon','lab'],
  ['rocket','signal'],['berry','crown'],['rose','burst'],['brass','gem'],
  ['lagoon','waterwheel'],['cobalt','bricks'],['orchard','sprout'],['night','stick'],
  ['cobalt','finish'],['pool','wing'],['rocket','bricks'],['lagoon','steps'],
  ['fern','lab'],['lime','bounce'],['pool','bounce'],['brass','wing'],
  ['lime','dpad'],['night','pixel'],['rocket','shield'],['cobalt','glove'],
  ['orchard','towers'],['berry','gem'],['lime','robot'],['rose','sprout'],
  ['coral','bounce'],['lagoon','sprout'],['berry','bounce'],['rocket','steps'],
  ['fern','bricks'],['rose','snowflake'],['brass','towers']
]
export const palette=id=>tones[designs[+id-1][0]]
export const address=b=>b.id+'   '+b.title.toUpperCase()

// Close to the pickup shelves the overhead address leaves the frame. Set
// the same number and title into the existing board or the shelf cornice.
export function shelfAddress(b){
  if(!['17','21','30'].includes(b.id))return
  const [base,,trim]=palette(b.id)
  const ticket=text=>b.prims.find(p=>p.kind==='label'&&p.text===text)
  const plate={text:address(b),bg:base,fg:paper}
  if(b.id==='30'){
    b.prims.push({kind:'box',x:0,y:2.681,z:.498,w:1.952,h:.195,d:.042,color:trim,rx:0,ry:0,rz:0})
    b.prims.push({kind:'label',x:0,y:2.693,z:.523,w:1.884,h:.171,rx:0,ry:0,rz:0,...plate})
  }else if(b.id==='21'){
    Object.assign(ticket('WATERWORKS'),plate)
    Object.assign(ticket('Splashworks · Canal Lock Set'),{text:'Canal Lock Set',h:.062,y:1.536,bg:paper,fg:base})
  }else{
    Object.assign(ticket('Touch & try: small toys'),plate)
    // Move the lower tray's header down to its price rail. The tall
    // backing used to cut across the dinosaur boxes on the upper step.
    const lower=ticket('Nerf Minecraft blasters')
    const board=b.prims.find(p=>p.kind==='box'&&p.x===lower.x&&Math.abs(p.z-lower.z+.008)<.001)
    board.h=.402
    Object.assign(lower,{y:.659,z:-.517,h:.042,w:.62})
    Object.assign(ticket('$14.99'),{x:1.723,w:.159})
    lower.x=1.31
    const title=ticket('Dinosaur museum sets')
    Object.assign(title,{text:'Dinosaur Museum Set',y:1.524,h:.148,w:1.118,z:-1.712,bg:base,fg:paper})
    b.prims.push({kind:'box',x:1,y:1.504,z:-1.751,w:1.155,h:.188,d:.065,
      color:trim,rx:0,ry:0,rz:0})
  }
}

// Cut-outs use box rotations and overlap in depth, with no extra image
// or shader. Seen from behind, the little sculptures retain their colours.
function emblem({box,base,pop,trim},form,x,y,z){
  // Step the relief on both faces so the overlapping pieces never flicker.
  let layer=.195
  const piece=(u,v,w,h,c=trim,a=0,d=.202)=>{
    layer=Math.max(layer+.007,d)
    box(x+u,y+v-h*.5,z,w,h,layer,c,0,a)
  }
  const dot=(u,v,size,c)=>piece(u,v,size,size,c,Math.PI/4)
  if(form==='waterwheel'){
    // Discovery Lab echoes the eight paddles on the canal lock below.
    for(let i=0;i<4;i++)piece(0,.159,.879,.065,paper,i*Math.PI/4)
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      piece(.447*Math.cos(a),.159+.447*Math.sin(a),.133,.233,trim,a)
    }
    dot(0,.159,.274,ink)
    dot(0,.159,.142,paper)
    for(let i=-2;i<=2;i++)piece(.186*i,-.425,.213,.085,trim,i%2?-.394:.394)
  }else if(form==='clock'){
    // The clock and folded gable from the Fold City building set.
    piece(0,.001,.711,.794,trim)
    dot(0,.351,.559,trim)
    for(const k of [-1,1])piece(.207*k,.537,.637,.104,paper,-k*Math.PI/4)
    piece(0,-.39,.894,.111,paper)
    piece(0,-.232,.14,.216,ink)
    for(const a of [0,Math.PI/4])piece(0,.175,.451,.451,ink,a)
    piece(0,.253,.06,.188,paper)
    piece(.062,.134,.17,.062,paper,-.571)
  }else if(form==='pixel'){
    // A chunky coin chaser with two raised feelers and an open stride.
    piece(0,.03,.851,.486,trim)
    piece(0,.311,.631,.16,trim)
    for(const k of [-1,1]){
      piece(k*.271,.455,.13,.132,trim)
      piece(k*.395,.588,.135,.144,trim)
      piece(k*.182,.094,.131,.175,ink)
      piece(k*.49,-.079,.13,.332,trim)
      piece(k*.259,-.265,.141,.137,trim)
      piece(k*.361,-.391,.248,.124,paper)
    }
  }else if(form==='shield'){
    // Hero Hall's shield has a bolt that cuts across the dark inset.
    for(const [width,c] of [[.915,trim],[.682,ink]]){
      piece(0,.334,width,width*.566,c)
      dot(0,.074,width/Math.SQRT2,c)
    }
    piece(-.037,.324,.127,.436,paper,-.588)
    piece(0,.154,.36,.106,paper)
    piece(.034,-.011,.129,.451,paper,-.588)
  }else if(form==='glove'){
    // Tiny Titans' boxing glove with a tucked thumb and laced cuff.
    piece(-.065,.155,.729,.623,trim)
    piece(-.065,.432,.541,.241,trim)
    piece(.325,.072,.264,.432,paper,-.38)
    piece(-.001,-.157,.609,.202,trim)
    piece(-.001,-.342,.681,.242,paper)
    for(const k of [-1,1])piece(0,-.341,.245,.055,ink,k*.57)
    for(const k of [-1,0,1])piece(-.066+k*.16,.428,.049,.108,base)
  }else if(form==='snowflake'){
    // Dress Circle's snow carousel. Six forked arms around a dark jewel.
    for(let i=0;i<3;i++)piece(0,.106,.089,1.091,paper,i*Math.PI/3)
    for(let i=0;i<6;i++)for(const k of [-1,1]){
      const a=Math.PI/2+i*Math.PI/3,b=a+k*.826
      piece(.292*Math.cos(a)+.119*Math.cos(b),.106+.292*Math.sin(a)+.119*Math.sin(b),.253,.076,paper,b)
    }
    dot(0,.106,.287,trim)
    dot(0,.106,.151,ink)
  }else if(form==='lab'){
    // A sloped flask with a rising trail of bubbles.
    for(const k of [-1,1])piece(k*.244,-.119,.117,.657,paper,k*.48)
    piece(0,.199,.282,.279,paper)
    piece(0,.361,.453,.102,trim)
    piece(0,-.239,.527,.302,pop,0,.221)
    piece(0,-.419,.845,.089,paper)
    dot(.041,.664,.162,trim)
    dot(-.168,.866,.098,paper)
  }else if(form==='signal'){
    for(let i=-3;i<=3;i++){
      const h=[.342,.789,1.088,.587,1.326,.933,.452][i+3]
      piece(i*.132,0,.103,h,i%2?pop:trim)
      piece(i*.132,h/2+.081,.103,.059,paper)
    }
  }else if(form==='towers'||form==='bricks'||form==='steps'){
    for(let i=-1;i<=1;i++){
      const h=form==='steps'?.796+.271*i:i===0?1.067:.631
      piece(.324*i,h*.5-.457,.302,h,i===0?trim:pop)
      if(form==='towers'){
        piece(.324*i,h-.472,.267,.262,paper,Math.PI/4,.245)
        piece(.324*i,h-.7,.087,.162,base,0,.232)
      }else piece(.324*i,h-.409,.179,.086,paper)
    }
  }else if(form==='controller'){
    piece(0,.068,.947,.398,trim)
    for(const k of [-1,1])piece(k*.396,-.073,.309,.682,trim,k*.263)
    piece(0,.021,.824,.272,base)
    for(const a of [0,Math.PI/2])piece(-.278,.054,.226,.077,paper,a)
    for(const k of [-1,1])dot(.257+k*.076,.036+k*.047,.083,k===1?pop:paper)
    piece(0,-.166,.187,.203,trim)
    piece(0,-.17,.066,.122,pop)
  }else if(form==='cartridge'){
    piece(0,0,.823,.8,trim)
    piece(0,-.394,.703,.151,pop)
    for(let k=-2;k<=2;k++)piece(k*.111,-.414,.055,.096,paper)
    piece(0,.094,.606,.483,base)
    dot(0,.113,.269,pop)
    dot(0,.143,.124,paper)
    for(const k of [-1,1])piece(k*.248,-.249,.155,.041,base)
  }else if(form==='pocket'){
    piece(0,0,.624,.914,trim)
    piece(.024,.14,.578,.473,base)
    piece(.024,.14,.421,.311,pop)
    dot(-.059,.18,.109,paper)
    for(const a of [0,Math.PI/2])piece(-.141,-.245,.192,.063,base,a)
    for(const k of [-1,1])dot(.149+k*.056,-.247+k*.046,.086,k===1?pop:base)
    piece(0,-.379,.173,.036,paper)
  }else if(form==='stick'){
    piece(0,-.259,.967,.278,trim)
    piece(0,-.324,.808,.069,base)
    piece(.095,.074,.122,.581,paper,-.261)
    piece(-.282,-.063,.202,.125,pop)
    for(const a of [0,Math.PI/4])piece(.179,.374,.404,.404,pop,a)
    dot(.088,.456,.086,paper)
  }else if(form==='dpad'){
    for(const angle of [0,Math.PI/2]){
      piece(0,0,.887,.339,trim,angle)
      piece(0,0,.808,.26,base,angle)
    }
    for(const d of [-.327,.327]){
      dot(d,0,.084,paper)
      dot(0,d,.084,paper)
    }
    dot(0,0,.158,pop)
  }else if(form==='robot'){
    piece(0,-.013,.864,.583,trim)
    piece(0,.001,.683,.342,base,0,.242)
    for(const k of [-1,1]){
      piece(k*.137,.042,.073,.137,paper,0,.26)
      piece(k*.49,-.019,.144,.305,pop)
      piece(k*.236,.397,.102,.357,pop,-k*.493)
      dot(k*.328,.586,.136,paper)
    }
  }else if(form==='sprout'||form==='wing'||form==='crown'){
    for(const k of [-1,1]){
      piece(k*.229,.188,.25,.663,trim,-k*.559)
      if(form==='wing')piece(k*.299,-.175,.109,.599,paper,-k*1.139)
      else dot(k*.4,.494,.136,paper)
    }
    if(form==='crown'){
      piece(0,.082,.207,.773,trim)
      piece(0,-.202,.731,.14,paper)
      dot(0,.105,.18,pop)
    }else dot(0,-.203,.471,pop)
  }else if(form==='finish'){
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)
      piece(i*.193,j*.193,.194,.194,(i+j)%2?ink:paper)
  }else if(form==='bounce'){
    for(const [u,v,d,col] of [[-.335,-.18,.264,trim],[.071,.188,.362,pop],[.387,.678,.196,paper]]){
      piece(u,v,d,d,col)
      dot(u,v,d,col)
    }
    piece(-.335,-.491,.44,.079,paper,.12)
    piece(.087,-.198,.36,.058,trim,.23)
  }else{
    if(form==='burst')for(let i=0;i<4;i++)piece(0,0,.127,1.238,pop,i*Math.PI/4)
    dot(0,0,.681,trim)
    dot(0,.053,.402,base)
    dot(0,.081,.234,paper)
  }
}

export function mast(b,kit){
  const {box,label,base,pop,trim}=kit
  const [,form]=designs[+b.id-1],side=+b.id%2?1:-1
  const top=Math.max(2.85,...b.prims.map(p=>p.y+(p.h||0)))
  // Let the boat's pennant and the sun read below the Discovery Lab plate.
  const y=top+[.432,.49,.561][b.level]+(b.id==='21'?.39:0),z=.42
  const w=Math.min(3.46,1.677+b.title.length*.125)
  const title=-side*.224,num=-side*(w/2+.786)
  // An enamel station plate, a stepped arcade cabinet or a pitched roof.
  for(const u of [num,side*1.57]){
    box(u,2.664,-b.rear-.04,.108,y-2.563,.107,trim)
    box(u,y-.116,(z-b.rear-.04)/2,.098,.143,z+b.rear+.04,base)
  }
  box(0,y-.319,z,4.265,.641,.166,pop)
  if(b.level===0){
    box(0,y-.27,z,4.504,.538,.185,base)
    for(const k of [-1,1])box(k*2.228,y-.342,z,.166,.666,.168,trim)
  }else if(b.level===1){
    box(0,y-.239,z,4.526,.481,.18,base)
    for(let j=-1;j<=1;j++)box(j*.581,y+.319,z,.495,.099,.144,j?pop:trim)
  }else{
    for(const k of [-1,1])box(k*1.014,y+.385,z,2.129,.138,.179,trim,0,-k*.124)
  }
  box(num,y-.399,z,.895,.801,.229,trim)
  // A violet enamel pin at the top of every number plate. Its pale
  // rim clears the digits and keeps the shape legible on dark ceilings.
  for(const [w,d,c] of [[.236,.239,paper],[.161,.257,'#7042c1']]){
    box(num,y+.513-w/2,z,w,w,d,c,0,Math.PI/4)
  }
  box(title,y-.267,z,w+.063,.536,.205,base)
  label(b.id,num,y-.336,z+.119,.784,.672,ink,paper)
  label(b.title.toUpperCase(),title,y-.242,z+.108,w,.484,base,paper)
  // Keep the rear face at the back of the rack. Otherwise the top shelf
  // masks it when the customer is looking up from picking distance.
  const back=-b.back+.173
  if(!b.wall)for(const u of [num,side*1.57])box(u,y-.162,(back-b.rear)/2,.096,.098,-b.rear-back,trim)
  box(0,y-.291,back,3.806,.582,.123,base)
  label(b.id,num,y-.336,back-.093,.784,.672,ink,paper,Math.PI)
  box(num,y-.398,back,.899,.796,.169,trim)
  label(b.title.toUpperCase(),title,y-.242,back-.079,w,.484,base,paper,Math.PI)
  emblem(kit,form,side*2.165,y+.171,z)
  if(+b.id===21)canal(kit)
  if(+b.id===17)marbleRun(kit,-b.rear)
}

// Water from a little header tank runs down the flume, past a bucket
// wheel and through the lock gates above the canal construction kits.
function canal({box}){
  const copper='#ff853e',deep='#144965',ocean='#179dd1',foam='#a1ffec'
  box(0,2.351,.027,3.081,.107,.368,deep)
  box(0,2.459,.047,3.04,.077,.344,ocean)
  box(-1.243,2.515,.082,.421,.321,.253,deep)
  box(-1.243,2.768,.101,.509,.091,.303,copper)
  box(-.788,2.633,.125,.67,.092,.144,foam,0,-.173)
  box(-.529,2.481,.113,.16,.187,.08,foam)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,u=Math.cos(a),v=Math.sin(a)
    box(-.222+.179*u,2.594+.179*v,.218,.31,.047,.11,copper,0,a)
    box(-.222+.335*u,2.542+.335*v,.222,.073,.151,.22,paper,0,a)
  }
  box(-.222,2.538,.294,.164,.164,.137,deep,0,Math.PI/4)
  for(const u of [.304,1.357]){
    box(u,2.478,.094,.083,.361,.168,deep)
    box(u,2.782,.102,.148,.073,.207,copper)
  }
  box(.831,2.516,.075,.631,.127,.249,copper)
  box(.743,2.636,.071,.288,.163,.224,paper)
  box(.743,2.697,.199,.185,.088,.027,deep)
  box(.743,2.808,.077,.359,.063,.253,deep)
}

// Relief on the back of the 017 sample table. The two routes have
// different elevations, leaving the original try-it sign in the middle.
function marbleRun({box},z){
  const yellow='#ffce47',aqua='#4ee2d5',red='#ff584e'
  const wheel=(x,y,r,c)=>{
    for(const a of [0,Math.PI/4])box(x,y-r*.895,z+.107,r*1.79,r*1.79,.096,c,0,a)
    box(x-.034,y+.016,z+.168,r*.492,r*.492,.047,paper,0,.375)
  }
  for(const k of [-1,1]){
    const x=k*1.894
    box(x,1.279,z+.008,2.193,1.519,.049,'#102346')
    const rails=k<0?[[2.482,.187],[2.093,-.207],[1.691,.169]]:[[2.327,-.22],[1.852,.218]]
    for(const [i,[h,a]] of rails.entries()){
      box(x,h-.046,z+.075,1.789,.092,.149,i%2?yellow:aqua,0,a)
      const dx=(k<0?1:-1)*(.29-i*.391)
      wheel(x+dx,h+.193+Math.tan(a)*dx,.116,i%2?red:yellow)
      box(x+Math.sign(a)*.86,h+.107,z+.081,.099,.302,.157,red)
    }
  }
  wheel(1.103,2.453,.217,red)
  for(const k of [-1,1])box(2.718+k*.102,2.533,z+.084,.091,.201,.118,yellow,0,-k*.631)
}

export function endSign(b,{box,label,base,pop,trim},side,z,w,top,edge){
  const face=side*Math.PI/2,x=side*(edge-.069),v=side*(edge-.005)
  const name=b.title.toUpperCase()
  box(x,top,z,.12,.692,w,base)
  box(x,top+.698,z,.129,.069,w,trim)
  label(b.id,v,top+.376,z,w-.028,.302,ink,paper,face)
  label(name,v,top+.035,z,w-.028,.294,base,paper,face)
  if(b.level===0)box(x,top-.016,z,.133,.045,w,pop)
  else if(b.level===1)for(let j=-1;j<=1;j++)box(x,top+.78,z+j*w*.305,.114,j?.073:.154,w*.23,pop)
  else for(const k of [-1,1])box(x,top+.823,z+k*.237*w,w*.521,.113,.116,pop,face,-k*side*.256)
}
