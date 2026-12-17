// Each key is a physical facing in the archive. Use stock IDs for the
// sheeted art and the complete path for a separately illustrated edition.
// A single change follows the same item onto endcaps and return racks.
export const families={
  // Motor Pool and Cloud Racers: delivery craft and stunt cars.
  'research-04-wheels-04-1':'006-06',
  '049-11':'183-03','110-03':'192-02','120-06':'070-03','120-07':'054-01',
  // Fold City and the invention bench.
  '021-06':'021-03','021-07':'021-01','021-08':'024-04','021-09':'021-04',
  '021-18':'021-20','021-19':'021-02',
  '080-01':'067-11','080-05':'038-05','083-01':'054-04','122-01':'076-12',
  // Waterworks, outdoor play and the bubble counter.
  '027-07':'027-09','029-01':'029-02','029-09':'029-04',
  '057-06':'035-02','061-03':'035-05','094-01':'035-04',
  '102-03':'035-06','130-12':'035-07','130-13':'035-01',
  // The travelling acrobats share this shelf with Windwonder's town.
  '015-03':'015-01','015-07':'015-06','071-03':'009-06','071-04':'009-07',
  '076-07':'009-04','110-01':'032-03','114-06':'032-04','119-16':'032-07',
  // Music boxes, handhelds, controllers and pocket companions.
  '003-02':'003-03','003-05':'003-04','003-07':'003-06',
  'research-06-digital-07-03':'067-01','research-06-digital-07-04':'060-07',
  '050-07':'045-11','119-07':'058-01',
  '060-01':'060-04','060-02':'060-03','060-06':'060-07','060-10':'067-01',
  // Hero Hall: moonwalkers, deep-sea explorers and tunnel crews.
  '001-07':'001-04','002-05':'002-09','002-06':'002-03',
  '002-07':'002-02','002-08':'002-04','011-01':'011-04','028-04':'028-05',
  'research-02-figures-038':'011-05','research-02-figures-041':'011-09',
  // Tiny Titans: the four Orbit League colours on consecutive pegs.
  '034-04':'034-08','034-05':'034-07',
  '043-01':'031-11','043-02':'031-12','043-03':'031-13','043-04':'031-14',
  '049-03':'031-10','055-04':'031-16','055-07':'037-02',
  '055-08':'037-06','055-09':'037-03',
  // Adventure Club's observatory, fortress and seaport.
  '059-06':'076-06','062-02':'134-09','074-03':'088-07','076-04':'108-02',
  '082-02':'028-06','090-02':'108-06','090-03':'108-14',
  '112-04':'028-11','112-06':'108-03','112-07':'062-04',
  '119-02':'129-10','119-04':'028-08','121-03':'129-08',
  '121-04':'070-04','129-09':'129-14','133-06':'054-01',
  // Vinyl Vault: egg to hatchling runs, spindly monsters and sea giants.
  '001-01':'001-02','001-03':'001-08','001-06':'001-05',
  '012-01':'014-03','012-02':'014-05','012-03':'014-01',
  '012-04':'014-04','012-05':'014-06','012-06':'014-02',
  '012-07':'020-21','012-08':'020-23','012-09':'020-13',
  '018-11':'033-12','019-14':'033-13','021-05':'033-17',
  '035-11':'020-06','035-12':'020-07','035-13':'020-08','035-14':'020-09',
  // Odd Squad: tiny machines, tin robots, talking bottles and odd fruit.
  '035-15':'054-02','035-16':'064-04','038-13':'070-11','038-14':'090-01',
  '040-16':'060-05','043-18':'055-05','043-19':'064-05','049-12':'057-02',
  '055-02':'055-01','057-04':'088-05','062-08':'113-02','070-01':'075-03',
  '070-02':'075-04','070-06':'062-05','070-07':'056-01','070-08':'108-04',
  '070-09':'064-06','070-10':'064-03','070-12':'133-01',
  '075-02':'076-01','120-05':'100-03','121-01':'100-08',
  // Games to play after dark, from the card table to the puzzle loft.
  'research-01-tabletop-03-01':'047-14','research-01-tabletop-22-01':'047-16',
  'research-01-tabletop-35-01':'047-03','047-10':'076-05','047-12':'070-05',
  '064-02':'019-02','119-08':'120-09',
}

// The same four collector hooks appear on three different walls. Their
// contents belong to the local demonstration, not the adjoining team.
const walls={
  'Robot Commander':{
    '043-01':'023-01','043-02':'023-03','043-03':'023-04','043-04':'023-05',
    '133-06':'133-01',
  },
  'Vinyl Vault':{'043-01':'020-06','043-02':'020-08','043-03':'020-09'},
  'Sky Forge':{'002-05':'002-03'},
  'Abyss Club':{'001-03':'001-04'},
  'Fold City':{'021-08':'021-01'},
  'Starclock':{'011-01':'011-08'},
  'Consoles':{'003-02':'067-01'},
}
export function wallPrint(title,id,fallback){
  return walls[title]?.[id]??fallback
}

