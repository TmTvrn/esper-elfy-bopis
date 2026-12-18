import { turn } from './wing.js'

// Small sculptures on the outside cheeks of the three electronics bays.
// Face each one into the aisle, including its figure and raised trim.
const {cos,sin,PI}=Math
const sides=[-1,1],ink='#161537',cream='#fff2d0',gold='#ffbf33',brass='#a05528'
const purple='#673eb6',lilac='#ba96ff',ice='#88f7fd',cyan='#1ccedc',rose='#ff5679'

// 09 • Signal Club. Pull apart the two button wells of the controller
// from 147. Each side carries a figure on its own shoulder button.
export function consoles(kit){
  for(const s of sides){
    const left=s<0,trim=left?cyan:rose,light=left?ice:gold
    const {box,disc,oval,figure,logo,line}=turn(kit,s*2.679,.106,-s*.581)
    kit.box(s*2.866,1.27,.054,.288,.105,.132,ink)
    // Offset palm grip, rubber lip and thumb stick.
    oval(.064*s,.963,-.009,.389,.978,.223,purple,s*.166)
    oval(.093*s,.829,.031,.325,.644,.165,lilac,s*.166)
    oval(.099*s,.81,.051,.314,.623,.168,'#482678',s*.166)
    for(let j=0;j<3;j++)box(.115*s,.654+.052*j,.134,.13+.035*j,.019,.021,trim)
    disc(-s*.017,1.021,.083,.307,.097,ink)
    disc(-s*.017,1.021,.141,.218,.063,trim)
    disc(-s*.017,1.021,.195,.237,.057,lilac)
    disc(-s*.017,1.021,.229,.177,.025,purple)
    disc(0,1.399,-.017,.633,.135,ink)
    disc(0,1.399,.044,.624,.067,trim)
    disc(0,1.399,.078,.578,.052,purple)
    disc(0,1.399,.107,.487,.024,'#402461')
    if(left){
      for(const a of [0,PI/2]){
        box(0,1.399,.135,.438,.151,.052,ink,0,0,a)
        box(0,1.399,.173,.404,.123,.057,cream,0,0,a)
      }
      disc(0,1.399,.205,.077,.019,'#c6b5ce')
    }else{
      for(const [u,y,color] of [[0,1.55,gold],[-.151,1.399,lilac],[.151,1.399,rose],[0,1.248,cyan]]){
        disc(u,y,.136,.171,.055,ink)
        oval(u,y,.177,.144,.144,.112,color)
        oval(u-.019,y+.028,.225,.05,.021,.015,cream,.35)
      }
    }
    // Recess the socket and its mount behind Tracewalker's rear coil.
    // His front toes need nearly the full depth of the shoulder button.
    box(s*.154,2.048,-.324,.159,.104,.098,ink)
    disc(0,2.065,-.278,.551,.029,trim)
    disc(0,2.065,-.252,.507,.022,left?'#363187':'#78ebe9')
    box(0,1.69,-.021,.513,.124,.494,ink)
    box(0,1.77,-.015,.525,.046,.51,light)
    if(left)figure('tracewalker',0,1.793,.002,.465)
    else figure('ion_gremlin_3d',0,1.793,.002,.49,-.52)
    // The two players' 1UP and 2UP lamps use the same seven segments.
    const segments=[[0,2],[1,1],[1,-1],[0,-2],[-1,-1],[-1,1],[0,0]]
    for(const [i,digit] of [left?'12':'01643','12345','01546'].entries()){
      for(const k of digit){
        const [x,y]=segments[k]
        box((i-1)*.102+x*.03,1.688+y*.022,.232,x?.018:.058,x?.041:.017,.018,light)
      }
    }
    for(const j of sides){
      for(let i=0;i<3;i++)box(j*(.166+i*.031),1.688,.232,.019,.039+i*.029,.018,i===2?light:trim)
      // Mirrored lightning bolts kick out to either side of the socket.
      // Leave room for the curl of Tracewalker's copper tail.
      const bolt=distance=>j*(distance+(left ? .017 : 0))
      box(bolt(.263),2.058,-.172,.022,.022,.21,ink)
      for(const [z,w,d,c] of [[-.067,.072,.113,ink],[-.002,.04,.027,gold]]){
        line(bolt(.35),2.201,bolt(.254),2.047,z,w,d,c)
        line(bolt(.254),2.047,bolt(.35),2.078,z,w,d,c)
        line(bolt(.35),2.078,bolt(.251),1.895,z,w,d,c)
      }
    }
    for(const j of [-2,-1,0,1,2]){
      const h=.067+.052*(2-Math.abs(j))
      box(j*.094,2.421+h/2,-.062,.066,h,.076,j?trim:light)
    }
    box(0,2.351,-.309,.119,.093,.049,purple)
    box(0,2.37,-.156,.119,.055,.304,purple)
    box(0,2.418,.003,.551,.155,.09,ink)
    logo('signal',0,2.421,.057,.554,.171)
  }
}

