import { featureKit } from './feature-kit.js'

// The long side (+Z) faces the parent wall. The short end (+X) catches
// the eye on approach. Keep the controls on the aisle side of the kit.
const half=Math.PI/2, ivory='#fff7dc', amber='#ffb72a', cherry='#f34546'
const tables=[
  {name:'Splashworks · Canal races',brand:'splash',dept:28,x:24.49,z:18.29,ry:half,
    width:3.32,depth:1.32,body:'#0b4777',trim:'#ff7529',stock:['027-04','027-03','027-08','027-05','027-07'],build:canal},
  {name:'Orbit League · Flick court',brand:'sports',dept:30,x:8.68,z:41.63,ry:0,
    width:3.26,depth:1.22,body:'#32165d',trim:'#bcfb3e',stock:['031-11','031-06','031-08','031-17','031-16'],build:court}
]

export function buildPlayTables(ctx){
  for(const table of tables){
    const {width:w,depth:d,body,trim,stock,brand}=table
    const kit=featureKit(ctx,{...table,level:0})
    const {foot,box,art,logo}=kit
    foot(0,0,w+.02,d+.06,1.6)
    box(0,.074,0,w-.07,.148,d-.064,body)
    box(0,.145,0,w-.018,.052,d-.012,trim)
    box(0,.427,0,w-.081,.519,d-.72,body)
    box(0,.718,0,w,.131,d,body)
    box(0,.771,0,w+.008,.026,d+.008,trim)
    for(const s of [-1,1]){
      const v=d/2-.058
      box(s*(w/2-.056),.431,0,.093,.54,d-.019,body)
      logo(brand,s*w/2,.435,0,d*.866,.369,s*half)
      // A wide track kit in the middle with two pairs of upright kits.
      const spacing=(w-1.2)/4
      for(const [i,id] of stock.entries()){
        const j=i-2, size=j?spacing:.94
        const x=j?Math.sign(j)*(.471+(Math.abs(j)-.5)*spacing):0
        box(x,.411,s*(v-.149),size-.021,.477,.294,ivory)
        art(id,x,.411,s*v,s===1?0:Math.PI,size-.037,.454)
      }
      box(0,.7,s*(d/2+.006),w-.032,.045,.021,ivory)
    }
    table.build(kit)
  }
}

// 027. The three water surfaces, sliding gates, skiffs and push controls
// live in canal-live. The cast and the stocked cartons stay on the table.
function canal({box,put,figure,label}){
  const blue='#1177c3',mint='#94fff3',orange='#ff7529',deep='#0b4777',ink='#0c2755'
  const pipe=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c)
  box(0,.807,0,3.226,.044,1.253,ivory)
  box(0,.827,0,3.076,.01,1.083,blue)
  for(const s of [-1,1]){
    // The open front of the lock exposes its changing level to a child.
    for(const [x,w,h] of [[-1.165,.761,1.027],[-.423,.72,.873],[.74,1.596,.886]]){
      box(x,(h+.832)/2,s*.531,w,h-.832,.058,blue)
      box(x,h,s*.532,w,.022,.072,x<-.8?orange:mint)
    }
    const top=s<0?1.039:.906
    box(1.56*s,(top+.82)/2,0,.076,top-.82,1.146,blue)
    box(1.56*s,top,0,.087,.032,1.152,orange)
    for(const x of [-1.492,1.476]){
      pipe(x,.937,s*.54,.101,.216,amber)
      pipe(x,1.043,s*.54,.123,.049,orange)
    }
    for(const x of [-.783,-.063]){
      box(x,1.009,.461*s,.094,.307,.095,deep)
      box(x,1.159,.461*s,.112,.042,.11,amber)
      box(x,1.19,.461*s,.061,.022,.061,mint)
      for(let i=0;i<4;i++)box(x,.904+.059*i,.513*s,.045,.016,.012,ivory)
    }
  }
  // The supply pipe stands on the back bank, clear of the passing skiffs.
  pipe(-1.387,1.224,-.432,.133,.505,blue)
  for(const y of [1.063,1.359])pipe(-1.387,y,-.432,.172,.078,orange)
  put('rod',-1.188,1.461,-.432,.135,.398,.135,amber,0,0,half)
  for(const x of [-1.387,-.989])put('bead',x,1.461,-.432,.171,.171,.171,blue)
  pipe(-.989,1.369,-.432,.167,.116,orange)
  pipe(-.989,1.308,-.432,.136,.02,deep)
  // The old turntable keeps its location, height and original figure aim.
  pipe(1.082,.918,.062,.628,.105,orange)
  pipe(1.082,.972,.062,.541,.038,amber)
  figure('dewdrop_minnow',1.082,.994,.062,.515,.895)
  label('CANAL RACES',.657,.711,.684,0,1.219,.117,deep,ivory)
  label('PULL TO RACE',-.748,.711,.684,0,.936,.117,ink,mint)
  box(.704,.902,.531,1.027,.12,.242,ink)
  box(.704,.963,.531,1.04,.025,.246,blue)
  for(const [j,word] of ['CHERRY','GOLD','TIE'].entries()){
    const x=.402+j*.302
    pipe(x,.983,.531,.227,.03,deep)
    label(word,x,.899,.659,0,.271,.074,ink,j===1?amber:ivory)
  }
}

