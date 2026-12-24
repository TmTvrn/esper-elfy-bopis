// The part of tools/model-sheet.mjs that runs in the browser: draws the props and returns the picture as a data URL.
import * as T from 'three'
import * as kit from '../../src/core/prop-kit.mjs'

export async function sheet({module, names, gray}) {
  await import(/* @vite-ignore */ '/' + module)
  const all = names.flatMap(n => (n.endsWith('*') ? kit.defined().filter(k => k.startsWith(n.slice(0, -1))) : [n])),
    // north is -z on screen, so a front that looks south looks towards +z
    SIDES = [['front', 0, 1], ['three-quarter', 0.75, 1], ['side', 1, 0], ['back', 0, -1]],
    S = 360,
    LINE = 26
  const cv = Object.assign(document.createElement('canvas'), {width: S * 4, height: (S + LINE) * all.length}),
    pen = cv.getContext('2d'),
    draw = new T.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}),
    paint = new T.MeshLambertMaterial({vertexColors: true, flatShading: true}),
    glow = new T.MeshBasicMaterial({vertexColors: true}),
    glass = new T.MeshLambertMaterial({vertexColors: true, flatShading: true, transparent: true, opacity: 0.45})
  draw.setSize(S, S)
  draw.setClearColor('#cfd3da')
  pen.fillStyle = '#fff'
  pen.fillRect(0, 0, cv.width, cv.height)
  pen.font = '15px sans-serif'
  if (gray) pen.filter = 'grayscale(1)'
  all.forEach((name, row) => {
    const scene = new T.Scene(),
      box = new T.Box3()
    let triangles = 0
    for (const [part, g] of Object.entries(kit.geometry(name))) {
      if (!g?.isBufferGeometry || !g.attributes.position?.count) continue
      g.computeBoundingBox()
      box.union(g.boundingBox)
      triangles += (g.index ? g.index.count : g.attributes.position.count) / 3
      scene.add(new T.Mesh(g, /glow|lit/.test(part) ? glow : /glass/.test(part) ? glass : paint))
    }
    const mid = box.getCenter(new T.Vector3()),
      size = box.getSize(new T.Vector3()),
      far = size.length() / 2 / Math.sin(Math.PI / 12),
      cam = new T.PerspectiveCamera(30, 1, far / 50, far * 4),
      sun = new T.DirectionalLight('#ffffff', 2.6)
    scene.add(new T.HemisphereLight('#ffffff', '#777788', 2.2), sun)
    SIDES.forEach(([, x, z], i) => {
      const way = new T.Vector3(x, 0.22, z).normalize()
      cam.position.copy(mid).addScaledVector(way, far)
      cam.lookAt(mid)
      sun.position.copy(way).add(new T.Vector3(z * 0.7, 0.9, -x * 0.7))
      draw.render(scene, cam)
      pen.drawImage(draw.domElement, i * S, row * (S + LINE))
    })
    pen.fillStyle = '#111'
    pen.fillText(`${name}   ${triangles} triangles   ${size.toArray().map(v => v.toFixed(2)).join(' x ')} m`, 6, row * (S + LINE) + S + 18)
  })
  return cv.toDataURL('image/jpeg', 0.86)
}
