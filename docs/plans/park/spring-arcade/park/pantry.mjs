// Shelves for the online lines that have no plan run, in present-plan metres. Pantry Row's stand on the Canopy Market
// floor: a two-sided gondola, an open chilled case and a small freezer. plan_loop.py holds the same boxes.
import DATA from './fill.json'
import STOCK from '../stock.json'
import {bay,strip,card} from './shelflight.mjs'
const P=DATA.products
const WOOD='#8a4a2c', DARK='#3b2230', CREAM='#fbe3b4', BOARD='#efe2c2', RED='#c4572b', TEAL='#1f7a80', LIP='#45c7b8', ICE='#dff6fb'
const NORM={n:[0,1],s:[0,-1],e:[1,0],w:[-1,0]}

/** A shelf face: its middle on the floor at (x,z), looking `dir`, `len` long and `dp` deep behind the front line. */
function face(ctx,level,x,z,dir,len,dp){
  const [nx,nz]=NORM[dir], y0=ctx.P.levels[level], ang=Math.atan2(nx,-nz)
  const at=(u,y,v)=>[x+nx*(dp/2-v)-nz*u, y0+y, z+nz*(dp/2-v)+nx*u]
  // a box `a` along the face, `t` high and `b` deep, its middle u along, y up, v in from the front
  const part=(u,y,v,a,t,b,c,lit=false)=>{const [X,Y,Z]=at(u,y,v);ctx.put('box',X,Y,Z,nx?b:a,t,nx?a:b,c,0,0,0,lit)}
  const sign=(str,u,y,v,w,h,c,fg)=>{const [X,Y,Z]=at(u,y,v);ctx.sign(str,X,Y,Z,w,h,c,ang,fg)}
  return {level,ang,len,dp,at,part,sign}
}
/** Lay one deck: rows of [product, facings], spread along the face; a second pack stands behind where there is room. */
function lay(F,fixture,deck,line,out,places){
  const size=k=>[P[k].w/1000,P[k].h/1000,P[k].d/1000]
  const wide=line.reduce((a,[k,n])=>a+n*(size(k)[0]+.012),0), air=Math.max(0,F.len-.1-wide)/line.length
  let u=-F.len/2+.05+air/2
  for(const [key,n] of line){
    const [w,h,d]=size(key), from=u
    for(let i=0;i<n;i++){
      const mid=u+w/2
      for(let row=0;row<2;row++){
        const v=.025+d/2+row*(d+.012)
        if(v+d/2>F.dp-.015)break
        const [x,y,z]=F.at(mid,deck,v), facing=`${fixture}:${key}:${deck}:${i}`
        out.push({level:F.level,run:fixture,product:key,id:facing+':'+row,facing,row,x,y,z,ang:F.ang,w,h,d})
        if(!row&&!places[key])places[key]={fixture,level:F.level,x:+x.toFixed(3),y:+y.toFixed(3),z:+z.toFixed(3),ang:F.ang,w,h,d}
      }
      u+=w+.012
    }
    F.part((from+u)/2,deck-.028,-.002,.09,.03,.004,'#fffaf0');F.part((from+u)/2-.014,deck-.028,-.006,.04,.012,.002,DARK)
    u+=air
  }
}
/** The shelf light of one bay: the pale panel `v` deep and the strip under the edge of the board above it. */
function glow(F,y0,y1,v){
  const q=(a,b,d)=>[F.at(-F.len/2+.03,a,d),F.at(F.len/2-.03,a,d),F.at(F.len/2-.03,b,d),F.at(-F.len/2+.03,b,d)]
  bay(F.level,q(y0,y1,v),'PR');strip(F.level,q(y1-.016,y1,-.003),'PR')
}
function board(F,y,colour=BOARD,lip=LIP){
  F.part(0,y-.012,F.dp/2,F.len-.04,.024,F.dp-.02,colour)
  F.part(0,y-.026,.004,F.len-.04,.052,.01,lip)
}

