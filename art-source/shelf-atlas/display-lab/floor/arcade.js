// Level two, flanking the ramp landing. Shelf atlas 045 provides the kiosk
// rhythm, 030 the tabletop cabinets, and 067 the Z-PIX 64 hardware.
import { STEP } from './levels.js'

const ink='#201c42', black='#121329', navy='#353364', violet='#7347ce', rose='#df4375'
const gold='#ffb92e', white='#fff5da', aqua='#60efdb', blue='#347ae9', mint='#36c288'
const accents=[blue,violet,mint], buttons=[gold,rose,blue,mint]
const pi=Math.PI

export function addArcade({box,ball,put,label,solid,face,figure}) {
  const block=(x,y,z,...args)=>box(x,STEP+y,z,...args)
  const oval=(x,y,z,...args)=>put('bead',x,STEP+y,z,...args)
  const lamp=(x,y,z,r,c)=>ball(x,STEP+y,z,r,c)
  const disc=(x,y,z,r,h,c)=>put('rod',x,STEP+y,z,r,h,r,c,pi/2)
  const sign=(text,x,y,z,w,h,bg,fg=white,ry=pi)=>label(text,x,STEP+y,z,ry,w,h,bg,fg)
  const pillar=(x,y,z,r,h,c)=>put('rod',x,STEP+y,z,r,h,r,c)

  // Work in unit widths, so the collector-size controller on the header
  // uses the same button layout as its tethered copies at the kiosks.
  function pad(x,y,z,w,shell) {
    const key=(a,b,r,c,depth=.143)=>disc(x+a*w,y+b*w,z-depth*w,r*w,.045*w,c)
    block(x,y,z,.67*w,.35*w,.18*w,shell)
    for(const s of [-1,1]) {
      oval(x+s*.307*w,y-.043*w,z,.38*w,.54*w,.253*w,shell,0,0,s*.33)
      block(x+s*.298*w,y+.167*w,z+.009*w,.19*w,.072*w,.093*w,ink)
      key(s*.256,0,.289,ink)
    }
    for(const [u,v] of [[.217,.069],[.069,.217]]) {
      block(x+.256*w,y,z-(u>v?.176:.178)*w,u*w,v*w,.033*w,white)
    }
    for(const [i,c] of buttons.entries()) key(-.256+.08*Math.sin(i*pi/2),.08*Math.cos(i*pi/2),.072,c,.184)
    for(const s of [-1,1]) block(x+s*.048*w,y,z-.102*w,.071*w,.031*w,.039*w,black,0,0,.28)
  }

  // Three tiny original scenes. Flat colour bands carry the horizon and
  // pixel steps stay legible when the screen shrinks to a hinged handheld.
  function screen(x,y,z,w,index,dir=-1,small=false) {
    const n=index%3
    let layer=0
    const pixel=(u,v,a,b,c)=>block(x+u*w,y+v*w,z+dir*(++layer)*.001,a*w,b*w,.006,c)
    pixel(0,0,1,.71,[blue,navy,'#168c9c'][n])
    pixel(0,-.182,1,.345,[aqua,violet,mint][n])
    disc(x+.26*w,y+.128*w,z+dir*.006,.266*w,.008,[white,rose,gold][n])
    if(small) {
      pixel(-.175,-.08,.125,.225,white)
      pixel(-.175,.022,.204,.09,rose)
      return
    }
    for(let k=0;k<8;k++) {
      const h=[.17,.23,.15,.12,.1,.22,.31,.19][(k+3*n)%8]
      pixel(-.4375+k*.125,-.355+h/2,.125,h,[mint,ink,'#256581'][n])
    }
    pixel(0,-.309,1,.092,ink)
    for(const [a,b] of [[-.33,.16],[-.026,.101],[.157,.203]]) {
      pixel(a,b,.08,.024,white)
      pixel(a,b,.024,.08,white)
    }
    const c=[gold,aqua,rose][n]
    pixel(-.182,-.085,.138,.231,c)
    pixel(-.182,-.049,.225,.108,c)
    pixel(-.182,-.031,.127,.068,black)
    for(const s of [-1,1]) {
      pixel(-.182+s*.044,-.028,.024,.035,white)
      pixel(-.182+s*.073,-.202,.089,.047,white)
    }
    for(let i=0;i<4;i++) pixel(-.428+i*.064,.295,.049,.043,gold)
  }

  function cases(x,y,z,count,w,h,index,dir) {
    for(let i=0;i<count;i++) {
      const id=index+i, a=x+(i-(count-1)/2)*w
      const c=[violet,rose,blue,mint,navy,gold][id%6]
      block(a,y,z,w*.94,h,.074,ink)
      if(face) face(a,STEP+y,z+dir*.039,dir<0?pi:0,w*.90,h*.97,id)
      else {
        block(a,y,z+dir*.04,w*.86,h*.91,.009,c)
        block(a,y+h*.31,z+dir*.047,w*.86,h*.19,.009,white)
        put('gem',a,STEP+y-.04,z+dir*.053,w*.65,h*.48,.016,buttons[(id+2)%4])
      }
    }
  }
  // Two plinths, two distinct silhouettes. All four viewing sides open
  // onto a circulation lane. The lane between x = -2.5 and 2.5 stays clear.
  for(const x of [-4.75,4.75]) {
    const front=x>0?29.63:29.98, back=x>0?31.99:32.31
    solid('Game kiosks',x-2.08,x+2.08,front,back,STEP,STEP+3.9)
    block(x,.097,(front+back)/2,4.16,.194,back-front,ink)
    block(x,.172,(front+back)/2,4.18,.043,back-front+.02,gold)
    block(x,1.397,31.26,4.09,2.412,.61,navy)
    for(const s of [-1,1]) {
      block(x+s*2.02,1.452,31.26,.116,2.52,1.05,ink)
      for(const t of [-1,1]) block(x+s*2.02,1.47,31.26+t*.538,.084,2.41,.034,x>0?aqua:rose)
      for(let k=0;k<3;k++) disc(x+s*2.02,2.32-k*.14,30.704,.073,.045,white)
    }
  }
  // Three neighbouring demo terminals, two real controller shapes per game.
  for(let k=0;k<3;k++) {
    const x=4.75+(1-k)*1.337, z=k===1?30.19:30.35
    const c=accents[k], trim=[aqua,'#f2a2ff','#baff91'][k]
    block(x,1.414,(z+31)/2,1.303,2.443,31-z,ink)
    for(const s of [-1,1]) block(x+s*.612,1.499,z-.019,.046,2.28,.045,c)
    block(x,1.827,z-.028,1.156,.907,.098,black)
    screen(x,1.828,z-.081,1.04,k)
    for(let i=0;i<5;i++) block(x+.427-i*.049,1.39,z-.079,.027,.013,.012,trim)
    block(x,2.506,z-.07,1.214,.382,.26,c)
    sign(['AQUA QUEST','Z-PIX 64','PIXEL PLAY X1'][k],x,2.507,z-.206,1.154,.312,black,trim)
    block(x,1.027,z-.235,1.2,.151,.545,navy)
    block(x,1.005,z-.513,1.2,.053,.013,trim)
    for(const s of [-1,1]) {
      const a=x+s*.309
      block(a,1.116,z-.241,.07,.204,.179,black)
      pad(a,1.224,z-.341,.46,s>0?c:white)
      block(a,1.13,z-.12,.021,.14,.22,black,.3)
    }
    for(let row=0;row<2;row++) {
      const y=.221+row*.355
      block(x,y,z-.208,1.207,.043,.467,c)
      cases(x,y+.181,z-.37,5,.229,.307,10*k+row*5,-1)
    }
  }
  // Three cartridge podiums above the demos. Each cartridge shares the
  // colour and pixel motif of its terminal. Scoreblaze takes first place.
  for(const [k,model,size,rank] of [[0,'pipkin_wisp',.72,2],[1,'scoreblaze',1.06,1],[2,'voltkin',.73,3]]){
    const x=4.75+(1-k)*1.337,z=k===1?30.48:30.67
    const h=2.72+[0,.35,.21,.095][rank],metal=[ink,gold,'#b5e9ff','#fa9a66'][rank]
    block(x,2.665,z,1.225,.063,.755,black)
    block(x,(h+2.696)/2,z,1.024,h-2.696,.67,accents[k])
    block(x,h-.012,z,1.147,.051,.718,metal)
    for(const s of [-1,1])for(let n=0;n<3;n++)
      block(x+s*(.209+n*.107),h-.096,z-.34,.059,.064,.014,ink)
    disc(x,h-.079,z-.367,.247,.051,metal)
    sign(String(rank),x,h-.079,z-.395,.145,.152,metal,ink)
    // Medal backs silhouette the winners against the dark ceiling.
    const d=rank===1?1.252:.905
    const center=h+d*.42
    disc(x,center,z+.337,d,.067,ink)
    disc(x,center,z+.299,d-.064,.022,metal)
    disc(x,center,z+.281,d-.177,.022,[rose,'#5977e6',aqua][k])
    for(let i=-2;i<=2;i++){
      const a=i*.401
      block(x+d*.449*Math.sin(a),center+d*.449*Math.cos(a),z+.28,.039,.039,.02,white,0,0,.785)
    }
    figure(model,x,STEP+h+.014,z,size,pi+(k-1)*.34,'kiosk')
  }
  // Four shallow, face-out rows like the opposite wall of the concept.
  sign('VIDEO GAMES',4.75,2.398,31.58,3.91,.373,black,aqua,0)
  for(let row=0;row<4;row++) {
    const y=.231+row*.48
    block(4.75,y,31.753,3.936,.055,.367,ink)
    block(4.75,y,31.943,3.925,.026,.014,blue)
    cases(4.75,y+.232,31.828,13,.289,.401,30+row*13,1)
    for(let i=-1;i<=1;i++) block(4.75+i*1.147,y,31.957,.169,.06,.014,white)
  }

  // The giant pad crowns a stepped rainbow of clamshells. A separate
  // spine keeps the display freestanding when approached from the side.
  block(-4.75,1.42,30.66,3.927,2.43,.62,ink)
  for(const x of [-5.24,-4.26]) pillar(x,2.935,31.19,.143,.81,navy)
  pad(-4.75,3.255,31.04,2.985,violet)
  sign('PLAY A BIGGER WORLD',-4.75,2.413,30.329,3.88,.34,violet,white)
  for(let i=0;i<2;i++) {
    const y=.244+.422*i
    block(-4.75,y,30.205,3.929,.059,.389,navy)
    block(-4.75,y,30.005,3.922,.034,.012,rose)
    cases(-4.75,y+.211,30.105,11,.34,.353,82+11*i,-1)
  }
  for(let row=0;row<2;row++){
    const y=1.101+row*.561
    block(-4.75,y,30.2,3.93,.071,.435,navy)
    block(-4.75,y,29.976,3.921,.031,.016,row?gold:aqua)
    for(let i=-2;i<=2;i++) {
      const x=-4.75+i*.739, c=[blue,rose,white,gold,mint][(i+2+2*row)%5]
      block(x,y+.081,30.164,.495,.08,.355,c)
      block(x,y+.304,30.3,.495,.366,.063,c)
      block(x,y+.305,30.264,.418,.32,.017,black)
      screen(x,y+.306,30.25,.379,i+2+row,-1,true)
      block(x+.144,y+.126,30.141,.106,.019,.035,ink)
      block(x+.144,y+.126,30.141,.035,.019,.106,ink)
      for(const s of [-1,1]) pillar(x-.135+s*.041,y+.13,30.141+s*.022,.059,.021,ink)
    }
  }
  // Pocket arcade on the reverse. Cabinet profiles overhang the little
  // red ball sticks, beneath the crowned controller.
  block(-4.75,.521,31.915,3.928,.646,.703,ink)
  sign('POCKET ARCADE',-4.75,2.419,31.653,3.84,.343,black,rose,0)
  block(-4.75,1.553,31.64,3.905,1.408,.169,black)
  for(let i=-1;i<=1;i++) {
    const x=-4.75+i*1.234, c=[rose,gold,blue][i+1]
    block(x,1.493,31.909,1.01,1.299,.409,navy)
    for(const s of [-1,1]) block(x+s*.472,1.496,31.949,.069,1.296,.464,c)
    block(x,2.063,32.076,1.02,.17,.418,c)
    block(x,2.058,32.294,.819,.077,.021,white)
    block(x,1.644,32.124,.852,.635,.043,black)
    screen(x,1.644,32.151,.78,i+1,1)
    block(x,1.181,32.163,.972,.146,.289,c)
    pillar(x-.263,1.319,32.241,.046,.151,ink)
    lamp(x-.263,1.409,32.241,.113,rose)
    for(const s of [-1,1]) pillar(x+.206+s*.078,1.268,32.217,.091,.04,s>0?rose:white)
    block(x,1.009,32.134,.294,.155,.044,black)
    for(const s of [-1,1]) block(x+s*.069,1.016,32.166,.022,.076,.029,gold)
    block(x,.508,32.277,1.03,.415,.03,navy)
    for(let j=0;j<5;j++) disc(x+(j-2)*.143,.498,32.299,.069,.021,c)
  }
  // Matching D-pad and button glyphs on the reverse of the crown.
  for(const [u,v] of [[.641,.165],[.165,.641]]) block(-5.548,3.258,u>v?31.466:31.468,u,v,.15,ink)
  for(let k=0;k<4;k++) disc(-3.993+.218*Math.sin(k*pi/2),3.251+.218*Math.cos(k*pi/2),31.466,.204,.129,buttons[k])
}