// 031. The little stadium is a tabletop flick game with two scoring
// hoops. One end holds the same loose balls sold across the aisle.
function court({put,box,ball,figure,label}){
  const night='#211039',purple='#833ad6',lime='#bcfb3e',pool='#65f9f1',lawn='#119a80'
  const x=-.39
  put('rod',x,.838,0,2.341,.107,1.157,ivory)
  put('rod',x,.898,0,2.212,.031,1.098,lawn)
  for(const [d,y,c] of [[.59,.921,ivory],[.526,.929,purple]])
    put('rod',x,y,0,d,.015,d,c)
  box(x,.944,0,.023,.015,1.07,ivory)
  for(const s of [-1,1]){
    const goal=x+s*.887,c=s>0?lime:cherry
    for(const k of [-1,1]){
      box(goal,1.066,k*.265,.058,.316,.062,c)
      box(goal,1.292,k*.193,.063,.231,.065,c,k*-.807)
    }
    box(goal,1.368,0,.068,.064,.274,c)
    // Sliders and team-coloured thumb pads on the apron.
    const u=x+.422*s
    put('rod',u,.951,.268,.036,.586,.036,night,half)
    put('rod',u,.965,.54,.154,.12,.154,c,half)
    put('rod',u,.969,-.027,.348,.059,.348,c)
    figure(s>0?'mitt_bolide':'orbit_raver',u,1.001,-.027,.429,s>0?-.78:.853)
  }
  for(let j=0;j<4;j++)ball(x+.119*j,1.088+.135*Math.sin(.946*j),.131,.032+.029*j,j===3?amber:pool)
  // Wire return bin with a low front rail that exposes the striped balls.
  const bin=1.17
  box(bin,.82,0,.79,.069,1.052,purple)
  for(let j=0;j<3;j++)for(const s of [-1,1]){
    const u=bin+s*.178,v=(j-1)*.329,y=1.012+(j===1?.058:0)
    const c=[lime,ivory,cherry,pool,purple,amber][2*j+(s>0?1:0)]
    put('bead',u,y,v,.331,.331,.331,c)
    put('rod',u,y,v,.338,.048,.338,c===ivory?purple:ivory,.412,0,s*.631)
  }
  for(const s of [-1,1]){
    for(const k of [-1,1])box(bin+s*.382,.993,k*.524,.042,.358,.041,ivory)
    for(const y of [.923,1.123]){
      box(bin,y,s*.521,.808,.037,.032,ivory)
      box(bin+s*.382,y,0,.034,.037,1.085,ivory)
    }
  }
  label('FLICK COURT',x,.709,.633,0,1.152,.12,night,lime)
  label('BALL RETURN',bin,1.021,.548,0,.722,.16,night,ivory)
  // Flat inlaid trail from the wall's open corral to the table. Walkable.
  for(let i=0;i<4;i++){
    const u=-.711+i*.085,v=2.239-i*.397
    put('rod',u,.009,v,.334,.013,.334,night)
    for(const s of [-1,1])box(u+s*.043,.021,v,.037,.009,.139,lime,0,s*.794)
  }
}
