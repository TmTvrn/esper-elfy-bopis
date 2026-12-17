import { turn } from './wing.js'

// Two small performances on either side of the original merchandise.
const {PI,cos,sin}=Math
const navy='#161836',ivory='#fff2cc',gold='#ffbc3b',scarlet='#e32940'
const blue='#1755a6',ice='#a2f7ff',aqua='#1dd4dc',lilac='#cb9bff',rose='#ff64a4'

// 17 • Sound check. A toy keyboard and a record player flank the
// marble run. The centre of the stepped counter stays completely open.
export function tryMe(kit){
  const pink='#e51962',teal='#055369',sun='#ffdf4a'
  for(const side of [-1,1]){
    const keys=side<0,ink=keys?teal:'#451a59',trim=keys?aqua:rose
    const {box,ball,bead,pad,disc,figure,logo,line}=turn(kit,side*2.579,.042,-side*.583)
    // Mount well above the two original floor cards and the end stacks.
    kit.box(side*2.903,1.783,.158,.254,.084,.123,ink)
    box(0,1.771,0,.785,.181,.386,ink)
    box(0,1.696,.193,.778,.027,.022,trim)
    box(0,1.865,0,.797,.033,.411,gold)
    logo('noise',0,1.786,.221,.441,.133)
    for(const s of [-1,1]){
      disc(s*.303,1.786,.203,.104,.035,navy)
      disc(s*.303,1.786,.229,.071,.024,trim)
      box(s*.303,1.801,.244,.008,.029,.009,ivory,0,0,-s*.412)
    }
    // An arched speaker grille behind each performer. The large
    // silhouettes remain legible against the plain dark surrounds.
    box(0,2.069,-.181,.692,.407,.062,ink)
    disc(0,2.264,-.173,.703,.074,ink)
    disc(0,2.264,-.129,.63,.034,trim)
    disc(0,2.264,-.106,.573,.026,navy)
    if(keys){
      // A single octave along the sloping front, including the upper C.
      box(0,1.941,.003,.712,.129,.358,navy)
      for(let i=0;i<8;i++){
        const x=(i-3.5)*.074
        box(x,1.944,.172,.07,.109,.048,ivory,.098)
        if(i!==2&&i!==6&&i!==7)box(x+.037,1.969,.207,.041,.068,.033,navy,.098)
      }
      for(const s of [-1,1])box(s*.334,1.941,.113,.069,.131,.189,scarlet)
      // The lit segments of the level meter form a fan above the crown.
      for(let i=-3;i<=3;i++){
        const a=.262*i
        box(.283*sin(a),2.264+.283*cos(a),-.08,.029,.061,.017,
          i>1?scarlet:i> -1?sun:ice,0,0,-a)
      }
      figure('scoreblaze',0,2.006,.055,.527,-.034)
    }else{
      // Three coloured start pads at the front and a silver pickup arm.
      box(0,1.918,.012,.732,.075,.386,blue)
      for(const [i,c] of [ice,sun,rose].entries()){
        box(-.254+.09*i,1.92,.213,.07,.044,.036,c)
      }
      for(const [y,d,t,c] of [[1.965,.509,.024,pink],[1.99,.492,.029,navy],[2.009,.382,.017,lilac]]){
        pad(-.039,y,.038,d,t,d*.666,c)
      }
      pad(.283,1.978,.064,.082,.072,.086,gold)
      line(.28,2.006,.218,2.093,.104,.021,.026,ice)
      line(.218,2.093,.135,2.053,.104,.021,.026,ice)
      box(.137,2.045,.104,.064,.037,.052,scarlet,0,0,.362)
      // The rear bearing feeds a flower-shaped gramophone horn. The
      // tonearm still clears the spindle and the record's printed label.
      pad(-.039,2.024,.038,.123,.015,.09,pink)
      pad(-.039,2.045,.038,.033,.033,.033,ivory)
      line(-.268,1.957,-.268,2.129,-.063,.048,.048,gold)
      line(-.268,2.129,-.211,2.216,-.063,.047,.048,gold)
      line(-.211,2.216,.028,2.29,-.063,.05,.048,gold)
      const x=.065,y=2.303
      for(let i=0;i<9;i++){
        const a=2*PI*i/9
        bead(x-.142*sin(a),y+.142*cos(a),.056,.124,.159,.134,i%3?gold:ivory,0,0,a)
      }
      disc(x,y,.027,.324,.174,sun)
      disc(x,y,.123,.299,.029,gold)
      disc(x,y,.143,.259,.018,'#e97323')
      disc(x,y,.16,.18,.019,pink)
      disc(x,y,.174,.097,.013,navy)
      // A pair of notes floats beside the horn.
      for(const [x,y] of [[-.254,2.369],[-.159,2.406]]){
        bead(x,y,-.061,.069,.047,.028,ice,0,0,.376)
        box(x+.028,y+.067,-.06,.016,.129,.018,ice)
      }
      line(-.226,2.492,-.131,2.529,-.06,.029,.018,ice)
      ball(.218,2.436,-.074,.039,ice)
    }
  }
}

