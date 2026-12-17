// The crew route passes the same ink-and-vellum Folds who stamp gifts
// at Star Post. A punched clock card marks the door from the west lot.
const ink='#21193c',teal='#096273',green='#169689',jade='#76ffcb'
const gold='#ffb831',copper='#b35d33',ruby='#c02c46',paper='#fff2b9'
const {PI,sin,cos}=Math,sides=[-1,1]

export function shiftTicket({box,put}){
  const x=-34.2
  function coin(u,y,d,r,t,c){
    put('rod',u,y,-d,r,t,r,c,-PI/2)
  }
  function spark(u,y,d,r,c){
    put('gem',u,y,-d,r,r*.35,.07,c)
    put('gem',u,y,-d-.008,r*.37,r*1.24,.075,c)
  }

  // The two brackets straddle the painted posts and keep the full
  // three-metre opening clear. No pier lands on the turning space.
  for(const s of sides){
    const a=x+s*1.937
    box(a,3.659,-.164,.195,1.002,.175,ink)
    box(a,3.704,-.887,.136,.169,1.651,teal,.423)
    coin(a,3.433,.285,.197,.149,gold)
    box(a,4.19,-.961,.183,.229,1.82,gold,-.177)
  }
  box(x,4.245,-1.048,4.51,.177,2.013,teal,-.164)
  box(x,4.121,-1.073,3.536,.093,.397,ink,-.164)
  box(x,4.077,-1.073,3.39,.051,.227,paper,-.164)
  box(x,4.099,-1.986,4.692,.327,.186,ink)
  box(x,4.221,-2.092,4.785,.079,.101,gold)
  for(let i=-7;i<=7;i++)
    put('bulb',x+i*.286,4.062,-2.081,.102,.102,.083,i%2?jade:paper)

  // Punched ends, embossed paper and a two-tone day/night dial. It is
  // a crest, so it has the same pose for all visitors and camera shots.
  const y=5.364
  box(x,y,-.679,3.938,1.509,.338,ink)
  box(x,y,-.847,3.827,1.402,.156,gold)
  box(x,y,-.946,3.679,1.266,.071,paper)
  for(const s of sides){
    for(const k of [-1,0,1])coin(x+1.816*s,y+.411*k,.984,.173,.047,ink)
    for(let k=-3;k<=3;k++)box(x+1.421*s,y+k*.172,-.996,.046,.089,.032,copper)
    for(let k=-1;k<=1;k++)box(x+1.13*s,y+.279*k,-.996,.349,.102,.037,s>0?teal:ruby)
    box(x+1.18*s,4.557,-.69,.143,.547,.18,ink)
  }
  for(const [r,d,t,c] of [[2.062,.781,.503,ink],[1.928,1.033,.112,gold],[1.737,1.118,.131,teal],
    [1.374,1.216,.086,ink]])coin(x,y,d,r,t,c)
  for(let i=0;i<12;i++){
    const a=i*PI/6
    box(x-.746*sin(a),y+.746*cos(a),-1.209,.069,i%3?.099:.196,.051,i%3?paper:gold,0,0,a)
  }
  for(const [a,len,c] of [[.91,.579,jade],[-.964,.426,gold]])
    box(x-.5*len*sin(a),y+.5*len*cos(a),-1.281,.102,len,.082,c,0,0,a)
  coin(x,y,1.319,.292,.136,ruby)
  spark(x,y,1.404,.189,paper)

  // The trailing ribbon carries a boxed order, then a sealed one, in
  // the direction of the actual crew entrance. Keep it below the eave.
  const u=-42.64
  box(u,2.391,-.117,12.721,.944,.06,ink)
  for(const s of sides){
    box(u,2.391+.458*s,-.16,12.752,.063,.048,gold)
    for(let k=0;k<3;k++){
      const a=u+s*(2.925+.309*k)
      for(const t of sides)box(a,2.391+.109*t,-.195,.277,.079,.048,k===1?gold:jade,0,0,-t*.847)
    }
    const a=u+4.687*s,paint=s>0?ruby:green
    box(a,2.38,-.185,1.826,1.482,.193,ink)
    box(a,2.38,-.287,1.583,1.243,.085,paint)
    box(a,2.824,-.32,1.696,.191,.143,gold)
    box(a,2.38,-.399,.238,1.232,.059,paper)
    for(const t of sides)box(a+.224*t,3.12,-.296,.542,.271,.185,paint,0,0,t*.428)
    if(s>0){
      coin(a,2.34,.439,.663,.081,gold)
      coin(a,2.34,.485,.517,.064,ink)
      spark(a,2.34,.526,.316,paper)
    }
    for(let k=0;k<3;k++)coin(u+s*(5.866+.19*k),2.391,.184,.09,.032,paper)
  }
  // A folded clerk in an open ink well. The writing nib curls over the
  // brow and the crimped corners meet at the seal on the collar.
  coin(u,2.531,.197,3.118,.146,ink)
  coin(u,2.531,.281,2.989,.067,gold)
  coin(u,2.531,.328,2.859,.065,teal)
  for(let i=0;i<5;i++)box(u,1.43+i*.124,-.395,.71+i*.09,.128,.083,i%2?paper:green)
  box(u,2.55,-.392,1.448,1.216,.14,paper)
  box(u,2.58,-.466,1.31,.967,.085,gold)
  box(u,2.58,-.51,1.212,.898,.062,ink)
  for(const s of sides){
    for(const t of sides)box(u+.299*s+.093*t,2.619,-.557,.138,.303,.055,paper,0,0,t*.761)
    for(let j=0;j<3;j++)coin(u+s*(.359+j*.079),2.363,.556,.052,.048,jade)
    box(u+.321*s,2.079,-.53,.816,.213,.083,paper,0,0,s*.457)
    put('gem',u+.762*s,2.567,-.474,.326,1.084,.124,jade)
    for(let j=0;j<3;j++)put('gem',u+s*(.842+j*.125),1.992-j*.043,-.43,.173,.347,.117,gold)
  }
  coin(u,1.977,.55,.421,.08,ruby)
  spark(u,1.977,.599,.271,paper)
  for(let i=0;i<8;i++){
    const a=i*.233
    box(u+.53*(1-cos(a)),3.138+.53*sin(a),-.447,.235-.014*i,.147,.134,i%2?jade:gold,0,0,-a)
  }
  put('gem',u+.645,3.683,-.448,.437,.261,.187,paper)
}
