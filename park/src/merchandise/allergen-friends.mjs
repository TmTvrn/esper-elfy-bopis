// Six small characters, one for each thing people need to know about in food. Each has its own outline and its own color, so
// they can be told apart small, in gray and from across a counter. Pure 2D drawing: use them on menu boards, labels and packs.
//   allergen(g,key,x,y,r)          draw one, centered on x,y, about 2r tall, on any 2D context
//   allergenRow(g,keys,x,y,r)      a row from the left, 2.4 r apart
//   ALLERGENS                      {key:{name,says,color}}
const TAU = Math.PI * 2,
  INK = '#22103a'
const ALLERGENS = {
  gluten: {name: 'Sheaf', says: 'Gluten', color: '#f0b63c'},
  milk: {name: 'Drop', says: 'Milk', color: '#8fd8ff'},
  egg: {name: 'Sunny', says: 'Egg', color: '#fff3d6'},
  nuts: {name: 'Cap', says: 'Nuts', color: '#c27a45'},
  soy: {name: 'Pod', says: 'Soy', color: '#7fcf5a'},
  sesame: {name: 'Speck', says: 'Sesame', color: '#ff9ac0'},
}
const SHAPE = {
  // three pairs of plump leaves on a stalk
  gluten(g) {
    g.moveTo(-0.1, 1)
    g.lineTo(-0.1, 0.62)
    for (const [y, w] of [[0.62, 0.72], [0.2, 0.68], [-0.22, 0.58]]) {
      g.quadraticCurveTo(-w, y + 0.02, -w, y - 0.42)
      g.quadraticCurveTo(-0.3, y - 0.36, -0.16, y - 0.42)
    }
    g.quadraticCurveTo(-0.3, -0.8, 0, -1)
    g.quadraticCurveTo(0.3, -0.8, 0.16, -0.64)
    for (const [y, w] of [[-0.22, 0.58], [0.2, 0.68], [0.62, 0.72]]) {
      g.quadraticCurveTo(0.3, y - 0.36, w, y - 0.42)
      g.quadraticCurveTo(w, y + 0.02, 0.12, y)
    }
    g.lineTo(0.1, 1)
  },
  // a tall drop that stands in its own splash
  milk(g) {
    g.moveTo(0, -1)
    g.bezierCurveTo(0.16, -0.5, 0.62, -0.2, 0.62, 0.3)
    g.quadraticCurveTo(0.62, 0.6, 0.42, 0.74)
    g.quadraticCurveTo(0.95, 0.74, 0.95, 0.95)
    g.lineTo(-0.95, 0.95)
    g.quadraticCurveTo(-0.95, 0.74, -0.42, 0.74)
    g.quadraticCurveTo(-0.62, 0.6, -0.62, 0.3)
    g.bezierCurveTo(-0.62, -0.2, -0.16, -0.5, 0, -1)
  },
  // a wobbly puddle; the yolk is the face
  egg(g) {
    for (let i = 0; i <= 40; i++) {
      const a = (i * TAU) / 40,
        r = 0.84 + 0.14 * Math.sin(a * 5 + 0.6)
      i ? g.lineTo(r * 1.06 * Math.cos(a), r * Math.sin(a)) : g.moveTo(r * 1.06 * Math.cos(a), r * Math.sin(a))
    }
  },
  // a round body with a point, under a wide cap with a stem
  nuts(g) {
    g.moveTo(-0.12, -1)
    g.lineTo(0.12, -1)
    g.lineTo(0.12, -0.8)
    g.quadraticCurveTo(0.88, -0.72, 0.88, -0.2)
    g.lineTo(0.66, -0.14)
    g.quadraticCurveTo(0.7, 0.56, 0, 1)
    g.quadraticCurveTo(-0.7, 0.56, -0.66, -0.14)
    g.lineTo(-0.88, -0.2)
    g.quadraticCurveTo(-0.88, -0.72, -0.12, -0.8)
  },
  // three bumps in a slanting pod
  soy(g) {
    g.moveTo(-0.98, 0.72)
    g.bezierCurveTo(-1.02, 0.1, -0.5, 0.02, -0.36, 0.06)
    g.bezierCurveTo(-0.36, -0.4, 0.12, -0.46, 0.2, -0.36)
    g.bezierCurveTo(0.26, -0.86, 0.74, -0.9, 0.98, -0.94)
    g.bezierCurveTo(1.02, -0.3, 0.8, 0.04, 0.52, 0.1)
    g.bezierCurveTo(0.46, 0.56, 0.1, 0.62, -0.06, 0.52)
    g.bezierCurveTo(-0.2, 0.96, -0.7, 0.94, -0.98, 0.72)
  },
  // a fat seed with three little ones that follow it
  sesame(g) {
    g.moveTo(-0.2, -0.95)
    g.bezierCurveTo(0.3, -0.5, 0.62, 0.0, 0.3, 0.42)
    g.bezierCurveTo(0.05, 0.72, -0.45, 0.72, -0.7, 0.42)
    g.bezierCurveTo(-1.02, 0.0, -0.7, -0.5, -0.2, -0.95)
    for (const [x, y, r] of [[0.72, -0.42, 0.17], [0.8, 0.2, 0.2], [0.5, 0.78, 0.19]]) {
      g.moveTo(x + r, y)
      g.ellipse(x, y, r, r * 1.25, 0, 0, TAU)
    }
  },
}
const FACE = {
  gluten: [0, -0.05, 0.9],
  milk: [0, 0.28, 1],
  egg: [0.02, 0.0, 0.95],
  nuts: [0, 0.2, 1],
  soy: [0.06, 0.06, 0.85],
  sesame: [-0.2, 0.12, 0.95],
}

