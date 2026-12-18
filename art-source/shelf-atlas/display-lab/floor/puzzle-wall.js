// Magic kits under a house of cards (004), then the locked cases and
// detective sets from 019. The combination on the door is in the cards.
const ink='#171331',blue='#183069',lagoon='#00566b',aqua='#58e2db',garnet='#760e3a'
const red='#df2340',wine='#3e1230',paper='#fff1cf',gold='#feb431',rim='#ac541e'
const {sin,cos,PI}=Math

function palace({box,put,ball,art,label,logo,figure}){
  const tag=(text,x,y,w)=>label(text,x,y,1.574,0,w,.151,ink,paper)
  const disc=(x,y,z,d,t,c)=>put('rod',x,y,z,d,t,d,c,PI/2)
  const gem=(x,y,z,w,h,c)=>put('gem',x,y,z,w,h,.064,c)
  function ledge(x,y,w,c=gold){
    box(x,y-.072,.8,w,.144,1.5,ink)
    box(x,y-.025,1.551,w,.037,.021,c)
  }
  function row(x,y,w,h,ids,tint){
    ledge(x,y,w)
    const pitch=(w-.054)/ids.length
    ids.forEach((id,i)=>{
      // The five middle facings under Keepers of the Vault carry the
      // working book and its collector editions. Both end pairs stay.
      if(!id)return
      const u=x+pitch*(i-(ids.length-1)/2),v=1.461-(i%3)*.044
      box(u,y+h/2,v-.261,pitch-.025,h,.516,tint)
      art(id,u,y+h/2,v,0,pitch-.054,h-.03)
      if(!(i%2))box(u,y-.085,1.561,.146,.048,.017,paper)
    })
  }
  const magic=-3.056,door=.015,safe=3.071
  for(const [x,w,h,tint,trim] of [[magic,3.36,3.47,garnet,red],[door,2.752,4.22,blue,lagoon],[safe,3.336,4.62,wine,garnet]]){
    // The lid pivots almost the full depth of the vault counter. Recess
    // its lining and the fan of rays while keeping the other cases deep.
    if(x===safe)box(x,h/2,.061,w,h,.086,tint)
    else box(x,h/2,.16,w,h,.26,tint)
    for(const side of [-1,1]){
      const u=x+side*(w/2-.056)
      box(u,h/2,.374,.116,h,.29,trim)
      box(u,h/2,.524,.044,h,.02,gold)
      ball(u,h,.373,.16,gold)
    }
    box(x,.088,.827,w,.176,1.411,tint)
  }

  row(magic,.24,3.36,.847,['004-01','004-02','004-03','004-04','004-05','004-06'],wine)
  row(magic,1.244,3.36,.872,['004-10','004-08','004-09','004-07','004-10'],red)
  row(magic,2.274,3.36,.865,['004-04','004-02','004-01','004-03','004-05','004-06'],wine)
  ledge(magic,3.353,3.36)
  tag('SLEIGHT OF HAND',magic,3.243,2.034)
  // Two ranks leaning together like the real folded-card endcap. The pips
  // are on the tilted faces so the puzzle can be read obliquely as well.
  function card(x,y,v,r,number){
    const a=sin(r),b=cos(r),tint=number===2?ink:red
    box(x,y,v,.716,1.308,.084,paper,0,0,r)
    for(const sign of [-1,1]){
      box(x+sign*.313*b,y+sign*.313*a,v+.045,.018,1.243,.016,tint,0,0,r)
      box(x-sign*.607*a,y+sign*.607*b,v+.045,.64,.021,.016,tint,0,0,r)
    }
    for(let j=0;j<number;j++){
      const d=(j-(number-1)/2)*.321
      put('gem',x-a*d,y+b*d,v+.052,.278,.298,.04,tint,0,0,r)
    }
  }
  for(const [u,h,n] of [[magic-.807,3.353,3],[magic+.807,3.353,1],[magic,4.737,2]]){
    card(u-.387,h+.658,.701,-.445,n)
    card(u+.387,h+.658,.838,.445,n)
    ball(u,h+1.339,.772,.115,gold)
  }
  box(magic,4.719,.764,2.985,.036,.785,paper)
  box(magic,4.713,1.164,2.975,.031,.032,red)

  row(door,.24,2.74,.782,['019-01','019-03','019-04','019-02','019-05'],lagoon)
  row(door,1.186,2.74,.86,['019-08','019-08','019-08'],rim)
  ledge(door,2.255,2.747)
  tag('CRACK THE CODE',door,2.15,1.715)
  const cy=3.548
  for(const [z,d,t,col] of [[.421,2.532,.231,rim],[.584,2.411,.157,gold],[.698,2.212,.104,ink],[.784,1.69,.124,lagoon],[.869,1.537,.055,blue]]){
    disc(door,cy,z,d,t,col)
  }
  for(let i=0;i<30;i++){
    const a=i*PI/15,major=!(i%3)
    box(door+.966*sin(a),cy+.966*cos(a),.767,major?.097:.038,major?.226:.099,.05,major?gold:paper,0,0,-a)
  }
  gem(door,4.652,.877,.306,.376,red)
  figure('keybrat',door,2.845,1.176,1.447,.12)
  for(const k of [-1,1])for(const h of [2.531,4.514])ball(door+k*1.193,h,.694,.132,gold)

  row(safe,.24,3.336,.935,['019-10','019-10',null,null,null,null,null,'019-11','019-10'],rim)
  ledge(safe,1.334,3.336)
  for(let i=-2;i<=2;i++){
    const x=safe+i*.622
    box(x,1.672,.744,.587,.67,.133,i%2?lagoon:garnet)
    box(x,1.681,.832,.512,.578,.051,ink)
    if(i%2){
      box(x,1.963,1.015,.044,.051,.337,gold)
      if(i===1){
        box(x,1.354,1.122,.512,.04,.424,lagoon)
        box(x,1.379,1.122,.494,.01,.406,gold)
        // Let visitors see the mask between the palms.
        figure('palmseer',x,1.384,1.139,.546,-.283)
      }else figure('keybrat',x,1.384,1.139,.546,-.091)
    }else figure('maw_chest',x,1.334,1.164,.544,-.12*i)
    box(x,1.388,1.472,.592,.104,.07,i%2?aqua:gold)
  }
  ledge(safe,2.157,3.336)
  tag('KEEPERS OF THE VAULT',safe,2.048,2.432)
  // A fluted sunburst behind the toothy sample. Its gold spills out
  // across the counter and along the edge of the open presentation case.
  for(let j=-6;j<=6;j++){
    const a=j*.215
    box(safe+1.05*sin(a),2.864+1.05*cos(a),.139,.135,1.119,.049,j%2?rim:red,0,0,-a)
  }
  figure('maw_chest',safe,2.157,.862,1.795,-.023)
  for(let i=0;i<10;i++){
    const k=i<5?-1:1,x=safe+k*(1.039+.12*(i%5))
    for(let j=0;j<1+(i*3)%5;j++)put('rod',x,2.19+j*.065,1.253-.143*(i%3),.229,.064,.229,j%2?rim:gold)
    if(i%2)gem(x,2.332,1.47,.205,.288,k>0?aqua:red)
  }
  box(1.378,4.868,.248,6.138,.286,.244,garnet)
  box(1.378,4.793,.376,6.129,.061,.052,gold)
  logo('puzzle',1.358,5.343,.932,6.219,2.039)
}

export const puzzleWall={name:'Puzzle Palace',key:'puzzle',ref:19,dept:45,level:2,x:-4.78,z:45.98,width:9.54,build:palace}
