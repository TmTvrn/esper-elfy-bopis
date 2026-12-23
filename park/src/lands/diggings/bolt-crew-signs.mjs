// Canvas artwork of the Bolt Crew workshop: the Bolt Crew wordmark, the Mobile Mechanic mark and the lettering of the van's
// roof lid. Original drawings; no source image is copied.
import {PI} from './bolt-crew-kit.mjs'
import {cos, sin} from '../../core/scene-context.mjs'

// ---- canvas logos -------------------------------------------------------------------------------------------------------
function hazard(a, x, y, w, h, step = 34) {
  a.save()
  a.beginPath()
  a.rect(x, y, w, h)
  a.clip()
  a.fillStyle = '#f4b81f'
  a.fillRect(x, y, w, h)
  a.fillStyle = '#17181c'
  for (let i = -h; i < w + h; i += step * 2) {
    a.beginPath()
    a.moveTo(x + i, y + h)
    a.lineTo(x + i + step, y + h)
    a.lineTo(x + i + step + h, y)
    a.lineTo(x + i + h, y)
    a.closePath()
    a.fill()
  }
  a.restore()
}

function gear(a, x, y, r, col) {
  a.fillStyle = col
  a.beginPath()
  for (let i = 0; i < 16; i++) {
    const t = (i * PI) / 8,
      rr = i % 2 ? r * 0.82 : r
    a.lineTo(x + cos(t) * rr, y + sin(t) * rr)
  }
  a.closePath()
  a.fill()
  a.fillStyle = '#163a86'
  a.beginPath()
  a.arc(x, y, r * 0.35, 0, PI * 2)
  a.fill()
}

// Bolt Crew wordmark: yellow BOLT with a wheel-hub O, ivory CREW, cobalt outline, hazard bars, two gears, a bucket.
// The O is a letter in the same yellow, outline and cap height as its neighbours, with a lit silver hub and five bolts in the
// counter (a hub, not a tyre). A black tyre on navy dropped out at cart distance and the banner read "B LT CREW"; the
// yellow ring reads in color, grayscale and night.
export function boltCrewLogo(a, cw, ch) {
  a.fillStyle = '#1f4fb0'
  a.fillRect(0, 0, cw, ch)
  a.fillStyle = '#163a86'
  a.fillRect(14, 14, cw - 28, ch - 28)
  hazard(a, 70, 34, 300, 46)
  hazard(a, 420, 34, 250, 46)
  hazard(a, 740, 34, 220, 46)
  hazard(a, 60, ch - 84, 260, 46)
  hazard(a, 400, ch - 84, 300, 46)
  hazard(a, 740, ch - 84, 230, 46)
  gear(a, 545, 52, 58, '#c3cad2')
  gear(a, 640, 86, 34, '#8c96a1')
  const face = '900 100px Impact,"Arial Black",sans-serif',
    ty = ch * 0.78,
    tyre = 200
  a.font = face
  a.textBaseline = 'alphabetic'
  a.lineJoin = 'round'
  a.save()
  a.transform(1, 0, -0.14, 1.49, 31, -146)
  const w1 = a.measureText('B').width + a.measureText('LT').width + a.measureText('CREW').width // widths at 100px
  const px = Math.min(250, ((cw - 80 - tyre - 24 * 2 - 50) / w1) * 100)
  a.font = `900 ${px}px Impact,"Arial Black",sans-serif`
  let x = 44
  const word = (s, col) => {
    a.lineWidth = 18
    a.strokeStyle = '#0c1736'
    a.strokeText(s, x, ty)
    a.fillStyle = col
    a.fillText(s, x, ty)
    x += a.measureText(s).width
  }
  word('B', '#f4b81f')
  x += 8
  // the O: cap height of the face is about .72 of px; centred on the cap line, slightly taller for optical overshoot
  const R = px * 0.385,
    ox = x + R + 6,
    oy = ty - px * 0.36
  a.lineJoin = 'round'
  a.fillStyle = '#0c1736'
  a.beginPath()
  a.arc(ox, oy, R + 8, 0, PI * 2)
  a.fill() // dark outline, same weight as the letters
  a.fillStyle = '#f4b81f'
  a.beginPath()
  a.arc(ox, oy, R, 0, PI * 2)
  a.fill() // yellow ring
  a.fillStyle = '#0c1736'
  a.beginPath()
  a.arc(ox, oy, R * 0.58 + 7, 0, PI * 2)
  a.fill() // counter outline
  a.fillStyle = '#163a86'
  a.beginPath()
  a.arc(ox, oy, R * 0.58, 0, PI * 2)
  a.fill() // counter, the banner navy
  a.fillStyle = '#c3cad2'
  a.beginPath()
  a.arc(ox, oy, R * 0.27, 0, PI * 2)
  a.fill() // lit hub
  a.fillStyle = '#8c96a1'
  for (let i = 0; i < 5; i++) {
    const t = (i * PI * 2) / 5 - PI / 2
    a.beginPath()
    a.arc(ox + cos(t) * R * 0.17, oy + sin(t) * R * 0.17, 4, 0, PI * 2)
    a.fill()
  }
  a.fillStyle = '#0c1736'
  a.beginPath()
  a.arc(ox, oy, 5, 0, PI * 2)
  a.fill()
  x = ox + R + 8 + 6
  word('LT', '#f4b81f')
  x += 24
  word('CREW', '#f4ead0')
  a.fillStyle = '#f4b81f'
  a.beginPath()
  a.moveTo(x + 6, 196)
  a.lineTo(x + 36, 150)
  a.lineTo(x + 46, 224)
  a.lineTo(x + 36, 262)
  a.lineTo(x - 6, 262)
  a.closePath()
  a.fill()
  a.restore()
}

