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

// 027. A red hand crank lifts the lock gate. Water pours from the
// pipe-builder pieces into a shallow boat course with two different levels.
function canal({box,put,ball,figure,label}){
  const blue='#1177c3',green='#00c9c8',foam='#affaff',orange='#ff7529',deep='#0b4777'
  const pipe=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c)
  box(0,.818,0,3.226,.066,1.253,ivory)
  box(0,.856,0,3.076,.037,1.083,green)
  box(-.872,.899,0,1.332,.106,1.08,blue)
  box(-.872,.966,0,1.332,.034,1.079,green)
  for(const k of [-1,1]){
    box(0,.907,k*.557,3.274,.137,.057,blue)
    box(-.874,1.003,k*.556,1.374,.083,.064,orange)
    box(1.555*k,.916,0,.077,.195,1.158,blue)
    for(const x of [-1.478,-.212,.579,1.464]){
      pipe(x,.986,k*.543,.112,.182,amber)
      pipe(x,1.068,k*.543,.135,.059,orange)
    }
  }
  // A chunky, crooked pipe, including its round valve and resin jet.
  pipe(-1.264,1.222,-.296,.176,.533,blue)
  for(const y of [1.045,1.361])pipe(-1.264,y,-.296,.224,.097,orange)
  put('rod',-1.022,1.471,-.296,.169,.477,.169,amber,0,0,half)
  for(const x of [-1.264,-.788])put('bead',x,1.469,-.296,.202,.199,.192,blue)
  pipe(-.788,1.363,-.296,.219,.137,orange)
  pipe(-.788,1.144,-.296,.119,.328,foam)
  for(let i=-2;i<=2;i++)ball(-.788+i*.092,1.001,-.268+.047*Math.cos(i*3),.121,foam)
  for(const s of [-1,1])box(-.222,1.078,s*.421,.114,.473,.093,deep)
  for(let i=0;i<4;i++)box(-.224,1.112+i*.045,0,.097,.041,.792,i%2?amber:orange)
  put('rod',-.224,1.295,.029,.064,1.13,.064,deep,half)
  put('rod',-.224,1.291,.562,.327,.052,.327,cherry,half)
  put('rod',-.144,1.365,.621,.073,.113,.073,ivory,half)
  // Two magnetic skiffs, one waiting at the gate and one outside it.
  for(const [x,y,z,c] of [[-.938,.996,.208,amber],[.342,.899,-.168,cherry]]){
    put('bead',x,y,z,.689,.143,.319,c)
    box(x-.06,y+.119,z,.297,.134,.209,ivory)
    pipe(x-.127,y+.227,z,.104,.104,blue)
    for(const s of [-1,1])box(x-.033,y+.133,z+s*.107,.184,.052,.014,deep)
  }
  pipe(1.082,.918,.062,.628,.105,orange)
  pipe(1.082,.972,.062,.541,.038,amber)
  figure('dewdrop_minnow',1.082,.994,.062,.515,.895)
  label('CANAL RACES',.657,.711,.684,0,1.219,.117,deep,ivory)
  for(let j=0;j<3;j++){
    const x=.662+j*.242
    pipe(x,.998,.521,.188,.069,deep)
    pipe(x,1.054,.521,.141,.063,[cherry,amber,foam][j])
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