// 10 • Spellbound. Two tall locked volumes fit the narrow strip beyond
// the PC boxes. Only the pop-up leaves above the cap extend inboard.
export function videoGames(kit){
  for(const s of sides){
    const mage=s<0,x=2.794*s,leather=mage?'#412363':'#882b4a'
    const jewel=mage?'#d257fc':'#42f9ce',pages='#ffdda1'
    kit.box(x,.053,.013,.414,.106,.62,ink)
    // Horizontal guides, with ribbon markers hanging over the fore-edge.
    for(let j=0;j<3;j++){
      const a=(j-1)*.063*s,y=.19+j*.176,tint=[leather,'#146478',leather][j]
      const {box}=turn(kit,x,.015,a)
      box(0,y,0,.337,.129,.552,pages)
      box(.165*s,y,0,.037,.15,.563,tint)
      for(const k of sides)box(0,y+k*.073,0,.367,.028,.579,tint)
      box(-s*.056,y+.029,.287,.074,.097,.023,j===1?rose:gold)
    }
    kit.box(x,1.294,-.013,.293,1.322,.422,pages)
    for(const k of sides)kit.box(x+k*.161,1.294,-.006,.033,1.326,.491,leather)
    kit.put('rod',x,1.294,.191,.362,1.325,.236,leather)
    for(const y of [.697,.797,1.792,1.892]){
      kit.put('rod',x,y,.191,.381,.049,.256,brass)
      kit.put('rod',x,y,.194,.384,.021,.261,gold)
    }
    // A large keyhole and a cut jewel on opposite spines.
    const seal=turn(kit,x,.291,-s*.538)
    for(const k of sides){
      seal.put('gem',0,1.296+.302*k,.016,.111,.188,.054,gold)
      seal.put('gem',0,1.296+.302*k,.041,.075,.135,.041,jewel)
    }
    seal.box(0,1.296,.018,.256,.256,.051,brass,0,0,PI/4)
    seal.box(0,1.296,.045,.226,.226,.028,gold,0,0,PI/4)
    seal.disc(0,1.296,.062,.218,.032,ink)
    if(mage){
      seal.put('gem',0,1.296,.085,.136,.208,.095,jewel)
      seal.put('gem',-.014,1.321,.129,.041,.078,.024,cream)
    }else{
      seal.disc(0,1.321,.085,.085,.021,jewel)
      seal.put('spire',0,1.268,.084,.083,.103,.028,jewel)
    }
    // The book opens across the top. The spine follows the pedestal,
    // leaving room to flare the inner pages toward the sign.
    kit.box(x,1.98,.037,.395,.048,.534,brass)
    kit.box(x,2.015,.037,.41,.029,.555,gold)
    const {box,put,figure}=turn(kit,s*2.634,.118,-s*.572)
    box(s*.159,2.062,.033,.346,.074,.26,leather)
    for(const j of sides){
      for(let i=0;i<3;i++){
        const a=.124+i*.274,r=.157-i*.013
        box(j*r*cos(a),2.102+r*sin(a),-.026,2*r,.021,.315,i===0?leather:i===1?pages:cream,0,0,j*a)
      }
    }
    // The larger seal seats all four hooves above the page corners.
    const rise=mage ? .033 : 0
    put('rod',0,2.166+rise/2,.129,.238,.128+rise,.196,gold)
    put('rod',0,mage ? 2.271 : 2.237,.129,mage ? .356 : .276,.03,mage ? .352 : .223,leather)
    figure(mage?'keening_slab':'redline_lurker',0,2.253+rise,.129,mage?.465:.419)
  }
}