// The Mobile Mechanic mark. The source art shows a real van with a maker's badge; this one
// draws an original alien pod van instead.
export function mechanicLogo(a, cw, ch) {
  a.fillStyle = '#23262c'
  a.fillRect(0, 0, cw, ch)
  hazard(a, 0, 0, cw, 22, 26)
  hazard(a, 0, ch - 22, cw, 22, 26)
  // wrench behind the lettering
  a.fillStyle = '#8c96a1'
  a.fillRect(120, 250, 760, 34)
  a.fillStyle = '#c3cad2'
  a.fillRect(120, 246, 760, 30)
  a.beginPath()
  a.arc(900, 262, 52, 0, PI * 2)
  a.fill()
  a.fillStyle = '#23262c'
  a.beginPath()
  a.arc(925, 262, 28, 0, PI * 2)
  a.fill()
  a.fillRect(925, 246, 60, 32)
  // pod van silhouette, upper left
  a.fillStyle = '#3c424b'
  a.beginPath()
  a.moveTo(50, 196)
  a.quadraticCurveTo(60, 76, 190, 72)
  a.lineTo(300, 76)
  a.quadraticCurveTo(380, 90, 400, 196)
  a.closePath()
  a.fill()
  a.fillStyle = '#46c3d1'
  a.beginPath()
  a.ellipse(150, 98, 60, 34, 0, PI, 0)
  a.fill()
  a.fillStyle = '#ffe9a0'
  a.fillRect(210, 110, 110, 50)
  a.fillStyle = '#d23a35'
  a.fillRect(226, 132, 26, 26)
  a.fillRect(258, 132, 26, 26)
  a.fillStyle = '#17181c'
  for (const x of [120, 330]) {
    a.beginPath()
    a.arc(x, 196, 32, 0, PI * 2)
    a.fill()
  }
  a.strokeStyle = '#ff8a24'
  a.lineWidth = 8
  for (const x of [120, 330]) {
    a.beginPath()
    a.arc(x, 196, 21, 0, PI * 2)
    a.stroke()
  }
  a.fillStyle = '#ffaa38'
  for (const x of [120, 330]) {
    a.beginPath()
    a.arc(x, 196, 8, 0, PI * 2)
    a.fill()
  }
  a.font = 'italic 900 110px Impact,"Arial Black",sans-serif'
  a.textBaseline = 'alphabetic'
  a.lineWidth = 10
  a.lineJoin = 'round'
  a.strokeStyle = '#f4b81f'
  a.fillStyle = '#f4ead0'
  a.strokeText('THE MOBILE', 430, 150, 560)
  a.fillText('THE MOBILE', 430, 150, 560)
  a.font = 'italic 900 120px Impact,"Arial Black",sans-serif'
  a.strokeText('MECHANIC', 60, 310, 900)
  a.fillText('MECHANIC', 60, 310, 900)
}