function gondola(ctx,out,places){
  const x=-28.35, z=20.8, len=3.2
  const east=face(ctx,'1',x+.23,z,'e',len,.45), west=face(ctx,'1',x-.23,z,'w',len,.45)
  const decks=[.16,.58,1.0]
  for(const F of [east,west]){
    F.part(0,.05,.25,len,.1,.4,DARK)
    F.part(0,.76,.445,len,1.34,.02,RED)
    for(const u of [-len/2+.02,len/2-.02])F.part(u,.72,.23,.04,1.44,.45,WOOD)
    for(const y of decks){board(F,y);glow(F,y,y+.368,.43)}
    // a striped cap in the market's canvas colours
    for(let i=0;i<8;i++)F.part(-len/2+(i+.5)*len/8,1.47,.2,len/8,.07,.5,i%2?CREAM:RED)
  }
  east.part(0,1.7,.44,2.3,.34,.05,WOOD);west.part(0,1.7,.44,2.3,.34,.05,WOOD)
  east.sign('Snacks & jars',0,1.7,.4,2.2,.3,'#4a2233','#ffe2a0');west.sign('Express corn & chews',0,1.7,.4,2.2,.3,'#4a2233','#ffe2a0')
  // the back board behind the packs is painted: a row of filled jars on a striped cloth, in the market's canvas colours
  const INK='#6b2338',FILL=['#e89a3c','#c4572b','#7f9a3c','#1f7a80']
  for(const F of [east,west])decks.forEach((y,k)=>{const p=(u,h,a,t,c,v=.424)=>F.part(u,y+h,v,a,t,.006,c)
    p(0,.185,len-.1,.35,k%2?'#f2c98a':'#f4d7a2',.4275)
    for(let i=0;i<11;i++){const u=(i-5)*.284,c=FILL[(i+k)%4],h=i%2?.21:.25;p(u,h/2+.02,.19,h,INK);p(u,h/2+.02,.166,h-.024,'#fff0cf',.421);p(u,h*.42,.166,h*.6,c,.418);p(u,h+.035,.15,.036,i%2?RED:TEAL,.421);p(u,h*.45,.1,.06,CREAM,.415)
      if(i<10)p(u+.142,.31,.05,.05,FILL[(i+k+1)%4],.421)}
  })
  const E=[[['cookies',4],['ribbons',4],['rings',4],['solar',4],['crisps',4]],
    [['wedges',4],['mints',4],['moons',4],['spoon-bluebellion',4],['night-nutricoven-embercup',4]],
    [['spoon-bluebellion-sugar',4],['night-wildcell-brightseed',4],['spoon-fireroot',4],['spoon-citralore',4],['spoon-sap-soil',4]]]
  const W=[[['express-puff',3],['express-truffle',3],['express-braid',3]],
    [['express-corn',4],['express-curl',4],['express-spark',4]],
    [['express-sun',4],['express-zoom',4],['express-corn',2],['express-sun',2]]]
  decks.forEach((y,i)=>{lay(east,'PR/W',y,E[i],out,places);lay(west,'PR/W',y,W[i],out,places)})
}
function chiller(ctx,out,places){
  const F=face(ctx,'1',-27.65,16.4,'n',1.7,.66), len=F.len
  F.part(0,.17,.33,len,.34,.66,TEAL);F.part(0,.36,.05,len-.08,.03,.1,ICE)
  F.part(0,1.0,.645,len,1.4,.03,ICE);F.part(0,1.0,.625,len-.1,1.3,.008,'#9adce8',true)
  for(const u of [-len/2+.025,len/2-.025])F.part(u,.96,.36,.05,1.56,.6,TEAL)
  F.part(0,1.66,.3,len,.2,.66,TEAL);F.part(0,1.55,.1,len-.1,.03,.05,'#f4fdff',true)
  for(let i=0;i<14;i++)F.part(-len/2+(i+.5)*len/14,.2,-.006,len/28,.2,.008,LIP)
  F.sign('Chilled',0,1.67,-.04,1.0,.18,'#0d3a46','#bff6ff')
  for(const y of [.45,.82,1.19]){board(F,y,ICE,'#f4fdff');glow(F,y,y+.33,.615)}
  const line=[['night-moonmilk-night-shakes',4],['night-petalfast-kiosk',4],['spoon-rootkind',4]]
  lay(F,'PR/C',.45,line,out,places);lay(F,'PR/C',.82,[line[1],line[2],line[0]],out,places);lay(F,'PR/C',1.19,[line[2],line[0],line[1]],out,places)
}
function freezer(ctx,out,places){
  const F=face(ctx,'1',-28.75,18.75,'s',1.3,.64), len=F.len
  F.part(0,.27,.32,len,.54,.64,'#e9f4f7');F.part(0,.27,-.004,len-.1,.3,.01,TEAL)
  for(const v of [.025,.615])F.part(0,.6,v,len,.12,.05,'#c3e6ee')
  for(const u of [-len/2+.025,len/2-.025])F.part(u,.6,.32,.05,.12,.54,'#c3e6ee')
  F.part(0,.545,.32,len-.1,.012,.54,ICE,true)
  // the lid stands open against the back
  F.part(0,.9,.66,len,.46,.035,'#c3e6ee');F.part(0,.9,.638,len-.12,.36,.008,'#8fd3e2')
  F.sign('Frozen',0,.28,-.03,.8,.16,'#0d3a46','#bff6ff')
  lay(F,'PR/F',.56,[['night-icespore-nectar',4],['night-icespore-nectar',4]],out,places)
}
/** A small stock rack beside a display that art modules draw: the boxed units a picker takes. */
function rack(ctx,out,places,{fixture,level,x,z,dir,len,dp,back,decks,line,title,foot=true}){
  const F=face(ctx,level,x,z,dir,len,dp), top=decks.at(-1)+.42
  if(foot){F.part(0,.05,dp/2+.02,len,.1,dp-.04,DARK)}
  F.part(0,(top+(foot?.1:decks[0]-.06))/2,dp-.01,len,top-(foot?.1:decks[0]-.06),.02,back)
  if(foot)for(const u of [-len/2+.015,len/2-.015])F.part(u,top/2,dp/2,.03,top,dp,WOOD)
  decks.forEach((y,i)=>{board(F,y);glow(F,y,i<decks.length-1?decks[i+1]-.05:y+.4,dp-.025);lay(F,fixture,y,line[i],out,places)})
  if(title){F.part(0,top+.08,dp-.03,len,.18,.04,WOOD);F.sign(title,0,top+.08,dp-.07,len*.9,.14,'#2a1a3a','#ffe2a0')}
}
const RACKS=[
  {fixture:'A4/S',level:'2',x:35.35,z:36.75,dir:'e',len:1.2,dp:.36,back:'#1f6b3f',decks:[.45,.92],title:'SipZip bottles',
    line:[[['sip-blue',3],['sip-pink',3],['sip-lime',3]],[['sip-lime',3],['sip-blue',3],['sip-pink',3]]]},
  {fixture:'A1/J',level:'2',x:-9.74,z:9.5,dir:'e',len:1.1,dp:.45,back:'#2b2a6b',decks:[.3,.95,1.32],title:'Atelier stock',
    line:[[['glass-grove-grove',1],['plume-shard',3]],[['calyx-dawn',2],['calyx-tide',2]],[['calyx-dusk',2],['calyx-dawn',1],['calyx-tide',1]]]},
  {fixture:'S3/G',level:'0',x:-28.66,z:30,dir:'w',len:.97,dp:.18,back:'#3f7d34',decks:[1.14],foot:false,line:[[['asphalt-jelly',3]]]},
]
// Aisle ends a guest meets head on (run tag: which ends, -1 low x or z, 1 high). Those nearest the main walks first.
const ENDS={'R3/W':[-1,1],'L3/W':[1],'R1/I':[-1,1],'R3/I':[1,-1],'S5/I':[1,-1],'L3/I':[1,-1],'R2/W':[-1],'R1/W':[-1],
  'S8/W':[1],'L2/I':[1,-1],'A1/I':[1],'S7/I':[1,-1],'A3S/I':[-1,1],'S8/I':[1,-1],'L4/I':[-1],'R2/I':[-1],'L5/I':[-1,1],'S2/I':[-1],
  'L6/I':[-1,1],'SD/I':[1,-1],'S1/I':[1,-1],'GX/I':[1,-1],'S4/I':[-1,1],'S6/I':[1],'A4/I':[-1,1],'A2/I':[-1,1],'G1/I':[1,-1]}