// On the hand-built displays a collector photo sometimes supplies several
// *different* products. Read the crop before changing any of those cards.
const frames={
  '02-figures/036.webp':'031-11','02-figures/037.webp':'031-16',
  '02-figures/043.webp':'031-15','02-figures/045.webp':'031-17',
  '02-figures/030.webp':'011-09','02-figures/039.webp':'076-01',
  '02-figures/040.webp':'076-01','03-sofubi/029.webp':'020-04',
  '03-sofubi/025.webp':'023-04',
  '05-dolls/35-2.webp':'036-08','05-dolls/32-1.webp':'009-07',
  '05-dolls/02-1.webp':'036-03',
  '06-digital/12-01.webp':'067-01','06-digital/12-03.webp':'058-01',
  '06-digital/12-04.webp':'060-07',
  '09-plush/22-1.webp':'031-09','09-plush/23-2.webp':'031-09',
  '09-plush/36-1.webp':'031-02','09-plush/44-1.webp':'031-10',
  '09-plush/04-2.webp':'031-17',
  '10-archives/32-01.webp':'120-01',
  'pack-study/cutouts/121-01.png':'090-01',
  'pack-study/study-02/07/026-03.png':'014-04',
}
// The scanner and the cartons must use the very same Orbit League print.
export const stadiumSet='031-06'
const captions={
  'Dinosaur Museum Set':'Stadium Set',
  'TURTLES':'ORBIT LEAGUE','figures + canisters':'players + stadium sets',
  'TMNT MOVIE III 8 PC':'ORBIT LEAGUE 8 PC','MEGA CONSTRUX 6 PC':'STAR PLAYERS 6 PC',
  'TMNT  $5.99   MEGA CONSTRUX  $6.99':'GREEN GUARD  $5.99   PLAYER 08  $6.99',
  'TMNT 30th RAPHAEL  $24.99':'MECHANICAL DRAGON  $24.99',
  'Scopedog  $48':'Tin robots  $48',
  'SWAN LAKE':'AFTERLIGHT','Swan Lake $24.99':'Princess puppet $24.99',
  'Odette':'Afterlight','NEW: Swan Lake Barbie':'NEW • Princess puppet',
  'Godzilla bean dolls  $3.99':'Orbit League  $3.99','Bean bag pals  $4.99':'Team mascot  $4.99',
  'Mighty Beanz':'Star players','Plush moose':'Orbit balls','Crazy Bones packs':'Player 01',
  'Try me! Press his foot':'Number 8','Nerf ball: indoor ball':'Team lineup',
  'Water blasters':'Hoverball',
  'Super Soaker 50  $24.99':'Gravity Bounce  $24.99','Nerf Blast-a-Ball  $17.99':'Team pack  $17.99',
  'Please touch: try-me toys on every step':'ORBIT LEAGUE   •   PICK YOUR TEAM',
  'Pecking chicken | China 1970s | $12.00':'Chattering teeth | $12.00',
  'N.E.O · Limited Edition':'Astro Buddy · Limited Edition',
  'N.E.O   •   LIMITED EDITION':'ASTRO BUDDY   •   LIMITED EDITION',
  'Moss & Moon · Woodland Friends':'Hatchwood · Purple egg',
}

function facing(p){
  switch(p.img){
    case '03-sofubi/014.webp':return {113:'062-05',288:'056-01'}[p.crop[0]]
    case '08-touch/001.webp':
      return {660:'031-16',3560:'031-17',1170:'031-02',1440:'031-10'}[p.crop[0]]
    case '08-touch/002.webp':return p.crop[0]===178?'031-07':'031-08'
    case '08-touch/003.webp':
      return {90:'031-12',352:stadiumSet}[p.crop[0]]
    case '09-plush/04-1.webp':return p.x< -1?'031-15':'031-17'
    case '09-plush/23-1.webp':return p.face==='top'?'031-08':'031-10'
    case '09-plush/45-1.webp':
      // Mirror the captains in the front six. The yellow team's two
      // reserve packs sit behind a deeper stack on the far left.
      return {20:p.x<.47?'031-11':'031-12',165:'031-13',338:'031-14'}[p.crop[0]]
    default:return frames[p.img]
  }
}

export function collectorDisplay(b,fit){
  if(!b.prims.some(p=>p.img&&facing(p)))return b
  const prims=b.prims.map(p=>{
    if(b.id==='17'){
      // The tray below the order sign has no room for a tall backboard.
      // A deeper price rail keeps the whole ticket on the front edge.
      if(p.kind==='box'&&p.x===1.4&&p.y===.65&&p.h===.06)
        return {...p,h:.098,color:'#261940'}
      if(p.text==='Nerf Minecraft blasters'||p.text==='$14.99'){
        const price=p.text==='$14.99'
        return {...p,text:price?p.text:'Arena game',y:.657,h:.084,
          x:price?1.655:1.244,w:price?.298:.492,
          bg:price?'#fff3c6':'#462173',fg:price?'#261940':'#fff3c6',bold:true}
      }
    }
    if(p.text&&captions[p.text]){
      const ticket={...p,text:captions[p.text]}
      // Use most of the 72 cm riser at each end for its product and price.
      if(b.id==='17'&&Math.abs(p.x)>2)return {...ticket,w:.64,h:.085}
      return ticket
    }
    if(!p.img)return p
    if(p.img==='09-plush/23-1.webp'&&p.crop[0]===14){
      // A printed strip with a 9.5:1 aspect ratio across the team's tray.
      const {x,y,z,w,h,rx,ry,rz}=p
      return {kind:'label',x,y,z:z+.002,w,h,rx,ry,rz,
        text:'ORBIT LEAGUE   •   STARTING SIX',bg:'#421963',fg:'#eeff9d',bold:true}
    }
    const id=facing(p)
    if(!id)return p
    // The angled ends of the Figure Sets stack have a shorter rise than
    // the central bank. Set both rows on the same 17 cm carton pitch.
    const endStack=b.id==='02'&&id==='076-01'&&p.ry!==0
    const face=fit(endStack?{...p,h:.17}:p,id)
    // Peg cards hang from the same hook. The other boxes stand on a shelf.
    if(b.id==='01')face.y+=p.h-face.h
    return face
  })
  return {...b,prims}
}
