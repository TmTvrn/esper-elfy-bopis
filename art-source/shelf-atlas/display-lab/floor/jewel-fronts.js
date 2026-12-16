// Aisle-facing fittings. All three pairs sit inside the returns. Their
// shelves turn toward the center so the original cards keep a clear view.
const pi=Math.PI,cream='#fff4ce',peach='#ffc592',gold='#ffbe4b',bronze='#bd672f'
const red='#e42159',rose='#fa638b',pink='#ffb7bd',berry='#871748',wine='#521a43'
const lilac='#b797f0',iris='#684697',plum='#302044',teal='#0e6975',mint='#7ce9cb'

function wing(kit,x,z,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const X=(u,v)=>x+c*u+s*v,Z=(u,v)=>z-s*u+c*v
  const put=(type,u,y,v,w,h,d,tint,rx=0,a=0,rz=0)=>
    kit.put(type,X(u,v),y,Z(u,v),w,h,d,tint,rx,yaw+a,rz)
  const box=(...p)=>put('box',...p)
  const figure=(id,u,y,v,k,a=0)=>kit.figure(id,X(u,v),y,Z(u,v),k,yaw+a)
  const oval=(u,y,v,w,h,d,col,a=0)=>put('bead',u,y,v,w,h,d,col,0,0,a)
  const ball=(u,y,v,d,col)=>put('bulb',u,y,v,d,d,d,col)
  const disk=(u,y,v,r,t,col)=>put('rod',u,y,v,2*r,t,2*r,col,pi/2)
  function strip(u,y,U,Y,v,w,d,col){
    box((u+U)/2,(y+Y)/2,v,Math.hypot(U-u,Y-y)+w*.24,w,d,col,0,0,Math.atan2(Y-y,U-u))
  }
  function star(u,y,v,k){
    put('gem',u,y,v,k*.294,k,.028,gold)
    put('gem',u,y,v+.002,k*.831,k*.271,.029,cream)
    ball(u,y,v+.016,.214*k,cream)
  }
  return {put,box,figure,oval,ball,disk,strip,star}
}

// 08 · Palace Charms, pearl lockets. References 036 and 044.
// The cases swing out on their own hinges above the two trade posters.
export function accessories(kit){
  for(const side of [-1,1]){
    const shell=side<0,accent=shell?mint:pink,edge=shell?teal:berry
    const x=1.806*side,y=2.173,hinge=2.168*side,z=-.156
    const body=wing(kit,x,z,0)
    const {put,ball,disk,figure,box}=body
    // Gold rail, loop and pearl chain. Keep the lowest bead above 1.8 m.
    kit.box(2.331*side,2.671,z,1.395,.049,.064,bronze)
    kit.box(2.332*side,2.678,z+.032,1.396,.019,.017,gold)
    for(let j=-2;j<=2;j++){
      const u=j*.068
      ball(u,2.564+u*u*4,z+.055,.078,j?cream:gold)
    }
    disk(0,2.502,.035,.081,.062,gold)
    disk(0,2.502,.072,.048,.032,edge)
    for(const [v,r,d,c] of [[0,.355,.166,edge],[.085,.342,.043,gold],[.108,.307,.032,edge],[.125,.282,.022,plum]])
      disk(0,y,v,r,d,c)
    for(let i=0;i<16;i++){
      const a=i*pi/8
      ball(.32*Math.cos(a),y+.32*Math.sin(a),.122,.037,i%4?cream:accent)
    }
    for(let i=-2;i<=2;i++)
      put('rod',hinge-x,y+i*.043,.07,.055,.042,.053,i%2?bronze:gold)
    box(hinge-x,y,.055,.089,.19,.044,bronze)
    const angle=.613,v=z+.079+.343*Math.sin(angle)
    const lid=wing(kit,hinge+.343*side*Math.cos(angle),v,-side*angle)
    for(const [r,V,c] of [[.349,0,edge],[.329,.035,gold],[.303,.055,accent],[.274,.073,shell?teal:iris]])
      lid.disk(0,y,V,r,.04,c)
    // Engraved radial petal pattern in each folded-back cover.
    for(let i=0;i<8;i++){
      const a=i*pi/4,u=.176*Math.sin(a),h=y+.176*Math.cos(a)
      lid.oval(u,h,.103,.059,.153,.041,i%2?accent:cream,-a)
    }
    lid.disk(0,y,.119,.102,.041,gold)
    lid.put('gem',0,y,.151,.139,.169,.104,shell?lilac:red)
    lid.ball(0,y+.033,.199,.029,cream)
    put('rod',0,1.914,.377,.346,.05,.243,gold)
    put('rod',0,1.942,.377,.322,.021,.239,edge)
    if(shell){
      figure('nacrelle',0,1.953,.328,.468,-.222)
    }else{
      put('rod',0,2.031,.402,.055,.168,.054,gold)
      put('bead',0,2.109,.402,.186,.165,.188,pink)
      figure('el_dorado_hat_3d',0,2.112,.401,.469,-.205)
    }
  }
}