const BOXY=new Set(['carton','gamebox','tin','jar','can','headerbag','blister','clam','bag','bottle','pouch','drum','hex','bucket','tube'])
/** The line an end shows off: one of the run's own that stands three times its size within `wide`, else the room's. */
function hero(tag,wide){
  const fits=k=>BOXY.has(P[k].shape)&&P[k].price&&P[k].w*3<=wide*1000&&P[k].h*3<=550&&P[k].h>=110
  const dept=tag.split('/')[0]
  const own=(DATA.blocks[tag]||[]).slice().sort((a,b)=>b[3]-a[3]).map(b=>b[2])
  const room=Object.keys(P).filter(k=>P[k].dept===dept)
  const any=[...own,...room].find(fits)
  if(any)return [any,3]
  const k=[...own,...room].find(k=>BOXY.has(P[k].shape))||own[0]
  return [k,Math.min(3,wide*1000/P[k].w,550/P[k].h)]
}
function endcap(ctx,item,side,out){
  const [x,z,w,d]=item.b, along=w<d, T=Math.min(w,d), dp=.16, dept=item.p
  const e=along?[x+w/2,z+(side>0?d:0)]:[x+(side>0?w:0),z+d/2], o=along?[0,side]:[side,0]
  const dir=o[0]?(o[0]>0?'e':'w'):(o[1]>0?'n':'s')
  const level=item.l, up=item.y||0, C=DATA.depts[dept]
  ctx.group('fit'+level)
  const F=face(ctx,level,e[0]+o[0]*dp/2,e[1]+o[1]*dp/2,dir,T-.02,dp)
  const q=(y0,y1,v,half=F.len/2-.02)=>[F.at(-half,up+y0,v),F.at(half,up+y0,v),F.at(half,up+y1,v),F.at(-half,up+y1,v)]
  F.part(0,up+.75,dp-.014,F.len,1.5,.028,C.back);F.part(0,up+.05,dp/2+.01,F.len,.1,dp-.02,DARK)
  F.part(0,up+.665,dp/2,F.len,.03,dp,C.board);F.part(0,up+.652,.004,F.len,.045,.01,C.lip)
  bay(level,q(.68,1.27,dp-.031),dept);bay(level,q(.12,.63,dp-.031),dept);strip(level,q(1.255,1.275,dp-.04),dept);strip(level,q(.615,.635,-.002),dept)
  const [key,s]=hero(item.tag,T-.1), p=P[key]
  const [X,Y,Z]=F.at(0,up+.68,.085)
  out.push({level,run:item.tag,product:key,id:'hero:'+item.tag+':'+(side>0?'b':'a'),x:X,y:Y,z:Z,ang:F.ang,w:p.w/1000*s,h:p.h/1000*s,d:Math.min(.13,p.d/1000*s),display:true})
  const put=(y,v,wide,high,lines,bg)=>{const [X,Y,Z]=F.at(0,up+y,v);card(level,{x:X,y:Y,z:Z,ang:F.ang,w:wide,h:high},lines,bg)}
  put(1.38,dp-.034,F.len-.04,.15,[[p.name,.8,'#2a1a3a']],'#ffe2a0')
  if(p.price)put(.555,-.006,.3,.14,[[String(p.price),.95,'#8a1f4a']],'#fffaf0')
}
// The collector island's cartons are held for editions to come: every one says so, on both sides. Drawn in the old plan,
// so the cards follow the room like the cartons do.
function reserved(ctx){
  const item=ctx.D.items.find(i=>i.tag==='L6/I'), run=STOCK.L6.find(r=>r.id==='L6/I')
  if(!item||!run)return
  const [x,z]=item.b, y=ctx.D.levels['1']+.08
  ctx.group('fit1')
  for(const f of run.faces){
    if(!f.key.startsWith('brief/'))continue
    const lines=[['Reserved for',.5,'#5a1a44'],['collector editions',.5,'#5a1a44']]
    card('1',{x:x+f.x,y:y+f.y+.045,z:z-.012,ang:0,w:f.w*.86,h:.08},lines,'#fff1c9')
    // the upper backs show the line's crest large, with the card small below it
    if(f.y>.6)card('1',{x:x+f.x,y:y+f.y+.25,z:z+f.d+.006,ang:Math.PI,w:f.w*.9,h:.36},[['*',.66,'#ffd766'],['Reserved for',.14,'#fff1c9'],['collector editions',.14,'#fff1c9']],'#3a1a4e')
    else card('1',{x:x+f.x,y:y+f.y+.3,z:z+f.d+.006,ang:Math.PI,w:f.w*.86,h:.1},lines,'#fff1c9')
  }
}
// The other two held lines are named on a long card along the top board of their wall: the kit wall and the fashion
// wall. Below the dressing above the shelf, so nothing stands before it.
function headers(ctx){
  for(const [tag,line] of [['G1/W','mecha builders'],['A1/W','new fashion lines']]){
    const item=ctx.D.items.find(i=>i.tag===tag)
    if(!item)continue
    const [x,z,w]=item.b, l=item.l, y=ctx.D.levels[l]+.08+1.385, u=x+w/2
    ctx.group('fit'+l)
    ctx.put('box',u,y,z-.012,1.66,.15,.012,DARK)
    card(l,{x:u,y,z:z-.022,ang:0,w:1.6,h:.125},[['Reserved for '+line,.72,'#5a1a44']],'#fff1c9')
  }
}
// The Sugar Comets stand (art-candy.mjs, old plan: it follows its room): its comets lie too deep to be seen from above, so
// display copies of its Pantry Row neighbours stand along the front edge of its three boards.
function comets(ctx,out){
  const x=-25.95, z=16.25, y=ctx.D.levels['1']+.08
  // [board top, tallest, how far in from the unit's middle the front stands, the line]
  const rows=[[.3,.14,.297,['mints','mints','stars','mints','mints']],[.585,.19,.265,['cookies','wedges','cookies','rings']],[.855,.16,.265,['moons','mints','solar','mints','petals']]]
  rows.forEach(([deck,tall,front,line],r)=>{
    let u=-.43
    line.forEach((key,i)=>{
      const p=P[key];if(!p)return
      const s=Math.min(1,tall/(p.h/1000),(r?.19:.14)/(p.w/1000)), w=p.w/1000*s, h=p.h/1000*s, d=Math.min(p.d/1000*s,r?.12:.075)
      for(let n=0;n<2&&u+w<=.44;n++){
        out.push({level:'1',run:'PR/comets',product:key,id:`comets:${r}:${i}:${n}`,x:x+u+w/2,y:y+deck,z:z+front-d/2,ang:Math.PI,w,h,d,display:true,plan:false})
        u+=w+.012
      }
      u+=.02
    })
  })
}
export function drawFixtures(ctx,shelfPacks,places){
  const was=[ctx.plan,ctx.own], out=[]
  ctx.plan=true;ctx.own=null;ctx.group('fit1')
  gondola(ctx,out,places);chiller(ctx,out,places);freezer(ctx,out,places)
  for(const r of RACKS){ctx.group('fit'+r.level);rack(ctx,out,places,r)}
  for(const [tag,sides] of Object.entries(ENDS)){
    const item=ctx.P.items.find(i=>i.tag===tag)
    if(item&&DATA.blocks[tag])for(const side of sides)endcap(ctx,item,side,out)
  }
  // the north end of the pantry gondola faces the market
  endcap(ctx,{tag:'PR/W',p:'PR',l:'1',b:[-28.81,19.2,.92,3.2]},1,out)
  // the slot between the Goo Sluice tank and the Mondomold stand is too narrow to walk: a rail shuts it, the stand stays in view
  ctx.group('fit0')
  const y0=ctx.P.levels['0']+.08
  for(const z of [36.39,36.81])ctx.put('box',-36.45,y0+.53,z,.08,1.06,.08,DARK)
  for(const h of [.55,1.03])ctx.put('box',-36.45,y0+h,36.6,.06,.07,.5,'#e8702e')
  ctx.put('box',-36.45,y0+.22,36.6,.04,.34,.46,'#2e5f4a')
  ctx.plan=false;reserved(ctx);headers(ctx);comets(ctx,out)
  shelfPacks(out)
  ;[ctx.plan,ctx.own]=was
}
