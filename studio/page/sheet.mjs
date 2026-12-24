// The saved sheet: reference, before and after large, then all four sides in color, gray and black.
import * as T from 'three'
import {SIDES, aim, pose, shoot} from './view.mjs'

const S = 300, // one small picture
  LINE = 22

export async function drawSheet({info, refs, before, after, report}) {
  const sides = Object.entries(SIDES),
    rows = [['before', before, 'color'], ...(after ? [['after', after, 'color'], ['before', before, 'gray'], ['after', after, 'gray']] : [])],
    movable = after && Object.keys(after.userData.model.parts).length > 0
  if (movable) rows.push(['after, every part moved', after, 'moved'])
  const W = S * 4,
    top = after || refs.length ? 1.5 * S : 0,
    silhouettes = after ? S / 2 + LINE : 0,
    cv = Object.assign(document.createElement('canvas'), {width: W, height: LINE * 2 + top + rows.length * (S + LINE) + silhouettes}),
    pen = cv.getContext('2d'),
    draw = new T.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}),
    cam = new T.PerspectiveCamera(30, 1)
  pen.fillStyle = '#c9ccd1'
  pen.fillRect(0, 0, cv.width, cv.height)
  pen.font = '14px sans-serif'
  const text = (s, x, y, c = '#16181c') => {
    pen.fillStyle = c
    pen.fillText(s, x + 6, y + 16)
  }
  const picture = (scene, side, how, x, y, w, h) => {
    draw.setSize(w, h)
    cam.aspect = w / h
    // before and after keep one scale
    const box = before.userData.model.box.clone()
    if (after) box.union(after.userData.model.box)
    scene.userData.sun.target.position.copy(aim(cam, box, side))
    scene.userData.sun.target.updateMatrixWorld()
    if (how === 'moved') pose(scene.userData.model, 1)
    shoot(draw, scene, cam, how === 'moved' ? 'color' : how)
    if (how === 'moved') pose(scene.userData.model, 0)
    pen.filter = how === 'gray' ? 'grayscale(1)' : 'none'
    pen.drawImage(draw.domElement, x, y, w, h)
    pen.filter = 'none'
  }
  text(`${info.name} (${info.slug}, agent ${info.agent})   ${report.lines.join('   ')}`, 0, 0)
  text(report.problems.length ? 'FIX  ' + report.problems.join('   ') : 'checks pass', 0, LINE, report.problems.length ? '#9c1526' : '#1c5a34')
  let y = LINE * 2
  if (top) {
    const list = [...refs.slice(0, 1).map(r => ['ref', r]), ['before', before], ...(after ? [['after', after]] : [])],
      w = Math.floor(W / list.length)
    for (const [i, [name, what]] of list.entries()) {
      if (name === 'ref') {
        const img = Object.assign(new Image(), {src: what})
        await img.decode()
        const k = Math.min(w / img.width, top / img.height)
        pen.drawImage(img, i * w + (w - img.width * k) / 2, y + (top - img.height * k) / 2, img.width * k, img.height * k)
      } else picture(what, SIDES['Three-quarter'], 'color', i * w, y, w, top)
      text(name === 'ref' ? 'reference' : name, i * w, y)
    }
    y += top
  }
  for (const [name, scene, how] of rows) {
    sides.forEach(([, side], i) => picture(scene, side, how, i * S, y, S, S))
    text(name + (how === 'gray' ? ' in gray' : ''), 0, y)
    y += S + LINE
  }
  if (after) {
    for (const [i, scene] of [before, after].entries())
      sides.forEach(([, side], k) => picture(scene, side, 'black', (i * 4 + k) * (S / 2), y, S / 2, S / 2))
    text('before in black', 0, y)
    text('after in black', W / 2, y)
  }
  draw.dispose()
  return cv.toDataURL('image/webp', 0.82)
}
