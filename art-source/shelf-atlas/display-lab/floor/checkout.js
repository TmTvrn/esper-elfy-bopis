// The night porters work side by side under the upper ramp. Customers
// enter from +Z, leave toward the front cross aisle and turn for the doors.
const ink='#21173f', grape='#643699', violet='#985bd8', paper='#fff4cc'
const gold='#ffbe49', coral='#ff647c', jade='#087b81', mint='#70f8d9'
const pi=Math.PI
export const till={x:-9.6,z:8.8,width:2.2,depth:1.3}
export const checkoutStop={name:'Owl Post Checkout',x:till.x,z:13.68,yaw:0,pitch:.018}
export const lanes=[
  {side:-1,number:'01',name:'EXPRESS',paint:grape,light:coral},
  {side: 1,number:'02',name:'FAMILY',paint:jade,light:mint}
].map(lane=>({...lane,x:till.x+lane.side*1.7}))

export function checkout({box,put,ball,label,solid}){
  const {x,z,width,depth}=till
  solid(checkoutStop.name,x-width/2,x+width/2,z-depth/2,z+depth/2,0,3.69)
  const pole=(u,y,v,d,h,color)=>put('rod',u,y,v,d,h,d,color)
  const oval=(u,y,v,w,h,d,color)=>put('bead',u,y,v,w,h,d,color)
  const disk=(u,y,v,d,h,color)=>put('rod',u,y,v,d,h,d,color,pi/2)

  // The punched ticket reads from the queues and again from the entrance.
  box(x,3.04,z,2.17,.62,.19,ink)
  for(const side of [-1,1]){
    label('CHECKOUT',x,3.04,z+side*.104,side===1?0:pi,1.88,.42,ink,paper)
    box(x,3.04+side*.262,z,2.16,.042,.226,gold)
    for(const k of [-1,1])for(let i=-2;i<=2;i++)ball(x+k*1.023,3.04+i*.101,z+side*.099,.066,gold)
  }
  // Brass-edged parcel counter below the two perches. The rear panel
  // separates the lane numbers from the drive-up wayfinding behind them.
  box(x,1.691,z-.516,1.626,2.067,.079,ink)
  box(x,.352,z+.012,1.034,.686,1.18,grape)
  for(const y of [.085,.666])box(x,y,z+.012,1.041,.079,1.219,gold)
  for(const side of [-1,1]){
    label('OWL POST',x,.416,z+side*.611+.012,side===1?0:pi,.87,.191,grape,paper)
    box(x,.257,z+side*.607+.012,.2,.026,.016,gold)
    for(const k of [-1,1]){
      put('gem',x+k*.184,.254,z+side*.61+.012,.08,.089,.039,mint)
      for(let j=0;j<3;j++){
        box(x+k*.466,2.052+j*.196,z+side*.09-.516,.051,.052,.026,gold,0,0,pi/4)
      }
    }
  }
  // The entrance looks straight at the back of the counter. An enamel
  // parcel flies over a punched ticket. On this face +X points to the
  // viewer's left, toward the central doors and the Luna Line crossing.
  const back=z-.56
  for(const s of [-1,1]){
    box(x+s*.783,1.69,back, .03,2.04,.017,gold)
    box(x,1.69+s*1.004,back,1.58,.03,.017,gold)
    for(let i=0;i<4;i++)disk(x+s*.694,1.69+i*.236,back-.011,.052,.016,i%2?paper:gold)
  }
  disk(x,2.08,back-.004,.98,.024,grape)
  disk(x,2.08,back-.018,.891,.019,gold)
  disk(x,2.08,back-.029,.84,.013,ink)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const u=x+s*(.415-.038*j),h=2.177-j*.086
      box(u,h,back-.041,.402-.062*j,.083,.009,gold,0,0,s*.29)
      box(u,h+.004,back-.049,.377-.062*j,.055,.008,j===2?mint:paper,0,0,s*.29)
    }
    // Double loop on the ribbon.
    for(const [d,color,dz] of [[.12,gold,.04],[.068,ink,.052]])
      disk(x+s*.077,2.292,back-dz,d,.012,color)
  }
  box(x,2.05,back-.06,.496,.327,.014,coral)
  box(x,2.177,back-.069,.543,.093,.011,paper)
  box(x,2.035,back-.075,.09,.385,.008,gold)
  put('gem',x,2.19,back-.082,.127,.145,.014,mint)
  for(const s of [-1,1]){
    put('gem',x+s*.411,2.447,back-.026,.094,.146,.024,gold)
    put('gem',x+s*.539,2.39,back-.016,.052,.079,.024,paper)
  }
  box(x,1.256,back-.009,1.399,.629,.024,jade)
  label('EXIT',x-.157,1.311,back-.035,pi,.793,.328,jade,paper)
  label('LUNA LINE',x, .82,back-.019,pi,1.128,.184,ink,mint)
  box(x+.396,1.289,back-.035,.327,.063,.018,paper)
  for(const s of [-1,1])box(x+.501,1.289+s*.074,back-.039,.235,.065,.019,paper,0,0,-s*.746)
  for(const s of [-1,1])box(x,1.256+s*.297,back-.027,1.399,.032,.019,mint)

  // The winged envelope doubles as the crest above both cashiers.
  box(x,2.335,z-.437,.413,.264,.087,gold)
  box(x,2.335,z-.389,.383,.232,.017,paper)
  for(const k of [-1,1]){
    box(x+k*.089,2.385,z-.376,.222,.027,.017,grape,0,0,k*.589)
    for(let j=0;j<3;j++){
      box(x+k*(.303-j*.018),2.433-j*.064,z-.424,.161-j*.021,.035,.054,mint,0,0,k*.255)
    }
  }
  disk(x,2.326,z-.355,.1,.031,coral)
  // A crescent and two four-point stars top the ticket.
  disk(x,3.47,z,.392,.104,gold)
  disk(x+.065,3.535,z,.31,.118,ink)
  for(const lane of lanes){
    const {side:s,paint,light,number,name}=lane
    const u=x+s*.783
    for(const [w,h] of [[.256,.093],[.095,.302]])put('gem',x+s*.396,3.5,z,w,h,.104,paper)
    pole(u,1.75,z-.453,.083,2.22,ink)
    for(const y of [1.14,2.13,2.69])pole(u,y,z-.453,.14,.097,gold)
    box(u,2.76,z-.235,.087,.086,.55,gold)
    // Lane badges hang directly above the belt, clear of cart turns.
    disk(u,2.426,z-.357,.62,.134,gold)
    disk(u,2.426,z-.27,.543,.063,paint)
    label(number,u,2.426,z-.23,0,.399,.308,paint,paper)
    box(u,1.992,z-.334,.907,.24,.089,ink)
    label(name,u,1.992,z-.278,0,.853,.199,ink,light)

    // One shelf of bags, a short ribbed belt and a side-facing card reader.
    box(u,.427,z,.612,.814,1.244,paint)
    for(const y of [.117,.781])box(u,y,z,.624,.046,1.258,gold)
    box(u,.872,z,.634,.112,1.3,ink)
    for(let i=0;i<12;i++)box(u,.932,z+.565-i*.071,.495,.016,.059,'#514577')
    for(const k of [-1,1])box(u+.288*k,.939,z,.048,.079,1.28,light)
    for(let i=0;i<3;i++){
      const v=z+.625+i*.008
      box(u,.443+i*.053,v,.393,.423,.01,i===2?paper:gold)
    }
    put('gem',u,.547,z+.652,.204,.187,.022,paint)
    pole(u+.16*s,1.047,z-.285,.071,.207,gold)
    box(u+.16*s,1.18,z-.285,.089,.243,.29,ink,0,0,s*.33)
    box(u+.205*s,1.204,z-.285,.014,.149,.221,mint,0,0,s*.33)
    // A folded enamel wing on each side of the parcel cabinet.
    for(let j=0;j<3;j++){
      const v=z+.22-j*.122
      box(u+s*.312,.477+j*.044,v,.015,.206,.093,gold,.32,0,0)
      box(u+s*.32,.477+j*.044,v,.006,.157,.059,light,.32,0,0)
    }
    // Twin clockwork owls. Each porter turns a little toward its own lane.
    const head=x+s*.256
    for(const k of [-1,1]){
      oval(head+k*.083,.725,z+.273,.127,.099,.211,gold)
      for(const dx of [-.02,.02])box(head+k*.083+dx,.722,z+.379,.01,.024,.044,ink)
    }
    oval(head,1.013,z+.125,.465,.699,.502,paint)
    oval(head,1.015,z+.29,.393,.534,.226,paper)
    oval(head,1.441,z+.185,.59,.541,.489,violet)
    for(let i=-1;i<=1;i++)put('gem',head+i*.074,1.028+.047*Math.abs(i),z+.399,.06,.1,.026,paint)
    for(const k of [-1,1]){
      put('spire',head+k*.201,1.69,z+.152,.194,.221,.164,paint,0,0,-k*.37)
      const eye=head+k*.127+.035*s
      disk(eye,1.48,z+.4,.27,.081,gold)
      disk(eye,1.48,z+.448,.224,.036,paper)
      disk(eye+.028*s,1.47,z+.469,.123,.025,ink)
      ball(eye+.028*s-.018,1.502,z+.49,.036,paper)
    }
    put('gem',head+s*.041,1.35,z+.477,.123,.171,.147,gold)
    put('bead',head+s*.253,1.119,z+.25,.174,.49,.238,paint,0,0,s*.91)
    box(head,1.255,z+.376,.33,.079,.092,light)
    ball(head,1.206,z+.431,.096,gold)

    // Flush inlaid queue markers leave the cross aisle open.
    box(lane.x,.012,z+.625,1.18,.012,2.45,paint)
    for(const k of [-1,1]){
      box(lane.x+k*.537,.021,z+.625,.035,.009,2.413,light)
      for(const v of [z-.3,z+.957])box(lane.x+k*.14,.027,v,.345,.01,.075,paper,0,-k*.483)
    }
    box(lane.x,.023,z+.65,1.086,.01,.053,gold)
  }
}