// 06 · Dress Circle, perfume bows. Two champagne-gold stepped trays,
// with the different squeeze bulbs and faceted glass from vanity 142.
export function fashion(kit){
  for(const side of [-1,1]){
    const left=side<0,base=left?berry:iris,glaze=left?rose:lilac
    const {box,put,oval,disk,strip,ball,figure,star}=wing(kit,2.527*side,.021,-side*.365)
    // Fix the cantilever to the side return well above the two posters.
    kit.box(side*2.865,1.513,.142,.307,.074,.234,wine)
    box(0,1.497,0,.852,.087,.481,base)
    box(0,1.529,.243,.85,.021,.024,gold)
    box(0,1.932,-.199,.779,.808,.076,base)
    disk(0,2.259,-.204,.388,.082,base)
    disk(0,2.259,-.153,.348,.042,gold)
    disk(0,2.259,-.124,.324,.034,left?pink:mint)
    for(const s of [-1,1]){
      strip(s*.367,1.551,s*.367,2.29,-.135,.031,.054,gold)
      star(s*.284,2.267,-.076,.093)
      oval(s*.113,2.528,-.011,.227,.151,.095,red,s*.399)
      oval(s*.119,2.53,.034,.153,.063,.041,berry,s*.399)
      box(s*.112,2.441,-.016,.066,.192,.045,rose,0,0,s*.851)
    }
    ball(0,2.531,.039,.106,peach)
    put('gem',0,2.532,.102,.073,.082,.052,gold)
    box(0,1.907,-.034,.673,.064,.315,base)
    box(0,1.921,.126,.694,.027,.023,gold)
    figure(left?'perfumoan':'sillage',0,1.939,.094,.469,left?-.557:-.213)
    // Three miniature scent bottles cascade up toward the alcove wall.
    for(let i=0;i<3;i++){
      const x=(i-1)*.235*side,b=1.543+i*.041
      const c=(left?[mint,lilac,peach]:[pink,mint,rose])[i]
      if(i)box(x,(1.54+b)/2,.099,.218,b-1.54,.263,glaze)
      put('rod',x,b+.016,.109,.194,.032,.172,gold)
      if(i===1){
        for(let j=-2;j<=2;j++)oval(x+.03*j,b+.089,.115,.062,.134,.156,c,-j*.142)
      }else put('gem',x,b+.091,.108,.202,.174,.163,c)
      put('rod',x,b+.171,.108,.058,.069,.06,gold)
      box(x+side*.044,b+.199,.11,.102,.016,.019,gold)
      oval(x+side*.084,b+.198,.11,.067,.048,.055,c)
      ball(x-.021,b+.122,.183,.02,cream)
    }
  }
}

// 07 · Little Homes, pocket parlors. Two cutaway rooms behind the deck
// standees and above the playset steps. The top tier stays visible.
export function miniWorlds(kit){
  for(const side of [-1,1]){
    const left=side<0,wall=left?pink:mint,trim=left?red:teal,roof=left?teal:rose
    const {box,put,oval,ball,disk,strip,figure}=wing(kit,2.59*side,.084,-side*.42)
    kit.box(2.928*side,1.485,.169,.19,.073,.207,teal)
    box(0,1.494,0,.747,.086,.482,trim)
    box(0,1.511,.245,.743,.032,.018,peach)
    box(0,1.896,-.19,.702,.725,.058,wall)
    for(let j=-3;j<=3;j++)box(j*.097,1.894,-.153,.029,.708,.012,cream)
    // Framed opening and pitched roof with a round attic window.
    box(0,2.207,-.122,.667,.154,.109,trim)
    box(0,2.263,-.065,.447,.447,.064,trim,0,0,pi/4)
    for(const s of [-1,1]){
      box(s*.335,1.889,.037,.052,.714,.394,trim)
      box(s*.335,1.889,.237,.028,.719,.029,peach)
      strip(s*.395,2.217,0,2.581,.013,.097,.468,roof)
      strip(s*.395,2.217,0,2.581,.253,.032,.029,cream)
      ball(s*.382,2.224,.25,.083,gold)
    }
    box(side*.213,2.486,-.029,.112,.234,.125,trim)
    box(side*.213,2.619,-.029,.151,.045,.149,cream)
    disk(0,2.329,.006,.125,.036,peach)
    disk(0,2.329,.035,.095,.029,plum)
    disk(0,2.329,.056,.072,.033,gold)
    for(const a of [0,pi/2])box(0,2.329,.078,.174,.019,.024,cream,0,0,a)
    if(left){
      // A floating wing chair above a circular braided rug.
      put('rod',0,1.554,.042,.569,.033,.356,berry)
      put('rod',0,1.575,.042,.497,.018,.304,peach)
      figure('loungelev',-.019,1.584,.075,.514,-.458)
    }else{
      // The chandelier hangs directly over a tiny tea table and cup.
      put('rod',0,2.128,.078,.017,.196,.019,gold)
      figure('chandelurk',0,1.723,.079,.416,.213)
      put('rod',0,1.557,.047,.216,.038,.162,trim)
      put('rod',0,1.607,.047,.049,.089,.047,gold)
      put('rod',0,1.657,.047,.407,.038,.238,rose)
      put('rod',-.109,1.704,.071,.072,.063,.071,cream)
      disk(-.069,1.709,.071,.021,.023,cream)
      disk(-.069,1.709,.086,.01,.012,wall)
    }
  }
}
