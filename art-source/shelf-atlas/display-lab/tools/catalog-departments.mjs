// Keep the ten shelf families in step with the ten collector research teams.
const groups = {
  tabletop: ['Board games','Games','Puzzles','Electronic games','Books','Marbles','Magic','Detective'],
  figures: ['Figures','Animal figures','Character toys','Playsets','Adventure playsets','Expedition','Rescue playsets','Castle playsets','Space'],
  sofubi: ['Robots','Dinosaurs','Fantasy','Fantasy playsets','Fantasy goods','Ocean'],
  wheels: ['Vehicles','Flight','Trains','Ride-ons'],
  dolls: ['Dolls','Dollhouses','Miniatures','Accessories','Fashion','Dress-up','Pretend play'],
  digital: ['Video games','Arcade','Electronics','Music'],
  construction: ['Construction','Science','Slime','Paper craft','Arts & crafts','Model kits','Optical toys','Marble runs','Garden kits','Nature','Stickers'],
  touch: ['Water play','Outdoor','Sports','Bubbles','Bath toys','Balls','Play forts','Infant toys'],
  plush: ['Plush','Electronic pets','Collectibles'],
  archives: ['Wind-up toys','Mechanical toys','Circus','Theater','Boxed toys','Novelty','Decor','Unclear','Characters','Retail','Store scenery','Display','Set pieces','Mascots','Wishlist'],
}
const families = new Map(Object.entries(groups).flatMap(([name,list]) => list.map(c => [c,name])))
export function department(category) {
  if (!families.has(category)) throw new Error('Unmapped category ' + category)
  return families.get(category)
}

export function archiveReason({ kind, pack, category }, id) {
  if (kind === 'display') return 'display'
  if (kind === 'uncertain') return 'uncertain'
  if (pack === 'Sign') return 'sign'
  if (category === 'Unclear') return 'obscured'
  // These four crops show a recognizable item even when the packaging is unclear.
  if (pack === 'Unclear' && !['009-05','054-01','067-05','067-06'].includes(id)) return 'obscured'
}
