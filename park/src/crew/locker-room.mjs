// The changing hall upstairs (x -70..-42, z 19.6..31): lockers in three sizes and the walk between them.
import {INDIGO,INDIGO2,INDIGOD,TEAL,TEAL2,TEALD,SKY,SKY2,SKYD,INK,AMBER,STEEL,PI,SIG,mixc,IVORY,GOLD,BRASS,WHITE,AQUA2,AQUA,SUN,RUST,BUTTER,PLUMD,GREEN,CORAL,JEWEL,RED,AQUAD,BLUE,PLUM,MIST} from './room-kit.mjs'
import * as T from 'three'
import {times} from '../core/lists.mjs'
import {sin,cos,V} from '../core/scene-context.mjs'
import {requestRedraw} from '../core/redraw.mjs'
import bathBrigade from '../../../art-source/shelf-atlas/display-lab/prints/logos/bath-brigade.webp?url&inline'
import {randomAt} from '../core/random.mjs'

export function buildLockerRoom({group,bx,sign,box,beam,rect,mirror,discZ,dot}){
 // =====================================================================================================
 // LOOP: LOCK CHANGING (x -70..-42, z 19.6..31)    lockers in three sizes, showers, ready walk
 // =====================================================================================================
 group('crewfit1')
 const Y=6.08
 const XB=[-68,-65.1,-62.2,-59.3,-56.4,-53.5], KIND=['bulky','bulky','std','std','compact','compact']
 const ZON={bulky:[INDIGO,INDIGO2,INDIGOD],std:[TEAL,TEAL2,TEALD],compact:[SKY,SKY2,SKYD]}
 const ZNAME={bulky:'Bulky gear',std:'Standard',compact:'Compact'}
 {
  // drying cupboards for bulky gear, west wall (boots, helmets, rain capes)
  bx(-69.95,-69.1,Y,Y+2.3,21.2,29.6,INDIGOD)
  for(let i=0;i<4;i++){
     const z=21.2+i*2.1
     bx(-69.1,-69.06,Y+.08,Y+2.2,z+.06,z+2.04,i%2?INDIGO:INDIGO2)
     for(let k=0;k<5;k++)bx(-69.06,-69.03,Y+1.6+.08*k,Y+1.64+.08*k,z+.4,z+1.7,INK)
     bx(-69.06,-69.03,Y+1.0,Y+1.04,z+.3,z+1.8,AMBER,true)
     bx(-69.03,-69.0,Y+.9,Y+1.2,z+.15,z+.22,STEEL)
  }
  sign('Drying',-69.04,Y+2.55,25.4,2.2,.4,INDIGOD,PI/2,SIG)
  // All measurements below use the finished floor as datum. Bake the light on the
  // enamel, cloth and translucent leaves into one double-sided room mesh plus one
  // people1 mesh for the attendant so Hide guests toggles staff cleanly (+1 draw call).
  const hallBuf={pos:[],rgb:[],idx:[]},crewBuf={pos:[],rgb:[],idx:[]}
  let cur=hallBuf
  const colours=new Map(),numbers=[],uv=[]
  function vertex([x,y,z],c){
    let colour=colours.get(c)
    if(!colour){colour=new T.Color(c);colours.set(c,colour)}
    cur.rgb.push(colour.r,colour.g,colour.b)
    return cur.pos.push(x,Y+y,-z)/3-1
  }
  function facet(points,...c){
    const ids=points.map((p,i)=>vertex(p,c[i]||c[0]))
    for(let i=2;i<ids.length;i++)cur.idx.push(ids[0],ids[i-1],ids[i])
  }
  const panel=(x,y,z,w,h,a,b=a)=>facet([[x,y-h/2,z-w/2],[x,y-h/2,z+w/2],[x,y+h/2,z+w/2],[x,y+h/2,z-w/2]],a,a,b,b)
  // A folded strip along a path, or a pipe with a square section for stamps and piping.
  function line(path,r,c,axis=[1,0,0],depth=1){
    let prev
    for(const [i,p] of path.entries()){
      const v=new T.Vector3(...p),dir=new T.Vector3(...path[Math.min(path.length-1,i+1)]).sub(new T.Vector3(...path[Math.max(0,i-1)])).normalize()
      const n=new T.Vector3(...axis)
      if(Math.abs(n.dot(dir))>.95)n.set(0,0,1)
      const side=n.cross(dir).normalize(),up=dir.clone().cross(side)
      const next=[side,up.multiplyScalar(depth),side.clone().negate(),up.clone().negate()].map(w=>v.clone().addScaledVector(w,r).toArray())
      if(prev)for(let j=0;j<4;j++){
        const t=(j+1)%4
        facet([prev[j],prev[t],next[t],next[j]],Array.isArray(c)?c[j]:c)
      }
      prev=next
    }
  }
  const bronze=['#ffe694','#ec9931','#b96830','#ffb740']
  // Spun facets. Horizontal sections may shift vertically and laterally between rings.
  function spin(x,z,rings,n=8){
    let last
    for(const [y,rx,rz,c,dx=0,dz=0] of rings){
      const ring=times(n,j=>{
        const a=j*2*PI/n,h=.12*(1+sin(a-.62))
        return vertex([x+dx+rx*cos(a),y,z+dz+rz*sin(a)],mixc(c,INK,h))
      })
      if(last)for(let j=0;j<n;j++){
        const k=(j+1)%n
        if(rx&&rz)cur.idx.push(last[j],ring[j],ring[k])
        if(last.full)cur.idx.push(last[j],ring[k],last[k])
      }
      last=ring;last.full=!!(rx&&rz)
    }
  }
  function jewel(x,y,z,rx,ry,rz,c,glint=IVORY,n=7){
    spin(x,z,[[y-ry,0,0,mixc(c,INK,.48)],[y-.21*ry,rx,rz,c],[y+.62*ry,.78*rx,.78*rz,mixc(c,glint,.27)],[y+ry,0,0,glint]],n)
  }
  function bloom(x,y,z,size,a,b){
    for(const s of [-1,1,0]){
      const h=size*(s?.68:1),w=.29*size
      const mid=[x+.005,y+h*.5,z+s*h*.4],tip=[x,y+h,z+s*h*.82]
      for(const k of [-1,1])facet([[x,y,z],[x,y+h*(.48-.22*k*s),mid[2]+w*k],tip,mid],a,b,b,a)
    }
  }
  const atlas=document.createElement('canvas')
  atlas.width=1024;atlas.height=512
  const marks=atlas.getContext('2d')
  marks.textAlign='center';marks.font='900 29px sans-serif'
  function ID(id,x,y,z,w,plate=false){
    const u=(id-1)%16*64,v=Math.floor((id-1)/16)*39,h=w*39/64
    const str=String(id).padStart(3,'0')
    marks.fillStyle='#1f102c';marks.fillText(str,u+33,v+25)
    marks.fillStyle='#fff0ba';marks.fillText(str,u+32,v+23)
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      // Two-by-two numeric Braille cells.
      if([14,1,5,3,11,9,7,15,13,6][+str[j]]&(1<<i))marks.fillRect(u+15+j*13+i%2*5,v+27+Math.floor(i/2)*5,3,3)
    }
    if(plate){
      panel(x-.002,y,z,w+.024,h+.018,'#9c5d26',GOLD)
      panel(x-.001,y,z,w+.01,h+.006,'#0c3b46','#1c686e')
    }
    for(const j of [0,1,2,0,2,3]){
      const a=[0,1,1,0][j],b=[0,0,1,1][j]
      numbers.push(x,Y+y+(.5-b)*h,-z+(.5-a)*w)
      uv.push((u+64*a)/1024,1-(v+39*b)/512)
    }
  }
  const cx=-57.5
  // Deep 3D recessed interior for the open two-tier locker (doors 027 & 041) on the hero bank.
  // Both bins keep separate rolled shutters, number plates, brass sills and rich personal kit.
  function workKit(x,z,y,t,id){
    const back=x+.39,front=x+.755,halfZ=.296
    // Warm honey-lit recessed cavity back, ceiling, floor and beveled side jambs.
    panel(back,y,z,halfZ*2,.99,t?'#7b3d2b':'#502736',t?'#ffd173':'#e08a42')
    facet([[back,y-.49,z-halfZ],[back,y-.49,z+halfZ],[front,y-.49,z+halfZ],[front,y-.49,z-halfZ]],'#3f2238','#3f2238','#a86936','#a86936')
    facet([[back,y+.49,z-halfZ],[front,y+.49,z-halfZ],[front,y+.49,z+halfZ],[back,y+.49,z+halfZ]],'#ffc866','#ffefb0','#ffefb0','#ffc866')
    for(const s of [-1,1]){
      facet([[back,y-.49,z+s*halfZ],[back,y+.49,z+s*halfZ],[front,y+.49,z+s*halfZ],[front,y-.49,z+s*halfZ]],'#5c2d31','#ffd67a','#c67c35','#3d2236')
      box(x+.758,Y+y,z+s*.304,.04,.99,.026,TEALD)
    }
    // Rolled-up ribbed teal shutter slats + brass bottom rail + warm interior strip light.
    const slats=t?5:2
    for(let j=0;j<slats;j++){
      const b=y+.472-.034*j
      panel(x+.768,b,z,.58,.029,'#14505e','#52dcc0')
      panel(x+.762,b-.016,z,.58,.006,INK)
    }
    const barY=y+.472-slats*.034
    box(x+.765,Y+barY,z,.034,.024,.58,BRASS)
    box(x+.776,Y+barY,z,.018,.012,.09,GOLD,true)
    panel(x+.72,barY-.012,z,.54,.018,'#ffdf8a','#fffce0')
    box(x+.745,Y+y-.474,z,.06,.032,.604,BRASS)
    ID(id,x+.779,y+.442,z,.142,true)
    if(t){
      // Upper wood-and-brass shelf holding split-crest helmet & crew canteen.
      const shelf=y+.09
      facet([[back,shelf,z-halfZ],[front-.02,shelf,z-halfZ],[front-.02,shelf,z+halfZ],[back,shelf,z+halfZ]],'#9c572b','#f2b05c','#f2b05c','#9c572b')
      box(x+.73,Y+shelf-.008,z,.042,.024,.58,BRASS)
      // 3D sculpted ivory crew helmet with dark glossy visor & twin aqua-gold crest fins.
      const hx=x+.58,hz=z+.055
      spin(hx,hz,[[shelf+.008,.11,.13,INK],[shelf+.04,.132,.152,'#ffb45a'],[shelf+.095,.134,.152,IVORY],[shelf+.165,.104,.118,WHITE],[shelf+.198,0,0,WHITE]],10)
      facet([[hx+.122,shelf+.045,hz-.11],[hx+.128,shelf+.09,hz-.095],[hx+.132,shelf+.09,hz+.095],[hx+.122,shelf+.045,hz+.11]],INK,'#3b598a','#3b598a',INK)
      panel(hx+.135,shelf+.072,hz+.035,.055,.018,SIG,WHITE)
      for(const s of [-1,1]){
        facet([[hx-.03,shelf+.14,hz],[hx+.08,shelf+.15,hz+s*.02],[hx+.04,shelf+.235,hz+s*.075],[hx-.04,shelf+.21,hz+s*.055]],TEALD,AQUA2,AMBER,TEAL)
        jewel(hx+.02,shelf+.07,hz+s*.148,.022,.024,.014,BRASS,IVORY,6)
      }
      // Compact turquoise & coral crew canteen beside helmet.
      spin(x+.56,z-.18,[[shelf+.006,.056,.056,TEALD],[shelf+.02,.064,.064,TEAL2],[shelf+.115,.062,.062,AQUA],[shelf+.145,.034,.034,SUN],[shelf+.175,.028,.028,BRASS],[shelf+.185,0,0,GOLD]],8)
      // Brass hanging rail & three 3D layered indigo crew jackets with bright orange cuffs & collars.
      line([[x+.56,y+.02,z-.28],[x+.56,y+.02,z+.28]],.013,bronze,[0,1,0])
      for(const [ji,jz] of [z-.17,z,z+.17].entries()){
        const jx=x+.57+.015*(ji===1?1:0)
        // Brass coat hanger
        line([[jx,y+.035,jz],[jx,y-.012,jz],[jx-.075,y-.055,jz],[jx+.075,y-.055,jz],[jx,y-.012,jz]],.008,bronze)
        // Jacket body + orange collar + chest gold leaf + layered sleeves with orange cuffs
        spin(jx,jz,[[y-.42,.088,.062,INDIGOD],[y-.395,.092,.065,SUN],[y-.375,.09,.064,INDIGO],[y-.12,.082,.058,'#35316d'],[y-.055,.068,.048,INDIGO2],[y-.032,.042,.038,SUN],[y-.02,0,0,INK]],8)
        for(const s of [-1,1]){
          const sy=y-.36-.02*(ji%2)
          spin(jx+.055,jz+s*.048,[[sy,.032,.026,INK],[sy+.015,.036,.028,SUN],[sy+.042,.035,.027,AMBER],[y-.11,.034,.028,'#2e2c64'],[y-.065,.028,.024,INDIGO2]],6)
        }
        bloom(jx+.095,y-.19,jz,.042,GOLD,SUN)
      }
    }else{
      // Lower tier: mid shelf with tangerine/teal crew lunchbox & folded towel stack,
      // plus ribbed bottom boot drip tray holding 4 chunky 3D apricot work boots toe-out.
      const midY=y+.07
      facet([[back,midY,z-halfZ],[front-.02,midY,z-halfZ],[front-.02,midY,z+halfZ],[back,midY,z+halfZ]],'#73402c','#d9914b','#d9914b','#73402c')
      box(x+.73,Y+midY-.008,z,.04,.022,.58,BRASS)
      // Enameled tangerine & teal lunchbox with brass latch and top handle
      box(x+.57,Y+midY+.085,z+.11,.17,.145,.22,'#ef6e36')
      box(x+.57,Y+midY+.095,z+.11,.176,.038,.226,TEAL2)
      box(x+.658,Y+midY+.105,z+.11,.014,.045,.04,GOLD,true)
      line([[x+.57,midY+.16,z+.05],[x+.57,midY+.205,z+.065],[x+.57,midY+.205,z+.155],[x+.57,midY+.16,z+.17]],.01,bronze)
      // Folded spare striped towels beside the lunchbox
      for(let j=0;j<3;j++){
        const ty=midY+.034+j*.042
        box(x+.57,Y+ty,z-.13,.19,.036,.22,IVORY)
        box(x+.572,Y+ty,z-.13,.194,.038,.055,j%2?TEAL:SUN)
      }
      // Ribbed bottom steel drip tray
      for(let j=-5;j<=5;j++){
        const rz=z+.05*j
        facet([[back+.02,y-.465,rz-.012],[front-.01,y-.465,rz-.012],[front-.01,y-.452,rz],[back+.02,y-.452,rz]],'#28344c','#7c97ad','#9ab5c9','#384a68')
        facet([[back+.02,y-.452,rz],[front-.01,y-.452,rz],[front-.01,y-.465,rz+.012],[back+.02,y-.465,rz+.012]],'#384a68','#9ab5c9','#28344c','#1b2236')
      }
      // Four chunky 3D apricot work boots lined up toe-out toward the aisle
      for(let j=0;j<4;j++){
        const bz=z-.195+j*.13,bxp=x+.585
        // Dark charcoal lug sole + apricot rounded toe vamp projecting toward +x
        spin(bxp+.032,bz,[[y-.452,.118,.048,INK],[y-.422,.122,.05,'#3c3450'],[y-.40,.114,.048,RUST],[y-.355,.102,.044,SUN],[y-.325,.058,.038,AMBER]],8)
        // Tall boot shaft + padded honey collar + dark hollow
        spin(bxp-.018,bz,[[y-.36,.056,.045,RUST],[y-.29,.058,.046,SUN],[y-.23,.058,.047,AMBER],[y-.205,.063,.05,BUTTER],[y-.19,.042,.034,INK]],7)
        // Cream lace rungs on the front face
        for(let l=0;l<3;l++)panel(bxp+.042,y-.32+l*.036,bz,.036,.01,IVORY)
      }
    }
  }
  for(const [k,x] of XB.entries()){
     const kind=KIND[k], [a,b,dk]=ZON[kind], fx=x+.755
     const bulky=kind==='bulky',small=kind==='compact',n=bulky?7:small?22:14,tiers=bulky?1:small?3:2
     const pitch=8.8/n,th=2/tiers
     // Shadow reveal closes every sliver between doors; split around hero open locker i=11 for real 3D depth.
     if(k===3){
       bx(x+.736,x+.741,Y+.06,Y+2.105,21,27.92,'#192745')
       bx(x+.736,x+.741,Y+.06,Y+2.105,28.54,29.8,'#192745')
     }else bx(x+.736,x+.741,Y+.06,Y+2.105,21,29.8,'#192745')
     for(let i=0;i<n;i++){
        const z=21+pitch*(i+.5),hero=k===3
        for(let t=0;t<tiers;t++){
           const y=.06+th*(t+.5)
           // Exact bijection of all 202 unique IDs (1..202): hero bank top tier ends at 042 & 043 matching 01.png.
           const id=k===2?(i===0&&t===0?15:43+i*2+t):k===3?(t?30+i:16+i):[1,8,15,43,71,137][k]+i*tiers+t
           if(hero&&i===11){workKit(x,z,y,t,id);continue}
           const shade=(i+t)%2,indigoBay=hero&&i===8,skyBay=hero&&i===9
           const low=bulky||indigoBay?'#292252':small||skyBay?'#436f9c':shade?'#074352':'#0e4e59'
           const top=bulky||indigoBay?'#7479c4':small||skyBay?(shade?'#a5d8f7':'#cde5ff'):shade?'#39c598':'#39aec2'
           const w=pitch-.021,h=th-.019
           panel(fx,y,z,w,h,low,top)
           panel(fx+.002,y+h/2-.007,z,w,.013,top,IVORY)
           panel(fx+.002,y-h/2+.006,z,w,.011,INK,low)
           if(!small&&!skyBay){
             const grain=indigoBay?'#2b275c':shade?'#085056':'#104566',glow=indigoBay?'#a3a8ea':shade?'#b6f47e':'#6ee3ec'
             const edge=(v,d)=>[fx+.004,y+h*v,z+d*w]
             if(!bulky&&!indigoBay){
               // Paired mirrored botanical leaf husk relief: adjacent doors kiss along their shared seam.
               const pair=i%2?1:-1
               const mid=[fx+.015,y-.05,z+pair*w*.06]
               for(const s of [-1,1]){
                 const bias=s===pair?.47:.36
                 const outline=[edge(-.485,s*.16),edge(-.34,s*bias*.86),edge(-.05,s*bias),edge(.26,s*bias*.9),edge(.43,s*.24),edge(.485,-s*.05)]
                 const shades=[glow,shade?'#4cc871':'#25949f',grain,shade?'#1c7d6e':'#186680',top,glow]
                 for(let j=0;j<5;j++)facet([mid,outline[j],outline[j+1]],shade?'#1b7a69':'#145b74',shades[j],shades[j+1])
                 facet([edge(-.485,s*.16),edge(-.485,-s*.16),mid],low,low,grain)
                 facet([edge(.485,-s*.05),edge(.485,s*.05),mid],glow,glow,grain)
                 if(hero)for(let j=0;j<5;j++){
                   const p=outline[j],q=outline[j+1]
                   facet([p,q,[q[0]+.002,q[1],q[2]-.008*s],[p[0]+.002,p[1],p[2]-.008*s]],'#d8f58a','#8ce08e','#8ce08e','#d8f58a')
                 }
               }
             }else{
               panel(fx+.004,y-(bulky?.73:.32),z,bulky?.97:w*.82,bulky?.336:.21,INDIGOD,INDIGO2)
               for(let j=0;j<3;j++)panel(fx+.004,y+(bulky?.46:.28)+j*.052,z,bulky?.66:w*.66,.038,INK,'#444275')
             }
             // Recessed dark seed-petal vents framed in gleaming brass bevels.
             bloom(fx+.01,y+h*.282,z,bulky?.25:.155,GOLD,'#a86e22')
             bloom(fx+.016,y+h*.294,z,bulky?.205:.122,INK,'#4e2e44')
             if(hero)for(const sy of [-1,1])panel(fx+.012,y+sy*.364,z-w*.478,.024,.118,PLUMD,GOLD)
           }else if(skyBay){
             // Crisp sky-blue beveled inset panel echoing 01.png's compact rhythm accent.
             panel(fx+.005,y,z,w*.84,h*.86,'#5b8ec4','#b8e2ff')
             panel(fx+.007,y,z,w*.78,h*.8,'#6c9fd3','#95c9f0')
           }
           // Chunky glove-friendly recessed brass finger-cup latch + cast shadow.
           const pull=z+w*(i%2?-.245:.245),lockY=y-(small?.085:.095),width=small?.066:.088
           panel(fx+.013,lockY-.012,pull-.005,width+.028,.216,INK,low)
           panel(fx+.016,lockY,pull,width,.184,'#9e5e2e',GOLD)
           panel(fx+.018,lockY,pull,width*.56,.146,'#592e33',INK)
           if(small||hero||bulky)box(fx+.029,Y+lockY,pull+width*.37,.019,.138,.017,BRASS,true)
           if(id%5===1||id%9===0)panel(fx+.016,y+.024,z+w*.415,.033,.118,'#bf2958','#ff7d73')
           ID(id,fx+.018,y+(small?.115:bulky?.216:.152),z,small?.152:bulky?.305:.228,hero&&!skyBay)
           // Personal foreground locker stories matching 01.png (042 mascot+lotus pins, 043 postcard+woven patch).
           if(hero&&t===1&&i===12){
             // Door 042: smiling lime sprout mascot enamel pin & coral-pink lotus pin.
             const u=z+.15
             panel(fx+.015,y-.012,u-.006,.126,.126,'#093b44')
             jewel(fx+.022,y-.005,u,.01,.058,.056,'#9ee056',IVORY,8)
             for(const d of [-1,1])jewel(fx+.033,y+.002,u+d*.018,.004,.012,.009,INK,WHITE,5)
             line([[fx+.031,y-.022,u-.018],[fx+.031,y-.03,u],[fx+.031,y-.022,u+.018]],.004,INK)
             bloom(fx+.023,y+.048,u,.042,BRASS,GREEN)
             // Pink blooming lotus enamel pin directly underneath
             bloom(fx+.022,y-.135,u-.035,.095,'#ff6c8d','#ffe196')
             jewel(fx+.028,y-.105,u-.035,.008,.024,.022,GOLD,WHITE,6)
           }
           if(hero&&t===1&&i===13){
             // Door 043: tilted Wonder Wheel sunset postcard with magnet tacks + mended woven badge.
             const u=z-.04
             panel(fx+.014,y-.098,u-.012,.228,.16,'#0a3642')
             facet([[fx+.017,y-.168,u-.108],[fx+.017,y-.155,u+.106],[fx+.017,y-.018,u+.098],[fx+.017,y-.031,u-.116]],IVORY,IVORY,'#fff8dc','#fff8dc')
             facet([[fx+.019,y-.156,u-.096],[fx+.019,y-.145,u+.094],[fx+.019,y-.03,u+.087],[fx+.019,y-.041,u-.103]],'#ff9950','#ffb662','#4c3f8a','#6a50a8')
             jewel(fx+.023,y-.078,u+.032,.005,.029,.029,GOLD,WHITE,6)
             for(let j=0;j<3;j++)facet([[fx+.023,y-.148,u-.09+j*.055],[fx+.023,y-.075-j*.016,u-.048+j*.055],[fx+.023,y-.145,u-.005+j*.055]],PLUMD,INDIGO,PLUMD)
             for(const s of [-1,1])jewel(fx+.024,y-.033+s*.006,u+s*.085,.007,.014,.014,s>0?CORAL:GOLD,IVORY,6)
             // Much-mended woven turquoise & tangerine badge with stitched fringe
             const bu=u-.01,by=y-.275
             panel(fx+.014,by-.008,bu-.008,.175,.12,'#093640')
             facet([[fx+.017,by-.055,bu-.082],[fx+.017,by-.045,bu+.08],[fx+.017,by+.058,bu+.074],[fx+.017,by+.048,bu-.088]],'#27798a','#40b8a8','#e87938','#b84836')
             for(let j=0;j<7;j++)panel(fx+.02,by-.058,bu-.066+.022*j,.009,.026,RUST,GOLD)
             for(let j=0;j<5;j++)panel(fx+.02,by-.038+.02*j,bu+.082,.022,.008,AMBER,IVORY)
             bloom(fx+.023,by-.024,bu,.052,GOLD,'#ff835c')
           }
           if(hero&&t===1&&[5,7,10].includes(i)){
             const s=i%2?1:-1,u=z+s*.105
             jewel(fx+.021,y-.01,u,.009,.05,.052,i===10?'#ff8652':'#b4e058',IVORY,7)
             for(const d of [-1,1])jewel(fx+.03,y-.006,u+d*.016,.003,.011,.008,INK,WHITE,5)
             bloom(fx+.022,y+.032,u,.038,BRASS,AQUA2)
           }
        }
        // Sculpted brass gooseneck botanical sconces with glowing lotus-cupped amber lanterns.
        if(i%(small?3:bulky?1:2)===0){
          const ly=2.105
          panel(fx+.012,ly-.015,z,pitch*.72,.042,'#d47a2e','#ffe99e')
          // Wall mount medallion + curved brass gooseneck arm
          jewel(fx+.015,ly+.01,z,.016,.042,.042,BRASS,GOLD,6)
          line([[fx+.015,ly+.01,z],[fx+.075,ly+.065,z],[fx+.115,ly+.035,z]],.016,bronze,[0,0,1])
          // Glowing warm peach-amber faceted lotus orb + 4 cupped coral-gold petals
          jewel(fx+.115,ly-.028,z,.076,.082,.076,'#ffca78','#fffbe0',8)
          for(let p=0;p<4;p++){
            const pa=p*PI/2+PI/4,px=fx+.115+.068*cos(pa),pz=z+.068*sin(pa)
            facet([[fx+.115,ly-.105,z],[px,ly-.038,pz],[fx+.115+.042*cos(pa+.5),ly+.015,z+.042*sin(pa+.5)]],'#e06e3a','#ff9f64','#fff0b8')
          }
          // Subtle warm sconce highlight wash directly below on upper lintel edge
          panel(fx+.009,ly-.07,z,.32,.055,'#195e66','#ffd78a')
        }
     }
     // Stepped lintel cornice with brass molding strip & dark shadow reveal.
     bx(x-.03,x+.775,Y+2.1,Y+2.18,20.97,29.83,dk)
     panel(x+.778,2.14,25.4,8.84,.044,'#b0652c','#ffe38e')
     bx(x-.03,x+.78,Y,Y+.07,20.97,29.83,INK)
     panel(x+.782,.048,25.4,8.82,.034,'#a85d2e','#ffda7d')
     const back=k>0?ZON[KIND[k-1]][0]:INDIGO
     bx(x-.05,x-.012,Y+.05,Y+2.06,21,29.8,back)
     panel(x-.051,.931,25.4,8.8,1.385,'#1f4d5e',k===4?'#319489':back)
     if(k===4){
       // Hero left wall: crisp beveled pearl-ivory fascia peg rail + dark cast shadow + chunky brass hooks.
       bx(x-.112,x-.05,Y+1.585,Y+1.675,21.15,29.65,'#eef7f8')
       panel(x-.114,1.662,25.4,8.5,.024,'#dceef2',WHITE)
       panel(x-.052,1.545,25.4,8.5,.075,'#12414c','#1e5964')
       for(let i=0;i<19;i++){
         const z=21.32+i*.44
         bx(x-.135,x-.095,Y+1.535,Y+1.655,z-.026,z+.026,'#e89c30')
         box(x-.142,Y+1.555,z,.024,.042,.046,GOLD,true)
       }
     }else{
       beam([x-.07,Y+1.62,21.2],[x-.07,Y+1.62,29.6],.025,STEEL)
       for(let i=0;i<19;i++){
         const z=21.32+i*.44
         bx(x-.12,x-.06,Y+1.57,Y+1.62,z-.02,z+.02,AMBER)
       }
       for(let i=0;i<5;i++){
         const z=21.32+(i*4+k%3)*.44,c=JEWEL[(i+k)%7]
         line([[x-.09,1.411,z-.053],[x-.1,1.615,z],[x-.09,1.411,z+.053]],.012,INK)
         spin(x-.14,z,[[.99,.042,.092,INK],[1.042,.075,.139,c],[1.35,.07,.124,c],[1.428,.04,.08,BUTTER],[1.44,0,0,c]],6)
         panel(x-.216,1.15,z,.126,.058,PLUMD,AMBER)
       }
     }
     bx(x-.22,x-.05,Y+.08,Y+.12,21.2,29.6,'#46506e')
  }
  // The aisle rail. The nearest hooks have kit hung on them, rather than centred
  // on the bench, so all the gear stays inside the existing shoe-tray profile.
  {
    const x=-56.4,hook=i=>21.32+.44*i
    const loop=(z,w,y,c=bronze)=>line([[x-.142,y,z+w],[x-.125,1.568,z+.032],[x-.106,1.602,z],[x-.125,1.568,z-.032],[x-.142,y,z-w]],.015,c)
    const shadow=(z,w,y,h)=>facet(times(10,i=>[x-.053,y+h*cos(i*PI/5),z+w*sin(i*PI/5)]),'#154652')
    const z=hook(18),u=hook(17)
    shadow(z,.204,1.19,.302);shadow(u,.232,1.11,.355)
    // Open raspberry Bath Brigade wash capsule. Lid, hinge, brass clasp, soap pearls, bar soap & three combs.
    loop(z,.024,1.43,INK)
    const rose='#ff3c74',wine='#7d0939'
    spin(x-.148,z,[[.932,0,0,PLUMD],[.964,.068,.116,wine],[1.076,.09,.188,'#b50e51'],[1.224,.082,.182,rose],[1.26,.074,.168,'#ff9db0'],[1.242,.064,.156,'#a30e3d'],[1.212,0,0,wine]],12)
    line([[x-.102,1.252,z-.146],[x-.102,1.252,z+.146]],.018,bronze)
    // Open concave lid angled upward + gleaming brass latch tab
    spin(x-.102,z,[[1.256,.028,.15,wine],[1.326,.05,.182,'#c21756'],[1.41,.052,.132,rose],[1.462,0,0,'#ff9a80']],10)
    jewel(x-.144,1.346,z,.014,.08,.142,'#891242',rose)
    jewel(x-.148,1.432,z,.014,.02,.028,GOLD,IVORY)
    // Peach bar soap + glowing iridescent pearl bubble inside open rim
    box(x-.168,Y+1.258,z+.015,.052,.048,.092,'#ffc391')
    jewel(x-.176,1.268,z+.105,.048,.048,.048,'#9bc2ff',WHITE,8)
    jewel(x-.214,1.288,z+.114,.011,.013,.013,WHITE)
    // Three colorful spiral-tipped grooming combs peeking out
    for(const [i,c] of [AQUA,'#ffab3f','#ffefa8'].entries()){
      const a=z-.018-i*.046,y=1.378+.026*sin(i*PI/2)
      line([[x-.182,1.23,a+.022],[x-.18,y,a],[x-.18,y+.016,a-.022],[x-.18,y+.003,a-.04],[x-.18,y-.012,a-.024]],.009,c)
      for(let j=0;j<6;j++)line([[x-.181,y-.024-j*.013,a+.005+j*.002],[x-.181,y-.028-j*.013,a-.029+j*.002]],.0035,c)
    }
    // Use the supplied wordmark only on the physical name patch. Vite embeds
    // the source in the offline build. Downsample on decode for a tiny GPU map.
    const patch=document.createElement('canvas')
    patch.width=256;patch.height=84
    const tex=new T.CanvasTexture(patch);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    const patchArt=new Image()
    patchArt.onload=()=>{
      patch.getContext('2d').drawImage(patchArt,0,0,256,84)
      tex.needsUpdate=true;requestRedraw()
    }
    patchArt.src=bathBrigade
    const badge=new T.Mesh(new T.PlaneGeometry(.296,.097),new T.MeshBasicMaterial({map:tex,alphaTest:.2,transparent:true}))
    badge.position.copy(V(x-.244,Y+1.124,z+.006));badge.rotation.y=-PI/2
    group('crewfit1').add(badge)
    // Ravine Club trail pack: three strata of sandstone, stitched canyon arch,
    // glowing turquoise river zip, olive side pouches with brass buckles & dangling straps.
    const ochre='#fc7824',olive='#8a722a',ox='#8c2628'
    loop(u,.058,1.42,olive)
    spin(x-.144,u,[[.84,.058,.118,'#3e2235'],[.878,.084,.174,olive],[.94,.09,.196,'#a3402d'],[1.232,.088,.192,'#d64419'],[1.348,.078,.158,ochre],[1.408,.052,.09,'#ffb53b'],[1.428,0,0,AMBER]],10)
    for(const s of [-1,1]){
      const h=u+s*.17
      line([[x-.134,1.342,h-s*.054],[x-.104,1.324,h],[x-.094,1.16,h+.028*s],[x-.086,.935,h],[x-.145,.885,h-s*.026],[x-.152,.785,h-s*.018]],.024,olive)
      jewel(x-.156,1.052,h,.064,.124,.055,olive)
      line([[x-.115,1.195,h+.03*s],[x-.184,1.195,h+.036*s],[x-.214,1.192,h-.058*s]],.016,bronze)
      box(x-.15,Y+1.192,h+.038*s,.038,.066,.026,INK)
      box(x-.15,Y+1.192,h+.053*s,.024,.044,.008,GOLD,true)
    }
    const stitch=(a,r,c,dx=.232)=>line(a.map(([v,h])=>[x-dx,h,u+v]),r,c)
    stitch([[.148,1.144],[.135,1.262],[.092,1.344],[.044,1.375],[-.058,1.38],[-.133,1.302],[-.148,1.245]],.015,bronze,.212)
    for(const [i,c] of [ox,'#c63d21',ochre].entries()){
      const h=1.006+.082*i
      stitch([[.136,h-.022],[.088,h+.026],[.035,h+.042],[-.06,h+.004],[-.108,h+.022],[-.142,h-.002]],.035,c,.218)
      stitch([[.136,h-.008],[.088,h+.047],[.035,h+.062],[-.06,h+.025],[-.108,h+.043],[-.142,h+.019]],.006,AMBER,.248)
    }
    jewel(x-.222,1.272,u+.058,.017,.054,.052,'#441a2e',ox)
    stitch([[.122,1.216],[.118,1.282],[.095,1.324],[.056,1.336],[.022,1.321],[.004,1.281],[.003,1.234]],.017,bronze,.234)
    const river=[[.068,1.26],[.051,1.24],[-.007,1.216],[-.017,1.188],[.034,1.14],[.012,1.112],[-.098,1.076],[-.14,1.036]]
    stitch(river,.023,'#082657',.251);stitch(river,.015,'#00c8f5',.26)
    stitch(river,.004,SKY,.274)
    stitch([[-.137,1.04],[-.142,1.004],[-.124,.986]],.01,bronze,.256)
    jewel(x-.228,.952,u,.022,.058,.136,ox,RED)
    stitch([[.036,.984],[-.006,.971],[.024,.954],[.042,.948],[.005,.93]],.014,AMBER,.25)
    stitch([[.036,.984],[-.006,.971],[.024,.954],[.042,.948],[.005,.93]],.008,AQUAD,.258)
    // Trioptic brass-rimmed alien goggles on leather strap with buckle.
    const g=hook(16)
    loop(g,.06,1.356,'#8d5228')
    box(x-.136,Y+1.47,g-.048,.02,.042,.034,GOLD,true)
    shadow(g,.175,1.268,.154)
    line([[x-.145,1.332,g-.088],[x-.145,1.248,g],[x-.145,1.332,g+.088]],.018,bronze)
    for(const s of [-1,0,1]){
      const h=1.248+.086*Math.abs(s),p=g+.089*s
      jewel(x-.134,h,p,.074,.09,.088,INK,BLUE,8)
      jewel(x-.198,h,p,.024,.076,.078,GOLD,IVORY,8)
      jewel(x-.215,h,p,.017,.058,.058,'#2534b0',SIG,8)
      jewel(x-.233,h+.025,p+.019,.004,.015,.016,WHITE)
    }
    // Folded striped work towel right beside goggles (hook 15), plus forked rain capes & extra towels along the rail.
    for(const [i,a] of [[15,true],[12,false],[9,true],[6,false],[2,true]]){
      const p=hook(i),h=a?.835:.58
      shadow(p,.178,1.045,a?.312:.512)
      line(times(13,j=>[x-.116,1.51+.09*cos(j*PI/6),p+.086*sin(j*PI/6)]),.014,bronze)
      for(let j=0;j<6;j++){
        const edge=(l,r)=>{
           const bot=h+(a?.028*sin(l):.216*(1-Math.abs(l-3)/3)),spread=.068+.118*r
           return [x-.144-(l%2)*.044,1.474*(1-r)+bot*r,p+(l-3)*spread/3]
        }
        const c=a?IVORY:INDIGO2
        for(const [v,w,t] of [[0,.65,c],[.65,.75,a?SUN:PLUM],[.75,.83,c],[.83,.925,a?TEAL:INDIGO],[.925,.975,c],[.975,1,BRASS]]){
          const d=mixc(t,INK,.44)
          facet([edge(j,v),edge(j+1,v),edge(j+1,w),edge(j,w)],...((j%2)?[t,d,d,t]:[d,t,t,d]))
        }
      }
    }
    // Constellation of punched shift tokens dangling from a brass ring (hook 14).
    const tk=hook(14)
    line(times(11,j=>[x-.116,1.515+.072*cos(j*PI/5),tk+.068*sin(j*PI/5)]),.012,bronze)
    for(const [j,c] of [SUN,TEAL,RED].entries()){
       const p=tk+.072*(j-1),y=1.355-.086*j
       line([[x-.124,1.47,tk],[x-.124,y,p]],.008,bronze)
       jewel(x-.128,y,p,.022,.074,.073,c,IVORY,8)
       for(let i=0;i<3;i++)jewel(x-.15,y+.024*sin(i*2.1),p+.024*cos(i*2.1),.003,.009,.009,INK,INK,5)
    }
    // Carved botanical dado band + gleaming twin-bar brass shoe rack + neatly paired alien shoes (fixed strap alignment).
    panel(x-.054,.255,25.4,8.7,.43,'#1b4554','#2c7874')
    panel(x-.057,.478,25.4,8.7,.028,'#9d6332',GOLD)
    for(let i=0;i<25;i++){
      const lz=21.43+i*.332
      line([[x-.058,.08,lz-.15],[x-.058,.29,lz-.12],[x-.058,.44,lz],[x-.058,.29,lz+.12],[x-.058,.08,lz+.15]],.007,bronze)
      bloom(x-.061,.178,lz,.168,'#e59268',IVORY)
    }
    // Twin-bar curved brass shoe rail with wall standoffs
    line([[x-.058,.176,21.25],[x-.215,.176,21.25],[x-.215,.176,29.55],[x-.058,.176,29.55]],.019,bronze)
    line([[x-.058,.125,21.25],[x-.19,.125,21.25],[x-.19,.125,29.55],[x-.058,.125,29.55]],.014,bronze)
    for(const sz of [22.2,24.6,26.8,28.8])line([[x-.058,.176,sz],[x-.215,.176,sz]],.014,bronze)
    for(const [j,p] of [27.92,27.46,27.22,26.96,25.88,25.64].entries()){
      const s=j===0?1:.52,xc=x-.145
      // Contact shadow under sole
      facet([[xc-.08*s,.121,p-.2*s],[xc+.08*s,.121,p-.2*s],[xc+.08*s,.121,p+.2*s],[xc-.08*s,.121,p+.2*s]],'#122c38')
      spin(xc,p,[[.122,.075*s,.195*s,INK],[.122+.046*s,.08*s,.205*s,SUN],[.122+.072*s,.074*s,.196*s,IVORY],[.122+.122*s,.058*s,.18*s,j>3?INDIGO:TEAL],[.122+.16*s,.038*s,.116*s,j>3?INDIGOD:TEALD],[.122+.17*s,0,0,INK]],10)
      line([[xc-.052*s,.122+.095*s,p+.136*s],[xc-.01*s,.122+.204*s,p+.056*s],[xc+.026*s,.122+.198*s,p-.134*s],[xc-.042*s,.122+.084*s,p-.134*s]],s*.019,IVORY)
    }
  }
  // Benches retain their 460 mm footprint, half-metre seat and clear 1.4 m break.
  for(const k of [0,1,2,3,4]){
     const [a,b,dk]=ZON[KIND[k]], bx0=XB[k]+2
     for(const [z0,z1] of [[21.5,25.0],[26.4,29.2]]){
        // Warm persimmon beveled frame + amber top chamfer
        bx(bx0-.23,bx0+.23,Y+.416,Y+.492,z0,z1,'#ef733d')
        bx(bx0-.2,bx0+.2,Y+.12,Y+.145,z0+.1,z1-.1,dk)
        // 5 sculpted beveled emerald-mint seat slats with dark shadow grooves between them
        for(let j=0;j<5;j++){
          const sx=bx0-.208+j*.084
          facet([[sx,.503,z0+.028],[sx+.077,.503,z0+.028],[sx+.077,.503,z1-.028],[sx,.503,z1-.028]],'#70ceb8','#8fe3c9','#c7fad8','#7cdac7')
          if(j<4)facet([[sx+.077,.496,z0+.028],[sx+.084,.496,z0+.028],[sx+.084,.496,z1-.028],[sx+.077,.496,z1-.028]],'#174f4c')
        }
        for(const z of [z0+.2,z1-.2]){
          bx(bx0-.2,bx0+.2,Y,Y+.43,z-.042,z+.042,dk)
          bx(bx0-.184,bx0+.184,Y+.12,Y+.31,z-.046,z+.046,INK)
          box(bx0,Y+.356,z,.315,.022,.102,BRASS,true)
          // Brass-capped feet on each bench leg
          for(const sx of [-1,1])box(bx0+sx*.16,Y+.028,z,.075,.056,.092,GOLD,true)
        }
        // Sculpted lotus emblem medallion on bench ends facing the camera (matching 01.png lower-left!)
        if(k===3){
          for(const [ez,dir] of [[z1,1],[z0,-1]]){
            const fz=ez+dir*.004
            facet([[bx0-.17,.42,fz],[bx0+.17,.42,fz],[bx0+.14,.482,fz],[bx0-.14,.482,fz]],'#291a3d','#291a3d','#422a5a','#422a5a')
            // Glowing 3-petal apricot-gold lotus relief on bench end
            for(const s of [-1,0,1]){
              const h=s?.055:.075,dx=s*.078
              facet([[bx0,.426,fz+dir*.003],[bx0+dx*.5-.024,.426+h*.52,fz+dir*.003],[bx0+dx,.426+h,fz+dir*.003],[bx0+dx*.5+.024,.426+h*.52,fz+dir*.003]],'#ff904d','#ffd77d','#fff7cc','#ff904d')
            }
          }
        }
        for(const s of [-1,1])panel(bx0+s*.202,.369,(z0+z1)/2,z1-z0-.39,.094,'#884430','#ffda6d')
        if(k===3){
          // Neatly tucked striped alien gym duffels inside the recessed under-seat bag cradle
          for(const s of [-1,1]){
            const z=s>0?z1-.54:z0+.54
            spin(bx0,z,[[.146,.145,.202,INK],[.208,.178,.228,INDIGO],[.326,.144,.194,INDIGOD],[.348,.112,.18,AMBER]],8)
            for(const d of [-1,1])panel(bx0+d*.181,.246,z,.074,.178,RUST,SUN)
          }
        }
     }
     rect([bx0+.35,20.4],[bx0+.65,30.2],Y,a)
     bx(bx0+.35,bx0+.65,Y+.012,Y+.02,20.4,20.46,dk)
  }
  // The dry lane: pale sea-glass terrazzo with crisp baked plinth/bench shadows,
  // sweeping teal-and-dual-gold inlaid stripes and dappled warm/aqua skylight pools.
  {
    const floor=(x,z)=>[x,.009,z],lo=-58.518,hi=-56.67
    const xs=[lo,lo+.155,-57.96,-57.64,-57.504,-57.03,hi]
    for(let j=0;j<19;j++){
      const z=21+j*.46
      const tile=(i,t)=>{
        const gap=t>=9&&t<=11
        return [i===0?'#9e5b34':i===1?'#ffdf9e':i<4?'#b4d8d4':gap?'#a2c9c2':i===4?'#4d546d':i===5?'#352c4b':'#6da396','#bddad8'][i===2&&t%2?1:0]
      }
      for(let i=0;i<6;i++)facet([floor(xs[i],z),floor(xs[i+1],z),floor(xs[i+1],z+.46),floor(xs[i],z+.46)],tile(i,j),tile(i+1,j),tile(i+1,j+1),tile(i,j+1))
      // Sweeping turquoise inlaid ribbon flanked by crisp golden brass edge seams
      for(const s of [0,1]){
        const at=(t,r)=>[lo+.13+s*.75+.032*sin(.98*t)+r,.012,21+.46*t]
        for(const [l,h,c] of [[-.012,0,BRASS],[0,.052,TEALD],[.052,.065,GOLD]])facet([at(j,l),at(j,h),at(j+1,h),at(j+1,l)],c)
      }
      // Clean terrazzo mineral chips (trimmed count, crisper readable scale)
      for(let i=0;i<7;i++){
        const x=lo+.21+randomAt(j*33+i)*.59,p=z+.43*randomAt(j*17+i+52),r=.008+.011*randomAt(j*64+i)
        facet([[x,.011,p-r],[x+r,.011,p],[x,.011,p+r]],i%3?'#8eb6b8':'#fff8cf')
      }
      // Dappled warm apricot & swimming aqua light pools cast from the skylight baffles
      const x=lo+.33+.21*sin(j*1.63),c=j%2?'#ffedb8':'#9afef0'
      for(let i=0;i<8;i++){
        const p=t=>[x+.128*sin(t*PI/4),.011,z+.19+.185*cos(t*PI/4)+.05*sin(t*PI/4)]
        facet([[x,.011,z+.19],p(i),p(i+1)],c,'#bad9d7','#bad9d7')
      }
    }
  }
  // Folded striped towel stack on the far bench + framed aqua "← SHOWERS" blade sign with brass hangers & droplet emblem.
  {
    for(let j=0;j<3;j++){
      const y=.536+j*.068
      box(-57.3,Y+y,24.75,.34,.062,.38,IVORY)
      for(let i=0;i<3;i++)box(-57.24-.038*i,Y+y,24.75,.025,.065,.388,[SUN,TEAL,SUN][i])
    }
    // Physical beveled casing, twin brass suspension rods & sculpted water-droplet emblem for "← SHOWERS"
    const sx=-56.736,sy=1.934,sz=21.15
    bx(sx-.86,sx+.86,Y+sy-.195,Y+sy+.195,sz-.032,sz-.004,'#065d68')
    for(const rx of [sx-.62,sx+.62])line([[rx,sy+.195,sz-.018],[rx,3.92,sz-.018]],.014,bronze)
    // Brass border trim around sign face + sculpted glowing droplet icon at left/right end
    line([[sx-.86,sy-.195,sz],[sx+.86,sy-.195,sz],[sx+.86,sy+.195,sz],[sx-.86,sy+.195,sz],[sx-.86,sy-.195,sz]],.016,bronze,[0,0,1])
    jewel(sx-.76,sy-.025,sz+.018,.048,.052,.016,AQUA2,WHITE,7)
    facet([[sx-.8,sy-.01,sz+.022],[sx-.72,sy-.01,sz+.022],[sx-.76,sy+.09,sz+.022]],AQUA2,AQUA2,WHITE)
    sign('←  Showers',sx+.04,Y+sy,sz+.004,1.52,.31,'#087f87',PI,IVORY)
  }
  // Friendly four-handed periwinkle alien attendant sorting towels at the far bench.
  // Built in crewBuf and added to group('people1') so Hide people toggles staff cleanly.
  {
    cur=crewBuf
    const x=-56.835,z=24.58,skin='#a99ff0',skinHi='#d1cbff',navy='#323272',lime='#d8fa3d'
    // Painted contact shadow disc under grounded boots
    facet(times(10,i=>[x-.01+.22*cos(i*PI/5),.014,z+.24*sin(i*PI/5)]),'#2c2647')
    for(const s of [-1,1]){
      const p=z+s*.104
      // Chunky orange work boots with dark charcoal lug soles & cream lace highlights
      jewel(x-.03,.076,p,.168,.076,.084,SUN,AMBER,8)
      facet([[x-.18,.018,p-.07],[x+.11,.018,p-.07],[x+.11,.018,p+.07],[x-.18,.018,p+.07]],INK)
      panel(x-.115,.1,p,.042,.012,IVORY)
      // Indigo coverall legs with orange boot cuffs & side cargo-pocket stripes
      spin(x,p,[[.112,.092,.08,RUST],[.146,.104,.085,SUN],[.182,.085,.079,navy],[.38,.094,.088,INDIGO],[.575,.118,.086,INDIGOD]],8)
      facet([[x-.05,.31,p+s*.09],[x+.04,.31,p+s*.09],[x+.04,.37,p+s*.09],[x-.05,.37,p+s*.09]],SUN,SUN,AMBER,AMBER)
    }
    // Tailored indigo coveralls torso with tangerine waist belt, gold buckle, collar & chest badge
    spin(x,z,[[.455,.12,.176,navy],[.535,.142,.184,INDIGO],[.585,.138,.168,SUN],[.628,.12,.148,INDIGOD],[.84,.15,.18,navy,-.052],[.905,.122,.142,SUN,-.086],[.932,.086,.082,skin,-.092]],9)
    jewel(x-.135,.585,z,.022,.038,.048,GOLD,IVORY,6)
    jewel(x-.07,.81,z+.164,.054,.048,.018,GOLD,IVORY,6)
    // Four expressive arms (upper & lower pairs) with orange cuffs reaching onto the towel stack
    for(const s of [-1,1])for(const j of [0,1]){
      const p=z+s*.138,h=.835-j*.152,d=-57.21-j*.14
      const elbow=[-57.105,h+.03,p+.078*s]
      line([[x-.058,h,p],elbow],.072,[INDIGO,navy,INDIGOD,INDIGO])
      line([elbow,[-57.14,h+.024,p+.065*s]],.07,SUN)
      line([elbow,[d,.742,p+.078]],.04,skin)
      jewel(d,.728,p+.078,.064,.038,.052,skin,skinHi,7)
    }
    // Expressive angled periwinkle head, 3 plump swept-back soft crown fins, big glossy eyes & lime spectacles
    const f=x-.132
    jewel(f,1.085,z,.176,.198,.178,skin,skinHi,9)
    for(const s of [-1,0,1]){
      const p=z+s*.088
      spin(f,p,[[1.19,.054,.054,INDIGO],[1.292,.068,.065,skin,.024,s*.038],[1.39+.06*(1-Math.abs(s)),.066,.058,skinHi,.086,s*.064],[1.442+.05*(1-Math.abs(s)),0,0,WHITE,.135,s*.084]],8)
    }
    for(const s of [-1,1]){
      const p=z+.114+s*.05,u=f-.118+s*.05
      jewel(u,1.1,p,.048,.06,.045,INK,BLUE,8)
      jewel(u-.025,1.116,p+.032,.015,.019,.015,WHITE)
      jewel(u-.014,1.09,p+.036,.007,.009,.007,SIG)
      // Chunky lime-green round glasses rim
      line(times(13,j=>[u-.032+.054*sin(j*PI/6),1.098+.07*cos(j*PI/6),p+.032+.054*sin(j*PI/6)]),.013,lime)
    }
    // Glasses nose bridge + cheerful smile
    line([[f-.15,1.102,z+.12],[f-.12,1.102,z+.15]],.011,lime)
    line([[f-.178,.992,z+.052],[f-.14,.974,z+.098],[f-.088,.994,z+.14]],.009,PLUMD)
    cur=hallBuf
  }
  // An opening seedpod skylight. Backlit pink/peach/lime petals follow the four amber rails,
  // surrounding a glowing aquamarine caustic light well with a pointed golden cusp and the
  // upright little golden Pond pilot riding the curled pink leaf boat.
  {
    const x=cx,z=25.883
    for(const s of [-1,1]){
      for(const r of [1.27,2.19]){
        box(x+s*r,Y+3.966,25.4,.105,.142,8.8,PLUMD)
        box(x+s*r,Y+3.891,25.4,.053,.01,8.8,AMBER,true)
        for(const p of [21.27,27.97,29.51])box(x+s*r,Y+4.565,p,.052,1.22,.062,PLUMD)
      }
      // Graduated pearl lamp strings following both curving bronze seams
      for(let i=0;i<15;i++){
        const t=i/14,p=21.365+t*7.353,u=x+s*(.29+1.231*sin(t*PI*.763)),h=3.38+.33*t
        if(i<14)line([[u,h,p],[x+s*(.29+1.231*sin((t+1/14)*PI*.763)),h+.024,p+.526]],.036,bronze)
        jewel(u,h-.02,p,.028,.025,.028,BRASS,GOLD,6)
        jewel(u,h-.086,p,.07,.086,.07,'#ffdda8','#fffdf0',8)
      }
    }
    // Deep mulberry vaulted ventilation fins / ceiling coffers behind the canopy
    for(let i=0;i<16;i++)box(x,Y+4.109,21.25+i*.553,5.6,.211,.216,i%2?PLUMD:'#3c224c')
    // Luminous aquamarine caustic light well + sculpted golden rim + iconic downward-pointing finial cusp
    const well=(a,r)=>[x+1.42*r*cos(a),3.542+.138*(1-r*r),z+3.52*r*sin(a)]
    for(let j=0;j<32;j++){
      const a=j*PI/16,b=a+PI/16
      facet([well(a,0),well(a,.54),well(b,.54)],'#5ff2ff','#0d99cc','#22c4dc')
      facet([well(a,.54),well(b,.54),well(b,1),well(a,1)],'#0d99cc','#22c4dc','#73ffe2','#06b8c4')
      line([well(a,1),well(b,1)],.054,bronze,[0,1,0])
      // Layered swimming caustic web polygons suspended slightly below the glowing well
      const p=(ang,rad)=>{const q=well(ang,rad);q[1]-=.026;return q}
      const r1=.32+.19*sin(5*a),r2=.62+.16*cos(7*a)
      facet([p(a,r1),p(b,.32+.19*sin(5*b)),p(a,r1+.058)],'#92fcff',WHITE,SIG)
      facet([p(a,r2),p(b,.62+.16*cos(7*b)),p(a,r2+.046)],AQUA,'#d9ffff',SIG)
      if(j%2===0)facet([p(a,r1+.04),p(b,r2),p(a+.075,r1+.11)],'#7ef8ff',WHITE,AQUA)
    }
    // Iconic pointed golden lotus finial cusp at the near (+z) tip of the medallion
    const cuspZ=z+3.52
    facet([[x-.26,3.53,cuspZ-.16],[x+.26,3.53,cuspZ-.16],[x,3.26,cuspZ+.18]],GOLD,GOLD,'#fff3b0')
    facet([[x-.16,3.54,cuspZ-.12],[x+.16,3.54,cuspZ-.12],[x,3.34,cuspZ+.14]],AMBER,AMBER,IVORY)
    // Radiant backlit poppy-pink, peach & lime-emerald faceted canopy petals with raised bronze vein ribs
    for(const s of [-1,1])for(let j=0;j<7;j++){
      const pt=(i,k)=>{
        const t=i/7,f=sin(t*PI),d=k*.5
        return [x+s*(.08+1.34*f+.11*j+(j>2?.55:.28)*d*f),3.475-.16*f+.045*j+.16*d*f,z-3.6+7.2*t-.19*j+.44*d*f]
      }
      const tones=[['#ffca74','#ff4484','#ffb275'],['#ff9164','#dc2d78','#ffe09c'],['#ff7266','#ea2d7a','#ffe082'],['#fed65e','#62bf7e','#6cf0c2'],['#68e0bc','#137d8c','#b8ffd0'],['#9bc23e','#107a84','#4be69c'],['#36798a','#0c425e','#90e5ac']][j]
      for(let i=0;i<7;i++)for(const k of [0,1])facet([pt(i,k),pt(i,k+1),pt(i+1,k+1),pt(i+1,k)],tones[k],tones[k+1],tones[k+1],tones[k])
      line(times(8,i=>pt(i,0)),.022,bronze,[0,1,0])
    }
    // Curled poppy-pink & gold leaf boat suspended in relief inside the turquoise light well
    for(const s of [-1,1]){
      const p=(t,h)=>[x+s*.7*t,3.18+.28*t*t+.075*h,z+.1+.38*h+.12*t]
      for(let i=0;i<6;i++){
        const a=i/6,b=(i+1)/6
        for(const d of [-1,1])facet([p(a,0),p(b,0),p(b,d*(1-b)),p(a,d*(1-a))],'#ff9d78','#fff2ac','#f22972','#ff5c87')
        line([p(a,1-a),p(b,1-b)],.022,bronze)
      }
    }
    // Sweeping golden stern tendril curling up on the right (-x) tip of the leaf boat
    line([[x-.68,3.44,z+.22],[x-.82,3.56,z+.18],[x-.88,3.68,z+.12],[x-.78,3.72,z+.1]],.018,bronze)
    // Upright little golden Pond drop pilot seated inside the curled pink leaf boat, facing +z toward viewer
    jewel(x,3.33,z+.12,.118,.125,.11,AMBER,GOLD,8)
    jewel(x,3.49,z+.14,.112,.132,.106,'#ffd963',IVORY,8)
    for(const s of [-1,1]){
      jewel(x+s*.064,3.595,z+.13,.028,.056,.024,GOLD,IVORY,6)
      jewel(x+s*.044,3.5,z+.236,.022,.029,.014,INK,WHITE,6)
      jewel(x+s*.05,3.51,z+.246,.007,.009,.006,WHITE,WHITE,5)
    }
    // Lush overhanging botanical leaf cornice, reed fins & glowing faceted peach-rose fruits on left partition.
    bx(-56.486,-56.219,Y+2.063,Y+2.165,21,29.8,TEALD)
    for(let i=0;i<47;i++){
      const p=21.15+i*.182,s=i%2?1:-1,h=.32+randomAt(52+i)*.54
      const c=[TEAL,'#a9e354','#8f3e84','#1f88a3','#52c7a8'][i%5]
      const root=[-56.353,2.125,p],mid=[-56.51,2.14+h*.52,p+s*.075],tip=[-56.59,2.18+h,p+s*.24]
      for(const d of [-1,1]){
        const e=[-56.42,2.135+h*.53,p+s*.072+d*.172]
        facet([root,e,mid],INK,c,TEALD)
        facet([mid,e,tip],TEALD,c,d>0?'#c7f776':GOLD)
      }
      // Curved bronze stems suspending glowing faceted peach-rose seed drops (+ paired smaller buddy bud!)
      if(i%5===1){
        const end=[-56.76,2.24,p+.16]
        line([root,[-56.53,2.47,p+.045],[-56.71,2.39,p+.12],end],.016,bronze)
        jewel(end[0],end[1]-.095,end[2],.085,.124,.086,'#f53576','#ffe391',7)
        jewel(end[0]+.09,end[1]-.02,end[2]-.12,.042,.062,.042,'#ff668c','#ffea9f',6)
      }
    }
  }
  const coloursGeo=new T.BufferGeometry()
  coloursGeo.setAttribute('position',new T.Float32BufferAttribute(hallBuf.pos,3))
  coloursGeo.setAttribute('color',new T.Float32BufferAttribute(hallBuf.rgb,3))
  coloursGeo.setIndex(hallBuf.idx)
  const hall=new T.Mesh(coloursGeo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  hall.name='Changing Hall · Pond enamel and fittings'
  const crewGeo=new T.BufferGeometry()
  crewGeo.setAttribute('position',new T.Float32BufferAttribute(crewBuf.pos,3))
  crewGeo.setAttribute('color',new T.Float32BufferAttribute(crewBuf.rgb,3))
  crewGeo.setIndex(crewBuf.idx)
  const crewMesh=new T.Mesh(crewGeo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  crewMesh.name='Changing Hall · locker attendant'
  const ids=new T.BufferGeometry(),map=new T.CanvasTexture(atlas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  ids.setAttribute('position',new T.Float32BufferAttribute(numbers,3))
  ids.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  group('people1').add(crewMesh)
  group('crewfit1').add(hall,new T.Mesh(ids,new T.MeshBasicMaterial({map,alphaTest:.32,side:T.DoubleSide})))
  // zone blades above the pairs, both faces
  for(const [x,kind] of [[-64.74,'bulky'],[-58.94,'std'],[-53.14,'compact']]){
     const [a,b,dk]=ZON[kind], fg=kind==='compact'?INK:IVORY
     for(const sx of [-.9,.9])beam([x+sx,11.2,30.3],[x+sx,Y+4.1,30.3],.02,INK)
     bx(x-1.1,x+1.1,Y+3.5,Y+4.12,30.22,30.38,dk)
     sign(ZNAME[kind],x,Y+3.81,30.4,2.0,.56,a,PI,fg);sign(ZNAME[kind],x,Y+3.81,30.2,2.0,.56,a,0,fg)
  }
  // full-length mirrors at the south ends of the aisles
  for(const x of [-66.19,-60.39,-54.59]){
     mirror(x-.5,x+.5,Y+.2,Y+2.2,20.5,1,false)
     bx(x-.45,x-.38,Y,Y+.2,20.35,20.7,BRASS);bx(x+.38,x+.45,Y,Y+.2,20.35,20.7,BRASS)
  }
  // lobby between the lockers and the showers: wet/dry mat, towel return bins, drying bench, universal change room
  bx(-52.6,-50.2,Y,Y+.02,23.7,26.4,'#2b2f4a')
  for(let i=0;i<7;i++)bx(-52.5+i*.33,-52.4+i*.33,Y+.02,Y+.03,23.8,26.3,'#3b4064')
  for(let i=0;i<3;i++){bx(-51.7+i*.5,-51.3+i*.5,Y,Y+.7,29.0,29.5,[AQUA,AQUA2,WHITE][i]);bx(-51.72+i*.5,-51.28+i*.5,Y+.7,Y+.74,28.98,29.52,AQUAD)}
  // each towel bin gets a dark return slot, a colour band and a header that reads from both sides
  for(let i=0;i<3;i++){
     const xc=-51.5+i*.5
     bx(xc-.14,xc+.14,Y+.745,Y+.76,29.1,29.4,INK)
     for(const [zf,d] of [[28.98,-1],[29.52,1]])bx(xc-.17,xc+.17,Y+.36,Y+.5,zf+(d>0?0:-.01),zf+(d>0?.01:0),[SUN,CORAL,TEAL2][i])
  }
  for(const x of [-51.75,-50.15])bx(x-.02,x+.02,Y+.74,Y+.98,29.2,29.3,STEEL)
  bx(-51.6,-50.3,Y+.9,Y+1.0,29.18,29.32,AQUAD)
  sign('Towels in',-50.95,Y+.95,29.17,1.2,.18,AQUAD,0,WHITE);sign('Towels in',-50.95,Y+.95,29.33,1.2,.18,AQUAD,PI,WHITE)
  // modesty baffle inside the shower entrance: frosted panel on feet, 2.1 m clear on both sides of the open door
  bx(-49.55,-49.5,Y+.2,Y+1.75,24.5,25.7,MIST);bx(-49.58,-49.47,Y+1.75,Y+1.8,24.45,25.75,AQUAD);bx(-49.58,-49.47,Y+.15,Y+.2,24.45,25.75,AQUAD)
  for(const z of [24.48,25.72])bx(-49.7,-49.35,Y,Y+.04,z-.05,z+.05,AQUAD),bx(-49.57,-49.48,Y,Y+1.8,z-.03,z+.03,AQUAD)
  bx(-52.6,-52.2,Y+.43,Y+.5,26.8,28.6,AQUA2);for(const z of [26.9,28.5])bx(-52.55,-52.5,Y,Y+.43,z,z+.05,AQUAD)
  // universal change room (blue wheel badge, fold-down bench, hoist track, open door leaf)
  bx(-52.12,-52.04,Y,Y+2.5,20.1,22.5,MIST);bx(-50.2,-50.12,Y,Y+2.5,20.1,22.5,MIST);bx(-52.12,-50.12,Y,Y+2.5,20.04,20.12,MIST)
  bx(-52.12,-50.12,Y+2.5,Y+2.56,20.04,22.5,AQUAD)
  bx(-52.04,-51.4,Y+.46,Y+.52,20.12,21.6,AQUA2)
  beam([-51.8,Y+2.4,20.2],[-51.8,Y+2.4,22.2],.03,STEEL);beam([-51.8,Y+2.4,21.2],[-51.0,Y+2.4,21.2],.03,STEEL)
  for(const z of [20.8,21.7])beam([-52.0,Y+1.0,z],[-52.0,Y+1.65,z],.015,STEEL)
  bx(-51.6,-51.0,Y,Y+.012,20.2,22.4,'#d7e6ea')
  box(-50.2+.45,Y+1.1,22.5+.4,.04,2.0,.9,AQUA,0,.9,0)
  discZ(-51.1,Y+2.2,22.46,.2,.03,'#2f6fe0',true);discZ(-51.1,Y+2.2,22.48,.15,.03,WHITE,true);discZ(-51.1,Y+2.2,22.5,.09,.03,'#2f6fe0',true);dot(-51.1,Y+2.2,22.53,.03,WHITE,true)
  sign('Universal change',-51.1,Y+2.0,22.55,1.7,.34,AQUAD,PI,WHITE)
 }
 return {Y}
}
