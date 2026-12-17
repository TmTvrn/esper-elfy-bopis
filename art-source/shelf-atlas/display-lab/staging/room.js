// Fold the two banks toward the viewer so the location codes stay legible.
const drawRoom = (() => {
  const ink = '#17244b'
  const rect = (x,y,w,h,color,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
  const path = (d,fill) => `<path fill="${fill}" d="${d}"/>`
  const text = (x,y,str,size,fill=ink) => `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}">${str}</text>`
  const group = (x,y,scale,content) => `<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`
  const use = (name,x,y,color) => `<use href="#${name}" x="${x}" y="${y}" color="${color}"/>`

  // A parcel is drawn exactly once, at its current location.
  function parcel(unit,x,y,scale,selected,focus) {
    if (!unit) return ''
    const lit = unit.orderId === selected && (!focus || focus === unit.tag)
    const badge = rect(-30,-46,60,39,lit?'#ffde54':'#faf4de',5)
      + text(0,-23,unit.tag,22) + rect(-21,-19,42,7,'url(#bars)')
    const bag = `<path d="M-23 -60V-75C-23 -107 21 -107 21 -75V-60" stroke="#9a542b" stroke-width="8" fill="none"/>
      <path fill="#be6e37" d="M-52 -68L-44 -77L-33 -72H50L43 -63Z"/>
      <path fill="url(#kraft)" d="M-52 -68L-34 -64L-26 -68H40V0H-48Z"/>
      <path fill="#c87944" d="M40 -68L50 -72L49 -3L40 0ZM-52 -68L-46 -55V-8L-40 0H-48Z"/>
      <path fill="#f29454" d="M-44 -53H40V-48H-44Z"/>
      <path fill="#fffcde" d="M-15 -72H14V-55L7 -57L0 -53L-15 -56Z"/>`
    const loose = `<rect x="-92" y="-68" width="184" height="68" rx="8" fill="#f8b93e"/>
      <path fill="#f46b45" d="M-92 -57H92V-19H-92Z"/>
      <path fill="#b33045" d="M-78 -22V-42L-66 -47L-51 -62H0L11 -45L37 -42L44 -22Z"/>
      <path fill="#9cf5df" d="M-56 -47L-46 -58H-28V-47ZM-22 -47V-58H-3L6 -47Z"/>
      <circle cx="-51" cy="-22" r="16" fill="#232950"/><circle cx="18" cy="-22" r="16" fill="#232950"/>
      <circle cx="-51" cy="-22" r="7" fill="#a8bdda"/><circle cx="18" cy="-22" r="7" fill="#a8bdda"/>
      <path stroke="#fff8de" stroke-width="5" d="M-81 -66V0M84 -66V0"/>`
    const box = unit.kind === 'loose'
    const glow = lit ? `<rect x="${box?-97:-57}" y="${box?-73:-104}" width="${box?194:114}" height="${box?78:109}" rx="10" fill="#ffe068" fill-opacity=".14" stroke="#ffdc46" stroke-width="5"/>` : ''
    return group(x,y,scale,glow + (box ? loose + group(55,-10,.88,badge) : bag + badge))
  }

  function bank(right,items,lit) {
    // Coordinates run from the outside edge toward the exit on both banks.
    const px = x => right ? 900-x : x
    const py = (x,y) => 13 + x*.275 + (1-x*.00125)*y
    const point = (x,y) => px(x)+' '+py(x,y)
    function panel(x,y,w,h,fill) {
      return path(`M${point(x,y)}L${point(x+w,y)}L${point(x+w,y+h)}L${point(x,y+h)}Z`,fill)
    }
    function sign(x,y,msg,fill,bg,w,size) {
      const slope=(right?-1:1)*(.275-.00125*y)
      return `<g transform="translate(${point(x,y)}) skewY(${Math.atan(slope)*180/Math.PI})">`
        + rect(-w/2,-size*.77,w,size*1.52,bg,5) + text(0,size*.34,msg,size,fill) + '</g>'
    }
    const mark = (x,y,id) => sign(x,y,id,ink,lit(id)?'#ffdb42':'#f8f1cd',68,23)
    const unit = (x,y,id,s) => items(id,px(x),py(x,y),s)
    let out = panel(0,0,300,433,ink) + panel(300,10,9,416,'#576181')
    if (right) {
      out += panel(0,8,293,400,'#434e70')+panel(0,8,293,400,'url(#perfs)')
        + panel(0,4,295,52,'#186c71') + panel(0,5,295,6,'#67dec8')
        + sign(154,32,'DRY STORAGE','#efffed','#186c71',209,24)
      for (const y of [62,183,300,398]) {
        out += panel(0,y-8,297,19,'#19254a') + panel(0,y-6,297,11,'url(#steel)')
      }
      for (const x of [6,282]) out += panel(x,52,10,377,'#a9bed5') + panel(x,52,10,373,'url(#perfs)')
      for (const x of [23,156]) {
        out += panel(x,141,94,30,'#355a97') + panel(x-3,139,100,7,'#6c9cd4')
      }
      out += unit(205,165,'A01',.66) + unit(70,165,'A03',.79)
        + mark(205,186,'A01') + mark(70,186,'A03')
        + panel(147,229,109,48,'#355a97')+panel(144,223,115,8,'#88ace4')
        + unit(85,285,'A02',.67) + mark(201,253,'A02')
        + unit(182,385,'X01',.77) + mark(58,349,'X01')
    } else {
      for (const [x,id,name,color] of [[0,'C01','CHILLED','#087e91'],[151,'F01','FROZEN','#5652aa']]) {
        const c=x+73
        out += panel(x,6,146,412,'url(#steel)') + panel(x,6,146,56,color)
          + sign(c,35,name,'white',color,125,x?22:24)
          + panel(x+10,81,124,241,ink) + panel(x+15,88,114,229,x?'#817bcd':'#319eac')
          + panel(x+15,88,114,229,'url(#perfs)') + panel(x+17,89,110,8,'#daf9ff')
          + unit(c,232,id,x?.8:.94) + panel(x+10,232,124,12,'#e0f4fc')
          + panel(x+12,244,120,7,ink) + mark(c,249,id)
          + panel(x+135,145,6,116,ink) + panel(x+134,149,5,109,'#fff9df')
          + use(x?'flake':'star',px(c),py(c,292),'#c9fcff')
          + panel(x+13,337,120,63,'#657b9b')
        for (let y=345;y<=393;y+=9) out+=panel(x+19,y,108,4,'#263c60')
      }
    }
    return out
  }

  function fixtures(at,atBay) {
    const wheel = x=> `<circle cx="${x}" cy="529" r="19" fill="#192749"/><circle cx="${x}" cy="529" r="8" fill="#9ba9c9"/>`
    const bench = `<path d="M0 514H284L314 556H0Z" fill="#43587c" opacity=".3"/>
      <path d="M0 414H265V556H0Z" fill="#334366"/>
      <path d="M0 409L248 409L290 448V471H0Z" fill="#b56332"/>
      <path d="M0 408H248L290 448H0Z" fill="#f9b668"/>
      ${rect(0,471,270,9,ink)}
      ${rect(17,490,221,45,ink,9)}${text(128,520,'PACKING',24,'#fff2d7')}
      ${at('bench',137,433)}`
    if (atBay) return bench
    return bench + `<path d="M630 529H866L900 556H588Z" fill="#43587c" opacity=".3"/>
      ${wheel(663)}${wheel(845)}
      <path d="M654 517L671 415M855 517L836 415M638 507H866M646 453H858" stroke="#a43f28" stroke-width="18" stroke-linejoin="round"/>
      <path d="M654 513L671 415M855 513L836 415M638 503H866M646 449H858" stroke="#ff8747" stroke-width="12" stroke-linejoin="round"/>
      <path d="M674 447V411Q674 394 692 394H813Q830 394 830 411V447" fill="none" stroke="#f66e31" stroke-width="12"/>
      ${rect(708,384,90,18,ink,9)}
      ${rect(648,414,211,38,'#305794',6)}
      ${at('cart',753,443)}
      ${rect(641,438,224,13,'#6996cd',5)}${rect(660,460,190,37,ink,5)}
      ${text(754,486,'CARRYOUT',22,'#fff0cf')}`
  }

  return function(view,order,focus) {
    const slots = new Map(view.units.map(unit=>[unit.place,unit]))
    const lit = id=>slots.get(id)?.orderId === order.id && (!focus || slots.get(id).tag === focus)
    const item = (id,x,y,s) => parcel(slots.get(id),x,y,s,order.id,focus)
    function at(place,x,y) {
      const here=view.units.filter(u=>u.place===place)
      if (!here.length && place==='bench') {
        return rect(14,371,90,58,ink,10) + rect(20,368,78,37,'#596a90',7)
          + rect(31,395,57,9,ink,2) + rect(37,399,45,29,'#fffbea')+ rect(42,408,35,11,'url(#bars)')
          + group(166,405,.89,path('M-23 -5H0L29 28H8Z',ink)+rect(-30,-33,69,36,'#34496b',8)+rect(-25,-25,13,20,'#ff7963',4))
      }
      const scale=here.length===1 ? (place==='cart' ? .72 : .88) : here.length===3 ? .61 : .66
      const weights=here.map(u=>u.kind==='bag'?122:201)
      let left=x-scale*weights.reduce((a,b)=>a+b,0)/2
      return here.map((u,i)=>{
        const middle=left+scale*weights[i]/2
        left+=weights[i]*scale
        return parcel(u,middle,y,scale,order.id,focus)
      }).join('')
    }
    const atBay = view.units.some(u=>u.place==='bay')
    const curb = atBay || view.released ? rect(324,196,252,85,ink,12)
      + text(450,229,'BAY '+order.bay,25,'#ffd24e')
      + text(450,260,view.released?'Released':view.verified?'Verified':order.vehicle,22,'#fffbe6') : ''
    return bank(false,item,lit)+bank(true,item,lit)+fixtures(at,atBay)+curb
  }
})()