// Three stars whirl inside a velvet crescent on the night trapeze.
// The cradle follows the seat. Its clockwork face looks down the aisle
// so the smallest star stays visible through the entire turn.
function moonAct({put,ball,rotor}){
  const x=-1.967,y=1.922
  const boss=(z,r,t,c)=>put('rod',x,y,z,r,t,r,c,PI/2)
  boss(.155,.336,.044,gold)
  boss(.178,.316,.031,navy)
  boss(.208,.049,.058,gold)
  for(let i=-8;i<=8;i++){
    const k=i/8,a=k*2.133,t=1-k*k
    const r=.181+.019*k*k,w=.026+.071*t
    const u=x-.019-r*cos(a),v=y+r*sin(a)
    put('bead',u,v,.151,w+.026,.094,.127,gold,0,0,-a)
    put('bead',u,v,.183,w,.084,.101,lilac,0,0,-a)
    if(i%2===0)ball(u,v,.23,.017,ivory)
  }
  for(const s of [-1,1]){
    put('bead',x-.028+s*.056,1.706,.161,.132,.06,.082,rose,0,0,s*.337)
    put('gem',x-.028+s*.056,1.707,.208,.021,.046,.013,ivory)
  }
  // Keep the hand and stars forward of the velvet piping.
  rotor('juggler',x,y,.257,.144,-.856)
}

// 18 • The flying act. Hang the miniature velvet trapezes from the
// existing valance, outside the audience of boxed toys. Keep the beam
// inscriptions, both floor standees and the six playbills in view.
export function plushTheater(kit){
  const plum='#672058',ruby='#b31944',honey='#de8839',butter='#ffeba7'
  for(const side of [-1,1]){
    const night=side<0,seat=night?plum:ruby
    const {box,put,ball,bead,figure}=turn(kit,side*1.998,.152,-side*.224)
    // Each satin ribbon passes through a pair of little brass bobbins.
    for(const s of [-1,1]){
      const x=s*.236
      box(x,1.96,.001,.014,.65,.017,gold)
      const u=side*1.998+x*cos(.224)
      kit.put('rod',u,2.215,.189,.06,.19,.06,honey,PI/2)
      kit.put('rod',u,2.215,.284,.08,.026,.08,gold,PI/2)
      kit.ball(u,2.215,.297,.039,butter)
      ball(x,1.645,.005,.058,honey)
    }
    box(0,1.639,0,.537,.035,.149,gold)
    box(0,1.662,0,.491,.023,.144,seat)
    for(let i=-2;i<=2;i++){
      bead(i*.094,1.621,.047,.098,.071,.031,seat)
    }
    // A tiny bell hangs from either end, above the sign and playbill.
    for(const s of [-1,1]){
      put('spire',s*.234,1.581,.043,.051,.082,.052,gold)
      ball(s*.234,1.54,.044,.023,butter)
    }
    if(night)moonAct(kit)
    else figure('clown_stack',0,1.6735,.008,.482,-.231)

    // A rosette above each rope pair, with a star and a sun where the
    // bows are tied. Warm bulbs stop short of the original centre title.
    const centre=side*1.998
    for(const s of [-1,1]){
      const u=centre+s*.105
      kit.put('bead',u,2.559,.397,.219,.144,.099,seat,0,0,s*.304)
      kit.put('bead',u,2.557,.427,.156,.078,.045,night?lilac:rose,0,0,s*.304)
      kit.box(centre+s*.079,2.467,.423,.072,.155,.039,seat,0,0,s*.429)
    }
    kit.put('rod',centre,2.557,.434,.118,.026,.118,gold,PI/2)
    if(night){
      kit.put('gem',centre,2.557,.45,.046,.155,.018,ivory)
      kit.put('gem',centre,2.557,.45,.135,.038,.018,ivory)
    }else{
      kit.put('gem',centre,2.557,.446,.149,.149,.017,gold,0,0,PI/4)
      kit.ball(centre,2.557,.428,.061,butter)
    }
    for(const x of [1.373,1.547,1.721,2.275,2.449,2.623,2.797]){
      kit.ball(x*side,2.546,.43,.043,butter)
    }
  }
}