// 11 • Pocket Pixels. Two clip-on pet charms, each with a miniature
// diorama inside the display. Both hang above the counter standees.
export function handhelds(kit){
  for(const s of sides){
    const buzz=s>0,rim=buzz?'#0ca4be':'#eb4e9d',shell=buzz?'#67e3c4':'#edabed'
    const face=buzz?'#124693':'#6a379b',light=buzz?ice:'#ffe7a7'
    const x=s*2.552,z=-.085
    const {put,box,disc,oval,figure,line}=turn(kit,x,z,-s*.527)
    kit.box(2.779*s,2.589,z-.044,.472,.065,.073,ink)
    kit.box(2.937*s,2.526,z-.044,.154,.219,.142,rim)
    // A gold clip loop, in front of the short hook.
    disc(0,2.583,0,.19,.055,gold)
    disc(0,2.583,.03,.128,.023,ink)
    disc(0,2.588,.054,.062,.047,cream)
    box(0,2.484,.018,.081,.124,.078,gold)
    disc(0,2.044,-.017,.899,.147,rim)
    disc(0,2.044,.063,.858,.062,light)
    disc(0,2.044,.097,.827,.049,shell)
    if(buzz){
      // Mold Buzzglow's zigzag electrodes into the clip itself.
      for(const j of sides){
        const path=[[.216,2.353],[.284,2.448],[.192,2.451],[.242,2.547]]
        for(const [i,[x,y]] of path.slice(1).entries()){
          const [u,v]=path[i]
          line(u*j,v,x*j,y,.042,.078,.078,face)
          line(u*j,v,x*j,y,.087,.046,.036,gold)
        }
        disc(j*.242,2.547,.091,.063,.043,cream)
        box(j*.406,1.977,.037,.103,.146,.118,rim)
        for(const k of sides)box(j*.463,1.977+k*.038,.036,.074,.036,.059,gold)
      }
    }else{
      // Follow Pipkin Wisp's single bent crest and faceted blue hands.
      line(-.224,2.348,-.277,2.474,.042,.13,.105,rim)
      line(-.277,2.474,-.187,2.501,.043,.093,.101,rim)
      line(-.241,2.41,-.268,2.466,.104,.049,.029,light)
      for(const j of sides)put('gem',j*.38,1.921,.055,.22,.161,.17,ice,0,0,-j*.337)
    }
    box(0,2.09,.132,.593,.471,.052,face)
    box(0,2.09,.162,.539,.43,.031,light)
    box(0,2.09,.183,.502,.401,.021,ink)
    if(buzz){
      // Gallery 6. Two coiled tubes and a pink waveform on a dark
      // screen. Each run of raised pixels uses one block.
      const palette={r:'#ff3ca1',b:ice}
      const sprite=[
        '..bbbb...bbbb..',
        '.b....b.b....b.',
        '.b.bb.b.b.bb.b.',
        '.b.b..b.b.b..b.',
        '.b..bb..b..bb..',
        '..bb.....bb....',
        '...............',
        '.r...r...r...r.',
        '..r.r.r.r.r.r..',
        '...r...r...r...'
      ]
      for(const [row,pixels] of sprite.entries()){
        for(const {index,[0]:run} of pixels.matchAll(/([a-z])\1*/g)){
          const n=run.length
          box((index+n/2-7.5)*.031,2.09+(4.5-row)*.031,.211,n*.031,.031,.035,palette[run[0]])
        }
      }
    }else{
      put('rod',0,1.892,.299,.43,.038,.263,face)
      put('rod',0,1.915,.299,.386,.014,.257,light)
      figure('neon_box',0,1.923,.297,.338)
    }
    for(const j of [-1,0,1]){
      const u=j*.175,y=1.742+j*j*.031,d=j?.109:.144
      disc(u,y,.125,d+.026,.043,rim)
      oval(u,y,.164,d,d,.085,j?light:gold)
      oval(u-.011,y+.027,.202,d*.329,.019,.019,cream,.45)
    }
  }
}
