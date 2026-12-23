// The two things a line is made of: polished brass set in a dark groove, and floor paint that has been driven over.
import * as T from 'three'
import {nightly, envMap} from '../../../style/floors/surface-paint.mjs'
import {randomAt2Offset} from '../../../core/random.mjs'

/** Floors carry tiles and rugs a few centimeters high, so a flat thing is drawn a little nearer the eye. */
export function lifted(mat, near = 0.975) {
  const then = mat.onBeforeCompile,
    key = mat.customProgramCacheKey.bind(mat)
  mat.onBeforeCompile = (s, r) => {
    then.call(mat, s, r)
    s.vertexShader = s.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>\nvec4 nearer=projectionMatrix*vec4(mvPosition.xyz*${near},1.);gl_Position.z=nearer.z/nearer.w*gl_Position.w;`,
    )
  }
  mat.customProgramCacheKey = () => key() + 'lifted' + near
  return mat
}

export const brassMaterial = () =>
  lifted(
    nightly(
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.24,
        metalness: 0.66,
        envMap: envMap(),
        envMapIntensity: 1.25,
        emissive: '#3a2410',
        emissiveIntensity: 0.45,
        side: T.DoubleSide,
      }),
      {glow: 0.6},
    ),
  )

/** Paint with scuffs, chips and two tire tracks worn through it, one tile every four meters. */
export function wornTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 128
  const x = c.getContext('2d')
  x.fillStyle = '#fff'
  x.fillRect(0, 0, c.width, c.height)
  const at = (i, j) => randomAt2Offset(i, j)
  x.globalCompositeOperation = 'destination-out'
  // tire tracks: long soft streaks where the wheels run
  for (let i = 0; i < 260; i++) {
    const y = (i % 2 ? 36 : 90) + (at(i, 1) - 0.5) * 22
    x.fillStyle = `rgba(0,0,0,${0.03 + at(i, 2) * 0.11})`
    x.fillRect(at(i, 3) * 1100 - 60, y, 30 + at(i, 4) * 170, 2 + at(i, 5) * 7)
  }
  // chips along the edges and a few pocks anywhere
  for (let i = 0; i < 600; i++) {
    const edge = i < 400,
      y = edge ? (i % 2 ? at(i, 6) * 10 : 128 - at(i, 6) * 10) : at(i, 6) * 128
    x.fillStyle = `rgba(0,0,0,${edge ? 0.7 : 0.35})`
    x.beginPath()
    x.ellipse(at(i, 7) * 1024, y, 1 + at(i, 8) * (edge ? 9 : 4), 1 + at(i, 9) * (edge ? 4 : 2), at(i, 10) * 3, 0, 7)
    x.fill()
  }
  const t = new T.CanvasTexture(c)
  t.wrapS = T.RepeatWrapping
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  t.repeat.set(0.25, 1)
  return t
}

export const laneMaterial = (map, glow) =>
  lifted(
    nightly(
      new T.MeshStandardMaterial({
        vertexColors: true,
        map,
        transparent: true,
        depthWrite: false,
        roughness: 0.38,
        metalness: 0.08,
        envMap: envMap(),
        envMapIntensity: 0.55,
        // Marking paint keeps a little of its own color in the dark, which makes the Underway lanes readable.
        side: T.DoubleSide,
      }),
      {
        key: 'lane' + glow,
        patch: s =>
          (s.fragmentShader = s.fragmentShader.replace(
            '#include <emissivemap_fragment>',
            `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*${glow.toFixed(3)};`,
          )),
        glow: 1,
      },
    ),
  )