function allergen(g, key, x, y, r) {
  const c = ALLERGENS[key].color,
    [fx, fy, k] = FACE[key]
  g.save()
  g.translate(x, y)
  g.scale(r, r)
  g.lineJoin = g.lineCap = 'round'
  g.beginPath()
  SHAPE[key](g)
  g.closePath()
  g.lineWidth = 0.3
  g.strokeStyle = INK
  g.stroke()
  g.fillStyle = c
  g.fill()
  if (key === 'egg') {
    g.beginPath()
    g.arc(fx, fy, 0.5, 0, TAU)
    g.fillStyle = '#ffb52e'
    g.fill()
  }
  if (key === 'nuts') {
    g.beginPath()
    g.moveTo(-0.12, -0.94)
    g.lineTo(0.12, -0.94)
    g.lineTo(0.12, -0.78)
    g.quadraticCurveTo(0.84, -0.7, 0.84, -0.2)
    g.lineTo(-0.84, -0.2)
    g.quadraticCurveTo(-0.84, -0.7, -0.12, -0.78)
    g.closePath()
    g.fillStyle = '#7a3f24'
    g.fill()
  }
  if (key === 'gluten') {
    g.lineWidth = 0.07
    g.strokeStyle = '#b0701c'
    for (const y0 of [0.3, -0.12, -0.52]) {
      g.beginPath()
      g.moveTo(-0.4, y0 - 0.16)
      g.lineTo(-0.14, y0 + 0.1)
      g.moveTo(0.4, y0 - 0.16)
      g.lineTo(0.14, y0 + 0.1)
      g.stroke()
    }
  }
  // eyes and a small mouth; Cap has one eye, Drop has three
  const eyes = key === 'nuts' ? [0] : key === 'milk' ? [-0.26, 0, 0.26] : [-0.18, 0.18]
  for (const e of eyes) {
    const q = key === 'nuts' ? 0.2 : 0.125
    g.beginPath()
    g.arc(fx + e * k, fy - 0.05 - (key === 'milk' && !e ? 0.1 : 0), q * k, 0, TAU)
    g.fillStyle = '#fff'
    g.fill()
    g.beginPath()
    g.arc(fx + e * k + 0.02, fy - 0.04 - (key === 'milk' && !e ? 0.1 : 0), q * 0.58 * k, 0, TAU)
    g.fillStyle = INK
    g.fill()
  }
  g.beginPath()
  g.arc(fx, fy + 0.12 * k, 0.14 * k, 0.25, Math.PI - 0.25)
  g.lineWidth = 0.075
  g.strokeStyle = INK
  g.stroke()
  g.restore()
}
export const allergenRow = (g, keys, x, y, r) => keys.forEach((k, i) => allergen(g, k, x + r + i * r * 2.4, y, r))

// The wall card: all six with their names. L is the letter painter of signage.mjs.
export function allergenCard(g, W, H, L) {
  g.fillStyle = '#fff3dc'
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#3a1766'
  g.fillRect(0, 0, W, H * 0.2)
  L(g, 'WHO IS IN YOUR FOOD?', W / 2, H * 0.105, H * 0.125, W * 0.92, '#ffe9b0', '#3a1766', '#3a1766')
  Object.keys(ALLERGENS).forEach((k, i) => {
    const x = (W * ((i % 3) + 0.5)) / 3,
      y = H * (i < 3 ? 0.36 : 0.71),
      r = H * 0.105
    g.fillStyle = i % 2 ? '#ffe0bd' : '#ffd3df'
    g.beginPath()
    g.ellipse(x, y, W * 0.13, H * 0.135, 0, 0, TAU)
    g.fill()
    allergen(g, k, x, y, r)
    L(g, ALLERGENS[k].says, x, y + H * 0.175, H * 0.078, W * 0.3, INK, '#fff3dc', '#fff3dc')
  })
}