// Lifted gull-wing roof lid graphic.
export function mechanicLidLogo(a, cw, ch) {
  const g = a.createLinearGradient(0, 0, 0, ch)
  g.addColorStop(0, '#4e5864')
  g.addColorStop(1, '#363d46')
  a.fillStyle = g
  a.fillRect(0, 0, cw, ch)
  a.fillStyle = '#247f8c'
  a.fillRect(0, 0, cw, 26)
  a.strokeStyle = '#232830'
  a.lineWidth = 10
  a.strokeRect(5, 5, cw - 10, ch - 10)
  for (const [rx, ry] of [[28, 46], [cw - 28, 46], [28, ch - 28], [cw - 28, ch - 28]]) {
    a.fillStyle = '#8c96a1'
    a.beginPath()
    a.arc(rx, ry, 9, 0, PI * 2)
    a.fill()
  }
  // open-end wrench framing the right side + ratchet bar underneath the lettering
  a.fillStyle = '#f4b81f'
  a.fillRect(104, 264, 740, 56)
  a.beginPath()
  a.arc(870, 175, 86, 0, PI * 2)
  a.fill()
  a.fillStyle = '#c3cad2'
  a.fillRect(114, 274, 720, 36)
  a.fillStyle = '#8c96a1'
  a.fillRect(114, 292, 720, 14)
  a.fillStyle = '#c3cad2'
  a.beginPath()
  a.arc(870, 175, 74, 0, PI * 2)
  a.fill()
  a.fillStyle = '#3c434d'
  a.beginPath()
  a.arc(902, 175, 40, 0, PI * 2)
  a.fill()
  a.fillRect(900, 150, 90, 50)
  // socket head on the left end of the ratchet bar
  a.fillStyle = '#c3cad2'
  a.fillRect(72, 262, 64, 60)
  a.fillStyle = '#5c6470'
  a.fillRect(82, 272, 44, 40)
  a.lineJoin = 'round'
  a.textBaseline = 'alphabetic'
  a.fillStyle = '#f4b81f'
  a.fillRect(58, 54, 132, 46)
  a.font = 'italic 900 38px Impact,"Arial Black",sans-serif'
  a.fillStyle = '#17181c'
  a.fillText('THE', 76, 90)
  a.font = 'italic 900 104px Impact,"Arial Black",sans-serif'
  a.lineWidth = 14
  a.strokeStyle = '#f4b81f'
  a.fillStyle = '#17181c'
  a.strokeText('MOBILE', 206, 128, 570)
  a.lineWidth = 6
  a.strokeStyle = '#17181c'
  a.fillStyle = '#f4ead0'
  a.strokeText('MOBILE', 206, 128, 570)
  a.fillText('MOBILE', 206, 128, 570)
  a.font = 'italic 900 132px Impact,"Arial Black",sans-serif'
  a.lineWidth = 16
  a.strokeStyle = '#f4b81f'
  a.strokeText('MECHANIC', 76, 246, 740)
  a.lineWidth = 7
  a.strokeStyle = '#17181c'
  a.fillStyle = '#f4ead0'
  a.strokeText('MECHANIC', 76, 246, 740)
  a.fillText('MECHANIC', 76, 246, 740)
}
